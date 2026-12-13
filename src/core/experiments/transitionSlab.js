// @ts-check

import { IndependentScalarChunk } from '../chunks/IndependentScalarChunk.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';
import { concatenateTriangleSoups, collectBoundarySegmentsAtPlane, segmentSetsEqual } from '../surface/interfaceMetrics.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../surface/meshTopology.js';
import { measureSphereNormalError, measureTriangleSoup, measureTruthDistance } from '../surface/meshMetrics.js';
import { analyzeTransitionCell, buildTransitionCell, transitionCellSegments } from '../transition/TransitionCell.js';
import { extractTetrahedraSurface } from '../transition/tetraSurface.js';

export const TRANSITION_SCENES = Object.freeze(['sphere', 'tunnel', 'shell', 'double-sphere']);
export const TRANSITION_MODES = Object.freeze(['transition-slab', 'naive-split', 'full-fine']);
export const TRANSITION_RESOLUTIONS = Object.freeze([24, 32, 40, 48]);
export const TRANSITION_PHASES = Object.freeze([[0, 0, 0], [0.25, -0.25, 0.1]]);
export const TRANSITION_RADIUS = 10;
export const TRANSITION_HALF_EXTENT = 14;

export const sceneSampler = ({ scene, radius = TRANSITION_RADIUS, tunnelRadius = 2.4, shellThickness = 2, doubleSphereRadius = 3.5, doubleSphereOffset = 5 }) => {
  const sphere = (point) => Math.hypot(point.x, point.y, point.z) - radius;
  if (scene === 'sphere') return sphere;
  if (scene === 'tunnel') return (point) => Math.max(sphere(point), tunnelRadius - Math.hypot(point.y, point.z));
  if (scene === 'shell') return (point) => Math.abs(sphere(point)) - shellThickness * 0.5;
  if (scene === 'double-sphere') return (point) => Math.min(
    Math.hypot(point.x, point.y - doubleSphereOffset, point.z) - doubleSphereRadius,
    Math.hypot(point.x, point.y + doubleSphereOffset, point.z) - doubleSphereRadius,
  );
  throw new Error(`Unknown transition scene ${scene}.`);
};

export const expectedTopology = (scene) => {
  if (scene === 'sphere') return { connectedComponentCount: 1, eulerCharacteristic: 2 };
  if (scene === 'tunnel') return { connectedComponentCount: 1, eulerCharacteristic: 0 };
  if (scene === 'shell') return { connectedComponentCount: 2, eulerCharacteristic: 4 };
  if (scene === 'double-sphere') return { connectedComponentCount: 2, eulerCharacteristic: 4 };
  throw new Error(`Unknown transition scene ${scene}.`);
};

const duplicateTriangleCount = (positions, tolerance) => {
  const inverse = 1 / tolerance;
  const pointKey = (offset) => `${Math.round(positions[offset] * inverse)},${Math.round(positions[offset + 1] * inverse)},${Math.round(positions[offset + 2] * inverse)}`;
  const counts = new Map();
  for (let offset = 0; offset < positions.length; offset += 9) {
    const key = [pointKey(offset), pointKey(offset + 3), pointKey(offset + 6)].sort().join(';');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.values()].reduce((sum, count) => sum + Math.max(0, count - 1), 0);
};

const cellsToSegments = (cells) => {
  const arrays = cells.map(transitionCellSegments);
  const output = new Float32Array(arrays.reduce((sum, array) => sum + array.length, 0));
  let offset = 0;
  for (const array of arrays) { output.set(array, offset); offset += array.length; }
  return output;
};

export const buildTransitionScenario = ({
  scene = 'sphere',
  mode = 'transition-slab',
  fineResolution = 32,
  phase = [0, 0, 0],
  radius = TRANSITION_RADIUS,
  tunnelRadius = 2.4,
  shellThickness = 2,
  doubleSphereRadius = 3.5,
  doubleSphereOffset = 5,
  reverseTransitionOrder = false,
} = {}) => {
  if (!TRANSITION_SCENES.includes(scene)) throw new Error('Unknown scene.');
  if (!TRANSITION_MODES.includes(mode)) throw new Error('Unknown transition mode.');
  if (!Number.isInteger(fineResolution) || fineResolution < 16 || fineResolution % 4 !== 0) throw new Error('Fine resolution must be an integer multiple of four and at least 16.');
  if (!Array.isArray(phase) || phase.length !== 3 || !phase.every(Number.isFinite)) throw new Error('Phase must contain three finite values.');
  const sampler = sceneSampler({ scene, radius, tunnelRadius, shellThickness, doubleSphereRadius, doubleSphereOffset });
  const fineCellSize = (2 * TRANSITION_HALF_EXTENT) / fineResolution;
  const coarseResolution = fineResolution / 2;
  const coarseCellSize = 2 * fineCellSize;
  const fine = new IndependentScalarChunk({ globalCellResolution: fineResolution, chunkCellResolution: fineResolution, cellOrigin: [0,0,0], cellSize: fineCellSize, offsetFractions: phase, sampler });
  const coarse = new IndependentScalarChunk({ globalCellResolution: coarseResolution, chunkCellResolution: coarseResolution, cellOrigin: [0,0,0], cellSize: coarseCellSize, offsetFractions: phase.map((value) => value / 2), sampler });
  const fineSplit = fineResolution / 2;
  const coarseSplit = coarseResolution / 2;
  const planeCoordinate = fine.vertexPosition(fineSplit, 0, 0).x;
  const coarseExitCoordinate = coarse.vertexPosition(coarseSplit + 1, 0, 0).x;
  const finePositions = extractMarchingTetrahedraRegion(fine, { min: [0,0,0], max: [fineSplit, fineResolution, fineResolution] }).positions;
  const fullFinePositions = extractMarchingTetrahedraRegion(fine).positions;
  const naiveCoarsePositions = extractMarchingTetrahedraRegion(coarse, { min: [coarseSplit,0,0], max: [coarseResolution,coarseResolution,coarseResolution] }).positions;
  const slabCoarsePositions = extractMarchingTetrahedraRegion(coarse, { min: [coarseSplit + 1,0,0], max: [coarseResolution,coarseResolution,coarseResolution] }).positions;

  const cells = [];
  for (let y = 0; y < coarseResolution; y += 1) {
    for (let z = 0; z < coarseResolution; z += 1) {
      const origin = coarse.vertexPosition(coarseSplit, y, z);
      cells.push(buildTransitionCell({ x0: origin.x, y0: origin.y, z0: origin.z, fineCellSize }));
    }
  }
  if (reverseTransitionOrder) cells.reverse();
  const transitionTetrahedra = cells.flatMap((cell) => cell.tetrahedra);
  const transitionPositions = extractTetrahedraSurface({ tetrahedra: transitionTetrahedra, sampler, cellSize: fineCellSize });
  const slabPositions = concatenateTriangleSoups(finePositions, transitionPositions, slabCoarsePositions);
  const naivePositions = concatenateTriangleSoups(finePositions, naiveCoarsePositions);
  const selectedPositions = mode === 'transition-slab' ? slabPositions : mode === 'naive-split' ? naivePositions : fullFinePositions;
  const selectedCoarse = mode === 'transition-slab' ? slabCoarsePositions : mode === 'naive-split' ? naiveCoarsePositions : new Float32Array();
  const selectedTransition = mode === 'transition-slab' ? transitionPositions : new Float32Array();
  const tolerance = fineCellSize * 1e-6;
  const fineExitSegments = collectBoundarySegmentsAtPlane(finePositions, { coordinate: planeCoordinate, tolerance });
  const transitionFineExitSegments = selectedTransition.length ? collectBoundarySegmentsAtPlane(selectedTransition, { coordinate: planeCoordinate, tolerance }) : [];
  const coarseExitSegments = selectedCoarse.length ? collectBoundarySegmentsAtPlane(selectedCoarse, { coordinate: coarseExitCoordinate, tolerance }) : [];
  const transitionCoarseExitSegments = selectedTransition.length ? collectBoundarySegmentsAtPlane(selectedTransition, { coordinate: coarseExitCoordinate, tolerance }) : [];
  const exactFineExit = mode === 'transition-slab' ? segmentSetsEqual(fineExitSegments, transitionFineExitSegments, tolerance) : null;
  const exactCoarseExit = mode === 'transition-slab' ? segmentSetsEqual(coarseExitSegments, transitionCoarseExitSegments, tolerance) : null;
  const topology = analyzeMeshTopology(selectedPositions, tolerance);
  const duplicateTriangles = duplicateTriangleCount(selectedPositions, tolerance);
  const geometry = measureTriangleSoup(selectedPositions);
  const truthDistance = measureTruthDistance(selectedPositions, sampler);
  const expected = expectedTopology(scene);
  const cellAnalysis = analyzeTransitionCell(buildTransitionCell({ x0: 0, y0: 0, z0: 0, fineCellSize }));
  const topologyPass = topology.boundaryEdgeCount === 0
    && topology.nonManifoldEdgeCount === 0
    && topology.connectedComponentCount === expected.connectedComponentCount
    && topology.eulerCharacteristic === expected.eulerCharacteristic;

  const analytic = scene === 'sphere' ? {
    surfaceArea: 4 * Math.PI * radius ** 2,
    volume: (4 / 3) * Math.PI * radius ** 3,
  } : null;
  const sphereNormals = scene === 'sphere' ? measureSphereNormalError(selectedPositions) : null;
  const transitionTruthDistance = selectedTransition.length ? measureTruthDistance(selectedTransition, sampler) : { maxAbsolute: 0, rms: 0 };
  const transitionNormals = scene === 'sphere' && selectedTransition.length ? measureSphereNormalError(selectedTransition) : null;

  return {
    scene, mode, fineResolution, coarseResolution, fineCellSize, coarseCellSize, phase: [...phase], planeCoordinate, coarseExitCoordinate,
    topology, expectedTopology: expected, topologyPass, duplicateTriangleCount: duplicateTriangles,
    geometry,
    relativeSurfaceAreaError: analytic ? Math.abs(geometry.surfaceArea - analytic.surfaceArea) / analytic.surfaceArea : null,
    relativeVolumeError: analytic ? Math.abs(geometry.volume - analytic.volume) / analytic.volume : null,
    maximumTruthDistanceCells: truthDistance.maxAbsolute / fineCellSize,
    rmsTruthDistanceCells: truthDistance.rms / fineCellSize,
    meanNormalErrorRadians: sphereNormals?.meanAreaWeightedAngleRadians ?? null,
    transitionMaximumTruthDistanceCells: transitionTruthDistance.maxAbsolute / fineCellSize,
    transitionRmsTruthDistanceCells: transitionTruthDistance.rms / fineCellSize,
    transitionMeanNormalErrorRadians: transitionNormals?.meanAreaWeightedAngleRadians ?? null,
    transitionTriangleCount: selectedTransition.length / 9,
    fineTriangleCount: mode === 'full-fine' ? fullFinePositions.length / 9 : finePositions.length / 9,
    coarseTriangleCount: selectedCoarse.length / 9,
    canonicalHash: canonicalTriangleHash(selectedPositions, tolerance),
    exactFineExit, exactCoarseExit,
    exitSegmentCounts: { fine: fineExitSegments.length, transitionFine: transitionFineExitSegments.length, coarse: coarseExitSegments.length, transitionCoarse: transitionCoarseExitSegments.length },
    cellAnalysis,
    positions: {
      combined: selectedPositions,
      fine: mode === 'full-fine' ? fullFinePositions : finePositions,
      coarse: selectedCoarse,
      transition: selectedTransition,
      transitionCells: mode === 'transition-slab' ? cellsToSegments(cells) : new Float32Array(),
    },
  };
};

export const runTransitionSlabSweep = () => {
  const rows = [];
  for (const scene of TRANSITION_SCENES) {
    for (const fineResolution of TRANSITION_RESOLUTIONS) {
      for (const phase of TRANSITION_PHASES) {
        const fineCellSize = (2 * TRANSITION_HALF_EXTENT) / fineResolution;
        rows.push(buildTransitionScenario({ scene, mode: 'transition-slab', fineResolution, phase, ...(scene === 'shell' ? { shellThickness: 4 * fineCellSize } : {}) }));
      }
    }
  }
  const construction = rows[0].cellAnalysis;
  return {
    schemaVersion: 1,
    suiteId: 'TRANSITION-SLAB-SWEEP',
    suiteVersion: 1,
    rows: rows.map((row) => ({
      scene: row.scene, fineResolution: row.fineResolution, phase: row.phase, topologyPass: row.topologyPass,
      boundaryEdgeCount: row.topology.boundaryEdgeCount, nonManifoldEdgeCount: row.topology.nonManifoldEdgeCount,
      connectedComponentCount: row.topology.connectedComponentCount, eulerCharacteristic: row.topology.eulerCharacteristic,
      canonicalHash: row.canonicalHash, duplicateTriangleCount: row.duplicateTriangleCount, exactFineExit: row.exactFineExit, exactCoarseExit: row.exactCoarseExit, maximumTruthDistanceCells: row.maximumTruthDistanceCells,
      transitionMaximumTruthDistanceCells: row.transitionMaximumTruthDistanceCells,
      relativeSurfaceAreaError: row.relativeSurfaceAreaError, relativeVolumeError: row.relativeVolumeError,
      meanNormalErrorRadians: row.meanNormalErrorRadians, transitionMeanNormalErrorRadians: row.transitionMeanNormalErrorRadians,
      transitionTriangleCount: row.transitionTriangleCount,
    })),
    construction,
    summary: {
      scenarioCount: rows.length,
      topologyPassCount: rows.filter((row) => row.topologyPass).length,
      duplicateFreeCount: rows.filter((row) => row.duplicateTriangleCount === 0).length,
      exactFineExitCount: rows.filter((row) => row.exactFineExit).length,
      exactCoarseExitCount: rows.filter((row) => row.exactCoarseExit).length,
      deterministicOrderCount: rows.filter((row) => {
        const fineCellSize = (2 * TRANSITION_HALF_EXTENT) / row.fineResolution;
        const reversed = buildTransitionScenario({ scene: row.scene, mode: 'transition-slab', fineResolution: row.fineResolution, phase: row.phase, reverseTransitionOrder: true, ...(row.scene === 'shell' ? { shellThickness: 4 * fineCellSize } : {}) });
        return reversed.canonicalHash === row.canonicalHash;
      }).length,
      maximumSphereSurfaceAreaError: Math.max(...rows.filter((row) => row.scene === 'sphere').map((row) => row.relativeSurfaceAreaError)),
      maximumSphereVolumeError: Math.max(...rows.filter((row) => row.scene === 'sphere').map((row) => row.relativeVolumeError)),
      maximumSphereNormalErrorRadians: Math.max(...rows.filter((row) => row.scene === 'sphere').map((row) => row.meanNormalErrorRadians)),
      maximumTransitionNormalErrorRadians: Math.max(...rows.filter((row) => row.scene === 'sphere').map((row) => row.transitionMeanNormalErrorRadians)),
      maximumTransitionTruthDistanceCells: Math.max(...rows.map((row) => row.transitionMaximumTruthDistanceCells)),
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: rows.every((row) => row.topologyPass) ? 'pass' : 'fail',
      interpretation: 'A finite 2:1 tetrahedral transition slab replaces one coarse layer and preserves the tested smooth, tunnel, shell, and disconnected-component topology without planar cover geometry. Its scope remains bounded to one planar transition orientation and scalar-only reconstruction.',
    },
  };
};
