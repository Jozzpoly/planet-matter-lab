// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { measureGravityAlignedNormalGap } from '../src/render/GravityAlignedPawnDiagnostics.js';

const world = Object.freeze({ id: 'normal-gap-test-world', revision: 9 });
const walker = (overrides = {}) => ({
  world,
  position: [0, 0.96, 0],
  frame: { up: [0, 1, 0] },
  supportNormal: [0, 1, 0],
  grounded: true,
  radius: 0.22,
  halfSegmentLength: 0.68,
  ...overrides,
});
const planeQuery = (sampleWorld = world) => ({
  world,
  fieldContract: { signConvention: 'positive-air-negative-solid' },
  samplePoint: (position) => ({
    status: 'resolved',
    world: sampleWorld,
    field: { value: position.y },
  }),
});

test('support-normal diagnostic measures the local capsule-plane gap, not the gravity-foot ray', () => {
  const result = measureGravityAlignedNormalGap(planeQuery(), walker(), { iterations: 20 });
  assert.equal(result.status, 'resolved');
  assert.ok(Math.abs(result.normalGap - 0.06) < 2e-6);
  assert.ok(Math.abs(result.axisToBoundary - 0.28) < 2e-6);
  assert.deepEqual(result.supportNormal, [0, 1, 0]);
  assert.equal(result.world.revision, world.revision);
});

test('normal-gap diagnostic fails closed on a stale field sample', () => {
  const foreignWorld = { id: world.id, revision: world.revision + 1 };
  const result = measureGravityAlignedNormalGap(planeQuery(foreignWorld), walker());
  assert.equal(result.status, 'unresolved');
  assert.match(result.reason, /world-revision-mismatch/);
});

test('normal-gap diagnostic does not invent a gap without classified grounded support', () => {
  const result = measureGravityAlignedNormalGap(planeQuery(), walker({
    grounded: false,
    supportNormal: null,
  }));
  assert.equal(result.status, 'not-grounded');
  assert.equal(result.normalGap, undefined);
});

test('normal-gap diagnostic distinguishes a surface outside the support probe', () => {
  const query = {
    ...planeQuery(),
    samplePoint: (position) => ({
      status: 'resolved',
      world,
      field: { value: position.y + 1 },
    }),
  };
  const result = measureGravityAlignedNormalGap(query, walker());
  assert.equal(result.status, 'not-found');
});
