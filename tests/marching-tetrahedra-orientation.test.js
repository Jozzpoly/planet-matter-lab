import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../src/core/surface/marchingTetrahedra.js';

const sphereSdf = (point) =>
  Math.hypot(point.x, point.y, point.z) - 7;

test('diagnostic: Marching Tetrahedra winding depends on the live sampler, not only stored values', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 20,
    cellSize: 1,
    offsetFractions: [0, 0, 0],
    sampler: sphereSdf,
  });
  const storedValues = new Float64Array(grid.values);
  const original = extractMarchingTetrahedra(grid);

  // Deliberately change only the callable sampler. The populated scalar
  // samples and lattice positions remain byte-for-byte unchanged.
  grid.sampler = (point) => -sphereSdf(point);
  const invertedSampler = extractMarchingTetrahedra(grid);

  assert.deepEqual(grid.values, storedValues);
  assert.equal(invertedSampler.triangleCount, original.triangleCount);
  assert.equal(invertedSampler.positions.length, original.positions.length);

  let unchangedWindingCount = 0;
  let reversedWindingCount = 0;
  let changedGeometryCount = 0;

  for (let offset = 0; offset < original.positions.length; offset += 9) {
    const same = (a, b) => original.positions[offset + a] === invertedSampler.positions[offset + b];

    const firstVertexSame = same(0, 0) && same(1, 1) && same(2, 2);
    const secondThirdSwapped =
      same(3, 6) && same(4, 7) && same(5, 8)
      && same(6, 3) && same(7, 4) && same(8, 5);
    const sameOrder =
      same(3, 3) && same(4, 4) && same(5, 5)
      && same(6, 6) && same(7, 7) && same(8, 8);

    if (firstVertexSame && secondThirdSwapped) reversedWindingCount += 1;
    else if (firstVertexSame && sameOrder) unchangedWindingCount += 1;
    else changedGeometryCount += 1;
  }

  assert.equal(changedGeometryCount, 0);
  assert.ok(reversedWindingCount > 0);
  assert.equal(
    unchangedWindingCount + reversedWindingCount,
    original.triangleCount,
  );
});
