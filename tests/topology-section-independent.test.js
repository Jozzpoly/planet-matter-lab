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

const pointKey = (u, v, tolerance) =>
  `${Math.round(u / tolerance)},${Math.round(v / tolerance)}`;

const segmentKey = (a, b, tolerance) => {
  const first = pointKey(a.u, a.v, tolerance);
  const second = pointKey(b.u, b.v, tolerance);
  return first < second ? `${first}|${second}` : `${second}|${first}`;
};

/**
 * Independent generic-plane reference.
 *
 * It partitions triangle vertices by the strict sign of their plane distance,
 * then intersects every negative/positive pair. The tested planes are
 * deliberately kept well away from every mesh vertex, so no on-plane
 * vertex/edge special case is needed or silently resolved by a tolerance.
 *
 * @param {Float32Array} positions
 * @param {number} coordinate
 * @param {number} tolerance
 */
const extractStrictCrossingReference = (positions, coordinate, tolerance) => {
  const output = [];
  const emitted = new Set();
  let minimumVertexClearance = Infinity;
  let onPlaneVertexCount = 0;
  let crossingTriangleCount = 0;
  let degenerateCrossingTriangleCount = 0;

  for (let offset = 0; offset < positions.length; offset += 9) {
    const vertices = [0, 1, 2].map((vertex) => {
      const base = offset + vertex * 3;
      const distance = positions[base] - coordinate;
      minimumVertexClearance = Math.min(minimumVertexClearance, Math.abs(distance));
      if (Math.abs(distance) <= tolerance) onPlaneVertexCount += 1;
      return {
        u: positions[base + 1],
        v: positions[base + 2],
        distance,
      };
    });

    const negative = vertices.filter((point) => point.distance < 0);
    const positive = vertices.filter((point) => point.distance > 0);
    if (negative.length === 0 || positive.length === 0) continue;

    crossingTriangleCount += 1;
    const intersections = [];
    for (const a of negative) {
      for (const b of positive) {
        const t = a.distance / (a.distance - b.distance);
        intersections.push({
          u: Math.fround(a.u + (b.u - a.u) * t),
          v: Math.fround(a.v + (b.v - a.v) * t),
        });
      }
    }

    if (intersections.length !== 2) {
      degenerateCrossingTriangleCount += 1;
      continue;
    }

    const [a, b] = intersections;
    const key = segmentKey(a, b, tolerance);
    if (emitted.has(key)) continue;
    emitted.add(key);
    output.push(a.u, a.v, b.u, b.v);
  }

  return {
    segments: new Float32Array(output),
    segmentCount: output.length / 4,
    minimumVertexClearance,
    onPlaneVertexCount,
    crossingTriangleCount,
    degenerateCrossingTriangleCount,
  };
};

const canonicalKeys = (segments, tolerance) => {
  const keys = new Set();
  for (let offset = 0; offset < segments.length; offset += 4) {
    keys.add(segmentKey(
      { u: segments[offset], v: segments[offset + 1] },
      { u: segments[offset + 2], v: segments[offset + 3] },
      tolerance,
    ));
  }
  return [...keys].sort();
};

test('TOP-006 mesh-plane extraction agrees with independent strict crossings for all 18 cuts', () => {
  const p = DEFAULT_TOP006_MANIFEST.parameters;
  const cellSize = 2 * p.radius / (p.cellResolution - 2 * p.paddingCells);
  const tunnelRadius = p.tunnelRadiusCells * cellSize;
  const tolerance = cellSize * 1e-5;

  let cutCount = 0;
  let minimumClearanceRatio = Infinity;
  let selectedDiagnostic = null;

  for (let phaseIndex = 0; phaseIndex < p.phaseOffsets.length; phaseIndex += 1) {
    const offsetFractions = [...p.phaseOffsets[phaseIndex]];
    const sampler = (point) =>
      tunneledSphereSignedDistance(point, p.radius, tunnelRadius);
    const grid = new ScalarVertexGrid({
      cellResolution: p.cellResolution,
      cellSize,
      offsetFractions,
      sampler,
    });
    const mesh = extractMarchingTetrahedra(grid);

    for (const thicknessCells of p.annularThicknessCells) {
      const outerSectionRadius = tunnelRadius + thicknessCells * cellSize;
      const coordinateMagnitude = Math.sqrt(
        p.radius ** 2 - outerSectionRadius ** 2,
      );

      for (const side of [-1, 1]) {
        const coordinate = side * coordinateMagnitude;
        const actual = extractTrianglePlaneSegments(mesh.positions, {
          axis: 'x',
          coordinate,
          tolerance,
        });
        const independent = extractStrictCrossingReference(
          mesh.positions,
          coordinate,
          tolerance,
        );

        cutCount += 1;
        minimumClearanceRatio = Math.min(
          minimumClearanceRatio,
          independent.minimumVertexClearance / tolerance,
        );

        assert.equal(
          independent.onPlaneVertexCount,
          0,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: plane is too close to a mesh vertex`,
        );
        assert.ok(
          independent.minimumVertexClearance > tolerance * 100,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: insufficient vertex clearance`,
        );
        assert.equal(
          independent.degenerateCrossingTriangleCount,
          0,
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: a triangle did not yield exactly two strict crossings`,
        );

        assert.deepEqual(
          canonicalKeys(actual.segments, tolerance),
          canonicalKeys(independent.segments, tolerance),
          `phase ${phaseIndex}, wall ${thicknessCells}, side ${side}: independent segment sets differ`,
        );

        if (phaseIndex === 1 && thicknessCells === 0.5 && side === -1) {
          selectedDiagnostic = {
            actual,
            independent,
            topology: analyzeSectionTopology(independent.segments, tolerance),
          };
        }
      }
    }
  }

  assert.equal(cutCount, 18);
  assert.ok(minimumClearanceRatio > 100);
  assert.ok(selectedDiagnostic);
  assert.equal(selectedDiagnostic.actual.segmentCount, 55);
  assert.equal(selectedDiagnostic.independent.segmentCount, 55);
  assert.equal(selectedDiagnostic.topology.closedLoopCount, 6);
  assert.equal(selectedDiagnostic.topology.openComponentCount, 0);
  assert.equal(selectedDiagnostic.topology.branchPointCount, 0);
});
