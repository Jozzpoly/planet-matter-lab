// @ts-check

import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyBilinearFace } from '../src/core/surface/bilinearFaceTopology.js';

const sortedPairs = (pairs) => pairs.map((pair) => [...pair].sort((a, b) => a - b).join(':')).sort();
const near = (a, b, tolerance = 1e-14) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);

const CORNER_PERMUTATIONS = Object.freeze([
  [0, 1, 2, 3], [3, 0, 1, 2], [2, 3, 0, 1], [1, 2, 3, 0],
  [0, 3, 2, 1], [3, 2, 1, 0], [2, 1, 0, 3], [1, 0, 3, 2],
]);
const EDGE_CORNERS = [[0, 1], [1, 2], [2, 3], [3, 0]];

const transformedPairsInOriginalEdgeIds = (result, permutation) => {
  const oldEdgeForNewEdge = EDGE_CORNERS.map(([a, b]) => {
    const oldA = permutation[a];
    const oldB = permutation[b];
    return EDGE_CORNERS.findIndex(([x, y]) =>
      (x === oldA && y === oldB) || (x === oldB && y === oldA));
  });
  return sortedPairs(result.segmentPairs.map(([a, b]) => [oldEdgeForNewEdge[a], oldEdgeForNewEdge[b]]));
};

test('regular two-arc bilinear faces resolve both asymptotic pairings', () => {
  const positiveSaddle = classifyBilinearFace([1, -1, 2, -1]);
  assert.equal(positiveSaddle.kind, 'regular');
  assert.equal(positiveSaddle.geometry, 'two-arcs');
  assert.deepEqual(sortedPairs(positiveSaddle.segmentPairs), ['0:1', '2:3']);

  const negativeSaddle = classifyBilinearFace([1, -2, 3, -4]);
  assert.equal(negativeSaddle.kind, 'regular');
  assert.equal(negativeSaddle.geometry, 'two-arcs');
  assert.deepEqual(sortedPairs(negativeSaddle.segmentPairs), ['0:3', '1:2']);
});

test('two-crossing and empty faces are classified without an interior decider', () => {
  const arc = classifyBilinearFace([1, -1, -1, 1]);
  assert.equal(arc.kind, 'regular');
  assert.equal(arc.geometry, 'single-arc');
  assert.deepEqual(arc.segmentPairs, [[0, 2]]);

  const empty = classifyBilinearFace([1, 2, 3, 4]);
  assert.equal(empty.kind, 'empty');
  assert.equal(empty.contourComponentCount, 0);
});

test('exact bilinear saddle is retained as a singular cross, not an arbitrary tie pairing', () => {
  const values = [1, -2, 6, -3];
  const result = classifyBilinearFace(values);
  assert.equal(result.kind, 'singular-cross');
  assert.deepEqual(result.segmentPairs, [[0, 2], [1, 3]]);
  assert.equal(result.contourComponentCount, 1);
  assert.equal(result.branchCount, 2);
  near(result.saddle.u, 1 / 3);
  near(result.saddle.v, 1 / 4);
  near(result.saddle.value, 0);
});

test('positive scalar rescaling preserves regular and singular face topology', () => {
  for (const values of [[1, -2, 3, -4], [1, -2, 6, -3]]) {
    const base = classifyBilinearFace(values);
    for (const scale of [1e-200, 1e-8, 1, 1e8, 1e200]) {
      const measured = classifyBilinearFace(values.map((value) => value * scale));
      assert.equal(measured.kind, base.kind, `scale=${scale}`);
      assert.deepEqual(sortedPairs(measured.segmentPairs), sortedPairs(base.segmentPairs), `scale=${scale}`);
      assert.equal(measured.contourComponentCount, base.contourComponentCount, `scale=${scale}`);
      assert.equal(measured.edgeIntersections.length, base.edgeIntersections.length, `scale=${scale}`);
      for (let index = 0; index < base.edgeIntersections.length; index += 1) {
        near(measured.edgeIntersections[index].u, base.edgeIntersections[index].u, 1e-14);
        near(measured.edgeIntersections[index].v, base.edgeIntersections[index].v, 1e-14);
      }
    }
  }
});

test('global sign complement and all eight face symmetries preserve physical pairing', () => {
  for (const values of [[1, -2, 3, -4], [1, -2, 6, -3]]) {
    const base = classifyBilinearFace(values);
    const basePairs = sortedPairs(base.segmentPairs);
    const complement = classifyBilinearFace(values.map((value) => -value));
    assert.equal(complement.kind, base.kind);
    assert.deepEqual(sortedPairs(complement.segmentPairs), basePairs);

    for (const permutation of CORNER_PERMUTATIONS) {
      const transformed = classifyBilinearFace(permutation.map((index) => values[index]));
      assert.equal(transformed.kind, base.kind);
      assert.deepEqual(transformedPairsInOriginalEdgeIds(transformed, permutation), basePairs,
        `permutation=${permutation.join('')}`);
    }
  }
});

test('exact-zero strata and ill-conditioned saddles remain explicit', () => {
  assert.equal(classifyBilinearFace([0, 1, -1, 1]).kind, 'degenerate-boundary');
  assert.equal(classifyBilinearFace([0, 0, 0, 0]).kind, 'coincident-face');
  assert.equal(classifyBilinearFace([1, -1, 1 + 1e-15, -1]).kind, 'unresolved');
  assert.throws(() => classifyBilinearFace([1, -1, Number.NaN, 1]), /four finite corner values/);
});

test('all sixteen strict corner-sign patterns produce an explicit face classification', () => {
  for (let mask = 0; mask < 16; mask += 1) {
    const values = Array.from({ length: 4 }, (_, index) => (mask & (1 << index)) ? 2 + index : -(2 + index));
    const result = classifyBilinearFace(values);
    assert.ok(['empty', 'regular', 'singular-cross'].includes(result.kind), `mask=${mask}`);
    assert.ok(result.contourComponentCount >= 0, `mask=${mask}`);
    if (result.kind === 'regular') {
      assert.ok(result.segmentPairs.length === 1 || result.segmentPairs.length === 2, `mask=${mask}`);
    }
  }
});

test('all non-empty exact-zero corner masks remain explicitly stratified', () => {
  for (let mask = 1; mask < 15; mask += 1) {
    const values = Array.from({ length: 4 }, (_, index) => (mask & (1 << index)) ? 0 : (index % 2 ? -1 : 1));
    const result = classifyBilinearFace(values);
    assert.equal(result.kind, 'degenerate-boundary', `mask=${mask}`);
    assert.ok(result.zeroCorners.length > 0, `mask=${mask}`);
  }
  assert.equal(classifyBilinearFace([0, 0, 0, 0]).kind, 'coincident-face');
});

test('rounded floating-point determinant zero is not mistaken for an exact saddle', () => {
  const epsilon = 2 ** -52;
  const values = [1, -(1 + epsilon), 1, -(1 - epsilon)];
  const normalized = values.map((value) => value / Math.max(...values.map(Math.abs)));
  const [a, b, c, d] = normalized;
  assert.equal(a * c - b * d, 0, 'ordinary Float64 products cancel to zero');
  for (const scale of [1e-200, 1e-8, 1, 1e8, 1e200]) {
    const result = classifyBilinearFace(values.map((value) => value * scale));
    assert.equal(result.kind, 'unresolved', 'scale=' + scale);
    assert.equal(result.reason, 'bilinear-saddle-classification-is-ill-conditioned');
    assert.notEqual(result.exactDeterminantSign, 0,
      'the exact binary-rational products have a nonzero difference');
  }
});

test('deterministic random regular faces preserve pairings under rescaling and sign complement', () => {
  let state = 0x71b1face;
  const random = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
  let accepted = 0;
  for (let attempt = 0; attempt < 4000 && accepted < 1000; attempt += 1) {
    const values = Array.from({ length: 4 }, () => (random() * 2 - 1) * 10 + 0.0001);
    if (values.some((value) => Math.abs(value) < 1e-5)) continue;
    const base = classifyBilinearFace(values);
    if (base.kind === 'unresolved' || base.kind === 'degenerate-boundary') continue;
    const complement = classifyBilinearFace(values.map((value) => -value));
    const scaled = classifyBilinearFace(values.map((value) => value * 1e-8));
    assert.equal(complement.kind, base.kind);
    assert.deepEqual(sortedPairs(complement.segmentPairs), sortedPairs(base.segmentPairs));
    assert.equal(scaled.kind, base.kind);
    assert.deepEqual(sortedPairs(scaled.segmentPairs), sortedPairs(base.segmentPairs));
    accepted += 1;
  }
  assert.equal(accepted, 1000);
});
