import test from 'node:test';
import assert from 'node:assert/strict';
import { runSurfaceSweep, sharpPaddingForResolution, surfacePaddingForResolution } from '../src/core/experiments/surfaceSweep.js';

test('surface sweep padding policies remain deterministic', () => {
  assert.equal(surfacePaddingForResolution(16), 2);
  assert.equal(surfacePaddingForResolution(48), 6);
  assert.equal(sharpPaddingForResolution(16), 3);
  assert.equal(sharpPaddingForResolution(48), 6);
});

test('surface sweep accepts smooth reconstruction while retaining sharp-feature warning', () => {
  const result = runSurfaceSweep({ smoothResolutions: [16, 24, 32], sharpResolutions: [16, 24, 32] });
  assert.equal(result.decision.integrityStatus, 'pass');
  assert.equal(result.decision.smoothCandidateAssessment, 'pass');
  assert.equal(result.decision.sharpCandidateAssessment, 'warning');
  assert.equal(result.summary.totalBoundaryEdges, 0);
  assert.equal(result.summary.totalNonManifoldEdges, 0);
  assert.ok(result.summary.minimumSmoothSurfaceAreaError < result.summary.maximumSmoothSurfaceAreaError);
  assert.ok(result.summary.sharpFeatureImprovementFactor > 1);
});

test('default surface sweep is deterministic', () => {
  assert.deepEqual(runSurfaceSweep(), runSurfaceSweep());
});
