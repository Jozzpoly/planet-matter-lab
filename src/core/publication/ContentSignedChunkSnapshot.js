// @ts-check

import { createChunkSnapshot } from './ChunkSnapshot.js';
import { fnv1a32, hashJson } from '../reports/stableHash.js';

export const chunkContentSignature = (chunk) => {
  if (!chunk?.values || !(chunk.values instanceof Float64Array)) {
    throw new Error('Chunk Float64 scalar values are required.');
  }
  const entries = new Array(chunk.values.length);
  for (let index = 0; index < chunk.values.length; index += 1) {
    entries[index] = Number(chunk.values[index]).toPrecision(17);
  }
  return fnv1a32(entries.join('\n'));
};

/**
 * Snapshot v2 extends the historical face-only snapshot with a signature of
 * every independently stored scalar value. Face signatures still permit
 * localized boundary diagnostics; the content signature protects interior
 * identity and deterministic publication.
 */
export const createContentSignedChunkSnapshot = ({ chunk, revision, operationSetHash }) => {
  const boundarySnapshot = createChunkSnapshot({ chunk, revision, operationSetHash });
  const { snapshotHash: ignoredBoundaryHash, ...boundaryIdentity } = boundarySnapshot;
  const identity = {
    ...boundaryIdentity,
    snapshotSchemaVersion: 2,
    contentSignature: chunkContentSignature(chunk),
  };
  return Object.freeze({ ...identity, snapshotHash: hashJson(identity) });
};
