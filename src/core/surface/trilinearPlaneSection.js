// @ts-check

const PLANE_AXES = Object.freeze({
  x: Object.freeze({ normal: 0, u: 1, v: 2, uAxis: 'y', vAxis: 'z' }),
  y: Object.freeze({ normal: 1, u: 0, v: 2, uAxis: 'x', vAxis: 'z' }),
  z: Object.freeze({ normal: 2, u: 0, v: 1, uAxis: 'x', vAxis: 'y' }),
});

const pointKey = (point, inverseTolerance) =>
  `${Math.round(point.u * inverseTolerance)},${Math.round(point.v * inverseTolerance)}`;

const segmentKey = (a, b, inverseTolerance) => {
  const first = pointKey(a, inverseTolerance);
  const second = pointKey(b, inverseTolerance);
  return first < second ? `${first}|${second}` : `${second}|${first}`;
};

const interpolate = (a, b, valueA, valueB) => {
  const denominator = valueA - valueB;
  const t = denominator === 0 ? 0.5 : Math.max(0, Math.min(1, valueA / denominator));
  return {
    u: a.u + (b.u - a.u) * t,
    v: a.v + (b.v - a.v) * t,
  };
};

const emitSegment = (output, emitted, a, b, inverseTolerance, tolerance) => {
  if (Math.hypot(a.u - b.u, a.v - b.v) <= tolerance) return;
  const key = segmentKey(a, b, inverseTolerance);
  if (emitted.has(key)) return;
  emitted.add(key);
  output.push(a.u, a.v, b.u, b.v);
};

/**
 * Restrict the grid's trilinear interpolant to an axis-aligned plane and
 * extract its bilinear zero contours with marching squares.
 *
 * The field values are interpolated from grid.values only. The analytic
 * sampler and the extracted triangle mesh are never consulted.
 *
 * @param {import('./ScalarVertexGrid.js').ScalarVertexGrid} grid
 * @param {{axis:'x'|'y'|'z',coordinate:number,tolerance?:number,zeroTolerance?:number}} plane
 */
export const extractTrilinearPlaneSegments = (grid, plane) => {
  if (!grid || !Number.isInteger(grid.cellResolution) || grid.cellResolution < 1
    || !(grid.cellSize > 0) || !Number.isFinite(grid.cellSize)
    || !(grid.values instanceof Float64Array)) {
    throw new Error('A populated ScalarVertexGrid is required.');
  }
  const axes = PLANE_AXES[plane?.axis];
  if (!axes) throw new Error('Section axis must be x, y, or z.');
  if (!Number.isFinite(plane.coordinate)) throw new Error('Section coordinate must be finite.');
  const tolerance = plane.tolerance ?? grid.cellSize * 1e-5;
  const zeroTolerance = plane.zeroTolerance ?? grid.cellSize * 1e-12;
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new Error('Section tolerance must be finite and positive.');
  if (!(zeroTolerance >= 0) || !Number.isFinite(zeroTolerance)) throw new Error('Zero tolerance must be finite and non-negative.');

  const n = grid.cellResolution;
  const normalOffset = grid.offsetFractions[axes.normal];
  let gridCoordinate = (plane.coordinate + grid.halfExtent) / grid.cellSize - normalOffset;
  if (gridCoordinate < -1e-9 || gridCoordinate > n + 1e-9) {
    throw new Error('Section plane lies outside the sampled grid.');
  }
  gridCoordinate = Math.max(0, Math.min(n, gridCoordinate));
  let normalCell = Math.min(n - 1, Math.floor(gridCoordinate));
  let normalFraction = gridCoordinate - normalCell;
  if (gridCoordinate === n) {
    normalCell = n - 1;
    normalFraction = 1;
  }

  const width = n + 1;
  const sliceValues = new Float64Array(width * width);
  const slicePoints = new Array(width * width);
  for (let v = 0; v <= n; v += 1) {
    for (let u = 0; u <= n; u += 1) {
      const lower = [0, 0, 0];
      lower[axes.normal] = normalCell;
      lower[axes.u] = u;
      lower[axes.v] = v;
      const upper = [...lower];
      upper[axes.normal] += 1;
      const lowerValue = grid.value(lower[0], lower[1], lower[2]);
      const upperValue = grid.value(upper[0], upper[1], upper[2]);
      const index = u + width * v;
      sliceValues[index] = lowerValue * (1 - normalFraction) + upperValue * normalFraction;
      const world = grid.vertexPosition(lower[0], lower[1], lower[2]);
      slicePoints[index] = { u: world[axes.uAxis], v: world[axes.vAxis] };
    }
  }

  const output = [];
  const emitted = new Set();
  const inverseTolerance = 1 / tolerance;
  let coplanarCellCount = 0;
  let ambiguousCellCount = 0;

  for (let v = 0; v < n; v += 1) {
    for (let u = 0; u < n; u += 1) {
      const indices = [
        u + width * v,
        (u + 1) + width * v,
        (u + 1) + width * (v + 1),
        u + width * (v + 1),
      ];
      const points = indices.map((index) => slicePoints[index]);
      const values = indices.map((index) => {
        const value = sliceValues[index];
        return Math.abs(value) <= zeroTolerance ? 0 : value;
      });

      if (values.every((value) => value === 0)) {
        coplanarCellCount += 1;
        continue;
      }

      const edgePoints = [];
      const edgeDefinitions = [[0, 1], [1, 2], [2, 3], [3, 0]];
      for (const [a, b] of edgeDefinitions) {
        if (values[a] === 0) edgePoints.push(points[a]);
        if (values[b] === 0) edgePoints.push(points[b]);
        if ((values[a] < 0 && values[b] > 0) || (values[a] > 0 && values[b] < 0)) {
          edgePoints.push(interpolate(points[a], points[b], values[a], values[b]));
        }
      }

      const uniquePoints = new Map();
      for (const point of edgePoints) uniquePoints.set(pointKey(point, inverseTolerance), point);
      const intersections = [...uniquePoints.values()];

      if (intersections.length === 2) {
        emitSegment(output, emitted, intersections[0], intersections[1], inverseTolerance, tolerance);
        continue;
      }

      if (intersections.length === 3) {
        const cornerIndex = points.findIndex((point) => pointKey(point, inverseTolerance) === pointKey(intersections[0], inverseTolerance));
        if (cornerIndex >= 0) {
          const corner = intersections[0];
          const others = intersections.slice(1);
          emitSegment(output, emitted, corner, others[0], inverseTolerance, tolerance);
          emitSegment(output, emitted, corner, others[1], inverseTolerance, tolerance);
        } else {
          emitSegment(output, emitted, intersections[0], intersections[1], inverseTolerance, tolerance);
          emitSegment(output, emitted, intersections[1], intersections[2], inverseTolerance, tolerance);
        }
        continue;
      }

      if (intersections.length === 4) {
        ambiguousCellCount += 1;
        const [a, b, c, d] = values;
        // Exact bilinear saddle value: (a*c - b*d) / (a - b - d + c).
        const denominator = a - b - d + c;
        const numerator = a * c - b * d;
        let saddleValue = Math.abs(denominator) > zeroTolerance
          ? numerator / denominator
          : (a + b + c + d) * 0.25;
        if (Math.abs(saddleValue) <= zeroTolerance) saddleValue = ((u + v) & 1) ? -zeroTolerance : zeroTolerance;

        const edgeIntersections = new Map();
        for (let edge = 0; edge < edgeDefinitions.length; edge += 1) {
          const [aIndex, bIndex] = edgeDefinitions[edge];
          if ((values[aIndex] < 0 && values[bIndex] > 0) || (values[aIndex] > 0 && values[bIndex] < 0)) {
            edgeIntersections.set(edge, interpolate(points[aIndex], points[bIndex], values[aIndex], values[bIndex]));
          } else if (values[aIndex] === 0) {
            edgeIntersections.set(edge, points[aIndex]);
          } else if (values[bIndex] === 0) {
            edgeIntersections.set(edge, points[bIndex]);
          }
        }

        // The saddle's sign must be compared with the sign at corner a.
        // If they match, the a/c diagonal is connected through the cell centre,
        // so contours isolate b and d. Otherwise they isolate a and c.
        const pairs = Math.sign(saddleValue) === Math.sign(a)
          ? [[0, 1], [2, 3]]
          : [[3, 0], [1, 2]];
        for (const [first, second] of pairs) {
          if (edgeIntersections.has(first) && edgeIntersections.has(second)) {
            emitSegment(output, emitted, edgeIntersections.get(first), edgeIntersections.get(second), inverseTolerance, tolerance);
          }
        }
        continue;
      }

      if (intersections.length > 4) {
        let first = intersections[0];
        let second = intersections[1];
        let maximumDistanceSquared = -1;
        for (let a = 0; a < intersections.length; a += 1) {
          for (let b = a + 1; b < intersections.length; b += 1) {
            const du = intersections[a].u - intersections[b].u;
            const dv = intersections[a].v - intersections[b].v;
            const distanceSquared = du * du + dv * dv;
            if (distanceSquared > maximumDistanceSquared) {
              maximumDistanceSquared = distanceSquared;
              first = intersections[a];
              second = intersections[b];
            }
          }
        }
        emitSegment(output, emitted, first, second, inverseTolerance, tolerance);
      }
    }
  }

  const segments = new Float32Array(output);
  return {
    axis: plane.axis,
    coordinate: plane.coordinate,
    uAxis: axes.uAxis,
    vAxis: axes.vAxis,
    normalCell,
    normalFraction,
    segments,
    segmentCount: segments.length / 4,
    coplanarCellCount,
    ambiguousCellCount,
    interpolation: 'trilinear-grid-restricted-to-bilinear-plane',
  };
};
