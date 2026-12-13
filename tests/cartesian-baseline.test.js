import test from 'node:test';
import assert from 'node:assert/strict';
import { UniformCartesianField } from '../src/core/volume/UniformCartesianField.js';
import { runCar001, cloneCar001Manifest } from '../src/core/experiments/car001.js';
import { runCar002, cloneCar002Manifest } from '../src/core/experiments/car002.js';

test('uniform Cartesian field samples, counts, and slices consistently', () => {
  const field = new UniformCartesianField({ resolution: 12, cellSize: 1, sampler: (p) => Math.hypot(p.x, p.y, p.z) - 3 });
  assert.ok(field.occupiedCount() > 0); assert.ok(field.exposedFaceCount() > 0);
  assert.equal(field.slice('z', 6).length, 144); assert.ok(field.boundaryDistanceStats().count > 0);
});

test('CAR-001 is deterministic and exposes phase sensitivity', () => {
  const manifest = cloneCar001Manifest(); manifest.parameters.resolution = 28; manifest.parameters.sliceIndex = 14;
  const a = runCar001(manifest), b = runCar001(manifest);
  assert.equal(a.status, 'pass'); assert.equal(a.manifestHash, b.manifestHash);
  assert.equal(a.metrics.voxelVolume, b.metrics.voxelVolume); assert.deepEqual(a.evidence.phaseResults, b.evidence.phaseResults);
  assert.ok(a.metrics.relativeVolumeError <= manifest.tolerances.relativeVolumeError);
  assert.ok(a.metrics.phaseVolumeSpread >= 0);
});

test('CAR-002 measures orientation-dependent exposed face area', () => {
  const manifest = cloneCar002Manifest(); manifest.parameters.resolution = 30;
  const report = runCar002(manifest);
  assert.equal(report.status, 'pass'); assert.equal(report.evidence.orientationResults.length, manifest.parameters.anglesDegrees.length);
  assert.ok(report.metrics.surfaceOrientationSpread > 0.01);
  assert.equal(report.assessment, 'fail');
});

test('CAR-001 exports a slice outside the analytic sphere without NaN evidence', () => {
  const manifest = cloneCar001Manifest(); manifest.parameters.resolution = 24; manifest.parameters.sliceIndex = 0;
  const report = runCar001(manifest);
  assert.ok([...report.evidence.contourPoints].every(Number.isFinite));
  assert.equal(report.evidence.contourValid.reduce((sum, value) => sum + value, 0), 0);
});

test('exposed cube faces converge toward the Cartesian L1 surface metric, not Euclidean area', () => {
  const sphereManifest = cloneCar001Manifest();
  sphereManifest.parameters.resolution = 80;
  sphereManifest.parameters.paddingCells = 6;
  sphereManifest.parameters.sliceIndex = 40;
  const sphere = runCar001(sphereManifest);
  assert.ok(sphere.metrics.relativeSurfaceAreaError > 0.48);
  assert.ok(sphere.metrics.relativeCartesianMetricError < 0.01);

  const cubeManifest = cloneCar002Manifest();
  cubeManifest.parameters.resolution = 80;
  cubeManifest.parameters.paddingCells = 7;
  const cube = runCar002(cubeManifest);
  assert.ok(cube.metrics.maximumRelativeSurfaceAreaError > 0.4);
  assert.ok(cube.metrics.maximumRelativeCartesianMetricError < 0.03);
});
