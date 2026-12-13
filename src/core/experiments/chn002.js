// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { sphereSignedDistance, subtractSphere } from '../geometry/chunkTruth.js';
import { createChunkHarness, runIndependentExtraction } from './chunkHarness.js';

export const DEFAULT_CHN002_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CHN-002',
  experimentVersion: 1,
  title: 'Cross-boundary edit replay equivalence',
  candidateId: 'global-operation-replay-chunks',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({
    radius: 10,
    globalCellResolution: 32,
    chunkCellResolution: 8,
    paddingCells: 4,
    offsetFractions: Object.freeze([0, 0, 0]),
    editCenter: Object.freeze([0, 0, 0]),
    editRadius: 2.4,
  }),
  tolerances: Object.freeze({ triangleCountDelta: 0, boundaryEdgeCount: 0, nonManifoldEdgeCount: 0 }),
});

export const cloneChn002Manifest = (manifest = DEFAULT_CHN002_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters, offsetFractions: [...manifest.parameters.offsetFractions], editCenter: [...manifest.parameters.editCenter] },
  tolerances: { ...manifest.tolerances },
});

export const runChn002 = (manifest = DEFAULT_CHN002_MANIFEST) => {
  const started = performance.now();
  const parameters = manifest.parameters;
  if (!(parameters.editRadius > 0) || parameters.editRadius >= parameters.radius) throw new Error('Edit radius must be positive and smaller than the planet radius.');
  const base = (point) => sphereSignedDistance(point, parameters.radius);
  const edited = subtractSphere(base, parameters.editCenter, parameters.editRadius);
  const harness = createChunkHarness({ ...parameters, sampler: edited });
  const metrics = runIndependentExtraction({ harness, samplerForChunk: () => edited });
  const violations = [];
  if (!metrics.hashMatch) violations.push('Chunks did not replay the cross-boundary edit identically.');
  if (metrics.triangleCountDelta !== 0) violations.push('Cross-boundary edit changed triangle count across chunking.');
  if (metrics.boundaryEdgeCount !== 0 || metrics.nonManifoldEdgeCount !== 0) violations.push('Cross-boundary edit introduced a chunk seam.');
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `chn-002-${manifestHash}`,
    manifest: cloneChn002Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: violations.length ? ['F-001', 'F-009'] : [],
    metrics,
    steps: [],
    evidence: { metadata: { operation: 'subtract-sphere', operationId: 'edit:center-cavity:1', editCenter: [...parameters.editCenter], editRadius: parameters.editRadius, cellSize: harness.cellSize } },
  };
};
