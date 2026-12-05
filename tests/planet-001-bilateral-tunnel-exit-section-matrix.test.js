import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';
import { extractTrilinearPlaneSegments } from '../src/core/surface/trilinearPlaneSection.js';
import { extractTrianglePlaneSegments, analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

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
const SIDES = [-1, 1];

const EXPECTED = {
  40: {
    field: [
      { empty: 0, exactTwo: 15, loops: [2], meanDistance: 0.23347736, maxDistance: 0.31706659, meanPerimeter: 0.03400864 },
      { empty: 6, exactTwo: 4, loops: [0, 2, 3, 8], meanDistance: 2.04799178, maxDistance: 2.87562408, meanPerimeter: -0.86782183 },
      { empty: 15, exactTwo: 0, loops: [0], meanDistance: null, maxDistance: null, meanPerimeter: -1 },
    ],
    mesh: [
      { empty: 0, exactTwo: 10, loops: [2, 3, 6], meanDistance: 0.49759139, maxDistance: 0.59713814, meanPerimeter: 0.16720667 },
      { empty: 1, exactTwo: 3, loops: [0, 2, 3, 4, 5, 6], meanDistance: 1.78488631, maxDistance: 2.90297261, meanPerimeter: -0.66175699 },
      { empty: 11, exactTwo: 3, loops: [0, 2, 4], meanDistance: 2.47420562, maxDistance: 2.64196791, meanPerimeter: -0.99374291 },
    ],
  },
  56: {
    field: [
      { empty: 0, exactTwo: 15, loops: [2], meanDistance: 0.08452355, maxDistance: 0.10157709, meanPerimeter: 0.01211796 },
      { empty: 1, exactTwo: 4, loops: [0, 2, 8], meanDistance: 1.25081124, maxDistance: 3.24297602, meanPerimeter: -0.55395707 },
      { empty: 15, exactTwo: 0, loops: [0], meanDistance: null, maxDistance: null, meanPerimeter: -1 },
    ],
    mesh: [
      { empty: 0, exactTwo: 9, loops: [2, 3, 4], meanDistance: 0.34817084, maxDistance: 0.47928642, meanPerimeter: 0.0692988 },
      { empty: 0, exactTwo: 0, loops: [4, 6, 7, 8, 9], meanDistance: 0.81806281, maxDistance: 1.84005342, meanPerimeter: -0.22813927 },
      { empty: 13, exactTwo: 0, loops: [0, 1], meanDistance: 2.75481655, maxDistance: 2.75481655, meanPerimeter: -0.99933571 },
    ],
  },
  80: {
    field: [
      { empty: 0, exactTwo: 15, loops: [2], meanDistance: 0.03109501, maxDistance: 0.04052159, meanPerimeter: 0.00233084 },
      { empty: 0, exactTwo: 10, loops: [2, 12], meanDistance: 0.21169127, maxDistance: 0.28645393, meanPerimeter: -0.00774858 },
      { empty: 11, exactTwo: 0, loops: [0, 5], meanDistance: 1.33848654, maxDistance: 1.33848654, meanPerimeter: -0.98921074 },
    ],
    mesh: [
      { empty: 0, exactTwo: 15, loops: [2], meanDistance: 0.13738367, maxDistance: 0.19326034, meanPerimeter: 0.03062105 },
      { empty: 0, exactTwo: 5, loops: [2, 4, 6, 10, 14], meanDistance: 0.25144208, maxDistance: 0.33464062, meanPerimeter: 0.147605 },
      { empty: 1, exactTwo: 1, loops: [0, 1, 2, 3, 4, 5, 12], meanDistance: 2.06382685, maxDistance: 2.7594273, meanPerimeter: -0.94705167 },
    ],
  },
};

const round = (value) => Number(value.toFixed(8));
const summarize = (records) => {
  const finite = records.map((record) => record.metrics.symmetricMax).filter(Number.isFinite);
  return {
    empty: records.filter((record) => record.metrics.candidateSegmentCount === 0).length,
    exactTwo: records.filter((record) => record.topology.closedLoopCount === 2
      && record.topology.openComponentCount === 0 && record.topology.branchPointCount === 0).length,
    loops: [...new Set(records.map((record) => record.topology.closedLoopCount))].sort((a, b) => a - b),
    meanDistance: finite.length ? round(finite.reduce((sum, value) => sum + value, 0) / finite.length) : null,
    maxDistance: finite.length ? round(Math.max(...finite)) : null,
    meanPerimeter: round(records.reduce((sum, record) => sum + record.metrics.relativePerimeterError, 0) / records.length),
  };
};

test('PLANET-001 exact field and mesh section projections agree bilaterally at both tunnel exits', () => {
  assert.equal(PHASES.length, 15);
  const actual = Object.fromEntries(RESOLUTIONS.map((resolution) => [resolution, {
    field: WALLS.map(() => Object.fromEntries(SIDES.map((side) => [side, []]))),
    mesh: WALLS.map(() => Object.fromEntries(SIDES.map((side) => [side, []]))),
  }]));

  for (const resolution of RESOLUTIONS) {
    const cellSize = (2 * RADIUS) / (resolution - 2 * PADDING_CELLS);
    const tunnelRadiusCells = TUNNEL_RADIUS / cellSize;
    const tolerance = cellSize * 1e-5;

    for (const phase of PHASES) {
      const specimen = createPlanetSpecimen({
        radius: RADIUS,
        cellResolution: resolution,
        paddingCells: PADDING_CELLS,
        tunnelRadiusCells,
        offsetFractions: phase,
      });

      for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
        const wall = WALLS[wallIndex];
        const outerSectionRadius = TUNNEL_RADIUS + wall;
        const xMax = Math.sqrt(RADIUS ** 2 - outerSectionRadius ** 2);
        const truth = [
          { center: [0, 0], radius: outerSectionRadius },
          { center: [0, 0], radius: TUNNEL_RADIUS },
        ];

        for (const side of SIDES) {
          const coordinate = side * xMax;
          const field = extractTrilinearPlaneSegments(specimen.grid, { axis: 'x', coordinate, tolerance });
          const mesh = extractTrianglePlaneSegments(specimen.mesh.positions, { axis: 'x', coordinate, tolerance });

          for (const [representation, candidate] of [['field', field], ['mesh', mesh]]) {
            const topology = analyzeSectionTopology(candidate.segments, tolerance);
            assert.equal(topology.openComponentCount, 0, `resolution ${resolution}, wall ${wall}, side ${side}, ${representation}: open components`);
            assert.equal(topology.branchPointCount, 0, `resolution ${resolution}, wall ${wall}, side ${side}, ${representation}: branch points`);
            const metrics = measureCircleContourAgreement(candidate.segments, truth);
            actual[resolution][representation][wallIndex][side].push({ topology, metrics });
          }
        }
      }
    }
  }

  for (const resolution of RESOLUTIONS) {
    for (const representation of ['field', 'mesh']) {
      for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
        for (const side of SIDES) {
          assert.deepEqual(
            summarize(actual[resolution][representation][wallIndex][side]),
            EXPECTED[resolution][representation][wallIndex],
            `resolution ${resolution}, wall ${WALLS[wallIndex]} wu, side ${side}, ${representation}`,
          );
        }
      }
    }
  }
});
