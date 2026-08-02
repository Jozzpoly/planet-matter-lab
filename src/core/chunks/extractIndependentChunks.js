// @ts-check

import { IndependentScalarChunk, enumerateChunkOrigins } from './IndependentScalarChunk.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';

export const concatenateTriangleSoups = (soups) => {
  const length = soups.reduce((sum, soup) => sum + soup.positions.length, 0);
  const positions = new Float32Array(length);
  let cursor = 0;
  for (const soup of soups) {
    positions.set(soup.positions, cursor);
    cursor += soup.positions.length;
  }
  return { positions, triangleCount: positions.length / 9 };
};

export const extractIndependentChunks = ({
  globalCellResolution,
  chunkCellResolution,
  cellSize,
  offsetFractions = [0, 0, 0],
  samplerForChunk,
  coordinateDriftForChunk = () => [0, 0, 0],
}) => {
  const origins = enumerateChunkOrigins(globalCellResolution, chunkCellResolution);
  const soups = [];
  for (const origin of origins) {
    const sampler = samplerForChunk(origin);
    const chunk = new IndependentScalarChunk({
      globalCellResolution,
      chunkCellResolution,
      cellOrigin: origin,
      cellSize,
      offsetFractions,
      sampler,
      coordinateDrift: coordinateDriftForChunk(origin),
    });
    soups.push(extractMarchingTetrahedraRegion(chunk));
  }
  return { ...concatenateTriangleSoups(soups), chunkCount: origins.length };
};
