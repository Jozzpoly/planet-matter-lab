// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { runCorruptedBoundaryPublication } from './publicationSuite.js';

export const DEFAULT_CHN006_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CHN-006',
  experimentVersion: 1,
  title: 'Corrupted shared-face rejection',
  candidateId: 'snapshot-publication-coordinator',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'failure-amplifying',
  parameters: Object.freeze({ expectedFaceMismatches: 1 }),
  tolerances: Object.freeze({ acceptedChunkCount: 0, staleChunkCount: 0, operationMismatchCount: 0 }),
});

export const cloneChn006Manifest = (manifest = DEFAULT_CHN006_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters },
  tolerances: { ...manifest.tolerances },
});

export const runChn006 = (manifest = DEFAULT_CHN006_MANIFEST) => {
  const started = performance.now();
  const raw = runCorruptedBoundaryPublication();
  const violations = [];

  if (raw.status !== 'fail') violations.push('Corrupted boundary samples were published.');
  if (raw.faceMismatches.length !== manifest.parameters.expectedFaceMismatches) violations.push('Boundary corruption did not produce the expected mismatch count.');
  if (raw.staleChunks.length !== manifest.tolerances.staleChunkCount) violations.push('Boundary corruption was incorrectly classified as stale revision.');
  if (raw.operationMismatches.length !== manifest.tolerances.operationMismatchCount) violations.push('Boundary corruption was incorrectly classified as operation mismatch.');
  if (raw.acceptedChunkCount !== manifest.tolerances.acceptedChunkCount) violations.push('Rejected snapshot set still published chunks.');

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `chn-006-${manifestHash}`,
    manifest: cloneChn006Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: 'warning',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: ['F-001'],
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
