import test from 'node:test';
import assert from 'node:assert/strict';
import { boundTrilinearSubbox } from '../src/core/experiments/trilinearSubboxBounds.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';

const bitsView = new DataView(new ArrayBuffer(8));
const normalize = ({ numerator, exponent }) => {
  if (numerator === 0n) return { numerator: 0n, exponent: 0 };
  let n = numerator, e = exponent;
  while ((n & 1n) === 0n) { n >>= 1n; e += 1; }
  return { numerator: n, exponent: e };
};
const exactFloat = (value) => {
  bitsView.setFloat64(0, value, false);
  const bits = bitsView.getBigUint64(0, false);
  const sign = bits >> 63n ? -1n : 1n;
  const eb = Number((bits >> 52n) & 0x7ffn);
  const fraction = bits & ((1n << 52n) - 1n);
  if (eb === 0x7ff) throw new Error('Exact oracle requires finite Float64 values.');
  if (eb === 0 && fraction === 0n) return { numerator: 0n, exponent: 0 };
  return normalize({
    numerator: sign * (eb === 0 ? fraction : (1n << 52n) | fraction),
    exponent: eb === 0 ? -1074 : eb - 1023 - 52,
  });
};
const addExact = (a, b) => {
  if (a.numerator === 0n) return b;
  if (b.numerator === 0n) return a;
  const e = Math.min(a.exponent, b.exponent);
  return normalize({
    numerator: (a.numerator << BigInt(a.exponent - e)) + (b.numerator << BigInt(b.exponent - e)),
    exponent: e,
  });
};
const negateExact = (a) => ({ numerator: -a.numerator, exponent: a.exponent });
const subtractExact = (a, b) => addExact(a, negateExact(b));
const multiplyExact = (a, b) => normalize({ numerator: a.numerator * b.numerator, exponent: a.exponent + b.exponent });
const compareExactToFloat = (a, b) => {
  const delta = subtractExact(a, exactFloat(b));
  return delta.numerator < 0n ? -1 : delta.numerator > 0n ? 1 : 0;
};

// Independent weighted-sum form of the trilinear polynomial (not nested lerps).
const exactTrilinear = (values, u, v, w) => {
  const c = Array.from(values, exactFloat);
  const U = exactFloat(u), V = exactFloat(v), W = exactFloat(w);
  const one = { numerator: 1n, exponent: 0 };
  const factors = [subtractExact(one, U), U, subtractExact(one, V), V, subtractExact(one, W), W];
  const indices = [
    [0, 0, 2, 4], [1, 1, 2, 4], [2, 0, 3, 4], [3, 1, 3, 4],
    [4, 0, 2, 5], [5, 1, 2, 5], [6, 0, 3, 5], [7, 1, 3, 5],
  ];
  return indices.reduce((sum, [corner, x, y, z]) =>
    addExact(sum, multiplyExact(multiplyExact(multiplyExact(c[corner], factors[x]), factors[y]), factors[z])),
  { numerator: 0n, exponent: 0 });
};
const random = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
};
const randomBox = (next) => {
  const min = [], max = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const a = next() * 0.9;
    min.push(a);
    max.push(a + next() * (1 - a));
  }
  return { min, max };
};
const randomPoint = (box, next) => box.min.map((lo, axis) => lo + next() * (box.max[axis] - lo));
const assertExactInRange = (exact, range) => {
  if (Number.isFinite(range.lower)) assert.ok(compareExactToFloat(exact, range.lower) >= 0);
  else assert.equal(range.lower, -Infinity);
  if (Number.isFinite(range.upper)) assert.ok(compareExactToFloat(exact, range.upper) <= 0);
  else assert.equal(range.upper, Infinity);
};

test('encloses all sub-box corners, including degenerate faces, edges and points', () => {
  const values = [1, -2, 4, 8, -16, 32, 64, -128];
  const boxes = [
    { min: [0, 0, 0], max: [1, 1, 1] },
    { min: [0.2, 0.3, 0.4], max: [0.2, 0.8, 0.9] },
    { min: [0.5, 0.5, 0.5], max: [0.5, 0.5, 0.5] },
    { min: [0, 0.25, 0.75], max: [1, 0.25, 0.75] },
  ];
  for (const box of boxes) {
    const range = boundTrilinearSubbox(values, box);
    for (const w of [box.min[2], box.max[2]]) {
      for (const v of [box.min[1], box.max[1]]) {
        for (const u of [box.min[0], box.max[0]]) {
          assertExactInRange(exactTrilinear(values, u, v, w), range);
        }
      }
    }
  }
});

test('outward bounds enclose exact binary-rational trilinear values', () => {
  const next = random(0x7a11cafe);
  let checks = 0;
  for (let cell = 0; cell < 96; cell += 1) {
    const magnitude = 10 ** (Math.floor(next() * 21) - 10);
    const values = Array.from({ length: 8 }, (_, i) => (next() * 2 - 1) * magnitude * (i % 2 ? -1 : 1));
    const box = randomBox(next);
    const range = boundTrilinearSubbox(values, box);
    for (let sample = 0; sample < 48; sample += 1) {
      assertExactInRange(exactTrilinear(values, ...randomPoint(box, next)), range);
      checks += 1;
    }
  }
  assert.equal(checks, 96 * 48);
});

test('bounds remain conservative across the complete Float64 exponent range', () => {
  const next = random(0x0ddba11);
  let checks = 0;
  for (let cell = 0; cell < 96; cell += 1) {
    const values = Array.from({ length: 8 }, () => {
      const exponent = -1074 + Math.floor(next() * 2098);
      const magnitude = exponent < -1022
        ? Number.MIN_VALUE * (1 + Math.floor(next() * 8))
        : (0.5 + next() * 0.49) * (2 ** exponent);
      return next() < 0.5 ? -magnitude : magnitude;
    });
    const box = randomBox(next);
    const range = boundTrilinearSubbox(values, box);
    for (let sample = 0; sample < 24; sample += 1) {
      assertExactInRange(exactTrilinear(values, ...randomPoint(box, next)), range);
      checks += 1;
    }
  }
  assert.equal(checks, 96 * 24);
});

test('accepts Float64Array and encloses subnormal and signed-zero inputs', () => {
  const regular = new Float64Array([1, 2, 3, 4, 5, 6, 7, 8]);
  const box = { min: [0.2, 0.1, 0.3], max: [0.8, 0.9, 0.7] };
  const regularRange = boundTrilinearSubbox(regular, box);
  const tiny = Number.MIN_VALUE;
  const subnormal = [-tiny, 0, tiny, -0, tiny, -tiny, 0, tiny];
  const tinyRange = boundTrilinearSubbox(subnormal, box);
  for (let i = 0; i < 64; i += 1) {
    const p = randomPoint(box, random(i + 1));
    assertExactInRange(exactTrilinear(regular, ...p), regularRange);
    assertExactInRange(exactTrilinear(subnormal, ...p), tinyRange);
  }
});

test('preserves affine and saddle ranges under positive field scaling', () => {
  const affine = [1, 3, 5, 7, 9, 11, 13, 15];
  const box = { min: [0.2, 0.1, 0.3], max: [0.8, 0.9, 0.7] };
  const base = boundTrilinearSubbox(affine, box);
  const scaled = boundTrilinearSubbox(affine.map((value) => value * 32), box);
  assert.ok(base.lower <= 4.2 && base.upper >= 11.8);
  assert.ok(Math.abs(scaled.lower - base.lower * 32) < 1e-11);
  assert.ok(Math.abs(scaled.upper - base.upper * 32) < 1e-11);
  const saddle = boundTrilinearSubbox([1, -1, -1, 1, -1, 1, 1, -1], { min: [0, 0, 0], max: [1, 1, 1] });
  assert.ok(saddle.lower < 0 && saddle.upper > 0);
});

test('rejects invalid input and returns unbounded intervals on overflow', () => {
  assert.throws(() => boundTrilinearSubbox([1, 2, 3], { min: [0, 0, 0], max: [1, 1, 1] }), /eight finite/);
  assert.throws(() => boundTrilinearSubbox(Array(8).fill(0), { min: [0, 0], max: [1, 1, 1] }), /three-component/);
  assert.throws(() => boundTrilinearSubbox(Array(8).fill(0), { min: [0, 0, 0], max: [1, 1, 1.1] }), /within the source cell/);
  assert.throws(() => boundTrilinearSubbox(Array(8).fill(0), { min: [0.7, 0, 0], max: [0.2, 1, 1] }), /within the source cell/);
  assert.throws(() => boundTrilinearSubbox([1, 2, 3, 4, 5, 6, 7, Infinity], { min: [0, 0, 0], max: [1, 1, 1] }), /eight finite/);
  const range = boundTrilinearSubbox(Array(8).fill(Number.MAX_VALUE), { min: [0, 0, 0], max: [1, 1, 1] });
  assert.equal(range.finite, false);
  assert.equal(range.lower, -Infinity);
  assert.equal(range.upper, Infinity);
});


test('encloses the actual stored Float64 sampler across the complete exponent range', () => {
  const next = random(0x51a7c0de);
  let samples = 0;

  for (let cell = 0; cell < 1024; cell += 1) {
    const exponent = cell === 0
      ? -1074
      : cell === 1023
        ? 1023
        : -1074 + Math.floor(next() * 2098);
    const scale = 2 ** exponent;
    const values = Float64Array.from({ length: 8 }, (_, index) => {
      const sign = (cell + index) % 2 === 0 ? 1 : -1;
      return sign * (0.25 + next() * 0.5) * scale;
    });
    const grid = {
      cellResolution: 1,
      vertexResolution: 2,
      cellSize: 1,
      halfExtent: 0.5,
      offsetFractions: [0, 0, 0],
      values,
    };
    const range = boundTrilinearSubbox(values, {
      min: [0, 0, 0],
      max: [1, 1, 1],
    });

    for (let sample = 0; sample < 128; sample += 1) {
      const position = {
        x: next() - 0.5,
        y: next() - 0.5,
        z: next() - 0.5,
      };
      const actual = sampleTrilinearScalarField(grid, position).value;
      assert.ok(
        range.lower <= actual && actual <= range.upper,
        'actual stored sampler value escaped the certified cell range',
      );
      samples += 1;
    }
  }

  assert.equal(samples, 1024 * 128);
});

test('adds an explicit Float64 nested-lerp roundoff enclosure', () => {
  const values = [1, -2, 4, -8, -16, 32, -64, 128];
  const range = boundTrilinearSubbox(values, {
    min: [0.1, 0.2, 0.3],
    max: [0.9, 0.8, 0.7],
  });
  const cornerLower = Math.min(...range.cornerIntervals.map((interval) => interval[0]));
  const cornerUpper = Math.max(...range.cornerIntervals.map((interval) => interval[1]));
  assert.ok(range.roundoffGuard > 0);
  assert.ok(range.lower < cornerLower);
  assert.ok(range.upper > cornerUpper);
  assert.ok(range.finite);
});
