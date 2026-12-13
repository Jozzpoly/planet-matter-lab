// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const specimenFor = (sampler) => ({
  grid: new ScalarVertexGrid({ cellResolution: 8, cellSize: 1, sampler }),
  metadata: { specimenId: 'CAVE-001', specimenVersion: 4, geometryProfile: 'walkable-room-v1', fieldSignConvention: 'positive-air-negative-solid' },
});
const sphere = (center, radius) => ({ type: 'sphere', center, radius });
const capsule = (start, end, radius) => ({ type: 'capsule', start, end, radius });

test('strictly positive stored field certifies the complete sphere as clear and binds world revision', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 2), worldId: 'test-planet', worldRevision: 17 });
  const result = query.queryStaticShape(sphere({ x: 0.1, y: -0.2, z: 0.3 }, 0.35));
  assert.equal(result.status, 'clear');
  assert.equal(result.world.id, 'test-planet');
  assert.equal(result.world.revision, 17);
  assert.equal(result.fieldContract.quality, 'approximate');
  assert.equal(result.certificate.strictPositiveLowerBound, true);
  assert.ok(result.diagnostics.visitedSubboxes > 0);
  assert.ok(result.diagnostics.certifiedSubboxes > 0);
});

test('negative field witness is an actual point strictly inside the queried sphere', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.x - 0.1), worldRevision: 5 });
  const shape = sphere({ x: 0, y: 0, z: 0 }, 0.3);
  const result = query.queryStaticShape(shape);
  assert.equal(result.status, 'penetrating');
  assert.ok(result.witness.fieldValue < 0);
  const p = result.witness.position;
  assert.ok(Math.hypot(p.x - shape.center.x, p.y - shape.center.y, p.z - shape.center.z) < shape.radius);
});

test('domain escape is not reported as air or clear', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 2) });
  const result = query.queryStaticShape(sphere({ x: 3.9, y: 0, z: 0 }, 0.2));
  assert.equal(result.status, 'outside-domain');
});

test('subdivision budget exhaustion fails closed instead of treating an uncertain body as clear', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.x - 0.25), staticShapeMaxDepth: 0 });
  const result = query.queryStaticShape(sphere({ x: 0.4, y: 0, z: 0 }, 0.2));
  assert.equal(result.status, 'unresolved');
  assert.match(result.reason, /sub-box|boundary/);
});

test('unknown static shape remains explicitly unsupported', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 2) });
  const result = query.queryStaticShape({ type: 'box', min: { x: -1, y: -1, z: -1 }, max: { x: 1, y: 1, z: 1 } });
  assert.equal(result.status, 'unsupported');
});

test('short-sphere cover certifies a complete capsule in strictly positive air', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 3), worldId: 'capsule-world', worldRevision: 8 });
  const shape = { type: 'capsule', start: { x: 0.1, y: -0.8, z: 0 }, end: { x: 0.1, y: 0.8, z: 0 }, radius: 0.22 };
  const result = query.queryStaticShape(shape);
  assert.equal(result.status, 'clear');
  assert.equal(result.world.id, 'capsule-world');
  assert.equal(result.world.revision, 8);
  assert.match(result.certificate.method, /capsule-covered/);
  assert.ok(result.diagnostics.sphereQueries > 1);
});

test('capsule overlap requires a negative witness inside the actual capsule', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.x - 0.1) });
  const shape = { type: 'capsule', start: { x: 0, y: -0.8, z: 0 }, end: { x: 0, y: 0.8, z: 0 }, radius: 0.22 };
  const result = query.queryStaticShape(shape);
  assert.equal(result.status, 'penetrating');
  assert.ok(result.witness.fieldValue < 0);
  const p = result.witness.position;
  assert.ok(Math.hypot(p.x, p.z) < shape.radius);
  assert.ok(p.y >= -1.02 && p.y <= 1.02);
});

test('capsule cover overlap outside the true capsule fails closed as unresolved', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor((p) => p.x - 0.2795) });
  const shape = { type: 'capsule', start: { x: 0.5, y: -0.5, z: 0 }, end: { x: 0.5, y: 0.5, z: 0 }, radius: 0.22 };
  const result = query.queryStaticShape(shape);
  assert.equal(result.status, 'unresolved');
  assert.equal(result.witness, undefined);
});

test('capsule escaping the stored field domain is outside-domain', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 3) });
  const shape = { type: 'capsule', start: { x: 3.8, y: 0, z: 0 }, end: { x: 3.8, y: 1, z: 0 }, radius: 0.3 };
  assert.equal(query.queryStaticShape(shape).status, 'outside-domain');
});

test('capsule end-cap penetration cannot be hidden by an undersized midpoint cover', () => {
  const specimen = specimenFor((p) => p.x - 0.52);
  const query = createTrilinearWorldQuery({ specimen, staticShapeMaxDepth: 12 });
  const result = query.queryStaticShape(capsule(
    { x: 1, y: 0, z: 0 },
    { x: 2, y: 0, z: 0 },
    0.5,
  ));
  assert.notEqual(result.status, 'clear');
  if (result.status === 'penetrating') {
    assert.ok(result.witness.position.x < 0.52);
    assert.ok(Math.hypot(result.witness.position.x - 1, result.witness.position.y, result.witness.position.z) < 0.5);
  }
});

test('capsule subdivision budget is global across its complete cover, not reset per sphere', () => {
  const query = createTrilinearWorldQuery({ specimen: specimenFor(() => 3), staticShapeMaxVisitedSubboxes: 1 });
  const shape = { type: 'capsule', start: { x: 0, y: -0.8, z: 0 }, end: { x: 0, y: 0.8, z: 0 }, radius: 0.22 };
  const result = query.queryStaticShape(shape);
  assert.equal(result.status, 'unresolved');
  assert.ok(result.diagnostics.visitedSubboxes <= 1);
});

test('affine plane adversarial matrix never certifies spheres that cross into the negative half-space', () => {
  const specimen = specimenFor((p) => p.x);
  const query = createTrilinearWorldQuery({ specimen });
  for (let index = 0; index < 31; index += 1) {
    const centerX = -0.9 + index * 0.06;
    const radius = 0.12 + (index % 5) * 0.035;
    const result = query.queryStaticShape(sphere({ x: centerX, y: 0.13, z: -0.17 }, radius));
    if (centerX - radius <= 0) assert.notEqual(result.status, 'clear', `false clear at x=${centerX}, r=${radius}`);
    if (centerX - radius > 0) assert.equal(result.status, 'clear', `missed clear sphere at x=${centerX}, r=${radius}`);
  }
});
