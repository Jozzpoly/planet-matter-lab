// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { runStaleChunkPublication } from './publicationSuite.js';

export const DEFAULT_CHN005_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CHN-005',
  experimentVersion: 1,
  title: 'Stale semantic chunk rejection',
  candidateId: 'snapshot-publication-coordinator',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'failure-amplifying',
  parameters: Object.freeze({ expectedStaleChunks: 1, expectedOperationMismatches: 1 }),
  tolerances: Object.freeze({ acceptedChunkCount: 0, minimumFaceMismatches: 1 }),
});

export const cloneChn005Manifest = (manifest = DEFAULT_CHN005_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters },
  tolerances: { ...manifest.tolerances },
});

export const runChn005 = (manifest = DEFAULT_CHN005_MANIFEST) => {
  const started = performance.now();
  const raw = runStaleChunkPublication();
  const violations = [];

  if (raw.status !== 'fail') violations.push('Stale semantic state was published.');
  if (raw.staleChunks.length !== manifest.parameters.expectedStaleChunks) violations.push('Stale revision was not identified exactly once.');
  if (raw.operationMismatches.length !== manifest.parameters.expectedOperationMismatches) violations.push('Operation-set mismatch was not identified exactly once.');
  if (raw.faceMismatches.length < manifest.tolerances.minimumFaceMismatches) violations.push('Stale state produced no detectable shared-face disagreement.');
  if (raw.acceptedChunkCount !== manifest.tolerances.acceptedChunkCount) violations.push('Rejected snapshot set still published chunks.');

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `chn-005-${manifestHash}`,
    manifest: cloneChn005Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: 'warning',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: ['F-001', 'F-009'],
    metrics: {
      staleChunkCount: raw.staleChunks.length,
      operationMismatchCount: raw.operationMismatches.length,
      faceMismatchCount: raw.faceMismatches.length,
      acceptedChunkCount: raw.acceptedChunkCount,
    },
    steps: [],
    evidence: raw,
  };
};
