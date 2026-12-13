// @ts-check

/** @typedef {{ readonly x: number, readonly y: number, readonly z: number }} Vec3 */

/** @returns {Vec3} */
export const vec3 = (x, y, z) => ({ x, y, z });

/** @returns {Vec3} */
export const addVec3 = (a, b) => vec3(a.x + b.x, a.y + b.y, a.z + b.z);

/** @returns {Vec3} */
export const subVec3 = (a, b) => vec3(a.x - b.x, a.y - b.y, a.z - b.z);

/** @returns {Vec3} */
export const scaleVec3 = (value, scalar) => vec3(value.x * scalar, value.y * scalar, value.z * scalar);

export const dotVec3 = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const lengthSquaredVec3 = (value) => dotVec3(value, value);
export const lengthVec3 = (value) => Math.sqrt(lengthSquaredVec3(value));

/** @returns {Vec3} */
export const normalizeVec3 = (value) => {
  const length = lengthVec3(value);
  if (!Number.isFinite(length) || length === 0) {
    throw new Error('Cannot normalize a zero-length or non-finite vector.');
  }
  return scaleVec3(value, 1 / length);
};

export const distanceVec3 = (a, b) => lengthVec3(subVec3(a, b));
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** @returns {Vec3} */
export const crossVec3 = (a, b) => vec3(
  a.y * b.z - a.z * b.y,
  a.z * b.x - a.x * b.z,
  a.x * b.y - a.y * b.x,
);
