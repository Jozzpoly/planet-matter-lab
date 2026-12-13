import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TOP006_MANIFEST } from '../src/core/experiments/top006.js';
import { tunneledSphereSignedDistance } from '../src/core/geometry/topologyTruth.js';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../src/core/surface/marchingTetrahedra.js';
import {
  analyzeSectionTopology,
  extractTrianglePlaneSegments,
} from '../src/core/surface/topologySection.js';

const CUBE_CORNERS = [
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
  [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
];
const TETRAHEDRA = [
  [0, 5, 1, 6],
  [0, 1, 2, 6],
  [0, 2, 3, 6],
  [0, 3, 7, 6],
  [0, 7, 4, 6],
  [0, 4, 5, 6],
];
const TETRAHEDRON_EDGES = [
  [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3],
];

const pointKey = (u, v, tolerance) =>
  `${Math.round(u / tolerance)},${Math.round(v / tolerance)}`;

const segmentKey = (a, b, tolerance) => {
  const first = pointKey(a.u, a.v, tolerance);
  const second = pointKey(b.u, b.v, tolerance);
  return first < second ? `${first}|${second}` : `${second}|${first}`;
};

const interpolatePoint = (a, b, valueA, valueB) => {
  const t = valueA / (valueA - valueB);
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
};

/**
 * Independently intersect the piecewise-linear scalar field over the fixed
 * tetrahedral decomposition with an x-normal plane.
 *
 * It first clips each tetrahedron to the plane, evaluates the affine scalar
 * interpolant at the resulting polygon vertices, then finds the zero line
 * on the polygon boundary. It never reads or intersects mesh triangles.
 *
 * @param {import('../src/core/surface/ScalarVertexGrid.js').ScalarVertexGrid} grid
 * @param {{coordinate:number,tolerance:number}} plane
 */
const extractTetrahedralFieldPlaneSegments = (grid, plane) => {
  const tolerance = plane.tolerance;
  const zeroBias = grid.cellSize * 1e-12;
  const n = grid.cellResolution;
  const output = [];
  const emitted = new Set();
  let minimumGridVertexClearance = Infinity;
  let onPlaneGridVertexCount = 0;
  let degenerateTetraSectionCount = 0;
  let activeTetrahedronCount = 0;

  for (let z = 0; z <= n; z += 1) {
    for (let y = 0; y <= n; y += 1) {
      for (let x = 0; x <= n; x += 1) {
        const distance = Math.abs(grid.vertexPosition(x, y, z).x - plane.coordinate);
        minimumGridVertexClearance = Math.min(minimumGridVertexClearance, distance);
        if (distance <= tolerance) onPlaneGridVertexCount += 1;
      }
    }
  }

  const emitSegment = (a, b) => {
    if (Math.hypot(a.u - b.u, a.v - b.v) <= tolerance) return;
    const key = segmentKey(a, b, tolerance);
    if (emitted.has(key)) return;
    emitted.add(key);
    output.push(a.u, a.v, b.u, b.v);
  };

  for (let z = 0; z < n; z += 1) {
    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        const cubePositions = CUBE_CORNERS.map(([dx, dy, dz]) =>
          grid.vertexPosition(x + dx, y + dy, z + dz));
        const cubeValues = CUBE_CORNERS.map(([dx, dy, dz]) => {
          const value = grid.value(x + dx, y + dy, z + dz);
          return Math.abs(value) <= zeroBias ? zeroBias : value;
        });

        for (const tetrahedron of TETRAHEDRA) {
          const positions = tetrahedron.map((index) => cubePositions[index]);
          const values = tetrahedron.map((index) => cubeValues[index]);
          const polygonByKey = new Map();

          // Clip this tetrahedron by the plane using only its six edges.
          for (const [aIndex, bIndex] of TETRAHEDRON_EDGES) {
            const a = positions[aIndex];
            const b = positions[bIndex];
            const distanceA = a.x - plane.coordinate;
            const distanceB = b.x - plane.coordinate;

            if ((distanceA < 0 && distanceB > 0)
              || (distanceA > 0 && distanceB < 0)) {
              const t = distanceA / (distanceA - distanceB);
              const point = {
                u: a.y + (b.y - a.y) * t,
                v: a.z + (b.z - a.z) * t,
                value: values[aIndex] + (values[bIndex] - values[aIndex]) * t,
              };
              polygonByKey.set(pointKey(point.u, point.v, tolerance), point);
            }
          }

          const polygon = [...polygonByKey.values()];
          if (polygon.length < 3) continue;
          activeTetrahedronCount += 1;

          // Order the convex plane/tetrahedron polygon in its 2D plane.
          const centreU = polygon.reduce((sum, point) => sum + point.u, 0) / polygon.length;
          const centreV = polygon.reduce((sum, point) => sum + point.v, 0) / polygon.length;
          polygon.sort((a, b) =>
            Math.atan2(a.v - centreV, a.u - centreU)
            - Math.atan2(b.v - centreV, b.u - centreU));

          // The field is affine within this tetrahedron. Its zero set on the
          // clipped polygon is therefore one straight boundary-to-boundary
          // segment (except for deliberately rejected degenerate cases).
          const hits = new Map();
          const addHit = (point) => {
            hits.set(pointKey(point.u, point.v, tolerance), {
              u: point.u,
              v: point.v,
            });
          };

          for (let index = 0; index < polygon.length; index += 1) {
            const a = polygon[index];
            const b = polygon[(index + 1) % polygon.length];
            if (a.value === 0) addHit(a);
            if (b.value === 0) addHit(b);
            if ((a.value < 0 && b.value > 0)
              || (a.value > 0 && b.value < 0)) {
              const t = a.value / (a.value - b.value);
              addHit({
                u: a.u + (b.u - a.u) * t,
                v: a.v + (b.v - a.v) * t,
              });
            }
          }

          const intersections = [...hits.values()];
          if (intersections.length === 2) {
            emitSegment(intersections[0], intersections[1]);
          } else if (intersections.length > 0) {
            degenerateTetraSectionCount += 1;
          }
        }
      }
    }
  }

  return {
    segments: new Float32Array(output),
    segmentCount: output.length / 4,
    minimumGridVertexClearance,
    onPlaneGridVertexCount,
    degenerateTetraSectionCount,
    activeTetrahedronCount,
  };
};

const pointToSegmentDistance = (point, a, b) => {
  const dx = b.u - a.u;
  const dy = b.v - a.v;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1,
      ((point.u - a.u) * dx + (point.v - a.v) * dy) / lengthSquared));
  return Math.hypot(
    point.u - (a.u + dx * t),
    point.v - (a.v + dy * t),
  );
};

const segmentsFromArray = (segments) => {
  const result = [];
  for (let offset = 0; offset < segments.length; offset += 4) {
    result.push([
      { u: segments[offset], v: segments[offset + 1] },
      { u: segments[offset + 2], v: segments[offset + 3] },
    ]);
  }
  return result;
};

const sampledDirectedDistance = (source, target) => {
  if (source.length === 0) return 0;
  if (target.length === 0) return Infinity;
  let maximum = 0;
  for (const [a, b] of source) {
    for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
      const point = {
        u: a.u + (b.u - a.u) * fraction,
        v: a.v + (b.v - a.v) * fraction,
      };
      let minimum = Infinity;
      for (const [targetA, targetB] of target) {
        minimum = Math.min(
          minimum,
          pointToSegmentDistance(point, targetA, targetB),
        );
      }
      maximum = Math.max(maximum, minimum);
    }
  }
  return maximum;
};

const compareSectionGeometry = (first, second) => {
  const firstLength = first.reduce((sum, [a, b]) =>
    sum + Math.hypot(b.u - a.u, b.v - a.v), 0);
  const secondLength = second.reduce((sum, [a, b]) =>
    sum + Math.hypot(b.u - a.u, b.v - a.v), 0);
  return {
    sampledHausdorffDistance: Math.max(
      sampledDirectedDistance(first, second),
      sampledDirectedDistance(second, first),
    ),
    firstLength,
    secondLength,
    absoluteLengthDifference: Math.abs(firstLength - secondLength),
    relativeLengthDifference: Math.abs(firstLength - secondLength)
      / Math.max(firstLength, secondLength, 1e-12),
  };
};

test('TOP-006 mesh agrees geometrically with an independent tetrahedral-field section on all 18 cuts', () => {
  const p = DEFAULT_TOP006_MANIFEST.parameters;
  const cellSize = 2 * p.radius / (p.cellResolution - 2 * p.paddingCells);
  const tunnelRadius = p.tunnelRadiusCells * cellSize;
  const sectionTolerance = cellSize * 1e-5;
  let cutCount = 0;
  let maximumSampledHausdorffDistance = 0;
  let maximumRelativeLengthDifference = 0;
  let maximumAbsoluteLengthDifference = 0;
  let selectedDiagnostic = null;

  for (let phaseIndex = 0; phaseIndex < p.phaseOffsets.length; phaseIndex += 1) {
    const sampler = (point) =>
      tunneledSphereSignedDistance(point, p.radius, tunnelRadius);
    const grid = new ScalarVertexGrid({
      cellResolution: p.cellResolution,
      cellSize,
      offsetFractions: [...p.phaseOffsets[phaseIndex]],
      sampler,
    });
    const mesh = extractMarchingTetrahedra(grid);

    for (const thicknessCells of p.annularThicknessCells) {
      const outerRadius = tunnelRadius + thicknessCells * cellSize;
      const coordinateMagnitude = Math.sqrt(p.radius ** 2 - outerRadius ** 2);

      for (const side of [-1, 1]) {
        const coordinate = side * coordinateMagnitude;
        const plane = { coordinate, tolerance: sectionTolerance };
        const meshSection = extractTrianglePlaneSegments(mesh.positions, {
          axis: 'x',
          ...plane,
        });
        const tetrahedralFieldSection =
          extractTetrahedralFieldPlaneSegments(grid, plane);

        cutCount += 1;
        assert.ok(
          tetrahedralFieldSection.minimumGridVertexClearance > sectionTolerance * 100,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: plane is too close to a grid vertex`,
        );
        assert.equal(
          tetrahedralFieldSection.onPlaneGridVertexCount,
          0,
        );
        assert.equal(
          tetrahedralFieldSection.degenerateTetraSectionCount,
          0,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: degenerate tetrahedron slice`,
        );

        const meshSegments = segmentsFromArray(meshSection.segments);
        const fieldSegments = segmentsFromArray(tetrahedralFieldSection.segments);
        const geometry = compareSectionGeometry(meshSegments, fieldSegments);
        const meshTopology = analyzeSectionTopology(
          meshSection.segments,
          sectionTolerance,
        );
        const fieldTopology = analyzeSectionTopology(
          tetrahedralFieldSection.segments,
          sectionTolerance,
        );

        maximumSampledHausdorffDistance = Math.max(
          maximumSampledHausdorffDistance,
          geometry.sampledHausdorffDistance,
        );
        maximumRelativeLengthDifference = Math.max(
          maximumRelativeLengthDifference,
          geometry.relativeLengthDifference,
        );
        maximumAbsoluteLengthDifference = Math.max(
          maximumAbsoluteLengthDifference,
          geometry.absoluteLengthDifference,
        );

        assert.ok(
          geometry.sampledHausdorffDistance <= sectionTolerance,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: section geometry exceeds tolerance`,
        );
        assert.ok(
          geometry.relativeLengthDifference <= 1e-5,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: contour length differs`,
        );
        assert.equal(meshTopology.closedLoopCount, fieldTopology.closedLoopCount);
        assert.equal(meshTopology.openComponentCount, fieldTopology.openComponentCount);
        assert.equal(meshTopology.branchPointCount, fieldTopology.branchPointCount);

        if (phaseIndex === 1 && thicknessCells === 0.5 && side === -1) {
          selectedDiagnostic = {
            meshSegmentCount: meshSection.segmentCount,
            tetrahedralFieldSegmentCount: tetrahedralFieldSection.segmentCount,
            meshTopology,
            fieldTopology,
            geometry,
          };
        }
      }
    }
  }

  assert.equal(cutCount, 18);
  assert.ok(maximumSampledHausdorffDistance <= sectionTolerance);
  assert.ok(maximumRelativeLengthDifference <= 1e-5);
  assert.ok(maximumAbsoluteLengthDifference < 1e-4);
  assert.ok(selectedDiagnostic);
  assert.equal(selectedDiagnostic.meshSegmentCount, 55);
  assert.equal(selectedDiagnostic.meshTopology.closedLoopCount, 6);
  assert.equal(selectedDiagnostic.fieldTopology.closedLoopCount, 6);
});
