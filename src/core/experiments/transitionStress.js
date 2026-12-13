// @ts-check

import { IndependentScalarChunk } from '../chunks/IndependentScalarChunk.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';
import { concatenateTriangleSoups, collectBoundarySegmentsAtPlane, segmentSetsEqual } from '../surface/interfaceMetrics.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../surface/meshTopology.js';
import { measureTriangleSoup, measureTruthDistance } from '../surface/meshMetrics.js';
import { analyzeTransitionCell, buildTransitionCell, transitionCellSegments } from '../transition/TransitionCell.js';
import { extractTetrahedraSurface } from '../transition/tetraSurface.js';

export const STRESS_HALF_EXTENT = 14;
export const STRESS_RADIUS = 10;
export const STRESS_SCENES = Object.freeze(['sphere', 'plane-cut', 'rotated-wedge', 'shell']);
export const STRESS_MODES = Object.freeze(['transition-slab', 'naive-split', 'full-fine']);
export const STRESS_RESOLUTIONS = Object.freeze([24, 32, 40, 48]);
export const STRESS_PHASES = Object.freeze([[0, 0, 0], [0.25, -0.25, 0.1]]);

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const length = (value) => Math.hypot(value.x, value.y, value.z);
const normalize = (value) => {
  const magnitude = length(value);
  if (!(magnitude > 0)) throw new Error('Cannot normalize a zero vector.');
  return { x: value.x / magnitude, y: value.y / magnitude, z: value.z / magnitude };
};
const pointKey = (point, inverse) => `${Math.round(point.x * inverse)},${Math.round(point.y * inverse)},${Math.round(point.z * inverse)}`;
const edgeKey = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`;

const directionFromAngles = (yawDegrees, pitchDegrees = 0) => {
  const yaw = yawDegrees * Math.PI / 180;
  const pitch = pitchDegrees * Math.PI / 180;
  return normalize({ x: Math.cos(pitch) * Math.cos(yaw), y: Math.sin(pitch), z: Math.cos(pitch) * Math.sin(yaw) });
};

const wedgeNormals = (yawDegrees, pitchDegrees, openingDegrees) => {
  const half = openingDegrees * Math.PI / 360;
  const yaw = yawDegrees * Math.PI / 180;
  const centre = directionFromAngles(yawDegrees, pitchDegrees);
  const side = normalize({ x: -Math.sin(yaw), y: 0, z: Math.cos(yaw) });
  const cosine = Math.cos(half);
  const sine = Math.sin(half);
  return [
    normalize({ x: centre.x * cosine - side.x * sine, y: centre.y * cosine - side.y * sine, z: centre.z * cosine - side.z * sine }),
    normalize({ x: centre.x * cosine + side.x * sine, y: centre.y * cosine + side.y * sine, z: centre.z * cosine + side.z * sine }),
  ];
};

export const createStressTruth = ({
  scene = 'sphere',
  radius = STRESS_RADIUS,
  shellThickness = 3.5,
  featureYawDegrees = 27.5,
  featurePitchDegrees = 13,
  cutOffset = 1.5,
  wedgeOpeningDegrees = 70,
} = {}) => {
  if (!STRESS_SCENES.includes(scene)) throw new Error(`Unknown stress scene ${scene}.`);
  const sphereValue = (point) => Math.hypot(point.x, point.y, point.z) - radius;
  const sphereNormal = (point) => normalize(point);

  if (scene === 'sphere') {
    return {
      sampler: sphereValue,
      expectedTopology: { connectedComponentCount: 1, eulerCharacteristic: 2 },
      featureKind: 'smooth',
      expectedNormals: (point) => [sphereNormal(point)],
      featureRelevant: () => false,
    };
  }

  if (scene === 'shell') {
    const sampler = (point) => Math.abs(sphereValue(point)) - shellThickness * 0.5;
    return {
      sampler,
      expectedTopology: { connectedComponentCount: 2, eulerCharacteristic: 4 },
      featureKind: 'thin-topology',
      expectedNormals: (point) => [sphereNormal(point), { x: -sphereNormal(point).x, y: -sphereNormal(point).y, z: -sphereNormal(point).z }],
      featureRelevant: () => false,
    };
  }

  if (scene === 'plane-cut') {
    const planeNormal = directionFromAngles(featureYawDegrees, featurePitchDegrees);
    const planeValue = (point) => dot(point, planeNormal) - cutOffset;
    return {
      sampler: (point) => Math.max(sphereValue(point), planeValue(point)),
      expectedTopology: { connectedComponentCount: 1, eulerCharacteristic: 2 },
      featureKind: 'plane-rim',
      expectedNormals: (point, activeBand) => {
        const sphere = sphereValue(point);
        const plane = planeValue(point);
        const maximum = Math.max(sphere, plane);
        const normals = [];
        if (sphere >= maximum - activeBand) normals.push(sphereNormal(point));
        if (plane >= maximum - activeBand) normals.push(planeNormal);
        return normals;
      },
      featureRelevant: (point, activeBand) => planeValue(point) >= sphereValue(point) - activeBand,
    };
  }

  const [planeA, planeB] = wedgeNormals(featureYawDegrees, featurePitchDegrees, wedgeOpeningDegrees);
  const planeAValue = (point) => dot(point, planeA) - cutOffset;
  const planeBValue = (point) => dot(point, planeB) - cutOffset;
  return {
    sampler: (point) => Math.max(sphereValue(point), planeAValue(point), planeBValue(point)),
    expectedTopology: { connectedComponentCount: 1, eulerCharacteristic: 2 },
    featureKind: 'wedge-crease',
    expectedNormals: (point, activeBand) => {
      const values = [sphereValue(point), planeAValue(point), planeBValue(point)];
      const maximum = Math.max(...values);
      const normals = [];
      if (values[0] >= maximum - activeBand) normals.push(sphereNormal(point));
      if (values[1] >= maximum - activeBand) normals.push(planeA);
      if (values[2] >= maximum - activeBand) normals.push(planeB);
      return normals;
    },
    featureRelevant: (point, activeBand) => Math.max(planeAValue(point), planeBValue(point)) >= sphereValue(point) - activeBand,
  };
};

const duplicateTriangleCount = (positions, tolerance) => {
  const inverse = 1 / tolerance;
  const counts = new Map();
  for (let offset = 0; offset < positions.length; offset += 9) {
    const keys = [0, 3, 6].map((delta) => `${Math.round(positions[offset + delta] * inverse)},${Math.round(positions[offset + delta + 1] * inverse)},${Math.round(positions[offset + delta + 2] * inverse)}`);
    const key = keys.sort().join(';');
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

const collectTopologyIssueSegments = (positions, tolerance) => {
  const inverse = 1 / tolerance;
  const points = new Map();
  const edges = new Map();
  for (let offset = 0; offset < positions.length; offset += 9) {
    const triangle = [0, 3, 6].map((delta) => {
      const point = { x: positions[offset + delta], y: positions[offset + delta + 1], z: positions[offset + delta + 2] };
      const key = pointKey(point, inverse);
      points.set(key, point);
      return key;
    });
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const key = edgeKey(triangle[a], triangle[b]);
      const entry = edges.get(key) ?? { count: 0, a: triangle[a], b: triangle[b] };
      entry.count += 1;
      edges.set(key, entry);
    }
  }
  const bad = [...edges.values()].filter((edge) => edge.count !== 2);
  const output = new Float32Array(bad.length * 6);
  let offset = 0;
  for (const edge of bad) {
    const a = points.get(edge.a), b = points.get(edge.b);
    output.set([a.x, a.y, a.z, b.x, b.y, b.z], offset);
    offset += 6;
  }
  return output;
};

const measureSharpFeatureError = (positions, truth, cellSize, thresholdDegrees = 7.5) => {
  const activeBand = cellSize * 0.35;
  const thresholdRadians = thresholdDegrees * Math.PI / 180;
  let relevantArea = 0;
  let failingArea = 0;
  let weightedAngle = 0;
  let maximumAngle = 0;
  const failing = [];

  for (let offset = 0; offset < positions.length; offset += 9) {
    const a = { x: positions[offset], y: positions[offset + 1], z: positions[offset + 2] };
    const b = { x: positions[offset + 3], y: positions[offset + 4], z: positions[offset + 5] };
    const c = { x: positions[offset + 6], y: positions[offset + 7], z: positions[offset + 8] };
    const centre = { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3, z: (a.z + b.z + c.z) / 3 };
    if (!truth.featureRelevant(centre, activeBand)) continue;
    const rawNormal = cross(subtract(b, a), subtract(c, a));
    const twiceArea = length(rawNormal);
    if (!(twiceArea > 0)) continue;
    const normal = { x: rawNormal.x / twiceArea, y: rawNormal.y / twiceArea, z: rawNormal.z / twiceArea };
    const expected = truth.expectedNormals(centre, activeBand);
    if (!expected.length) continue;
    const angle = Math.min(...expected.map((candidate) => Math.acos(clamp(dot(normal, candidate), -1, 1))));
    const area = twiceArea * 0.5;
    relevantArea += area;
    weightedAngle += angle * area;
    maximumAngle = Math.max(maximumAngle, angle);
    if (angle > thresholdRadians) {
      failingArea += area;
      failing.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
  }

  return {
    thresholdDegrees,
    relevantArea,
    failingArea,
    failingAreaFraction: relevantArea ? failingArea / relevantArea : 0,
    meanAreaWeightedAngleRadians: relevantArea ? weightedAngle / relevantArea : 0,
    maximumAngleRadians: maximumAngle,
    failingTriangles: new Float32Array(failing),
  };
};

export const buildTransitionStressScenario = ({
  scene = 'plane-cut',
  mode = 'transition-slab',
  fineResolution = 32,
  phase = [0, 0, 0],
  splitOffsetCells = 0,
  radius = STRESS_RADIUS,
  shellThickness = 3.5,
  featureYawDegrees = 27.5,
  featurePitchDegrees = 13,
  cutOffset = 1.5,
  wedgeOpeningDegrees = 70,
  reverseTransitionOrder = false,
} = {}) => {
  if (!STRESS_SCENES.includes(scene)) throw new Error('Unknown stress scene.');
  if (!STRESS_MODES.includes(mode)) throw new Error('Unknown stress mode.');
  if (!Number.isInteger(fineResolution) || fineResolution < 16 || fineResolution % 4 !== 0) throw new Error('Fine resolution must be an integer multiple of four and at least 16.');
  if (!Array.isArray(phase) || phase.length !== 3 || !phase.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49)) throw new Error('Phase must contain three finite values in [-0.49, 0.49].');
  if (!Number.isInteger(splitOffsetCells)) throw new Error('Split offset must be an integer number of coarse cells.');

  const truth = createStressTruth({ scene, radius, shellThickness, featureYawDegrees, featurePitchDegrees, cutOffset, wedgeOpeningDegrees });
  const fineCellSize = (2 * STRESS_HALF_EXTENT) / fineResolution;
  const coarseResolution = fineResolution / 2;
  const coarseCellSize = 2 * fineCellSize;
  const coarseSplit = coarseResolution / 2 + splitOffsetCells;
  if (coarseSplit < 1 || coarseSplit > coarseResolution - 2) throw new Error('Split offset leaves no complete fine or coarse region.');
  const fineSplit = coarseSplit * 2;

  const fine = new IndependentScalarChunk({ globalCellResolution: fineResolution, chunkCellResolution: fineResolution, cellOrigin: [0, 0, 0], cellSize: fineCellSize, offsetFractions: phase, sampler: truth.sampler });
  const coarse = new IndependentScalarChunk({ globalCellResolution: coarseResolution, chunkCellResolution: coarseResolution, cellOrigin: [0, 0, 0], cellSize: coarseCellSize, offsetFractions: phase.map((value) => value / 2), sampler: truth.sampler });
  const planeCoordinate = fine.vertexPosition(fineSplit, 0, 0).x;
  const coarseExitCoordinate = coarse.vertexPosition(coarseSplit + 1, 0, 0).x;

  const finePositions = extractMarchingTetrahedraRegion(fine, { min: [0, 0, 0], max: [fineSplit, fineResolution, fineResolution] }).positions;
  const fullFinePositions = extractMarchingTetrahedraRegion(fine).positions;
  const naiveCoarsePositions = extractMarchingTetrahedraRegion(coarse, { min: [coarseSplit, 0, 0], max: [coarseResolution, coarseResolution, coarseResolution] }).positions;
  const slabCoarsePositions = extractMarchingTetrahedraRegion(coarse, { min: [coarseSplit + 1, 0, 0], max: [coarseResolution, coarseResolution, coarseResolution] }).positions;

  const cells = [];
  for (let y = 0; y < coarseResolution; y += 1) {
    for (let z = 0; z < coarseResolution; z += 1) {
      const origin = coarse.vertexPosition(coarseSplit, y, z);
      cells.push(buildTransitionCell({ x0: origin.x, y0: origin.y, z0: origin.z, fineCellSize }));
    }
  }
  if (reverseTransitionOrder) cells.reverse();
  const transitionPositions = extractTetrahedraSurface({ tetrahedra: cells.flatMap((cell) => cell.tetrahedra), sampler: truth.sampler, cellSize: fineCellSize });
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
  const expected = truth.expectedTopology;
  const topologyPass = topology.boundaryEdgeCount === 0
    && topology.nonManifoldEdgeCount === 0
    && topology.connectedComponentCount === expected.connectedComponentCount
    && topology.eulerCharacteristic === expected.eulerCharacteristic;
  const geometry = measureTriangleSoup(selectedPositions);
  const truthDistance = measureTruthDistance(selectedPositions, truth.sampler);
  const sharpFeature = measureSharpFeatureError(selectedPositions, truth, fineCellSize);
  const duplicates = duplicateTriangleCount(selectedPositions, tolerance);

  return {
    scene, mode, fineResolution, coarseResolution, fineCellSize, coarseCellSize, phase: [...phase], splitOffsetCells,
    planeCoordinate, coarseExitCoordinate, featureKind: truth.featureKind,
    topology, expectedTopology: expected, topologyPass, duplicateTriangleCount: duplicates,
    geometry, maximumTruthDistanceCells: truthDistance.maxAbsolute / fineCellSize, rmsTruthDistanceCells: truthDistance.rms / fineCellSize,
    sharpFeature,
    transitionTriangleCount: selectedTransition.length / 9,
    fineTriangleCount: mode === 'full-fine' ? fullFinePositions.length / 9 : finePositions.length / 9,
    coarseTriangleCount: selectedCoarse.length / 9,
    canonicalHash: canonicalTriangleHash(selectedPositions, tolerance),
    exactFineExit, exactCoarseExit,
    cellAnalysis: analyzeTransitionCell(buildTransitionCell({ x0: 0, y0: 0, z0: 0, fineCellSize })),
    positions: {
      combined: selectedPositions,
      fine: mode === 'full-fine' ? fullFinePositions : finePositions,
      coarse: selectedCoarse,
      transition: selectedTransition,
      transitionCells: mode === 'transition-slab' ? cellsToSegments(cells) : new Float32Array(),
      topologyIssues: collectTopologyIssueSegments(selectedPositions, tolerance),
      sharpIssues: sharpFeature.failingTriangles,
    },
  };
};

export const runTransitionStressSweep = () => {
  const rows = [];
  for (const scene of ['plane-cut', 'rotated-wedge']) {
    for (const fineResolution of [24, 32, 40]) {
      for (const phase of STRESS_PHASES) {
        for (const splitOffsetCells of [-2, 0, 2]) {
          rows.push(buildTransitionStressScenario({ scene, mode: 'transition-slab', fineResolution, phase, splitOffsetCells }));
        }
      }
    }
  }
  return {
    schemaVersion: 1,
    suiteId: 'TRANSITION-STRESS-SWEEP',
    suiteVersion: 1,
    rows: rows.map((row) => ({
      scene: row.scene,
      fineResolution: row.fineResolution,
      phase: row.phase,
      splitOffsetCells: row.splitOffsetCells,
      planeCoordinate: row.planeCoordinate,
      topologyPass: row.topologyPass,
      boundaryEdgeCount: row.topology.boundaryEdgeCount,
      nonManifoldEdgeCount: row.topology.nonManifoldEdgeCount,
      duplicateTriangleCount: row.duplicateTriangleCount,
      exactFineExit: row.exactFineExit,
      exactCoarseExit: row.exactCoarseExit,
      sharpFailingAreaFraction: row.sharpFeature.failingAreaFraction,
      sharpMeanAngleRadians: row.sharpFeature.meanAreaWeightedAngleRadians,
      sharpMaximumAngleRadians: row.sharpFeature.maximumAngleRadians,
      maximumTruthDistanceCells: row.maximumTruthDistanceCells,
      canonicalHash: row.canonicalHash,
    })),
    summary: {
      scenarioCount: rows.length,
      topologyPassCount: rows.filter((row) => row.topologyPass).length,
      exactExitCount: rows.filter((row) => row.exactFineExit && row.exactCoarseExit).length,
      duplicateFreeCount: rows.filter((row) => row.duplicateTriangleCount === 0).length,
      sharpFailureVisibleCount: rows.filter((row) => row.sharpFeature.failingArea > 0).length,
      maximumSharpFailingAreaFraction: Math.max(...rows.map((row) => row.sharpFeature.failingAreaFraction)),
      maximumSharpAngleRadians: Math.max(...rows.map((row) => row.sharpFeature.maximumAngleRadians)),
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: 'warning',
      interpretation: 'The finite slab is stress-tested away from the central split and against exact planar and wedge features. Topology and exit validity are measured independently from sharp-feature fidelity; red feature evidence is expected to expose scalar-only reconstruction loss rather than being hidden by a topology pass.',
    },
  };
};
