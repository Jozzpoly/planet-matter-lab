export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const length = (a) => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a) => {
  const l = length(a);
  if (!Number.isFinite(l) || l === 0) throw new Error('cannot normalize zero/non-finite vector');
  return scale(a, 1 / l);
};

export function rotationMatrixXYZ(rx, ry, rz) {
  const [sx, cx] = [Math.sin(rx), Math.cos(rx)];
  const [sy, cy] = [Math.sin(ry), Math.cos(ry)];
  const [sz, cz] = [Math.sin(rz), Math.cos(rz)];
  return [
    [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx],
    [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx],
    [-sy, cy * sx, cy * cx],
  ];
}

export function transpose(m) {
  return [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];
}

export function mulMatVec(m, v) {
  return [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
}

export function transformPointLocalToWorld(p, transform) {
  return add(mulMatVec(transform.rotation, p), transform.translation);
}

export function transformPointWorldToLocal(p, transform) {
  return mulMatVec(transpose(transform.rotation), sub(p, transform.translation));
}
