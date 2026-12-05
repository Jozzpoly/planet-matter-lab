import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { probePlanetSpecimen } from '../src/core/planetFieldProbe.js';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';

const affine = (p) => 2 * p.x - 3 * p.y + 0.5 * p.z - 1.25;

const makeSpecimen = (options = {}) => {
  const grid = new ScalarVertexGrid({
    cellResolution: 4,
    cellSize: 1,
    offsetFractions: [0.2, -0.1, 0.3],
    sampler: affine,
  });
  return { grid, truth: options.truth ?? affine };
};

test('probe interpolates an offset-aware cell from its eight stored Float64 samples', () => {
  const specimen = makeSpecimen();
  delete specimen.grid.sampler;
  const point = { x: -0.55, y: 0.4, z: -0.95 };
  const result = probePlanetSpecimen(specimen, point);

  assert.deepEqual(result.cellAddress, [1, 2, 0]);
  assert.ok(Math.abs(result.cellFraction[0] - 0.25) < 1e-12);
  assert.ok(Math.abs(result.cellFraction[1] - 0.5) < 1e-12);
  assert.ok(Math.abs(result.cellFraction[2] - 0.75) < 1e-12);
  assert.deepEqual(result.corners.map((corner) => corner.address), [
    [1, 2, 0], [2, 2, 0], [1, 3, 0], [2, 3, 0],
    [1, 2, 1], [2, 2, 1], [1, 3, 1], [2, 3, 1],
  ]);
  assert.ok(Math.abs(result.fieldValue - affine(point)) < 1e-12);
  assert.equal(result.truthValue, affine(point));
  assert.ok(Math.abs(result.delta) < 1e-12);
  assert.equal(result.signsAgree, true);
  assert.equal(result.corners[0].uploadFloat32, Math.fround(result.corners[0].value));
  assert.equal(result.corners[0].uploadDelta, result.corners[0].uploadFloat32 - result.corners[0].value);
  assert.equal(result.nearestVertex.address.length, 3);
});

test('probe handles the maximum grid corner without generating an out-of-range cell', () => {
  const specimen = makeSpecimen();
  const point = specimen.grid.vertexPosition(4, 4, 4);
  const result = probePlanetSpecimen(specimen, point);
  assert.deepEqual(result.cellAddress, [3, 3, 3]);
  assert.deepEqual(result.cellFraction, [1, 1, 1]);
  assert.deepEqual(result.corners[7].address, [4, 4, 4]);
  assert.equal(result.fieldValue, specimen.grid.value(4, 4, 4));
});

test('probe reports a field/truth sign disagreement instead of hiding it', () => {
  const specimen = makeSpecimen({ truth: () => 100 });
  const result = probePlanetSpecimen(specimen, { x: -0.55, y: 0.4, z: -0.95 });
  assert.equal(result.fieldClass, 'solid');
  assert.equal(result.truthClass, 'air');
  assert.equal(result.signsAgree, false);
  assert.ok(result.delta < 0);
});

test('probe rejects invalid data and points outside the stored grid', () => {
  const specimen = makeSpecimen();
  assert.throws(() => probePlanetSpecimen(specimen, { x: NaN, y: 0, z: 0 }), /finite world coordinates/);
  assert.throws(() => probePlanetSpecimen(specimen, { x: 100, y: 0, z: 0 }), /outside the sampled grid/);
  assert.throws(() => probePlanetSpecimen({ ...specimen, truth: () => NaN }, { x: 0, y: 0, z: 0 }), /non-finite value/);
  const broken = { grid: { ...specimen.grid, values: new Float32Array(2) }, truth: affine };
  assert.throws(() => probePlanetSpecimen(broken, { x: 0, y: 0, z: 0 }), /Float64 ScalarVertexGrid/);
});

test('probe reads a real PLANET-001 sphere-and-tunnel specimen', () => {
  const specimen = createPlanetSpecimen();
  assert.equal(specimen.grid.sampler, undefined);
  const point = { x: 0.2, y: 3, z: 0.3 };
  const result = probePlanetSpecimen(specimen, point);

  assert.equal(result.corners.length, 8);
  assert.ok(result.corners.every((corner) => Number.isFinite(corner.value)));
  assert.equal(result.truthClass, 'solid');
  assert.equal(result.fieldClass, 'solid');
  assert.equal(result.signsAgree, true);
  assert.ok(Number.isFinite(result.fieldValue));
  assert.ok(Number.isFinite(result.delta));
  assert.equal(result.nearestVertex.value, specimen.grid.value(...result.nearestVertex.address));
});
