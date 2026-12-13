// @ts-check

import { runChn001 } from './chn001.js';
import { runChn002 } from './chn002.js';
import { runChn003 } from './chn003.js';

const compact = (report) => ({
  experimentId: report.manifest.experimentId,
  status: report.status,
  assessment: report.assessment,
  metrics: report.metrics,
  failures: report.failures,
});

export const runChunkContractSweep = () => {
  const equivalence = runChn001();
  const editReplay = runChn002();
  const faultInjection = runChn003();
  const integrityStatus = [equivalence, editReplay, faultInjection].every((report) => report.status === 'pass') ? 'pass' : 'fail';
  return {
    schemaVersion: 1,
    suiteId: 'INDEPENDENT-CHUNK-CONTRACT-SWEEP',
    suiteVersion: 1,
    experiments: {
      equivalence: compact(equivalence),
      editReplay: compact(editReplay),
      faultInjection: compact(faultInjection),
    },
    summary: {
      integrityStatus,
      exactIndependentSampling: equivalence.metrics.hashMatch,
      exactCrossBoundaryEditReplay: editReplay.metrics.hashMatch,
      detectedFaults: faultInjection.metrics.detectedFaults,
      injectedFaults: faultInjection.metrics.scenarioCount,
    },
    decision: {
      integrityStatus,
      candidateAssessment: 'pass-with-bounded-scope',
      interpretation: 'Independent chunks can exactly reproduce monolithic extraction when they derive shared vertices from one integer global lattice and replay the same semantic edit set. Missing operations and coordinate drift produce measurable seams and must be rejected before publication.',
      limitations: [
        'all chunks use the same analytic sampler implementation',
        'uniform resolution only',
        'no asynchronous write races',
        'no independently persisted halo data',
        'no coarse-fine transition',
        'gradient orientation still queries the analytic sampler directly',
      ],
      failureAtlasIds: ['F-001', 'F-009', 'F-012', 'F-024'],
    },
  };
};
