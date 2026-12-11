// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';
import {
  createPlanetaryPawn,
  stepPlanetaryPawn,
} from '../src/core/geometry/planetaryPresence.js';

const makeKinkedPlaneGrid = () => new ScalarVertexGrid({
  cellResolution: 2,
  cellSize: 1,
  sampler: (point) => point.x < 0
    ? point.x + point.y - 0.2
    : 2 * point.x + point.y - 0.2,
});

const makeSpecimen = (grid) => ({
  grid,
  metadata: {
    specimenId: 'CAVE-001',
    specimenVersion: 'presence-v0-up-policy-negative-control',
    geometryProfile: 'synthetic-planar-wall',
    fieldSignConvention: 'positive-air-negative-solid',
  },
});

const zeroGravity = () => [0, 0, 0];

test('negative control: Presence v0 chooses one side of a discontinuous boundary gradient', () => {
  const grid = makeKinkedPlaneGrid();
  const query = createTrilinearWorldQuery({ specimen: makeSpecimen(grid) });
  const point = { x: 0, y: 0.2, z: 0.2 };
  const queryResult = query.samplePoint(point);

  assert.equal(queryResult.status, 'resolved');
  assert.equal(queryResult.field.gradientStatus, 'unresolved-cell-boundary-gradient');
  assert.equal(queryResult.field.gradient, null);

  const pawn = createPlanetaryPawn({
    position: [point.x, point.y, point.z],
    forward: [0, 0, 1],
    up: [0, 1, 0],
    radius: 0.22,
  });
  const next = stepPlanetaryPawn(pawn, grid, zeroGravity);

  // The current motor bypasses the query's unresolved-gradient status.
  assert.equal(next.grounded, false);
  assert.deepEqual(next.up, [2 / Math.sqrt(5), 1 / Math.sqrt(5), 0]);
});

test('negative control: Presence v0 adopts a distant wall normal without contact or support', () => {
  const grid = makeKinkedPlaneGrid();
  const point = { x: 0.5, y: 0.7, z: 0.2 };
  const query = createTrilinearWorldQuery({ specimen: makeSpecimen(grid) });
  const queryResult = query.samplePoint(point);

  assert.equal(queryResult.field.gradientStatus, 'resolved');
  assert.ok(Math.abs(queryResult.field.gradient[0] - 2) < 1e-12);
  assert.ok(Math.abs(queryResult.field.gradient[1] - 1) < 1e-12);
  assert.ok(Math.abs(queryResult.field.gradient[2]) < 1e-12);
  assert.ok(queryResult.field.value / Math.sqrt(5) > 0.22);

  const pawn = createPlanetaryPawn({
    position: [point.x, point.y, point.z],
    forward: [0, 0, 1],
    up: [0, 1, 0],
    radius: 0.22,
  });
  const next = stepPlanetaryPawn(pawn, grid, zeroGravity);

  assert.equal(next.grounded, false);
  assert.deepEqual(next.position, pawn.position);
  assert.deepEqual(next.up, [2 / Math.sqrt(5), 1 / Math.sqrt(5), 0]);
});


test('World Query conservatively rejects a cell boundary even when both one-sided gradients agree', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 2,
    cellSize: 1,
    sampler: (point) => 2 * point.x - 3 * point.y + 4 * point.z + 0.5,
  });
  const point = { x: 0, y: 0.2, z: 0.2 };
  const query = createTrilinearWorldQuery({ specimen: makeSpecimen(grid) });
  const result = query.samplePoint(point);

  assert.equal(result.status, 'resolved');
  assert.equal(result.field.gradientStatus, 'unresolved-cell-boundary-gradient');
  assert.equal(result.field.gradient, null);

  const epsilon = 1e-6;
  const left = sampleTrilinearScalarField(grid, { ...point, x: point.x - epsilon });
  const right = sampleTrilinearScalarField(grid, { ...point, x: point.x + epsilon });

  for (let axis = 0; axis < 3; axis += 1) {
    assert.ok(Math.abs(left.gradient[axis] - right.gradient[axis]) < 1e-9);
  }
  assert.deepEqual(left.gradient, [2, -3, 4]);
  assert.deepEqual(right.gradient, [2, -3, 4]);
});
