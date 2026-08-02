// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { sphereSignedDistance } from '../geometry/chunkTruth.js';
import { createChunkHarness, runIndependentExtraction } from './chunkHarness.js';

export const DEFAULT_CHN001_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CHN-001',
  experimentVersion: 1,
  title: 'Independent chunk sampling equivalence',
  candidateId: 'global-integer-lattice-chunks',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({
    radius: 10,
    globalCellResolution: 32,
    chunkCellResolution: 8,
    paddingCells: 4,
    offsetFractions: Object.freeze([0, 0, 0]),
  }),
  tolerances: Object.freeze({ triangleCountDelta: 0, boundaryEdgeCount: 0, nonManifoldEdgeCount: 0 }),
});

export const cloneChn001Manifest = (manifest = DEFAULT_CHN001_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters, offsetFractions: [...manifest.parameters.offsetFractions] },
  tolerances: { ...manifest.tolerances },
});

export const validateChn001Manifest = (manifest) => {
  const parameters = manifest.parameters;
  const errors = [];
  if (!(parameters.radius > 0)) errors.push('Radius must be positive.');
  if (!Number.isInteger(parameters.globalCellResolution) || parameters.globalCellResolution < 16 || parameters.globalCellResolution > 128) errors.push('Invalid global resolution.');
  if (!Number.isInteger(parameters.chunkCellResolution) || parameters.chunkCellResolution < 2 || parameters.globalCellResolution % parameters.chunkCellResolution !== 0) errors.push('Chunk resolution must divide global resolution.');
  if (!Number.isInteger(parameters.paddingCells) || parameters.paddingCells < 2 || parameters.paddingCells * 2 >= parameters.globalCellResolution - 4) errors.push('Invalid padding.');
  return errors;
};

export const runChn001 = (manifest = DEFAULT_CHN001_MANIFEST) => {
  const errors = validateChn001Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const parameters = manifest.parameters;
  const sampler = (point) => sphereSignedDistance(point, parameters.radius);
  const harness = createChunkHarness({ ...parameters, sampler });
  const metrics = runIndependentExtraction({ harness, samplerForChunk: () => sampler });
  const violations = [];
  if (!metrics.hashMatch) violations.push('Independent chunks did not reproduce the monolithic triangle set.');
  if (metrics.triangleCountDelta !== 0) violations.push('Independent chunks changed triangle count.');
  if (metrics.boundaryEdgeCount !== 0 || metrics.nonManifoldEdgeCount !== 0) violations.push('Independent chunks introduced mesh seams.');
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `chn-001-${manifestHash}`,
    manifest: cloneChn001Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: violations.length ? ['F-001', 'F-012'] : [],
    metrics,
    steps: [],
    evidence: { metadata: { contract: 'integer global vertex coordinates; half-open owned cells; inclusive boundary vertices', cellSize: harness.cellSize } },
  };
};
