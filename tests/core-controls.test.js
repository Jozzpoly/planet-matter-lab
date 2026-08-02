import test from 'node:test';
import assert from 'node:assert/strict';
import { runGeo001, createGeo001Manifest } from '../src/core/experiments/geo001.js';
import { runGeo002, cloneGeo002Manifest } from '../src/core/experiments/geo002.js';
import { runGeo003 } from '../src/core/experiments/geo003.js';
import { runMat001 } from '../src/core/experiments/mat001.js';
import { createSeededRng } from '../src/core/math/seededRng.js';
import { hashJson } from '../src/core/reports/stableHash.js';

test('seeded RNG is deterministic and bounded', () => {
  const a = createSeededRng('same'); const b = createSeededRng('same');
  for (let i = 0; i < 64; i += 1) { const x = a(); assert.equal(x, b()); assert.ok(x >= 0 && x < 1); }
});

test('GEO-001 remains deterministic', () => {
  const manifest = createGeo001Manifest({ sampleCount: 128 });
  const a = runGeo001(manifest), b = runGeo001(manifest);
  assert.equal(a.status, 'pass'); assert.equal(a.manifestHash, b.manifestHash);
  assert.deepEqual([...a.evidence.samplePositions], [...b.evidence.samplePositions]);
});

test('GEO-002 closes a great circle', () => {
  const report = runGeo002(cloneGeo002Manifest());
  assert.equal(report.status, 'pass');
  assert.ok(report.metrics.closureError <= report.manifest.tolerances.closureError);
});

test('GEO-003 preserves local frame round trips', () => {
  const report = runGeo003(); assert.equal(report.status, 'pass');
  assert.ok(report.metrics.maxRoundTripError <= report.manifest.tolerances.maxRoundTripError);
});

test('MAT-001 conserves matter', () => {
  const report = runMat001(); assert.equal(report.status, 'pass'); assert.equal(report.metrics.massError, 0);
});

test('stable hash ignores object key insertion order', () => {
  assert.equal(hashJson({ a: 1, b: { c: 2 } }), hashJson({ b: { c: 2 }, a: 1 }));
});
