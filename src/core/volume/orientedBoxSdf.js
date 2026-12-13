// @ts-check

const inverseRotate = (point, yaw, pitch) => {
  const cy = Math.cos(-yaw), sy = Math.sin(-yaw);
  const cp = Math.cos(-pitch), sp = Math.sin(-pitch);
  const x1 = cy * point.x + sy * point.z;
  const z1 = -sy * point.x + cy * point.z;
  return { x: x1, y: cp * point.y - sp * z1, z: sp * point.y + cp * z1 };
};

export const rotateLocalVectorToWorld = (point, yaw, pitch = 0) => {
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x1 = point.x;
  const y1 = cp * point.y - sp * point.z;
  const z1 = sp * point.y + cp * point.z;
  return { x: cy * x1 + sy * z1, y: y1, z: -sy * x1 + cy * z1 };
};

const l1 = (vector) => Math.abs(vector.x) + Math.abs(vector.y) + Math.abs(vector.z);

/**
 * Analytic surface measure approached by counting axis-aligned exposed grid faces.
 * It is the anisotropic integral ∫ ||n||₁ dA, not Euclidean surface area.
 */
export const orientedBoxCartesianSurfaceArea = (sideLength, yawRadians, pitchRadians = 0) => {
  if (!(sideLength > 0) || !Number.isFinite(sideLength)) throw new Error('Side length must be finite and positive.');
  const axes = [
    rotateLocalVectorToWorld({ x: 1, y: 0, z: 0 }, yawRadians, pitchRadians),
    rotateLocalVectorToWorld({ x: 0, y: 1, z: 0 }, yawRadians, pitchRadians),
    rotateLocalVectorToWorld({ x: 0, y: 0, z: 1 }, yawRadians, pitchRadians),
  ];
  return 2 * sideLength ** 2 * axes.reduce((sum, axis) => sum + l1(axis), 0);
};

export const orientedBoxSignedDistance = (point, halfSize, yawRadians, pitchRadians = 0) => {
  const local = inverseRotate(point, yawRadians, pitchRadians);
  const qx = Math.abs(local.x) - halfSize;
  const qy = Math.abs(local.y) - halfSize;
  const qz = Math.abs(local.z) - halfSize;
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0), oz = Math.max(qz, 0);
  const outside = Math.hypot(ox, oy, oz);
  const inside = Math.min(Math.max(qx, qy, qz), 0);
  return outside + inside;
};
