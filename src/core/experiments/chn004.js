// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { runPublicationOrderEquivalence } from './publicationSuite.js';

export const DEFAULT_CHN004_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CHN-004',
  experimentVersion: 1,
  title: 'Chunk publication order independence',
  candidateId: 'snapshot-publication-coordinator',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'scheduling-control',
  parameters: Object.freeze({ expectedChunkCount: 64, orderCount: 3 }),
  tolerances: Object.freeze({ publicationHashCount: 1, acceptedChunkCount: 64 }),
});

export const cloneChn004Manifest = (manifest = DEFAULT_CHN004_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters },
  tolerances: { ...manifest.tolerances },
});

export const runChn004 = (manifest = DEFAULT_CHN004_MANIFEST) => {
  const started = performance.now();
  const raw = runPublicationOrderEquivalence();
  const publicationHashCount = raw.publicationHashes.length;
  const acceptedChunkCount = raw.acceptedCounts.length === 1 ? raw.acceptedCounts[0] : -1;
  const violations = [];

  if (raw.status !== 'pass') violations.push('At least one snapshot arrival order failed publication.');
  if (raw.orderCount !== manifest.parameters.orderCount) violations.push('Unexpected publication-order count.');
  if (publicationHashCount !== manifest.tolerances.publicationHashCount) violations.push('Arrival order changed publication identity.');
  if (acceptedChunkCount !== manifest.tolerances.acceptedChunkCount) violations.push('Arrival order changed accepted chunk count.');

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `chn-004-${manifestHash}`,
    manifest: cloneChn004Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: violations.length ? ['F-020'] : [],
    metrics: {
      orderCount: raw.orderCount,
      publicationHashCount,
      publicationHash: raw.publicationHashes[0] ?? null,
      acceptedChunkCount,
    },
    steps: [],
    evidence: raw,
  };
};
