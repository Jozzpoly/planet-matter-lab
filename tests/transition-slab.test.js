import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTransitionCell, buildTransitionCell } from '../src/core/transition/TransitionCell.js';
import { buildTransitionScenario, runTransitionSlabSweep, TRANSITION_SCENES } from '../src/core/experiments/transitionSlab.js';
import { DEFAULT_LOD001_MANIFEST, cloneLod001Manifest, runLod001, validateLod001Manifest } from '../src/core/experiments/lod001.js';

test('one transition cell is a closed exact positive tetrahedral partition', () => {
  const analysis = analyzeTransitionCell(buildTransitionCell({ x0: 0, y0: 0, z0: 0, fineCellSize: 0.875 }));
  assert.equal(analysis.boundaryTriangleCount, 22);
  assert.equal(analysis.tetrahedronCount, 22);
  assert.equal(analysis.boundaryEdgeCount, 0);
  assert.equal(analysis.nonManifoldEdgeCount, 0);
  assert.ok(analysis.minimumTetrahedronVolume > 0);
  assert.ok(analysis.absoluteVolumeError < 1e-12);
  assert.ok(analysis.absoluteSurfaceAreaError < 1e-12);
});

test('transition slab preserves expected topology for all first battery scenes', () => {
  for (const scene of TRANSITION_SCENES) {
    const h = 28 / 32;
    const result = buildTransitionScenario({ scene, fineResolution: 32, phase: [0.25, -0.25, 0.1], ...(scene === 'shell' ? { shellThickness: 4 * h } : {}) });
    assert.equal(result.topologyPass, true, `${scene}: ${JSON.stringify(result.topology)}`);
    assert.equal(result.exactFineExit, true);
    assert.equal(result.exactCoarseExit, true);
    assert.equal(result.duplicateTriangleCount, 0);
  }
});

test('transition cell processing order does not change canonical surface identity', () => {
  const forward = buildTransitionScenario({ scene: 'tunnel', fineResolution: 32, phase: [0.25, -0.25, 0.1] });
  const reverse = buildTransitionScenario({ scene: 'tunnel', fineResolution: 32, phase: [0.25, -0.25, 0.1], reverseTransitionOrder: true });
  assert.equal(forward.canonicalHash, reverse.canonicalHash);
});

test('naive split remains an explicit failing comparison', () => {
  const naive = buildTransitionScenario({ scene: 'sphere', mode: 'naive-split', fineResolution: 32 });
  assert.equal(naive.topologyPass, false);
  assert.ok(naive.topology.boundaryEdgeCount > 0);
  assert.equal(naive.topology.connectedComponentCount, 2);
});

test('transition slab sweep passes the bounded 32-scenario gate', () => {
  const sweep = runTransitionSlabSweep();
  assert.equal(sweep.summary.scenarioCount, 32);
  assert.equal(sweep.summary.topologyPassCount, 32);
  assert.equal(sweep.summary.exactFineExitCount, 32);
  assert.equal(sweep.summary.exactCoarseExitCount, 32);
  assert.equal(sweep.summary.duplicateFreeCount, 32);
  assert.equal(sweep.summary.deterministicOrderCount, 32);
  assert.equal(sweep.decision.integrityStatus, 'pass');
  assert.equal(sweep.decision.candidateAssessment, 'pass');
});

test('LOD-001 exposes the same transition core as an interactive report', () => {
  const report = runLod001();
  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'warning');
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
  assert.equal(report.metrics.exactFineExit, 1);
  assert.equal(report.metrics.exactCoarseExit, 1);
  assert.ok(report.evidence.transitionTrianglePositions.length > 0);
  assert.ok(report.evidence.transitionCellSegments.length > 0);
});

test('LOD-001 keeps naive failure visible without corrupting experiment integrity', () => {
  const manifest = cloneLod001Manifest();
  manifest.parameters.mode = 'naive-split';
  const report = runLod001(manifest);
  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'fail');
  assert.ok(report.metrics.boundaryEdgeCount > 0);
});

test('LOD-001 validates interactive parameter bounds', () => {
  const manifest = cloneLod001Manifest(DEFAULT_LOD001_MANIFEST);
  manifest.parameters.phase = [0.7, 0, 0];
  assert.ok(validateLod001Manifest(manifest).length > 0);
});
