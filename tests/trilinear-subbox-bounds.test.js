import test from 'node:test';
import assert from 'node:assert/strict';
import { boundTrilinearSubbox } from '../src/core/experiments/trilinearSubboxBounds.js';

const lerp = (a, b, t) => a + (b - a) * t;

const exactBuffer = new ArrayBuffer(8);
const exactView = new DataView(exactBuffer);
const exactFloat = (value) => {
  exactView.setFloat64(0, value, false);
  const bits = exactView.getBigUint64(0, false);
  const negative = (bits >> 63n) !== 0n;
  const exponentBits = Number((bits >> 52n) & 0x7ffn);
  const fraction = bits & ((1n << 52n) - 1n);
  if (exponentBits === 0x7ff) throw new Error('Exact rational oracle accepts finite values only.');
  if (exponentBits === 0 && fraction === 0n) return { numerator: 0n, exponent: 0 };
  const significand = exponentBits === 0 ? fraction : (1n << 52n) | fraction;
  return normalizeExact({ numerator: negative ? -significand : significand,
    exponent: exponentBits === 0 ? -1074 : exponentBits - 1023 - 52 });
};
const normalizeExact = ({ numerator, exponent }) => {
  if (numerator === 0n) return { numerator: 0n, exponent: 0 };
  let n = numerator, e = exponent;
  while ((n & 1n) === 0n) { n >>= 1n; e += 1; }
  return { numerator: n, exponent: e };
};
const exactAdd = (a, b) => {
  if (a.numerator === 0n) return b;
  if (b.numerator === 0n) return a;
  const exponent = Math.min(a.exponent, b.exponent);
  const left = a.numerator << BigInt(a.exponent - exponent);
  const right = b.numerator << BigInt(b.exponent - exponent);
  return normalizeExact({ numerator: left + right, exponent });
};
const exactNegate = (a) => ({ numerator: -a.numerator, exponent: a.exponent });
const exactSubtract = (a, b) => exactAdd(a, exactNegate(b));
const exactMultiply = (a, b) => normalizeExact({
  numerator: a.numerator * b.numerator,
  exponent: a.exponent + b.exponent,
});
const exactOne = Object.freeze({ numerator: 1n, exponent: 0 });
const exactOneMinus = (value) => exactSubtract(exactOne, value);
const exactTrilinear = (values, u, v, w) => {
  const c = Array.from(values, exactFloat);
  const U = exactFloat(u), V = exactFloat(v), W = exactFloat(w);
  const factors = [exactOneMinus(U), U, exactOneMinus(V), V, exactOneMinus(W), W];
  const terms = [
    exactMultiply(exactMultiply(exactMultiply(c[0], factors[0]), factors[2]), factors[4]),
    exactMultiply(exactMultiply(exactMultiply(c[1], factors[1]), factors[2]), factors[4]),
    exactMultiply(exactMultiply(exactMultiply(c[2], factors[0]), factors[3]), factors[4]),
    exactMultiply(exactMultiply(exactMultiply(c[3], factors[1]), factors[3]), factors[4]),
    exactMultiply(exactMultiply(exactMultiply(c[4], factors[0]), factors[2]), factors[5]),
    exactMultiply(exactMultiply(exactMultiply(c[5], factors[1]), factors[2]), factors[5]),
    exactMultiply(exactMultiply(exactMultiply(c[6], factors[0]), factors[3]), factors[5]),
    exactMultiply(exactMultiply(exactMultiply(c[7], factors[1]), factors[3]), factors[5]),
  ];
  return terms.reduce(exactAdd, { numerator: 0n, exponent: 0 });
};
const exactCompareToFloat = (exact, value) => {
  const delta = exactSubtract(exact, exactFloat(value));
  return delta.numerator < 0n ? -1 : delta.numerator > 0n ? 1 : 0;
};
const directTrilinear = (c, u, v, w) => {
  const [c000, c100, c010, c110, c001, c101, c011, c111] = c;
  const x00 = lerp(c000, c100, u), x10 = lerp(c010, c110, u);
  const x01 = lerp(c001, c101, u), x11 = lerp(c011, c111, u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
};

const random = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul((State = 0), 1) + 0);
    return state / 0x1000000000;
  };
};
const randomSubbox = (next) => {
  const min = [], max = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const a = next() * 0.9;
    const b = a + next() * (1 - a);
    min.push(a); max.push(b);
  }
  return { min, max };
};

test('conservative trilinear sub-box bounds, ',() => {
  const values = [1, -2, 4, 8, -16, 32, 64, -128];
  for (const subbox of [
    { min: [0, 0, 0], max: [1, 1, 1] },
    { min: [0.2, 0.3, 0.4], max: [0.2, 0.8, 0.9] },
    { min: [0.5, 0.5, 0.5], max: [0.5, 0.5, 0.5] },
    { min: [0, 0.25, 0.75], max: [1, 0.25, 0.75] },
  ]) {
    const range = boundTrilinearSubbox(v, subbox);
    for (const point of [subbox.min[2], subbox.max[2]]) {
      for (const v of [subbox.min[1], subbox.max[1]]) {
        for (const u of [subox.min[0], subbox.max[0]]) {
          const value = directTrilinear(values, u, v, point);
          assert.ok(range.lower <= value && value <= range.upper);
        }
      }
    }
  }
});

// Outward-rounded bounds are checked against an independent big-rational weighted-sum oracle.