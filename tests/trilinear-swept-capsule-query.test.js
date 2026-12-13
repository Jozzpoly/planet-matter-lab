// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const specimenFor = (sampler) => ({
  grid: new ScalarVertexGrid({ cellResolution: 8, cellSize: 1, sampler }),
  metadata: { specimenId: 'CAVE-001', specimenVersion: 4, geometryProfile: 'walkable-room-v1', fieldSignConvention: 'positive-air-negative-solid' },
});
const motion = (overrides = {}) => ({
  startCenter: { x: -0.5, y: 0, z: 0 },
  endCenter: { x: 0.5, y: 0, z: 0 },
  upStart: [0, 1, 0],
  upEnd: [0, 1, 0],
  radius: 0.2,
  halfSegmentLength: 0.5,
  ...overrides,
});

test('swept capsule certifies linear translation in positive air', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 2), worldId: 'sweep-world', worldRevision: 12 });
  const result = query.querySweptCapsule(motion());
  assert.equal(result.status, 'clear');
  assert.equal(result.world.id, 'sweep-world');
  assert.equal(result.world.revision, 12);
  assert.equal(result.certificate.strictPositiveLowerBound, true);
  assert.ok(result.diagnostics.certifiedIntervals > 0);
});

test('swept capsule reports blocked only with a negative witness inside the actual moving body', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.x - 0.1) });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: -0.8, y: 0, z: 0 },
    endCenter: { x: 0.8, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [0, 1, 0],
  }));
  assert.equal(result.status, 'blocked');
  assert.ok(result.witness.fieldValue < 0);
  assert.ok(result.witness.time >= 0 && result.witness.time <= 1);
  assert.ok(result.witness.distanceToAxis < 0.2);
});

test('a negative sample in the conservative cover is not a body collision', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.z + 0.5), sweptCapsuleMaxDepth: 8 });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: -1, y: 0, z: 0 },
    endCenter: { x: 1, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [0, 1, 0],
  }));
  assert.equal(result.status, 'clear');
  assert.ok(result.diagnostics.coverOnlyNegativeWitnesses > 0);
  assert.ok(result.diagnostics.certifiedIntervals > 1);
});

test('rotation is covered by an angular envelope around the midpoint capsule', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 1) });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: 0, y: 0, z: 0 },
    endCenter: { x: 0, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [1, 0, 0],
  }));
  assert.equal(result.status, 'clear');
  assert.ok(result.diagnostics.maxRotationPadding > 0.2);
});

test('a rotation-only cover witness outside the actual swept capsule is subdivided, not blocked', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.x + 0.45), sweptCapsuleMaxDepth: 8 });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: 0, y: 0, z: 0 },
    endCenter: { x: 0, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [0, 0, 1],
  }));
  assert.equal(result.status, 'clear');
  assert.ok(result.diagnostics.coverOnlyNegativeWitnesses > 0);
  assert.ok(result.diagnostics.certifiedIntervals > 1);
});

test('a rotation that carries the actual capsule into solid returns a verified block', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.z + 0.5), sweptCapsuleMaxDepth: 8 });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: 0, y: 0, z: 0 },
    endCenter: { x: 0, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [0, 0, 1],
  }));
  assert.equal(result.status, 'blocked');
  assert.ok(result.witness.time >= 0 && result.witness.time <= 1);
  assert.ok(result.witness.distanceToAxis < 0.2);
});

test('ambiguous antipodal orientation does not produce a clear result', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 1) });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: 0, y: 0, z: 0 },
    endCenter: { x: 0, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [0, -1, 0],
  }));
  assert.equal(result.status, 'unresolved');
});

test('swept query budget exhaustion fails closed', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.z + 0.5), sweptCapsuleMaxDepth: 8, sweptCapsuleMaxQueries: 1 });
  const result = query.querySweptCapsule(motion({
    startCenter: { x: -1, y: 0, z: 0 },
    endCenter: { x: 1, y: 0, z: 0 },
    upStart: [0, 1, 0], upEnd: [0, 1, 0],
  }));
  assert.equal(result.status, 'unresolved');
});
