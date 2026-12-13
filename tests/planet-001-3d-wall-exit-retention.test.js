import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { tunneledSphereSignedDistance } from '../src/core/geometry/topologyTruth.js';

const RADIUS = 10;
const PADDING_CELLS = 5;
const TUNNEL_RADIUS = 4 / 3;
const RESOLUTIONS = [40, 56, 80];
const PHASES = [
  [-0.4, -0.4, -0.4], [-0.4, -0.4, 0.4], [-0.4, 0.4, -0.4], [-0.4, 0.4, 0.4],
  [0.4, -0.4, -0.4], [0.4, -0.4, 0.4], [0.4, 0.4, -0.4], [0.4, 0.4, 0.4],
  [0, 0, 0],
  [-0.4, 0, 0], [0.4, 0, 0], [0, -0.4, 0], [0, 0.4, 0], [0, 0, -0.4], [0, 0, 0.4],
];
const WALLS = [1, 1 / 3, 1 / 15];
const X_FRACTIONS = [-1, -0.75, 0, 0.75, 1];
const ANGLE_COUNT = 16;
const WALL_RADIAL_COUNT = 15;
const BORE_RADIAL_FRACTIONS = [0.1, 0.3, 0.5, 0.7, 0.9];
const EXTERIOR_OFFSETS_IN_CELLS = [0.25, 0.5, 1];

const EXPECTED = {
  40: [
    { wall: 1, retention: 0.94533333, midpoint: 1, raysAny: 1200, raysFull: 792, slicesFull: 45, x: [[-1, 0, 0.86333333], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0.86333333]] },
    { wall: 1 / 3, retention: 0.61244444, midpoint: 0.62, raysAny: 776, raysFull: 720, slicesFull: 45, x: [[-1, 0, 0.03111111], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0.03111111]] },
    { wall: 1 / 15, retention: 0.6, midpoint: 0.6, raysAny: 720, raysFull: 720, slicesFull: 45, x: [[-1, 0, 0], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0]] },
  ],
  56: [
    { wall: 1, retention: 0.98888889, midpoint: 1, raysAny: 1200, raysFull: 1000, slicesFull: 55, x: [[-1, 5, 0.97222222], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 5, 0.97222222]] },
    { wall: 1 / 3, retention: 0.67244444, midpoint: 0.66666667, raysAny: 928, raysFull: 720, slicesFull: 45, x: [[-1, 0, 0.18111111], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0.18111111]] },
    { wall: 1 / 15, retention: 0.6, midpoint: 0.6, raysAny: 720, raysFull: 720, slicesFull: 45, x: [[-1, 0, 0], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0]] },
  ],
  80: [
    { wall: 1, retention: 1, midpoint: 1, raysAny: 1200, raysFull: 1200, slicesFull: 75, x: [[-1, 15, 1], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 15, 1]] },
    { wall: 1 / 3, retention: 0.83777778, midpoint: 0.92666667, raysAny: 1144, raysFull: 736, slicesFull: 45, x: [[-1, 0, 0.59444444], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0.59444444]] },
    { wall: 1 / 15, retention: 0.60311111, midpoint: 0.6, raysAny: 728, raysFull: 720, slicesFull: 45, x: [[-1, 0, 0.00777778], [-0.75, 15, 1], [0, 15, 1], [0.75, 15, 1], [1, 0, 0.00777778]] },
  ],
};

const f = Math.fround;
const mix64 = (a, b, t) => a * (1 - t) + b * t;
const mix32 = (a, b, t) => f(f(a * f(1 - t)) + f(b * t));

const sampleStoredFloat64 = (grid, origin, cellSize, point) => {
  const q = [point.x, point.y, point.z].map((value, axis) =>
    Math.max(0, Math.min(grid.cellResolution, (value - origin[axis]) / cellSize)),
  );
  const base = q.map((value) => Math.min(grid.cellResolution - 1, Math.floor(value)));
  const fraction = q.map((value, axis) => Math.max(0, Math.min(1, value - base[axis])));
  const value = (dx, dy, dz) => grid.value(base[0] + dx, base[1] + dy, base[2] + dz);
  const x00 = mix64(value(0, 0, 0), value(1, 0, 0), fraction[0]);
  const x10 = mix64(value(0, 1, 0), value(1, 1, 0), fraction[0]);
  const x01 = mix64(value(0, 0, 1), value(1, 0, 1), fraction[0]);
  const x11 = mix64(value(0, 1, 1), value(1, 1, 1), fraction[0]);
  return mix64(mix64(x00, x10, fraction[1]), mix64(x01, x11, fraction[1]), fraction[2]);
};

// Emulates Float32 R32F upload and the nested trilinear shader mix order.
// This is arithmetic cross-checking, not a real WebGL driver test.
const sampleUploadedFloat32 = (grid, values, origin, cellSize, point) => {
  const floatOrigin = origin.map(f);
  const floatCellSize = f(cellSize);
  const q = [point.x, point.y, point.z].map((value, axis) =>
    f(f(f(value) - floatOrigin[axis]) / floatCellSize),
  );
  const clamped = q.map((value) => Math.max(0, Math.min(grid.cellResolution, value)));
  const base = clamped.map((value) => Math.min(grid.cellResolution - 1, Math.floor(value)));
  const fraction = clamped.map((value, axis) => f(Math.max(0, Math.min(1, f(value - base[axis])))));
  const value = (dx, dy, dz) => values[grid.index(base[0] + dx, base[1] + dy, base[2] + dz)];
  const x00 = mix32(value(0, 0, 0), value(1, 0, 0), fraction[0]);
  const x10 = mix32(value(0, 1, 0), value(1, 1, 0), fraction[0]);
  const x01 = mix32(value(0, 0, 1), value(1, 0, 1), fraction[0]);
  const x11 = mix32(value(0, 1, 1), value(1, 1, 1), fraction[0]);
  return mix32(mix32(x00, x10, fraction[1]), mix32(x01, x11, fraction[1]), fraction[2]);
};

const round = (value) => Number(value.toFixed(8));

test('PLANET-001 3D tunnel-wall retention checks material, bore air and exterior air across axial and azimuthal probes', () => {
  assert.equal(PHASES.length, 15);
  assert.equal(PHASES.length * X_FRACTIONS.length * ANGLE_COUNT * WALL_RADIAL_COUNT, 18000);

  for (const resolution of RESOLUTIONS) {
    const cellSize = (2 * RADIUS) / (resolution - 2 * PADDING_CELLS);

    for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
      const wall = WALLS[wallIndex];
      const xmax = Math.sqrt(RADIUS ** 2 - (TUNNEL_RADIUS + wall) ** 2);
      const totals = {
        wallSamples: 0, wallSolid: 0, wallMidpointSamples: 0, wallMidpointSolid: 0,
        boreSamples: 0, boreAir: 0, exteriorSamples: 0, exteriorAir: 0,
        f32Compared: 0, f32SignMismatches: 0,
        rays: 0, raysAny: 0, raysFull: 0,
        slices: 0, slicesWallFull: 0, slicesBoreClear: 0, slicesExteriorClear: 0, slicesAllValid: 0,
      };
      const byX = Object.fromEntries(X_FRACTIONS.map((fraction) => [fraction, {
        slices: 0, wallFull: 0, boreClear: 0, exteriorClear: 0, allValid: 0, wallRetention: 0,
      }]));

      for (const phase of PHASES) {
        const grid = new ScalarVertexGrid({
          cellResolution: resolution,
          cellSize,
          offsetFractions: phase,
          sampler: (point) => tunneledSphereSignedDistance(point, RADIUS, TUNNEL_RADIUS),
        });
        const floatValues = Float32Array.from(grid.values);
        const halfExtent = resolution * cellSize * 0.5;
        const origin = phase.map((offset) => -halfExtent + offset * cellSize);

        for (const xFraction of X_FRACTIONS) {
          const x = xFraction * xmax;
          const outerSectionRadius = Math.sqrt(RADIUS ** 2 - x ** 2);
          const xStats = byX[xFraction];
          let wallSolidInSlice = 0;
          let boreAirInSlice = 0;
          let exteriorAirInSlice = 0;
          const wallTotalInSlice = ANGLE_COUNT * WALL_RADIAL_COUNT;
          const boreTotalInSlice = ANGLE_COUNT * BORE_RADIAL_FRACTIONS.length;
          const exteriorTotalInSlice = ANGLE_COUNT * EXTERIOR_OFFSETS_IN_CELLS.length;

          for (let angleIndex = 0; angleIndex < ANGLE_COUNT; angleIndex += 1) {
            const angle = angleIndex / ANGLE_COUNT * Math.PI * 2;
            const cosine = Math.cos(angle);
            const sine = Math.sin(angle);
            let wallSolidInRay = 0;

            for (let radialIndex = 1; radialIndex <= WALL_RADIAL_COUNT; radialIndex += 1) {
              const fraction = radialIndex / (WALL_RADIAL_COUNT + 1);
              const radius = TUNNEL_RADIUS + wall * fraction;
              const point = { x, y: radius * cosine, z: radius * sine };
              assert.ok(tunneledSphereSignedDistance(point, RADIUS, TUNNEL_RADIUS) < 0,
                `resolution ${resolution}, phase ${phase}, wall ${wall}: material probe must be analytic solid`);

              const value64 = sampleStoredFloat64(grid, origin, cellSize, point);
              const value32 = sampleUploadedFloat32(grid, floatValues, origin, cellSize, point);
              const isSolid = value64 <= 0;
              if ((value64 <= 0) !== (value32 <= 0)) totals.f32SignMismatches += 1;
              totals.f32Compared += 1;
              totals.wallSamples += 1;
              if (isSolid) {
                totals.wallSolid += 1;
                wallSolidInSlice += 1;
                wallSolidInRay += 1;
              }
              if (radialIndex === (WALL_RADIAL_COUNT + 1) / 2) {
                totals.wallMidpointSamples += 1;
                if (isSolid) totals.wallMidpointSolid += 1;
              }
            }

            totals.rays += 1;
            if (wallSolidInRay > 0) totals.raysAny += 1;
            if (wallSolidInRay === WALL_RADIAL_COUNT) totals.raysFull += 1;

            for (const fraction of BORE_RADIAL_FRACTIONS) {
              const radius = TUNNEL_RADIUS * fraction;
              const point = { x, y: radius * cosine, z: radius * sine };
              assert.ok(tunneledSphereSignedDistance(point, RADIUS, TUNNEL_RADIUS) > 0,
                `resolution ${resolution}, phase ${phase}, wall ${wall}: bore probe must be analytic air`);
              const value64 = sampleStoredFloat64(grid, origin, cellSize, point);
              const value32 = sampleUploadedFloat32(grid, floatValues, origin, cellSize, point);
              if ((value64 > 0) !== (value32 > 0)) totals.f32SignMismatches += 1;
              totals.f32Compared += 1;
              totals.boreSamples += 1;
              if (value64 > 0) {
                totals.boreAir += 1;
                boreAirInSlice += 1;
              }
            }

            for (const offset of EXTERIOR_OFFSETS_IN_CELLS) {
              const radius = outerSectionRadius + offset * cellSize;
              const point = { x, y: radius * cosine, z: radius * sine };
              assert.ok(tunneledSphereSignedDistance(point, RADIUS, TUNNEL_RADIUS) > 0,
                `resolution ${resolution}, phase ${phase}, wall ${wall}: exterior probe must be analytic air`);
              const value64 = sampleStoredFloat64(grid, origin, cellSize, point);
              const value32 = sampleUploadedFloat32(grid, floatValues, origin, cellSize, point);
              if ((value64 > 0) !== (value32 > 0)) totals.f32SignMismatches += 1;
              totals.f32Compared += 1;
              totals.exteriorSamples += 1;
              if (value64 > 0) {
                totals.exteriorAir += 1;
                exteriorAirInSlice += 1;
              }
            }
          }

          totals.slices += 1;
          xStats.slices += 1;
          xStats.wallRetention += wallSolidInSlice / wallTotalInSlice;
          const wallFull = wallSolidInSlice === wallTotalInSlice;
          const boreClear = boreAirInSlice === boreTotalInSlice;
          const exteriorClear = exteriorAirInSlice === exteriorTotalInSlice;
          if (wallFull) {
            totals.slicesWallFull += 1;
            xStats.wallFull += 1;
          }
          if (boreClear) {
            totals.slicesBoreClear += 1;
            xStats.boreClear += 1;
          }
          if (exteriorClear) {
            totals.slicesExteriorClear += 1;
            xStats.exteriorClear += 1;
          }
          if (wallFull && boreClear && exteriorClear) {
            totals.slicesAllValid += 1;
            xStats.allValid += 1;
          }
        }
      }

      const boreAirRetention = round(totals.boreAir / totals.boreSamples);
      const exteriorAirRetention = round(totals.exteriorAir / totals.exteriorSamples);
      assert.equal(boreAirRetention, 1, `resolution ${resolution}, wall ${wall}: tunnel bore must remain air`);
      assert.equal(exteriorAirRetention, 1, `resolution ${resolution}, wall ${wall}: exterior must remain air`);
      assert.equal(totals.f32SignMismatches, 0, `resolution ${resolution}, wall ${wall}: Float32 emulation sign agreement`);
      assert.equal(totals.f32Compared, 27600, `resolution ${resolution}, wall ${wall}: Float32 comparison sample count`);
      for (const fraction of X_FRACTIONS) {
        assert.equal(byX[fraction].boreClear, PHASES.length, `resolution ${resolution}, wall ${wall}, x=${fraction}: bore air`);
        assert.equal(byX[fraction].exteriorClear, PHASES.length, `resolution ${resolution}, wall ${wall}, x=${fraction}: exterior air`);
        assert.equal(byX[fraction].allValid, byX[fraction].wallFull, `resolution ${resolution}, wall ${wall}, x=${fraction}: complete material/air slice`);
      }
      const actual = {
        wall,
        retention: round(totals.wallSolid / totals.wallSamples),
        midpoint: round(totals.wallMidpointSolid / totals.wallMidpointSamples),
        raysAny: totals.raysAny,
        raysFull: totals.raysFull,
        slicesFull: totals.slicesAllValid,
        x: X_FRACTIONS.map((fraction) => [
          fraction,
          byX[fraction].wallFull,
          round(byX[fraction].wallRetention / byX[fraction].slices),
        ]),
      };
      const expected = EXPECTED[resolution][wallIndex];
      assert.deepEqual(actual, expected, `resolution ${resolution}, physical wall ${wall} wu`);
    }
  }
});
