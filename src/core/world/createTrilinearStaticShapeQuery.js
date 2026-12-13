// @ts-check
import { boundTrilinearSubbox } from '../fields/trilinearSubboxBounds.js';
import { sampleTrilinearScalarField, validateScalarVertexGrid } from '../fields/trilinearScalarSampler.js';

const axes = ['x', 'y', 'z'];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const closestPoint = (center, min, max) => ({
  x: clamp(center.x, min.x, max.x),
  y: clamp(center.y, min.y, max.y),
  z: clamp(center.z, min.z, max.z),
});
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const maxAbs = (...values) => Math.max(1, ...values.flatMap((value) => axes.map((axis) => Math.abs(value[axis]))));

/**
 * Creates a fail-closed static sphere/capsule query over a stored trilinear
 * field. Clear requires a strictly positive range enclosure over every
 * sub-box intersecting the shape. Penetrating requires a negative sampled
 * witness strictly inside the actual shape. Uncertainty never becomes clear.
 */
export const createTrilinearStaticShapeQuery = (options) => {
  const grid = options?.grid;
  validateScalarVertexGrid(grid);
  const n = grid.cellResolution;
  const width = grid.vertexResolution;
  const cellSize = grid.cellSize;
  const origin = axes.map((axis, index) => -grid.halfExtent + grid.offsetFractions[index] * cellSize);
  const domainMax = origin.map((value) => value + n * cellSize);
  const maxDepth = options.maxDepth ?? 9;
  const maxVisitedSubboxes = options.maxVisitedSubboxes ?? 50000;
  if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 20) throw new Error('Static shape maxDepth must be an integer from 0 to 20.');
  if (!Number.isInteger(maxVisitedSubboxes) || maxVisitedSubboxes < 1) throw new Error('Static shape maxVisitedSubboxes must be a positive integer.');

  const querySphere = (shape, sharedBudget = null) => {
    const { center, radius } = shape;
    const shapeMin = axes.map((axis) => center[axis] - radius);
    const shapeMax = axes.map((axis) => center[axis] + radius);
    if (shapeMin.some((value, axis) => value < origin[axis]) || shapeMax.some((value, axis) => value > domainMax[axis])) {
      return { status: 'outside-domain', reason: 'The sphere bounding box is not fully covered by the stored field domain.', diagnostics: { visitedCells: 0, visitedSubboxes: 0, prunedSubboxes: 0, certifiedSubboxes: 0, maxDepthReached: 0 } };
    }

    const diagnostics = { visitedCells: 0, visitedSubboxes: 0, prunedSubboxes: 0, certifiedSubboxes: 0, maxDepthReached: 0 };
    let unresolvedReason = null;
    let witness = null;
    const radiusMargin = 32 * Number.EPSILON * maxAbs(center, { x: radius, y: radius, z: radius });
    const insideRadius = Math.max(0, radius - radiusMargin);
    const budgetExhausted = () => (sharedBudget?.visitedSubboxes ?? diagnostics.visitedSubboxes) >= maxVisitedSubboxes;

    const visitSubbox = (cell, cellMin, fractionMin, fractionMax, depth) => {
      if (witness) return 'penetrating';
      if (budgetExhausted()) {
        unresolvedReason = 'The static-shape query exhausted its sub-box budget.';
        return 'unresolved';
      }
      diagnostics.visitedSubboxes += 1;
      if (sharedBudget) sharedBudget.visitedSubboxes += 1;
      diagnostics.maxDepthReached = Math.max(diagnostics.maxDepthReached, depth);

      const boxMin = {}, boxMax = {};
      for (let axis = 0; axis < 3; axis += 1) {
        boxMin[axes[axis]] = cellMin[axis] + fractionMin[axis] * cellSize;
        boxMax[axes[axis]] = cellMin[axis] + fractionMax[axis] * cellSize;
      }
      const candidate = closestPoint(center, boxMin, boxMax);
      const candidateDistance = distance(center, candidate);
      if (candidateDistance > radius) {
        const distanceError = 16 * Number.EPSILON * maxAbs(center, boxMin, boxMax, { x: radius, y: radius, z: radius });
        if (candidateDistance - distanceError > radius) {
          diagnostics.prunedSubboxes += 1;
          return 'clear';
        }
      }

      if (candidateDistance < insideRadius) {
        const sample = sampleTrilinearScalarField(grid, candidate);
        if (sample.value < 0) {
          witness = Object.freeze({
            position: Object.freeze(candidate),
            fieldValue: sample.value,
            cellAddress: sample.cellAddress,
          });
          return 'penetrating';
        }
      }

      const corners = [
        grid.values[cell[0] + width * (cell[1] + width * cell[2])],
        grid.values[cell[0] + 1 + width * (cell[1] + width * cell[2])],
        grid.values[cell[0] + width * (cell[1] + 1 + width * cell[2])],
        grid.values[cell[0] + 1 + width * (cell[1] + 1 + width * cell[2])],
        grid.values[cell[0] + width * (cell[1] + width * (cell[2] + 1))],
        grid.values[cell[0] + 1 + width * (cell[1] + width * (cell[2] + 1))],
        grid.values[cell[0] + width * (cell[1] + 1 + width * (cell[2] + 1))],
        grid.values[cell[0] + 1 + width * (cell[1] + 1 + width * (cell[2] + 1))],
      ];
      const range = boundTrilinearSubbox(corners, { min: fractionMin, max: fractionMax });
      if (range.finite && range.lower > 0) {
        diagnostics.certifiedSubboxes += 1;
        return 'clear';
      }
      if (depth >= maxDepth) {
        unresolvedReason ??= range.finite
          ? 'A sphere-intersecting sub-box still straddles the field boundary at the subdivision limit.'
          : 'The field range became non-finite and could not certify this sub-box.';
        return 'unresolved';
      }

      const spans = fractionMax.map((value, axis) => (value - fractionMin[axis]) * cellSize);
      const splitAxis = spans.indexOf(Math.max(...spans));
      if (!(spans[splitAxis] > 0)) {
        unresolvedReason ??= 'A degenerate sphere-intersecting sub-box could not be classified.';
        return 'unresolved';
      }
      const middle = (fractionMin[splitAxis] + fractionMax[splitAxis]) * 0.5;
      const firstMax = [...fractionMax]; firstMax[splitAxis] = middle;
      const secondMin = [...fractionMin]; secondMin[splitAxis] = middle;
      const left = visitSubbox(cell, cellMin, fractionMin, firstMax, depth + 1);
      if (left === 'penetrating') return left;
      const right = visitSubbox(cell, cellMin, secondMin, fractionMax, depth + 1);
      if (right === 'penetrating') return right;
      return left === 'unresolved' || right === 'unresolved' ? 'unresolved' : 'clear';
    };

    // Include one neighboring cell on either side. The clipped local box is
    // pruned below when it does not intersect the shape; this avoids losing a
    // boundary cell to a rounded world-to-grid division.
    const firstCell = shapeMin.map((value, axis) => Math.max(0, Math.floor((value - origin[axis]) / cellSize) - 1));
    const lastCell = shapeMax.map((value, axis) => Math.min(n - 1, Math.floor((value - origin[axis]) / cellSize) + 1));
    let aggregate = 'clear';
    cells: for (let z = firstCell[2]; z <= lastCell[2]; z += 1) {
      for (let y = firstCell[1]; y <= lastCell[1]; y += 1) {
        for (let x = firstCell[0]; x <= lastCell[0]; x += 1) {
          if (budgetExhausted()) {
            aggregate = 'unresolved';
            unresolvedReason ??= 'The static-shape query exhausted its sub-box budget.';
            break cells;
          }
          if (witness) break cells;
          const cell = [x, y, z];
          diagnostics.visitedCells += 1;
          const cellMin = cell.map((index, axis) => origin[axis] + index * cellSize);
          const fractionMin = shapeMin.map((value, axis) => clamp((value - cellMin[axis]) / cellSize, 0, 1));
          const fractionMax = shapeMax.map((value, axis) => clamp((value - cellMin[axis]) / cellSize, 0, 1));
          const result = visitSubbox(cell, cellMin, fractionMin, fractionMax, 0);
          if (result === 'penetrating') { aggregate = 'penetrating'; break cells; }
          if (result === 'unresolved') aggregate = 'unresolved';
        }
      }
    }

    if (witness) return { status: 'penetrating', witness, diagnostics };
    if (aggregate === 'unresolved') return { status: 'unresolved', reason: unresolvedReason ?? 'At least one sphere-intersecting sub-box could not be certified.', diagnostics };
    return {
      status: 'clear',
      certificate: {
        method: 'adaptive-trilinear-cell-range-cover',
        fieldSign: 'positive-air-negative-solid',
        strictPositiveLowerBound: true,
        rangeBoundReview: 'author-derived-unreviewed',
      },
      diagnostics,
    };
  };

  const queryCapsule = (shape) => {
    const { start, end, radius } = shape;
    const segmentLength = distance(start, end);
    const boundsMin = axes.map((axis) => Math.min(start[axis], end[axis]) - radius);
    const boundsMax = axes.map((axis) => Math.max(start[axis], end[axis]) + radius);
    if (boundsMin.some((value, axis) => value < origin[axis]) || boundsMax.some((value, axis) => value > domainMax[axis])) {
      return { status: 'outside-domain', reason: 'The capsule bounding box is not fully covered by the stored field domain.', diagnostics: { sphereQueries: 0, visitedCells: 0, visitedSubboxes: 0, prunedSubboxes: 0, certifiedSubboxes: 0, maxDepthReached: 0 } };
    }
    if (segmentLength === 0) return querySphere({ type: 'sphere', center: start, radius });

    // A subsegment capsule lies inside a midpoint sphere of radius r + h,
    // where h is half the subsegment length. This follows directly from the
    // triangle inequality, including both hemispherical cap regions. A
    // hypot(r, h) cover is insufficient at an endpoint cap and was rejected
    // by the permanent end-cap negative control.
    const targetSpan = radius * 0.2;
    const pieceCount = Math.ceil(segmentLength / targetSpan);
    if (!Number.isSafeInteger(pieceCount) || pieceCount > 256) {
      return { status: 'unresolved', reason: 'The capsule requires more than 256 conservative cover spheres.', diagnostics: { sphereQueries: 0, visitedCells: 0, visitedSubboxes: 0, prunedSubboxes: 0, certifiedSubboxes: 0, maxDepthReached: 0 } };
    }
    const diagnostics = { sphereQueries: 0, visitedCells: 0, visitedSubboxes: 0, prunedSubboxes: 0, certifiedSubboxes: 0, maxDepthReached: 0 };
    const sharedBudget = { visitedSubboxes: 0 };
    const mergeDiagnostics = (part) => {
      diagnostics.sphereQueries += 1;
      for (const key of ['visitedCells', 'visitedSubboxes', 'prunedSubboxes', 'certifiedSubboxes']) diagnostics[key] += part[key] ?? 0;
      diagnostics.maxDepthReached = Math.max(diagnostics.maxDepthReached, part.maxDepthReached ?? 0);
    };
    const pointSegmentDistance = (point) => {
      const direction = axes.map((axis) => end[axis] - start[axis]);
      const offset = axes.map((axis) => point[axis] - start[axis]);
      const denominator = direction.reduce((sum, value) => sum + value * value, 0);
      const t = clamp(offset.reduce((sum, value, axis) => sum + value * direction[axis], 0) / denominator, 0, 1);
      const closest = Object.fromEntries(axes.map((axis, index) => [axis, start[axis] + direction[index] * t]));
      return distance(point, closest);
    };
    const witnessInsideCapsule = (witness) => {
      if (!witness) return false;
      const margin = 64 * Number.EPSILON * maxAbs(start, end, witness.position, { x: radius, y: radius, z: radius });
      return pointSegmentDistance(witness.position) < Math.max(0, radius - margin);
    };

    for (let index = 0; index < pieceCount; index += 1) {
      const t0 = index / pieceCount;
      const t1 = (index + 1) / pieceCount;
      const midpointT = (t0 + t1) * 0.5;
      const center = Object.freeze(Object.fromEntries(axes.map((axis) => [axis, start[axis] + (end[axis] - start[axis]) * midpointT])));
      const halfSpan = segmentLength * (t1 - t0) * 0.5;
      const coverRadius = radius + halfSpan;
      const result = querySphere({ type: 'sphere', center, radius: coverRadius }, sharedBudget);
      mergeDiagnostics(result.diagnostics ?? {});
      if (result.status === 'penetrating') {
        if (witnessInsideCapsule(result.witness)) return { status: 'penetrating', witness: result.witness, diagnostics };
        return { status: 'unresolved', reason: 'A negative witness lies in the conservative capsule cover but outside the capsule itself.', diagnostics };
      }
      if (result.status !== 'clear') {
        return { status: 'unresolved', reason: result.reason ?? 'A conservative capsule-cover sphere could not be certified.', diagnostics };
      }
    }
    return {
      status: 'clear',
      certificate: {
        method: 'capsule-covered-by-short-segment-spheres-with-trilinear-range-certificates',
        fieldSign: 'positive-air-negative-solid',
        strictPositiveLowerBound: true,
        coverSpanAtMost: targetSpan,
        rangeBoundReview: 'author-derived-unreviewed',
      },
      diagnostics,
    };
  };

  return (shape) => {
    if (shape.type === 'sphere') return querySphere(shape);
    if (shape.type === 'capsule') return queryCapsule(shape);
    return { status: 'unresolved', reason: `Unsupported static shape type: ${shape.type}.` };
  };
};
