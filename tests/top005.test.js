import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TOP005_MANIFEST,
  cloneTop005Manifest,
  runTop005,
  validateTop005Manifest,
} from '../src/core/experiments/top005.js';

test('TOP-005 keeps global tunnel topology separate from local section fidelity', () => {
  const report = runTop005();

  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'fail');
  assert.equal(report.reportId, 'top-005-15cce0e3');
  assert.equal(report.metrics.phaseCount, 3);
  assert.equal(report.metrics.sectionCount, 18);
  assert.equal(report.metrics.sectionMismatchCount, 13);
  assert.equal(report.metrics.sectionMismatchFraction, 13 / 18);
  assert.equal(report.metrics.globalTopologyMismatchCount, 0);
  assert.equal(report.metrics.maximumExtraLoopCount, 4);
  assert.equal(report.metrics.maximumMissingLoopCount, 2);
  assert.equal(report.metrics.maximumOpenComponentCount, 0);
  assert.equal(report.metrics.maximumBranchPointCount, 0);
  assert.equal(report.metrics.connectedComponentCount, 1);
  assert.equal(report.metrics.eulerCharacteristic, 0);
  assert.equal(report.metrics.genus, 1);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
  assert.deepEqual(report.failures, ['F-026']);
  assert.equal(report.evidence.sectionSweep.length, 18);
  assert.equal(report.evidence.phaseRuns.every((phase) => phase.genus === 1), true);

  assert.deepEqual(report.evidence.bandSummaries, [
    {
      annularThicknessCells: 1.5,
      sectionCount: 6,
      mismatchCount: 1,
      extraLoopCount: 1,
      missingLoopCount: 0,
      maximumCandidateLoopCount: 3,
    },
    {
      annularThicknessCells: 0.5,
      sectionCount: 6,
      mismatchCount: 6,
      extraLoopCount: 8,
      missingLoopCount: 4,
      maximumCandidateLoopCount: 6,
    },
    {
      annularThicknessCells: 0.1,
      sectionCount: 6,
      mismatchCount: 6,
      extraLoopCount: 0,
      missingLoopCount: 11,
      maximumCandidateLoopCount: 1,
    },
  ]);

  assert.equal(report.evidence.section.truthContours.length, 2);
  assert.equal(report.evidence.section.candidateTopology.closedLoopCount, 6);
  assert.equal(report.evidence.metadata.selectedPhaseIndex, 1);
  assert.equal(report.evidence.metadata.selectedAnnularThicknessCells, 0.5);
});

test('TOP-005 rejects impossible bands and duplicated phase definitions', () => {
  const tooWide = cloneTop005Manifest();
  tooWide.parameters.annularThicknessCells = [30, 31];
  assert.match(validateTop005Manifest(tooWide).join(' '), /does not fit inside the spherical host/);

  const repeatedPhase = cloneTop005Manifest();
  repeatedPhase.parameters.phaseOffsets.push([...repeatedPhase.parameters.phaseOffsets[0]]);
  assert.match(validateTop005Manifest(repeatedPhase).join(' '), /Phase offsets must be unique/);

  const invalidTolerance = cloneTop005Manifest();
  invalidTolerance.tolerances.globalTopologyMismatchCount = -1;
  assert.match(validateTop005Manifest(invalidTolerance).join(' '), /Global topology mismatch tolerance/);
});

test('TOP-005 manifest clone owns all nested sweep arrays', () => {
  const clone = cloneTop005Manifest(DEFAULT_TOP005_MANIFEST);
  clone.parameters.annularThicknessCells[0] = 9;
  clone.parameters.phaseOffsets[0][0] = 0.49;

  assert.equal(DEFAULT_TOP005_MANIFEST.parameters.annularThicknessCells[0], 1.5);
  assert.equal(DEFAULT_TOP005_MANIFEST.parameters.phaseOffsets[0][0], 0);
});
