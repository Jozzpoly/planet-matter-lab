import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TRANSITION_STRESS_DEFAULTS,
  TRANSITION_STRESS_PARAMETER_SCHEMA,
  deriveSplitOffsetBounds,
  resolveTransitionStressDraft,
} from '../src/core/experiments/transitionStressConfig.js';

test('default grounded transition configuration is valid and stable', () => {
  const a = resolveTransitionStressDraft(TRANSITION_STRESS_DEFAULTS);
  const b = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, phase: [...TRANSITION_STRESS_DEFAULTS.phase] });
  assert.equal(a.valid, true);
  assert.equal(a.hash, b.hash);
  assert.deepEqual(a.appliedConfig, b.appliedConfig);
  assert.equal(a.role.role, 'candidate');
});

test('numeric defaults align with their native min/step lattice', () => {
  for (const [key, definition] of Object.entries(TRANSITION_STRESS_PARAMETER_SCHEMA)) {
    if (!Number.isFinite(definition.default) || !Number.isFinite(definition.step) || !Number.isFinite(definition.min)) continue;
    const stepsFromMinimum = (definition.default - definition.min) / definition.step;
    assert.ok(Math.abs(stepsFromMinimum - Math.round(stepsFromMinimum)) < 1e-9, `${key} default ${definition.default} is not aligned to min ${definition.min} and step ${definition.step}`);
  }
});

test('LOD split bounds derive from resolution rather than a fixed slider range', () => {
  assert.deepEqual(deriveSplitOffsetBounds(24), { min: -5, max: 4, centre: 6, coarseResolution: 12 });
  assert.deepEqual(deriveSplitOffsetBounds(32), { min: -7, max: 6, centre: 8, coarseResolution: 16 });
  assert.deepEqual(deriveSplitOffsetBounds(40), { min: -9, max: 8, centre: 10, coarseResolution: 20 });
  assert.deepEqual(deriveSplitOffsetBounds(48), { min: -11, max: 10, centre: 12, coarseResolution: 24 });
});

test('full-fine applied identity excludes irrelevant LOD values', () => {
  const a = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, mode: 'full-fine', splitOffsetCells: -7 });
  const b = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, mode: 'full-fine', splitOffsetCells: 6 });
  assert.equal(a.valid, true);
  assert.equal(b.valid, true);
  assert.equal(a.hash, b.hash);
  assert.equal(a.applicability.splitOffsetCells, false);
  assert.equal(a.applicability.exitEvidence, false);
  assert.equal('splitOffsetCells' in a.appliedConfig, false);
});

test('scene-irrelevant feature values do not alter smooth-sphere applied identity', () => {
  const a = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, scene: 'sphere', featureYawDegrees: -180, cutOffset: -9 });
  const b = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, scene: 'sphere', featureYawDegrees: 180, cutOffset: 9 });
  assert.equal(a.valid, true);
  assert.equal(b.valid, true);
  assert.equal(a.hash, b.hash);
  assert.equal('cutOffset' in a.appliedConfig, false);
});

test('invalid phase, radius, split, and non-intersecting cut are hard errors', () => {
  const invalidPhase = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, phase: [5, 0, 0] });
  const invalidRadius = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, radius: 55 });
  const invalidSplit = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, fineResolution: 24, splitOffsetCells: 5 });
  const invalidCut = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, radius: 10, cutOffset: 10 });
  assert.equal(invalidPhase.valid, false);
  assert.equal(invalidRadius.valid, false);
  assert.equal(invalidSplit.valid, false);
  assert.equal(invalidCut.valid, false);
  assert.ok(invalidPhase.errors.some((entry) => entry.code === 'phase-out-of-domain'));
  assert.ok(invalidRadius.errors.some((entry) => entry.code === 'radius-out-of-domain'));
  assert.ok(invalidSplit.errors.some((entry) => entry.code === 'split-out-of-domain'));
  assert.ok(invalidCut.errors.some((entry) => entry.code === 'cut-misses-domain'));
});

test('destructive but meaningful cases remain valid with research warnings', () => {
  const thinShell = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, scene: 'shell', shellThickness: 0.5 });
  const customPhase = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, phase: [0.1, 0.2, 0.3] });
  const highResolution = resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, fineResolution: 48 });
  assert.equal(thinShell.valid, true);
  assert.ok(thinShell.warnings.some((entry) => entry.code === 'shell-below-certified-width'));
  assert.equal(customPhase.valid, true);
  assert.ok(customPhase.warnings.some((entry) => entry.code === 'phase-outside-frozen-sweep'));
  assert.equal(highResolution.valid, true);
  assert.ok(highResolution.warnings.some((entry) => entry.code === 'resolution-outside-frozen-stress-sweep'));
});

test('mode roles remain explicit and independent from scientific outcome', () => {
  assert.equal(resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, mode: 'full-fine' }).role.role, 'reference-control');
  assert.equal(resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, mode: 'naive-split' }).role.role, 'negative-control');
  assert.equal(resolveTransitionStressDraft({ ...TRANSITION_STRESS_DEFAULTS, mode: 'transition-slab' }).role.role, 'candidate');
});
