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
  { axial: 32, angular: 32, triangles: 4096,
    uniform: { errors: [0.2970821663755132, 0.14763092320774723, 0.03815194203987685], perimeters: [0.07981516537937892, 0.04829082879729032, 0.01313431352413116] },
    refined: { errors: [0.04035393184013935, 0.05102407022563171, 0.020585202165445824], perimeters: [0.009572553973145539, 0.015984684331271547, 0.006686717257530584] } },
  { axial: 64, angular: 64, triangles: 16384,
    uniform: { errors: [0.1203404797847143, 0.09625709965789819, 0.02486675077304068], perimeters: [0.0324955002560197, 0.031845893252055106, 0.0088911871368621] },
    refined: { errors: [0.012198223909519523, 0.005960691378988914, 0.00838860245878048], perimeters: [0.002973340938126866, 0.0017251516475963271, 0.002879757615276236] } },
  { axial: 64, angular: 128, triangles: 32768,
    uniform: { errors: [0.11837911544811908, 0.09484260885021945, 0.023627555233195485], perimeters: [0.032204016128880054, 0.03155422455697904, 0.008592597683590398] },
    refined: { errors: [0.01012507131811713, 0.00446963853718807, 0.007179651825625077], perimeters: [0.002672962145568708, 0.0014244026145895392, 0.002579353999766766] } },
  { axial: 128, angular: 128, triangles: 65536,
    uniform: { errors: [0.014197573517182871, 0.05198481021630719, 0.015832945028544376], perimeters: [0.0037846223537339268, 0.017266785121161175, 0.005741136180416951] },
    refined: { errors: [0.0018610625577406559, 0.002222880849797493, 0.0031102252125192464], perimeters: [0.00042079921274009385, 0.0006793892361659129, 0.0010851696872396063] } },
  { axial: 256, angular: 128, triangles: 131072,
    uniform: { errors: [0.006304452028108365, 0.016969780183964778, 0.00945898657092381], perimeters: [0.0016307030681148831, 0.00559179918106598, 0.003411072160202132] },
    refined: { errors: [0.0011954686612103416, 0.001163187958472589, 0.000940865013814074], perimeters: [0.00023522002960867122, 0.00032113202719891664, 0.0002935598464454258] } },
  { axial: 512, angular: 256, triangles: 524288,
    uniform: { errors: [0.0010687078921032267, 0.0034089522351026247, 0.0046350783659960815], perimeters: [0.0002699268941461338, 0.0011196089549563519, 0.001682675718738635] },
    refined: { errors: [0.00031771812097547425, 0.0002613491452010397, 0.0002841175230372528], perimeters: [0.00006435535612613336, 0.00007073470729071632, 0.00009053537723986648] } },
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

const triangleQuality = (positions) => {
  let maximumAspect = 0;
  let minimumAngleDegrees = 180;
  let degenerateCount = 0;
  const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  for (let triangle = 0; triangle < positions.length / 9; triangle += 1) {
    const offset = triangle * 9;
    const a = [...positions.slice(offset, offset + 3)];
    const b = [...positions.slice(offset + 3, offset + 6)];
    const c = [...positions.slice(offset + 6, offset + 9)];
    const ab = length(a, b), bc = length(b, c), ca = length(c, a);
    const twiceArea = norm(cross(sub(b, a), sub(c, a)));
    if (!(twiceArea > 1e-14)) { degenerateCount += 1; continue; }
    maximumAspect = Math.max(maximumAspect, Math.max(ab * ab, bc * bc, ca * ca) / twiceArea);
    for (const [x, y, opposite] of [[ab, ca, bc], [ab, bc, ca], [bc, ca, ab]]) {
      const cosine = Math.max(-1, Math.min(1, (x * x + y * y - opposite * opposite) / (2 * x * y)));
      minimumAngleDegrees = Math.min(minimumAngleDegrees, Math.acos(cosine) * 180 / Math.PI);
    }
  }
  return { maximumAspect, minimumAngleDegrees, degenerateCount };
};

test('curved-feature projection compares uniform and rim-refined tessellation at identical triangle budgets', () => {
  const baseline = createPlanetSpecimen({
    radius: RADIUS,
    cellResolution: 40,
    paddingCells: 5,
    tunnelRadiusCells: 2,
    offsetFractions: [0, 0, 0],
  });
  assert.equal(baseline.mesh.triangleCount, 25072);
  for (const budget of BUDGETS) {
    for (const distribution of ['uniform', 'cosine-end-refined']) {
      const expected = budget[distribution === 'uniform' ? 'uniform' : 'refined'];
      const mesh = extractSphereCylinderFeatureMesh(certificate, {
        axialSegments: budget.axial,
        angularSegments: budget.angular,
        axialDistribution: distribution,
      });
      assert.equal(mesh.triangleCount, budget.triangles);
      assert.equal(mesh.triangleCount, 4 * budget.axial * budget.angular);
      assert.equal(mesh.metadata.axialDistribution, distribution);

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
          assert.equal(topology.closedLoopCount, 2, `${distribution} ${budget.axial}x${budget.angular}, wall ${wall}, side ${side}: closed loops`);
          assert.equal(topology.openComponentCount, 0);
          assert.equal(topology.branchPointCount, 0);
          close(metrics.symmetricMax, expected.errors[wallIndex]);
          close(Math.abs(metrics.relativePerimeterError), expected.perimeters[wallIndex]);
        }
      }

      if (budget.axial === 64 && budget.angular === 64) {
        const quality = triangleQuality(mesh.positions);
        assert.equal(quality.degenerateCount, 0);
        if (distribution === 'cosine-end-refined') {
          assert.ok(quality.minimumAngleDegrees > 15.8);
          assert.ok(quality.maximumAspect < 3.81);
        } else {
          assert.ok(quality.minimumAngleDegrees < 5.0);
          assert.ok(quality.maximumAspect > 11.6);
        }
      }
    }
  }
  assert.ok(BUDGETS[1].triangles < baseline.mesh.triangleCount,
    '64x64 curved reference must stay below the default 40^3 MT triangle count');
  assert.ok(BUDGETS[1].refined.errors[2] < WALLS[2] * 0.13,
    'the 0.1-cell wall section error must remain below 13% of its physical thickness at the lower refined budget');
  assert.ok(BUDGETS[1].uniform.errors[2] > BUDGETS[1].refined.errors[2] * 2.9,
    'rim refinement must materially reduce the 0.1-cell wall error at the same face budget');
});
