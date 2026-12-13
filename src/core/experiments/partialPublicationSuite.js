// @ts-check

import { IndependentScalarChunk, enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';
import { sphereSignedDistance, subtractSphere } from '../geometry/chunkTruth.js';
import { createChunkSnapshot, createGridIdentity, operationSetHash } from '../publication/ChunkSnapshot.js';
import { PartialChunkPublicationCoordinator } from '../publication/PartialChunkPublicationCoordinator.js';

const SETTINGS = Object.freeze({ globalCellResolution: 32, chunkCellResolution: 8, radius: 10, paddingCells: 4, revision: 7 });
const CELL_SIZE = (2 * SETTINGS.radius) / (SETTINGS.globalCellResolution - 2 * SETTINGS.paddingCells);
const GRID_IDENTITY = createGridIdentity({
  globalCellResolution: SETTINGS.globalCellResolution,
  cellResolution: SETTINGS.chunkCellResolution,
  cellSize: CELL_SIZE,
  offsetFractions: [0, 0, 0],
  coordinateDrift: [0, 0, 0],
});
const OPERATIONS = Object.freeze([
  { id: 'base:sphere', type: 'sphere', radius: SETTINGS.radius },
  { id: 'edit:center-cavity:1', type: 'subtract-sphere', center: [0, 0, 0], radius: 2.4 },
]);
const CURRENT_OPERATION_HASH = operationSetHash(OPERATIONS);
const OLD_OPERATION_HASH = operationSetHash(OPERATIONS.slice(0, 1));
const BASE_SAMPLER = (point) => sphereSignedDistance(point, SETTINGS.radius);
const EDITED_SAMPLER = subtractSphere(BASE_SAMPLER, [0, 0, 0], 2.4);
const SINGLE_TARGET = Object.freeze([8, 8, 8]);
const STALE_DEPENDENCY = Object.freeze([16, 8, 8]);
const FAR_EXTRANEOUS = Object.freeze([24, 24, 24]);

const sameOrigin = (a, b) => a.every((value, index) => value === b[index]);

const buildSnapshots = ({ staleOrigin = null, corruptOrigin = null } = {}) => enumerateChunkOrigins(SETTINGS.globalCellResolution, SETTINGS.chunkCellResolution).map((origin) => {
  const isStale = staleOrigin && sameOrigin(origin, staleOrigin);
  const chunk = new IndependentScalarChunk({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.chunkCellResolution,
    cellOrigin: origin,
    cellSize: CELL_SIZE,
    sampler: isStale ? BASE_SAMPLER : EDITED_SAMPLER,
  });
  if (corruptOrigin && sameOrigin(origin, corruptOrigin)) chunk.values[chunk.index(0, 3, 4)] += CELL_SIZE * 0.125;
  return createChunkSnapshot({
    chunk,
    revision: isStale ? SETTINGS.revision - 1 : SETTINGS.revision,
    operationSetHash: isStale ? OLD_OPERATION_HASH : CURRENT_OPERATION_HASH,
  });
});

const publish = (snapshots, targetOrigins = [SINGLE_TARGET]) => {
  const coordinator = new PartialChunkPublicationCoordinator({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.chunkCellResolution,
    requiredRevision: SETTINGS.revision,
    requiredOperationSetHash: CURRENT_OPERATION_HASH,
    requiredGridIdentity: GRID_IDENTITY,
    targetOrigins,
  });
  snapshots.forEach((snapshot) => coordinator.submit(snapshot));
  return coordinator.finalize();
};

export const runPartialPublicationOrderEquivalence = () => {
  const snapshots = buildSnapshots();
  const reports = [
    snapshots,
    [...snapshots].reverse(),
    [...snapshots].sort((a, b) => a.snapshotHash.localeCompare(b.snapshotHash)),
  ].map((order) => publish(order));
  return {
    status: reports.every((report) => report.status === 'pass') ? 'pass' : 'fail',
    orderCount: reports.length,
    publicationHashes: [...new Set(reports.map((report) => report.publicationHash))],
    acceptedTargetCounts: [...new Set(reports.map((report) => report.acceptedTargetCount))],
    dependencyCounts: [...new Set(reports.map((report) => report.dependencyCount))],
    extraneousCounts: [...new Set(reports.map((report) => report.extraneousSnapshotCount))],
  };
};

export const runMissingDependencyPublication = () => publish(
  buildSnapshots().filter((snapshot) => !sameOrigin(snapshot.cellOrigin, STALE_DEPENDENCY)),
);

export const runStaleDependencyPublication = () => publish(buildSnapshots({ staleOrigin: STALE_DEPENDENCY }));
export const runUnrelatedStalePublication = () => publish(buildSnapshots({ staleOrigin: FAR_EXTRANEOUS }));
export const runCorruptedDependencyPublication = () => publish(buildSnapshots({ corruptOrigin: STALE_DEPENDENCY }));
export const runAdjacentTargetPublication = () => publish(buildSnapshots(), [SINGLE_TARGET, STALE_DEPENDENCY]);
