// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';

const AXES = ['x', 'y', 'z'];
const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const GRID_PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const add = (a, b) => a.map((value, index) => value + b[index]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (vector, amount) => vector.map((value) => value * amount);
const length = (vector) => Math.hypot(...vector);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const asPoint = ([x, y, z]) => ({ x, y, z });

/**
 * Test-only exact one-sided derivative of one stored trilinear cell.
 * The selected cell may be incident to a face, edge or vertex containing point.
 * This intentionally mirrors the sampler's derivative equations and is
 * cross-checked against the production sampler below. It is not a production API.
 */
const gradientInCellAtPoint = (grid, point, cellAddress) => {
  const n = grid.cellResolution;
  if (!Array.isArray(cellAddress) || cellAddress.length !== 3
    || cellAddress.some((index) => !Number.isInteger(index) || index < 0 || index >= n)) {
    throw new Error('A valid adjacent trilinear cell address is required.');
  }
  const coordinates = AXES.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  const fractions = coordinates.map((coordinate, index) => clamp(coordinate - cellAddress[index], 0, 1));
  const width = grid.vertexResolution;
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
  const dz0 = mix(mix(c001 - c000, c101 - c100, u), mix(c011 - c010, c111 - c110, u), v);
  return [
    mix(dx0, dx1, w) / grid.cellSize,
    mix(dy0, dy1, w) / grid.cellSize,
    dz0 / grid.cellSize,
  ];
};

/**
 * Test-only candidate. This is not a production World Query or accepted API.
 * It evaluates the exact one-sided derivative of each incident trilinear cell
 * at the shared point: 2 cells at a face, 4 at an edge, 8 at a vertex. It
 * only resolves when the gradients agree.
 */
const resolveBoundaryGradientCandidate = (grid, point, {
  relativeTolerance = 1e-8,
  absoluteTolerance = 1e-10,
} = {}) => {
  const coordinates = AXES.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  const boundaryAxes = coordinates
    .map((coordinate, axis) => ({ axis, index: Math.round(coordinate), distance: Math.abs(coordinate - Math.round(coordinate)) }))
    .filter((entry) => entry.distance < 1e-8);

  if (boundaryAxes.length === 0) {
    const sample = sampleTrilinearScalarField(grid, point);
    if (length(sample.gradient) <= absoluteTolerance) {
      return { status: 'unresolved', reason: 'degenerate-gradient', method: 'single-cell', boundaryAxes: [], adjacentCells: [sample.cellAddress] };
    }
    return { status: 'resolved', gradient: [...sample.gradient], method: 'single-cell', boundaryAxes: [], adjacentCells: [sample.cellAddress] };
  }

  for (const boundary of boundaryAxes) {
    if (boundary.index <= 0 || boundary.index >= grid.cellResolution) {
      return {
        status: 'unresolved',
        reason: 'incomplete-neighbourhood-at-domain-edge',
        boundaryAxes: boundaryAxes.map((entry) => AXES[entry.axis]),
        adjacentCells: [],
      };
    }
  }

  const baseCell = coordinates.map((coordinate) => Math.min(grid.cellResolution - 1, Math.max(0, Math.floor(coordinate))));
  const gradients = [];
  const cellAddresses = new Map();
  for (let mask = 0; mask < 2 ** boundaryAxes.length; mask += 1) {
    const cell = [...baseCell];
    for (let bit = 0; bit < boundaryAxes.length; bit += 1) {
      const boundary = boundaryAxes[bit];
      // Bit 0 selects the lower-side cell; bit 1 selects the upper-side cell.
      cell[boundary.axis] = boundary.index - ((mask & (1 << bit)) ? 0 : 1);
    }
    const gradient = gradientInCellAtPoint(grid, point, cell);
    gradients.push(gradient);
    cellAddresses.set(cell.join(','), cell);
  }

  const mean = [0, 0, 0];
  for (const gradient of gradients) {
    for (let axis = 0; axis < 3; axis += 1) mean[axis] += gradient[axis] / gradients.length;
  }
  const meanLength = length(mean);
  const maximumDeviation = Math.max(...gradients.map((gradient) => length(subtract(gradient, mean))));
  const relativeSpread = maximumDeviation / Math.max(meanLength, absoluteTolerance);
  const agrees = gradients.every((gradient) => {
    const magnitude = length(gradient);
    return length(subtract(gradient, mean)) <= absoluteTolerance + relativeTolerance * Math.max(meanLength, magnitude);
  });
  const cells = [...cellAddresses.values()];
  const provenance = {
    method: 'adjacent-cell-one-sided-gradient-agreement',
    boundaryAxes: boundaryAxes.map((entry) => AXES[entry.axis]),
    adjacentCells: cells,
    adjacentCellCount: cells.length,
    relativeSpread,
  };

  if (!agrees) {
    return { status: 'unresolved', reason: 'adjacent-cell-gradients-disagree', gradients, ...provenance };
  }
  if (meanLength <= absoluteTolerance) {
    return { status: 'unresolved', reason: 'degenerate-gradient', gradients, ...provenance };
  }
  return { status: 'resolved', gradient: mean, ...provenance };
};

const makeCaveFloorPointOnAxisPlane = (specimen, axisIndex) => {
  const { metadata, grid } = specimen;
  const floorLocalRadial = -(metadata.chamberHalfExtents[2] + metadata.chamberCornerRadius);
  const floorBase = add(metadata.chamberCenter, scale(metadata.radialDirection, floorLocalRadial));
  const boundaryIndex = Math.round(
    (floorBase[axisIndex] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[axisIndex],
  );
  const boundaryCoordinate = -grid.halfExtent
    + (boundaryIndex + grid.offsetFractions[axisIndex]) * grid.cellSize;
  const tangentBasis = [metadata.tangentRight, metadata.tangentUp]
    .sort((a, b) => Math.abs(b[axisIndex]) - Math.abs(a[axisIndex]));
  const basis = tangentBasis[0];
  assert.ok(Math.abs(basis[axisIndex]) > 0.25, 'selected tangent can reach the chosen world-axis grid plane');
  const shift = (boundaryCoordinate - floorBase[axisIndex]) / basis[axisIndex];
  const position = add(floorBase, scale(basis, shift));
  const gridCoordinate = (position[axisIndex] + grid.halfExtent) / grid.cellSize
    - grid.offsetFractions[axisIndex];
  assert.ok(Math.abs(gridCoordinate - boundaryIndex) < 1e-8, 'point lies on the exact selected grid plane');
  return { position, boundaryIndex, shift };
};

const makeCaveFloorEdgePoint = (specimen) => {
  const { metadata, grid } = specimen;
  const floorLocalRadial = -(metadata.chamberHalfExtents[2] + metadata.chamberCornerRadius);
  const floorBase = add(metadata.chamberCenter, scale(metadata.radialDirection, floorLocalRadial));
  const tangent = [metadata.tangentRight, metadata.tangentUp];
  let best;
  for (let a = 0; a < 3; a += 1) for (let b = a + 1; b < 3; b += 1) {
    const determinant = tangent[0][a] * tangent[1][b] - tangent[0][b] * tangent[1][a];
    if (!best || Math.abs(determinant) > Math.abs(best.determinant)) best = { a, b, determinant };
  }
  const { a, b, determinant } = best;
  const ka = Math.round((floorBase[a] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[a]);
  const kb = Math.round((floorBase[b] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[b]);
  const targetA = -grid.halfExtent + (ka + grid.offsetFractions[a]) * grid.cellSize;
  const targetB = -grid.halfExtent + (kb + grid.offsetFractions[b]) * grid.cellSize;
  const da = targetA - floorBase[a];
  const db = targetB - floorBase[b];
  const s = (da * tangent[1][b] - db * tangent[1][a]) / determinant;
  const t = (tangent[0][a] * db - tangent[0][b] * da) / determinant;
  return asPoint(add(floorBase, add(scale(tangent[0], s), scale(tangent[1], t))));
};

test('exact selected-cell derivative matches the production trilinear sampler in cell interiors', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 5,
    cellSize: 0.75,
    offsetFractions: [0.1, -0.2, 0.3],
    sampler: (point) => 3 * point.x * point.y - 2 * point.y * point.z
      + point.x * point.z + 0.25 * point.x * point.y * point.z + 4 * point.x,
  });
  const samples = [
    { x: -0.81, y: -0.32, z: 0.14 },
    { x: -0.27, y: 0.53, z: 0.81 },
    { x: 0.42, y: -0.91, z: 0.23 },
    { x: 1.11, y: 0.22, z: -0.44 },
    { x: -1.02, y: 1.07, z: 0.66 },
    { x: 0.73, y: 0.89, z: 1.02 },
  ];

  for (const point of samples) {
    const coordinates = AXES.map((axis, index) =>
      (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
    const cell = coordinates.map((coordinate) => Math.floor(coordinate));
    const production = sampleTrilinearScalarField(grid, point);
    const candidate = gradientInCellAtPoint(grid, point, cell);
    for (let axis = 0; axis < 3; axis += 1) {
      assert.ok(Math.abs(candidate[axis] - production.gradient[axis]) < 1e-12);
    }
  }
});

test('candidate resolves smooth flat CAVE floor faces and edges from all incident cells', () => {
  let faceCount = 0;
  let edgeCount = 0;
  let maximumRelativeSpread = 0;
  for (const radialDirection of ORIENTATIONS) for (const offsetFractions of GRID_PHASES) {
    const specimen = createCavePlanetSpecimen({ geometryProfile: 'walkable-room-v1', radialDirection, offsetFractions });
    const { grid, metadata, analyticTruth } = specimen;
    for (let axis = 0; axis < 3; axis += 1) {
      const { position } = makeCaveFloorPointOnAxisPlane(specimen, axis);
      const point = asPoint(position);
      const result = resolveBoundaryGradientCandidate(grid, point);
      const analytic = analyticTruth.sampleDetailed(point);
      assert.equal(result.status, 'resolved');
      assert.equal(result.adjacentCellCount, 2);
      assert.ok(result.relativeSpread < 1e-8);
      assert.ok(analytic.gradient);
      assert.ok(dot(result.gradient, metadata.radialDirection) > 0);
      const dotAgreement = dot(result.gradient, analytic.gradient) / (length(result.gradient) * length(analytic.gradient));
      assert.ok(dotAgreement > 0.999999);
      faceCount += 1;
      maximumRelativeSpread = Math.max(maximumRelativeSpread, result.relativeSpread);
    }
    const edgePoint = makeCaveFloorEdgePoint(specimen);
    const edge = resolveBoundaryGradientCandidate(grid, edgePoint);
    const analyticEdge = analyticTruth.sampleDetailed(edgePoint);
    assert.equal(edge.status, 'resolved');
    assert.equal(edge.adjacentCellCount, 4);
    assert.ok(edge.relativeSpread < 1e-8);
    assert.ok(analyticEdge.gradient);
    const edgeDotAgreement = dot(edge.gradient, analyticEdge.gradient) / (length(edge.gradient) * length(analyticEdge.gradient));
    assert.ok(edgeDotAgreement > 0.999999);
    edgeCount += 1;
    maximumRelativeSpread = Math.max(maximumRelativeSpread, edge.relativeSpread);
  }
  assert.equal(faceCount, 27);
  assert.equal(edgeCount, 9);
  assert.ok(maximumRelativeSpread < 1e-8);
});

test('candidate resolves a smooth eight-cell vertex and preserves a real kink as unresolved', () => {
  const smooth = new ScalarVertexGrid({
    cellResolution: 4,
    cellSize: 1,
    sampler: (point) => 2 * point.x - 3 * point.y + 4 * point.z + 0.5,
  });
  const kink = new ScalarVertexGrid({
    cellResolution: 4,
    cellSize: 1,
    sampler: (point) => point.x < 0
      ? point.x + point.y + point.z
      : 2 * point.x + point.y + point.z,
  });
  const point = { x: 0, y: 0, z: 0 };
  const smoothResult = resolveBoundaryGradientCandidate(smooth, point);
  const kinkResult = resolveBoundaryGradientCandidate(kink, point);

  assert.equal(smoothResult.status, 'resolved');
  assert.equal(smoothResult.adjacentCellCount, 8);
  assert.deepEqual(smoothResult.gradient, [2, -3, 4]);
  assert.equal(kinkResult.status, 'unresolved');
  assert.equal(kinkResult.reason, 'adjacent-cell-gradients-disagree');
  assert.equal(kinkResult.adjacentCellCount, 8);
  assert.equal(kinkResult.gradients.some((gradient) => gradient[0] === 1), true);
  assert.equal(kinkResult.gradients.some((gradient) => gradient[0] === 2), true);
});

test('candidate refuses to invent missing one-sided data at a local field domain edge', () => {
  const grid = new ScalarVertexGrid({ cellResolution: 4, cellSize: 1, sampler: (point) => point.x + point.y + point.z });
  const result = resolveBoundaryGradientCandidate(grid, { x: -2, y: 0, z: 0 });
  assert.equal(result.status, 'unresolved');
  assert.equal(result.reason, 'incomplete-neighbourhood-at-domain-edge');
});


test('candidate does not resolve a zero gradient merely because all adjacent cells agree', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 4,
    cellSize: 1,
    sampler: () => 3,
  });
  const interior = resolveBoundaryGradientCandidate(grid, { x: 0.2, y: 0.3, z: 0.4 });
  const face = resolveBoundaryGradientCandidate(grid, { x: 0, y: 0.3, z: 0.4 });

  assert.equal(interior.status, 'unresolved');
  assert.equal(interior.reason, 'degenerate-gradient');
  assert.equal(face.status, 'unresolved');
  assert.equal(face.reason, 'degenerate-gradient');
  assert.equal(face.adjacentCellCount, 2);
});
