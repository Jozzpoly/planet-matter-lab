// @ts-check

import { enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';
import { hashJson } from '../reports/stableHash.js';
import { createGridIdentity, sameGridIdentity, snapshotKey } from './ChunkSnapshot.js';

const NEIGHBORS = Object.freeze([
  { delta: [1, 0, 0], ownFace: 'x+', neighborFace: 'x-' },
  { delta: [0, 1, 0], ownFace: 'y+', neighborFace: 'y-' },
  { delta: [0, 0, 1], ownFace: 'z+', neighborFace: 'z-' },
]);

const originKey = (origin) => origin.join(',');

export class ChunkPublicationCoordinator {
  constructor({ globalCellResolution, chunkCellResolution, requiredRevision, requiredOperationSetHash, requiredGridIdentity }) {
    this.globalCellResolution = globalCellResolution;
    this.chunkCellResolution = chunkCellResolution;
    this.requiredRevision = requiredRevision;
    this.requiredOperationSetHash = requiredOperationSetHash;
    this.requiredGridIdentity = createGridIdentity(requiredGridIdentity);
    if (this.requiredGridIdentity.globalCellResolution !== globalCellResolution
      || this.requiredGridIdentity.cellResolution !== chunkCellResolution) {
      throw new Error('Required grid identity does not match the publication domain dimensions.');
    }
    this.expectedOrigins = enumerateChunkOrigins(globalCellResolution, chunkCellResolution);
    this.expectedOriginKeys = new Set(this.expectedOrigins.map(originKey));
    this.snapshots = new Map();
    this.conflicts = [];
  }

  submit(snapshot) {
    const key = snapshotKey(snapshot);
    if (!this.expectedOriginKeys.has(key)) {
      this.conflicts.push({ key, reason: 'outside-domain' });
      return false;
    }
    if (!sameGridIdentity(snapshot.gridIdentity, this.requiredGridIdentity)) {
      this.conflicts.push({ key, reason: 'grid-mismatch' });
      return false;
    }
    const previous = this.snapshots.get(key);
    if (previous && previous.snapshotHash !== snapshot.snapshotHash) {
      this.conflicts.push({ key, previous: previous.snapshotHash, incoming: snapshot.snapshotHash });
      return false;
    }
    this.snapshots.set(key, snapshot);
    return true;
  }

  finalize() {
    const missingChunks = this.expectedOrigins.map(originKey).filter((key) => !this.snapshots.has(key));
    const staleChunks = [];
    const operationMismatches = [];
    const faceMismatches = [];

    for (const snapshot of this.snapshots.values()) {
      const key = snapshotKey(snapshot);
      if (snapshot.revision !== this.requiredRevision) staleChunks.push(key);
      if (snapshot.operationSetHash !== this.requiredOperationSetHash) operationMismatches.push(key);
      for (const neighbor of NEIGHBORS) {
        const neighborOrigin = snapshot.cellOrigin.map((value, axis) => value + neighbor.delta[axis] * this.chunkCellResolution);
        if (neighborOrigin.some((value) => value >= this.globalCellResolution)) continue;
        const neighborSnapshot = this.snapshots.get(originKey(neighborOrigin));
        if (!neighborSnapshot) continue;
        if (snapshot.faceSignatures[neighbor.ownFace] !== neighborSnapshot.faceSignatures[neighbor.neighborFace]) {
          faceMismatches.push({
            a: key,
            b: snapshotKey(neighborSnapshot),
            face: `${neighbor.ownFace}/${neighbor.neighborFace}`,
            aSignature: snapshot.faceSignatures[neighbor.ownFace],
            bSignature: neighborSnapshot.faceSignatures[neighbor.neighborFace],
          });
        }
      }
    }

    const status = missingChunks.length === 0
      && staleChunks.length === 0
      && operationMismatches.length === 0
      && faceMismatches.length === 0
      && this.conflicts.length === 0
      ? 'pass'
      : 'fail';
    const orderedHashes = [...this.snapshots.values()]
      .sort((a, b) => snapshotKey(a).localeCompare(snapshotKey(b)))
      .map((snapshot) => snapshot.snapshotHash);

    return {
      status,
      submittedChunkCount: this.snapshots.size,
      acceptedChunkCount: status === 'pass' ? this.snapshots.size : 0,
      missingChunks,
      staleChunks,
      operationMismatches,
      faceMismatches,
      conflicts: [...this.conflicts],
      publicationHash: hashJson({ revision: this.requiredRevision, operationSetHash: this.requiredOperationSetHash, orderedHashes }),
    };
  }
}
