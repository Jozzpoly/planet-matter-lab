import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyCapsuleAabb } from '../src/core/experiments/conservativeCapsuleAabb.js';

const bitsView = new DataView(new ArrayBuffer(8));
const abs = (value) => value < 0n ? -value : value;
const gcd = (a, b) => {
  let x = abs(a), y = abs(b);
  while (y !== 0n) { const remainder = x % y; x = y; y = remainder; }
  return x;
};
const rational = (n, d = 1n) => {
  if (d === 0n) throw new Error('Zero denominator.');
  if (d < 0n) { n = -n; d = -d; }
  if (n === 0n) return { n: 0n, d: 1n };
  const divisor = gcd(n, d);
  return { n: n / divisor, d: d / divisor };
};
const exactFloat = (value) => {
  bitsView.setFloat64(0, value, false);
  const bits = bitsView.getBigUint64(0, false);
  const negative = (bits >> 63n) !== 0n;
  const exponentBits = Number((bits >> 52n) & 0x7ffn);
  const fraction = bits & ((1n << 52n) - 1n);
  if (exponentBits === 0x7ff) throw new Error('Finite Float64 required by exact oracle.');
  if (exponentBits === 0 && fraction === 0n) return rational(0n);
  const significand = exponentBits === 0 ? fraction : (1n << 52n) | fraction;
  const exponent = exponentBits === 0 ? -1074 : exponentBits - 1023 - 52;
  const numerator = negative ? -significand : significand;
  return exponent >= 0
    ? rational(numerator << BigInt(exponent))
    : rational(numerator, 1n << BigInt(-exponent));
};
const addR = (a, b) => rational(a.n * b.d + b.n * a.d, a.d * b.d);
const negateR = (a) => ({ n: -a.n, d: a.d });
const subtractR = (a, b) => addR(a, negateR(b));
const multiplyR = (a, b) => rational(a.n * b.n, a.d * b.d);
const divideR = (a, b) => rational(a.n * b.d, a.d * b.n);
const compareR = (a, b) => {
  const delta = a.n * b.d - b.n * a.d;
  return delta < 0n ? -1 : delta > 0n ? 1 : 0;
};
const squareR = (a) => multiplyR(a, a);
const dotR = (a, b) => a.reduce((sum, value, axis) => addR(sum, multiplyR(value, b[axis])), rational(0n));
const subVectorR = (a, b) => a.map((value, axis) => subtractR(value, b[axis]));
const pointSegmentDistanceSquared = (pointValue, start, end) => {
  const direction = subVectorR(end, start);
  const offset = subVectorR(pointValue, start);
  const lengthSquared = dotR(direction, direction);
  if (lengthSquared.n === 0n) return dotR(offset.map(squareR), [rational(1n), rational(1n), rational(1n)]);
  const projection = divideR(dotR(offset, direction), lengthSquared);
  if (compareR(projection, rational(0n)) <= 0) {
    return addR(addR(squareR(offset[0]), squareR(offset[1])), squareR(offset[2]));
  }
  if (compareR(projection, rational(1n)) >= 0) {
    const fromEnd = subVectorR(pointValue, end);
    return addR(addR(squareR(fromEnd[0]), squareR(fromEnd[1])), squareR(fromEnd[2]));
  }
  const offsetSquared = addR(addR(squareR(offset[0]), squareR(offset[1])), squareR(offset[2]));
  return subtractR(offsetSquared, divideR(squareR(dotR(offset, direction)), lengthSquared));
};
const boxCorners = (box) => {
  const points = [];
  for (const z of [box.min[2], box.max[2]]) {
    for (const y of [box.min[1], box.max[1]]) {
      for (const x of [box.min[0], box.max[0]]) points.push([x, y, z]);
    }
  }
  return points;
};
const exactContained = (capsule, box) => {
  const start = capsule.start.map(exactFloat), end = capsule.end.map(exactFloat);
  const radiusSquared = squareR(exactFloat(capsule.radius));
  return boxCorners(box).every((pointValue) =>
    compareR(pointSegmentDistanceSquared(pointValue.map(exactFloat), start, end), radiusSquared) <= 0);
};
const exactBroadphaseDisjoint = (capsule, box) => {
  for (let axis = 0; axis < 3; axis += 1) {
    const segmentMin = Math.min(capsule.start[axis], capsule.end[axis]);
    const segmentMax = Math.max(capsule.start[axis], capsule.end[axis]);
    const expandedMin = subtractR(exactFloat(box.min[axis]), exactFloat(capsule.radius));
    const expandedMax = addR(exactFloat(box.max[axis]), exactFloat(capsule.radius));
    if (compareR(exactFloat(segmentMax), expandedMin) < 0 || compareR(exactFloat(segmentMin), expandedMax) > 0) return true;
  }
  return false;
};
const exactMaxCornerDistance = (capsule, box) => {
  const start = capsule.start.map(exactFloat), end = capsule.end.map(exactFloat);
  const distances = boxCorners(box).map((pointValue) =>
    pointSegmentDistanceSquared(pointValue.map(exactFloat), start, end));
  return distances.reduce((max, value) => compareR(value, max) > 0 ? value : max, rational(0n));
};
const random = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
};

test('proves a capsule disjoint when its segment misses the outward-expanded box', () => {
  const result = classifyCapsuleAabb(
    { start: [-1, 4, 0], end: [1, 4, 0], radius: 1 },
    { min: [-1, -1, -1], max: [1, 1, 1] },
  );
  assert.equal(result.relation, 'disjoint');
  assert.ok(result.separatedAxis.includes(1));
});

test('proves an AABB wholly contained inside a non-degenerate capsule', () => {
  const capsule = { start: [0, -2, 0], end: [0, 2, 0], radius: 2 };
  const box = { min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] };
  const result = classifyCapsuleAabb(capsule, box);
  assert.equal(result.relation, 'contained');
  assert.ok(exactContained(capsule, box));
});

test('keeps tangencies and diagonal broad-phase false positives uncertain', () => {
  const tangent = classifyCapsuleAabb(
    { start: [0, -1, 0], end: [0, 1, 0], radius: 1 },
    { min: [1, 0, 0], max: [2, 0, 0] },
  );
  assert.notEqual(tangent.relation, 'disjoint');
  const broadphaseOnly = classifyCapsuleAabb(
    { start: [2, 2, 0], end: [2, 2, 1], radius: 1 },
    { min: [0, 0, 0], max: [1, 1, 1] },
  );
  assert.equal(broadphaseOnly.relation, 'may-overlap');
});

test('reduces a zero-length capsule to the sphere relation', () => {
  const capsule = { start: [0, 0, 0], end: [0, 0, 0], radius: 1 };
  const box = { min: [2, 0, 0], max: [3, 1, 1] };
  assert.equal(classifyCapsuleAabb(capsule, box).relation, 'disjoint');
});

test('randomized exact-rational oracle rejects false capsule separation and containment', () => {
  const next = random(0xca951e);
  let disjoint = 0, contained = 0;
  for (let sample = 0; sample < 1200; sample += 1) {
    const exponent = Math.floor(next() * 601) - 300;
    const scale = 2 ** exponent;
    let start, end, radius, min, max;
    if (sample % 3 === 0) {
      start = Array.from({ length: 3 }, () => (next() * 2 - 1) * scale);
      end = Array.from({ length: 3 }, () => (next() * 2 - 1) * scale);
      const middle = start.map((value, axis) => (value + end[axis]) * 0.5);
      min = middle.map((value) => value - 0.05 * scale);
      max = middle.map((value) => value + 0.05 * scale);
      radius = 4 * scale;
    } else if (sample % 3 === 1) {
      start = [-scale, 8 * scale, 0];
      end = [scale, 9 * scale, 0.5 * scale];
      min = [-scale, -scale, -scale];
      max = [scale, scale, scale];
      radius = 0.5 * scale;
    } else {
      start = Array.from({ length: 3 }, () => (next() * 8 - 4) * scale);
      end = Array.from({ length: 3 }, () => (next() * 8 - 4) * scale);
      min = Array.from({ length: 3 }, () => (next() * 4 - 2) * scale);
      max = min.map((value) => value + next() * 2 * scale);
      radius = next() * 3 * scale;
    }
    const capsule = { start, end, radius }, box = { min, max };
    const result = classifyCapsuleAabb(capsule, box);
    if (result.relation === 'disjoint') {
      assert.ok(exactBroadphaseDisjoint(capsule, box), 'false capsule disjoint classification');
      disjoint += 1;
    }
    if (result.relation === 'contained') {
      assert.ok(exactContained(capsule, box), 'false capsule containment classification');
      contained += 1;
    }
    if (result.farthestDistanceSquared && Number.isFinite(result.farthestDistanceSquared[1])) {
      assert.ok(compareR(exactMaxCornerDistance(capsule, box), exactFloat(result.farthestDistanceSquared[1])) <= 0,
        'capsule distance upper bound is below exact farthest-corner distance');
    }
  }
  assert.ok(disjoint > 300, 'expected useful capsule disjoint proofs');
  assert.ok(contained > 300, 'expected useful capsule containment proofs');
});

test('overflow and very short segments retain uncertainty', () => {
  const overflow = classifyCapsuleAabb(
    { start: [-Number.MAX_VALUE, 0, 0], end: [Number.MAX_VALUE, 0, 0], radius: Number.MAX_VALUE },
    { min: [-1, -1, -1], max: [1, 1, 1] },
  );
  assert.equal(overflow.relation, 'may-overlap');
  const short = classifyCapsuleAabb(
    { start: [0, 0, 0], end: [1e-320, 0, 0], radius: 1 },
    { min: [-0.1, -0.1, -0.1], max: [0.1, 0.1, 0.1] },
  );
  assert.equal(short.relation, 'may-overlap');
});

test('rejects malformed or unordered geometry', () => {
  assert.throws(() => classifyCapsuleAabb({ start: [0, 0], end: [1, 1, 1], radius: 1 }, { min: [0, 0, 0], max: [1, 1, 1] }), /three finite/);
  assert.throws(() => classifyCapsuleAabb({ start: [0, 0, 0], end: [1, 1, 1], radius: -1 }, { min: [0, 0, 0], max: [1, 1, 1] }), /non-negative/);
  assert.throws(() => classifyCapsuleAabb({ start: [0, 0, 0], end: [1, 1, 1], radius: 1 }, { min: [2, 0, 0], max: [1, 1, 1] }), /must not exceed/);
});
