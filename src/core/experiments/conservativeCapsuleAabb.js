// @ts-check

import { classifySphereAabb } from './conservativeSphereAabb.js';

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
const addNonnegative = (a, b) => {
  const result = add(a, b);
  return [Math.max(0, result[0]), result[1]];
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
const divideByPositive = (numerator, denominator) => {
  if (!(denominator[0] > 0)) return whole;
  const lowerReciprocal = 1 / denominator[1];
  const upperReciprocal = 1 / denominator[0];
  const reciprocal = [
    Number.isNaN(lowerReciprocal) ? 0 : Math.max(0, nextDown(lowerReciprocal)),
    Number.isNaN(upperReciprocal) ? Infinity : nextUp(upperReciprocal),
  ];
  return multiply(numerator, reciprocal);
};
const clampUnit = (range) => {
  if (range[1] < 0) return point(0);
  if (range[0] > 1) return point(1);
  return [Math.max(0, range[0]), Math.min(1, range[1])];
};
const validateVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(label + ' must contain three finite coordinates.');
  }
};
const addDotTerm = (sum, a, b) => add(sum, multiply(a, b));

const pointSegmentDistanceSquared = (pointValue, start, direction, lengthSquared) => {
  if (!(lengthSquared[0] > 0)) return null;
  let projectionNumerator = point(0);
  for (let axis = 0; axis < 3; axis += 1) {
    const offset = subtract(point(pointValue[axis]), point(start[axis]));
    projectionNumerator = addDotTerm(projectionNumerator, offset, direction[axis]);
  }
  const t = clampUnit(divideByPositive(projectionNumerator, lengthSquared));
  let distanceSquared = point(0);
  for (let axis = 0; axis < 3; axis += 1) {
    const closest = add(point(start[axis]), multiply(t, direction[axis]));
    const delta = subtract(point(pointValue[axis]), closest);
    distanceSquared = addNonnegative(distanceSquared, square(delta));
  }
  return distanceSquared;
};

/**
 * Conservative relation between a capsule (segment swept by a sphere) and an AABB.
 * 'disjoint' is a proof of separation using the capsule's enclosing expanded AABB.
 * 'contained' proves every point of the AABB lies within the capsule.
 * 'may-overlap' means neither proof was obtained; it does not prove contact.
 * Ambiguous projection, tangency and overflow reduce certainty.
 *
 * @param {{start:number[],end:number[],radius:number}} capsule
 * @param {{min:number[],max:number[]}} box
 */
export const classifyCapsuleAabb = (capsule, box) => {
  validateVector(capsule?.start, 'Capsule start');
  validateVector(capsule?.end, 'Capsule end');
  validateVector(box?.min, 'AABB minimum');
  validateVector(box?.max, 'AABB maximum');
  if (!(capsule.radius >= 0) || !Number.isFinite(capsule.radius)) {
    throw new Error('Capsule radius must be finite and non-negative.');
  }
  for (let axis = 0; axis < 3; axis += 1) {
    if (box.min[axis] > box.max[axis]) throw new Error('AABB minimum must not exceed its maximum.');
  }

  const direction = capsule.start.map((value, axis) =>
    subtract(point(capsule.end[axis]), point(value)));
  if (direction.every((range) => range[0] === 0 && range[1] === 0)) {
    const sphereResult = classifySphereAabb({ center: capsule.start, radius: capsule.radius }, box);
    return Object.freeze({ ...sphereResult, method: 'zero-length-capsule-as-sphere' });
  }

  const segmentMin = capsule.start.map((value, axis) => Math.min(value, capsule.end[axis]));
  const segmentMax = capsule.start.map((value, axis) => Math.max(value, capsule.end[axis]));
  const separatedAxis = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const expandedMin = subtract(point(box.min[axis]), point(capsule.radius));
    const expandedMax = add(point(box.max[axis]), point(capsule.radius));
    if (segmentMax[axis] < expandedMin[0] || segmentMin[axis] > expandedMax[1]) {
      separatedAxis.push(axis);
    }
  }
  if (separatedAxis.length > 0) {
    return Object.freeze({
      relation: 'disjoint',
      separatedAxis: Object.freeze(separatedAxis),
      method: 'segment-vs-outward-expanded-aabb-broadphase',
    });
  }

  let lengthSquared = point(0);
  for (const component of direction) lengthSquared = addNonnegative(lengthSquared, square(component));
  if (!(lengthSquared[0] > 0)) {
    return Object.freeze({ relation: 'may-overlap', method: 'segment-length-not-certifiable' });
  }

  const radiusSquared = square(point(capsule.radius));
  let farthestDistanceSquared = point(0);
  for (const z of [box.min[2], box.max[2]]) {
    for (const y of [box.min[1], box.max[1]]) {
      for (const x of [box.min[0], box.max[0]]) {
        const distanceSquared = pointSegmentDistanceSquared([x, y, z], capsule.start, direction, lengthSquared);
        if (!distanceSquared) {
          return Object.freeze({ relation: 'may-overlap', method: 'segment-projection-not-certifiable' });
        }
        farthestDistanceSquared = [
          Math.max(farthestDistanceSquared[0], distanceSquared[0]),
          Math.max(farthestDistanceSquared[1], distanceSquared[1]),
        ];
      }
    }
  }

  const relation = farthestDistanceSquared[1] <= radiusSquared[0] ? 'contained' : 'may-overlap';
  return Object.freeze({
    relation,
    farthestDistanceSquared: Object.freeze(farthestDistanceSquared),
    radiusSquared: Object.freeze(radiusSquared),
    method: 'outward-rounded-point-to-segment-distance-at-aabb-vertices',
  });
};
