import test from 'node:test';
import assert from 'node:assert/strict';
import { classifySphereAabb } from '../src/core/experiments/conservativeSphereAabb.js';

const bufferView = new DataView(new ArrayBuffer(8));
const normalize = ({ numerator, exponent }) => {
  if (numerator === 0n) return { numerator: 0n, exponent: 0 };
  let n = numerator, e = exponent;
  while ((n & 1n) === 0n) { n >>= 1n; e += 1; }
  return { numerator: n, exponent: e };
};
const exactFloat = (value) => {
  bufferView.setFloat64(0, value, false);
  const bits = bufferView.getBigUint64(0, false);
  const negative = (bits >> 63n) !== 0n;
  const exponentBits = Number((bits >> 52n) & 0x7ffn);
  const fraction = bits & ((1n << 52n) - 1n);
  if (exponentBits === 0x7ff) throw new Error('Finite Float64 required by exact oracle.');
  if (exponentBits === 0 && fraction === 0n) return { numerator: 0n, exponent: 0 };
  const significand = exponentBits === 0 ? fraction : (1n << 52n) | fraction;
  return normalize({
    numerator: negative ? -significand : significand,
    exponent: exponentBits === 0 ? -1074 : exponentBits - 1023 - 52,
  });
};
const exactAdd = (a, b) => {
  const exponent = Math.min(a.exponent, b.exponent);
  return normalize({
    numerator: (a.numerator << BigInt(a.exponent - exponent))
      + (b.numerator << BigInt(b.exponent - exponent)),
    exponent,
  });
};
const exactNegate = (a) => ({ numerator: -a.numerator, exponent: a.exponent });
const exactSubtract = (a, b) => exactAdd(a, exactNegate(b));
const exactMultiply = (a, b) => normalize({ numerator: a.numerator * b.numerator, exponent: a.exponent + b.exponent });
const exactCompare = (a, b) => {
  const delta = exactSubtract(a, b);
  return delta.numerator < 0n ? -1 : delta.numerator > 0n ? 1 : 0;
};
const exactSquare = (value) => exactMultiply(value, value);
const exactDistanceBounds = (sphere, box) => {
  let nearest = { numerator: 0n, exponent: 0 };
  let farthest = { numerator: 0n, exponent: 0 };
  for (let axis = 0; axis < 3; axis += 1) {
    const c = exactFloat(sphere.center[axis]);
    const lo = exactFloat(box.min[axis]);
    const hi = exactFloat(box.max[axis]);
    let nearDelta = { numerator: 0n, exponent: 0 };
    if (exactCompare(c, lo) < 0) nearDelta = exactSubtract(lo, c);
    else if (exactCompare(c, hi) > 0) nearDelta = exactSubtract(c, hi);
    nearest = exactAdd(nearest, exactSquare(nearDelta));
    const a = exactSubtract(lo, c), b = exactSubtract(hi, c);
    const farDelta = exactCompare(exactSquare(a), exactSquare(b)) >= 0 ? a : b;
    farthest = exactAdd(farthest, exactSquare(farDelta));
  }
  return { nearest, farthest, radiusSquared: exactSquare(exactFloat(sphere.radius)) };
};
const random = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
};

test('proves separated boxes disjoint and boxes wholly inside a sphere', () => {
  assert.equal(classifySphereAabb(
    { center: [0, 0, 0], radius: 1 },
    { min: [2, 0, 0], max: [3, 1, 1] },
  ).relation, 'disjoint');
  assert.equal(classifySphereAabb(
    { center: [0, 0, 0], radius: 4 },
    { min: [-1, -1, -1], max: [1, 1, 1] },
  ).relation, 'contained');
});

test('does not claim disjointness for face, edge, corner or point tangency', () => {
  const cases = [
    { min: [1, -0.5, -0.5], max: [2, 0.5, 0.5] },
    { min: [1, 1, -0.5], max: [2, 2, 0.5] },
    { min: [1, 1, 1], max: [2, 2, 2] },
    { min: [1, 0, 0], max: [1, 0, 0] },
  ];
  for (const box of cases) {
    const result = classifySphereAabb({ center: [0, 0, 0], radius: Math.hypot(...box.min) }, box);
    assert.notEqual(result.relation, 'disjoint');
  }
});

test('handles a zero-radius sphere as a point without losing exact coincidence', () => {
  assert.equal(classifySphereAabb(
    { center: [2, -3, 4], radius: 0 },
    { min: [2, -3, 4], max: [2, -3, 4] },
  ).relation, 'contained');
  assert.equal(classifySphereAabb(
    { center: [0, 0, 0], radius: 0 },
    { min: [1, 0, 0], max: [1, 0, 0] },
  ).relation, 'disjoint');
});

test('handles a sphere centre inside the box without inventing containment', () => {
  const result = classifySphereAabb(
    { center: [0, 0, 0], radius: 0.5 },
    { min: [-2, -2, -2], max: [2, 2, 2] },
  );
  assert.equal(result.relation, 'may-overlap');
});

test('randomized exact-rational oracle rejects false disjoint and false contained claims', () => {
  const next = random(0x5ca1ab1e);
  let disjoint = 0, contained = 0;
  for (let sample = 0; sample < 5000; sample += 1) {
    const exponent = Math.floor(next() * 801) - 400;
    const scale = 2 ** exponent;
    const center = Array.from({ length: 3 }, () => (next() * 2 - 1) * scale);
    const min = [], max = [];
    for (let axis = 0; axis < 3; axis += 1) {
      const a = center[axis] + (next() * 4 - 2) * scale;
      const b = a + next() * 3 * scale;
      min.push(Math.min(a, b)); max.push(Math.max(a, b));
    }
    const radius = next() * 5 * scale;
    const sphere = { center, radius }, box = { min, max };
    const result = classifySphereAabb(sphere, box);
    const exact = exactDistanceBounds(sphere, box);
    if (result.relation === 'disjoint') {
      assert.equal(exactCompare(exact.nearest, exact.radiusSquared), 1, 'false disjoint classification');
      disjoint += 1;
    }
    if (result.relation === 'contained') {
      assert.ok(exactCompare(exact.farthest, exact.radiusSquared) <= 0, 'false containment classification');
      contained += 1;
    }
    if (Number.isFinite(result.nearestDistanceSquared[0])) {
      assert.ok(exactCompare(exact.nearest, exactFloat(result.nearestDistanceSquared[0])) >= 0,
        'nearest lower bound exceeds exact minimum');
    }
    if (Number.isFinite(result.farthestDistanceSquared[1])) {
      assert.ok(exactCompare(exact.farthest, exactFloat(result.farthestDistanceSquared[1])) <= 0,
        'farthest upper bound is below exact maximum');
    }
  }
  assert.ok(disjoint > 1000, 'expected useful disjoint proofs');
  assert.ok(contained > 1000, 'expected useful containment proofs');
});

test('overflow degrades to may-overlap rather than a false spatial proof', () => {
  const result = classifySphereAabb(
    { center: [0, 0, 0], radius: Number.MAX_VALUE },
    { min: [-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE], max: [Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE] },
  );
  assert.equal(result.relation, 'may-overlap');
  assert.ok(result.radiusSquared[1] === Infinity);
});

test('rejects malformed or unordered geometry', () => {
  assert.throws(() => classifySphereAabb({ center: [0, 0], radius: 1 }, { min: [0, 0, 0], max: [1, 1, 1] }), /three finite/);
  assert.throws(() => classifySphereAabb({ center: [0, 0, 0], radius: -1 }, { min: [0, 0, 0], max: [1, 1, 1] }), /non-negative/);
  assert.throws(() => classifySphereAabb({ center: [0, 0, 0], radius: 1 }, { min: [2, 0, 0], max: [1, 1, 1] }), /must not exceed/);
});
