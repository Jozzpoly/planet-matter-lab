import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';
import { extractTrilinearPlaneSegments } from '../src/core/surface/trilinearPlaneSection.js';
import { extractTrianglePlaneSegments, analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const RADIUS = 10;
const RESOLUTION = 40;
const PADDING_CELLS = 5;
const PHYSICAL_TUNNEL_RADIUS = 4 / 3;
const CELL_SIZE = (2 * RADIUS) / (RESOLUTION - 2 * PADDING_CELLS);
const PHASES = [-0.4, 0, 0.4];
const WALLS = [1, 1 / 3, 1 / 15];
const TOLERANCE = CELL_SIZE * 1e-5;

const EXPECTED = {
  field: [
    { empty: 0, twoClosed: 27, loopCounts: [2], finiteDistanceCount: 27, meanDistance: 0.23734031601371028, maxDistance: 0.3170665899912517, meanPerimeter: 0.03525893199786638 },
    { empty: 10, twoClosed: 4, loopCounts: [0, 2, 3, 8], finiteDistanceCount: 17, meanDistance: 2.441091174426359, maxDistance: 2.893032104430804, meanPerimeter: -0.8994037567936839 },
    { empty: 27, twoClosed: 0, loopCounts: [0], finiteDistanceCount: 0, meanDistance: null, maxDistance: null, meanPerimeter: -1 },
  ],
  mesh: [
    { empty: 0, twoClosed: 20, loopCounts: [1, 2, 3, 6], finiteDistanceCount: 27, meanDistance: 0.4999031357521477, maxDistance: 0.5971381436602683, meanPerimeter: 0.16104715407794412 },
    { empty: 1, twoClosed: 3, loopCounts: [0, 2, 3, 4, 5, 6, 7], finiteDistanceCount: 26, meanDistance: 1.773434254551632, maxDistance: 2.9029726133904687, meanPerimeter: -0.7000169496606587 },
    { empty: 23, twoClosed: 3, loopCounts: [0, 2, 4], finiteDistanceCount: 4, meanDistance: 2.474205622385479, maxDistance: 2.6419679083855923, meanPerimeter: -0.9965238392099911 },
  ],
};

const summarize = (records) => {
  const finite = records.map((record) => record.metrics.symmetricMax).filter(Number.isFinite);
  return {
    empty: records.filter((record) => record.metrics.candidateSegmentCount === 0).length,
    twoClosed: records.filter((record) => record.topology.closedLoopCount === 2
      && record.topology.openComponentCount === 0 && record.topology.branchPointCount === 0).length,
    loopCounts: [...new Set(records.map((record) => record.topology.closedLoopCount))].sort((a, b) => a - b),
    finiteDistanceCount: finite.length,
    meanDistance: finite.length ? finite.reduce((sum, value) => sum + value, 0) / finite.length : null,
    maxDistance: finite.length ? Math.max(...finite) : null,
    meanPerimeter: records.reduce((sum, record) => sum + record.metrics.relativePerimeterError, 0) / records.length,
  };
};

test('PLANET-001 exact field and mesh section projections remain separate across 27 XYZ phases', () => {
  const byRepresentation = {
    field: WALLS.map(() => []),
    mesh: WALLS.map(() => []),
  };

  for (const phaseX of PHASES) {
    for (const phaseY of PHASES) {
      for (const phaseZ of PHASES) {
        const specimen = createPlanetSpecimen({
          radius: RADIUS,
          cellResolution: RESOLUTION,
          paddingCells: PADDING_CELLS,
          tunnelRadiusCells: PHYSICAL_TUNNEL_RADIUS / CELL_SIZE,
          offsetFractions: [phaseX, phaseY, phaseZ],
        });

        for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
          const wall = WALLS[wallIndex];
          const outerSectionRadius = PHYSICAL_TUNNEL_RADIUS + wall;
          const x = Math.sqrt(RADIUS ** 2 - outerSectionRadius ** 2);
          const truth = [
            { center: [0, 0], radius: outerSectionRadius },
            { center: [0, 0], radius: PHYSICAL_TUNNEL_RADIUS },
          ];
          const field = extractTrilinearPlaneSegments(specimen.grid, {
            axis: 'x', coordinate: x, tolerance: TOLERANCE,
          });
          const mesh = extractTrianglePlaneSegments(specimen.mesh.positions, {
            axis: 'x', coordinate: x, tolerance: TOLERANCE,
          });
          const fieldTopology = analyzeSectionTopology(field.segments, TOLERANCE);
          const meshTopology = analyzeSectionTopology(mesh.segments, TOLERANCE);

          byRepresentation.field[wallIndex].push({
            topology: fieldTopology,
            metrics: measureCircleContourAgreement(field.segments, truth),
          });
          byRepresentation.mesh[wallIndex].push({
            topology: meshTopology,
            metrics: measureCircleContourAgreement(mesh.segments, truth),
          });
        }
      }
    }
  }

  for (const representation of ['field', 'mesh']) {
    for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
      const actual = summarize(byRepresentation[representation][wallIndex]);
      const expected = EXPECTED[representation][wallIndex];
      assert.deepEqual(actual.loopCounts, expected.loopCounts, `${representation}, wall ${WALLS[wallIndex]} wu: loop-count distribution`);
      assert.equal(actual.empty, expected.empty, `${representation}, wall ${WALLS[wallIndex]} wu: empty cuts`);
      assert.equal(actual.twoClosed, expected.twoClosed, `${representation}, wall ${WALLS[wallIndex]} wu: exact two-loop topology`);
      assert.equal(actual.finiteDistanceCount, expected.finiteDistanceCount, `${representation}, wall ${WALLS[wallIndex]} wu: finite distance count`);
      assert.ok(Math.abs(actual.meanPerimeter - expected.meanPerimeter) < 1e-9, `${representation}, wall ${WALLS[wallIndex]} wu: mean perimeter error`);
      if (expected.meanDistance === null) {
        assert.equal(actual.meanDistance, null);
        assert.equal(actual.maxDistance, null);
      } else {
        assert.ok(Math.abs(actual.meanDistance - expected.meanDistance) < 1e-9, `${representation}, wall ${WALLS[wallIndex]} wu: mean symmetric distance`);
        assert.ok(Math.abs(actual.maxDistance - expected.maxDistance) < 1e-9, `${representation}, wall ${WALLS[wallIndex]} wu: maximum symmetric distance`);
      }
    }
  }
});
