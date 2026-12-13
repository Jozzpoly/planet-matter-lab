import test from 'node:test';
import assert from 'node:assert/strict';
import { runCoarseFineStrategySweep } from '../src/core/experiments/coarseFineStrategySweep.js';

const report = runCoarseFineStrategySweep();

test('strategy comparison covers eight deterministic scenes', () => {
  assert.equal(report.summary.scenarioCount, 8);
  assert.equal(report.zipper.length, 8);
  assert.equal(report.refinement.length, 8);
});

test('planar zipper closes all boundary loops but does not reliably produce one manifold component', () => {
  assert.equal(report.summary.zipperBoundaryClosedCount, 8);
  assert.ok(report.summary.zipperSingleComponentCount < 8);
  assert.ok(report.summary.zipperTopologyPassCount < 8);
  assert.ok(report.summary.zipperNonManifoldScenarioCount > 0);
  assert.ok(report.zipper.some((row) => row.connectedComponentCount !== 1));
});

test('every planar zipper fails the analytic normal contract', () => {
  assert.equal(report.summary.zipperNormalPassCount, 0);
  assert.equal(report.summary.zipperCandidatePassCount, 0);
  assert.ok(report.summary.minimumBridgeMeanNormalErrorRadians > 1);
  for (const row of report.zipper) {
    assert.equal(row.bridgeNormalPass, false);
    assert.equal(row.candidatePass, false);
    assert.ok(row.bridgeMeanNormalErrorRadians > 1);
    assert.ok(row.bridgeMaximumTruthDistanceCells > 0);
  }
});

test('boundary refinement never repairs an active-surface transition', () => {
  assert.equal(report.summary.refinementActiveTransitionPassCount, 0);
  for (const scenario of report.refinement) {
    assert.equal(scenario.allActiveTransitionsOpen, true);
    assert.ok(scenario.minimumActiveBoundaryEdgeCount > 0);
    assert.ok(scenario.lastActiveBoundaryEdgeCount > 0);
    assert.ok(scenario.lastActiveCoarseTriangleCount > 0);
  }
});

test('boundary refinement closes only after removing coarse surface participation', () => {
  assert.equal(report.summary.refinementClosedAfterRemovingCoarseSurfaceCount, 8);
  for (const scenario of report.refinement) {
    assert.equal(scenario.firstClosedCoarseTriangleCount, 0);
    assert.ok(scenario.layersUntilClosed > 0);
    assert.ok(scenario.firstClosedTransitionPlane > 10);
  }
});

test('retreat cost remains macroscopic rather than one local transition layer', () => {
  assert.equal(report.summary.minimumClosedRefinedXFraction, 0.875);
  assert.equal(report.summary.minimumPhysicalRefinementWidth, 10.5);
});
