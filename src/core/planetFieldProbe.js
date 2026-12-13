// @ts-check

const AXES = Object.freeze(['x', 'y', 'z']);
const mix = (a, b, t) => a + (b - a) * t;

/**
 * Inspect the stored trilinear field at one world-space point without
 * consulting the grid's original sampler or the derived triangle mesh.
 *
 * The result includes the eight exact Float64 corner samples, their integer
 * lattice addresses, the containing cell/fractions, the nearest vertex, and
 * an explicit comparison with the specimen's separate analytic truth.
 *
 * @param {ReturnType<import('./planetSpecimen.js').createPlanetSpecimen>} specimen
 * @param {{x:number,y:number,z:number}} point
 */
export const probePlanetSpecimen = (specimen, point) => {
  const grid = specimen?.grid;
  if (!grid || !Number.isInteger(grid.cellResolution) || grid.cellResolution < 2
    || grid.vertexResolution !== grid.cellResolution + 1
    || !(grid.cellSize > 0) || !Number.isFinite(grid.cellSize)
    || !(grid.halfExtent >= 0) || !Number.isFinite(grid.halfExtent)
    || !Array.isArray(grid.offsetFractions) || grid.offsetFractions.length !== 3
    || !grid.offsetFractions.every(Number.isFinite)
    || typeof grid.vertexPosition !== 'function'
    || !(grid.values instanceof Float64Array)
    || grid.values.length !== grid.vertexResolution ** 3) {
    throw new Error('A populated Float64 ScalarVertexGrid is required.');
  }
  if (!point || !AXES.every((axis) => Number.isFinite(point[axis]))) {
    throw new Error('Probe position must contain three finite world coordinates.');
  }
  if (typeof specimen.truth !== 'function') {
    throw new Error('The specimen must provide its separate analytic truth reference.');
  }

  const n = grid.cellResolution;
  const coordinates = AXES.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  const epsilon = 1e-9;
  if (coordinates.some((value) => value < -epsilon || value > n + epsilon)) {
    throw new Error('Probe position lies outside the sampled grid.');
  }

  const clamped = coordinates.map((value) => Math.max(0, Math.min(n, value)));
  const base = clamped.map((value) => Math.min(n - 1, Math.floor(value)));
  const fraction = clamped.map((value, index) => value - base[index]);
  const width = grid.vertexResolution;
  const read = (x, y, z) => grid.values[x + width * (y + width * z)];
  const address = (dx, dy, dz) => [base[0] + dx, base[1] + dy, base[2] + dz];
  const corners = [
    [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
    [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
  ].map(([dx, dy, dz]) => {
    const latticeAddress = address(dx, dy, dz);
    const [x, y, z] = latticeAddress;
    const position = grid.vertexPosition(x, y, z);
    return Object.freeze({
      address: Object.freeze(latticeAddress),
      position: Object.freeze({ x: position.x, y: position.y, z: position.z }),
      value: read(x, y, z),
      uploadFloat32: Math.fround(read(x, y, z)),
      uploadDelta: Math.fround(read(x, y, z)) - read(x, y, z),
    });
  });

  if (corners.some((corner) => !Number.isFinite(corner.value))) {
    throw new Error('Stored field contains a non-finite corner sample.');
  }

  const [c000, c100, c010, c110, c001, c101, c011, c111] = corners.map((corner) => corner.value);
  const [fx, fy, fz] = fraction;
  const x00 = mix(c000, c100, fx);
  const x10 = mix(c010, c110, fx);
  const x01 = mix(c001, c101, fx);
  const x11 = mix(c011, c111, fx);
  const fieldValue = mix(mix(x00, x10, fy), mix(x01, x11, fy), fz);
  const truthValue = specimen.truth(point);
  if (!Number.isFinite(truthValue)) throw new Error('Analytic truth returned a non-finite value.');

  const nearestAddress = clamped.map((value) => Math.max(0, Math.min(n, Math.round(value))));
  const nearestPosition = grid.vertexPosition(...nearestAddress);
  const nearestValue = read(...nearestAddress);
  const classify = (value) => value < 0 ? 'solid' : value > 0 ? 'air' : 'boundary';

  return Object.freeze({
    position: Object.freeze({ x: point.x, y: point.y, z: point.z }),
    cellAddress: Object.freeze(base),
    cellFraction: Object.freeze(fraction),
    corners: Object.freeze(corners),
    fieldValue,
    truthValue,
    delta: fieldValue - truthValue,
    fieldClass: classify(fieldValue),
    truthClass: classify(truthValue),
    signsAgree: Math.sign(fieldValue) === Math.sign(truthValue),
    nearestVertex: Object.freeze({
      address: Object.freeze(nearestAddress),
      position: Object.freeze({ x: nearestPosition.x, y: nearestPosition.y, z: nearestPosition.z }),
      value: nearestValue,
      uploadFloat32: Math.fround(nearestValue),
      uploadDelta: Math.fround(nearestValue) - nearestValue,
      classification: classify(nearestValue),
    }),
  });
};
