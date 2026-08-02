// @ts-check

/**
 * Independent scalar chunk with half-open owned cell bounds and inclusive
 * vertex storage. Global vertex positions are derived from integer global
 * lattice coordinates, never from accumulated local origins.
 */
export class IndependentScalarChunk {
  constructor({
    globalCellResolution,
    chunkCellResolution,
    cellOrigin,
    cellSize,
    offsetFractions = [0, 0, 0],
    sampler,
    coordinateDrift = [0, 0, 0],
  }) {
    if (!Number.isInteger(globalCellResolution) || globalCellResolution < 2) throw new Error('Invalid global resolution.');
    if (!Number.isInteger(chunkCellResolution) || chunkCellResolution < 1) throw new Error('Invalid chunk resolution.');
    if (!Array.isArray(cellOrigin) || cellOrigin.length !== 3 || !cellOrigin.every(Number.isInteger)) throw new Error('Invalid cell origin.');
    if (cellOrigin.some((value) => value < 0 || value + chunkCellResolution > globalCellResolution)) throw new Error('Chunk lies outside the global lattice.');
    if (!(cellSize > 0) || !Number.isFinite(cellSize)) throw new Error('Invalid cell size.');
    if (typeof sampler !== 'function') throw new Error('Sampler must be a function.');

    this.globalCellResolution = globalCellResolution;
    this.cellResolution = chunkCellResolution;
    this.vertexResolution = chunkCellResolution + 1;
    this.cellOrigin = [...cellOrigin];
    this.cellSize = cellSize;
    this.offsetFractions = [...offsetFractions];
    this.coordinateDrift = [...coordinateDrift];
    this.halfExtent = globalCellResolution * cellSize * 0.5;
    this.sampler = sampler;
    this.values = new Float64Array(this.vertexResolution ** 3);
    this.populate();
  }

  index(x, y, z) {
    return x + this.vertexResolution * (y + this.vertexResolution * z);
  }

  vertexPosition(x, y, z) {
    const minimum = -this.halfExtent;
    const globalX = this.cellOrigin[0] + x;
    const globalY = this.cellOrigin[1] + y;
    const globalZ = this.cellOrigin[2] + z;
    return {
      x: minimum + (globalX + this.offsetFractions[0]) * this.cellSize + this.coordinateDrift[0],
      y: minimum + (globalY + this.offsetFractions[1]) * this.cellSize + this.coordinateDrift[1],
      z: minimum + (globalZ + this.offsetFractions[2]) * this.cellSize + this.coordinateDrift[2],
    };
  }

  value(x, y, z) {
    return this.values[this.index(x, y, z)];
  }

  populate() {
    const resolution = this.vertexResolution;
    for (let z = 0; z < resolution; z += 1) {
      for (let y = 0; y < resolution; y += 1) {
        for (let x = 0; x < resolution; x += 1) {
          this.values[this.index(x, y, z)] = this.sampler(this.vertexPosition(x, y, z));
        }
      }
    }
  }
}

export const enumerateChunkOrigins = (globalCellResolution, chunkCellResolution) => {
  if (globalCellResolution % chunkCellResolution !== 0) throw new Error('Global resolution must be divisible by chunk resolution.');
  const origins = [];
  for (let z = 0; z < globalCellResolution; z += chunkCellResolution) {
    for (let y = 0; y < globalCellResolution; y += chunkCellResolution) {
      for (let x = 0; x < globalCellResolution; x += chunkCellResolution) origins.push([x, y, z]);
    }
  }
  return origins;
};
