// @ts-check

const EPSILON = 1e-10;
const axes = ['x', 'y', 'z'];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, t) => a + (b - a) * t;

export const validateScalarVertexGrid = (grid) => {
  const n = grid?.cellResolution;
  if (!Number.isInteger(n) || n < 1 || grid.vertexResolution !== n + 1
    || !(grid.cellSize > 0) || !Number.isFinite(grid.cellSize)
    || !(grid.halfExtent >= 0) || !Number.isFinite(grid.halfExtent)
    || !Array.isArray(grid.offsetFractions) || grid.offsetFractions.length !== 3
    || !grid.offsetFractions.every(Number.isFinite)
    || !(grid.values instanceof Float64Array) || grid.values.length !== (n + 1) ** 3) {
    throw new Error('A populated Float64 ScalarVertexGrid is required.');
  }
};

/**
 * Samples the exact trilinear interpolant of stored Float64 vertex values.
 * The returned gradient is analytic within the selected cell. It is
 * piecewise bilinear and may be discontinuous across cell boundaries.
 *
 * The interpolant is not automatically a signed-distance field.
 *
 * @param {object} grid Populated ScalarVertexGrid.
 * @param {{x:number,y:number,z:number}} point Global Cartesian point.
 */
export const sampleTrilinearScalarField = (grid, point) => {
  validateScalarVertexGrid(grid);
  if (!point || !axes.every((axis) => Number.isFinite(point[axis]))) {
    throw new Error('Field sample position must contain three finite coordinates.');
  }

  const n = grid.cellResolution;
  const coordinates = axes.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  if (coordinates.some((value) => value < -EPSILON || value > n + EPSILON)) {
    throw new Error('Field sample lies outside the stored grid.');
  }
  const q = coordinates.map((value) => clamp(value, 0, n));
  const cell = q.map((value) => Math.min(n - 1, Math.floor(value)));
  const f = q.map((value, index) => clamp(value - cell[index], 0, 1));
  const width = grid.vertexResolution;
  const read = (dx, dy, dz) => {
    const x = cell[0] + dx, y = cell[1] + dy, z = cell[2] + dz;
    return grid.values[x + width * (y + width * z)];
  };
  const c000 = read(0, 0, 0), c100 = read(1, 0, 0);
  const c010 = read(0, 1, 0), c110 = read(1, 1, 0);
  const c001 = read(0, 0, 1), c101 = read(1, 0, 1);
  const c011 = read(0, 1, 1), c111 = read(1, 1, 1);
  const [u, v, w] = f;

  const x00 = mix(c000, c100, u), x10 = mix(c010, c110, u);
  const x01 = mix(c001, c101, u), x11 = mix(c011, c111, u);
  const value = mix(mix(x00, x10, v), mix(x01, x11, v), w);

  const dx0 = mix(c100 - c000, c110 - c010, v);
  const dx1 = mix(c101 - c001, c111 - c011, v);
  const dy0 = mix(c010 - c000, c110 - c100, u);
  const dy1 = mix(c011 - c001, c111 - c101, u);
  const dz0 = mix(mix(c001 - c000, c101 - c100, u), mix(c011 - c010, c111 - c110, u), v);
  const gradient = [
    mix(dx0, dx1, w) / grid.cellSize,
    mix(dy0, dy1, w) / grid.cellSize,
    dz0 / grid.cellSize,
  ];
  if (!Number.isFinite(value) || !gradient.every(Number.isFinite)) {
    throw new Error('Stored trilinear field produced a non-finite sample.');
  }
  return Object.freeze({
    value,
    gradient: Object.freeze(gradient),
    cellAddress: Object.freeze(cell),
    cellFraction: Object.freeze(f),
  });
};
