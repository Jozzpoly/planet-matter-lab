// @ts-check
import { extractMarchingTetrahedra } from '../surface/marchingTetrahedra.js';
import { analyzeMeshTopology } from '../surface/meshTopology.js';

/**
 * Creates a disposable triangular surface projection from the stored CAVE-001
 * sample snapshot. The extractor consumes the fixed six-tetrahedron
 * piecewise-linear interpolant, not the analytic CSG truth and not the
 * trilinear World Query. The analytic function is used only for a sampled
 * vertex-residual diagnostic.
 */
export const createCavePlanetProjection = (specimen) => {
  if (!specimen?.grid || specimen?.metadata?.specimenId !== 'CAVE-001'
    || typeof specimen.analyticTruth?.sample !== 'function') {
    throw new Error('A complete CAVE-001 specimen with analytic reference is required.');
  }

  const { grid, metadata } = specimen;
  const mesh = extractMarchingTetrahedra(grid);
  const topology = analyzeMeshTopology(mesh.positions, metadata.cellSize * 1e-5);

  let maximumVertexResidual = 0;
  let squaredResidual = 0;
  for (let index = 0; index < mesh.positions.length; index += 3) {
    const residual = Math.abs(specimen.analyticTruth.sample({
      x: mesh.positions[index],
      y: mesh.positions[index + 1],
      z: mesh.positions[index + 2],
    }));
    maximumVertexResidual = Math.max(maximumVertexResidual, residual);
    squaredResidual += residual * residual;
  }
  const vertexCount = mesh.positions.length / 3;
  const rmsVertexResidual = Math.sqrt(squaredResidual / Math.max(1, vertexCount));

  return Object.freeze({
    mesh,
    topology: Object.freeze({
      ...topology,
      components: Object.freeze(topology.components.map((component) => Object.freeze(component))),
    }),
    diagnostics: Object.freeze({
      sourceWorldId: metadata.specimenId,
      sourceWorldRevision: metadata.specimenVersion,
      sourceGridResolution: metadata.cellResolution,
      sourceCellSize: metadata.cellSize,
      projection: 'six-tetrahedron-piecewise-linear-surface',
      analyticReference: 'vertex-sampled-implicit-residual-only',
      residualMetric: 'absolute-analytic-implicit-function-at-projection-vertices',
      maximumVertexResidual,
      rmsVertexResidual,
      residualUnit: 'implicit-field-unit-not-geometric-distance',
    }),
    authority: 'disposable-projection-not-matter-authority',
  });
};
