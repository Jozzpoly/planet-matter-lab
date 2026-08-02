// @ts-check
import { UniformCartesianField } from '../volume/UniformCartesianField.js';
import { hashJson } from '../reports/stableHash.js';
import { sampleRadialContour } from '../volume/radialContour.js';

export const DEFAULT_CAR001_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CAR-001',
  experimentVersion: 1,
  title: 'Cartesian sphere volume baseline',
  candidateId: 'uniform-cartesian-cell-center',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({
    radius: 10,
    resolution: 40,
    paddingCells: 3,
    offsetFractions: [0, 0, 0],
    chunkSize: 8,
    sliceAxis: 'z',
    sliceIndex: 20,
    runPhaseSuite: true,
  }),
  tolerances: Object.freeze({
    relativeVolumeError: 0.05,
    maxBoundaryDistanceCells: 1.1,
    phaseVolumeSpread: 0.03,
  }),
});

export const cloneCar001Manifest = (manifest = DEFAULT_CAR001_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters, offsetFractions: [...manifest.parameters.offsetFractions] },
  tolerances: { ...manifest.tolerances },
});

export const validateCar001Manifest = (manifest) => {
  const errors = [];
  const p = manifest.parameters;
  if (!(p.radius > 0) || !Number.isFinite(p.radius)) errors.push('Radius must be finite and positive.');
  if (!Number.isInteger(p.resolution) || p.resolution < 12 || p.resolution > 128) errors.push('Resolution must be an integer from 12 to 128.');
  if (!Number.isInteger(p.paddingCells) || p.paddingCells < 2 || p.paddingCells * 2 >= p.resolution - 4) errors.push('Padding cells are invalid for the selected resolution.');
  if (!Array.isArray(p.offsetFractions) || p.offsetFractions.length !== 3 || !p.offsetFractions.every((v) => Number.isFinite(v) && Math.abs(v) <= 0.49)) errors.push('Offset fractions must contain three values in [-0.49, 0.49].');
  if (!Number.isInteger(p.chunkSize) || p.chunkSize < 2 || p.chunkSize > p.resolution) errors.push('Chunk size must be an integer inside the grid resolution.');
  if (!['x', 'y', 'z'].includes(p.sliceAxis)) errors.push('Slice axis must be x, y, or z.');
  if (!Number.isInteger(p.sliceIndex) || p.sliceIndex < 0 || p.sliceIndex >= p.resolution) errors.push('Slice index is outside the grid.');
  return errors;
};

const sphereSdf = (radius) => (point) => Math.hypot(point.x, point.y, point.z) - radius;
const phaseOffsets = Object.freeze([
  [0, 0, 0],
  [-0.25, -0.25, -0.25], [-0.25, -0.25, 0.25], [-0.25, 0.25, -0.25], [-0.25, 0.25, 0.25],
  [0.25, -0.25, -0.25], [0.25, -0.25, 0.25], [0.25, 0.25, -0.25], [0.25, 0.25, 0.25],
]);

const createField = (manifest, offsetFractions) => {
  const p = manifest.parameters;
  const cellSize = (2 * p.radius) / (p.resolution - 2 * p.paddingCells);
  return new UniformCartesianField({ resolution: p.resolution, cellSize, offsetFractions, sampler: sphereSdf(p.radius) });
};

export const runCar001 = (manifest = DEFAULT_CAR001_MANIFEST) => {
  const errors = validateCar001Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const p = manifest.parameters;
  const field = createField(manifest, p.offsetFractions);
  const analyticVolume = (4 / 3) * Math.PI * p.radius ** 3;
  const analyticSurfaceArea = 4 * Math.PI * p.radius ** 2;
  const analyticCartesianSurfaceArea = 1.5 * analyticSurfaceArea;
  const occupiedCount = field.occupiedCount();
  const voxelVolume = occupiedCount * field.cellSize ** 3;
  const relativeVolumeError = Math.abs(voxelVolume - analyticVolume) / analyticVolume;
  const exposedSurfaceArea = field.exposedFaceCount() * field.cellSize ** 2;
  const relativeSurfaceAreaError = Math.abs(exposedSurfaceArea - analyticSurfaceArea) / analyticSurfaceArea;
  const relativeCartesianMetricError = Math.abs(exposedSurfaceArea - analyticCartesianSurfaceArea) / analyticCartesianSurfaceArea;
  const boundary = field.boundaryDistanceStats();
  const maxBoundaryDistanceCells = boundary.maxAbsolute / field.cellSize;

  const offsets = p.runPhaseSuite ? phaseOffsets : [p.offsetFractions];
  const phaseResults = offsets.map((offset) => {
    const phaseField = createField(manifest, offset);
    const volume = phaseField.occupiedCount() * phaseField.cellSize ** 3;
    return { offset: [...offset], relativeVolumeError: Math.abs(volume - analyticVolume) / analyticVolume, volume };
  });
  const phaseVolumes = phaseResults.map((result) => result.volume);
  const phaseVolumeSpread = (Math.max(...phaseVolumes) - Math.min(...phaseVolumes)) / analyticVolume;
  const invariantViolations = [];
  if (maxBoundaryDistanceCells > manifest.tolerances.maxBoundaryDistanceCells) invariantViolations.push('Boundary cells escaped the expected one-cell signed-distance band.');

  const assessmentWarnings = [];
  if (relativeSurfaceAreaError > 0.15) assessmentWarnings.push('Exposed-face surface area strongly reflects the cubic L1 metric.');
  if (phaseVolumeSpread > 0.01) assessmentWarnings.push('Volume changes measurably when the same sphere shifts relative to the grid.');

  const candidateAssessment = relativeVolumeError > manifest.tolerances.relativeVolumeError || phaseVolumeSpread > manifest.tolerances.phaseVolumeSpread
    ? 'fail'
    : assessmentWarnings.length ? 'warning' : 'pass';

  const sliceCoordinate = -field.halfExtent + (p.sliceIndex + 0.5 + p.offsetFractions[['x','y','z'].indexOf(p.sliceAxis)]) * field.cellSize;
  const contour = sampleRadialContour({ signedDistance: sphereSdf(p.radius), axis: p.sliceAxis, planeCoordinate: sliceCoordinate, maxRadius: field.halfExtent * Math.SQRT2 });

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `car-001-${manifestHash}`,
    manifest: cloneCar001Manifest(manifest),
    manifestHash,
    status: invariantViolations.length ? 'fail' : 'pass',
    assessment: invariantViolations.length ? 'fail' : candidateAssessment,
    durationMs: performance.now() - started,
    invariantViolations,
    failures: [
      ...(relativeSurfaceAreaError > 0.15 ? ['F-002', 'F-024'] : []),
      ...(phaseVolumeSpread > 0.01 ? ['F-002'] : []),
    ],
    metrics: {
      resolution: p.resolution,
      cellSize: field.cellSize,
      occupiedCount,
      boundaryCellCount: boundary.count,
      analyticVolume,
      voxelVolume,
      relativeVolumeError,
      analyticSurfaceArea,
      analyticCartesianSurfaceArea,
      exposedSurfaceArea,
      relativeSurfaceAreaError,
      relativeCartesianMetricError,
      maxBoundaryDistanceCells,
      meanBoundaryDistanceCells: boundary.meanAbsolute / field.cellSize,
      phaseVolumeSpread,
    },
    steps: [
      { id: 'sample', label: 'Sample analytic sphere into cubic cells', durationMs: 0, status: 'complete', detail: `${p.resolution}³ cell-center occupancy field.` },
      { id: 'boundary', label: 'Expose raw boundary cells and faces', durationMs: 0, status: 'complete', detail: `${boundary.count} boundary cells, ${field.exposedFaceCount()} exposed faces.` },
      { id: 'phase-suite', label: 'Shift sphere against the grid', durationMs: 0, status: 'complete', detail: `${phaseResults.length} deterministic phase placements.` },
    ],
    evidence: {
      sliceValues: field.slice(p.sliceAxis, p.sliceIndex),
      phaseResults,
      assessmentWarnings,
      contourPoints: contour.points,
      contourValid: contour.valid,
      metadata: {
        resolution: p.resolution,
        cellSize: field.cellSize,
        halfExtent: field.halfExtent,
        radius: p.radius,
        sliceAxis: p.sliceAxis,
        sliceIndex: p.sliceIndex,
        chunkSize: p.chunkSize,
        offsetFractions: [...p.offsetFractions],
        sliceCoordinate,
      },
    },
  };
};
