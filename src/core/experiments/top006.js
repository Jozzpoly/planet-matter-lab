// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { tunneledSphereSignedDistance } from '../geometry/topologyTruth.js';
import { ScalarVertexGrid } from '../surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../surface/marchingTetrahedra.js';
import { analyzeMeshTopology } from '../surface/meshTopology.js';
import { analyzeSectionTopology, createTopologySection } from '../surface/topologySection.js';
import { extractTrilinearPlaneSegments } from '../surface/trilinearPlaneSection.js';
import { validateTop002Manifest } from './top002.js';

export const DEFAULT_TOP006_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'TOP-006',
  experimentVersion: 1,
  title: 'Tunnel field-to-mesh section fidelity',
  candidateId: 'cartesian-marching-tetrahedra',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({
    radius: 10,
    cellResolution: 24,
    paddingCells: 5,
    tunnelRadiusCells: 2,
    annularThicknessCells: [1.5, 0.5, 0.1],
    phaseOffsets: [
      [0, 0, 0],
      [0.25, -0.25, 0.1],
      [-0.49, 0.49, -0.3],
    ],
  }),
  tolerances: Object.freeze({
    sampledFieldMismatchCount: 0,
    meshMismatchCount: 0,
    meshVsFieldMismatchCount: 0,
    globalTopologyMismatchCount: 0,
  }),
});

export const cloneTop006Manifest = (manifest = DEFAULT_TOP006_MANIFEST) => ({
  ...manifest,
  parameters: {
    ...manifest.parameters,
    annularThicknessCells: [...manifest.parameters.annularThicknessCells],
    phaseOffsets: manifest.parameters.phaseOffsets.map((offset) => [...offset]),
  },
  tolerances: { ...manifest.tolerances },
});

export const validateTop006Manifest = (manifest) => {
  const p = manifest?.parameters ?? {};
  const errors = [...validateTop002Manifest({
    parameters: { ...p, offsetFractions: p.phaseOffsets?.[0] ?? [0, 0, 0] },
  })];

  if (!Array.isArray(p.annularThicknessCells)
    || p.annularThicknessCells.length < 2
    || p.annularThicknessCells.length > 12
    || !p.annularThicknessCells.every((value) => Number.isFinite(value) && value > 0)) {
    errors.push('Annular thickness levels must contain 2–12 finite positive cell ratios.');
  } else {
    if (new Set(p.annularThicknessCells).size !== p.annularThicknessCells.length) {
      errors.push('Annular thickness levels must be unique.');
    }
    const interiorCells = p.cellResolution - 2 * p.paddingCells;
    const cellSize = 2 * p.radius / interiorCells;
    if (Number.isFinite(cellSize) && Number.isFinite(p.tunnelRadiusCells)) {
      if ((p.tunnelRadiusCells + Math.max(...p.annularThicknessCells)) * cellSize >= p.radius) {
        errors.push('The largest tested annular thickness does not fit inside the spherical host.');
      }
    }
  }

  if (!Array.isArray(p.phaseOffsets)
    || p.phaseOffsets.length < 1
    || p.phaseOffsets.length > 8
    || !p.phaseOffsets.every((offset) => Array.isArray(offset)
      && offset.length === 3
      && offset.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49))) {
    errors.push('Phase offsets must contain 1–8 three-dimensional vectors in [-0.49, 0.49].');
  } else {
    const keys = p.phaseOffsets.map((offset) => offset.map((value) => value.toFixed(8)).join(','));
    if (new Set(keys).size !== keys.length) errors.push('Phase offsets must be unique.');
  }

  for (const [key, label] of [
    ['sampledFieldMismatchCount', 'Sampled-field mismatch'],
    ['meshMismatchCount', 'Mesh mismatch'],
    ['meshVsFieldMismatchCount', 'Mesh-versus-field mismatch'],
    ['globalTopologyMismatchCount', 'Global topology mismatch'],
  ]) {
    const value = manifest?.tolerances?.[key];
    if (!Number.isInteger(value) || value < 0) errors.push(`${label} tolerance must be a non-negative integer.`);
  }
  return errors;
};

const hasSectionDefect = (topology, expectedLoopCount) =>
  topology.closedLoopCount !== expectedLoopCount
  || topology.openComponentCount > 0
  || topology.branchPointCount > 0;

export const runTop006 = (manifest = DEFAULT_TOP006_MANIFEST) => {
  const errors = validateTop006Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const p = manifest.parameters;
  const phaseRuns = [];
  const sectionSweep = [];
  const phaseEvidence = [];

  for (let phaseIndex = 0; phaseIndex < p.phaseOffsets.length; phaseIndex += 1) {
    const phaseOffset = [...p.phaseOffsets[phaseIndex]];
    const cellSize = 2 * p.radius / (p.cellResolution - 2 * p.paddingCells);
    const tunnelRadius = p.tunnelRadiusCells * cellSize;
    const sampler = (point) => tunneledSphereSignedDistance(point, p.radius, tunnelRadius);
    const grid = new ScalarVertexGrid({
      cellResolution: p.cellResolution,
      cellSize,
      offsetFractions: phaseOffset,
      sampler,
    });
    const mesh = extractMarchingTetrahedra(grid);
    const globalTopology = analyzeMeshTopology(mesh.positions, cellSize * 1e-6);
    const selectedComponent = globalTopology.components[0];
    const globalMismatch = globalTopology.connectedComponentCount !== 1
      || globalTopology.eulerCharacteristic !== 0
      || selectedComponent?.genus !== 1
      || globalTopology.boundaryEdgeCount > 0
      || globalTopology.nonManifoldEdgeCount > 0;
    const phaseHash = hashJson({
      experimentId: 'TOP-006-phase',
      radius: p.radius,
      cellResolution: p.cellResolution,
      paddingCells: p.paddingCells,
      tunnelRadiusCells: p.tunnelRadiusCells,
      offsetFractions: phaseOffset,
    });
    phaseRuns.push({
      phaseIndex,
      phaseHash,
      offsetFractions: phaseOffset,
      connectedComponentCount: globalTopology.connectedComponentCount,
      eulerCharacteristic: globalTopology.eulerCharacteristic,
      genus: selectedComponent?.genus ?? -1,
      triangleCount: mesh.triangleCount,
      boundaryEdgeCount: globalTopology.boundaryEdgeCount,
      nonManifoldEdgeCount: globalTopology.nonManifoldEdgeCount,
      mismatch: globalMismatch,
    });
    phaseEvidence.push({ grid, mesh, globalTopology, phaseHash, cellSize, tunnelRadius });

    for (const thicknessCells of p.annularThicknessCells) {
      const remainingWall = thicknessCells * cellSize;
      const outerSectionRadius = tunnelRadius + remainingWall;
      const coordinateMagnitude = Math.sqrt(p.radius ** 2 - outerSectionRadius ** 2);

      for (const side of [-1, 1]) {
        const coordinate = side * coordinateMagnitude;
        const tolerance = cellSize * 1e-5;
        const truthAndMesh = createTopologySection({
          positions: mesh.positions,
          axis: 'x',
          coordinate,
          extent: p.radius * 1.12,
          tolerance,
          truthPrimitives: [
            {
              id: 'host-boundary',
              type: 'sphere',
              centre: [0, 0, 0],
              radius: p.radius,
              excludeCylinders: [{ axis: 'x', centre: [0, 0, 0], radius: tunnelRadius }],
            },
            {
              id: 'tunnel-bore',
              type: 'cylinder',
              axis: 'x',
              centre: [0, 0, 0],
              radius: tunnelRadius,
              clipRadius: p.radius,
              clipCentre: [0, 0, 0],
            },
          ],
        });
        const fieldSection = extractTrilinearPlaneSegments(grid, {
          axis: 'x',
          coordinate,
          tolerance,
        });
        const fieldTopology = analyzeSectionTopology(fieldSection.segments, tolerance);
        const truthLoopCount = truthAndMesh.truthContours.length;
        const fieldMismatch = hasSectionDefect(fieldTopology, truthLoopCount);
        const meshMismatch = hasSectionDefect(truthAndMesh.candidateTopology, truthLoopCount);
        const meshVsFieldMismatch = hasSectionDefect(truthAndMesh.candidateTopology, fieldTopology.closedLoopCount)
          || truthAndMesh.candidateTopology.openComponentCount !== fieldTopology.openComponentCount
          || truthAndMesh.candidateTopology.branchPointCount !== fieldTopology.branchPointCount;
        const row = {
          phaseIndex,
          phaseHash,
          phaseOffset,
          side,
          coordinate,
          annularThicknessCells: thicknessCells,
          annularThicknessWorld: remainingWall,
          truthLoopCount,
          fieldLoopCount: fieldTopology.closedLoopCount,
          meshLoopCount: truthAndMesh.candidateTopology.closedLoopCount,
          sampledFieldMismatch: fieldMismatch,
          meshMismatch,
          meshVsFieldMismatch,
          meshIntroducedMismatch: !fieldMismatch && meshMismatch,
          meshRemovedMismatch: fieldMismatch && !meshMismatch,
          fieldOpenComponentCount: fieldTopology.openComponentCount,
          fieldBranchPointCount: fieldTopology.branchPointCount,
          meshOpenComponentCount: truthAndMesh.candidateTopology.openComponentCount,
          meshBranchPointCount: truthAndMesh.candidateTopology.branchPointCount,
          fieldSegmentCount: fieldSection.segmentCount,
          meshSegmentCount: truthAndMesh.candidateSegmentCount,
          ambiguousFieldCellCount: fieldSection.ambiguousCellCount,
          coplanarFieldCellCount: fieldSection.coplanarCellCount,
          fieldNormalCell: fieldSection.normalCell,
          fieldNormalFraction: fieldSection.normalFraction,
          fieldComponents: fieldTopology.components,
          meshComponents: truthAndMesh.candidateTopology.components,
        };
        sectionSweep.push(row);
        if (!phaseEvidence[phaseIndex].worstRow
          || Math.abs(row.fieldLoopCount - row.truthLoopCount)
            + Math.abs(row.meshLoopCount - row.truthLoopCount)
            + Math.abs(row.meshLoopCount - row.fieldLoopCount)
            > phaseEvidence[phaseIndex].worstRow.score) {
          phaseEvidence[phaseIndex].worstRow = {
            score: Math.abs(row.fieldLoopCount - row.truthLoopCount)
              + Math.abs(row.meshLoopCount - row.truthLoopCount)
              + Math.abs(row.meshLoopCount - row.fieldLoopCount),
            row,
            section: truthAndMesh,
            fieldSection,
            fieldTopology,
          };
        }
      }
    }
  }

  const sampledFieldMismatchCount = sectionSweep.filter((row) => row.sampledFieldMismatch).length;
  const meshMismatchCount = sectionSweep.filter((row) => row.meshMismatch).length;
  const meshVsFieldMismatchCount = sectionSweep.filter((row) => row.meshVsFieldMismatch).length;
  const meshIntroducedMismatchCount = sectionSweep.filter((row) => row.meshIntroducedMismatch).length;
  const meshRemovedMismatchCount = sectionSweep.filter((row) => row.meshRemovedMismatch).length;
  const globalTopologyMismatchCount = phaseRuns.filter((row) => row.mismatch).length;
  const sampledFieldMissingContourCount = sectionSweep.reduce(
    (sum, row) => sum + Math.max(0, row.truthLoopCount - row.fieldLoopCount), 0,
  );
  const sampledFieldExtraContourCount = sectionSweep.reduce(
    (sum, row) => sum + Math.max(0, row.fieldLoopCount - row.truthLoopCount), 0,
  );
  const meshMissingContourCount = sectionSweep.reduce(
    (sum, row) => sum + Math.max(0, row.truthLoopCount - row.meshLoopCount), 0,
  );
  const meshExtraContourCount = sectionSweep.reduce(
    (sum, row) => sum + Math.max(0, row.meshLoopCount - row.truthLoopCount), 0,
  );
  const meshVsFieldExtraContourCount = sectionSweep.reduce(
    (sum, row) => sum + Math.max(0, row.meshLoopCount - row.fieldLoopCount), 0,
  );
  const candidateAssessment = sampledFieldMismatchCount > manifest.tolerances.sampledFieldMismatchCount
    || meshMismatchCount > manifest.tolerances.meshMismatchCount
    || meshVsFieldMismatchCount > manifest.tolerances.meshVsFieldMismatchCount
    || globalTopologyMismatchCount > manifest.tolerances.globalTopologyMismatchCount
    ? 'fail'
    : 'pass';

  let diagnosticPhaseIndex = 0;
  let diagnostic = phaseEvidence[0].worstRow;
  for (let index = 1; index < phaseEvidence.length; index += 1) {
    if (phaseEvidence[index].worstRow.score > diagnostic.score) {
      diagnostic = phaseEvidence[index].worstRow;
      diagnosticPhaseIndex = index;
    }
  }
  const selected = diagnostic.row;
  const diagnosticSection = {
    ...diagnostic.section,
    reportCoordinate: diagnostic.section.coordinate,
    viewOnlyMovable: false,
    fieldSegments: diagnostic.fieldSection.segments,
    fieldSegmentCount: diagnostic.fieldSection.segmentCount,
    fieldTopology: diagnostic.fieldTopology,
    fieldNormalCell: diagnostic.fieldSection.normalCell,
    fieldNormalFraction: diagnostic.fieldSection.normalFraction,
    fieldAmbiguousCellCount: diagnostic.fieldSection.ambiguousCellCount,
    fieldCoplanarCellCount: diagnostic.fieldSection.coplanarCellCount,
    fieldAuthority: 'stored-trilinear-scalar-grid',
  };
  const manifestHash = hashJson(manifest);
  const assessmentWarnings = [
    ...(sampledFieldMismatchCount > 0
      ? [`${sampledFieldMismatchCount} of ${sectionSweep.length} trilinear field sections differ from analytic topology.`]
      : []),
    ...(meshMismatchCount > 0
      ? [`${meshMismatchCount} of ${sectionSweep.length} extracted mesh sections differ from analytic topology.`]
      : []),
    ...(meshIntroducedMismatchCount > 0
      ? [`${meshIntroducedMismatchCount} sections match analytic topology in the field but mismatch after mesh extraction.`]
      : []),
    ...(globalTopologyMismatchCount > 0
      ? [`${globalTopologyMismatchCount} of ${phaseRuns.length} whole-mesh phase runs fail the genus-one tunnel contract.`]
      : []),
  ];
  const bandSummaries = p.annularThicknessCells.map((thicknessCells) => {
    const rows = sectionSweep.filter((row) => row.annularThicknessCells === thicknessCells);
    return {
      annularThicknessCells: thicknessCells,
      sectionCount: rows.length,
      sampledFieldMismatchCount: rows.filter((row) => row.sampledFieldMismatch).length,
      meshMismatchCount: rows.filter((row) => row.meshMismatch).length,
      meshVsFieldMismatchCount: rows.filter((row) => row.meshVsFieldMismatch).length,
      meshIntroducedMismatchCount: rows.filter((row) => row.meshIntroducedMismatch).length,
      sampledFieldMissingContourCount: rows.reduce((sum, row) => sum + Math.max(0, row.truthLoopCount - row.fieldLoopCount), 0),
      sampledFieldExtraContourCount: rows.reduce((sum, row) => sum + Math.max(0, row.fieldLoopCount - row.truthLoopCount), 0),
      meshMissingContourCount: rows.reduce((sum, row) => sum + Math.max(0, row.truthLoopCount - row.meshLoopCount), 0),
      meshExtraContourCount: rows.reduce((sum, row) => sum + Math.max(0, row.meshLoopCount - row.truthLoopCount), 0),
    };
  });

  return {
    schemaVersion: 1,
    reportId: `top-006-${manifestHash}`,
    manifest: cloneTop006Manifest(manifest),
    manifestHash,
    status: 'pass',
    assessment: candidateAssessment,
    durationMs: performance.now() - started,
    invariantViolations: [],
    failures: candidateAssessment === 'fail'
      ? [
        'F-026',
        ...(meshVsFieldMismatchCount > manifest.tolerances.meshVsFieldMismatchCount ? ['F-027'] : []),
      ]
      : [],
    metrics: {
      phaseCount: phaseRuns.length,
      sectionCount: sectionSweep.length,
      sampledFieldMismatchCount,
      sampledFieldMismatchFraction: sectionSweep.length ? sampledFieldMismatchCount / sectionSweep.length : 0,
      meshMismatchCount,
      meshMismatchFraction: sectionSweep.length ? meshMismatchCount / sectionSweep.length : 0,
      meshVsFieldMismatchCount,
      meshIntroducedMismatchCount,
      meshRemovedMismatchCount,
      globalTopologyMismatchCount,
      sampledFieldMissingContourCount,
      sampledFieldExtraContourCount,
      meshMissingContourCount,
      meshExtraContourCount,
      meshVsFieldExtraContourCount,
      maximumFieldOpenComponentCount: Math.max(0, ...sectionSweep.map((row) => row.fieldOpenComponentCount)),
      maximumMeshOpenComponentCount: Math.max(0, ...sectionSweep.map((row) => row.meshOpenComponentCount)),
      maximumFieldBranchPointCount: Math.max(0, ...sectionSweep.map((row) => row.fieldBranchPointCount)),
      maximumMeshBranchPointCount: Math.max(0, ...sectionSweep.map((row) => row.meshBranchPointCount)),
      connectedComponentCount: phaseRuns[diagnosticPhaseIndex].connectedComponentCount,
      eulerCharacteristic: phaseRuns[diagnosticPhaseIndex].eulerCharacteristic,
      genus: phaseRuns[diagnosticPhaseIndex].genus,
      triangleCount: phaseRuns[diagnosticPhaseIndex].triangleCount,
    },
    steps: [
      { id: 'stored-field', label: 'Intersect stored trilinear scalar samples', durationMs: 0, status: 'complete', detail: `${sectionSweep.length} field-plane comparisons.` },
      { id: 'triangle-mesh', label: 'Intersect same-grid extracted triangle mesh', durationMs: 0, status: 'complete', detail: `${sectionSweep.length} mesh-plane comparisons.` },
      { id: 'analytic-reference', label: 'Compare both derived sections with analytic truth', durationMs: 0, status: 'complete', detail: `${phaseRuns.length} phases and ${p.annularThicknessCells.length} wall-thickness levels.` },
    ],
    evidence: {
      trianglePositions: phaseEvidence[diagnosticPhaseIndex].mesh.positions,
      section: diagnosticSection,
      sectionSweep,
      bandSummaries,
      phaseRuns,
      assessmentWarnings,
      metadata: {
        truthType: 'tunneled-sphere',
        radius: p.radius,
        tunnelRadius: phaseEvidence[diagnosticPhaseIndex].tunnelRadius,
        halfExtent: phaseEvidence[diagnosticPhaseIndex].grid.halfExtent,
        cellResolution: p.cellResolution,
        cellSize: phaseEvidence[diagnosticPhaseIndex].cellSize,
        selectedPhaseIndex: diagnosticPhaseIndex,
        selectedPhaseOffset: phaseRuns[diagnosticPhaseIndex].offsetFractions,
        selectedAnnularThicknessCells: selected.annularThicknessCells,
        selectedSide: selected.side,
        selectedSectionCoordinate: selected.coordinate,
      },
    },
  };
};
