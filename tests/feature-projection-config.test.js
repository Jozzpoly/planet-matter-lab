import assert from 'node:assert/strict';
import test from 'node:test';

import {
  FEATURE_PROJECTION_DEFAULTS,
  resolveFeatureProjectionDraft,
} from '../src/core/experiments/featureProjectionConfig.js';

test('default feature projection configuration is valid and stable', () => {
  const a = resolveFeatureProjectionDraft(FEATURE_PROJECTION_DEFAULTS);
  const b = resolveFeatureProjectionDraft({
    ...FEATURE_PROJECTION_DEFAULTS,
    phase: [...FEATURE_PROJECTION_DEFAULTS.phase],
  });
  assert.equal(a.valid, true);
  assert.equal(a.hash, b.hash);
  assert.equal(a.canonical, b.canonical);
  assert.deepEqual(a.appliedConfig, b.appliedConfig);
  assert.equal(a.role.role, 'projection-comparison');
});

test('feature projection hash changes only with applied scientific configuration', () => {
  const base = resolveFeatureProjectionDraft(FEATURE_PROJECTION_DEFAULTS);
  const plane = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, kind: 'plane' });
  const rotated = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, transformId: 'compound-shifted' });
  const shifted = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, phase: [0.25, -0.25, 0.1] });
  assert.notEqual(base.hash, plane.hash);
  assert.notEqual(base.hash, rotated.hash);
  assert.notEqual(base.hash, shifted.hash);
});

test('invalid feature kind, transform, resolution, and phase are hard errors', () => {
  const kind = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, kind: 'corner' });
  const transform = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, transformId: 'arbitrary' });
  const resolution = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, resolution: 20 });
  const phase = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, phase: [0.5, 0, 0] });
  assert.equal(kind.valid, false);
  assert.equal(transform.valid, false);
  assert.equal(resolution.valid, false);
  assert.equal(phase.valid, false);
  assert.ok(kind.errors.some((entry) => entry.code === 'kind-unknown'));
  assert.ok(transform.errors.some((entry) => entry.code === 'transform-unknown'));
  assert.ok(resolution.errors.some((entry) => entry.code === 'resolution-unsupported'));
  assert.ok(phase.errors.some((entry) => entry.code === 'phase-out-of-domain'));
});

test('custom in-domain phase remains valid with an out-of-sweep warning', () => {
  const draft = resolveFeatureProjectionDraft({
    ...FEATURE_PROJECTION_DEFAULTS,
    phase: [0.13, -0.07, 0.21],
  });
  assert.equal(draft.valid, true);
  assert.ok(draft.warnings.some((entry) => entry.code === 'phase-outside-frozen-sweep'));
});

test('frozen phase configurations do not receive an out-of-sweep warning', () => {
  for (const phase of [[0, 0, 0], [0.25, -0.25, 0.1]]) {
    const draft = resolveFeatureProjectionDraft({ ...FEATURE_PROJECTION_DEFAULTS, phase });
    assert.equal(draft.valid, true);
    assert.equal(draft.warnings.some((entry) => entry.code === 'phase-outside-frozen-sweep'), false);
  }
});

test('numeric defaults lie on the native phase input lattice', () => {
  const minimum = -0.49;
  const step = 0.01;
  for (const value of FEATURE_PROJECTION_DEFAULTS.phase) {
    const steps = (value - minimum) / step;
    assert.ok(Math.abs(steps - Math.round(steps)) < 1e-10, `phase default ${value} is not aligned to ${minimum} + n·${step}`);
  }
});
