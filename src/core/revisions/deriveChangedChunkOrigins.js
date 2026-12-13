// @ts-check

import { IndependentScalarChunk, enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';

/**
 * Slow correctness oracle used by the laboratory to determine which independently
 * stored chunks actually change between two scalar representations.
 * Production invalidation may use bounded operation support, but it must match or
 * conservatively contain this oracle for the tested representation.
 */
export const deriveChangedChunkOrigins = ({
  globalCellResolution,
  chunkCellResolution,
  cellSize,
  beforeSampler,
  afterSampler,
  tolerance = 0,
}) => {
  if (typeof beforeSampler !== 'function' || typeof afterSampler !== 'function') throw new Error('Before and after samplers are required.');
  if (!(tolerance >= 0) || !Number.isFinite(tolerance)) throw new Error('Tolerance must be finite and non-negative.');

  const changedOrigins = [];
  let changedStoredVertexCount = 0;
  for (const origin of enumerateChunkOrigins(globalCellResolution, chunkCellResolution)) {
    const before = new IndependentScalarChunk({ globalCellResolution, chunkCellResolution, cellOrigin: origin, cellSize, sampler: beforeSampler });
    const after = new IndependentScalarChunk({ globalCellResolution, chunkCellResolution, cellOrigin: origin, cellSize, sampler: afterSampler });
    let chunkChanged = false;
    for (let index = 0; index < before.values.length; index += 1) {
      if (Math.abs(before.values[index] - after.values[index]) <= tolerance) continue;
      changedStoredVertexCount += 1;
      chunkChanged = true;
    }
    if (chunkChanged) changedOrigins.push([...origin]);
  }

  return Object.freeze({
    changedOrigins: Object.freeze(changedOrigins.map((origin) => Object.freeze(origin))),
    changedChunkCount: changedOrigins.length,
    changedStoredVertexCount,
  });
};
