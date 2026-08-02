// @ts-check
import { UniformCartesianField } from '../volume/UniformCartesianField.js';
import { orientedBoxCartesianSurfaceArea, orientedBoxSignedDistance } from '../volume/orientedBoxSdf.js';
import { hashJson } from '../reports/stableHash.js';
import { sampleRadialContour } from '../volume/radialContour.js';

export const DEFAULT_CAR002_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CAR-002',
  experimentVersion: 1,
  title: 'Rotated sharp-cube anisotropy',
  candidateId: 'uniform-cartesian-cell-center',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({
    sideLength: 12,
    resolution: 48,
    paddingCells: 4,
    anglesDegrees: [0, 15, 30, 45],
    evidenceAngleDegrees: 30,
    chunkSize: 8,
    sliceAxis: 'z',
  }),
  tolerances: Object.freeze({
    maximumRelativeVolumeError: 0.05,
    volumeOrientationSpread: 0.03,
  }),
});

export const cloneCar002Manifest = (manifest = DEFAULT_CAR002_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters, anglesDegrees: [...manifest.parameters.anglesDegrees] },
  tolerances: { ...manifest.tolerances },
});

export const validateCar002Manifest = (manifest) => {
  const errors = [];
  const p = manifest.parameters;
  if (!(p.sideLength > 0) || !Number.isFinite(p.sideLength)) errors.push('Side length must be finite and positive.');
  if (!Number.isInteger(p.resolution) || p.resolution < 16 || p.resolution > 128) errors.push('Resolution must be an integer from 16 to 128.');
  if (!Number.isInteger(p.paddingCells) || p.paddingCells < 2 || p.paddingCells * 2 >= p.resolution - 6) errors.push('Padding cells are invalid.');
  if (!Array.isArray(p.anglesDegrees) || p.anglesDegrees.length < 2 || !p.anglesDegrees.every(Number.isFinite)) errors.push('At least two finite angles are required.');
  if (!p.anglesDegrees.includes(p.evidenceAngleDegrees)) errors.push('Evidence angle must be included in the orientation suite.');
  if (!Number.isInteger(p.chunkSize) || p.chunkSize < 2 || p.chunkSize > p.resolution) errors.push('Chunk size is invalid.');
  if (!['x', 'y', 'z'].includes(p.sliceAxis)) errors.push('Slice axis must be x, y, or z.');
  return errors;
};

const createField = (manifest, angleDegrees) => {
  const p = manifest.parameters;
  const half = p.sideLength / 2;
  const boundingRadius = Math.sqrt(3) * half;
  const cellSize = (2 * boundingRadius) / (p.resolution - 2 * p.paddingCells);
  const yaw = angleDegrees * Math.PI / 180;
  const pitch = yaw * 0.37;
  return new UniformCartesianField({
    resolution: p.resolution,
    cellSize,
    sampler: (point) => orientedBoxSignedDistance(point, half, yaw, pitch),
  });
};

export const runCar002 = (manifest = DEFAULT_CAR002_MANIFEST) => {
  const errors = validateCar002Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const p = manifest.parameters;
  const analyticVolume = p.sideLength ** 3;
  const analyticSurfaceArea = 6 * p.sideLength ** 2;
  const results = p.anglesDegrees.map((angleDegrees) => {
    const field = createField(manifest, angleDegrees);
    const volume = field.occupiedCount() * field.cellSize ** 3;
    const area = field.exposedFaceCount() * field.cellSize ** 2;
    const yaw = angleDegrees * Math.PI / 180;
    const pitch = yaw * 0.37;
    const analyticCartesianSurfaceArea = orientedBoxCartesianSurfaceArea(p.sideLength, yaw, pitch);
    return {
      angleDegrees,
      volume,
      relativeVolumeError: Math.abs(volume - analyticVolume) / analyticVolume,
      exposedSurfaceArea: area,
      relativeSurfaceAreaError: Math.abs(area - analyticSurfaceArea) / analyticSurfaceArea,
      analyticCartesianSurfaceArea,
      relativeCartesianMetricError: Math.abs(area - analyticCartesianSurfaceArea) / analyticCartesianSurfaceArea,
      cellSize: field.cellSize,
    };
  });
  const maximumRelativeVolumeError = Math.max(...results.map((result) => result.relativeVolumeError));
  const volumes = results.map((result) => result.volume);
  const areas = results.map((result) => result.exposedSurfaceArea);
  const volumeOrientationSpread = (Math.max(...volumes) - Math.min(...volumes)) / analyticVolume;
  const surfaceOrientationSpread = (Math.max(...areas) - Math.min(...areas)) / analyticSurfaceArea;
  const maximumRelativeSurfaceAreaError = Math.max(...results.map((result) => result.relativeSurfaceAreaError));
  const maximumRelativeCartesianMetricError = Math.max(...results.map((result) => result.relativeCartesianMetricError));
  const evidenceField = createField(manifest, p.evidenceAngleDegrees);
  const sliceIndex = Math.floor(p.resolution / 2);
  const sliceCoordinate = -evidenceField.halfExtent + (sliceIndex + 0.5) * evidenceField.cellSize;
  const evidenceYaw = p.evidenceAngleDegrees * Math.PI / 180;
  const evidencePitch = evidenceYaw * 0.37;
  const contour = sampleRadialContour({
    signedDistance: (point) => orientedBoxSignedDistance(point, p.sideLength / 2, evidenceYaw, evidencePitch),
    axis: p.sliceAxis,
    planeCoordinate: sliceCoordinate,
    maxRadius: evidenceField.halfExtent * Math.SQRT2,
  });

  const invariantViolations = [];
  const assessmentWarnings = [];
  if (surfaceOrientationSpread > 0.08) assessmentWarnings.push('Exposed-face surface area changes strongly with cube orientation.');
  if (maximumRelativeSurfaceAreaError > 0.15) assessmentWarnings.push('Cubic face area is a poor Euclidean surface-area estimator for rotated sharp forms.');

  const candidateAssessment = maximumRelativeVolumeError > manifest.tolerances.maximumRelativeVolumeError || volumeOrientationSpread > manifest.tolerances.volumeOrientationSpread
    ? 'fail'
    : assessmentWarnings.length ? 'warning' : 'pass';

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `car-002-${manifestHash}`,
    manifest: cloneCar002Manifest(manifest),
    manifestHash,
    status: invariantViolations.length ? 'fail' : 'pass',
    assessment: invariantViolations.length ? 'fail' : candidateAssessment,
    durationMs: performance.now() - started,
    invariantViolations,
    failures: assessmentWarnings.length ? ['F-002', 'F-024'] : [],
    metrics: {
      resolution: p.resolution,
      analyticVolume,
      analyticSurfaceArea,
      maximumRelativeVolumeError,
      volumeOrientationSpread,
      maximumRelativeSurfaceAreaError,
      maximumRelativeCartesianMetricError,
      surfaceOrientationSpread,
      orientationCount: results.length,
    },
    steps: [
      { id: 'suite', label: 'Voxelize the same sharp cube at multiple rotations', durationMs: 0, status: 'complete', detail: `${results.length} orientations on one Cartesian lattice.` },
      { id: 'compare', label: 'Compare volume and exposed-face area', durationMs: 0, status: 'complete', detail: 'Orientation spread is measured against the invariant analytic solid.' },
    ],
    evidence: {
      sliceValues: evidenceField.slice(p.sliceAxis, sliceIndex),
      orientationResults: results,
      assessmentWarnings,
      contourPoints: contour.points,
      contourValid: contour.valid,
      metadata: {
        resolution: p.resolution,
        cellSize: evidenceField.cellSize,
        halfExtent: evidenceField.halfExtent,
        sideLength: p.sideLength,
        sliceAxis: p.sliceAxis,
        sliceIndex,
        chunkSize: p.chunkSize,
        evidenceAngleDegrees: p.evidenceAngleDegrees,
        sliceCoordinate,
      },
    },
  };
};
