import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runPartialPublicationOrderEquivalence,
  runMissingDependencyPublication,
  runStaleDependencyPublication,
  runUnrelatedStalePublication,
  runCorruptedDependencyPublication,
  runAdjacentTargetPublication,
} from '../src/core/experiments/partialPublicationSuite.js';
import { runChn007 } from '../src/core/experiments/chn007.js';
import { runChn008 } from '../src/core/experiments/chn008.js';
import { runChn009 } from '../src/core/experiments/chn009.js';
import { runChn010 } from '../src/core/experiments/chn010.js';
import { runChn011 } from '../src/core/experiments/chn011.js';
import { runChn012 } from '../src/core/experiments/chn012.js';
import { runPartialPublicationSweep } from '../src/core/experiments/partialPublicationSweep.js';

test('target-scoped publication is independent of snapshot arrival order', () => {
  const report = runPartialPublicationOrderEquivalence();
  assert.equal(report.status, 'pass');
  assert.equal(report.orderCount, 3);
  assert.equal(report.publicationHashes.length, 1);
  assert.match(report.publicationHashes[0], /^[0-9a-f]{8}$/);
  assert.deepEqual(report.acceptedTargetCounts, [1]);
  assert.deepEqual(report.dependencyCounts, [7]);
  assert.deepEqual(report.extraneousCounts, [57]);
});

test('missing face-neighbor dependency blocks target publication', () => {
  const report = runMissingDependencyPublication();
  assert.equal(report.status, 'fail');
  assert.equal(report.acceptedTargetCount, 0);
  assert.deepEqual(report.missingDependencies, ['16,8,8']);
});

test('stale dependency blocks target publication', () => {
  const report = runStaleDependencyPublication();
  assert.equal(report.status, 'fail');
  assert.equal(report.acceptedTargetCount, 0);
  assert.deepEqual(report.staleDependencies, ['16,8,8']);
  assert.deepEqual(report.operationMismatches, ['16,8,8']);
});

test('corrupted dependency face blocks target publication', () => {
  const report = runCorruptedDependencyPublication();
  assert.equal(report.status, 'fail');
  assert.equal(report.acceptedTargetCount, 0);
  assert.equal(report.faceMismatches.length, 1);
});

test('stale snapshot outside dependency closure does not block target', () => {
  const report = runUnrelatedStalePublication();
  assert.equal(report.status, 'pass');
  assert.equal(report.acceptedTargetCount, 1);
  assert.equal(report.staleDependencies.length, 0);
  assert.equal(report.extraneousSnapshotCount, 57);
  assert.equal(report.publicationHash, runPartialPublicationOrderEquivalence().publicationHashes[0]);
});

test('adjacent targets share and deduplicate dependency closure', () => {
  const report = runAdjacentTargetPublication();
  assert.equal(report.status, 'pass');
  assert.equal(report.targetCount, 2);
  assert.equal(report.dependencyCount, 12);
  assert.equal(report.acceptedTargetCount, 2);
  assert.equal(report.extraneousSnapshotCount, 52);
  assert.equal(report.publicationHash, runAdjacentTargetPublication().publicationHash);
});

test('partial publication scenarios are deterministic', () => {
  assert.deepEqual(runPartialPublicationOrderEquivalence(), runPartialPublicationOrderEquivalence());
  assert.deepEqual(runMissingDependencyPublication(), runMissingDependencyPublication());
  assert.deepEqual(runStaleDependencyPublication(), runStaleDependencyPublication());
  assert.deepEqual(runUnrelatedStalePublication(), runUnrelatedStalePublication());
  assert.deepEqual(runAdjacentTargetPublication(), runAdjacentTargetPublication());
});

test('formal CHN-007 through CHN-012 experiments pass their expected contracts', () => {
  for (const run of [runChn007, runChn008, runChn009, runChn010, runChn011, runChn012]) assert.equal(run().status, 'pass');
});

test('formal partial publication sweep is deterministic and bounded', () => {
  const first = runPartialPublicationSweep();
  const second = runPartialPublicationSweep();
  assert.deepEqual(first, second);
  assert.equal(first.summary.integrityStatus, 'pass');
  assert.equal(first.summary.singleTargetDependencyCount, 7);
  assert.equal(first.summary.adjacentTargetDependencyCount, 12);
  assert.equal(first.summary.unrelatedFailureIsolated, true);
  assert.ok(first.decision.limitations.includes('no coarse-fine neighbors'));
});
