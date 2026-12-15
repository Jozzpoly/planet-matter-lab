// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { createTrilinearStaticShapeQuery } from '../src/core/world/createTrilinearStaticShapeQuery.js';

// This is a deliberate negative control. It reproduces a false-CLEAR in the
// current static-shape query under the continuous-world geometry contract.
// The large translation is chosen so that the binary64 ulp is larger than
// the sphere's radius; the query must fail closed instead of certifying only
// the representable point(s) that survive its rounded AABB.
test('negative control: translated sub-ulp sphere can hide an interior negative trilinear region', () => {
  const centreCoordinate = 2 ** 52;
  const radius = 0.5;
  const cellSize = 64;
  const gridOffset = 2 ** 46;
  const grid = new ScalarVertexGrid({
    cellResolution: 4,
    cellSize,
    offsetFractions: [gridOffset, gridOffset, gridOffset],
    sampler: ({ x }) => 1 - 8 * (x - centreCoordinate),
  });

  // At this magnitude the positive sphere AABB endpoint rounds inward:
  // centre + radius is exactly the same Float64 value as centre.
  assert.equal(centreCoordinate + radius, centreCoordinate);
  assert.equal(centreCoordinate - radius, centreCoordinate - radius);

  // The stored trilinear interpolant along +X runs from +1 at the centre
  // vertex to -511 one cell later. In exact local coordinates, the point
  // centre + 1/4 wu is 1/256 of the way through that cell:
  // f = 1 + (-511 - 1) / 256 = -1. It is strictly inside the radius-0.5
  // sphere, although centre + 1/4 cannot be represented as an absolute
  // Float64 world coordinate at 2^52.
  const atCentre = grid.value(2, 2, 2);
  const oneCellAlongX = grid.value(3, 2, 2);
  const localFraction = (1 / 4) / cellSize;
  const exactLocalInterpolant = atCentre + (oneCellAlongX - atCentre) * localFraction;
  assert.equal(atCentre, 1);
  assert.equal(oneCellAlongX, -511);
  assert.equal(localFraction, 1 / 256);
  assert.equal(exactLocalInterpolant, -1);
  assert.ok(1 / 4 < radius);

  const query = createTrilinearStaticShapeQuery({ grid });
  const result = query({
    type: 'sphere',
    center: {
      x: centreCoordinate,
      y: centreCoordinate,
      z: centreCoordinate,
    },
    radius,
  });

  // Current behavior: the AABB loses the +X half-cap; neighboring cells are
  // pruned using a world-coordinate-scaled distance error; the remaining
  // sub-boxes certify the positive centre-side region and return CLEAR.
  // This passing test means the negative control has reproduced the defect.
  assert.equal(result.status, 'clear');
  assert.equal(result.certificate?.strictPositiveLowerBound, true);
});
