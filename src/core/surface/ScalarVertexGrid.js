// @ts-check

export class ScalarVertexGrid {
  constructor({ cellResolution, cellSize, offsetFractions = [0, 0, 0], sampler }) {
    if (!Number.isInteger(cellResolution) || cellResolution < 2) throw new Error('Cell resolution must be an integer greater than one.');
    if (!(cellSize > 0) || !Number.isFinite(cellSize)) throw new Error('Cell size must be finite and positive.');
    if (!Array.isArray(offsetFractions) || offsetFractions.length !== 3 || !offsetFractions.every(Number.isFinite)) throw new Error('Offset fractions must contain three finite values.');
    if (typeof sampler !== 'function') throw new Error('Sampler must be a function.');
    this.cellResolution = cellResolution;
    this.vertexResolution = cellResolution + 1;
    this.cellSize = cellSize;
    this.offsetFractions = [...offsetFractions];
    this.halfExtent = cellResolution * cellSize * 0.5;
    this.sampler = sampler;
    this.values = new Float64Array(this.vertexResolution ** 3);
    this.populate();
  }

  index(x, y, z) {
    return x + this.vertexResolution * (y + this.vertexResolution * z);
  }

  vertexPosition(x, y, z) {
    const min = -this.halfExtent;
    return {
      x: min + (x + this.offsetFractions[0]) * this.cellSize,
      y: min + (y + this.offsetFractions[1]) * this.cellSize,
      z: min + (z + this.offsetFractions[2]) * this.cellSize,
    };
  }

  value(x, y, z) {
    return this.values[this.index(x, y, z)];
  }

  populate() {
    const n = this.vertexResolution;
    for (let z = 0; z < n; z += 1) {
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          this.values[this.index(x, y, z)] = this.sampler(this.vertexPosition(x, y, z));
        }
      }
    }
  }
}
