import test from 'node:test';
import assert from 'node:assert/strict';
import { createCurvedFeatureCertificate } from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeatureMesh } from '../src/core/features/CurvedFeatureProjection.js';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';
import { extractTrianglePlaneSegments, analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const RADIUS = 10;
const BORE = 4 / 3;
const WALLS = [1, 1 / 3, 1 / 15];
const BUDGETS = [
  { axial: 32, angular: 32, triangles: 4096, errors: [0.2970821663755132, 0.14763092320774723, 0.03815194203987685], perimeters: [0.07981516537937892, 0.04829082879729032, 0.01313431352413116] },
  { axial: 64, angular: 64, triangles: 16384, errors: [0.1203404797847143, 0.09625709965789819, 0.02486675077304068], perimeters: [0.0324955002560197, 0.031845893252055106, 0.0088911871368621] },
  { axial: 64, angular: 128, triangles: 32768, errors: [0.11837911544811908, 0.09484260885021945, 0.023627555233195485], perimeters: [0.032204016128880054, 0.03155422455697904, 0.008592597683590398] },
  { axial: 128, angular: 128, triangles: 65536, errors: [0.014197573517182871, 0.05198481021630719, 0.015832945028544376], perimeters: [0.0037846223537339268, 0.017266785121161175, 0.005741136180416951] },
  { axial: 256, angular: 128, triangles: 131072, errors: [0.006304452028108365, 0.016969780183964778, 0.00945898657092381], perimeters: [0.0016307030681148831, 0.00559179918106598, 0.003411072160202132] },
  { axial: 512, angular: 256, triangles: 524288, errors: [0.0010687078921032267, 0.0034089522351026247, 0.0046350783659960815], perimeters: [0.0002699268941461338, 0.0011196089549563519, 0.001682675718738635] },
];
const TOLERANCE = 1e-5;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

const certificate = createCurvedFeatureCertificate({
  id: 'feature:tessellation-cost-sweep',
  revision: 0,
  ownerOperationId: 'operation:tessellation-cost-sweep',
  hostFieldId: 'field:host:sphere',
  hostSurfaceId: 'surface:host:sphere',
  boreSurfaceId: 'surface:bore:cylinder',
  positiveRimId: 'rim:bore:positive',
  negativeRimId: 'rim:bore:negative',
  hostCenter: { x: 0, y: 0, z: 0 },
  hostRadius: RADIUS,
  boreAxisDirection: { x: 1, y: 0, z: 0 },
  boreRadius: BORE,
});

test('curved-feature tessellation cost sweep preserves exit topology while exposing the accuracy/triangle budget', () => {
  const baseline = createPlanetSpecimen({
    radius: RADIUS,
    cellResolution: 40,
    paddingCells: 5,
    tunnelRadiusCells: 2,
    offsetFractions: [0, 0, 0],
  });
  assert.equal(baseline.mesh.triangleCount, 25072);

  for (const budget of BUDGETS) {
    const mesh = extractSphereCylinderFeatureMesh(certificate, {
      axialSegments: budget.axial,
      angularSegments: budget.angular,
    });
    assert.equal(mesh.triangleCount, budget.triangles);
    assert.equal(mesh.triangleCount, 4 * budget.axial * budget.angular);

    for (let wallIndex = 0; wallIndex < WALLS.length; wallIndex += 1) {
      const wall = WALLS[wallIndex];
      const outerRadius = BORE + wall;
      const xMax = Math.sqrt(RADIUS ** 2 - outerRadius ** 2);
      const truth = [
        { center: [0, 0], radius: outerRadius },
        { center: [0, 0], radius: BORE },
      ];
      for (const side of [-1, 1]) {
        const section = extractTrianglePlaneSegments(mesh.positions, {
          axis: 'x', coordinate: side * xMax, tolerance: TOLERANCE,
        });
        const topology = analyzeSectionTopology(section.segments, TOLERANCE);
        const metrics = measureCircleContourAgreement(section.segments, truth);
        assert.equal(topology.closedLoopCount, 2, `budget ${budget.axial}x${budget.angular}, wall ${wall}, side ${side}: closed loops`);
        assert.equal(topology.openComponentCount, 0);
        assert.equal(topology.branchPointCount, 0);
        close(metrics.symmetricMax, budget.errors[wallIndex]);
        close(Math.abs(metrics.relativePerimeterError), budget.perimeters[wallIndex]);
      }
    }
  }
  assert.ok(BUDGETS[1].triangles < baseline.mesh.triangleCount,
    '64x64 curved reference must stay below the default 40^3 MT triangle count');
  assert.ok(BUDGETS[1].errors[2] < WALLS[2] * 0.4,
    'the sub-cell wall section error must remain below 40% of its physical thickness at the lower budget');
});
