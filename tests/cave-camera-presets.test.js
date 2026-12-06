import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createCaveCameraPreset } from '../src/core/world/CaveCameraPresets.js';

const specimen = createCavePlanetSpecimen();
const metadata = specimen.metadata;
const distance = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]));
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);

test('entrance preset observes the one cave mouth from outside the planet', () => {
  const view = createCaveCameraPreset(metadata, 'entrance');
  const radial = metadata.radialDirection;
  const cameraRadius = distance(view.position, [0, 0, 0]);
  const targetRadius = distance(view.target, [0, 0, 0]);
  assert.ok(cameraRadius > metadata.planetRadius);
  assert.ok(targetRadius < metadata.planetRadius);
  assert.ok(Math.abs(dot(view.position, radial) - cameraRadius) < 1e-10);
  assert.ok(Math.abs(dot(view.target, radial) - targetRadius) < 1e-10);
});

test('chamber preset places the camera inside the chamber and faces its entrance', () => {
  const view = createCaveCameraPreset(metadata, 'chamber');
  const cameraOffset = distance(view.position, metadata.chamberCenter);
  const targetOffset = distance(view.target, metadata.chamberCenter);
  assert.ok(cameraOffset < metadata.chamberRadius);
  assert.ok(targetOffset < metadata.chamberRadius);
  assert.ok(dot(
    view.target.map((value, index) => value - view.position[index]),
    metadata.radialDirection,
  ) > 0);
});

test('exterior preset frames the planetary specimen from a stable overview', () => {
  const view = createCaveCameraPreset(metadata, 'exterior');
  assert.deepEqual(view.target, [0, 0, 0]);
  assert.ok(Math.abs(distance(view.position, view.target) - metadata.planetRadius * 2.5) < 1e-10);
});

test('camera presets reject unknown names and invalid world metadata', () => {
  assert.throws(() => createCaveCameraPreset(metadata, 'through-planet'), /Unsupported/);
  assert.throws(() => createCaveCameraPreset(null, 'entrance'), /metadata/);
});


test('default CAVE-001 specimen has one small entrance and no diametric second opening', async () => {
  const { createCavePlanetSpecimen } = await import('../src/core/world/CavePlanetSpecimen.js');
  const specimen = createCavePlanetSpecimen();
  const diameter = specimen.metadata.passageRadius * 2;
  const planetDiameter = specimen.metadata.planetRadius * 2;
  assert.equal(diameter, 1);
  assert.equal(100 * diameter / planetDiameter, 5);
  assert.ok(specimen.analyticTruth.sample({x:-specimen.metadata.radialDirection[0]*9.7,y:-specimen.metadata.radialDirection[1]*9.7,z:-specimen.metadata.radialDirection[2]*9.7}) < 0);
});
