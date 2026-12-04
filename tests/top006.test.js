import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TOP006_MANIFEST,
  cloneTop006Manifest,
  runTop006,
  validateTop006Manifest,
} from '../src/core/experiments/top006.js';

test('TOP-006 separates analytic, stored-field, and triangle-mesh section outcomes', () => {
  const report = runTop006();

  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'fail');
  assert.equal(report.reportId, 'top-006-3ecd1e85');
  assert.equal(report.metrics.phaseCount, 3);
  assert.equal(report.metrics.sectionCount, 18);
  assert.equal(report.metrics.sampledFieldMismatchCount, 12);
  assert.equal(report.metrics.meshMismatchCount, 13);
  assert.equal(report.metrics.meshVsFieldMismatchCount, 4);
  assert.equal(report.metrics.meshIntroducedMismatchCount, 1);
  assert.equal(report.metrics.meshRemovedMismatchCount, 0);
  assert.equal(report.metrics.globalTopologyMismatchCount, 0);
  assert.equal(report.metrics.maximumFieldOpenComponentCount, 0);
  assert.equal(report.metrics.maximumMeshOpenComponentCount, 0);
  assert.equal(report.metrics.maximumFieldBranchPointCount, 0);
  assert.equal(report.metrics.maximumMeshBranchPointCount, 0);
  assert.equal(report.metrics.connectedComponentCount, 1);
  assert.equal(report.metrics.eulerCharacteristic, 0);
  assert.equal(report.metrics.genus, 1);
  assert.deepEqual(report.failures, ['F-026', 'F-027']);
  assert.equal(report.evidence.phaseRuns.every((phase) => phase.genus === 1 && !phase.mismatch), true);

  assert.deepEqual(report.evidence.bandSummaries, [
    {
      annularThicknessCells: 1.5,
      sectionCount: 6,
      sampledFieldMismatchCount: 0,
      meshMismatchCount: 1,
      meshVsFieldMismatchCount: 1,
      meshIntroducedMismatchCount: 1,
      sampledFieldMissingContourCount: 0,
      sampledFieldExtraContourCount: 0,
      meshMissingContourCount: 0,
      meshExtraContourCount: 1,
    },
    {
      annularThicknessCells: 0.5,
      sectionCount: 6,
      sampledFieldMismatchCount: 6,
      meshMismatchCount: 6,
      meshVsFieldMismatchCount: 2,
      meshIntroducedMismatchCount: 0,
      sampledFieldMissingContourCount: 6,
      sampledFieldExtraContourCount: 3,
      meshMissingContourCount: 4,
      meshExtraContourCount: 8,
    },
    {
      annularThicknessCells: 0.1,
      sectionCount: 6,
      sampledFieldMismatchCount: 6,
      meshMismatchCount: 6,
      meshVsFieldMismatchCount: 1,
      meshIntroducedMismatchCount: 0,
      sampledFieldMissingContourCount: 12,
      sampledFieldExtraContourCount: 0,
      meshMissingContourCount: 11,
      meshExtraContourCount: 0,
    },
  ]);

  assert.equal(report.evidence.section.truthContours.length, 2);
  assert.equal(report.evidence.section.fieldTopology.closedLoopCount, 0);
  assert.equal(report.evidence.section.candidateTopology.closedLoopCount, 6);
  assert.equal(report.evidence.section.fieldSegmentCount, 0);
  assert.equal(report.evidence.section.candidateSegmentCount, 55);
  assert.equal(report.evidence.metadata.selectedPhaseIndex, 1);
  assert.equal(report.evidence.metadata.selectedAnnularThicknessCells, 0.5);
  assert.equal(report.evidence.metadata.selectedSide, -1);
  assert.equal(report.evidence.section.viewOnlyMovable, false);
});

test('TOP-006 rejects impossible wall bands and repeated grid phases', () => {
  const tooWide = cloneTop006Manifest();
  tooWide.parameters.annularThicknessCells = [30, 31];
  assert.match(validateTop006Manifest(tooWide).join(' '), /does not fit inside the spherical host/);

  const repeatedPhase = cloneTop006Manifest();
  repeatedPhase.parameters.phaseOffsets.push([...repeatedPhase.parameters.phaseOffsets[0]]);
  assert.match(validateTop006Manifest(repeatedPhase).join(' '), /Phase offsets must be unique/);

  const invalidTolerance = cloneTop006Manifest();
  invalidTolerance.tolerances.meshMismatchCount = -1;
  assert.match(validateTop006Manifest(invalidTolerance).join(' '), /Mesh mismatch tolerance/);
});

test('TOP-006 manifest clone owns all nested sweep arrays', () => {
  const clone = cloneTop006Manifest(DEFAULT_TOP006_MANIFEST);
  clone.parameters.annularThicknessCells[0] = 9;
  clone.parameters.phaseOffsets[0][0] = 0.49;

  assert.equal(DEFAULT_TOP006_MANIFEST.parameters.annularThicknessCells[0], 1.5);
  assert.equal(DEFAULT_TOP006_MANIFEST.parameters.phaseOffsets[0][0], 0);
});
