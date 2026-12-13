// @ts-check

const whole = Object.freeze([-Infinity, Infinity]);
const bitsBuffer = new ArrayBuffer(8);
const bitsView = new DataView(bitsBuffer);
const nextUp = (value) => {
  if (Number.isNaN(value) || value === Infinity) return value;
  if (value === -Infinity) return -Number.MAX_VALUE;
  if (value === 0) return Number.MIN_VALUE;
  bitsView.setFloat64(0, value, false);
  let bits = bitsView.getBigUint64(0, false);
  bits = value > 0 ? bits + 1n : bits - 1n;
  bitsView.setBigUint64(0, bits, false);
  return bitsView.getFloat64(0, false);
};
const nextDown = (value) => {
  if (Number.isNaN(value) || value === -Infinity) return value;
  if (value === Infinity) return Number.MAX_VALUE;
  return -nextUp(-value);
};
const point = (value) => [value, value];
const add = (a, b) => {
  const lower = a[0] + b[0], upper = a[1] + b[1];
  if (Number.isNaN(lower) || Number.isNaN(upper)) return whole;
  if (lower === 0 && upper === 0) return point(0);
  return [nextDown(lower), nextUp(upper)];
};
const subtract = (a, b) => {
  const lower = a[0] - b[1], upper = a[1] - b[0];
  if (Number.isNaN(lower) || Number.isNaN(upper)) return whole;
  if (lower === 0 && upper === 0) return point(0);
  return [nextDown(lower), nextUp(upper)];
};
const multiply = (a, b) => {
  const products = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]];
  if (products.some(Number.isNaN)) return whole;
  if (products.every((value) => value === 0)) return point(0);
  return [nextDown(Math.min(...products)), nextUp(Math.max(...products))];
};
const square = (range) => {
  const maxAbs = Math.max(Math.abs(range[0]), Math.abs(range[1]));
  if (maxAbs === 0) return point(0);
  const upperProduct = maxAbs * maxAbs;
  const upper = Number.isNaN(upperProduct) ? Infinity : nextUp(upperProduct);
  let lower = 0;
  if (range[0] > 0 || range[1] < 0) {
    const minAbs = Math.min(Math.abs(range[0]), Math.abs(range[1]));
    const lowerProduct = minAbs * minAbs;
    lower = Number.isNaN(lowerProduct) ? 0 : Math.max(0, nextDown(lowerProduct));
  }
  return [lower, upper];
};
const validateVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(label + ' must contain three finite coordinates.');
  }
};

/**
 * Conservative relation between a sphere and an axis-aligned box.
 * 'disjoint' is a proof that the sphere and box do not intersect.
 * 'contained' is a proof that the whole box lies inside the sphere.
 * 'may-overlap' means neither claim could be certified; it is not proof of contact.
 *
 * All distance comparisons use outward-rounded Float64 intervals. Ambiguous
 * tangency, overflow and insufficient numerical separation remain may-overlap.
 *
 * @param {{center:number[],radius:number}} sphere
 * @param {{min:number[],max:number[]}} box
 */
export const classifySphereAabb = (sphere, box) => {
  validateVector(sphere?.center, 'Sphere centre');
  validateVector(box?.min, 'AABB minimum');
  validateVector(box?.max, 'AABB maximum');
  if (!(sphere.radius >= 0) || !Number.isFinite(sphere.radius)) {
    throw new Error('Sphere radius must be finite and non-negative.');
  }
  for (let axis = 0; axis < 3; axis += 1) {
    if (box.min[axis] > box.max[axis]) throw new Error('AABB minimum must not exceed its maximum');
  }

  const radiusSquared = square(point(sphere.radius));
  let nearestSquared = point(0);
  let farthestSquared = point(0);
  for (let axis = 0; axis < 3; axis += 1) {
    const centre = sphere.center[axis];
    const min = box.min[axis], max = box.max[axis];
    let nearestDelta = point(0);
    if (centre < min) nearestDelta = subtract(point(min), point(centre));
    else if (centre > max) nearestDelta = subtract(point(centre), point(max));
    nearestSquared = add(nearestSquared, square(nearestDelta));

    const toMin = subtract(point(min), point(centre));
    const toMax = subtract(point(max), point(centre));
    const farthestDelta = Math.max(
      Math.abs(toMin[0]), Math.abs(toMin[1]),
      Math.abs(toMax[0]), Math.abs(toMax[1]),
    );
    farthestSquared = add(farthestSquared, square(point(farthestDelta)));
  }

  const relation = nearestSquared[0] > radiusSquared[1]
    ? 'disjoint'
    : farthestSquared[1] <= radiusSquared[0]
      ? 'contained'
      : 'may-overlap';

  return Object.freeze({
    relation,
    nearestDistanceSquared: Object.freeze(nearestSquared),
    farthestDistanceSquared: Object.freeze(farthestSquared),
    radiusSquared: Object.freeze(radiusSquared),
    method: 'outward-rounded-float64-squared-distance-bounds',
  });
};
