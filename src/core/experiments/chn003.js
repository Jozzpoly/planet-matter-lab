// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { sphereSignedDistance, subtractSphere } from '../geometry/chunkTruth.js';
import { createChunkHarness, runIndependentExtraction } from './chunkHarness.js';

export const DEFAULT_CHN003_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'CHN-003',
  experimentVersion: 1,
  title: 'Chunk contract fault injection',
  candidateId: 'chunk-contract-detector',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'failure-amplifying',
  parameters: Object.freeze({
    radius: 10,
    globalCellResolution: 32,
    chunkCellResolution: 8,
    paddingCells: 4,
    offsetFractions: Object.freeze([0, 0, 0]),
    editCenter: Object.freeze([0, 0, 0]),
    editRadius: 2.4,
    targetChunkOrigin: Object.freeze([16, 16, 16]),
    coordinateDriftCells: 0.05,
  }),
  tolerances: Object.freeze({ requiredDetectedFaults: 2 }),
});

export const cloneChn003Manifest = (manifest = DEFAULT_CHN003_MANIFEST) => ({
  ...manifest,
  parameters: {
    ...manifest.parameters,
    offsetFractions: [...manifest.parameters.offsetFractions],
    editCenter: [...manifest.parameters.editCenter],
    targetChunkOrigin: [...manifest.parameters.targetChunkOrigin],
  },
  tolerances: { ...manifest.tolerances },
});

const sameOrigin = (a, b) => a.every((value, index) => value === b[index]);

export const runChn003 = (manifest = DEFAULT_CHN003_MANIFEST) => {
  const started = performance.now();
  const parameters = manifest.parameters;
  const base = (point) => sphereSignedDistance(point, parameters.radius);
  const edited = subtractSphere(base, parameters.editCenter, parameters.editRadius);
  const harness = createChunkHarness({ ...parameters, sampler: edited });

  const missingEdit = runIndependentExtraction({
    harness,
    samplerForChunk: (origin) => sameOrigin(origin, parameters.targetChunkOrigin) ? base : edited,
  });

  const coordinateDrift = runIndependentExtraction({
    harness,
    samplerForChunk: () => edited,
    coordinateDriftForChunk: (origin) => sameOrigin(origin, parameters.targetChunkOrigin)
      ? [harness.cellSize * parameters.coordinateDriftCells, 0, 0]
      : [0, 0, 0],
  });

  const scenarios = [
    { id: 'missing-edit', ...missingEdit },
    { id: 'coordinate-drift', ...coordinateDrift },
  ].map((scenario) => ({
    ...scenario,
    detected: !scenario.hashMatch && (
      scenario.triangleCountDelta !== 0
      || scenario.boundaryEdgeCount > 0
      || scenario.nonManifoldEdgeCount > 0
    ),
  }));

  const detectedFaults = scenarios.filter((scenario) => scenario.detected).length;
  const violations = detectedFaults === manifest.tolerances.requiredDetectedFaults
    ? []
    : [`Expected ${manifest.tolerances.requiredDetectedFaults} detected faults, observed ${detectedFaults}.`];
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `chn-003-${manifestHash}`,
    manifest: cloneChn003Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: 'warning',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: ['F-001', 'F-012'],
    metrics: {
      scenarioCount: scenarios.length,
      detectedFaults,
      missingEditBoundaryEdges: missingEdit.boundaryEdgeCount,
      missingEditTriangleDelta: missingEdit.triangleCountDelta,
      coordinateDriftBoundaryEdges: coordinateDrift.boundaryEdgeCount,
      coordinateDriftTriangleDelta: coordinateDrift.triangleCountDelta,
    },
    steps: [],
    evidence: { scenarios },
  };
};
