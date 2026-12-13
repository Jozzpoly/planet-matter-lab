import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../src/core/surface/marchingTetrahedra.js';

const sphereSdf = (point) =>
  Math.hypot(point.x, point.y, point.z) - 7;

test('Marching Tetrahedra winding depends only on stored samples, not the live sampler', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 20,
    cellSize: 1,
    offsetFractions: [0, 0, 0],
    sampler: sphereSdf,
  });
  const storedValues = new Float64Array(grid.values);
  const original = extractMarchingTetrahedra(grid);

  // Mutating only the callback must not change geometry or winding.
  grid.sampler = (point) => -sphereSdf(point);
  const invertedSampler = extractMarchingTetrahedra(grid);

  assert.deepEqual(grid.values, storedValues);
  assert.deepEqual(invertedSampler.positions, original.positions);
  assert.equal(invertedSampler.triangleCount, original.triangleCount);

  // Extraction must also work after the source callback is no longer available.
  grid.sampler = () => {
    throw new Error('The populated grid must be sufficient for extraction.');
  };
  const detachedSampler = extractMarchingTetrahedra(grid);
  assert.deepEqual(detachedSampler.positions, original.positions);
  assert.equal(detachedSampler.triangleCount, original.triangleCount);

  // For this convex analytic sphere fixture, every emitted normal must point
  // away from the origin. This checks orientation, not only repeatability.
  for (let offset = 0; offset < original.positions.length; offset += 9) {
    const ax = original.positions[offset];
    const ay = original.positions[offset + 1];
    const az = original.positions[offset + 2];
    const bx = original.positions[offset + 3];
    const by = original.positions[offset + 4];
    const bz = original.positions[offset + 5];
    const cx = original.positions[offset + 6];
    const cy = original.positions[offset + 7];
    const cz = original.positions[offset + 8];

    const abx = bx - ax, aby = by - ay, abz = bz - az;
    const acx = cx - ax, acy = cy - ay, acz = cz - az;
    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;
    const centreX = (ax + bx + cx) / 3;
    const centreY = (ay + by + cy) / 3;
    const centreZ = (az + bz + cz) / 3;

    assert.ok(
      nx * centreX + ny * centreY + nz * centreZ > 0,
      `triangle at offset ${offset} must face away from the sphere centre`,
    );
  }
});
