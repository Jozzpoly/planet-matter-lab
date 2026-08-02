// @ts-check

import { IndependentScalarChunk, enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';
import { orientedBoxSignedDistance } from '../volume/orientedBoxSdf.js';
import { extractPartitionableMarchingTetrahedra } from '../surface/partitionedMarchingTetrahedra.js';
import { fnv1a32 } from '../reports/stableHash.js';
import {
  createTruncatedSignedDistanceSampler,
  marchingTetrahedraInterpolationBandWidth,
} from '../fields/truncatedSignedDistance.js';

const SETTINGS = Object.freeze({
  globalCellResolution: 32,
  chunkCellResolution: 8,
  radius: 10,
  paddingCells: 4,
  cavityRadius: 1.4,
  cavityCenter: Object.freeze([-10 / 3, -10 / 3, -10 / 3]),
});

const CELL_SIZE = (2 * SETTINGS.radius)
  / (SETTINGS.globalCellResolution - 2 * SETTINGS.paddingCells);
const HALF_EXTENT = SETTINGS.globalCellResolution * CELL_SIZE * 0.5;
const BAND_CELLS = Object.freeze([0.5, 1, 1.5, Math.sqrt(3), 2, 3, 4]);
const PHASES = Object.freeze([[0, 0, 0], [0.25, -0.25, 0.1]]);

const baseSphere = (point) => Math.hypot(point.x, point.y, point.z) - SETTINGS.radius;
const cavityDistance = (point) => Math.hypot(
  point.x - SETTINGS.cavityCenter[0],
  point.y - SETTINGS.cavityCenter[1],
  point.z - SETTINGS.cavityCenter[2],
) - SETTINGS.cavityRadius;
const editedSphere = (point) => Math.max(baseSphere(point), -cavityDistance(point));

const float32Hash = (values) => {
  const bytes = new Uint8Array(values.buffer, values.byteOffset, values.byteLength);
  let binary = '';
  const blockSize = 8192;
  for (let index = 0; index < bytes.length; index += blockSize) {
    binary += String.fromCharCode(...bytes.subarray(index, Math.min(bytes.length, index + blockSize)));
  }
  return fnv1a32(binary);
};

const identicalFloat32 = (a, b) => a.byteLength === b.byteLength
  && Buffer.from(a.buffer, a.byteOffset, a.byteLength)
    .equals(Buffer.from(b.buffer, b.byteOffset, b.byteLength));

const axisChunkOwners = (coordinate) => coordinate % SETTINGS.chunkCellResolution === 0
  ? [coordinate - SETTINGS.chunkCellResolution, coordinate]
  : [Math.floor(coordinate / SETTINGS.chunkCellResolution) * SETTINGS.chunkCellResolution];

const measureEditFootprint = (bandCells = null) => {
  const bandWidth = bandCells === null ? null : bandCells * CELL_SIZE;
  const before = bandWidth === null
    ? baseSphere
    : createTruncatedSignedDistanceSampler(baseSphere, bandWidth);
  const after = bandWidth === null
    ? editedSphere
    : createTruncatedSignedDistanceSampler(editedSphere, bandWidth);
  const affectedChunks = new Set();
  const changedSharedVertices = new Set();
  let changedVertexCount = 0;
  let maximumValueDelta = 0;

  for (let z = 0; z <= SETTINGS.globalCellResolution; z += 1) {
    for (let y = 0; y <= SETTINGS.globalCellResolution; y += 1) {
      for (let x = 0; x <= SETTINGS.globalCellResolution; x += 1) {
        const point = {
          x: -HALF_EXTENT + x * CELL_SIZE,
          y: -HALF_EXTENT + y * CELL_SIZE,
          z: -HALF_EXTENT + z * CELL_SIZE,
        };
        const delta = Math.abs(before(point) - after(point));
        if (delta <= 1e-12) continue;

        changedVertexCount += 1;
        maximumValueDelta = Math.max(maximumValueDelta, delta);
        for (const originX of axisChunkOwners(x)) {
          for (const originY of axisChunkOwners(y)) {
            for (const originZ of axisChunkOwners(z)) {
              if ([originX, originY, originZ].some((value) => value < 0 || value >= SETTINGS.globalCellResolution)) continue;
              affectedChunks.add(`${originX},${originY},${originZ}`);
            }
          }
        }
        if (x % SETTINGS.chunkCellResolution === 0
          || y % SETTINGS.chunkCellResolution === 0
          || z % SETTINGS.chunkCellResolution === 0) {
          changedSharedVertices.add(`${x},${y},${z}`);
        }
      }
    }
  }

  const totalVertexCount = (SETTINGS.globalCellResolution + 1) ** 3;
  return {
    bandCells: bandCells ?? 'exact',
    changedVertexCount,
    totalVertexCount,
    changedVertexFraction: changedVertexCount / totalVertexCount,
    changedChunkCount: affectedChunks.size,
    totalChunkCount: enumerateChunkOrigins(
      SETTINGS.globalCellResolution,
      SETTINGS.chunkCellResolution,
    ).length,
    changedSharedBoundaryVertexCount: changedSharedVertices.size,
    maximumValueDelta,
  };
};

const extractMesh = ({ sampler, cellSize = CELL_SIZE, phase = [0, 0, 0] }) => {
  const grid = new IndependentScalarChunk({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.globalCellResolution,
    cellOrigin: [0, 0, 0],
    cellSize,
    offsetFractions: phase,
    sampler,
  });
  return extractPartitionableMarchingTetrahedra(grid).positions;
};

const compareMeshes = (candidate, exact, cellSize) => {
  let maximumCoordinateDelta = 0;
  let coordinateDeltaSum = 0;
  for (let index = 0; index < candidate.length; index += 1) {
    const delta = Math.abs(candidate[index] - exact[index]);
    maximumCoordinateDelta = Math.max(maximumCoordinateDelta, delta);
    coordinateDeltaSum += delta;
  }
  return {
    triangleCount: candidate.length / 9,
    triangleDelta: (candidate.length - exact.length) / 9,
    meshHash: float32Hash(candidate),
    matchesExactMesh: identicalFloat32(candidate, exact),
    maximumCoordinateDeltaCells: maximumCoordinateDelta / cellSize,
    meanCoordinateDeltaCells: coordinateDeltaSum / candidate.length / cellSize,
  };
};

const buildVerificationScenarios = () => {
  const scenarios = [];
  for (const phase of PHASES) {
    scenarios.push({ id: `sphere:${phase.join(',')}`, sampler: baseSphere, cellSize: CELL_SIZE, phase });
    scenarios.push({ id: `cavity:${phase.join(',')}`, sampler: editedSphere, cellSize: CELL_SIZE, phase });
    for (const angleDegrees of [0, 17, 31, 45]) {
      const halfSize = 6;
      const boundingRadius = Math.sqrt(3) * halfSize;
      const cellSize = (2 * boundingRadius) / 24;
      const yaw = angleDegrees * Math.PI / 180;
      scenarios.push({
        id: `box-${angleDegrees}:${phase.join(',')}`,
        sampler: (point) => orientedBoxSignedDistance(point, halfSize, yaw, yaw * 0.37),
        cellSize,
        phase,
      });
    }
  }
  return scenarios;
};

export const runSdfLocalitySweep = () => {
  const exactMesh = extractMesh({ sampler: editedSphere });
  const exactFootprint = measureEditFootprint();
  const bands = BAND_CELLS.map((bandCells) => {
    const candidate = extractMesh({
      sampler: createTruncatedSignedDistanceSampler(editedSphere, bandCells * CELL_SIZE),
    });
    return {
      ...measureEditFootprint(bandCells),
      ...compareMeshes(candidate, exactMesh, CELL_SIZE),
    };
  });

  let lowerBandDifferenceCount = 0;
  const verification = buildVerificationScenarios().map((scenario) => {
    const exact = extractMesh(scenario);
    const safe = extractMesh({
      ...scenario,
      sampler: createTruncatedSignedDistanceSampler(
        scenario.sampler,
        marchingTetrahedraInterpolationBandWidth(scenario.cellSize),
      ),
    });
    const lower = extractMesh({
      ...scenario,
      sampler: createTruncatedSignedDistanceSampler(scenario.sampler, 1.5 * scenario.cellSize),
    });
    const safeMatchesExact = identicalFloat32(exact, safe);
    const lowerBandMatchesExact = identicalFloat32(exact, lower);
    if (!safeMatchesExact) throw new Error(`Safe-band mesh mismatch for ${scenario.id}.`);
    if (!lowerBandMatchesExact) lowerBandDifferenceCount += 1;
    return {
      id: scenario.id,
      triangleCount: exact.length / 9,
      safeMatchesExact,
      lowerBandMatchesExact,
    };
  });

  const firstExactBand = bands.find((entry) => entry.matchesExactMesh);
  return {
    schemaVersion: 1,
    suiteId: 'SDF-LOCALITY-SWEEP',
    suiteVersion: 1,
    cellSize: CELL_SIZE,
    safeBandCells: Math.sqrt(3),
    exactFootprint,
    exactMesh: { triangleCount: exactMesh.length / 9, meshHash: float32Hash(exactMesh) },
    bands,
    verification,
    summary: {
      exactChangedChunkCount: exactFootprint.changedChunkCount,
      safeChangedChunkCount: firstExactBand?.changedChunkCount ?? null,
      safeChangedSharedBoundaryVertexCount: firstExactBand?.changedSharedBoundaryVertexCount ?? null,
      scenarioCount: verification.length,
      safeScenarioMatchCount: verification.filter((entry) => entry.safeMatchesExact).length,
      lowerBandDifferenceCount,
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: 'pass-with-bounded-scope',
      interpretation: 'Exact SDF edits have a wider scalar footprint than their zero-set geometry. Truncating to at least sqrt(3) cell widths preserves every tested marching-tetrahedra mesh bit-for-bit while substantially reducing invalidation scope.',
    },
  };
};
