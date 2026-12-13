// @ts-check
import { createCavePlanetTruth } from '../geometry/caveWorldTruth.js';
import { createCaveWalkablePlanetTruth } from '../geometry/CaveWalkablePlanetTruth.js';
import { ScalarVertexGrid } from '../surface/ScalarVertexGrid.js';

const length = (v) => Math.hypot(v[0], v[1], v[2]);
const normalize = (v, label) => {
  const magnitude = length(v);
  if (!(magnitude > 1e-10) || !Number.isFinite(magnitude)) throw new Error(`${label} must be non-zero and finite.`);
  return v.map((component) => component / magnitude);
};
const vector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite coordinates.`);
  }
  return [...value];
};

/**
 * Creates a bounded data-backed CAVE-001 specimen. radial-chamber-v0 remains
 * the reference default; walkable-room-v1 is an explicit alternate geometry
 * candidate and does not silently replace the established baseline.
 */
export const createCavePlanetSpecimen = (options = {}) => {
  const geometryProfile = options.geometryProfile ?? 'radial-chamber-v0';
  if (!['radial-chamber-v0', 'walkable-room-v1', 'walkable-planetary-ramp-v2'].includes(geometryProfile)) {
    throw new Error(`Unsupported CAVE-001 geometry profile: ${geometryProfile}`);
  }
  const walkable = geometryProfile !== 'radial-chamber-v0';
  const planetaryRamp = geometryProfile === 'walkable-planetary-ramp-v2';
  const planetRadius = options.planetRadius ?? 10;
  const chamberRadius = options.chamberRadius ?? (walkable ? 1.53 : 1.4);
  const passageRadius = options.passageRadius ?? (planetaryRamp ? 1.15 : 0.5);
  const chamberDistance = options.chamberDistance ?? (walkable ? 6.6 : 7.8);
  const passageEndRadius = options.passageEndRadius ?? (walkable ? planetRadius + 0.7 : 10.7);
  const halfExtent = options.halfExtent ?? (planetaryRamp
    ? Math.max(13, planetRadius + 2 * passageRadius + 0.6)
    : walkable ? Math.max(11, planetRadius + 1) : 11);
  const referenceCellSize = 22 / 56;
  const cellResolution = options.cellResolution ?? (walkable
    ? Math.max(56, Math.ceil((2 * halfExtent) / referenceCellSize))
    : 56);
  const offsetFractions = vector(options.offsetFractions ?? [0, 0, 0], 'Grid offsets');
  const radial = normalize(vector(options.radialDirection ?? [3, 2, 6], 'Radial direction'), 'Radial direction');

  if (!(planetRadius > 0) || !Number.isFinite(planetRadius)) throw new Error('Planet radius must be finite and positive.');
  if (!(chamberRadius > 0) || !Number.isFinite(chamberRadius)) throw new Error('Chamber radius must be finite and positive.');
  if (!(passageRadius > 0) || !Number.isFinite(passageRadius)) throw new Error('Passage radius must be finite and positive.');
  if (!(chamberDistance > 0) || !Number.isFinite(chamberDistance)) throw new Error('Chamber distance must be finite and positive.');
  if (!walkable && (!(passageEndRadius > planetRadius + passageRadius) || !Number.isFinite(passageEndRadius))) {
    throw new Error('Passage end must extend beyond the exterior by more than its radius.');
  }
  if (!Number.isInteger(cellResolution) || cellResolution < 40 || cellResolution > 80) {
    throw new Error('CAVE-001 cell resolution must be an integer from 40 to 80.');
  }
  if (!(halfExtent > planetRadius + 0.25) || !Number.isFinite(halfExtent)) {
    throw new Error('Grid half extent must contain the planet and a positive exterior margin.');
  }
  if (planetaryRamp && halfExtent < planetRadius + 2 * passageRadius + 0.5) {
    throw new Error('The planetary-ascent grid must contain the complete passage and its exterior margin.');
  }
  const cellSize = (2 * halfExtent) / cellResolution;
  const offsetMargin = Math.max(...offsetFractions.map((value) => Math.abs(value))) * cellSize;
  if (planetaryRamp && halfExtent - offsetMargin < planetRadius + 2 * passageRadius + 0.5) {
    throw new Error('The translated planetary-ascent grid would clip the passage or its exterior margin.');
  }
  if (offsetFractions.some((value) => Math.abs(value) > 0.49)) throw new Error('Grid offsets must be within [-0.49, 0.49].');

  const chamberCenter = radial.map((component) => component * chamberDistance);
  let truth;
  let passagePoints;
  if (walkable) {
    truth = createCaveWalkablePlanetTruth({
      planetRadius,
      chamberCenter,
      chamberDistance,
      radialDirection: radial,
      passageRadius,
      chamberHalfExtents: options.chamberHalfExtents,
      chamberCornerRadius: options.chamberCornerRadius,
      unionBlend: options.unionBlend ?? (planetaryRamp ? 0.08 : undefined),
      passagePathProfile: planetaryRamp ? 'planetary-ascent-v2' : 'bent-entry-v1',
      passageSweepAngle: options.passageSweepAngle,
      passagePointCount: options.passagePointCount,
    });
    passagePoints = truth.metadata.passagePoints.map((point) => [...point]);
  } else {
    const passageEnd = radial.map((component) => component * passageEndRadius);
    truth = createCavePlanetTruth({
      planetRadius,
      chamberCenter,
      chamberRadius,
      passageStart: chamberCenter,
      passageEnd,
      passageRadius,
    });
    passagePoints = [chamberCenter, passageEnd];
  }
  const passageStart = passagePoints[0];
  const passageEnd = passagePoints[passagePoints.length - 1];
  const effectiveChamberRadius = truth.metadata.chamberBoundingRadius ?? truth.metadata.chamberRadius ?? chamberRadius;
  const entranceDirection = truth.metadata.entranceDirection ?? radial;
  const entranceSurfaceCenter = truth.metadata.entranceSurfaceCenter
    ?? radial.map((component) => component * planetRadius);
  const grid = new ScalarVertexGrid({ cellResolution, cellSize, offsetFractions, sampler: truth.sample });

  // Sampling is complete. Future queries use the immutable-by-contract values,
  // not a retained callable sampler or a second live truth evaluation.
  delete grid.sampler;

  const metadata = Object.freeze({
    specimenId: 'CAVE-001',
    specimenVersion: planetaryRamp ? 3 : walkable ? 2 : 1,
    geometryProfile,
    truthId: truth.metadata.truthId,
    planetRadius,
    chamberCenter: Object.freeze([...chamberCenter]),
    chamberDistance,
    chamberRadius: effectiveChamberRadius,
    passageStart: Object.freeze([...passageStart]),
    passageEnd: Object.freeze([...passageEnd]),
    passagePoints: Object.freeze(passagePoints.map((point) => Object.freeze([...point]))),
    passagePathProfile: truth.metadata.passagePathProfile ?? 'radial-entry-v0',
    passageSweepAngle: truth.metadata.passageSweepAngle ?? null,
    passagePathLength: truth.metadata.passagePathLength ?? null,
    passageMaximumGradeRadians: truth.metadata.passageMaximumGradeRadians ?? null,
    entranceSurfaceCenter: Object.freeze([...entranceSurfaceCenter]),
    entranceDirection: Object.freeze([...entranceDirection]),
    passageRadius,
    radialDirection: Object.freeze([...radial]),
    chamberHalfExtents: truth.metadata.chamberHalfExtents ?? null,
    chamberCornerRadius: truth.metadata.chamberCornerRadius ?? null,
    chamberBoundingRadius: truth.metadata.chamberBoundingRadius ?? null,
    tangentRight: truth.metadata.tangentRight ? Object.freeze([...truth.metadata.tangentRight]) : null,
    tangentUp: truth.metadata.tangentUp ? Object.freeze([...truth.metadata.tangentUp]) : null,
    cellResolution,
    vertexResolution: grid.vertexResolution,
    cellSize,
    halfExtent: grid.halfExtent,
    offsetFractions: Object.freeze([...offsetFractions]),
    gridOrigin: Object.freeze({
      x: -grid.halfExtent + offsetFractions[0] * cellSize,
      y: -grid.halfExtent + offsetFractions[1] * cellSize,
      z: -grid.halfExtent + offsetFractions[2] * cellSize,
    }),
    gridMax: Object.freeze({
      x: grid.halfExtent + offsetFractions[0] * cellSize,
      y: grid.halfExtent + offsetFractions[1] * cellSize,
      z: grid.halfExtent + offsetFractions[2] * cellSize,
    }),
    fieldValueSemantics: 'signed-implicit-not-distance',
    fieldSignConvention: 'positive-air-negative-solid',
    samplingMethod: 'uniform-cartesian-vertex-samples-f64',
    meshStatus: 'not-generated',
    gravityStatus: 'not-defined-by-geometry',
  });

  return Object.freeze({ metadata, grid, analyticTruth: truth });
};
