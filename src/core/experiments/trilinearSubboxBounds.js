// @ts-check

const buffer = new ArrayBuffer(8);
const view = new DataView(buffer);

const nextUp = (value) => {
  if (Number.isNaN(value) || value === Infinity) return value;
  if (value === -Infinity) return -Number.MAX_VALUE;
  if (value === 0) return Number.MIN_VALUE;
  view.setFloat64(0, value, false);
  let bits = view.getBigUint64(0, false);
  bits = value > 0 ? bits + 1n : bits - 1n;
  view.setBigUint64(0, bits, false);
  return view.getFloat64(0, false);
};

const nextDown = (value) => {
  if (Number.isNaN(value) || value === -Infinity) return value;
  if (value === Infinity) return Number.MAX_VALUE;
  return -nextUp(-value);
};
const whole = Object.freeze([-Infinity, Infinity]);
const point = (value) => [value, value];

const add = (a, b) => {
  const lower = a[0] + b[0];
  const upper = a[1] + b[1];
  if (Number.isNaN(lower) || Number.isNaN(upper)) return whole;
  return [nextDown(lower), nextUp(upper)];
};

const subtract = (a, b) => {
  const lower = a[0] - b[1];
  const upper = a[1] - b[0];
  if (Number.isNaN(lower) || Number.isNaN(upper)) return whole;
  return [nextDown(lower), nextUp(upper)];
};

const multiply = (a, b) => {
  const products = [
    a[0] * b[0], a[0] * b[1],
    a[1] * b[0], a[1] * b[1],
  ];
  if (products.some(Number.isNaN)) return whole;
  return [nextDown(Math.min(...products)), nextUp(Math.max(...products))];
};

const mix = (a, b, amount) => add(a, multiply(subtract(b, a), amount));

const evaluateCornerInterval = (values, u, v, w) => {
  const [c000, c100, c010, c110, c001, c101, c011, c111] = Array.from(values, point);
  const U = point(u), V = point(v), W = point(w);

  const x00 = mix(c000, c100, U);
  const x10 = mix(c010, c110, U);
  const x01 = mix(c001, c101, U);
  const x11 = mix(c011, c111, U);
  return mix(mix(x00, x10, V), mix(x01, x11, V), W);
};

const validate = (values, min, max) => {
  if ((!Array.isArray(values) && !(values instanceof Float64Array))
    || values.length !== 8 || !Array.from(values).every(Number.isFinite)) {
    throw new Error('Trilinear cell requires eight finite Float64 corner values in x-fastest order.');
  }
  if (!Array.isArray(min) || min.length !== 3 || !min.every(Number.isFinite)
    || !Array.isArray(max) || max.length !== 3 || !max.every(Number.isFinite)) {
    throw new Error('Sub-box minimum and maximum must be finite three-component vectors.');
  }
  for (let axis = 0; axis < 3; axis += 1) {
    if (min[axis] < 0 || max[axis] > 1 || min[axis] > max[axis]) {
      throw new Error('Sub-box coordinates must be ordered within the source cell [0, 1]^3.');
    }
  }
};

/**
 * Conservative range enclosure for one axis-aligned sub-box of one trilinear
 * interpolation cell. Corner order is x-fastest:
 * [c000,c100,c010,c110,c001,c101,c011,c111].
 *
 * A trilinear interpolant is multi-affine, so its exact extrema on a box occur
 * at that box's eight corners. Each corner is evaluated with outward-rounded
 * interval arithmetic. The result bounds the mathematical interpolant, not
 * the source analytic geometry and not a Euclidean distance.
 *
 * The box must remain inside this one original interpolation cell.
 *
 * @param {number[]|Float64Array} cornerValues
 * @param {{min:number[],max:number[]}} subbox
 */
export const boundTrilinearSubbox = (cornerValues, subbox) => {
  const min = subbox?.min;
  const max = subbox?.max;
  validate(cornerValues, min, max);

  const cornerIntervals = [];
  for (const w of [min[2], max[2]]) {
    for (const v of [min[1], max[1]]) {
      for (const u of [min[0], max[0]]) {
        cornerIntervals.push(evaluateCornerInterval(cornerValues, u, v, w));
      }
    }
  }

  const polynomialLower = Math.min(...cornerIntervals.map((range) => range[0]));
  const polynomialUpper = Math.max(...cornerIntervals.map((range) => range[1]));

  // The multi-affine theorem bounds the exact real polynomial at all points.
  // The runtime evaluates three nested Float64 lerp stages. With unit roundoff
  // u = EPSILON/2 and eta = MIN_VALUE, one lerp adds at most
  // 7*u*(M + E) + 3*eta when its two endpoints already have error <= E.
  // The exact lerp is convex, so endpoint error propagates by at most E.
  // Applying that recurrence through x, y and z is below
  // 21*u*M + 9*eta; 32*EPSILON*M + 32*eta is a deliberately wider bound.
  // M is the largest absolute source corner. Overflow remains uncertified.
  const maxAbsCorner = Math.max(...Array.from(cornerValues, (value) => Math.abs(value)));
  const roundoffGuard = nextUp(
    32 * Number.EPSILON * maxAbsCorner + 32 * Number.MIN_VALUE,
  );
  const lower = nextDown(polynomialLower - roundoffGuard);
  const upper = nextUp(polynomialUpper + roundoffGuard);
  return Object.freeze({
    lower,
    upper,
    roundoffGuard,
    finite: Number.isFinite(lower) && Number.isFinite(upper),
    cornerIntervals: Object.freeze(cornerIntervals.map((range) => Object.freeze(range))),
    method: 'multi-affine-eight-corner-extrema-with-outward-rounded-float64-intervals',
  });
};
