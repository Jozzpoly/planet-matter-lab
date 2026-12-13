// @ts-check
import { sampleTrilinearScalarField, validateScalarVertexGrid } from './trilinearScalarSampler.js';

const AXES = ['x', 'y', 'z'];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const length = (vector) => Math.hypot(vector[0], vector[1], vector[2]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const angleBetween = (a, b) => Math.atan2(length(cross(a, b)), clamp(dot(a, b), -1, 1));
const mix = (a, b, t) => a + (b - a) * t;
const freezeVector = (vector) => Object.freeze([...vector]);

const freezeResult = (result) => Object.freeze({
  ...result,
  boundaryAxes: Object.freeze([...result.boundaryAxes]),
  boundaryCoordinateErrors: Object.freeze((result.boundaryCoordinateErrors ?? []).map((entry) => Object.freeze({ ...entry }))),
  oneSided: Object.freeze(result.oneSided.map((sample) => Object.freeze({
    cellAddress: freezeVector(sample.cellAddress),
    gradient: freezeVector(sample.gradient),
    gradientMagnitude: sample.gradientMagnitude,
    normal: sample.normal ? freezeVector(sample.normal) : null,
  }))),
  normalCone: result.normalCone ? Object.freeze({
    axis: freezeVector(result.normalCone.axis),
    halfAngleRadians: result.normalCone.halfAngleRadians,
    maximumPairwiseAngleRadians: result.normalCone.maximumPairwiseAngleRadians,
    construction: result.normalCone.construction,
    scope: result.normalCone.scope,
  }) : null,
  gradientMagnitudeRange: result.gradientMagnitudeRange
    ? Object.freeze({ ...result.gradientMagnitudeRange })
    : null,
});

/**
 * Evaluate the exact derivative of one stored trilinear cell polynomial at a
 * Cartesian point. `cellAddress` may select either side of a shared cell face,
 * edge or vertex. The point itself is not perturbed.
 */
const gradientInCell = (grid, point, cellAddress) => {
  const width = grid.vertexResolution;
  const coordinates = AXES.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  // Do not clamp here. A point may be within the declared boundary tolerance
  // rather than bit-exactly on the plane; evaluate each incident polynomial
  // at the actual shared query point, allowing a tiny extrapolation.
  const fractions = coordinates.map((coordinate, index) => coordinate - cellAddress[index]);
  const read = (dx, dy, dz) => {
    const x = cellAddress[0] + dx;
    const y = cellAddress[1] + dy;
    const z = cellAddress[2] + dz;
    return grid.values[x + width * (y + width * z)];
  };

  const c000 = read(0, 0, 0), c100 = read(1, 0, 0);
  const c010 = read(0, 1, 0), c110 = read(1, 1, 0);
  const c001 = read(0, 0, 1), c101 = read(1, 0, 1);
  const c011 = read(0, 1, 1), c111 = read(1, 1, 1);
  const [u, v, w] = fractions;

  const dx0 = mix(c100 - c000, c110 - c010, v);
  const dx1 = mix(c101 - c001, c111 - c011, v);
  const dy0 = mix(c010 - c000, c110 - c100, u);
  const dy1 = mix(c011 - c001, c111 - c101, u);
  const dz0 = mix(
    mix(c001 - c000, c101 - c100, u),
    mix(c011 - c010, c111 - c110, u),
    v,
  );
  return [
    mix(dx0, dx1, w) / grid.cellSize,
    mix(dy0, dy1, w) / grid.cellSize,
    dz0 / grid.cellSize,
  ];
};

/**
 * Produce one-sided normal evidence for the stored trilinear interpolant.
 *
 * This function does not decide whether a boundary is geometrically smooth,
 * does not choose a character-up vector, and does not establish contact or
 * support. At a face/edge/vertex it evaluates all 2/4/8 incident cell
 * derivatives at the exact same point and preserves them individually.
 *
 * `normalCone` is a convenient enclosing cap around the normalized mean of
 * those one-sided normals. It is not the minimum enclosing cone and it bounds
 * only these sampled interpolant normals—not the analytic/source surface.
 * Consumers must retain the individual normals and choose their own policy.
 *
 * @param {object} grid Populated ScalarVertexGrid.
 * @param {{x:number,y:number,z:number}} point Global Cartesian point.
 * @param {{boundaryCoordinateTolerance?:number, normalAxisTolerance?:number}} [options]
 */
export const sampleTrilinearBoundaryNormalEvidence = (grid, point, options = {}) => {
  validateScalarVertexGrid(grid);
  if (!point || !AXES.every((axis) => Number.isFinite(point[axis]))) {
    throw new Error('Boundary-normal evidence point must contain three finite coordinates.');
  }
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new Error('Boundary-normal evidence options must be an object.');
  }
  const boundaryCoordinateTolerance = options.boundaryCoordinateTolerance ?? 1e-8;
  const normalAxisTolerance = options.normalAxisTolerance ?? 1e-12;
  if (!(boundaryCoordinateTolerance >= 0) || !(boundaryCoordinateTolerance < 0.5)
    || !Number.isFinite(boundaryCoordinateTolerance)) {
    throw new Error('Boundary coordinate tolerance must be finite and in [0, 0.5).');
  }
  if (!(normalAxisTolerance >= 0) || !Number.isFinite(normalAxisTolerance)) {
    throw new Error('Normal-axis tolerance must be finite and non-negative.');
  }

  const n = grid.cellResolution;
  const coordinates = AXES.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  if (coordinates.some((value) => value < -1e-10 || value > n + 1e-10)) {
    return freezeResult({
      status: 'outside-domain',
      value: null,
      boundaryAxes: [],
      boundaryDimension: 0,
      oneSided: [],
      normalCone: null,
      gradientMagnitudeRange: null,
      reason: 'point-outside-stored-grid',
    });
  }

  const sample = sampleTrilinearScalarField(grid, point);
  const boundaries = coordinates.map((coordinate, axis) => ({
    axis,
    index: Math.round(coordinate),
    error: Math.abs(coordinate - Math.round(coordinate)),
  })).filter((entry) => entry.error <= boundaryCoordinateTolerance);
  const boundaryAxes = boundaries.map((entry) => AXES[entry.axis]);
  const boundaryCoordinateErrors = boundaries.map((entry) => ({
    axis: AXES[entry.axis],
    index: entry.index,
    error: entry.error,
  }));

  if (boundaries.some((entry) => entry.index <= 0 || entry.index >= n)) {
    return freezeResult({
      status: 'incomplete-neighborhood',
      value: sample.value,
      boundaryAxes,
      boundaryCoordinateErrors,
      boundaryDimension: boundaries.length,
      oneSided: [],
      normalCone: null,
      gradientMagnitudeRange: null,
      reason: 'one-or-more-incident-cells-lie-outside-stored-domain',
    });
  }

  const baseCell = coordinates.map((coordinate) =>
    Math.min(n - 1, Math.max(0, Math.floor(coordinate))));
  const incident = [];
  for (let mask = 0; mask < 2 ** boundaries.length; mask += 1) {
    const cellAddress = [...baseCell];
    for (let bit = 0; bit < boundaries.length; bit += 1) {
      const boundary = boundaries[bit];
      // Bit zero selects the lower-side cell; bit one selects the upper side.
      cellAddress[boundary.axis] = boundary.index - ((mask & (1 << bit)) ? 0 : 1);
    }
    const gradient = gradientInCell(grid, point, cellAddress);
    const gradientIsFinite = gradient.every(Number.isFinite);
    const gradientMagnitude = gradientIsFinite ? length(gradient) : Number.NaN;
    const normal = gradientIsFinite && gradientMagnitude > 0 && Number.isFinite(gradientMagnitude)
      ? gradient.map((component) => component / gradientMagnitude)
      : null;
    incident.push({ cellAddress, gradient, gradientMagnitude, normal });
  }

  const hasInvalidGradient = incident.some((entry) => !entry.gradient.every(Number.isFinite));
  const magnitudes = incident.map((entry) => entry.gradientMagnitude);
  const minimumMagnitude = Math.min(...magnitudes);
  const maximumMagnitude = Math.max(...magnitudes);
  const meanMagnitude = magnitudes.reduce((sum, magnitude) => sum + magnitude, 0) / magnitudes.length;
  const gradientMagnitudeRange = hasInvalidGradient ? null : {
    minimum: minimumMagnitude,
    maximum: maximumMagnitude,
    mean: meanMagnitude,
    relativeSpread: meanMagnitude > 0 ? (maximumMagnitude - minimumMagnitude) / meanMagnitude : null,
  };
  const hasDegenerateGradient = incident.some((entry) => entry.gradient.every(Number.isFinite)
    && !(entry.gradientMagnitude > 0));
  const normals = incident.filter((entry) => entry.normal).map((entry) => entry.normal);

  if (hasInvalidGradient) {
    return freezeResult({
      status: 'invalid-gradient',
      value: sample.value,
      boundaryAxes,
      boundaryCoordinateErrors,
      boundaryDimension: boundaries.length,
      oneSided: incident,
      normalCone: null,
      gradientMagnitudeRange: null,
      reason: 'at-least-one-incident-cell-has-a-non-finite-gradient',
    });
  }

  if (hasDegenerateGradient) {
    return freezeResult({
      status: 'degenerate-gradient',
      value: sample.value,
      boundaryAxes,
      boundaryCoordinateErrors,
      boundaryDimension: boundaries.length,
      oneSided: incident,
      normalCone: null,
      gradientMagnitudeRange,
      reason: 'at-least-one-incident-cell-has-a-zero-gradient',
    });
  }

  const sum = normals.reduce((total, normal) => [
    total[0] + normal[0],
    total[1] + normal[1],
    total[2] + normal[2],
  ], [0, 0, 0]);
  const sumMagnitude = length(sum);
  if (!(sumMagnitude > normalAxisTolerance)) {
    return freezeResult({
      status: 'unorientable-normal-set',
      value: sample.value,
      boundaryAxes,
      boundaryCoordinateErrors,
      boundaryDimension: boundaries.length,
      oneSided: incident,
      normalCone: null,
      gradientMagnitudeRange,
      reason: 'one-sided-normal-directions-have-no-stable-mean-axis',
    });
  }

  const axis = sum.map((component) => component / sumMagnitude);
  const halfAngleRadians = Math.max(...normals.map((normal) => angleBetween(normal, axis)));
  let maximumPairwiseAngleRadians = 0;
  for (let first = 0; first < normals.length; first += 1) {
    for (let second = first + 1; second < normals.length; second += 1) {
      maximumPairwiseAngleRadians = Math.max(maximumPairwiseAngleRadians, angleBetween(
        normals[first], normals[second],
      ));
    }
  }

  return freezeResult({
    status: 'available',
    value: sample.value,
    boundaryAxes,
    boundaryCoordinateErrors,
    boundaryDimension: boundaries.length,
    oneSided: incident,
    normalCone: {
      axis,
      halfAngleRadians,
      maximumPairwiseAngleRadians,
      construction: 'normalized-mean-axis-enclosing-cap-not-minimal',
      scope: 'adjacent-cell-normals-of-stored-trilinear-interpolant-only',
    },
    gradientMagnitudeRange,
    reason: null,
  });
};
