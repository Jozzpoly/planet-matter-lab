import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { extractTrilinearPlaneSegments } from '../src/core/surface/trilinearPlaneSection.js';
import { analyzeSectionTopology } from '../src/core/surface/topologySection.js';

const makeAmbiguousGrid = (corners, outside) => {
  const values = new Map([
    ['0,0', corners[0]],
    ['1,0', corners[1]],
    ['1,1', corners[2]],
    ['0,1', corners[3]],
  ]);
  return new ScalarVertexGrid({
    cellResolution: 2,
    cellSize: 1,
    offsetFractions: [0, 0, 0],
    sampler: (point) => values.get(`${Math.round(point.y + 1)},${Math.round(point.z + 1)}`) ?? outside,
  });
};

const hasUndirectedSegment = (segments, a, b, tolerance = 1e-5) => {
  for (let offset = 0; offset < segments.length; offset += 4) {
    const p = [segments[offset], segments[offset + 1]];
    const q = [segments[offset + 2], segments[offset + 3]];
    const direct = Math.hypot(p[0] - a[0], p[1] - a[1]) <= tolerance
      && Math.hypot(q[0] - b[0], q[1] - b[1]) <= tolerance;
    const reverse = Math.hypot(p[0] - b[0], p[1] - b[1]) <= tolerance
      && Math.hypot(q[0] - a[0], q[1] - a[1]) <= tolerance;
    if (direct || reverse) return true;
  }
  return false;
};

test('asymptotic decider pairs contours correctly when the saddle matches a positive diagonal', () => {
  const grid = makeAmbiguousGrid([2, -1, 2, -1], 3);
  const section = extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: 0 });
  assert.equal(section.ambiguousCellCount, 1);
  assert.ok(hasUndirectedSegment(section.segments, [-1 / 3, -1], [0, -2 / 3]));
  assert.ok(hasUndirectedSegment(section.segments, [-2 / 3, 0], [-1, -1 / 3]));
  assert.equal(hasUndirectedSegment(section.segments, [-1, -2 / 3], [-2 / 3, -1]), false);
});

test('asymptotic decider selects the alternate pairing when the saddle opposes a positive diagonal', () => {
  const grid = makeAmbiguousGrid([2, -3, 2, -3], 4);
  const section = extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: 0 });
  assert.equal(section.ambiguousCellCount, 1);
  assert.ok(hasUndirectedSegment(section.segments, [-1, -0.6], [-0.6, -1]));
  assert.ok(hasUndirectedSegment(section.segments, [-0.4, 0], [0, -0.4]));
});

test('asymptotic decider is sign-symmetric for negative diagonal values', () => {
  const sameSignGrid = makeAmbiguousGrid([-2, 1, -2, 1], -3);
  const oppositeSignGrid = makeAmbiguousGrid([-2, 3, -2, 3], -4);
  const sameSign = extractTrilinearPlaneSegments(sameSignGrid, { axis: 'x', coordinate: 0 });
  const oppositeSign = extractTrilinearPlaneSegments(oppositeSignGrid, { axis: 'x', coordinate: 0 });
  assert.equal(sameSign.ambiguousCellCount, 1);
  assert.equal(oppositeSign.ambiguousCellCount, 1);
  assert.ok(hasUndirectedSegment(sameSign.segments, [-1 / 3, -1], [0, -2 / 3]));
  assert.ok(hasUndirectedSegment(oppositeSign.segments, [-1, -0.6], [-0.6, -1]));
});

test('plane restriction interpolates stored grid samples at an offset-aware sub-cell coordinate', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 2,
    cellSize: 1,
    offsetFractions: [0.1, 0, 0],
    sampler: (point) => point.x + 0.15 + 0.3 * point.y,
  });
  const section = extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: -0.15 });
  assert.equal(section.normalCell, 0);
  assert.ok(Math.abs(section.normalFraction - 0.75) < 1e-12);
  assert.equal(section.uAxis, 'y');
  assert.equal(section.vAxis, 'z');
  assert.equal(section.segmentCount, 2);
  assert.ok([...section.segments].every((value, index) => index % 4 !== 0 || Math.abs(value) < 1e-6));
  const topology = analyzeSectionTopology(section.segments, 1e-6);
  assert.equal(topology.openComponentCount, 1);
  assert.equal(topology.endpointCount, 2);
  assert.equal(topology.branchPointCount, 0);
});

test('section extraction reads only populated scalar samples, never the source sampler', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 2,
    cellSize: 1,
    sampler: (point) => point.y - 0.25,
  });
  grid.sampler = () => { throw new Error('Analytic sampler must not be used by a stored-field section.'); };
  assert.doesNotThrow(() => extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: 0 }));
});

test('plane validation rejects unsupported axes and cuts outside the sampled grid', () => {
  const grid = new ScalarVertexGrid({ cellResolution: 2, cellSize: 1, sampler: (point) => point.x });
  assert.throws(() => extractTrilinearPlaneSegments(grid, { axis: 'q', coordinate: 0 }), /Section axis/);
  assert.throws(() => extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: 2 }), /outside the sampled grid/);
  assert.throws(() => extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: 0, tolerance: 0 }), /Section tolerance/);
});
