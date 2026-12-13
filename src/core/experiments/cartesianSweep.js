// @ts-check

import { cloneCar001Manifest, runCar001 } from './car001.js';
import { cloneCar002Manifest, runCar002 } from './car002.js';

export const DEFAULT_SPHERE_RESOLUTIONS = Object.freeze([16, 20, 24, 28, 32, 40, 48, 64, 80]);
export const DEFAULT_CUBE_RESOLUTIONS = Object.freeze([20, 24, 30, 36, 48, 64, 80]);

export const spherePaddingForResolution = (resolution) => Math.max(2, Math.round(resolution * 0.075));
export const cubePaddingForResolution = (resolution) => Math.max(3, Math.round(resolution / 12));

const assertResolutionList = (values, minimum) => {
  if (!Array.isArray(values) || values.length < 2) throw new Error('A convergence sweep requires at least two resolutions.');
  for (const value of values) {
    if (!Number.isInteger(value) || value < minimum || value > 128) throw new Error(`Invalid sweep resolution ${value}.`);
  }
};

const countIncreases = (values) => {
  let count = 0;
  for (let index = 1; index < values.length; index += 1) {
    if (values[index] > values[index - 1]) count += 1;
  }
  return count;
};

export const runCartesianSweep = ({
  sphereResolutions = DEFAULT_SPHERE_RESOLUTIONS,
  cubeResolutions = DEFAULT_CUBE_RESOLUTIONS,
} = {}) => {
  assertResolutionList(sphereResolutions, 12);
  assertResolutionList(cubeResolutions, 16);

  const sphere = sphereResolutions.map((resolution) => {
    const manifest = cloneCar001Manifest();
    manifest.parameters.resolution = resolution;
    manifest.parameters.paddingCells = spherePaddingForResolution(resolution);
    manifest.parameters.chunkSize = Math.min(8, resolution);
    manifest.parameters.sliceIndex = Math.floor(resolution / 2);
    const report = runCar001(manifest);
    return {
      resolution,
      paddingCells: manifest.parameters.paddingCells,
      cellSize: report.metrics.cellSize,
      relativeVolumeError: report.metrics.relativeVolumeError,
      relativeSurfaceAreaError: report.metrics.relativeSurfaceAreaError,
      relativeCartesianMetricError: report.metrics.relativeCartesianMetricError,
      phaseVolumeSpread: report.metrics.phaseVolumeSpread,
      maxBoundaryDistanceCells: report.metrics.maxBoundaryDistanceCells,
      assessment: report.assessment,
      manifestHash: report.manifestHash,
    };
  });

  const cube = cubeResolutions.map((resolution) => {
    const manifest = cloneCar002Manifest();
    manifest.parameters.resolution = resolution;
    manifest.parameters.paddingCells = cubePaddingForResolution(resolution);
    manifest.parameters.chunkSize = Math.min(8, resolution);
    const report = runCar002(manifest);
    return {
      resolution,
      paddingCells: manifest.parameters.paddingCells,
      maximumRelativeVolumeError: report.metrics.maximumRelativeVolumeError,
      volumeOrientationSpread: report.metrics.volumeOrientationSpread,
      maximumRelativeSurfaceAreaError: report.metrics.maximumRelativeSurfaceAreaError,
      maximumRelativeCartesianMetricError: report.metrics.maximumRelativeCartesianMetricError,
      surfaceOrientationSpread: report.metrics.surfaceOrientationSpread,
      assessment: report.assessment,
      manifestHash: report.manifestHash,
    };
  });

  const sphereSurfaceErrors = sphere.map((entry) => entry.relativeSurfaceAreaError);
  const sphereVolumeErrors = sphere.map((entry) => entry.relativeVolumeError);
  const sphereCartesianMetricErrors = sphere.map((entry) => entry.relativeCartesianMetricError);
  const cubeSurfaceSpreads = cube.map((entry) => entry.surfaceOrientationSpread);
  const cubeSurfaceErrors = cube.map((entry) => entry.maximumRelativeSurfaceAreaError);
  const cubeVolumeErrors = cube.map((entry) => entry.maximumRelativeVolumeError);
  const cubeCartesianMetricErrors = cube.map((entry) => entry.maximumRelativeCartesianMetricError);

  return {
    schemaVersion: 1,
    suiteId: 'CARTESIAN-BASELINE-SWEEP',
    suiteVersion: 1,
    candidateScope: {
      retained: 'uniform Cartesian cell-center occupancy as a correctness baseline and possible hidden substrate',
      rejected: 'visible permanent cube boundary and exposed-face surface metric as final Euclidean geometry',
    },
    sphere,
    rotatedCube: cube,
    summary: {
      minimumSphereSurfaceAreaError: Math.min(...sphereSurfaceErrors),
      minimumSphereCartesianMetricError: Math.min(...sphereCartesianMetricErrors),
      maximumSphereCartesianMetricError: Math.max(...sphereCartesianMetricErrors),
      maximumSphereSurfaceAreaError: Math.max(...sphereSurfaceErrors),
      minimumCubeSurfaceOrientationSpread: Math.min(...cubeSurfaceSpreads),
      maximumCubeSurfaceOrientationSpread: Math.max(...cubeSurfaceSpreads),
      minimumCubeSurfaceAreaError: Math.min(...cubeSurfaceErrors),
      maximumCubeSurfaceAreaError: Math.max(...cubeSurfaceErrors),
      minimumCubeCartesianMetricError: Math.min(...cubeCartesianMetricErrors),
      maximumCubeCartesianMetricError: Math.max(...cubeCartesianMetricErrors),
      sphereVolumeErrorIncreaseCount: countIncreases(sphereVolumeErrors),
      cubeVolumeErrorIncreaseCount: countIncreases(cubeVolumeErrors),
      sphereResolutionCount: sphere.length,
      cubeResolutionCount: cube.length,
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: 'fail',
      interpretation: 'Resolution alone does not remove exposed-face surface bias or Cartesian orientation dependence. The substrate remains useful only behind a non-block surface reconstruction and further boundary/LOD tests.',
      failureAtlasIds: ['F-002', 'F-024'],
    },
  };
};
