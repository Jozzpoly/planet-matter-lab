// @ts-check
import { hashJson } from '../reports/stableHash.js';
import { orientedBoxSignedDistance, rotateLocalVectorToWorld } from '../volume/orientedBoxSdf.js';
import { ScalarVertexGrid } from '../surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../surface/marchingTetrahedra.js';
import { measureMeshClosure, measureNormalAlignment, measureTriangleSoup, measureTruthDistance } from '../surface/meshMetrics.js';

export const DEFAULT_SUR002_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'SUR-002',
  experimentVersion: 1,
  title: 'Sharp cube isosurface reconstruction',
  candidateId: 'cartesian-marching-tetrahedra',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({ sideLength: 12, cellResolution: 32, paddingCells: 4, anglesDegrees: [0, 15, 30, 45], evidenceAngleDegrees: 30 }),
  tolerances: Object.freeze({ maximumRelativeVolumeError: 0.04, maximumRelativeSurfaceAreaError: 0.05, volumeOrientationSpread: 0.03, surfaceOrientationSpread: 0.03, deviatingAreaFraction: 0.08 }),
});

export const cloneSur002Manifest = (manifest = DEFAULT_SUR002_MANIFEST) => ({ ...manifest, parameters: { ...manifest.parameters, anglesDegrees: [...manifest.parameters.anglesDegrees] }, tolerances: { ...manifest.tolerances } });
export const validateSur002Manifest = (manifest) => {
  const p = manifest.parameters; const errors = [];
  if (!(p.sideLength > 0) || !Number.isFinite(p.sideLength)) errors.push('Side length must be finite and positive.');
  if (!Number.isInteger(p.cellResolution) || p.cellResolution < 12 || p.cellResolution > 80) errors.push('Cell resolution must be an integer from 12 to 80.');
  if (!Number.isInteger(p.paddingCells) || p.paddingCells < 2 || p.paddingCells * 2 >= p.cellResolution - 6) errors.push('Padding cells are invalid.');
  if (!Array.isArray(p.anglesDegrees) || p.anglesDegrees.length < 2 || !p.anglesDegrees.every(Number.isFinite)) errors.push('At least two finite angles are required.');
  if (!p.anglesDegrees.includes(p.evidenceAngleDegrees)) errors.push('Evidence angle must be included in the orientation suite.');
  return errors;
};

const extract = (manifest, angleDegrees) => {
  const p = manifest.parameters;
  const halfSize = p.sideLength / 2;
  const boundingRadius = Math.sqrt(3) * halfSize;
  const cellSize = (2 * boundingRadius) / (p.cellResolution - 2 * p.paddingCells);
  const yaw = angleDegrees * Math.PI / 180;
  const pitch = yaw * 0.37;
  const sampler = (point) => orientedBoxSignedDistance(point, halfSize, yaw, pitch);
  const grid = new ScalarVertexGrid({ cellResolution: p.cellResolution, cellSize, sampler });
  const mesh = extractMarchingTetrahedra(grid);
  const expectedAxes = [
    rotateLocalVectorToWorld({ x: 1, y: 0, z: 0 }, yaw, pitch),
    rotateLocalVectorToWorld({ x: 0, y: 1, z: 0 }, yaw, pitch),
    rotateLocalVectorToWorld({ x: 0, y: 0, z: 1 }, yaw, pitch),
  ];
  return { grid, mesh, sampler, expectedAxes };
};

export const runSur002 = (manifest = DEFAULT_SUR002_MANIFEST) => {
  const errors = validateSur002Manifest(manifest); if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now(); const p = manifest.parameters;
  const analyticVolume = p.sideLength ** 3;
  const analyticSurfaceArea = 6 * p.sideLength ** 2;
  const results = p.anglesDegrees.map((angleDegrees) => {
    const extracted = extract(manifest, angleDegrees);
    const geometry = measureTriangleSoup(extracted.mesh.positions);
    const closure = measureMeshClosure(extracted.mesh.positions, extracted.grid.cellSize * 1e-6);
    const truthDistance = measureTruthDistance(extracted.mesh.positions, extracted.sampler);
    const alignment = measureNormalAlignment(extracted.mesh.positions, extracted.expectedAxes);
    return {
      angleDegrees, triangleCount: geometry.triangleCount, volume: geometry.volume, surfaceArea: geometry.surfaceArea,
      relativeVolumeError: Math.abs(geometry.volume - analyticVolume) / analyticVolume,
      relativeSurfaceAreaError: Math.abs(geometry.surfaceArea - analyticSurfaceArea) / analyticSurfaceArea,
      maxTruthDistanceCells: truthDistance.maxAbsolute / extracted.grid.cellSize,
      deviatingAreaFraction: alignment.deviatingAreaFraction,
      meanNormalDeviationRadians: alignment.meanAreaWeightedAngleRadians,
      boundaryEdgeCount: closure.boundaryEdgeCount, nonManifoldEdgeCount: closure.nonManifoldEdgeCount,
      cellSize: extracted.grid.cellSize,
    };
  });
  const volumes = results.map((result) => result.volume); const areas = results.map((result) => result.surfaceArea);
  const maximumRelativeVolumeError = Math.max(...results.map((result) => result.relativeVolumeError));
  const maximumRelativeSurfaceAreaError = Math.max(...results.map((result) => result.relativeSurfaceAreaError));
  const volumeOrientationSpread = (Math.max(...volumes) - Math.min(...volumes)) / analyticVolume;
  const surfaceOrientationSpread = (Math.max(...areas) - Math.min(...areas)) / analyticSurfaceArea;
  const maximumDeviatingAreaFraction = Math.max(...results.map((result) => result.deviatingAreaFraction));
  const maximumTruthDistanceCells = Math.max(...results.map((result) => result.maxTruthDistanceCells));
  const evidence = extract(manifest, p.evidenceAngleDegrees);
  const closureViolations = results.reduce((sum, result) => sum + result.boundaryEdgeCount + result.nonManifoldEdgeCount, 0);
  const violations = closureViolations ? ['One or more reconstructed cube meshes are not closed two-manifolds.'] : [];
  const assessmentWarnings = [];
  if (maximumRelativeVolumeError > manifest.tolerances.maximumRelativeVolumeError) assessmentWarnings.push('Maximum reconstructed volume error exceeds the target.');
  if (maximumRelativeSurfaceAreaError > manifest.tolerances.maximumRelativeSurfaceAreaError) assessmentWarnings.push('Maximum Euclidean surface-area error exceeds the target.');
  if (volumeOrientationSpread > manifest.tolerances.volumeOrientationSpread) assessmentWarnings.push('Reconstructed volume remains orientation-dependent.');
  if (surfaceOrientationSpread > manifest.tolerances.surfaceOrientationSpread) assessmentWarnings.push('Reconstructed surface area remains orientation-dependent.');
  if (maximumDeviatingAreaFraction > manifest.tolerances.deviatingAreaFraction) assessmentWarnings.push('Too much reconstructed area is not aligned with any exact cube face normal.');
  const assessment = violations.length ? 'fail' : assessmentWarnings.length ? 'warning' : 'pass';
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1, reportId: `sur-002-${manifestHash}`, manifest: cloneSur002Manifest(manifest), manifestHash,
    status: violations.length ? 'fail' : 'pass', assessment, durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: [...(closureViolations ? ['F-003'] : []), ...(assessmentWarnings.length ? ['F-002', 'F-004'] : [])],
    metrics: {
      cellResolution: p.cellResolution, analyticVolume, analyticSurfaceArea, maximumRelativeVolumeError, maximumRelativeSurfaceAreaError,
      volumeOrientationSpread, surfaceOrientationSpread, maximumDeviatingAreaFraction, maximumTruthDistanceCells,
      orientationCount: results.length, boundaryEdgeCount: results.reduce((sum, result) => sum + result.boundaryEdgeCount, 0), nonManifoldEdgeCount: results.reduce((sum, result) => sum + result.nonManifoldEdgeCount, 0),
    },
    steps: [
      { id: 'orientations', label: 'Extract one exact cube at multiple orientations', durationMs: 0, status: 'complete', detail: `${results.length} deterministic orientations.` },
      { id: 'geometry', label: 'Measure Euclidean volume and surface area', durationMs: 0, status: 'complete', detail: 'Triangle geometry is measured independently of rendering.' },
      { id: 'features', label: 'Measure face-normal preservation', durationMs: 0, status: 'complete', detail: 'Area not aligned to an exact cube face exposes feature rounding.' },
    ],
    evidence: {
      trianglePositions: evidence.mesh.positions, orientationResults: results, assessmentWarnings,
      metadata: { truthType: 'oriented-box', sideLength: p.sideLength, evidenceAngleDegrees: p.evidenceAngleDegrees, halfExtent: evidence.grid.halfExtent, cellResolution: p.cellResolution, cellSize: evidence.grid.cellSize },
    },
  };
};
