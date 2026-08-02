import test from 'node:test';
import assert from 'node:assert/strict';
import { createGeo001Manifest, runGeo001 } from '../src/core/experiments/geo001.js';

test('GEO-001 passes analytic reference tolerances', () => {
  const report = runGeo001(createGeo001Manifest({ sampleCount: 256, seed: 'test-seed' }));
  assert.equal(report.status, 'pass');
  assert.deepEqual(report.invariantViolations, []);
  assert.equal(report.metrics.maxSignedDistanceError.pass, true);
  assert.equal(report.metrics.maxNormalAngleRadians.pass, true);
  assert.equal(report.evidence.samplePositions.length, 256 * 3);
  assert.equal(report.evidence.normalSegments.length, 256 * 6);
});

test('GEO-001 is deterministic for equal manifests', () => {
  const manifest = createGeo001Manifest({ sampleCount: 128, seed: 'deterministic' });
  const first = runGeo001(manifest);
  const second = runGeo001(manifest);
  assert.equal(first.manifestHash, second.manifestHash);
  assert.deepEqual(Array.from(first.evidence.samplePositions), Array.from(second.evidence.samplePositions));
  assert.deepEqual(first.metrics, second.metrics);
});

test('GEO-001 rejects invalid manifests', () => {
  const manifest = createGeo001Manifest({ radius: -1 });
  assert.throws(() => runGeo001(manifest));
});
