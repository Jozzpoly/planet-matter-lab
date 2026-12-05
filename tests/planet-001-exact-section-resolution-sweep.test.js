import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';
import { extractTrilinearPlaneSegments } from '../src/core/surface/trilinearPlaneSection.js';
import { extractTrianglePlaneSegments, analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const RADIUS = 10;
const PADDING_CELLS = 5;
const PHYSICAL_TUNNEL_RADIUS = 4 / 3;
const RESOLUTIONS = [56, 80];
const PHASES = [
  [-0.4, -0.4, -0.4], [-0.4, -0.4, 0.4], [-0.4, 0.4, -0.4], [-0.4, 0.4, 0.4],
  [0.4, -0.4, -0.4], [0.4, -0.4, 0.4], [0.4, 0.4, -0.4], [0.4, 0.4, 0.4],
  [0, 0, 0],
  [-0.4, 0, 0], [0.4, 0, 0], [0, -0.4, 0], [0, 0.4, 0], [0, 0, -0.4], [0, 0, 0.4],
];
const WALLS = [1, 1 / 3, 1 / 15];
const EXPECTED = {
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

test('PLANET-001 exact field and mesh section projections at 56³ and 80³ across 15 predeclared XYZ phases', () => {
  assert.equal(PHASES.length, 15);
  assert.equal(new Set(PHASES.map((phase) => phase.join(','))).size, 15);

  const actual = Object.fromEntries(RESOLUTIONS.map((resolution) => [resolution, {
    field: WALLS.map(() => []),
    mesh: WALLS.map(() => []),
  }]));

  for (const resolution of RESOLUTIONS) {
    const cellSize = (2 * RADIUS) / (resolution - 2 * PADDING_CELLS);
    const tunnelRadiusCells = PHYSICAL_TUNNEL_RADIUS / cellSize;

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
        const outerSectionRadius = PHYSICAL_TUNNEL_RADIUS + wall;
        const x = Math.sqrt(RADIUS ** 2 - outerSectionRadius ** 2);
        const truth = [
          { center: [0, 0], radius: outerSectionRadius },
          { center: [0, 0], radius: PHYSICAL_TUNNEL_RADIUS },
        ];
        const tolerance = cellSize * 1e-5;
        const field = extractTrilinearPlaneSegments(specimen.grid, { axis: 'x', coordinate: x, tolerance });
        const mesh = extractTrianglePlaneSegments(specimen.mesh.positions, { axis: 'x', coordinate: x, tolerance });

        for (const [representation, candidate] of [['field', field], ['mesh', mesh]]) {
          const topology = analyzeSectionTopology(candidate.segments, tolerance);
          const metrics = measureCircleContourAgreement(candidate.segments, truth);
          assert.equal(topology.openComponentCount, 0, `resolution ${resolution}, phase ${phase}, wall ${wall}, ${representation}: open components`);
          assert.equal(topology.branchPointCount, 0, `resolution ${resolution}, phase ${phase}, wall ${wall}, ${representation}: branch points`);
          actual[resolution][representation][wallIndex].push({ topology, metrics });
        }
      }
    }
  }

  for (const resolution of RESOLUTIONS) {
    for (const representation of ['field', 'mesh']) {
      for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
        assert.deepEqual(
          summarize(actual[resolution][representation][wallIndex]),
          EXPECTED[resolution][representation][wallIndex],
          `resolution ${resolution}, wall ${WALLS[wallIndex]} wu, ${representation}`,
        );
      }
    }
  }
});
