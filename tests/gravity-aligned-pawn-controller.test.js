// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGravityAlignedPawnController } from '../src/render/GravityAlignedPawnController.js';

const world = Object.freeze({ id: 'controller-test-world', revision: 3 });
const query = {
  world,
  fieldContract: { signConvention: 'positive-air-negative-solid' },
  sampleGravity: () => ({
    status: 'resolved', world, sourceId: 'test-gravity', quality: 'approximate',
    acceleration: [0, -9.81, 0],
  }),
  samplePoint: () => ({ status: 'resolved', world, field: { value: 1 } }),
  sampleBoundaryNormalEvidence: () => ({ status: 'unavailable', world }),
  queryStaticShape: () => ({
    status: 'clear', world, certificate: { strictPositiveLowerBound: true },
  }),
  querySweptCapsule: () => ({
    status: 'clear', world, certificate: { strictPositiveLowerBound: true },
  }),
};

const createViewport = () => ({
  pawn: null,
  cameraCalls: 0,
  camera() {
    this.cameraCalls += 1;
    return {
      position: [0, 5, -4],
      target: [0, 5, 0],
      forward: [0, 0, 1],
      right: [1, 0, 0],
      up: [0, 1, 0],
    };
  },
  setPawnState(pawn) {
    this.pawn = pawn;
  },
});

const spawnOptions = {
  position: [0, 5, 0],
  forwardHint: [0, 0, 1],
  radius: 0.22,
  halfSegmentLength: 0.68,
};

test('controller publishes the gravity motor through the viewport adapter and clears it', () => {
  const viewport = createViewport();
  const controller = createGravityAlignedPawnController({ query, viewport, spawnOptions });

  assert.ok(viewport.pawn);
  assert.deepEqual(Object.keys(viewport.pawn).sort(), [
    'forward', 'halfSegmentLength', 'position', 'radius', 'up',
  ]);
  assert.deepEqual(viewport.pawn.position, spawnOptions.position);
  assert.deepEqual(viewport.pawn.up, [0, 1, 0]);
  assert.equal(controller.getState().world.id, world.id);

  controller.clear();
  assert.equal(viewport.pawn, null);
});

test('controller resolves camera-relative input on each fixed step and republishes the new pose', () => {
  const viewport = createViewport();
  const controller = createGravityAlignedPawnController({ query, viewport, spawnOptions });
  const start = controller.getState().position;

  const next = controller.step({ forward: 1 }, 1 / 60);

  assert.equal(viewport.cameraCalls, 1);
  assert.ok(next.position[2] > start[2], 'W must move along the viewport camera heading');
  assert.ok(next.position[1] < start[1], 'gravity must advance in the local gravity frame');
  assert.deepEqual(viewport.pawn.position, next.position);
  assert.deepEqual(viewport.pawn.up, next.frame.up);
});

test('controller reset recreates a certified spawn and republishes the reset state', () => {
  const viewport = createViewport();
  const controller = createGravityAlignedPawnController({ query, viewport, spawnOptions });
  controller.step({ forward: 1 }, 1 / 60);
  assert.notDeepEqual(controller.getState().position, spawnOptions.position);

  const reset = controller.reset();
  assert.deepEqual(reset.position, spawnOptions.position);
  assert.deepEqual(viewport.pawn.position, spawnOptions.position);
  assert.equal(reset.world.revision, world.revision);
});
