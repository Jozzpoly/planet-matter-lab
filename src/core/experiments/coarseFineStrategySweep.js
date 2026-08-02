// @ts-check

import { IndependentScalarChunk } from '../chunks/IndependentScalarChunk.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';
import { analyzeMeshTopology } from '../surface/meshTopology.js';
import { measureSphereNormalError, measureTriangleSoup, measureTruthDistance } from '../surface/meshMetrics.js';
import { concatenateTriangleSoups, collectBoundarySegmentsAtPlane } from '../surface/interfaceMetrics.js';
import { buildAngularZipperBridge } from '../surface/angularZipperBridge.js';
import { FINE_RESOLUTIONS, GRID_PHASES } from './coarseFineBaseline.js';

const RADIUS = 10;
const HALF_EXTENT = 14;
const sphere = (point) => Math.hypot(point.x, point.y, point.z) - RADIUS;
const analyticArea = 4 * Math.PI * RADIUS ** 2;
const analyticVolume = (4 / 3) * Math.PI * RADIUS ** 3;
const PLANAR_BRIDGE_NORMAL_LIMIT_RADIANS = 15 * Math.PI / 180;

const buildGrids = (fineResolution, phase) => {
  const fineCellSize = (2 * HALF_EXTENT) / fineResolution;
  const coarseResolution = fineResolution / 2;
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
    cellSize: 2 * fineCellSize,
    offsetFractions: phase.map((value) => value / 2),
    sampler: sphere,
  });
  return { fine, coarse, fineCellSize, coarseResolution };
};

const topologyAndGeometry = (positions, tolerance) => {
  const topology = analyzeMeshTopology(positions, tolerance);
  const geometry = measureTriangleSoup(positions);
  return {
    triangleCount: geometry.triangleCount,
    boundaryEdgeCount: topology.boundaryEdgeCount,
    nonManifoldEdgeCount: topology.nonManifoldEdgeCount,
    connectedComponentCount: topology.connectedComponentCount,
    surfaceArea: geometry.surfaceArea,
    volume: geometry.volume,
    relativeSurfaceAreaError: Math.abs(geometry.surfaceArea - analyticArea) / analyticArea,
    relativeVolumeError: Math.abs(geometry.volume - analyticVolume) / analyticVolume,
  };
};

const extractHalves = ({ fineResolution, phase, coarseLayersRefined = 0 }) => {
  const { fine, coarse, fineCellSize, coarseResolution } = buildGrids(fineResolution, phase);
  const fineSplit = fineResolution / 2 + 2 * coarseLayersRefined;
  const coarseSplit = coarseResolution / 2 + coarseLayersRefined;
  const planeCoordinate = -HALF_EXTENT + (fineSplit + phase[0]) * fineCellSize;
  const fineHalf = extractMarchingTetrahedraRegion(fine, {
    min: [0, 0, 0],
    max: [fineSplit, fineResolution, fineResolution],
  }).positions;
  const coarseHalf = coarseSplit < coarseResolution
    ? extractMarchingTetrahedraRegion(coarse, {
      min: [coarseSplit, 0, 0],
      max: [coarseResolution, coarseResolution, coarseResolution],
    }).positions
    : new Float32Array();
  const tolerance = fineCellSize * 1e-6;
  return {
    fineHalf,
    coarseHalf,
    fineCellSize,
    coarseResolution,
    fineSplit,
    planeCoordinate,
    tolerance,
    fineSegments: collectBoundarySegmentsAtPlane(fineHalf, { coordinate: planeCoordinate, tolerance }),
    coarseSegments: coarseHalf.length
      ? collectBoundarySegmentsAtPlane(coarseHalf, { coordinate: planeCoordinate, tolerance })
      : [],
  };
};

export const runAngularZipperScenario = ({ fineResolution, phase }) => {
  const scene = extractHalves({ fineResolution, phase });
  const bridge = buildAngularZipperBridge(scene.fineSegments, scene.coarseSegments);
  const combined = concatenateTriangleSoups(scene.fineHalf, scene.coarseHalf, bridge);
  const combinedMetrics = topologyAndGeometry(combined, scene.tolerance);
  const bridgeGeometry = measureTriangleSoup(bridge);
  const bridgeNormalError = measureSphereNormalError(bridge);
  const bridgeTruthDistance = measureTruthDistance(bridge, sphere);
  const topologyPass = combinedMetrics.boundaryEdgeCount === 0
    && combinedMetrics.nonManifoldEdgeCount === 0
    && combinedMetrics.connectedComponentCount === 1;
  const bridgeNormalPass = bridgeNormalError.meanAreaWeightedAngleRadians <= PLANAR_BRIDGE_NORMAL_LIMIT_RADIANS;
  return {
    fineResolution,
    phase: [...phase],
    fineInterfaceSegmentCount: scene.fineSegments.length,
    coarseInterfaceSegmentCount: scene.coarseSegments.length,
    bridgeTriangleCount: bridge.length / 9,
    bridgeSurfaceArea: bridgeGeometry.surfaceArea,
    bridgeMaximumTruthDistanceCells: bridgeTruthDistance.maxAbsolute / scene.fineCellSize,
    bridgeRmsTruthDistanceCells: bridgeTruthDistance.rms / scene.fineCellSize,
    bridgeMaximumNormalErrorRadians: bridgeNormalError.maxAngleRadians,
    bridgeMeanNormalErrorRadians: bridgeNormalError.meanAreaWeightedAngleRadians,
    bridgeNormalPass,
    ...combinedMetrics,
    topologyPass,
    candidatePass: topologyPass && bridgeNormalPass,
  };
};

export const runRefinementRetreatScenario = ({ fineResolution, phase }) => {
  const maximumLayers = fineResolution / 4;
  const rows = [];
  for (let coarseLayersRefined = 0; coarseLayersRefined <= maximumLayers; coarseLayersRefined += 1) {
    const scene = extractHalves({ fineResolution, phase, coarseLayersRefined });
    const combined = concatenateTriangleSoups(scene.fineHalf, scene.coarseHalf);
    const metrics = topologyAndGeometry(combined, scene.tolerance);
    const row = {
      coarseLayersRefined,
      transitionPlane: scene.planeCoordinate,
      physicalRefinementWidth: 2 * coarseLayersRefined * scene.fineCellSize,
      refinedXFraction: scene.fineSplit / fineResolution,
      fineTriangleCount: scene.fineHalf.length / 9,
      coarseTriangleCount: scene.coarseHalf.length / 9,
      fineInterfaceSegmentCount: scene.fineSegments.length,
      coarseInterfaceSegmentCount: scene.coarseSegments.length,
      ...metrics,
      activeSurfaceTransition: scene.fineSegments.length > 0 || scene.coarseSegments.length > 0,
      semanticPass: metrics.boundaryEdgeCount === 0
        && metrics.nonManifoldEdgeCount === 0
        && metrics.connectedComponentCount === 1
        && scene.coarseHalf.length > 0,
    };
    rows.push(row);
    if (metrics.boundaryEdgeCount === 0 && metrics.connectedComponentCount === 1) break;
  }
  const firstClosed = rows.find((row) => row.boundaryEdgeCount === 0 && row.connectedComponentCount === 1) ?? null;
  return {
    fineResolution,
    phase: [...phase],
    rows,
    activeTransitionPassCount: rows.filter((row) => row.activeSurfaceTransition && row.semanticPass).length,
    firstClosed,
  };
};

export const runCoarseFineStrategySweep = () => {
  const scenarios = FINE_RESOLUTIONS.flatMap((fineResolution) => GRID_PHASES.map((phase) => ({ fineResolution, phase })));
  const zipper = scenarios.map(runAngularZipperScenario);
  const refinementDetailed = scenarios.map(runRefinementRetreatScenario);
  const refinement = refinementDetailed.map((scenario) => {
    const lastActive = [...scenario.rows].reverse().find((entry) => entry.coarseTriangleCount > 0);
    return {
      fineResolution: scenario.fineResolution,
      phase: scenario.phase,
      activeTransitionPassCount: scenario.activeTransitionPassCount,
      allActiveTransitionsOpen: scenario.rows.filter((row) => row.coarseTriangleCount > 0).every((row) => row.boundaryEdgeCount > 0 && row.connectedComponentCount === 2),
      minimumActiveBoundaryEdgeCount: Math.min(...scenario.rows.filter((row) => row.coarseTriangleCount > 0).map((row) => row.boundaryEdgeCount)),
      initialBoundaryEdgeCount: scenario.rows[0].boundaryEdgeCount,
      lastActiveBoundaryEdgeCount: lastActive.boundaryEdgeCount,
      lastActiveCoarseTriangleCount: lastActive.coarseTriangleCount,
      layersUntilClosed: scenario.firstClosed.coarseLayersRefined,
      firstClosedTransitionPlane: scenario.firstClosed.transitionPlane,
      physicalRefinementWidth: scenario.firstClosed.physicalRefinementWidth,
      refinedXFraction: scenario.firstClosed.refinedXFraction,
      firstClosedCoarseTriangleCount: scenario.firstClosed.coarseTriangleCount,
    };
  });
  return {
    schemaVersion: 1,
    suiteId: 'COARSE-FINE-STRATEGY-CONTROLS',
    suiteVersion: 1,
    zipper: zipper.map((row) => ({
      fineResolution: row.fineResolution,
      phase: row.phase,
      bridgeTriangleCount: row.bridgeTriangleCount,
      boundaryEdgeCount: row.boundaryEdgeCount,
      nonManifoldEdgeCount: row.nonManifoldEdgeCount,
      connectedComponentCount: row.connectedComponentCount,
      relativeSurfaceAreaError: row.relativeSurfaceAreaError,
      relativeVolumeError: row.relativeVolumeError,
      bridgeMaximumTruthDistanceCells: row.bridgeMaximumTruthDistanceCells,
      bridgeMeanNormalErrorRadians: row.bridgeMeanNormalErrorRadians,
      bridgeNormalPass: row.bridgeNormalPass,
      topologyPass: row.topologyPass,
      candidatePass: row.candidatePass,
    })),
    refinement,
    summary: {
      scenarioCount: scenarios.length,
      zipperBoundaryClosedCount: zipper.filter((row) => row.boundaryEdgeCount === 0).length,
      zipperSingleComponentCount: zipper.filter((row) => row.connectedComponentCount === 1).length,
      zipperTopologyPassCount: zipper.filter((row) => row.topologyPass).length,
      zipperNonManifoldScenarioCount: zipper.filter((row) => row.nonManifoldEdgeCount > 0).length,
      zipperNormalPassCount: zipper.filter((row) => row.bridgeNormalPass).length,
      zipperCandidatePassCount: zipper.filter((row) => row.candidatePass).length,
      minimumBridgeMeanNormalErrorRadians: Math.min(...zipper.map((row) => row.bridgeMeanNormalErrorRadians)),
      maximumBridgeMeanNormalErrorRadians: Math.max(...zipper.map((row) => row.bridgeMeanNormalErrorRadians)),
      refinementActiveTransitionPassCount: refinement.reduce((sum, scenario) => sum + scenario.activeTransitionPassCount, 0),
      refinementClosedAfterRemovingCoarseSurfaceCount: refinement.filter((scenario) => scenario.firstClosedCoarseTriangleCount === 0).length,
      minimumClosedRefinedXFraction: Math.min(...refinement.map((scenario) => scenario.refinedXFraction ?? Infinity)),
      minimumPhysicalRefinementWidth: Math.min(...refinement.map((scenario) => scenario.physicalRefinementWidth ?? Infinity)),
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: 'fail',
      interpretation: 'A planar angular zipper may close boundary loops, but it is a skirt-like cover whose normals are grossly inconsistent with the analytic surface and whose topology also fails under phase variation. Refining coarse boundary layers never repairs an active-surface transition; it only succeeds after the transition plane leaves the surface and the coarse side contributes no triangles.',
    },
  };
};
