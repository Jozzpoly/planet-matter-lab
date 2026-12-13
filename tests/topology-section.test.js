import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSectionTopology,
  canonicalSectionSegmentKeys,
  compareSectionSegments,
  createCircleContour,
  createTopologySection,
  createTopologySectionAtCoordinate,
  createTruthContoursForPlane,
  extractTrianglePlaneSegments,
} from '../src/core/surface/topologySection.js';

test('triangle-plane intersection emits one segment for a crossing triangle', () => {
  const positions = new Float32Array([
    -1, -1, -1,
     1, -1,  1,
     0,  1,  1,
  ]);
  const result = extractTrianglePlaneSegments(positions, { axis: 'z', coordinate: 0, tolerance: 1e-6 });
  assert.equal(result.segmentCount, 1);
  assert.equal(result.uAxis, 'x');
  assert.equal(result.vAxis, 'y');
  assert.deepEqual([...result.segments], [0, -1, -0.5, 0]);
});

test('section extraction handles a shared coplanar edge without duplicate segments', () => {
  const positions = new Float32Array([
    0, 0, 0,  1, 0, 0,  0, 1, 1,
    1, 0, 0,  0, 0, 0,  0, -1, -1,
  ]);
  const result = extractTrianglePlaneSegments(positions, { axis: 'z', coordinate: 0, tolerance: 1e-6 });
  assert.equal(result.segmentCount, 1);
  assert.equal(canonicalSectionSegmentKeys(result.segments, 1e-6).length, 1);
});

test('section axis mapping is deterministic for all three world axes', () => {
  const positions = new Float32Array([
    -1, -1, -1,  1, 1, 1,  1, -1, 1,
  ]);
  assert.equal(extractTrianglePlaneSegments(positions, { axis: 'x', coordinate: 0 }).uAxis, 'y');
  assert.equal(extractTrianglePlaneSegments(positions, { axis: 'y', coordinate: 0 }).vAxis, 'z');
  assert.equal(extractTrianglePlaneSegments(positions, { axis: 'z', coordinate: 0 }).uAxis, 'x');
});

test('section comparison ignores segment order and endpoint direction', () => {
  const first = new Float32Array([0, 0, 1, 0,  2, 0, 3, 0]);
  const reordered = new Float32Array([3, 0, 2, 0,  1, 0, 0, 0]);
  const changed = new Float32Array([0, 0, 1, 0,  2, 0, 4, 0]);
  assert.equal(compareSectionSegments(first, reordered, 1e-5), 0);
  assert.equal(compareSectionSegments(first, changed, 1e-5), 2);
});

test('section topology distinguishes one closed contour from an open chain', () => {
  const tetrahedron = new Float32Array([
    0, 0, -1,  1, 0, -1,  0, 0, 1,
    1, 0, -1,  0, 1, -1,  0, 0, 1,
    0, 1, -1,  0, 0, -1,  0, 0, 1,
    0, 0, -1,  0, 1, -1,  1, 0, -1,
  ]);
  const closed = extractTrianglePlaneSegments(tetrahedron, { axis: 'z', coordinate: 0 });
  const closedTopology = analyzeSectionTopology(closed.segments, 1e-6);
  assert.equal(closedTopology.closedLoopCount, 1);
  assert.equal(closedTopology.openComponentCount, 0);
  assert.equal(closedTopology.endpointCount, 0);
  assert.equal(closedTopology.branchPointCount, 0);

  const open = analyzeSectionTopology(new Float32Array([0, 0, 1, 0,  1, 0, 2, 0]), 1e-6);
  assert.equal(open.closedLoopCount, 0);
  assert.equal(open.openComponentCount, 1);
  assert.equal(open.endpointCount, 2);
});

test('section topology detects contour branch points', () => {
  const topology = analyzeSectionTopology(new Float32Array([
    0, 0, 1, 0,
    0, 0, -1, 0,
    0, 0, 0, 1,
  ]), 1e-6);
  assert.equal(topology.branchPointCount, 1);
  assert.equal(topology.closedLoopCount, 0);
});

test('analytic section primitives move on the plane without changing their source geometry', () => {
  const spheres = createTruthContoursForPlane([
    { id: 'sphere', type: 'sphere', centre: [1, 2, 3], radius: 5 },
  ], 'z', 7, 32);
  assert.equal(spheres.length, 1);
  assert.deepEqual(spheres[0].centre, [1, 2]);
  assert.ok(Math.abs(spheres[0].radius - 3) < 1e-12);

  const tangent = createTruthContoursForPlane([
    { id: 'sphere', type: 'sphere', centre: [1, 2, 3], radius: 5 },
  ], 'z', 8, 32);
  assert.equal(tangent.length, 0);

  const cylinder = createTruthContoursForPlane([
    { id: 'bore', type: 'cylinder', axis: 'x', centre: [0, 3, 4], radius: 2 },
  ], 'x', 100, 32);
  assert.equal(cylinder.length, 1);
  assert.deepEqual(cylinder[0].centre, [3, 4]);
  assert.equal(cylinder[0].radius, 2);
  assert.throws(() => createTruthContoursForPlane([
    { id: 'bore', type: 'cylinder', axis: 'x', centre: [0, 0, 0], radius: 2 },
  ], 'z', 0), /only perpendicular/);
});

test('host-clipped cylinder sections disappear outside the host', () => {
  const bore = {
    id: 'bore', type: 'cylinder', axis: 'x', centre: [0, 0, 0],
    radius: 2, clipRadius: 10, clipCentre: [0, 0, 0],
  };
  const host = {
    id: 'host', type: 'sphere', centre: [0, 0, 0], radius: 10,
    excludeCylinders: [{ axis: 'x', centre: [0, 0, 0], radius: 2 }],
  };
  assert.equal(createTruthContoursForPlane([host, bore], 'x', 9).length, 2);
  assert.equal(createTruthContoursForPlane([host, bore], 'x', 9.9).length, 0);
  assert.equal(createTruthContoursForPlane([host, bore], 'x', 10).length, 0);
  assert.equal(createTruthContoursForPlane([host, bore], 'x', 12).length, 0);
});

test('a moved section is view state and preserves the saved report section', () => {
  const positions = new Float32Array([
    0, 0, -1,  1, 0, -1,  0, 0, 1,
    1, 0, -1,  0, 1, -1,  0, 0, 1,
    0, 1, -1,  0, 0, -1,  0, 0, 1,
    0, 0, -1,  0, 1, -1,  1, 0, -1,
  ]);
  const source = createTopologySection({
    positions,
    axis: 'z',
    coordinate: 0.1,
    extent: 2,
    tolerance: 1e-6,
    truthPrimitives: [{ id: 'truth', type: 'sphere', centre: [0, 0, 0], radius: 1.5 }],
  });
  const originalHash = JSON.stringify(source.truthContours[0].centre);
  const moved = createTopologySectionAtCoordinate(source, positions, 0.2);
  assert.equal(source.coordinate, 0.1);
  assert.equal(source.reportCoordinate, 0.1);
  assert.equal(moved.coordinate, 0.2);
  assert.equal(moved.reportCoordinate, 0.1);
  assert.equal(JSON.stringify(source.truthContours[0].centre), originalHash);
  assert.ok(Math.abs(moved.truthContours[0].radius - Math.sqrt(1.5 ** 2 - 0.2 ** 2)) < 1e-6);
  assert.equal(moved.candidateTopology.closedLoopCount, 1);
});

test('analytic circle contour is closed and deterministically sampled', () => {
  const first = createCircleContour('outer', 2, -1, 4, 32);
  const second = createCircleContour('outer', 2, -1, 4, 32);
  assert.equal(first.closed, true);
  assert.equal(first.points.length, 66);
  assert.deepEqual([...first.points], [...second.points]);
  assert.deepEqual([...first.points.slice(0, 2)], [...first.points.slice(-2)]);
});
