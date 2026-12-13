// @ts-check
import { hashJson } from '../reports/stableHash.js';
import { ScalarVertexGrid } from '../surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../surface/marchingTetrahedra.js';
import { measureMeshClosure, measureSphereNormalError, measureTriangleSoup, measureTruthDistance } from '../surface/meshMetrics.js';

export const DEFAULT_SUR001_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'SUR-001',
  experimentVersion: 1,
  title: 'Smooth sphere isosurface baseline',
  candidateId: 'cartesian-marching-tetrahedra',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({ radius: 10, cellResolution: 24, paddingCells: 3, offsetFractions: [0, 0, 0], runPhaseSuite: true }),
  tolerances: Object.freeze({ relativeVolumeError: 0.025, relativeSurfaceAreaError: 0.025, maxTruthDistanceCells: 0.15, meanNormalErrorRadians: 0.08, phaseAreaSpread: 0.02, boundaryEdgeCount: 0, nonManifoldEdgeCount: 0 }),
});

export const cloneSur001Manifest = (manifest = DEFAULT_SUR001_MANIFEST) => ({ ...manifest, parameters: { ...manifest.parameters, offsetFractions: [...manifest.parameters.offsetFractions] }, tolerances: { ...manifest.tolerances } });
export const validateSur001Manifest = (manifest) => {
  const p = manifest.parameters; const errors = [];
  if (!(p.radius > 0) || !Number.isFinite(p.radius)) errors.push('Radius must be finite and positive.');
  if (!Number.isInteger(p.cellResolution) || p.cellResolution < 10 || p.cellResolution > 96) errors.push('Cell resolution must be an integer from 10 to 96.');
  if (!Number.isInteger(p.paddingCells) || p.paddingCells < 2 || p.paddingCells * 2 >= p.cellResolution - 4) errors.push('Padding cells are invalid.');
  if (!Array.isArray(p.offsetFractions) || p.offsetFractions.length !== 3 || !p.offsetFractions.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49)) errors.push('Offset fractions must contain three values in [-0.49, 0.49].');
  return errors;
};

const phaseOffsets = Object.freeze([[0,0,0],[-0.25,-0.25,-0.25],[0.25,0.25,0.25],[-0.25,0.25,-0.25],[0.25,-0.25,0.25]]);
const sphereSdf = (radius) => (point) => Math.hypot(point.x, point.y, point.z) - radius;

const extract = (manifest, offsetFractions) => {
  const p = manifest.parameters;
  const cellSize = (2 * p.radius) / (p.cellResolution - 2 * p.paddingCells);
  const sampler = sphereSdf(p.radius);
  const grid = new ScalarVertexGrid({ cellResolution: p.cellResolution, cellSize, offsetFractions, sampler });
  const mesh = extractMarchingTetrahedra(grid);
  return { grid, mesh, sampler };
};

export const runSur001 = (manifest = DEFAULT_SUR001_MANIFEST) => {
  const errors = validateSur001Manifest(manifest); if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const p = manifest.parameters;
  const { grid, mesh, sampler } = extract(manifest, p.offsetFractions);
  const geometry = measureTriangleSoup(mesh.positions);
  const closure = measureMeshClosure(mesh.positions, grid.cellSize * 1e-6);
  const truthDistance = measureTruthDistance(mesh.positions, sampler);
  const normalError = measureSphereNormalError(mesh.positions);
  const analyticVolume = (4 / 3) * Math.PI * p.radius ** 3;
  const analyticSurfaceArea = 4 * Math.PI * p.radius ** 2;
  const relativeVolumeError = Math.abs(geometry.volume - analyticVolume) / analyticVolume;
  const relativeSurfaceAreaError = Math.abs(geometry.surfaceArea - analyticSurfaceArea) / analyticSurfaceArea;
  const maxTruthDistanceCells = truthDistance.maxAbsolute / grid.cellSize;

  const offsets = p.runPhaseSuite ? phaseOffsets : [p.offsetFractions];
  const phaseResults = offsets.map((offset) => {
    const phase = extract(manifest, offset);
    const measured = measureTriangleSoup(phase.mesh.positions);
    return { offset: [...offset], volume: measured.volume, surfaceArea: measured.surfaceArea, triangleCount: measured.triangleCount };
  });
  const phaseAreas = phaseResults.map((result) => result.surfaceArea);
  const phaseVolumes = phaseResults.map((result) => result.volume);
  const phaseAreaSpread = (Math.max(...phaseAreas) - Math.min(...phaseAreas)) / analyticSurfaceArea;
  const phaseVolumeSpread = (Math.max(...phaseVolumes) - Math.min(...phaseVolumes)) / analyticVolume;

  const violations = [];
  if (closure.boundaryEdgeCount !== 0) violations.push('Extracted sphere mesh has boundary edges.');
  if (closure.nonManifoldEdgeCount !== 0) violations.push('Extracted sphere mesh has non-manifold edges.');
  const assessmentWarnings = [];
  if (relativeVolumeError > manifest.tolerances.relativeVolumeError) assessmentWarnings.push('Reconstructed sphere volume exceeds the declared error target.');
  if (relativeSurfaceAreaError > manifest.tolerances.relativeSurfaceAreaError) assessmentWarnings.push('Reconstructed sphere area exceeds the declared error target.');
  if (maxTruthDistanceCells > manifest.tolerances.maxTruthDistanceCells) assessmentWarnings.push('Surface vertices drift too far from analytic truth in cell units.');
  if (normalError.meanAreaWeightedAngleRadians > manifest.tolerances.meanNormalErrorRadians) assessmentWarnings.push('Area-weighted normal error exceeds the smooth-surface target.');
  if (phaseAreaSpread > manifest.tolerances.phaseAreaSpread) assessmentWarnings.push('Surface area remains sensitive to grid phase.');
  const assessment = violations.length ? 'fail' : assessmentWarnings.length ? 'warning' : 'pass';
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `sur-001-${manifestHash}`,
    manifest: cloneSur001Manifest(manifest), manifestHash,
    status: violations.length ? 'fail' : 'pass', assessment,
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: [...(closure.boundaryEdgeCount || closure.nonManifoldEdgeCount ? ['F-003'] : []), ...(assessmentWarnings.length ? ['F-002'] : [])],
    metrics: {
      cellResolution: p.cellResolution, cellSize: grid.cellSize, triangleCount: geometry.triangleCount,
      analyticVolume, reconstructedVolume: geometry.volume, relativeVolumeError,
      analyticSurfaceArea, reconstructedSurfaceArea: geometry.surfaceArea, relativeSurfaceAreaError,
      maxTruthDistanceCells, rmsTruthDistanceCells: truthDistance.rms / grid.cellSize,
      maxNormalErrorRadians: normalError.maxAngleRadians, meanNormalErrorRadians: normalError.meanAreaWeightedAngleRadians,
      boundaryEdgeCount: closure.boundaryEdgeCount, nonManifoldEdgeCount: closure.nonManifoldEdgeCount,
      phaseAreaSpread, phaseVolumeSpread,
    },
    steps: [
      { id: 'sample', label: 'Sample analytic signed distance at Cartesian vertices', durationMs: 0, status: 'complete', detail: `${p.cellResolution}³ cells with ${(p.cellResolution + 1) ** 3} scalar vertices.` },
      { id: 'extract', label: 'Extract non-authoritative triangle surface', durationMs: 0, status: 'complete', detail: `${geometry.triangleCount} marching-tetrahedra triangles.` },
      { id: 'audit', label: 'Audit Euclidean geometry and closure', durationMs: 0, status: 'complete', detail: `${closure.boundaryEdgeCount} boundary edges, ${closure.nonManifoldEdgeCount} non-manifold edges.` },
    ],
    evidence: {
      trianglePositions: mesh.positions,
      phaseResults,
      assessmentWarnings,
      metadata: { truthType: 'sphere', radius: p.radius, halfExtent: grid.halfExtent, cellResolution: p.cellResolution, cellSize: grid.cellSize, offsetFractions: [...p.offsetFractions] },
    },
  };
};
