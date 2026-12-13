import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';

const RADIUS = 10;
const CELL_RESOLUTION = 40;
const PADDING_CELLS = 5;
const TUNNEL_RADIUS_CELLS = 2;
const CELL_SIZE = (2 * RADIUS) / (CELL_RESOLUTION - 2 * PADDING_CELLS);
const TUNNEL_RADIUS = TUNNEL_RADIUS_CELLS * CELL_SIZE;
const PHASES = [-0.4, -0.2, 0, 0.2, 0.4];

const mix = (a, b, t) => a * (1 - t) + b * t;

// Mirrors the trilinear field lookup used by the PLANET-001 WebGL raymarcher,
// but reads the authoritative CPU Float64 grid samples for a deterministic test.
const sampleStoredTrilinearField = (specimen, point) => {
  const { grid, metadata } = specimen;
  const origin = [metadata.gridOrigin.x, metadata.gridOrigin.y, metadata.gridOrigin.z];
  const q = [point.x, point.y, point.z].map((value, axis) =>
    Math.max(0, Math.min(grid.cellResolution, (value - origin[axis]) / grid.cellSize)),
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

test('PLANET-001 records the current sub-cell wall loss as a five-phase negative control', () => {
  const wallCases = [
    { label: '1.5 cells', thickness: CELL_SIZE * 1.5, expectedFieldClass: 'solid' },
    { label: '0.5 cells', thickness: CELL_SIZE * 0.5, expectedFieldClass: 'air' },
    { label: '0.1 cells', thickness: CELL_SIZE * 0.1, expectedFieldClass: 'air' },
  ];

  for (const phase of PHASES) {
    const specimen = createPlanetSpecimen({
      radius: RADIUS,
      cellResolution: CELL_RESOLUTION,
      paddingCells: PADDING_CELLS,
      tunnelRadiusCells: TUNNEL_RADIUS_CELLS,
      offsetFractions: [phase, phase, phase],
    });

    for (const wall of wallCases) {
      const outerRadius = TUNNEL_RADIUS + wall.thickness;
      const x = Math.sqrt(RADIUS ** 2 - outerRadius ** 2);
      const probe = { x, y: TUNNEL_RADIUS + wall.thickness * 0.5, z: 0 };
      const analyticTruth = specimen.truth(probe);
      const storedField = sampleStoredTrilinearField(specimen, probe);
      const actualFieldClass = storedField <= 0 ? 'solid' : 'air';

      assert.ok(analyticTruth < 0,
        `phase ${phase}, ${wall.label}: analytic probe must lie inside material`);
      assert.equal(actualFieldClass, wall.expectedFieldClass,
        `phase ${phase}, ${wall.label}: unexpected stored-field sign (${storedField})`);
    }
  }
});
