import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_GEO002_MANIFEST, cloneGeo002Manifest, runGeo002 } from '../src/core/experiments/geo002.js';

test('GEO-002 closes one analytic great-circle orbit', () => {
  const report = runGeo002(cloneGeo002Manifest());
  assert.equal(report.status, 'pass');
  assert.ok(report.metrics.closureError <= DEFAULT_GEO002_MANIFEST.tolerances.closureError);
  assert.ok(report.metrics.maxRadialError <= DEFAULT_GEO002_MANIFEST.tolerances.maxRadialError);
});

test('GEO-002 is deterministic', () => {
  const a = runGeo002(cloneGeo002Manifest());
  const b = runGeo002(cloneGeo002Manifest());
  assert.deepEqual(a.metrics, b.metrics);
  assert.deepEqual(Array.from(a.evidence.lineSegments), Array.from(b.evidence.lineSegments));
});
