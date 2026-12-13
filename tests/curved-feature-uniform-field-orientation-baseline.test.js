import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';

const RADIUS = 10;
const BORE = 4 / 3;
const PADDING = 5;
const RESOLUTIONS = [40, 80];
const AXES = [
  { id: 'x', value: { x: 1, y: 0, z: 0 } },
  { id: 'y', value: { x: 0, y: 1, z: 0 } },
  { id: 'oblique', value: { x: 2, y: 3, z: 4 } },
];
const PHASES = [[0, 0, 0], [0.4, 0, 0], [-0.4, 0, 0], [0, 0.4, 0], [0, 0, 0.4]];
const WALLS = [1, 1 / 3, 1 / 15];
const AXIAL_STATIONS = [-1, 0, 1];
const ANGLES = 12;
const WALL_SAMPLES = 15;
const EXPECTED = {
  40: {
    x: [
      { retention: 0.902222, midpoint: 1, fullRays: 84, validSlices: 7, exitRetention: 0.853333, exitAnyRays: 120, exitFullRays: 24, exitCompleteSections: 2, boreAir: 1, exteriorAir: 1 },
      { retention: 0.374815, midpoint: 0.422222, fullRays: 60, validSlices: 5, exitRetention: 0.062222, exitAnyRays: 16, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.333333, midpoint: 0.333333, fullRays: 60, validSlices: 5, exitRetention: 0, exitAnyRays: 0, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
    ],
    y: [
      { retention: 0.885926, midpoint: 1, fullRays: 72, validSlices: 6, exitRetention: 0.828889, exitAnyRays: 120, exitFullRays: 12, exitCompleteSections: 1, boreAir: 1, exteriorAir: 1 },
      { retention: 0.354074, midpoint: 0.377778, fullRays: 60, validSlices: 5, exitRetention: 0.031111, exitAnyRays: 8, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.333333, midpoint: 0.333333, fullRays: 60, validSlices: 5, exitRetention: 0, exitAnyRays: 0, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
    ],
    oblique: [
      { retention: 0.89037, midpoint: 1, fullRays: 90, validSlices: 5, exitRetention: 0.835556, exitAnyRays: 120, exitFullRays: 30, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.396296, midpoint: 0.427778, fullRays: 60, validSlices: 5, exitRetention: 0.094444, exitAnyRays: 22, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.333333, midpoint: 0.333333, fullRays: 60, validSlices: 5, exitRetention: 0, exitAnyRays: 0, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
    ],
  },
  80: {
    x: [
      { retention: 1, midpoint: 1, fullRays: 180, validSlices: 15, exitRetention: 1, exitAnyRays: 120, exitFullRays: 120, exitCompleteSections: 10, boreAir: 1, exteriorAir: 1 },
      { retention: 0.601481, midpoint: 0.622222, fullRays: 60, validSlices: 5, exitRetention: 0.402222, exitAnyRays: 104, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.333333, midpoint: 0.333333, fullRays: 60, validSlices: 5, exitRetention: 0, exitAnyRays: 0, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
    ],
    y: [
      { retention: 1, midpoint: 1, fullRays: 180, validSlices: 15, exitRetention: 1, exitAnyRays: 120, exitFullRays: 120, exitCompleteSections: 10, boreAir: 1, exteriorAir: 1 },
      { retention: 0.560741, midpoint: 0.588889, fullRays: 60, validSlices: 5, exitRetention: 0.341111, exitAnyRays: 100, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.333333, midpoint: 0.333333, fullRays: 60, validSlices: 5, exitRetention: 0, exitAnyRays: 0, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
    ],
    oblique: [
      { retention: 1, midpoint: 1, fullRays: 180, validSlices: 15, exitRetention: 1, exitAnyRays: 120, exitFullRays: 120, exitCompleteSections: 10, boreAir: 1, exteriorAir: 1 },
      { retention: 0.655926, midpoint: 0.694444, fullRays: 62, validSlices: 5, exitRetention: 0.483889, exitAnyRays: 98, exitFullRays: 2, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
      { retention: 0.336296, midpoint: 0.338889, fullRays: 60, validSlices: 5, exitRetention: 0.004444, exitAnyRays: 1, exitFullRays: 0, exitCompleteSections: 0, boreAir: 1, exteriorAir: 1 },
    ],
  },
};

const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const norm = (a) => Math.hypot(a.x, a.y, a.z);
const normalize = (a) => { const length = norm(a); return { x: a.x / length, y: a.y / length, z: a.z / length }; };
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const mix = (a, b, t) => a * (1 - t) + b * t;
const round = (value) => Number(value.toFixed(6));

const sphereCylinderField = (point, axis) => {
  const hostValue = norm(point) - RADIUS;
  const axial = dot(point, axis);
  const radial = {
    x: point.x - axis.x * axial,
    y: point.y - axis.y * axial,
    z: point.z - axis.z * axial,
  };
  return Math.max(hostValue, BORE - norm(radial));
};

const sampleStoredTrilinear = (grid, origin, cellSize, point) => {
  const q = [point.x, point.y, point.z].map((value, axis) =>
    Math.max(0, Math.min(grid.cellResolution, (value - origin[axis]) / cellSize)),
  );
  const base = q.map((value) => Math.min(grid.cellResolution - 1, Math.floor(value)));
  const fraction = q.map((value, axis) => Math.max(0, Math.min(1, value - base[axis])));
  const value = (dx, dy, dz) => grid.value(base[0] + dx, base[1] + dy, base[2] + dz);
  const x00 = mix(value(0, 0, 0), value(1, 0, 0), fraction[0]);
  const x10 = mix(value(0, 1, 0), value(1, 1, 0), fraction[0]);
  const x01 = mix(value(0, 0, 1), value(1, 0, 1), fraction[0]);
  const x11 = mix(value(0, 1, 1), value(1, 1, 1), fraction[0]);
  return mix(mix(x00, x10, fraction[1]), mix(x01, x11, fraction[1]), fraction[2]);
};

test('uniform stored field records orientation-dependent tunnel-exit wall loss at fixed world scale', () => {
  for (const resolution of RESOLUTIONS) {
    const cellSize = (2 * RADIUS) / (resolution - 2 * PADDING);
    for (const axisCase of AXES) {
      const axis = normalize(axisCase.value);
      const reference = Math.abs(axis.x) <= Math.abs(axis.y) && Math.abs(axis.x) <= Math.abs(axis.z)
        ? { x: 1, y: 0, z: 0 }
        : Math.abs(axis.y) <= Math.abs(axis.z) ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 };
      const basisU = normalize(cross(reference, axis));
      const basisV = cross(axis, basisU);

      for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
        const wall = WALLS[wallIndex];
        const totals = {
          wallSamples: 0, wallSolid: 0, midpointSamples: 0, midpointSolid: 0,
          anyRays: 0, fullRays: 0, validSlices: 0,
          exitWallSamples: 0, exitWallSolid: 0, exitAnyRays: 0, exitFullRays: 0, exitCompleteSections: 0,
          boreSamples: 0, boreAir: 0, exteriorSamples: 0, exteriorAir: 0,
        };

        for (const phase of PHASES) {
          const grid = new ScalarVertexGrid({
            cellResolution: resolution,
            cellSize,
            offsetFractions: phase,
            sampler: (point) => sphereCylinderField(point, axis),
          });
          const halfExtent = resolution * cellSize * 0.5;
          const origin = phase.map((offset) => -halfExtent + offset * cellSize);
          const xMax = Math.sqrt(RADIUS ** 2 - (BORE + wall) ** 2);

          for (const station of AXIAL_STATIONS) {
            const axial = station * xMax;
            const outerSectionRadius = Math.sqrt(RADIUS ** 2 - axial ** 2);
            let sliceWallSolid = 0;
            let sliceBoreAir = 0;
            let sliceExteriorAir = 0;
            const totalWallInSlice = ANGLES * WALL_SAMPLES;

            for (let angleIndex = 0; angleIndex < ANGLES; angleIndex += 1) {
              const angle = angleIndex / ANGLES * Math.PI * 2;
              const radialDirection = {
                x: basisU.x * Math.cos(angle) + basisV.x * Math.sin(angle),
                y: basisU.y * Math.cos(angle) + basisV.y * Math.sin(angle),
                z: basisU.z * Math.cos(angle) + basisV.z * Math.sin(angle),
              };
              let raySolid = 0;

              for (let radialIndex = 1; radialIndex <= WALL_SAMPLES; radialIndex += 1) {
                const fraction = radialIndex / (WALL_SAMPLES + 1);
                const radius = BORE + wall * fraction;
                const point = {
                  x: axis.x * axial + radialDirection.x * radius,
                  y: axis.y * axial + radialDirection.y * radius,
                  z: axis.z * axial + radialDirection.z * radius,
                };
                assert.ok(sphereCylinderField(point, axis) < 0, 'analytic wall probe must be material');
                const field = sampleStoredTrilinear(grid, origin, cellSize, point);
                totals.wallSamples += 1;
                if (station !== 0) totals.exitWallSamples += 1;
                if (field <= 0) {
                  totals.wallSolid += 1;
                  sliceWallSolid += 1;
                  raySolid += 1;
                  if (station !== 0) totals.exitWallSolid += 1;
                }
                if (radialIndex === 8) {
                  totals.midpointSamples += 1;
                  if (field <= 0) totals.midpointSolid += 1;
                }
              }

              if (raySolid > 0) {
                totals.anyRays += 1;
                if (station !== 0) totals.exitAnyRays += 1;
              }
              if (raySolid === WALL_SAMPLES) {
                totals.fullRays += 1;
                if (station !== 0) totals.exitFullRays += 1;
              }

              for (const fraction of [0.1, 0.5, 0.9]) {
                const radius = BORE * fraction;
                const point = {
                  x: axis.x * axial + radialDirection.x * radius,
                  y: axis.y * axial + radialDirection.y * radius,
                  z: axis.z * axial + radialDirection.z * radius,
                };
                assert.ok(sphereCylinderField(point, axis) > 0, 'analytic bore probe must be air');
                totals.boreSamples += 1;
                if (sampleStoredTrilinear(grid, origin, cellSize, point) > 0) {
                  totals.boreAir += 1;
                  sliceBoreAir += 1;
                }
              }

              for (const offset of [0.5, 1.5]) {
                const radius = outerSectionRadius + offset * cellSize;
                const point = {
                  x: axis.x * axial + radialDirection.x * radius,
                  y: axis.y * axial + radialDirection.y * radius,
                  z: axis.z * axial + radialDirection.z * radius,
                };
                assert.ok(sphereCylinderField(point, axis) > 0, 'analytic exterior probe must be air');
                totals.exteriorSamples += 1;
                if (sampleStoredTrilinear(grid, origin, cellSize, point) > 0) {
                  totals.exteriorAir += 1;
                  sliceExteriorAir += 1;
                }
              }
            }

            const complete = sliceWallSolid === totalWallInSlice
              && sliceBoreAir === ANGLES * 3
              && sliceExteriorAir === ANGLES * 2;
            if (complete) {
              totals.validSlices += 1;
              if (station !== 0) totals.exitCompleteSections += 1;
            }
          }
        }

        const actual = {
          retention: round(totals.wallSolid / totals.wallSamples),
          midpoint: round(totals.midpointSolid / totals.midpointSamples),
          fullRays: totals.fullRays,
          validSlices: totals.validSlices,
          exitRetention: round(totals.exitWallSolid / totals.exitWallSamples),
          exitAnyRays: totals.exitAnyRays,
          exitFullRays: totals.exitFullRays,
          exitCompleteSections: totals.exitCompleteSections,
          boreAir: round(totals.boreAir / totals.boreSamples),
          exteriorAir: round(totals.exteriorAir / totals.exteriorSamples),
        };
        assert.deepEqual(actual, EXPECTED[resolution][axisCase.id][wallIndex],
          `resolution ${resolution}, axis ${axisCase.id}, wall ${wall} wu`);
      }
    }
  }
});
