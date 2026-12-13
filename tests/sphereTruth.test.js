import test from 'node:test';
import assert from 'node:assert/strict';
import { SphereTruth } from '../src/core/geometry/SphereTruth.js';
import { vec3 } from '../src/core/math/vec3.js';

const sphere = new SphereTruth({ center: vec3(1, 2, 3), radius: 5 });
const close = (actual, expected, tolerance = 1e-12) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);

test('sphere returns signed distance around its boundary', () => {
  close(sphere.signedDistance(vec3(6, 2, 3)), 0);
  close(sphere.signedDistance(vec3(4, 2, 3)), -2);
  close(sphere.signedDistance(vec3(9, 2, 3)), 3);
});

test('sphere returns outward unit normal', () => {
  assert.deepEqual(sphere.normal(vec3(1, 7, 3)), vec3(0, 1, 0));
});

test('sphere projects arbitrary points to the surface', () => {
  assert.deepEqual(sphere.projectToSurface(vec3(1, 12, 3)), vec3(1, 7, 3));
});

test('sphere computes analytic volume and surface area', () => {
  close(sphere.volume(), (4 / 3) * Math.PI * 125);
  close(sphere.surfaceArea(), 4 * Math.PI * 25);
});

test('sphere rejects invalid radii', () => {
  assert.throws(() => new SphereTruth({ center: vec3(0, 0, 0), radius: 0 }));
});
