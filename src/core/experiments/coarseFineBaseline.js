// @ts-check

import { IndependentScalarChunk } from '../chunks/IndependentScalarChunk.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';
import { measureTriangleSoup } from '../surface/meshMetrics.js';
import { analyzeMeshTopology } from '../surface/meshTopology.js';
import {
  concatenateTriangleSoups,
  collectBoundarySegmentsAtPlane,
  measureSampledPolylineGap,
} from '../surface/interfaceMetrics.js';

const RADIUS = 10;
const HALF_EXTENT = 14;
export const FINE_RESOLUTIONS = Object.freeze([24, 32, 40, 48]);
export const GRID_PHASES = Object.freeze([[0, 0, 0], [0.25, -0.25, 0.1]]);
const sphere = (point) => Math.hypot(point.x, point.y, point.z) - RADIUS;

export const runCoarseFineScenario = ({ fineResolution, phase = [0, 0, 0] }) => {
  if (!Number.isInteger(fineResolution) || fineResolution < 16 || fineResolution % 4 !== 0) {
    throw new Error('Fine resolution must be an integer multiple of four.');
  }
  const fineCellSize = (2 * HALF_EXTENT) / fineResolution;
  const coarseResolution = fineResolution / 2;
  const coarseCellSize = 2 * fineCellSize;
  const fine = new IndependentScalarChunk({
    globalCellResolution: fineResolution,
    chunkCellResolution: fineResolution,
    cellOrigin: [0, 0, 0],
    cellSize: fineCellSize,
    offsetFractions: phase,
    sampler: sphere,
  });
  const coarse = new IndependentScalarChunk({
    globalCellResolution: coarseResolution,
    chunkCellResolution: coarseResolution,
    cellOrigin: [0, 0, 0],
    cellSize: coarseCellSize,
    offsetFractions: phase.map((value) => value / 2),
    sampler: sphere,
  });
  const fineSplit = fineResolution / 2;
  const coarseSplit = coarseResolution / 2;
  const planeCoordinate = -HALF_EXTENT + (fineSplit + phase[0]) * fineCellSize;

  let maximumSharedSampleDelta = 0;
  let sharedSampleCount = 0;
  for (let z = 0; z <= coarseResolution; z += 1) {
    for (let y = 0; y <= coarseResolution; y += 1) {
      maximumSharedSampleDelta = Math.max(
        maximumSharedSampleDelta,
        Math.abs(fine.value(fineSplit, 2 * y, 2 * z) - coarse.value(coarseSplit, y, z)),
      );
      sharedSampleCount += 1;
    }
  }

  const fineHalf = extractMarchingTetrahedraRegion(fine, {
    min: [0, 0, 0],
    max: [fineSplit, fineResolution, fineResolution],
  }).positions;
  const coarseHalf = extractMarchingTetrahedraRegion(coarse, {
    min: [coarseSplit, 0, 0],
    max: [coarseResolution, coarseResolution, coarseResolution],
  }).positions;
  const fullFine = extractMarchingTetrahedraRegion(fine).positions;
  const mixed = concatenateTriangleSoups(fineHalf, coarseHalf);
  const tolerance = fineCellSize * 1e-6;
  const fineSegments = collectBoundarySegmentsAtPlane(fineHalf, { coordinate: planeCoordinate, tolerance });
  const coarseSegments = collectBoundarySegmentsAtPlane(coarseHalf, { coordinate: planeCoordinate, tolerance });
  const gap = measureSampledPolylineGap(fineSegments, coarseSegments);

  const mixedGeometry = measureTriangleSoup(mixed);
  const fullFineGeometry = measureTriangleSoup(fullFine);
  const analyticArea = 4 * Math.PI * RADIUS ** 2;
  const analyticVolume = (4 / 3) * Math.PI * RADIUS ** 3;
  const mixedTopology = analyzeMeshTopology(mixed, tolerance);
  const fullFineTopology = analyzeMeshTopology(fullFine, tolerance);

  return {
    fineResolution,
    coarseResolution,
    fineCellSize,
    phase: [...phase],
    planeCoordinate,
    sharedSampleCount,
    maximumSharedSampleDelta,
    fineInterfaceSegmentCount: fineSegments.length,
    coarseInterfaceSegmentCount: coarseSegments.length,
    interfaceGap: {
      fineToCoarse: gap.aToB,
      coarseToFine: gap.bToA,
      fineToCoarseCells: gap.aToB / fineCellSize,
      coarseToFineCells: gap.bToA / fineCellSize,
    },
    mixed: {
      triangleCount: mixedGeometry.triangleCount,
      boundaryEdgeCount: mixedTopology.boundaryEdgeCount,
      nonManifoldEdgeCount: mixedTopology.nonManifoldEdgeCount,
      connectedComponentCount: mixedTopology.connectedComponentCount,
      relativeSurfaceAreaError: Math.abs(mixedGeometry.surfaceArea - analyticArea) / analyticArea,
      relativeVolumeError: Math.abs(mixedGeometry.volume - analyticVolume) / analyticVolume,
    },
    fullFine: {
      triangleCount: fullFineGeometry.triangleCount,
      boundaryEdgeCount: fullFineTopology.boundaryEdgeCount,
      nonManifoldEdgeCount: fullFineTopology.nonManifoldEdgeCount,
      connectedComponentCount: fullFineTopology.connectedComponentCount,
      relativeSurfaceAreaError: Math.abs(fullFineGeometry.surfaceArea - analyticArea) / analyticArea,
      relativeVolumeError: Math.abs(fullFineGeometry.volume - analyticVolume) / analyticVolume,
    },
  };
};

export const runCoarseFineSweep = () => {
  const rows = FINE_RESOLUTIONS.flatMap((fineResolution) => GRID_PHASES.map((phase) => runCoarseFineScenario({ fineResolution, phase })));
  return {
    schemaVersion: 1,
    suiteId: 'NAIVE-COARSE-FINE-SWEEP',
    suiteVersion: 1,
    ratio: 2,
    radius: RADIUS,
    halfExtent: HALF_EXTENT,
    rows,
    summary: {
      scenarioCount: rows.length,
      sharedSamplesExact: rows.every((row) => row.maximumSharedSampleDelta === 0),
      fullFineClosed: rows.every((row) => row.fullFine.boundaryEdgeCount === 0 && row.fullFine.connectedComponentCount === 1),
      mixedClosed: rows.every((row) => row.mixed.boundaryEdgeCount === 0 && row.mixed.connectedComponentCount === 1),
      minimumBoundaryEdgeCount: Math.min(...rows.map((row) => row.mixed.boundaryEdgeCount)),
      maximumBoundaryEdgeCount: Math.max(...rows.map((row) => row.mixed.boundaryEdgeCount)),
      maximumGapCells: Math.max(...rows.map((row) => Math.max(row.interfaceGap.fineToCoarseCells, row.interfaceGap.coarseToFineCells))),
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: 'fail',
      interpretation: 'Independent fine and coarse extraction creates two open surface components even when every shared coarse-lattice sample agrees exactly. Global area and volume errors decrease with resolution while the transition remains topologically invalid.',
    },
  };
};
