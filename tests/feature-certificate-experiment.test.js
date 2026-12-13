import assert from 'node:assert/strict';
import test from 'node:test';

import {
  FEATURE_CERTIFICATE_PHASES,
  FEATURE_CERTIFICATE_RESOLUTIONS,
  FEATURE_CERTIFICATE_TRANSFORMS,
  runFeatureCertificateScenario,
  runFeatureCertificateSweep,
} from '../src/core/experiments/featureCertificate.js';

test('feature certificate foundation sweep passes all bounded scenarios', () => {
  const sweep = runFeatureCertificateSweep();
  const expected = 2 * FEATURE_CERTIFICATE_TRANSFORMS.length * FEATURE_CERTIFICATE_RESOLUTIONS.length * FEATURE_CERTIFICATE_PHASES.length;
  assert.equal(sweep.summary.scenarioCount, expected);
  assert.equal(sweep.summary.passCount, expected);
  assert.equal(sweep.summary.identityPassCount, expected);
  assert.equal(sweep.summary.exactGeometryPassCount, expected);
  assert.equal(sweep.summary.partitionPassCount, expected);
  assert.equal(sweep.summary.adjacencyPassCount, expected);
  assert.equal(sweep.summary.lodIdentityPass, true);
  assert.equal(sweep.decision.integrityStatus, 'pass');
  assert.equal(sweep.decision.candidateAssessment, 'data-contract-pass-extractor-unproven');
});

test('crease certificate carries adjacency where no grid edge samples the line itself', () => {
  const result = runFeatureCertificateScenario({
    kind: 'crease',
    transformId: 'compound-shifted',
    resolution: 16,
    phase: FEATURE_CERTIFICATE_PHASES[1],
  });
  assert.ok(result.creaseCellCount > 0);
  assert.ok(result.creaseCellsWithoutCoincidentLineSample > 0);
  assert.equal(result.adjacencyPass, true);
});

test('same feature transform keeps one signature across LOD and grid phase', () => {
  const sweep = runFeatureCertificateSweep();
  const rows = sweep.rows.filter((row) => row.kind === 'crease' && row.transformId === 'z37-shifted');
  assert.equal(new Set(rows.map((row) => row.certificateSignature)).size, 1);
  assert.ok(new Set(rows.map((row) => row.monolithicHash)).size > 1, 'Derived cell evidence should change with sampling while feature identity remains stable.');
});

test('feature certificate sweep is deterministic', () => {
  assert.deepEqual(runFeatureCertificateSweep(), runFeatureCertificateSweep());
});
