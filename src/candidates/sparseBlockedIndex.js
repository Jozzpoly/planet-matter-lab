import { stableHash } from '../core/stable.js';

function key3(a, b, c) { return `${a},${b},${c}`; }

export class SparseBlockedIndex {
  static id = 'B0-sparse-blocked-index';
  static track = 'B';
  static version = 1;

  constructor(scene, { resolution = 32, blockSize = 4 } = {}) {
    if (!Number.isInteger(resolution) || resolution < 8 || resolution > 96) throw new Error('resolution out of bounded pilot domain');
    if (!Number.isInteger(blockSize) || blockSize < 2 || resolution % blockSize !== 0) throw new Error('blockSize must divide resolution');
    this.scene = scene;
    this.resolution = resolution;
    this.blockSize = blockSize;
    this.bounds = scene.bounds;
    this.cellSize = (this.bounds * 2) / resolution;
    this.blocks = new Map();
    this.occupiedCells = 0;
    this.populate();
  }

  cellCenter(i, j, k) {
    const b = this.bounds;
    const h = this.cellSize;
    return [-b + (i + 0.5) * h, -b + (j + 0.5) * h, -b + (k + 0.5) * h];
  }

  populate() {
    for (let k = 0; k < this.resolution; k += 1) {
      for (let j = 0; j < this.resolution; j += 1) {
        for (let i = 0; i < this.resolution; i += 1) {
          if (!this.scene.contains(this.cellCenter(i, j, k))) continue;
          this.occupiedCells += 1;
          const bx = Math.floor(i / this.blockSize);
          const by = Math.floor(j / this.blockSize);
          const bz = Math.floor(k / this.blockSize);
          const key = key3(bx, by, bz);
          let block = this.blocks.get(key);
          if (!block) {
            block = { bx, by, bz, count: 0 };
            this.blocks.set(key, block);
          }
          block.count += 1;
        }
      }
    }
  }

  blockAabbs() {
    const h = this.cellSize * this.blockSize;
    const b = this.bounds;
    return [...this.blocks.values()].map(({ bx, by, bz, count }) => ({
      min: [-b + bx * h, -b + by * h, -b + bz * h],
      max: [-b + (bx + 1) * h, -b + (by + 1) * h, -b + (bz + 1) * h],
      count,
    }));
  }

  evidence() {
    const canonical = {
      sceneId: this.scene.id,
      transformId: this.scene.transform.id,
      resolution: this.resolution,
      blockSize: this.blockSize,
      occupiedCells: this.occupiedCells,
      blocks: [...this.blocks.entries()].sort(([a], [b]) => a.localeCompare(b)),
    };
    return {
      track: 'B',
      candidateId: SparseBlockedIndex.id,
      candidateVersion: SparseBlockedIndex.version,
      claims: {
        ownsSurfaceMesh: false,
        ownsMatterSemantics: false,
        storagePilotOnly: true,
      },
      stateHash: stableHash(canonical),
      resolution: this.resolution,
      blockSize: this.blockSize,
      occupiedCells: this.occupiedCells,
      activeBlocks: this.blocks.size,
      estimatedPayloadBytes: this.occupiedCells + this.blocks.size * 24,
    };
  }
}
