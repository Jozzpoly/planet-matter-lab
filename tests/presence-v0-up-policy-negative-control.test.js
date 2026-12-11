// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';
import {
  createPlanetaryPawn,
  stepPlanetaryPawn,
} from '../src/core/geometry/planetaryPresence.js';

const makeWallGrid = () => new ScalarVertexGrid({
  cellResolution: 2,
  cellSize: 1,
  sampler: (point) => point.x,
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

test('negative control: Presence v0 uses a boundary gradient rejected by World Query', () => {
  const grid = makeWallGrid();
  const query = createTrilinearWorldQuery({ specimen: makeSpecimen(grid) });
  const point = { x: 0, y: 0, z: 0 };
  const queryResult = query.samplePoint(point);

  assert.equal(queryResult.status, 'resolved');
  assert.equal(queryResult.field.gradientStatus, 'unresolved-cell-boundary-gradient');
  assert.equal(queryResult.field.gradient, null);

  const pawn = createPlanetaryPawn({
    position: [0, 0, 0],
    forward: [0, 0, 1],
    up: [0, 1, 0],
    radius: 0.22,
  });
  const next = stepPlanetaryPawn(pawn, grid, zeroGravity);

  // The current motor bypasses the query's unresolved-gradient status.
  assert.equal(next.grounded, false);
  assert.deepEqual(next.up, [1, 0, 0]);
});

test('negative control: Presence v0 adopts a distant wall normal without contact or support', () => {
  const grid = makeWallGrid();
  const point = { x: 0.5, y: 0.2, z: 0.2 };
  const query = createTrilinearWorldQuery({ specimen: makeSpecimen(grid) });
  const queryResult = query.samplePoint(point);

  assert.equal(queryResult.field.gradientStatus, 'resolved');
  assert.deepEqual(queryResult.field.gradient, [1, 0, 0]);
  assert.ok(queryResult.field.value > 0.22);

  const pawn = createPlanetaryPawn({
    position: [point.x, point.y, point.z],
    forward: [0, 0, 1],
    up: [0, 1, 0],
    radius: 0.22,
  });
  const next = stepPlanetaryPawn(pawn, grid, zeroGravity);

  assert.equal(next.grounded, false);
  assert.deepEqual(next.position, pawn.position);
  assert.deepEqual(next.up, [1, 0, 0]);
});
