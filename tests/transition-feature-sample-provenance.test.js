import test from 'node:test';
import assert from 'node:assert/strict';
import { IndependentScalarChunk } from '../src/core/chunks/IndependentScalarChunk.js';
import { buildTransitionCell } from '../src/core/transition/TransitionCell.js';

const FINE_RESOLUTION = 32;
const COARSE_RESOLUTION = 16;
const HALF_EXTENT = 14;
const FINE_CELL_SIZE = (2 * HALF_EXTENT) / FINE_RESOLUTION;
const COARSE_CELL_SIZE = 2 * FINE_CELL_SIZE;
const COARSE_SPLIT = COARSE_RESOLUTION / 2;
const PHASES = [
  [0, 0, 0],
  [0.25, -0.25, 0.1],
  [-0.49, 0.49, -0.3],
];

const sphere = (point) =>
  Math.hypot(point.x, point.y, point.z) - 10;

const samplers = {
  sphere,
  tunnel: (point) => Math.max(
    sphere(point),
    2.4 - Math.hypot(point.y, point.z),
  ),
  planeCut: (point) => Math.max(
    sphere(point),
    point.x * 0.73 + point.y * 0.31 - point.z * 0.61 - 0.6,
  ),
};

const indexFromPosition = (grid, point) => {
  const values = ['x', 'y', 'z'].map((axis, axisIndex) => {
    const global = Math.round(
      (point[axis] + grid.halfExtent - grid.coordinateDrift[axisIndex])
        / grid.cellSize
        - grid.offsetFractions[axisIndex],
    );
    const reconstructed = grid.vertexPosition(
      global - grid.cellOrigin[0],
      global - grid.cellOrigin[1],
      global - grid.cellOrigin[2],
    );
    return {
      global,
      local: global - grid.cellOrigin[axisIndex],
      positionError: Math.abs(reconstructed[axis] - point[axis]),
    };
  });

  return {
    x: values[0].local,
    y: values[1].local,
    z: values[2].local,
    maxPositionError: Math.max(...values.map((entry) => entry.positionError)),
  };
};

test('all transition-cell vertices map to existing fine-grid samples without new sampler calls', () => {
  for (const [scene, sampler] of Object.entries(samplers)) {
    for (const phase of PHASES) {
      let samplerCalls = 0;
      const countedSampler = (point) => {
        samplerCalls += 1;
        return sampler(point);
      };
      const fine = new IndependentScalarChunk({
        globalCellResolution: FINE_RESOLUTION,
        chunkCellResolution: FINE_RESOLUTION,
        cellOrigin: [0, 0, 0],
        cellSize: FINE_CELL_SIZE,
        offsetFractions: phase,
        sampler: countedSampler,
      });
      const coarse = new IndependentScalarChunk({
        globalCellResolution: COARSE_RESOLUTION,
        chunkCellResolution: COARSE_RESOLUTION,
        cellOrigin: [0, 0, 0],
        cellSize: COARSE_CELL_SIZE,
        offsetFractions: phase.map((value) => value / 2),
        sampler: countedSampler,
      });
      const populatedSamplerCalls = samplerCalls;
      let transitionVertexOccurrences = 0;
      let unmappableVertexCount = 0;
      let maximumPositionError = 0;
      let maximumStoredValueDifference = 0;
      let maximumSharedCoarseValueDifference = 0;

      for (let y = 0; y < COARSE_RESOLUTION; y += 1) {
        for (let z = 0; z < COARSE_RESOLUTION; z += 1) {
          const origin = coarse.vertexPosition(COARSE_SPLIT, y, z);
          const cell = buildTransitionCell({
            x0: origin.x,
            y0: origin.y,
            z0: origin.z,
            fineCellSize: FINE_CELL_SIZE,
          });
          const vertices = [
            ...cell.fine.flat(),
            ...cell.coarse.flat(),
            cell.centre,
          ];

          for (const point of vertices) {
            transitionVertexOccurrences += 1;
            const mapped = indexFromPosition(fine, point);
            maximumPositionError = Math.max(
              maximumPositionError,
              mapped.maxPositionError,
            );
            if (mapped.maxPositionError > 1e-12
              || mapped.x < 0 || mapped.x > FINE_RESOLUTION
              || mapped.y < 0 || mapped.y > FINE_RESOLUTION
              || mapped.z < 0 || mapped.z > FINE_RESOLUTION) {
              unmappableVertexCount += 1;
              continue;
            }

            // Reading the stored value does not invoke the sampler.
            const storedValue = fine.value(mapped.x, mapped.y, mapped.z);
            assert.ok(Number.isFinite(storedValue));
          }

          for (const row of cell.coarse) {
            for (const point of row) {
              const mappedFine = indexFromPosition(fine, point);
              const mappedCoarse = indexFromPosition(coarse, point);
              assert.ok(mappedFine.maxPositionError <= 1e-12);
              assert.ok(mappedCoarse.maxPositionError <= 1e-12);
              const fineValue = fine.value(
                mappedFine.x, mappedFine.y, mappedFine.z,
              );
              const coarseValue = coarse.value(
                mappedCoarse.x, mappedCoarse.y, mappedCoarse.z,
              );
              maximumSharedCoarseValueDifference = Math.max(
                maximumSharedCoarseValueDifference,
                Math.abs(fineValue - coarseValue),
              );
            }
          }
        }
      }

      assert.equal(transitionVertexOccurrences, 14 * COARSE_RESOLUTION ** 2);
      assert.equal(unmappableVertexCount, 0, `${scene}, phase ${phase.join(',')}`);
      assert.ok(maximumPositionError <= 1e-12);
      assert.equal(maximumStoredValueDifference, 0);
      assert.equal(maximumSharedCoarseValueDifference, 0);
      assert.equal(
        samplerCalls,
        populatedSamplerCalls,
        'transition-cell construction and stored-value lookup must not invoke the sampler',
      );
    }
  }
});
