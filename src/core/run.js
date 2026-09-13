import { stableHash } from './stable.js';
import { deterministicSamplePoints } from './sampling.js';
import { getTruthScene } from '../truth/scenes.js';
import { AnalyticOperationAuthority } from '../candidates/analyticAuthority.js';
import { SparseBlockedIndex } from '../candidates/sparseBlockedIndex.js';

export function normalizeConfig(config) {
  return {
    sceneId: config.sceneId ?? 'TRUTH-005',
    transformId: config.transformId ?? 'identity',
    candidateId: config.candidateId ?? AnalyticOperationAuthority.id,
    resolution: Number(config.resolution ?? 32),
    blockSize: Number(config.blockSize ?? 4),
  };
}

export function runExperiment(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const scene = getTruthScene(config.sceneId, config.transformId);
  let candidate;
  if (config.candidateId === AnalyticOperationAuthority.id) {
    candidate = new AnalyticOperationAuthority(scene);
  } else if (config.candidateId === SparseBlockedIndex.id) {
    candidate = new SparseBlockedIndex(scene, { resolution: config.resolution, blockSize: config.blockSize });
  } else {
    throw new Error(`unknown candidate ${config.candidateId}`);
  }

  const runIdentityInput = {
    schema: 'pml-t0-run-v1',
    truth: { sceneId: scene.id, sceneVersion: scene.version, transformId: scene.transform.id },
    candidate: { id: config.candidateId, config: config.candidateId.startsWith('B0-') ? { resolution: config.resolution, blockSize: config.blockSize } : {} },
    measurement: { sampleSet: 'xorshift32-v1', sampleCount: 257 },
  };
  const runHash = stableHash(runIdentityInput);
  const samplePoints = deterministicSamplePoints(scene.bounds, 257);
  const evidence = config.candidateId === AnalyticOperationAuthority.id ? candidate.evidence(samplePoints) : candidate.evidence();

  return {
    runHash,
    config,
    scene,
    candidate,
    evidence: {
      schema: 'pml-t0-evidence-v1',
      runHash,
      truth: runIdentityInput.truth,
      candidate: evidence,
      limitations: config.candidateId.startsWith('A0-')
        ? ['pilot wraps analytic truth; not performance evidence; no surface projection claim']
        : ['center-sampled occupancy only; storage pilot; no surface fidelity claim'],
    },
  };
}
