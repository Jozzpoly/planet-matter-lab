// @ts-check

import { hashJson } from '../reports/stableHash.js';
import {
  buildTransitionScenario,
  TRANSITION_MODES,
  TRANSITION_SCENES,
} from './transitionSlab.js';

export const DEFAULT_LOD001_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'LOD-001',
  experimentVersion: 1,
  title: 'Volumetric 2:1 transition slab',
  candidateId: 'tetrahedral-transition-slab',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'topology-amplifying',
  parameters: Object.freeze({
    scene: 'sphere',
    mode: 'transition-slab',
    fineResolution: 32,
    phase: Object.freeze([0, 0, 0]),
    radius: 10,
    tunnelRadius: 2.4,
    shellThickness: 3.5,
    doubleSphereRadius: 3.5,
    doubleSphereOffset: 5,
  }),
  tolerances: Object.freeze({
    maximumTruthDistanceCells: 0.4,
    transitionMaximumTruthDistanceCells: 0.4,
    meanNormalErrorRadians: 0.08,
    transitionMeanNormalErrorRadians: 0.08,
    boundaryEdgeCount: 0,
    nonManifoldEdgeCount: 0,
    duplicateTriangleCount: 0,
  }),
});

export const cloneLod001Manifest = (manifest = DEFAULT_LOD001_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters, phase: [...manifest.parameters.phase] },
  tolerances: { ...manifest.tolerances },
});

export const validateLod001Manifest = (manifest) => {
  const p = manifest?.parameters ?? {};
  const errors = [];
  if (!TRANSITION_SCENES.includes(p.scene)) errors.push(`Scene must be one of: ${TRANSITION_SCENES.join(', ')}.`);
  if (!TRANSITION_MODES.includes(p.mode)) errors.push(`Mode must be one of: ${TRANSITION_MODES.join(', ')}.`);
  if (!Number.isInteger(p.fineResolution) || p.fineResolution < 16 || p.fineResolution > 64 || p.fineResolution % 4 !== 0) errors.push('Fine resolution must be a multiple of four from 16 to 64.');
  if (!Array.isArray(p.phase) || p.phase.length !== 3 || !p.phase.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49)) errors.push('Phase must contain three finite fractions in [-0.49, 0.49].');
  for (const [name, value] of Object.entries({ radius: p.radius, tunnelRadius: p.tunnelRadius, shellThickness: p.shellThickness, doubleSphereRadius: p.doubleSphereRadius, doubleSphereOffset: p.doubleSphereOffset })) {
    if (!(value > 0) || !Number.isFinite(value)) errors.push(`${name} must be finite and positive.`);
  }
  if (p.tunnelRadius >= p.radius) errors.push('Tunnel radius must be smaller than sphere radius.');
  if (p.shellThickness >= p.radius * 2) errors.push('Shell thickness must be smaller than the sphere diameter.');
  if (p.doubleSphereOffset <= p.doubleSphereRadius) errors.push('Double-sphere offset must exceed its radius so the components remain separate.');
  if (p.doubleSphereOffset + p.doubleSphereRadius >= 14) errors.push('Double spheres must fit inside the fixed reference domain.');
  return errors;
};

const finiteTypedArray = (array) => array instanceof Float32Array && array.every(Number.isFinite);

export const runLod001 = (manifest = DEFAULT_LOD001_MANIFEST) => {
  const errors = validateLod001Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const p = manifest.parameters;
  const result = buildTransitionScenario({
    scene: p.scene,
    mode: p.mode,
    fineResolution: p.fineResolution,
    phase: p.phase,
    radius: p.radius,
    tunnelRadius: p.tunnelRadius,
    shellThickness: p.shellThickness,
    doubleSphereRadius: p.doubleSphereRadius,
    doubleSphereOffset: p.doubleSphereOffset,
  });

  const invariantViolations = [];
  for (const [name, array] of Object.entries(result.positions)) {
    if (!finiteTypedArray(array)) invariantViolations.push(`${name} evidence contains non-finite coordinates.`);
  }
  if (result.cellAnalysis.boundaryEdgeCount !== 0 || result.cellAnalysis.nonManifoldEdgeCount !== 0) invariantViolations.push('Reference transition cell boundary is not a closed two-manifold.');
  if (!(result.cellAnalysis.minimumTetrahedronVolume > 0)) invariantViolations.push('Reference transition cell contains a non-positive tetrahedron.');
  if (result.cellAnalysis.absoluteVolumeError > 1e-10) invariantViolations.push('Reference transition-cell tetrahedra do not conserve cell volume.');
  if (result.cellAnalysis.absoluteSurfaceAreaError > 1e-10) invariantViolations.push('Reference transition-cell boundary does not match the analytic box area.');

  const warnings = [];
  const tolerance = manifest.tolerances;
  if (!result.topologyPass) warnings.push(`Selected ${p.mode} result does not preserve the expected ${p.scene} topology.`);
  if (result.duplicateTriangleCount > tolerance.duplicateTriangleCount) warnings.push('Selected result contains duplicate triangles.');
  if (p.mode === 'transition-slab' && result.exactFineExit !== true) warnings.push('Transition slab does not reproduce the fine-side exit exactly.');
  if (p.mode === 'transition-slab' && result.exactCoarseExit !== true) warnings.push('Transition slab does not reproduce the coarse-side exit exactly.');
  if (result.maximumTruthDistanceCells > tolerance.maximumTruthDistanceCells) warnings.push('Maximum truth distance exceeds the declared cell-space target.');
  if (result.transitionMaximumTruthDistanceCells > tolerance.transitionMaximumTruthDistanceCells) warnings.push('Transition-only truth distance exceeds the declared target.');
  if (result.meanNormalErrorRadians !== null && result.meanNormalErrorRadians > tolerance.meanNormalErrorRadians) warnings.push('Whole-mesh mean normal error exceeds the declared target.');
  if (result.transitionMeanNormalErrorRadians !== null && result.transitionMeanNormalErrorRadians > tolerance.transitionMeanNormalErrorRadians) warnings.push('Transition-only mean normal error exceeds the declared target.');

  let assessment = 'neutral';
  if (p.mode === 'naive-split') assessment = 'fail';
  else if (p.mode === 'full-fine') assessment = warnings.length ? 'warning' : 'pass';
  else assessment = result.topologyPass && result.exactFineExit && result.exactCoarseExit && result.duplicateTriangleCount === 0 && warnings.length === 0 ? 'warning' : 'fail';
  if (p.mode === 'transition-slab' && assessment === 'warning') warnings.push('Current pass is deliberately bounded to one planar 2:1 transition orientation and scalar-only reconstruction.');

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `lod-001-${manifestHash}`,
    manifest: cloneLod001Manifest(manifest),
    manifestHash,
    status: invariantViolations.length ? 'fail' : 'pass',
    assessment,
    durationMs: performance.now() - started,
    invariantViolations,
    failures: [
      ...(result.topologyPass ? [] : ['F-005']),
      ...(result.duplicateTriangleCount ? ['F-006'] : []),
      ...(p.mode === 'transition-slab' && (!result.exactFineExit || !result.exactCoarseExit) ? ['F-007'] : []),
    ],
    metrics: {
      fineResolution: result.fineResolution,
      fineCellSize: result.fineCellSize,
      triangleCount: result.geometry.triangleCount,
      fineTriangleCount: result.fineTriangleCount,
      coarseTriangleCount: result.coarseTriangleCount,
      transitionTriangleCount: result.transitionTriangleCount,
      boundaryEdgeCount: result.topology.boundaryEdgeCount,
      nonManifoldEdgeCount: result.topology.nonManifoldEdgeCount,
      connectedComponentCount: result.topology.connectedComponentCount,
      eulerCharacteristic: result.topology.eulerCharacteristic,
      duplicateTriangleCount: result.duplicateTriangleCount,
      exactFineExit: result.exactFineExit === null ? 0 : Number(result.exactFineExit),
      exactCoarseExit: result.exactCoarseExit === null ? 0 : Number(result.exactCoarseExit),
      maximumTruthDistanceCells: result.maximumTruthDistanceCells,
      transitionMaximumTruthDistanceCells: result.transitionMaximumTruthDistanceCells,
      meanNormalErrorRadians: result.meanNormalErrorRadians ?? 0,
      transitionMeanNormalErrorRadians: result.transitionMeanNormalErrorRadians ?? 0,
      relativeSurfaceAreaError: result.relativeSurfaceAreaError ?? 0,
      relativeVolumeError: result.relativeVolumeError ?? 0,
    },
    steps: [
      { id: 'sample', label: 'Sample fine and coarse scalar grids', durationMs: 0, status: 'complete', detail: `${result.fineResolution}³ fine cells and ${result.coarseResolution}³ coarse cells.` },
      { id: 'replace', label: 'Apply selected transition ownership', durationMs: 0, status: 'complete', detail: p.mode === 'transition-slab' ? 'One coarse layer is replaced by tetrahedral transition cells.' : p.mode === 'naive-split' ? 'Fine and coarse projections are concatenated without transition ownership.' : 'Uniform fine control owns the complete domain.' },
      { id: 'audit', label: 'Audit topology, exits and local geometry', durationMs: 0, status: 'complete', detail: `${result.topology.boundaryEdgeCount} boundary edges, ${result.topology.nonManifoldEdgeCount} non-manifold edges, χ=${result.topology.eulerCharacteristic}.` },
    ],
    evidence: {
      trianglePositions: result.positions.combined,
      fineTrianglePositions: result.positions.fine,
      coarseTrianglePositions: result.positions.coarse,
      transitionTrianglePositions: result.positions.transition,
      transitionCellSegments: result.positions.transitionCells,
      assessmentWarnings: warnings,
      metadata: {
        truthType: p.scene === 'sphere' ? 'sphere' : 'implicit-scene',
        scene: p.scene,
        mode: p.mode,
        radius: p.radius,
        halfExtent: 14,
        fineResolution: result.fineResolution,
        coarseResolution: result.coarseResolution,
        fineCellSize: result.fineCellSize,
        planeCoordinate: result.planeCoordinate,
        coarseExitCoordinate: result.coarseExitCoordinate,
        canonicalHash: result.canonicalHash,
        expectedTopology: result.expectedTopology,
        exitSegmentCounts: result.exitSegmentCounts,
        cellAnalysis: result.cellAnalysis,
      },
    },
  };
};
