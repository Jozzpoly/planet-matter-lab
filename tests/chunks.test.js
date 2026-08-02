import test from 'node:test';
import assert from 'node:assert/strict';
import { IndependentScalarChunk, enumerateChunkOrigins } from '../src/core/chunks/IndependentScalarChunk.js';
import { runChn001 } from '../src/core/experiments/chn001.js';
import { runChn002 } from '../src/core/experiments/chn002.js';
import { runChn003 } from '../src/core/experiments/chn003.js';

test('chunk origins cover the global cell domain exactly once', () => {
  const origins = enumerateChunkOrigins(32, 8);
  assert.equal(origins.length, 64);
  assert.deepEqual(origins[0], [0, 0, 0]);
  assert.deepEqual(origins.at(-1), [24, 24, 24]);
});

test('neighbor chunks derive identical shared boundary vertex positions', () => {
  const config = { globalCellResolution: 32, chunkCellResolution: 8, cellSize: 0.5, sampler: () => 0 };
  const left = new IndependentScalarChunk({ ...config, cellOrigin: [8, 8, 8] });
  const right = new IndependentScalarChunk({ ...config, cellOrigin: [16, 8, 8] });
  assert.deepEqual(left.vertexPosition(8, 3, 5), right.vertexPosition(0, 3, 5));
});

test('CHN-001 reproduces the monolithic sphere exactly', () => {
  const report = runChn001();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.chunkCount, 64);
  assert.equal(report.metrics.hashMatch, true);
  assert.equal(report.metrics.triangleCountDelta, 0);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
});

test('CHN-002 replays an edit crossing eight chunks exactly', () => {
  const report = runChn002();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.hashMatch, true);
  assert.equal(report.metrics.triangleCountDelta, 0);
  assert.equal(report.metrics.connectedComponentCount, 2);
  assert.equal(report.metrics.eulerCharacteristic, 4);
});

test('CHN-003 detects missing edit and coordinate drift', () => {
  const report = runChn003();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.detectedFaults, 2);
  assert.ok(report.metrics.missingEditBoundaryEdges > 0);
  assert.ok(report.metrics.coordinateDriftBoundaryEdges > 0);
});
