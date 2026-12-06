// @ts-check

const EDGE_CORNERS = Object.freeze([
  Object.freeze([0, 1]),
  Object.freeze([1, 2]),
  Object.freeze([2, 3]),
  Object.freeze([3, 0]),
]);

const CORNER_COORDINATES = Object.freeze([
  Object.freeze([0, 0]),
  Object.freeze([1, 0]),
  Object.freeze([1, 1]),
  Object.freeze([0, 1]),
]);

const MACHINE_EPSILON = Number.EPSILON;
const DETERMINANT_ERROR_FACTOR = 16;
const FLOAT64_VIEW = new DataView(new ArrayBuffer(8));
const FRACTION_MASK = (1n << 52n) - 1n;
const HIDDEN_BIT = 1n << 52n;

const exactBinaryParts = (value) => {
  FLOAT64_VIEW.setFloat64(0, value, false);
  const bits = FLOAT64_VIEW.getBigUint64(0, false);
  const negative = (bits >> 63n) !== 0n;
  const exponentBits = Number((bits >> 52n) & 0x7ffn);
  const fraction = bits & FRACTION_MASK;
  if (exponentBits === 0x7ff) throw new Error('Exact determinant requires finite values.');
  if (exponentBits === 0) {
    return { significand: (negative ? -1n : 1n) * fraction, exponent: -1074 };
  }
  return {
    significand: (negative ? -1n : 1n) * (HIDDEN_BIT | fraction),
    exponent: exponentBits - 1023 - 52,
  };
};

const exactProduct = (a, b) => {
  const left = exactBinaryParts(a);
  const right = exactBinaryParts(b);
  return {
    significand: left.significand * right.significand,
    exponent: left.exponent + right.exponent,
  };
};

// Exact sign of a*c - b*d for the represented Float64 inputs. This avoids
// calling a rounded zero determinant a true bilinear singularity.
const exactProductDifferenceSign = (a, c, b, d) => {
  const left = exactProduct(a, c);
  const right = exactProduct(b, d);
  const commonExponent = Math.min(left.exponent, right.exponent);
  const exactDifference =
    (left.significand << BigInt(left.exponent - commonExponent))
    - (right.significand << BigInt(right.exponent - commonExponent));
  return exactDifference > 0n ? 1 : exactDifference < 0n ? -1 : 0;
};

const unresolved = (reason, diagnostics = {}) => ({
  kind: 'unresolved',
  reason,
  segmentPairs: [],
  edgeIntersections: [],
  ...diagnostics,
});

/**
 * Classify the zero contour of one bilinear face from cyclic corner values.
 *
 * Corner order is [f00, f10, f11, f01]. Edges are [bottom, right, top, left].
 * The routine is deliberately value-only: it does not triangulate or invent a
 * perturbation for a singular saddle. Exact-zero corner strata are returned as
 * an explicit unresolved boundary case for a later stratified resolver.
 *
 * Positive rescaling is removed before products are evaluated. A determinant
 * too close to floating-point cancellation is reported as unresolved rather
 * than assigned an arbitrary regular pairing.
 *
 * @param {number[]} values Four finite cyclic bilinear corner values.
 */
export const classifyBilinearFace = (values) => {
  if (!Array.isArray(values) || values.length !== 4
    || !values.every(Number.isFinite)) {
    throw new Error('Bilinear face requires four finite corner values.');
  }

  const zeroCorners = values.flatMap((value, index) => value === 0 ? [index] : []);
  if (zeroCorners.length === 4) {
    return {
      kind: 'coincident-face',
      reason: 'the complete bilinear face lies on the isovalue',
      segmentPairs: [],
      edgeIntersections: [],
      zeroCorners,
    };
  }
  if (zeroCorners.length > 0) {
    return {
      kind: 'degenerate-boundary',
      reason: 'exact-isovalue-corners-require-stratified-resolution',
      segmentPairs: [],
      edgeIntersections: [],
      zeroCorners,
    };
  }

  const scale = Math.max(...values.map(Math.abs));
  if (!(scale > 0) || !Number.isFinite(scale)) {
    return unresolved('corner-value-normalization-failed');
  }

  const normalized = values.map((value) => value / scale);
  if (normalized.some((value, index) => value === 0 && values[index] !== 0)) {
    return unresolved('corner-dynamic-range-exceeds-float64', { scale });
  }

  const edgeIntersections = [];
  for (let edge = 0; edge < EDGE_CORNERS.length; edge += 1) {
    const [aIndex, bIndex] = EDGE_CORNERS[edge];
    const a = normalized[aIndex];
    const b = normalized[bIndex];
    if (Math.sign(a) === Math.sign(b)) continue;

    const t = a / (a - b);
    if (!Number.isFinite(t) || t < 0 || t > 1) {
      return unresolved('edge-root-outside-float64-range', { edgeIntersections, edge, t });
    }
    const [p0, p1] = [CORNER_COORDINATES[aIndex], CORNER_COORDINATES[bIndex]];
    edgeIntersections.push({
      edge,
      t,
      u: p0[0] + (p1[0] - p0[0]) * t,
      v: p0[1] + (p1[1] - p0[1]) * t,
    });
  }

  if (edgeIntersections.length === 0) {
    return { kind: 'empty', segmentPairs: [], edgeIntersections, contourComponentCount: 0 };
  }
  if (edgeIntersections.length === 2) {
    return {
      kind: 'regular',
      geometry: 'single-arc',
      segmentPairs: [[edgeIntersections[0].edge, edgeIntersections[1].edge]],
      edgeIntersections,
      contourComponentCount: 1,
      branchCount: 1,
    };
  }
  if (edgeIntersections.length !== 4) {
    return unresolved('unexpected-strict-sign-crossing-count', {
      edgeIntersections,
      crossingCount: edgeIntersections.length,
    });
  }

  const [a, b, c, d] = normalized;
  const mixedCoefficient = a - b - d + c;
  const ac = a * c;
  const bd = b * d;
  if ((ac === 0 && a !== 0 && c !== 0) || (bd === 0 && b !== 0 && d !== 0)) {
    return unresolved('determinant-product-underflow', { edgeIntersections });
  }
  const determinant = ac - bd;
  const determinantSign = exactProductDifferenceSign(a, c, b, d);
  const determinantError = DETERMINANT_ERROR_FACTOR * MACHINE_EPSILON * (Math.abs(ac) + Math.abs(bd));

  if (determinantSign !== 0 && (determinant === 0 || Math.abs(determinant) <= determinantError)) {
    return unresolved('bilinear-saddle-classification-is-ill-conditioned', {
      edgeIntersections,
      normalizedDeterminant: determinant,
      exactDeterminantSign: determinantSign,
      determinantError,
    });
  }
  if (mixedCoefficient === 0) {
    return unresolved('alternating-face-has-degenerate-bilinear-coefficient', { edgeIntersections });
  }

  const saddle = {
    u: (a - d) / mixedCoefficient,
    v: (a - b) / mixedCoefficient,
    value: determinantSign === 0 ? 0 : determinant / mixedCoefficient,
  };
  if (![saddle.u, saddle.v, saddle.value].every(Number.isFinite)) {
    return unresolved('bilinear-saddle-is-not-finite', { edgeIntersections, saddle });
  }

  if (determinantSign === 0) {
    if (!(saddle.u > 0 && saddle.u < 1 && saddle.v > 0 && saddle.v < 1)) {
      return unresolved('zero-determinant-saddle-not-strictly-inside-face', {
        edgeIntersections,
        saddle,
      });
    }
    return {
      kind: 'singular-cross',
      reason: 'the exact bilinear saddle lies on the zero contour',
      segmentPairs: [[0, 2], [1, 3]],
      edgeIntersections,
      saddle,
      contourComponentCount: 1,
      branchCount: 2,
    };
  }

  // The asymptotic connectivity predicate is q = a*c - b*d.
  // eta locates the saddle (q/eta) but must not alter the sign test.
  // q > 0 joins the diagonal carrying corner 0's sign; q < 0 joins
  // the opposite diagonal. q === 0 was already returned as a singular cross.
  const segmentPairs = determinantSign > 0
    ? [[0, 1], [2, 3]]
    : [[3, 0], [1, 2]];

  return {
    kind: 'regular',
    geometry: 'two-arcs',
    segmentPairs,
    edgeIntersections,
    saddle,
    normalizedDeterminant: determinant,
    contourComponentCount: 2,
    branchCount: 2,
  };
};
