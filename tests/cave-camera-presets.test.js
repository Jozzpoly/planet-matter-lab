import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import {
  createCaveCameraPreset,
  parseCaveCameraState,
  serializeCaveCameraState,
} from '../src/core/world/CaveCameraPresets.js';

const specimen = createCavePlanetSpecimen();
const metadata = specimen.metadata;
const distance = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]));
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const assertObliqueEntrance = (view, world, radial) => {
  const cameraRadius = distance(view.position, [0, 0, 0]);
  const targetRadius = distance(view.target, [0, 0, 0]);
  const cameraAxial = dot(view.position, radial);
  const cameraLateral = distance(view.position, radial.map((value) => value * cameraAxial));
  assert.ok(cameraRadius > world.planetRadius);
  assert.ok(targetRadius < world.planetRadius);
  assert.ok(cameraLateral > world.passageRadius + 0.5, 'the entrance camera must approach off-axis');
  assert.ok(Math.abs(dot(view.target, radial) - targetRadius) < 1e-10);

  const ray = view.target.map((value, index) => value - view.position[index]);
  const a = dot(ray, ray);
  const b = 2 * dot(view.position, ray);
  const c = dot(view.position, view.position) - world.planetRadius ** 2;
  const discriminant = b ** 2 - 4 * a * c;
  assert.ok(discriminant >= 0, 'the approach ray must intersect the planetary shell');
  const roots = [
    (-b - Math.sqrt(discriminant)) / (2 * a),
    (-b + Math.sqrt(discriminant)) / (2 * a),
  ];
  const shellT = roots.find((value) => value >= 0 && value <= 1);
  assert.notEqual(shellT, undefined, 'the shell crossing must lie between camera and target');
  const crossing = view.position.map((value, index) => value + ray[index] * shellT);
  const crossingAxial = dot(crossing, radial);
  const crossingLateral = distance(crossing, radial.map((value) => value * crossingAxial));
  assert.ok(
    crossingLateral < world.passageRadius * 0.25,
    'the oblique sightline must still pass through the small entrance aperture',
  );
};

test('entrance preset frames the mouth from an oblique approach without missing the aperture', () => {
  const view = createCaveCameraPreset(metadata, 'entrance');
  assertObliqueEntrance(view, metadata, metadata.radialDirection);
});

test('oblique entrance approach remains valid across rotated cave placements', () => {
  for (const radialDirection of [[3, 2, 6], [-6, 2, 1], [1, 8, -3], [-2, -4, -7], [0, 1, 0], [0, -1, 0]]) {
    const radialLength = Math.hypot(...radialDirection);
    const radial = radialDirection.map((value) => value / radialLength);
    const rotatedMetadata = { ...metadata, radialDirection };
    const view = createCaveCameraPreset(rotatedMetadata, 'entrance');
    assertObliqueEntrance(view, rotatedMetadata, radial);
  }
});

test('chamber preset stays inside and off-axis for rotated cave placements', () => {
  for (const radialDirection of [[3, 2, 6], [-6, 2, 1], [1, 8, -3], [-2, -4, -7], [0, 1, 0], [0, -1, 0]]) {
    const radialLength = Math.hypot(...radialDirection);
    const radial = radialDirection.map((value) => value / radialLength);
    const chamberCenter = radial.map((value) => value * 7.8);
    const rotatedMetadata = { ...metadata, radialDirection, chamberCenter };
    const view = createCaveCameraPreset(rotatedMetadata, 'chamber');
    const cameraDelta = view.position.map((value, index) => value - chamberCenter[index]);
    const targetOffset = distance(view.target, chamberCenter);
    const cameraOffset = distance(view.position, chamberCenter);
    const axial = dot(cameraDelta, radial);
    const lateral = Math.hypot(...cameraDelta.map((value, index) => value - radial[index] * axial));
    const sightLine = view.target.map((value, index) => value - view.position[index]);
    const sightLineLengthSquared = dot(sightLine, sightLine);
    const closestT = Math.max(0, Math.min(1, -dot(cameraDelta, sightLine) / sightLineLengthSquared));
    const closestToPassageAxis = cameraDelta.map((value, index) => value + sightLine[index] * closestT);
    const closestAxial = dot(closestToPassageAxis, radial);
    const passageAxisClearance = Math.hypot(...closestToPassageAxis.map(
      (value, index) => value - radial[index] * closestAxial,
    ));
    assert.ok(cameraOffset < metadata.chamberRadius);
    assert.ok(targetOffset < metadata.chamberRadius);
    assert.ok(lateral > 0.5, 'the chamber camera must be deliberately off-axis');
    assert.ok(closestAxial >= -1e-9, 'the closest approach lies on or beyond the chamber-centre end of the passage');
    assert.ok(
      passageAxisClearance > metadata.passageRadius + 0.10,
      'the chamber camera must look past the passage axis toward an interior wall',
    );
    const sightDirection = sightLine.map((value) => value / Math.sqrt(sightLineLengthSquared));
    const cameraProjection = dot(cameraDelta, sightDirection);
    const wallDiscriminant = cameraProjection ** 2
      + metadata.chamberRadius ** 2
      - dot(cameraDelta, cameraDelta);
    assert.ok(wallDiscriminant > 0, 'the chamber sight ray must intersect the chamber boundary');
    const wallHitDistance = -cameraProjection + Math.sqrt(wallDiscriminant);
    assert.ok(
      wallHitDistance > Math.sqrt(sightLineLengthSquared),
      'the chamber wall must lie beyond the interior camera target',
    );
    assert.ok(dot(sightLine, radial) > 0);
  }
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


test('exterior preset keeps the rotated cave entrance on the camera-facing hemisphere', () => {
  for (const radialDirection of [[3, 2, 6], [-6, 2, 1], [1, 8, -3], [-2, -4, -7]]) {
    const view = createCaveCameraPreset({
      ...metadata,
      radialDirection,
    }, 'exterior');
    const radialLength = Math.hypot(...radialDirection);
    const radial = radialDirection.map((value) => value / radialLength);
    const cameraDirection = view.position.map((value) => value / distance(view.position, [0, 0, 0]));
    assert.ok(dot(cameraDirection, radial) > 0.94);
    assert.deepEqual(view.target, [0, 0, 0]);
  }
});

test('custom CAVE camera links round-trip all six orbit values without decimal loss', () => {
  const state = {
    yaw: -2.23456789012345,
    pitch: 0.45678901234567,
    distance: 5.67890123456789,
    target: [1.23456789012345, -2.3456789012345, 0.98765432109876],
  };
  const encoded = serializeCaveCameraState(state, metadata);
  assert.deepEqual(parseCaveCameraState(encoded, metadata), state);
});

test('custom CAVE camera URLs reject incomplete, non-finite and out-of-range poses atomically', () => {
  for (const encoded of [
    '',
    '1,2,3',
    '1,2,3,4,5,',
    '1,NaN,3,4,5,6',
    '1,1.54,3,4,5,6',
    '1,0,101,0,0,0',
    '1,0,3,101,0,0',
  ]) {
    assert.equal(parseCaveCameraState(encoded, metadata), null, encoded);
  }
  assert.throws(() => serializeCaveCameraState({
    yaw: 0, pitch: 2, distance: 3, target: [0, 0, 0],
  }, metadata), /outside the supported URL contract/);
});
