import assert from 'node:assert/strict';
import test from 'node:test';

import { IndependentScalarChunk } from '../src/core/chunks/IndependentScalarChunk.js';
import { createFeatureCertificate, evaluateFeatureSurface } from '../src/core/features/FeatureCertificate.js';
import { extractFeatureConstrainedTetrahedraRegion } from '../src/core/surface/featureConstrainedTetrahedra.js';
import { extractMarchingTetrahedraRegion } from '../src/core/surface/partitionedMarchingTetrahedra.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../src/core/surface/meshTopology.js';
import { hashJson } from '../src/core/reports/stableHash.js';

const RADIUS = 4.25;
const HALF_EXTENT = 6;
const sphere = (point) => Math.hypot(point.x, point.y, point.z) - RADIUS;

const buildGrid = (resolution, sampler = sphere, phase = [0.17, -0.11, 0.07]) => new IndependentScalarChunk({
  globalCellResolution: resolution,
  chunkCellResolution: resolution,
  cellOrigin: [0, 0, 0],
  cellSize: (2 * HALF_EXTENT) / resolution,
  offsetFractions: phase,
  sampler,
});

const buildCertificate = (kind = 'plane', aligned = false) => createFeatureCertificate({
  id: `feature:${kind}:${aligned ? 'aligned' : 'rotated'}`,
  revision: 0,
  kind,
  ownerOperationId: `edit:${kind}`,
  hostFieldId: 'field:sphere',
  hostSurfaceId: 'surface:sphere',
  queryBounds: { min: { x: -5, y: -5, z: -5 }, max: { x: 5, y: 5, z: 5 } },
  surfaces: kind === 'plane'
    ? [aligned
      ? { id: 'surface:cut', normal: { x: 1, y: 0, z: 0 }, offset: 0 }
      : { id: 'surface:cut', normal: { x: 0.73, y: 0.31, z: -0.61 }, offset: 0.6 }]
    : aligned
      ? [
        { id: 'surface:a', normal: { x: 1, y: 0, z: 0 }, offset: 0 },
        { id: 'surface:b', normal: { x: 0, y: 1, z: 0 }, offset: 0 },
      ]
      : [
        { id: 'surface:a', normal: { x: 0.8, y: 0.2, z: 0.52 }, offset: 0.35 },
        { id: 'surface:b', normal: { x: 0.18, y: 0.91, z: -0.37 }, offset: -0.2 },
      ],
  creaseId: 'crease:a-b',
});

const topology = (positions, cellSize) => analyzeMeshTopology(positions, cellSize * 1e-5);
const triangleVertices = (positions, index) => [0, 3, 6].map((delta) => ({
  x: positions[index * 9 + delta],
  y: positions[index * 9 + delta + 1],
  z: positions[index * 9 + delta + 2],
}));

const maximumFeatureEquationError = (result, certificate) => {
  const surfaces = new Map(certificate.surfaces.map((surface) => [surface.id, surface]));
  let maximum = 0;
  let triangleCount = 0;
  result.triangleSurfaceIds.forEach((surfaceId, triangleIndex) => {
    const surface = surfaces.get(surfaceId);
    if (!surface) return;
    triangleCount += 1;
    for (const point of triangleVertices(result.positions, triangleIndex)) {
      maximum = Math.max(maximum, Math.abs(evaluateFeatureSurface(surface, point)));
    }
  });
  return { maximum, triangleCount };
};

const labelledTriangleHash = (result, tolerance) => {
  const inverse = 1 / tolerance;
  const pointKey = (point) => `${Math.round(point.x * inverse)},${Math.round(point.y * inverse)},${Math.round(point.z * inverse)}`;
  const rows = result.triangleSurfaceIds.map((surfaceId, triangleIndex) => {
    const points = triangleVertices(result.positions, triangleIndex).map(pointKey).sort();
    return `${surfaceId}:${points.join(';')}`;
  }).sort();
  return hashJson(rows);
};

const assertClosedSphereTopology = (mesh, cellSize) => {
  const result = topology(mesh.positions, cellSize);
  assert.equal(result.connectedComponentCount, 1);
  assert.equal(result.boundaryEdgeCount, 0);
  assert.equal(result.nonManifoldEdgeCount, 0);
  assert.equal(result.degenerateFaceCount, 0);
  assert.equal(result.eulerCharacteristic, 2);
};

test('exact plane clipping creates a closed sphere cut with labelled planar faces', () => {
  const grid = buildGrid(24);
  const certificate = buildCertificate('plane');
  const result = extractFeatureConstrainedTetrahedraRegion(grid, certificate);
  assertClosedSphereTopology(result, grid.cellSize);

  const error = maximumFeatureEquationError(result, certificate);
  assert.ok(error.triangleCount > 0);
  assert.ok(error.maximum < grid.cellSize * 2e-6, `feature error ${error.maximum}`);
  assert.ok(result.triangleSurfaceIds.includes('surface:sphere'));
  assert.ok(result.triangleSurfaceIds.includes('surface:cut'));
});

test('exact wedge clipping preserves two labelled planes and their analytic crease', () => {
  const grid = buildGrid(24);
  const certificate = buildCertificate('crease');
  const result = extractFeatureConstrainedTetrahedraRegion(grid, certificate);
  assertClosedSphereTopology(result, grid.cellSize);

  const error = maximumFeatureEquationError(result, certificate);
  assert.ok(error.triangleCount > 0);
  assert.ok(error.maximum < grid.cellSize * 2e-6, `feature error ${error.maximum}`);
  assert.ok(result.triangleSurfaceIds.includes('surface:a'));
  assert.ok(result.triangleSurfaceIds.includes('surface:b'));

  const creaseVertices = [];
  for (let triangleIndex = 0; triangleIndex < result.triangleCount; triangleIndex += 1) {
    for (const point of triangleVertices(result.positions, triangleIndex)) {
      if (certificate.surfaces.every((surface) => Math.abs(evaluateFeatureSurface(surface, point)) < grid.cellSize * 2e-6)) {
        creaseVertices.push(point);
      }
    }
  }
  assert.ok(creaseVertices.length > 4, `crease vertices ${creaseVertices.length}`);
});

test('cell and tetrahedron order preserve geometry and surface labels', () => {
  const grid = buildGrid(20);
  const certificate = buildCertificate('crease');
  const forward = extractFeatureConstrainedTetrahedraRegion(grid, certificate);
  const reverse = extractFeatureConstrainedTetrahedraRegion(grid, certificate, {}, { reverseCells: true, reverseTetrahedra: true });
  const tolerance = grid.cellSize * 1e-5;
  assert.equal(canonicalTriangleHash(forward.positions, tolerance), canonicalTriangleHash(reverse.positions, tolerance));
  assert.equal(labelledTriangleHash(forward, tolerance), labelledTriangleHash(reverse, tolerance));
});

test('partitioned cell regions reproduce the monolithic constrained surface', () => {
  const resolution = 20;
  const grid = buildGrid(resolution);
  const certificate = buildCertificate('plane');
  const whole = extractFeatureConstrainedTetrahedraRegion(grid, certificate);
  const half = resolution / 2;
  const positions = [];
  const surfaceIds = [];

  for (const [x0, x1] of [[0, half], [half, resolution]]) {
    for (const [y0, y1] of [[0, half], [half, resolution]]) {
      for (const [z0, z1] of [[0, half], [half, resolution]]) {
        const part = extractFeatureConstrainedTetrahedraRegion(grid, certificate, { min: [x0, y0, z0], max: [x1, y1, z1] });
        positions.push(...part.positions);
        surfaceIds.push(...part.triangleSurfaceIds);
      }
    }
  }

  const partitioned = { positions: new Float32Array(positions), triangleSurfaceIds: surfaceIds };
  const tolerance = grid.cellSize * 1e-5;
  assert.equal(canonicalTriangleHash(whole.positions, tolerance), canonicalTriangleHash(partitioned.positions, tolerance));
  assert.equal(labelledTriangleHash(whole, tolerance), labelledTriangleHash(partitioned, tolerance));
});

test('scalar-only control does not preserve the exact feature plane', () => {
  const resolution = 20;
  const certificate = buildCertificate('plane');
  const surface = certificate.surfaces[0];
  const combined = (point) => Math.max(sphere(point), evaluateFeatureSurface(surface, point));
  const grid = buildGrid(resolution, combined);
  const result = extractMarchingTetrahedraRegion(grid);
  let relevantTriangleCount = 0;
  let offPlaneTriangleCount = 0;

  for (let triangleIndex = 0; triangleIndex < result.triangleCount; triangleIndex += 1) {
    const points = triangleVertices(result.positions, triangleIndex);
    const centre = {
      x: (points[0].x + points[1].x + points[2].x) / 3,
      y: (points[0].y + points[1].y + points[2].y) / 3,
      z: (points[0].z + points[1].z + points[2].z) / 3,
    };
    if (Math.abs(evaluateFeatureSurface(surface, centre)) < grid.cellSize * 0.6) {
      relevantTriangleCount += 1;
      if (points.some((point) => Math.abs(evaluateFeatureSurface(surface, point)) > grid.cellSize * 1e-5)) offPlaneTriangleCount += 1;
    }
  }

  assert.ok(relevantTriangleCount > 0);
  assert.ok(offPlaneTriangleCount > 0);
});

test('axis-aligned planes and crease remain closed through exact grid vertices', () => {
  for (const kind of ['plane', 'crease']) {
    for (const resolution of [16, 24]) {
      for (const phase of [[0, 0, 0], [0.25, -0.25, 0.1]]) {
        const grid = buildGrid(resolution, sphere, phase);
        const certificate = buildCertificate(kind, true);
        const result = extractFeatureConstrainedTetrahedraRegion(grid, certificate);
        assertClosedSphereTopology(result, grid.cellSize);
        const error = maximumFeatureEquationError(result, certificate);
        assert.ok(error.maximum < grid.cellSize * 2e-6, `${kind} ${resolution} ${phase.join(',')} error ${error.maximum}`);
      }
    }
  }
});
