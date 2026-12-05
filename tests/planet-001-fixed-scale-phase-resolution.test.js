import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { tunneledSphereSignedDistance } from '../src/core/geometry/topologyTruth.js';

const RADIUS = 10;
const PADDING_CELLS = 5;
const PHYSICAL_TUNNEL_RADIUS = 4 / 3;
const RESOLUTIONS = [32, 40, 56, 80];
const PHASES = [-0.4, -0.2, 0, 0.2, 0.4];
const WALLS = [1, 1 / 3, 1 / 15];
const PROFILE_SAMPLES = 31;

// Fixed-scale negative-control counts from the exact ScalarVertexGrid and
// analytic truth implementations at the current research baseline.
const EXPECTED = {
  32: [
    { midpointSolid: 80, anySolid: 108, solidSamples: 1756 },
    { midpointSolid: 5, anySolid: 7, solidSamples: 90 },
    { midpointSolid: 0, anySolid: 0, solidSamples: 0 },
  ],
  40: [
    { midpointSolid: 125, anySolid: 125, solidSamples: 3171 },
    { midpointSolid: 12, anySolid: 29, solidSamples: 265 },
    { midpointSolid: 0, anySolid: 0, solidSamples: 0 },
  ],
  56: [
    { midpointSolid: 125, anySolid: 125, solidSamples: 3711 },
    { midpointSolid: 15, anySolid: 42, solidSamples: 494 },
    { midpointSolid: 0, anySolid: 0, solidSamples: 0 },
  ],
  80: [
    { midpointSolid: 125, anySolid: 125, solidSamples: 3862 },
    { midpointSolid: 80, anySolid: 115, solidSamples: 1808 },
    { midpointSolid: 0, anySolid: 5, solidSamples: 60 },
  ],
};

const mix = (a, b, t) => a * (1 - t) + b * t;

// CPU Float64 equivalent of the trilinear interpolation order used by
// PLANET-001's R32F WebGL field lookup, before the texture upload conversion.
const sampleStoredTrilinearField = (grid, origin, cellSize, point) => {
  const q = [point.x, point.y, point.z].map((value, axis) =>
    Math.max(0, Math.min(grid.cellResolution, (value - origin[axis]) / cellSize)),
  );
  const base = q.map((value) => Math.min(grid.cellResolution - 1, Math.floor(value)));
  const f = q.map((value, axis) => Math.max(0, Math.min(1, value - base[axis])));
  const value = (dx, dy, dz) => grid.value(base[0] + dx, base[1] + dy, base[2] + dz);
  const x00 = mix(value(0, 0, 0), value(1, 0, 0), f[0]);
  const x10 = mix(value(0, 1, 0), value(1, 1, 0), f[0]);
  const x01 = mix(value(0, 0, 1), value(1, 0, 1), f[0]);
  const x11 = mix(value(0, 1, 1), value(1, 1, 1), f[0]);
  return mix(mix(x00, x10, f[1]), mix(x01, x11, f[1]), f[2]);
};

test('PLANET-001 fixed-world-scale wall retention baseline across independent XYZ phases and resolutions', () => {
  const phaseCombinations = PHASES.length ** 3;
  assert.equal(phaseCombinations, 125);

  for (const resolution of RESOLUTIONS) {
    const cellSize = (2 * RADIUS) / (resolution - 2 * PADDING_CELLS);
    const tunnelRadiusCells = PHYSICAL_TUNNEL_RADIUS / cellSize;
    assert.ok(tunnelRadiusCells > 0.25);
    assert.ok(tunnelRadiusCells < (resolution - 2 * PADDING_CELLS) / 2);

    const observed = WALLS.map(() => ({
      midpointSolid: 0,
      anySolid: 0,
      solidSamples: 0,
    }));

    for (const phaseX of PHASES) {
      for (const phaseY of PHASES) {
        for (const phaseZ of PHASES) {
          const offsets = [phaseX, phaseY, phaseZ];
          const grid = new ScalarVertexGrid({
            cellResolution: resolution,
            cellSize,
            offsetFractions: offsets,
            sampler: (point) => tunneledSphereSignedDistance(point, RADIUS, PHYSICAL_TUNNEL_RADIUS),
          });
          const halfExtent = resolution * cellSize * 0.5;
          const origin = offsets.map((offset) => -halfExtent + offset * cellSize);

          for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
            const wallThickness = WALLS[wallIndex];
            const outerSectionRadius = PHYSICAL_TUNNEL_RADIUS + wallThickness;
            const x = Math.sqrt(RADIUS ** 2 - outerSectionRadius ** 2);
            let phaseContainsAnySolid = false;

            for (let sampleIndex = 1; sampleIndex <= PROFILE_SAMPLES; sampleIndex += 1) {
              const fraction = sampleIndex / (PROFILE_SAMPLES + 1);
              const point = {
                x,
                y: PHYSICAL_TUNNEL_RADIUS + wallThickness * fraction,
                z: 0,
              };
              const truth = tunneledSphereSignedDistance(point, RADIUS, PHYSICAL_TUNNEL_RADIUS);
              assert.ok(truth < 0, `resolution ${resolution}, phase ${offsets}, wall ${wallThickness}: analytic probe must be material`);

              const field = sampleStoredTrilinearField(grid, origin, cellSize, point);
              if (field <= 0) {
                observed[wallIndex].solidSamples += 1;
                phaseContainsAnySolid = true;
                if (sampleIndex === (PROFILE_SAMPLES + 1) / 2) observed[wallIndex].midpointSolid += 1;
              }
            }

            if (phaseContainsAnySolid) observed[wallIndex].anySolid += 1;
          }
        }
      }
    }

    for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
      assert.deepEqual(
        observed[wallIndex],
        EXPECTED[resolution][wallIndex],
        `resolution ${resolution}, physical wall ${WALLS[wallIndex]} wu, tunnel radius ${PHYSICAL_TUNNEL_RADIUS} wu, ${phaseCombinations} independent phase combinations`,
      );
    }
  }
});
