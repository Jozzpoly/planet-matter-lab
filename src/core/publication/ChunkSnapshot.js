// @ts-check

import { fnv1a32, hashJson, stableStringify } from '../reports/stableHash.js';

const FACE_DEFINITIONS = Object.freeze({
  'x-': { axis: 0, side: 0 },
  'x+': { axis: 0, side: 1 },
  'y-': { axis: 1, side: 0 },
  'y+': { axis: 1, side: 1 },
  'z-': { axis: 2, side: 0 },
  'z+': { axis: 2, side: 1 },
});

const faceEntries = (chunk, faceId) => {
  const definition = FACE_DEFINITIONS[faceId];
  if (!definition) throw new Error(`Unknown face ${faceId}.`);
  const entries = [];
  const fixed = definition.side === 0 ? 0 : chunk.cellResolution;
  const resolution = chunk.cellResolution;
  for (let v = 0; v <= resolution; v += 1) {
    for (let u = 0; u <= resolution; u += 1) {
      const local = definition.axis === 0 ? [fixed, u, v] : definition.axis === 1 ? [u, fixed, v] : [u, v, fixed];
      const global = local.map((coordinate, axis) => chunk.cellOrigin[axis] + coordinate);
      const value = chunk.value(local[0], local[1], local[2]);
      entries.push(`${global.join(',')}:${Number(value).toPrecision(17)}`);
    }
  }
  entries.sort();
  return entries;
};

export const createChunkSnapshot = ({ chunk, revision, operationSetHash }) => {
  if (!Number.isInteger(revision) || revision < 0) throw new Error('Revision must be a non-negative integer.');
  if (typeof operationSetHash !== 'string' || operationSetHash.length === 0) throw new Error('Operation set hash is required.');
  const faceSignatures = Object.fromEntries(
    Object.keys(FACE_DEFINITIONS).map((faceId) => [faceId, fnv1a32(faceEntries(chunk, faceId).join('\n'))]),
  );
  const identity = {
    cellOrigin: [...chunk.cellOrigin],
    cellResolution: chunk.cellResolution,
    globalCellResolution: chunk.globalCellResolution,
    revision,
    operationSetHash,
    faceSignatures,
  };
  return Object.freeze({ ...identity, snapshotHash: hashJson(identity) });
};

export const operationSetHash = (operations) => hashJson({ schemaVersion: 1, operations });
export const snapshotKey = (snapshot) => snapshot.cellOrigin.join(',');
export const stableSnapshotText = (snapshot) => stableStringify(snapshot);
