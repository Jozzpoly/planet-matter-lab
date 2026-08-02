// @ts-check

const DIRECTIONS = Object.freeze([
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
]);

export class UniformCartesianField {
  constructor({ resolution, cellSize, offsetFractions = [0, 0, 0], sampler }) {
    if (!Number.isInteger(resolution) || resolution < 2) throw new Error('Resolution must be an integer greater than one.');
    if (!(cellSize > 0) || !Number.isFinite(cellSize)) throw new Error('Cell size must be finite and positive.');
    if (!Array.isArray(offsetFractions) || offsetFractions.length !== 3 || !offsetFractions.every(Number.isFinite)) throw new Error('Offset fractions must contain three finite values.');
    if (typeof sampler !== 'function') throw new Error('Sampler must be a function.');
    this.resolution = resolution;
    this.cellSize = cellSize;
    this.offsetFractions = [...offsetFractions];
    this.halfExtent = resolution * cellSize * 0.5;
    this.occupancy = new Uint8Array(resolution ** 3);
    this.sample = sampler;
    this.populate();
  }

  index(x, y, z) { return x + this.resolution * (y + this.resolution * z); }
  inBounds(x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.resolution && y < this.resolution && z < this.resolution; }
  get(x, y, z) { return this.inBounds(x, y, z) ? this.occupancy[this.index(x, y, z)] : 0; }

  cellCenter(x, y, z) {
    const min = -this.halfExtent;
    return {
      x: min + (x + 0.5 + this.offsetFractions[0]) * this.cellSize,
      y: min + (y + 0.5 + this.offsetFractions[1]) * this.cellSize,
      z: min + (z + 0.5 + this.offsetFractions[2]) * this.cellSize,
    };
  }

  populate() {
    const n = this.resolution;
    for (let z = 0; z < n; z += 1) {
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          this.occupancy[this.index(x, y, z)] = this.sample(this.cellCenter(x, y, z)) <= 0 ? 1 : 0;
        }
      }
    }
  }

  occupiedCount() {
    let count = 0;
    for (const value of this.occupancy) count += value;
    return count;
  }

  boundaryMask() {
    const n = this.resolution;
    const mask = new Uint8Array(this.occupancy.length);
    for (let z = 0; z < n; z += 1) {
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          if (!this.get(x, y, z)) continue;
          for (const [dx, dy, dz] of DIRECTIONS) {
            if (!this.get(x + dx, y + dy, z + dz)) {
              mask[this.index(x, y, z)] = 1;
              break;
            }
          }
        }
      }
    }
    return mask;
  }

  exposedFaceCount() {
    const n = this.resolution;
    let count = 0;
    for (let z = 0; z < n; z += 1) {
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          if (!this.get(x, y, z)) continue;
          for (const [dx, dy, dz] of DIRECTIONS) if (!this.get(x + dx, y + dy, z + dz)) count += 1;
        }
      }
    }
    return count;
  }

  boundaryDistanceStats() {
    const mask = this.boundaryMask();
    let count = 0, min = Infinity, max = -Infinity, maxAbsolute = 0, sumAbsolute = 0;
    const n = this.resolution;
    for (let z = 0; z < n; z += 1) {
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          if (!mask[this.index(x, y, z)]) continue;
          const distance = this.sample(this.cellCenter(x, y, z));
          count += 1;
          min = Math.min(min, distance);
          max = Math.max(max, distance);
          maxAbsolute = Math.max(maxAbsolute, Math.abs(distance));
          sumAbsolute += Math.abs(distance);
        }
      }
    }
    return { count, min, max, maxAbsolute, meanAbsolute: count ? sumAbsolute / count : 0 };
  }

  slice(axis = 'z', index = Math.floor(this.resolution / 2)) {
    if (!['x', 'y', 'z'].includes(axis)) throw new Error('Slice axis must be x, y, or z.');
    if (!Number.isInteger(index) || index < 0 || index >= this.resolution) throw new Error('Slice index is out of bounds.');
    const boundary = this.boundaryMask();
    const values = new Uint8Array(this.resolution ** 2);
    for (let v = 0; v < this.resolution; v += 1) {
      for (let u = 0; u < this.resolution; u += 1) {
        const coordinates = axis === 'x' ? [index, u, v] : axis === 'y' ? [u, index, v] : [u, v, index];
        const source = this.index(...coordinates);
        values[u + this.resolution * v] = boundary[source] ? 2 : this.occupancy[source];
      }
    }
    return values;
  }
}
