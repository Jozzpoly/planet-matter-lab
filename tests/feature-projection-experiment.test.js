import assert from 'node:assert/strict';
import test from 'node:test';

import {
  runFeatureProjectionScenario,
  runFeatureProjectionSweep,
} from '../src/core/experiments/featureProjection.js';

test('feature projection sweep passes the bounded full-fine battery', () => {
  const sweep = runFeatureProjectionSweep();
  assert.equal(sweep.summary.scenarioCount, 36);
  assert.equal(sweep.summary.passCount, 36);
  assert.equal(sweep.summary.topologyPassCount, 36);
  assert.equal(sweep.summary.exactFeaturePassCount, 36);
  assert.equal(sweep.summary.orderPassCount, 36);
  assert.equal(sweep.summary.controlLossVisibleCount, 36);
  assert.equal(sweep.summary.maximumCandidateFeatureFailingAreaFraction, 0);
  assert.equal(sweep.decision.integrityStatus, 'pass');
  assert.equal(sweep.decision.candidateAssessment, 'full-fine-projection-pass-adaptive-unproven');
});

test('aligned and compound feature scenarios remain exact', () => {
  for (const options of [
    { kind: 'plane', transformId: 'identity', resolution: 16, phase: [0, 0, 0] },
    { kind: 'crease', transformId: 'compound-shifted', resolution: 32, phase: [0.25, -0.25, 0.1] },
  ]) {
    const row = runFeatureProjectionScenario(options);
    assert.equal(row.pass, true);
    assert.equal(row.candidateFeature.failingAreaFraction, 0);
    assert.ok(row.scalarFeature.failingAreaFraction > 0);
  }
});

test('one projection scenario is deterministic', () => {
  const options = {
    kind: 'crease',
    transformId: 'z37-shifted',
    resolution: 24,
    phase: [0.25, -0.25, 0.1],
  };
  assert.deepEqual(runFeatureProjectionScenario(options), runFeatureProjectionScenario(options));
});
