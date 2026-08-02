// @ts-check

export const sphereSignedDistance = (point, radius) => Math.hypot(point.x, point.y, point.z) - radius;

export const subtractSphere = (baseSampler, center, radius) => (point) => Math.max(
  baseSampler(point),
  -(Math.hypot(point.x - center[0], point.y - center[1], point.z - center[2]) - radius),
);
