// @ts-check

import { runChn004 } from './chn004.js';
import { runChn005 } from './chn005.js';
import { runChn006 } from './chn006.js';

const compact = (report) => ({
  experimentId: report.manifest.experimentId,
  status: report.status,
  assessment: report.assessment,
  metrics: report.metrics,
  failures: report.failures,
});

export const runPublicationContractSweep = () => {
  const order = runChn004();
  const stale = runChn005();
  const corrupt = runChn006();
  const reports = [order, stale, corrupt];
  const integrityStatus = reports.every((report) => report.status === 'pass') ? 'pass' : 'fail';

  return {
    schemaVersion: 1,
    suiteId: 'CHUNK-PUBLICATION-CONTRACT-SWEEP',
    suiteVersion: 1,
    experiments: {
      order: compact(order),
      stale: compact(stale),
      corrupt: compact(corrupt),
    },
    summary: {
      integrityStatus,
      orderIndependent: order.metrics.publicationHashCount === 1 && order.metrics.acceptedChunkCount === 64,
      rejectedStaleState: stale.metrics.acceptedChunkCount === 0 && stale.metrics.staleChunkCount === 1,
      rejectedBoundaryCorruption: corrupt.metrics.acceptedChunkCount === 0 && corrupt.metrics.faceMismatchCount === 1,
    },
    decision: {
      integrityStatus,
      candidateAssessment: 'pass-with-bounded-scope',
      interpretation: 'Chunk snapshots may be published deterministically only after revision, operation-set, duplicate-conflict, completeness, and shared-face signatures agree. Invalid neighborhoods are rejected before their geometry becomes authoritative or visible.',
      limitations: [
        'all-or-nothing publication',
        'no partial neighborhood activation',
        'no worker messages',
        'no coarse-fine neighbors',
        'no persisted disk format',
        'face signatures validate scalar equality but not all higher-order reconstruction data',
      ],
      failureAtlasIds: ['F-001', 'F-009', 'F-020'],
    },
  };
};
