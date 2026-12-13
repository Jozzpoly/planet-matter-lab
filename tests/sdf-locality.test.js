import test from 'node:test';
import assert from 'node:assert/strict';
import {
  marchingTetrahedraInterpolationBandWidth,
  referenceTruncatedBandWidth,
  truncateSignedDistance,
} from '../src/core/fields/truncatedSignedDistance.js';
import { runSdfLocalitySweep } from '../src/core/experiments/sdfLocalitySweep.js';

test('truncated signed distance validates and clamps symmetrically', () => {
  assert.equal(truncateSignedDistance(4, 2), 2);
  assert.equal(truncateSignedDistance(-4, 2), -2);
  assert.equal(truncateSignedDistance(1, 2), 1);
  assert.throws(() => truncateSignedDistance(0, 0));
});

test('reference band covers the current tetrahedral interpolation edge', () => {
  assert.equal(marchingTetrahedraInterpolationBandWidth(2), 2 * Math.sqrt(3));
  assert.ok(referenceTruncatedBandWidth(2) > marchingTetrahedraInterpolationBandWidth(2));
});

const report = runSdfLocalitySweep();

test('exact cavity SDF has a wider storage footprint than its zero-set edit', () => {
  assert.equal(report.exactFootprint.changedVertexCount, 1003);
  assert.equal(report.exactFootprint.changedChunkCount, 11);
  assert.equal(report.exactFootprint.changedSharedBoundaryVertexCount, 313);
});

test('sqrt(3)-cell truncated band preserves the reference mesh exactly', () => {
  const safe = report.bands.find((entry) => Math.abs(entry.bandCells - Math.sqrt(3)) < 1e-12);
  assert.ok(safe);
  assert.equal(safe.matchesExactMesh, true);
  assert.equal(safe.triangleDelta, 0);
  assert.equal(safe.maximumCoordinateDeltaCells, 0);
  assert.equal(safe.meshHash, report.exactMesh.meshHash);
  assert.equal(safe.changedChunkCount, 1);
  assert.equal(safe.changedSharedBoundaryVertexCount, 0);
});

test('narrower band can keep triangle count while moving the surface', () => {
  const lower = report.bands.find((entry) => entry.bandCells === 1.5);
  assert.ok(lower);
  assert.equal(lower.triangleDelta, 0);
  assert.equal(lower.matchesExactMesh, false);
  assert.ok(lower.maximumCoordinateDeltaCells > 0);
});

test('safe band is bit-identical across all verification scenes', () => {
  assert.equal(report.summary.scenarioCount, 12);
  assert.equal(report.summary.safeScenarioMatchCount, 12);
  assert.equal(report.summary.lowerBandDifferenceCount, 4);
});
