// @ts-check

import { hashJson } from '../reports/stableHash.js';
import { cloneTop002Manifest, runTop002, validateTop002Manifest } from './top002.js';
import { createTopologySectionAtCoordinate } from '../surface/topologySection.js';

export const DEFAULT_TOP005_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'TOP-005',
  experimentVersion: 1,
  title: 'Tunnel axial section fidelity sweep',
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
    sectionMismatchCount: 0,
    globalTopologyMismatchCount: 0,
  }),
});

export const cloneTop005Manifest = (manifest = DEFAULT_TOP005_MANIFEST) => ({
  ...manifest,
  parameters: {
    ...manifest.parameters,
    annularThicknessCells: [...manifest.parameters.annularThicknessCells],
    phaseOffsets: manifest.parameters.phaseOffsets.map((offset) => [...offset]),
  },
  tolerances: { ...manifest.tolerances },
});

export const validateTop005Manifest = (manifest) => {
  const p = manifest?.parameters ?? {};
  const errors = [...validateTop002Manifest({ parameters: { ...p, offsetFractions: p.phaseOffsets?.[0] ?? [0, 0, 0] } })];

  if (!Array.isArray(p.annularThicknessCells)
    || p.annularThicknessCells.length < 2
    || p.annularThicknessCells.length > 12
    || !p.annularThicknessCells.every((value) => Number.isFinite(value) && value > 0)) {
    errors.push('Annular thickness levels must contain 2–12 finite positive cell ratios.');
  } else {
    if (new Set(p.annularThicknessCells).size !== p.annularThicknessCells.length) {
      errors.push('Annular thickness levels must be unique.');
    }
    if (Number.isFinite(p.radius)
      && Number.isInteger(p.cellResolution)
      && Number.isInteger(p.paddingCells)
      && Number.isFinite(p.tunnelRadiusCells)) {
      const cellSize = 2 * p.radius / (p.cellResolution - 2 * p.paddingCells);
      const maximumOuterRadius = (p.tunnelRadiusCells + Math.max(...p.annularThicknessCells)) * cellSize;
      if (maximumOuterRadius >= p.radius) {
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
    const uniqueOffsets = new Set(p.phaseOffsets.map((offset) => offset.map((value) => value.toFixed(8)).join(',')));
    if (uniqueOffsets.size !== p.phaseOffsets.length) errors.push('Phase offsets must be unique.');
  }

  if (!Number.isFinite(manifest?.tolerances?.sectionMismatchCount)
    || manifest.tolerances.sectionMismatchCount < 0
    || !Number.isInteger(manifest.tolerances.sectionMismatchCount)) {
    errors.push('Section mismatch tolerance must be a non-negative integer.');
  }
  if (!Number.isFinite(manifest?.tolerances?.globalTopologyMismatchCount)
    || manifest.tolerances.globalTopologyMismatchCount < 0
    || !Number.isInteger(manifest.tolerances.globalTopologyMismatchCount)) {
    errors.push('Global topology mismatch tolerance must be a non-negative integer.');
  }
  return errors;
};

export const runTop005 = (manifest = DEFAULT_TOP005_MANIFEST) => {
  const errors = validateTop005Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const p = manifest.parameters;
  const phaseRuns = [];
  const phaseReports = [];
  const sectionSweep = [];

  for (let phaseIndex = 0; phaseIndex < p.phaseOffsets.length; phaseIndex += 1) {
    const phaseOffset = [...p.phaseOffsets[phaseIndex]];
    const baseManifest = cloneTop002Manifest();
    baseManifest.parameters = {
      ...baseManifest.parameters,
      radius: p.radius,
      cellResolution: p.cellResolution,
      paddingCells: p.paddingCells,
      tunnelRadiusCells: p.tunnelRadiusCells,
      offsetFractions: phaseOffset,
    };
    const baseReport = runTop002(baseManifest);
    phaseReports.push(baseReport);
    phaseRuns.push({
      phaseIndex,
      offsetFractions: phaseOffset,
      reportId: baseReport.reportId,
      connectedComponentCount: baseReport.metrics.connectedComponentCount,
      eulerCharacteristic: baseReport.metrics.eulerCharacteristic,
      genus: baseReport.metrics.genus,
      integrityStatus: baseReport.status,
      candidateAssessment: baseReport.assessment,
    });

    const cellSize = baseReport.metrics.cellSize;
    const tunnelRadius = baseReport.metrics.tunnelRadius;
    for (const thicknessCells of p.annularThicknessCells) {
      const remainingAnnularThickness = thicknessCells * cellSize;
      const sectionHostRadius = tunnelRadius + remainingAnnularThickness;
      if (sectionHostRadius >= p.radius) {
        errors.push(`Annular thickness ${thicknessCells} cells does not fit inside the spherical host.`);
        continue;
      }
      const axialCoordinate = Math.sqrt(p.radius ** 2 - sectionHostRadius ** 2);
      for (const side of [-1, 1]) {
        const coordinate = side * axialCoordinate;
        const section = createTopologySectionAtCoordinate(
          baseReport.evidence.section,
          baseReport.evidence.trianglePositions,
          coordinate,
        );
        const truthLoopCount = section.truthContours.length;
        const candidateLoopCount = section.candidateTopology.closedLoopCount;
        const extraLoopCount = Math.max(0, candidateLoopCount - truthLoopCount);
        const missingLoopCount = Math.max(0, truthLoopCount - candidateLoopCount);
        const mismatch = candidateLoopCount !== truthLoopCount
          || section.candidateTopology.openComponentCount > 0
          || section.candidateTopology.branchPointCount > 0;
        sectionSweep.push({
          phaseIndex,
          phaseOffset,
          side,
          coordinate,
          annularThicknessCells: thicknessCells,
          annularThicknessWorld: remainingAnnularThickness,
          truthLoopCount,
          candidateLoopCount,
          extraLoopCount,
          missingLoopCount,
          openComponentCount: section.candidateTopology.openComponentCount,
          branchPointCount: section.candidateTopology.branchPointCount,
          segmentCount: section.candidateSegmentCount,
          coplanarTriangleCount: section.coplanarTriangleCount,
          components: section.candidateTopology.components,
          mismatch,
        });
      }
    }
  }

  if (errors.length) throw new Error(errors.join(' '));

  const mismatchRows = sectionSweep.filter((row) => row.mismatch);
  const sectionMismatchCount = mismatchRows.length;
  const maximumExtraLoopCount = Math.max(0, ...sectionSweep.map((row) => row.extraLoopCount));
  const maximumMissingLoopCount = Math.max(0, ...sectionSweep.map((row) => row.missingLoopCount));
  const maximumOpenComponentCount = Math.max(0, ...sectionSweep.map((row) => row.openComponentCount));
  const maximumBranchPointCount = Math.max(0, ...sectionSweep.map((row) => row.branchPointCount));
  const globalTopologyMismatchCount = phaseRuns.filter((run) => run.connectedComponentCount !== 1 || run.eulerCharacteristic !== 0 || run.genus !== 1 || run.integrityStatus !== 'pass').length;
  const candidateAssessment = sectionMismatchCount > manifest.tolerances.sectionMismatchCount || globalTopologyMismatchCount > manifest.tolerances.globalTopologyMismatchCount ? 'fail' : 'pass';

  let diagnosticRow = sectionSweep[0];
  for (const row of sectionSweep) {
    const score = Math.abs(row.candidateLoopCount - row.truthLoopCount)
      + row.openComponentCount + row.branchPointCount;
    const selectedScore = Math.abs(diagnosticRow.candidateLoopCount - diagnosticRow.truthLoopCount)
      + diagnosticRow.openComponentCount + diagnosticRow.branchPointCount;
    if (score > selectedScore
      || (score === selectedScore && row.annularThicknessCells < diagnosticRow.annularThicknessCells)) {
      diagnosticRow = row;
    }
  }
  const diagnosticBase = phaseReports[diagnosticRow.phaseIndex];
  const diagnosticSection = createTopologySectionAtCoordinate(
    diagnosticBase.evidence.section,
    diagnosticBase.evidence.trianglePositions,
    diagnosticRow.coordinate,
  );
  diagnosticSection.reportCoordinate = diagnosticSection.coordinate;

  const manifestHash = hashJson(manifest);
  const assessmentWarnings = [
    ...(sectionMismatchCount > manifest.tolerances.sectionMismatchCount ? [`${sectionMismatchCount} of ${sectionSweep.length} axial sections differ from analytic topology.`] : []),
    ...(globalTopologyMismatchCount > 0 ? [`${globalTopologyMismatchCount} of ${phaseRuns.length} source tunnel runs fail the global topology contract.`] : []),
  ];
  const bandSummaries = p.annularThicknessCells.map((thicknessCells) => {
    const rows = sectionSweep.filter((row) => row.annularThicknessCells === thicknessCells);
    return {
      annularThicknessCells: thicknessCells,
      sectionCount: rows.length,
      mismatchCount: rows.filter((row) => row.mismatch).length,
      extraLoopCount: rows.reduce((sum, row) => sum + row.extraLoopCount, 0),
      missingLoopCount: rows.reduce((sum, row) => sum + row.missingLoopCount, 0),
      maximumCandidateLoopCount: Math.max(0, ...rows.map((row) => row.candidateLoopCount)),
    };
  });
  return {
    schemaVersion: 1,
    reportId: `top-005-${manifestHash}`,
    manifest: cloneTop005Manifest(manifest),
    manifestHash,
    status: 'pass',
    assessment: candidateAssessment,
    durationMs: performance.now() - started,
    invariantViolations: [],
    failures: [...(globalTopologyMismatchCount > manifest.tolerances.globalTopologyMismatchCount ? ['F-003'] : []), ...(sectionMismatchCount > manifest.tolerances.sectionMismatchCount ? ['F-026'] : [])],
    metrics: {
      phaseCount: phaseRuns.length,
      sectionCount: sectionSweep.length,
      sectionMismatchCount,
      sectionMismatchFraction: sectionSweep.length ? sectionMismatchCount / sectionSweep.length : 0,
      globalTopologyMismatchCount,
      maximumExtraLoopCount,
      maximumMissingLoopCount,
      maximumOpenComponentCount,
      maximumBranchPointCount,
      minimumTestedAnnularThicknessCells: Math.min(...p.annularThicknessCells),
      maximumTestedAnnularThicknessCells: Math.max(...p.annularThicknessCells),
      connectedComponentCount: diagnosticBase.metrics.connectedComponentCount,
      eulerCharacteristic: diagnosticBase.metrics.eulerCharacteristic,
      genus: diagnosticBase.metrics.genus,
      triangleCount: diagnosticBase.metrics.triangleCount,
      boundaryEdgeCount: diagnosticBase.metrics.boundaryEdgeCount,
      nonManifoldEdgeCount: diagnosticBase.metrics.nonManifoldEdgeCount,
    },
    steps: [
      { id: 'phase-suite', label: 'Build the same tunnel at several grid phases', durationMs: 0, status: 'complete', detail: `${phaseRuns.length} deterministic scalar-grid phases.` },
      { id: 'axial-sections', label: 'Intersect both tunnel ends at controlled annular thickness', durationMs: 0, status: 'complete', detail: `${sectionSweep.length} analytic-versus-mesh section comparisons.` },
    ],
    evidence: {
      trianglePositions: diagnosticBase.evidence.trianglePositions,
      section: diagnosticSection,
      sectionSweep,
      bandSummaries,
      phaseRuns,
      assessmentWarnings,
      metadata: {
        truthType: 'tunneled-sphere',
        radius: p.radius,
        tunnelRadius: diagnosticBase.metrics.tunnelRadius,
        halfExtent: diagnosticBase.evidence.metadata.halfExtent,
        cellResolution: p.cellResolution,
        cellSize: diagnosticBase.metrics.cellSize,
        selectedPhaseIndex: diagnosticRow.phaseIndex,
        selectedAnnularThicknessCells: diagnosticRow.annularThicknessCells,
        selectedSide: diagnosticRow.side,
      },
    },
  };
};
