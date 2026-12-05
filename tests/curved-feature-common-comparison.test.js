import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';
import { createCurvedFeatureCertificate } from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeatureMesh } from '../src/core/features/CurvedFeatureProjection.js';
import { extractTrilinearPlaneSegments } from '../src/core/surface/trilinearPlaneSection.js';
import { extractTrianglePlaneSegments, analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const RADIUS = 10;
const BORE = 4 / 3;
const RESOLUTION = 40;
const PADDING = 5;
const CELL_SIZE = (2 * RADIUS) / (RESOLUTION - 2 * PADDING);
const TOLERANCE = CELL_SIZE * 1e-5;
const PHASES = [-0.4, 0, 0.4];
const WALLS = [1, 1 / 3, 1 / 15];
const SIDES = [-1, 1];
const EXPECTED = {
  field: [
    { empty: 0, exactTwo: 54, loops: [2], meanDistance: 0.23734031601371022, worstDistance: 0.3170665899912517, meanPerimeter: 0.03525893199786639 },
    { empty: 20, exactTwo: 8, loops: [0, 2, 3, 8], meanDistance: 2.441091174426359, worstDistance: 2.893032104430804, meanPerimeter: -0.8994037567936833 },
    { empty: 54, exactTwo: 0, loops: [0], meanDistance: null, worstDistance: null, meanPerimeter: -1 },
  ],
  mesh: [
    { empty: 0, exactTwo: 40, loops: [1, 2, 3, 6], meanDistance: 0.49990313575214756, worstDistance: 0.5971381436602683, meanPerimeter: 0.16104715407794426 },
    { empty: 2, exactTwo: 6, loops: [0, 2, 3, 4, 5, 6, 7], meanDistance: 1.7734342545516317, worstDistance: 2.9029726133904687, meanPerimeter: -0.7000169496606582 },
    { empty: 46, exactTwo: 6, loops: [0, 2, 4], meanDistance: 2.4742056223854787, worstDistance: 2.6419679083854787, meanPerimeter: -0.9965238392099911 },
  ],
  analyticReference: [
    { empty: 0, exactTwo: 54, loops: [2], meanDistance: 0.0010687078921032267, worstDistance: 0.0010687078921032267, meanPerimeter: -0.0002699268941460568 },
    { empty: 0, exactTwo: 54, loops: [2], meanDistance: 0.0034089522351026247, worstDistance: 0.0034089522351026247, meanPerimeter: -0.0011196089549563514 },
    { empty: 0, exactTwo: 54, loops: [2], meanDistance: 0.0046350783659960815, worstDistance: 0.0046350783659960815, meanPerimeter: -0.001682675718738531 },
  ],
};

const summarize = (records) => {
  const finite = records.map((record) => record.metrics.symmetricMax).filter(Number.isFinite);
  return {
    empty: records.filter((record) => record.metrics.candidateSegmentCount === 0).length,
    exactTwo: records.filter((record) => record.topology.closedLoopCount === 2
      && record.topology.openComponentCount === 0 && record.topology.branchPointCount === 0).length,
    loops: [...new Set(records.map((record) => record.topology.closedLoopCount))].sort((a, b) => a - b),
    meanDistance: finite.length ? finite.reduce((sum, value) => sum + value, 0) / finite.length : null,
    worstDistance: finite.length ? Math.max(...finite) : null,
    meanPerimeter: records.reduce((sum, record) => sum + record.metrics.relativePerimeterError, 0) / records.length,
  };
};

const certificate = createCurvedFeatureCertificate({
  id: 'feature:common-comparison:sphere-cylinder',
  revision: 0,
  ownerOperationId: 'operation:common-comparison:through-bore',
  hostFieldId: 'field:planet-001:analytic-host',
  hostSurfaceId: 'surface:planet-host:sphere',
  boreSurfaceId: 'surface:planet-bore:cylinder',
  positiveRimId: 'rim:planet-bore:positive',
  negativeRimId: 'rim:planet-bore:negative',
  hostCenter: { x: 0, y: 0, z: 0 },
  hostRadius: RADIUS,
  boreAxisDirection: { x: 1, y: 0, z: 0 },
  boreRadius: BORE,
});
const analyticReference = extractSphereCylinderFeatureMesh(certificate, {
  axialSegments: 512,
  angularSegments: 256,
});

test('common analytic-truth comparison separates uniform field, Marching Tetrahedra and curved-feature reference', () => {
  const actual = {
    field: WALLS.map(() => []),
    mesh: WALLS.map(() => []),
    analyticReference: WALLS.map(() => []),
  };

  for (const phaseX of PHASES) {
    for (const phaseY of PHASES) {
      for (const phaseZ of PHASES) {
        const specimen = createPlanetSpecimen({
          radius: RADIUS,
          cellResolution: RESOLUTION,
          paddingCells: PADDING,
          tunnelRadiusCells: 2,
          offsetFractions: [phaseX, phaseY, phaseZ],
        });

        for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
          const wall = WALLS[wallIndex];
          const outerRadius = BORE + wall;
          const xMax = Math.sqrt(RADIUS ** 2 - outerRadius ** 2);
          const truth = [
            { center: [0, 0], radius: outerRadius },
            { center: [0, 0], radius: BORE },
          ];

          for (const side of SIDES) {
            const coordinate = side * xMax;
            const field = extractTrilinearPlaneSegments(specimen.grid, {
              axis: 'x', coordinate, tolerance: TOLERANCE,
            });
            const mesh = extractTrianglePlaneSegments(specimen.mesh.positions, {
              axis: 'x', coordinate, tolerance: TOLERANCE,
            });
            const reference = extractTrianglePlaneSegments(analyticReference.positions, {
              axis: 'x', coordinate, tolerance: TOLERANCE,
            });

            for (const [representation, candidate] of [
              ['field', field], ['mesh', mesh], ['analyticReference', reference],
            ]) {
              actual[representation][wallIndex].push({
                side,
                topology: analyzeSectionTopology(candidate.segments, TOLERANCE),
                metrics: measureCircleContourAgreement(candidate.segments, truth),
              });
            }
          }
        }
      }
    }
  }

  for (const representation of ['field', 'mesh', 'analyticReference']) {
    for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
      const measured = summarize(actual[representation][wallIndex]);
      const expected = EXPECTED[representation][wallIndex];
      assert.deepEqual(measured.loops, expected.loops, `${representation}, wall ${WALLS[wallIndex]}: loop distribution`);
      assert.equal(measured.empty, expected.empty, `${representation}, wall ${WALLS[wallIndex]}: empty sections`);
      assert.equal(measured.exactTwo, expected.exactTwo, `${representation}, wall ${WALLS[wallIndex]}: exact two-loop sections`);
      assert.ok(Math.abs(measured.meanPerimeter - expected.meanPerimeter) < 1e-9, `${representation}, wall ${WALLS[wallIndex]}: perimeter error`);
      if (expected.meanDistance === null) {
        assert.equal(measured.meanDistance, null);
        assert.equal(measured.worstDistance, null);
      } else {
        assert.ok(Math.abs(measured.meanDistance - expected.meanDistance) < 1e-9, `${representation}, wall ${WALLS[wallIndex]}: mean sampled max distance`);
        assert.ok(Math.abs(measured.worstDistance - expected.worstDistance) < 1e-9, `${representation}, wall ${WALLS[wallIndex]}: worst sampled max distance`);
      }
    }
  }
});
