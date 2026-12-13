// @ts-check
import { sampleTrilinearScalarField } from '../fields/trilinearScalarSampler.js';
import { sampleTrilinearBoundaryNormalEvidence } from '../fields/trilinearBoundaryNormalEvidence.js';
import { createPlanetWorldQuery } from './PlanetWorldQuery.js';
import { createTrilinearStaticShapeQuery } from './createTrilinearStaticShapeQuery.js';
import { createTrilinearSweptCapsuleQuery } from './createTrilinearSweptCapsuleQuery.js';

const axes = ['x', 'y', 'z'];
const EPSILON = 1e-10;
const gradientLength = (gradient) => Math.hypot(gradient[0], gradient[1], gradient[2]);

const gridCoordinates = (grid, point) => axes.map((axis, index) =>
  (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);

/**
 * Creates a World Query backed by the stored trilinear interpolant of a
 * CAVE-001 Float64 sample grid. Its values are approximate relative to the
 * analytic truth; gradients are cell-local and unresolved exactly at cell
 * boundaries where one-sided derivatives may disagree.
 *
 * `sampleBoundaryNormalEvidence` is an additional evidence channel. It returns
 * all incident-cell derivatives/normals and an enclosing cone for the stored
 * interpolant. It does not change `samplePoint`, select a contact normal, or
 * infer character-up/support.
 */
export const createTrilinearWorldQuery = (options) => {
  const specimen = options?.specimen;
  if (!specimen?.grid || specimen?.metadata?.specimenId !== 'CAVE-001') {
    throw new Error('A data-backed CAVE-001 specimen is required.');
  }
  const { grid, metadata } = specimen;
  const worldId = options.worldId ?? metadata.specimenId;
  const worldRevision = options.worldRevision ?? metadata.specimenVersion;

  const sampleField = (point) => {
    const coordinates = gridCoordinates(grid, point);
    if (coordinates.some((value) => value < -EPSILON || value > grid.cellResolution + EPSILON)) {
      return { status: 'outside-domain' };
    }
    const sample = sampleTrilinearScalarField(grid, point);
    const onCellBoundary = sample.cellFraction.some((fraction) =>
      fraction <= EPSILON || fraction >= 1 - EPSILON);
    const magnitude = gradientLength(sample.gradient);
    const gradientStatus = onCellBoundary
      ? 'unresolved-cell-boundary-gradient'
      : magnitude <= 1e-10
        ? 'unresolved-degenerate-gradient'
        : 'resolved';
    return {
      status: 'resolved',
      value: sample.value,
      gradient: gradientStatus === 'resolved' ? sample.gradient : null,
      gradientStatus,
      cellAddress: sample.cellAddress,
      cellFraction: sample.cellFraction,
    };
  };

  const staticShapeQuery = createTrilinearStaticShapeQuery({
    grid,
    maxDepth: options.staticShapeMaxDepth,
    maxVisitedSubboxes: options.staticShapeMaxVisitedSubboxes,
  });
  const baseQuery = createPlanetWorldQuery({
    worldId,
    worldRevision,
    sampleField,
    sampleGravity: options.sampleGravity,
    queryStaticShape: staticShapeQuery,
    querySweptCapsule: createTrilinearSweptCapsuleQuery({
      queryStaticShape: staticShapeQuery,
      maxDepth: options.sweptCapsuleMaxDepth,
      maxQueries: options.sweptCapsuleMaxQueries,
    }),
    fieldContract: {
      backendId: metadata.geometryProfile && metadata.geometryProfile !== 'radial-chamber-v0'
        ? `CAVE-001-stored-trilinear-f64-${metadata.geometryProfile}`
        : 'CAVE-001-stored-trilinear-f64-v0',
      authority: 'specimen-reference',
      valueSemantics: 'trilinear-interpolant-of-stored-vertex-samples',
      signConvention: metadata.fieldSignConvention,
      units: 'world-unit',
      interpolation: 'trilinear-on-stored-float64-vertex-samples',
      derivativeContinuity: 'piecewise-cell-local-gradient-may-jump-at-cell-boundaries',
      quality: 'approximate',
    },
  });

  const sampleBoundaryNormalEvidence = (inputPoint, evidenceOptions) => {
    const evidence = sampleTrilinearBoundaryNormalEvidence(grid, inputPoint, evidenceOptions);
    return Object.freeze({ ...evidence, world: baseQuery.world });
  };

  return Object.freeze({
    ...baseQuery,
    sampleBoundaryNormalEvidence,
  });
};
