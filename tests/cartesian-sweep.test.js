import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cubePaddingForResolution,
  runCartesianSweep,
  spherePaddingForResolution,
} from '../src/core/experiments/cartesianSweep.js';

test('Cartesian sweep padding policies keep approximately stable world margins', () => {
  assert.equal(spherePaddingForResolution(16), 2);
  assert.equal(spherePaddingForResolution(80), 6);
  assert.equal(cubePaddingForResolution(20), 3);
  assert.equal(cubePaddingForResolution(80), 7);
});

test('Cartesian convergence sweep rejects exposed cube faces without rejecting the hidden substrate', () => {
  const result = runCartesianSweep({ sphereResolutions: [24, 48, 80], cubeResolutions: [24, 48, 80] });
  assert.equal(result.decision.integrityStatus, 'pass');
  assert.equal(result.decision.candidateAssessment, 'fail');
  assert.match(result.candidateScope.retained, /hidden substrate/);
  assert.match(result.candidateScope.rejected, /exposed-face/);
  assert.ok(result.summary.minimumSphereSurfaceAreaError > 0.4);
  assert.ok(result.summary.minimumCubeSurfaceOrientationSpread > 0.3);
  assert.ok(result.summary.minimumCubeSurfaceAreaError > 0.4);
  assert.deepEqual(result.decision.failureAtlasIds, ['F-002', 'F-024']);
});

test('default Cartesian sweep is deterministic', () => {
  const a = runCartesianSweep();
  const b = runCartesianSweep();
  assert.deepEqual(a, b);
});
