import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTransitionStressScenario,
  runTransitionStressSweep,
} from '../src/core/experiments/transitionStress.js';

test('stress slab keeps exact exits while the split moves through a smooth sphere', () => {
  for (const splitOffsetCells of [-3, -1, 0, 2, 4]) {
    const result = buildTransitionStressScenario({ scene: 'sphere', fineResolution: 32, splitOffsetCells });
    assert.equal(result.topologyPass, true);
    assert.equal(result.exactFineExit, true);
    assert.equal(result.exactCoarseExit, true);
    assert.equal(result.duplicateTriangleCount, 0);
  }
});

test('naive split remains visibly open in the stress instrument', () => {
  const result = buildTransitionStressScenario({ scene: 'plane-cut', mode: 'naive-split', fineResolution: 32 });
  assert.ok(result.topology.boundaryEdgeCount > 0);
  assert.ok(result.positions.topologyIssues.length > 0);
});

test('exact planar and wedge scenes expose scalar-only feature loss', () => {
  for (const scene of ['plane-cut', 'rotated-wedge']) {
    const result = buildTransitionStressScenario({ scene, fineResolution: 32, splitOffsetCells: 1 });
    assert.ok(Number.isFinite(result.sharpFeature.failingAreaFraction));
    assert.ok(result.sharpFeature.failingArea > 0);
    assert.ok(result.positions.sharpIssues.length > 0);
  }
});

test('transition-cell processing order remains canonical in a sharp scene', () => {
  const options = { scene: 'rotated-wedge', fineResolution: 32, phase: [0.25, -0.25, 0.1], splitOffsetCells: 2 };
  const forward = buildTransitionStressScenario(options);
  const reverse = buildTransitionStressScenario({ ...options, reverseTransitionOrder: true });
  assert.equal(forward.canonicalHash, reverse.canonicalHash);
});

test('the isolated three-edge failure is shared with the full-fine control', () => {
  const options = { scene: 'plane-cut', fineResolution: 40, phase: [0, 0, 0], splitOffsetCells: 2 };
  const slab = buildTransitionStressScenario({ ...options, mode: 'transition-slab' });
  const fullFine = buildTransitionStressScenario({ ...options, mode: 'full-fine' });
  assert.equal(slab.topology.boundaryEdgeCount, 3);
  assert.equal(fullFine.topology.boundaryEdgeCount, 3);
  assert.equal(slab.topology.connectedComponentCount, fullFine.topology.connectedComponentCount);
  assert.equal(slab.topology.eulerCharacteristic, fullFine.topology.eulerCharacteristic);
  assert.equal(slab.exactFineExit, true);
  assert.equal(slab.exactCoarseExit, true);
});

test('stress sweep separates exit integrity from feature fidelity', () => {
  const sweep = runTransitionStressSweep();
  assert.equal(sweep.summary.scenarioCount, 36);
  assert.equal(sweep.summary.topologyPassCount, 35);
  assert.equal(sweep.summary.exactExitCount, sweep.summary.scenarioCount);
  assert.equal(sweep.summary.duplicateFreeCount, sweep.summary.scenarioCount);
  assert.equal(sweep.summary.sharpFailureVisibleCount, sweep.summary.scenarioCount);
  assert.ok(sweep.summary.maximumSharpAngleRadians > Math.PI / 2);
});
