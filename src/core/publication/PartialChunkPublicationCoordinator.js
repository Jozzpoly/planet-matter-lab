// @ts-check

import { enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';
import { hashJson } from '../reports/stableHash.js';
import { createGridIdentity, sameGridIdentity, snapshotKey } from './ChunkSnapshot.js';

const FACE_NEIGHBORS = Object.freeze([
  { delta: [1, 0, 0], ownFace: 'x+', neighborFace: 'x-' },
  { delta: [-1, 0, 0], ownFace: 'x-', neighborFace: 'x+' },
  { delta: [0, 1, 0], ownFace: 'y+', neighborFace: 'y-' },
  { delta: [0, -1, 0], ownFace: 'y-', neighborFace: 'y+' },
  { delta: [0, 0, 1], ownFace: 'z+', neighborFace: 'z-' },
  { delta: [0, 0, -1], ownFace: 'z-', neighborFace: 'z+' },
]);

const originKey = (origin) => origin.join(',');
const parseOrigin = (key) => key.split(',').map(Number);

export class PartialChunkPublicationCoordinator {
  constructor({ globalCellResolution, chunkCellResolution, requiredRevision, requiredOperationSetHash, requiredGridIdentity, targetOrigins }) {
    if (!Array.isArray(targetOrigins) || targetOrigins.length === 0) throw new Error('At least one target origin is required.');
    this.globalCellResolution = globalCellResolution;
    this.chunkCellResolution = chunkCellResolution;
    this.requiredRevision = requiredRevision;
    this.requiredOperationSetHash = requiredOperationSetHash;
    this.requiredGridIdentity = createGridIdentity(requiredGridIdentity);
    if (this.requiredGridIdentity.globalCellResolution !== globalCellResolution
      || this.requiredGridIdentity.cellResolution !== chunkCellResolution) {
      throw new Error('Required grid identity does not match the publication domain dimensions.');
    }
    this.domainOrigins = new Set(enumerateChunkOrigins(globalCellResolution, chunkCellResolution).map(originKey));
    this.targetKeys = new Set();
    this.dependencyKeys = new Set();
    this.snapshots = new Map();
    this.extraneousSnapshots = new Map();
    this.conflicts = [];

    for (const origin of targetOrigins) {
      const key = originKey(origin);
      if (!this.domainOrigins.has(key)) throw new Error(`Target ${key} is outside or misaligned with the chunk domain.`);
      this.targetKeys.add(key);
      this.dependencyKeys.add(key);
      for (const neighbor of FACE_NEIGHBORS) {
        const neighborOrigin = origin.map((value, axis) => value + neighbor.delta[axis] * chunkCellResolution);
        const neighborKey = originKey(neighborOrigin);
        if (this.domainOrigins.has(neighborKey)) this.dependencyKeys.add(neighborKey);
      }
    }
  }

  submit(snapshot) {
    const key = snapshotKey(snapshot);
    const relevant = this.dependencyKeys.has(key);
    const store = relevant ? this.snapshots : this.extraneousSnapshots;
    const previous = store.get(key);
    if (previous && previous.snapshotHash !== snapshot.snapshotHash) {
      if (relevant) this.conflicts.push({ key, previous: previous.snapshotHash, incoming: snapshot.snapshotHash });
      return false;
    }
    store.set(key, snapshot);
    return true;
  }

  finalize() {
    const missingDependencies = [...this.dependencyKeys].filter((key) => !this.snapshots.has(key));
    const staleDependencies = [];
    const operationMismatches = [];
    const structuralMismatches = [];
    const faceMismatches = [];
    const checkedPairs = new Set();

    for (const [key, snapshot] of this.snapshots) {
      if (snapshot.revision !== this.requiredRevision) staleDependencies.push(key);
      if (snapshot.operationSetHash !== this.requiredOperationSetHash) operationMismatches.push(key);
      if (!sameGridIdentity(snapshot.gridIdentity, this.requiredGridIdentity)) structuralMismatches.push(key);
    }

    for (const targetKey of this.targetKeys) {
      const target = this.snapshots.get(targetKey);
      if (!target) continue;
      const targetOrigin = parseOrigin(targetKey);
      for (const neighbor of FACE_NEIGHBORS) {
        const neighborOrigin = targetOrigin.map((value, axis) => value + neighbor.delta[axis] * this.chunkCellResolution);
        const neighborKey = originKey(neighborOrigin);
        if (!this.dependencyKeys.has(neighborKey)) continue;
        const neighborSnapshot = this.snapshots.get(neighborKey);
        if (!neighborSnapshot) continue;
        const pairKey = [targetKey, neighborKey].sort().join('|');
        if (checkedPairs.has(pairKey)) continue;
        checkedPairs.add(pairKey);
        if (target.faceSignatures[neighbor.ownFace] !== neighborSnapshot.faceSignatures[neighbor.neighborFace]) {
          faceMismatches.push({
            a: targetKey,
            b: neighborKey,
            face: `${neighbor.ownFace}/${neighbor.neighborFace}`,
            aSignature: target.faceSignatures[neighbor.ownFace],
            bSignature: neighborSnapshot.faceSignatures[neighbor.neighborFace],
          });
        }
      }
    }

    const status = missingDependencies.length === 0
      && staleDependencies.length === 0
      && operationMismatches.length === 0
      && structuralMismatches.length === 0
      && faceMismatches.length === 0
      && this.conflicts.length === 0
      ? 'pass'
      : 'fail';
    const orderedDependencyHashes = [...this.dependencyKeys]
      .sort()
      .map((key) => this.snapshots.get(key)?.snapshotHash ?? 'missing');

    return {
      status,
      targetCount: this.targetKeys.size,
      dependencyCount: this.dependencyKeys.size,
      submittedDependencyCount: this.snapshots.size,
      acceptedTargetCount: status === 'pass' ? this.targetKeys.size : 0,
      missingDependencies,
      staleDependencies,
      operationMismatches,
      structuralMismatches,
      faceMismatches,
      conflicts: [...this.conflicts],
      extraneousSnapshotCount: this.extraneousSnapshots.size,
      publicationHash: hashJson({
        revision: this.requiredRevision,
        operationSetHash: this.requiredOperationSetHash,
        targets: [...this.targetKeys].sort(),
        orderedDependencyHashes,
      }),
    };
  }
}
