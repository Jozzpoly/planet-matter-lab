import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runPublicationOrderEquivalence,
  runStaleChunkPublication,
  runCorruptedBoundaryPublication,
} from '../src/core/experiments/publicationSuite.js';
import { runChn004 } from '../src/core/experiments/chn004.js';
import { runChn005 } from '../src/core/experiments/chn005.js';
import { runChn006 } from '../src/core/experiments/chn006.js';
import { runPublicationContractSweep } from '../src/core/experiments/publicationSweep.js';

test('snapshot arrival order does not change publication identity', () => {
  const report = runPublicationOrderEquivalence();
  assert.equal(report.status, 'pass');
  assert.equal(report.orderCount, 3);
  assert.equal(report.publicationHashes.length, 1);
  assert.match(report.publicationHashes[0], /^[0-9a-f]{8}$/);
  assert.deepEqual(report.acceptedCounts, [64]);
});

test('stale semantic chunk is rejected before publication', () => {
  const report = runStaleChunkPublication();
  assert.equal(report.status, 'fail');
  assert.equal(report.acceptedChunkCount, 0);
  assert.equal(report.staleChunks.length, 1);
  assert.equal(report.operationMismatches.length, 1);
  assert.equal(report.faceMismatches.length, 3);
});

test('one corrupted shared-face value is rejected without semantic false positive', () => {
  const report = runCorruptedBoundaryPublication();
  assert.equal(report.status, 'fail');
  assert.equal(report.acceptedChunkCount, 0);
  assert.equal(report.staleChunks.length, 0);
  assert.equal(report.operationMismatches.length, 0);
  assert.equal(report.faceMismatches.length, 1);
});

test('raw publication sweep is deterministic', () => {
  assert.deepEqual(runPublicationOrderEquivalence(), runPublicationOrderEquivalence());
  assert.deepEqual(runStaleChunkPublication(), runStaleChunkPublication());
  assert.deepEqual(runCorruptedBoundaryPublication(), runCorruptedBoundaryPublication());
});

test('formal CHN-004 publication-order experiment passes', () => {
  const report = runChn004();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.publicationHashCount, 1);
  assert.equal(report.metrics.acceptedChunkCount, 64);
});

test('formal CHN-005 treats correct stale-state rejection as experiment success', () => {
  const report = runChn005();
  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'warning');
  assert.equal(report.metrics.staleChunkCount, 1);
  assert.equal(report.metrics.acceptedChunkCount, 0);
});

test('formal CHN-006 treats boundary-corruption rejection as experiment success', () => {
  const report = runChn006();
  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'warning');
  assert.equal(report.metrics.faceMismatchCount, 1);
  assert.equal(report.metrics.acceptedChunkCount, 0);
});

test('publication contract sweep is deterministic and bounded', () => {
  const first = runPublicationContractSweep();
  const second = runPublicationContractSweep();
  assert.deepEqual(first, second);
  assert.equal(first.summary.integrityStatus, 'pass');
  assert.equal(first.summary.orderIndependent, true);
  assert.equal(first.summary.rejectedStaleState, true);
  assert.equal(first.summary.rejectedBoundaryCorruption, true);
  assert.ok(first.decision.limitations.includes('no coarse-fine neighbors'));
});
