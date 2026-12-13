// @ts-check

import { IndependentScalarChunk, enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';
import { sphereSignedDistance, subtractSphere } from '../geometry/chunkTruth.js';
import { createChunkSnapshot, createGridIdentity, operationSetHash } from '../publication/ChunkSnapshot.js';
import { ChunkPublicationCoordinator } from '../publication/ChunkPublicationCoordinator.js';

const SETTINGS = Object.freeze({ globalCellResolution: 32, chunkCellResolution: 8, radius: 10, paddingCells: 4, revision: 7 });
const cellSize = (2 * SETTINGS.radius) / (SETTINGS.globalCellResolution - 2 * SETTINGS.paddingCells);
const gridIdentity = createGridIdentity({
  globalCellResolution: SETTINGS.globalCellResolution,
  cellResolution: SETTINGS.chunkCellResolution,
  cellSize,
  offsetFractions: [0, 0, 0],
  coordinateDrift: [0, 0, 0],
});
const operations = Object.freeze([
  { id: 'base:sphere', type: 'sphere', radius: SETTINGS.radius },
  { id: 'edit:center-cavity:1', type: 'subtract-sphere', center: [0, 0, 0], radius: 2.4 },
]);
const currentOperationHash = operationSetHash(operations);
const oldOperationHash = operationSetHash(operations.slice(0, 1));
const baseSampler = (point) => sphereSignedDistance(point, SETTINGS.radius);
const editedSampler = subtractSphere(baseSampler, [0, 0, 0], 2.4);

const buildSnapshots = ({ staleOrigin = null, corruptOrigin = null } = {}) => enumerateChunkOrigins(SETTINGS.globalCellResolution, SETTINGS.chunkCellResolution).map((origin) => {
  const isStale = staleOrigin && origin.every((value, index) => value === staleOrigin[index]);
  const chunk = new IndependentScalarChunk({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.chunkCellResolution,
    cellOrigin: origin,
    cellSize,
    sampler: isStale ? baseSampler : editedSampler,
  });
  if (corruptOrigin && origin.every((value, index) => value === corruptOrigin[index])) {
    chunk.values[chunk.index(0, 3, 4)] += cellSize * 0.125;
  }
  return createChunkSnapshot({
    chunk,
    revision: isStale ? SETTINGS.revision - 1 : SETTINGS.revision,
    operationSetHash: isStale ? oldOperationHash : currentOperationHash,
  });
});

const publish = (snapshots) => {
  const coordinator = new ChunkPublicationCoordinator({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.chunkCellResolution,
    requiredRevision: SETTINGS.revision,
    requiredOperationSetHash: currentOperationHash,
    requiredGridIdentity: gridIdentity,
  });
  snapshots.forEach((snapshot) => coordinator.submit(snapshot));
  return coordinator.finalize();
};

export const runPublicationOrderEquivalence = () => {
  const snapshots = buildSnapshots();
  const orders = [snapshots, [...snapshots].reverse(), [...snapshots].sort((a, b) => a.snapshotHash.localeCompare(b.snapshotHash))];
  const reports = orders.map(publish);
  return {
    status: reports.every((report) => report.status === 'pass') ? 'pass' : 'fail',
    orderCount: reports.length,
    publicationHashes: [...new Set(reports.map((report) => report.publicationHash))],
    acceptedCounts: [...new Set(reports.map((report) => report.acceptedChunkCount))],
  };
};

export const runStaleChunkPublication = () => publish(buildSnapshots({ staleOrigin: [16, 16, 16] }));
export const runCorruptedBoundaryPublication = () => publish(buildSnapshots({ corruptOrigin: [16, 16, 16] }));
