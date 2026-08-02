// @ts-check

const pointFor = (axis, u, v, plane) => axis === 'x'
  ? { x: plane, y: u, z: v }
  : axis === 'y'
    ? { x: u, y: plane, z: v }
    : { x: u, y: v, z: plane };

export const sampleRadialContour = ({ signedDistance, axis, planeCoordinate, maxRadius, count = 256 }) => {
  const points = new Float32Array(count * 2);
  const valid = new Uint8Array(count);
  for (let index = 0; index < count; index += 1) {
    const angle = index / count * Math.PI * 2;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let low = 0, high = maxRadius;
    if (signedDistance(pointFor(axis, 0, 0, planeCoordinate)) > 0 || signedDistance(pointFor(axis, high * dx, high * dy, planeCoordinate)) <= 0) {
      points[index * 2] = 0;
      points[index * 2 + 1] = 0;
      continue;
    }
    for (let iteration = 0; iteration < 48; iteration += 1) {
      const mid = (low + high) * 0.5;
      if (signedDistance(pointFor(axis, mid * dx, mid * dy, planeCoordinate)) <= 0) low = mid;
      else high = mid;
    }
    points[index * 2] = low * dx;
    points[index * 2 + 1] = low * dy;
    valid[index] = 1;
  }
  return { points, valid };
};
