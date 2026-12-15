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
  assert.ok(centreCoordinate - radius < centreCoordinate);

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


test('negative control: CAVE-scale swept-cover sphere can hide a sub-ulp negative trilinear cap', () => {
  // These are the current planetary-ramp lattice dimensions and one of its
  // exercised phase offsets. The radius is the conservative sphere-cover
  // radius for a 1.36 wu capsule segment split into 31 pieces:
  // 0.22 + (1.36 / 31) / 2.
  const halfExtent = 13;
  const cellResolution = 67;
  const cellSize = 26 / 67;
  const offsetFractions = [0.25, -0.2, 0.15];
  const centre = { x: 0, y: 8.606100202400377, z: 0 };
  const radius = 0.22 + 1.36 / (2 * 31);
  const cellIndex = 56;
  const rootLocal = 0.5007073453915407;
  const rootAfter = rootLocal - 1;

  // A valid stored Float64 trilinear field, linear only along the offset Y
  // axis. In cell 56 its endpoint values are rootLocal and rootAfter.
  const width = cellResolution + 1;
  const values = new Float64Array(width ** 3);
  for (let z = 0; z < width; z += 1) {
    for (let y = 0; y < width; y += 1) {
      for (let x = 0; x < width; x += 1) {
        values[x + width * (y + width * z)] = rootLocal + (cellIndex - y);
      }
    }
  }
  const grid = {
    cellResolution,
    vertexResolution: width,
    cellSize,
    halfExtent,
    offsetFractions,
    values,
  };

  // Recover the exact real coordinate represented by each binary64 input.
  // This is a tiny rational oracle for the geometric boundary and interpolant;
  // it does not reuse the query's rounded world-to-cell transform.
  const bitsView = new DataView(new ArrayBuffer(8));
  const gcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b !== 0n) [a, b] = [b, a % b];
    return a;
  };
  const Q = (numerator, denominator = 1n) => {
    let n = BigInt(numerator), d = BigInt(denominator);
    if (d < 0n) { n = -n; d = -d; }
    const divisor = gcd(n, d);
    return { n: n / divisor, d: d / divisor };
  };
  const exactFloat = (value) => {
    bitsView.setFloat64(0, value, false);
    const bits = bitsView.getBigUint64(0, false);
    const sign = (bits >> 63n) === 0n ? 1n : -1n;
    const exponent = Number((bits >> 52n) & 0x7ffn);
    const fraction = bits & ((1n << 52n) - 1n);
    assert.notEqual(exponent, 0x7ff, 'the rational oracle accepts finite Float64 values only');
    if (exponent === 0 && fraction === 0n) return Q(0n);
    const mantissa = exponent === 0 ? fraction : (1n << 52n) | fraction;
    const power = exponent === 0 ? -1074 : exponent - 1023 - 52;
    return power >= 0
      ? Q(sign * (mantissa << BigInt(power)))
      : Q(sign * mantissa, 1n << BigInt(-power));
  };
  const addQ = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
  const subQ = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
  const mulQ = (a, b) => Q(a.n * b.n, a.d * b.d);
  const divQ = (a, b) => Q(a.n * b.d, a.d * b.n);
  const lessQ = (a, b) => a.n * b.d < b.n * a.d;

  const exactCentre = exactFloat(centre.y);
  const exactRadius = exactFloat(radius);
  const exactHalfExtent = exactFloat(halfExtent);
  const exactCellSize = exactFloat(cellSize);
  const exactOffset = exactFloat(offsetFractions[1]);
  const exactCellIndex = Q(cellIndex);
  const exactWorldMaximum = addQ(addQ(exactCentre, exactRadius), exactHalfExtent);
  const exactGridCoordinate = subQ(divQ(exactWorldMaximum, exactCellSize), exactOffset);
  const exactLocalMaximum = subQ(exactGridCoordinate, exactCellIndex);

  // The actual query uses these rounded operations to construct its local
  // sub-box. The exact continuous-world coordinate lies slightly beyond it.
  const roundedOrigin = -halfExtent + offsetFractions[1] * cellSize;
  const roundedCellMinimum = roundedOrigin + cellIndex * cellSize;
  const roundedShapeMaximum = centre.y + radius;
  const queryLocalMaximum = (roundedShapeMaximum - roundedCellMinimum) / cellSize;
  const exactQueryLocalMaximum = exactFloat(queryLocalMaximum);

  // The trilinear zero lies between the query's rounded sub-box boundary and
  // the exact sphere boundary, both inside this one ordinary CAVE-scale cell.
  const exactRoot = divQ(exactFloat(rootLocal), subQ(exactFloat(rootLocal), exactFloat(rootAfter)));
  assert.ok(lessQ(exactQueryLocalMaximum, exactRoot));
  assert.ok(lessQ(exactRoot, exactLocalMaximum));

  const interiorLocal = divQ(addQ(exactRoot, exactLocalMaximum), Q(2));
  const interiorGridCoordinate = addQ(exactCellIndex, interiorLocal);
  const interiorWorldY = subQ(
    mulQ(addQ(interiorGridCoordinate, exactOffset), exactCellSize),
    exactHalfExtent,
  );
  const exactDistanceFromCentre = subQ(interiorWorldY, exactCentre);
  const exactInterpolant = addQ(
    exactFloat(rootLocal),
    mulQ(subQ(exactFloat(rootAfter), exactFloat(rootLocal)), interiorLocal),
  );
  assert.ok(lessQ(exactCentre, interiorWorldY), 'the interior point is on the positive-Y side of the sphere centre');
  assert.ok(lessQ(exactDistanceFromCentre, exactRadius), 'the interior point is strictly inside the sphere');
  assert.ok(lessQ(exactInterpolant, Q(0)), 'the continuous trilinear field is negative at that interior point');

  const query = createTrilinearStaticShapeQuery({ grid });
  const result = query({ type: 'sphere', center: centre, radius });

  // By source-level reproduction the query visits 64 cells: 56 are pruned and
  // the remaining 8 receive positive range certificates. No witness or
  // unresolved result is returned, despite the exact interior negative cap.
  assert.equal(result.status, 'clear');
  assert.equal(result.certificate?.strictPositiveLowerBound, true);
  assert.ok(result.diagnostics.certifiedSubboxes > 0);
});
