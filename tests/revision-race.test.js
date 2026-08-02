import test from 'node:test';
import assert from 'node:assert/strict';
import { runRevisionRaceSweep } from '../src/core/experiments/revisionRaceSuite.js';

const report = runRevisionRaceSweep();

test('all revision-race scenarios pass', () => {
  assert.equal(report.summary.scenarioCount, 7);
  assert.equal(report.summary.passingScenarioCount, 7);
});

test('affected set is derived from changed narrow-band storage', () => {
  const result = report.scenarios.derivedAffectedSet;
  assert.equal(result.status, 'pass');
  assert.equal(result.changedChunkCount, 1);
  assert.deepEqual(result.changedChunkKeys, [result.expectedTargetKey]);
  assert.equal(result.changedStoredVertexCount, 202);
});

test('affected late result is rejected and replacement is accepted', () => {
  const result = report.scenarios.affectedLate;
  assert.equal(result.oldTargetStatus, 'rejected');
  assert.ok(result.oldTargetReasons.includes('superseded'));
  assert.equal(result.neighborStatus, 'accepted');
  assert.equal(result.replacementStatus, 'accepted');
});

test('late old completion cannot overwrite the accepted current snapshot', () => {
  const result = report.scenarios.overwriteProtection;
  assert.equal(result.lateStatus, 'rejected');
  assert.equal(result.acceptedSnapshotHash, result.expectedSnapshotHash);
});

test('unrelated commit preserves local work and local requirements', () => {
  const result = report.scenarios.unrelatedCommit;
  assert.equal(result.acceptedLocalCount, 7);
  assert.deepEqual(result.localRevisionSet, [0]);
  assert.equal(result.farRevision, 1);
});

test('mixed local revisions publish when shared narrow-band faces agree', () => {
  const result = report.scenarios.mixedPublication;
  assert.equal(result.status, 'pass');
  assert.equal(result.faceMismatchCount, 0);
  assert.equal(result.stateMismatchCount, 0);
  assert.equal(result.uniformGlobalMismatchCount, 6);
});

test('content-signed snapshots expose interior conflicts hidden by face-only identity', () => {
  const result = report.scenarios.interiorContentConflict;
  assert.equal(result.status, 'pass');
  assert.equal(result.legacyBoundaryOnlyHashesEqual, true);
  assert.equal(result.contentSignedHashesDiffer, true);
  assert.equal(result.conflictStatus, 'rejected');
  assert.ok(result.conflictReasons.includes('accepted-snapshot-conflict'));
  assert.notEqual(result.acceptedSnapshotHash, result.rejectedSnapshotHash);
});

test('commit/completion arrival order converges to one accepted identity', () => {
  assert.equal(report.scenarios.arrivalOrder.identitiesEqual, true);
});
