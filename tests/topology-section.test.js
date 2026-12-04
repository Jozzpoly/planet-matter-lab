import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSectionTopology,
  canonicalSectionSegmentKeys,
  compareSectionSegments,
  createCircleContour,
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

test('analytic circle contour is closed and deterministically sampled', () => {
  const first = createCircleContour('outer', 2, -1, 4, 32);
  const second = createCircleContour('outer', 2, -1, 4, 32);
  assert.equal(first.closed, true);
  assert.equal(first.points.length, 66);
  assert.deepEqual([...first.points], [...second.points]);
  assert.deepEqual([...first.points.slice(0, 2)], [...first.points.slice(-2)]);
});
