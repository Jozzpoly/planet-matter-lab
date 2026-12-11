// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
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
