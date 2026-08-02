// @ts-check

import { ScalarVertexGrid } from '../surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../surface/meshTopology.js';
import { extractIndependentChunks } from '../chunks/extractIndependentChunks.js';

export const createChunkHarness = ({
  globalCellResolution,
  chunkCellResolution,
  radius,
  paddingCells,
  offsetFractions,
  sampler,
}) => {
  if (globalCellResolution % chunkCellResolution !== 0) throw new Error('Chunk size must divide global resolution.');
  const cellSize = (2 * radius) / (globalCellResolution - 2 * paddingCells);
  const wholeGrid = new ScalarVertexGrid({ cellResolution: globalCellResolution, cellSize, offsetFractions, sampler });
  const whole = extractMarchingTetrahedraRegion(wholeGrid);
  return { globalCellResolution, chunkCellResolution, radius, paddingCells, cellSize, offsetFractions, sampler, whole };
};

export const compareChunkExtraction = (whole, chunked, cellSize) => {
  const weldTolerance = cellSize * 1e-6;
  const wholeHash = canonicalTriangleHash(whole.positions, weldTolerance);
  const chunkHash = canonicalTriangleHash(chunked.positions, weldTolerance);
  const topology = analyzeMeshTopology(chunked.positions, weldTolerance);
  return {
    wholeHash,
    chunkHash,
    hashMatch: wholeHash === chunkHash,
    wholeTriangleCount: whole.triangleCount,
    chunkTriangleCount: chunked.triangleCount,
    triangleCountDelta: chunked.triangleCount - whole.triangleCount,
    boundaryEdgeCount: topology.boundaryEdgeCount,
    nonManifoldEdgeCount: topology.nonManifoldEdgeCount,
    connectedComponentCount: topology.connectedComponentCount,
    eulerCharacteristic: topology.eulerCharacteristic,
  };
};

export const runIndependentExtraction = ({ harness, samplerForChunk, coordinateDriftForChunk }) => {
  const chunked = extractIndependentChunks({
    globalCellResolution: harness.globalCellResolution,
    chunkCellResolution: harness.chunkCellResolution,
    cellSize: harness.cellSize,
    offsetFractions: harness.offsetFractions,
    samplerForChunk,
    coordinateDriftForChunk,
  });
  return { ...compareChunkExtraction(harness.whole, chunked, harness.cellSize), chunkCount: chunked.chunkCount };
};
