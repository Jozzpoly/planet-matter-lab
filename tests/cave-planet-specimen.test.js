// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const normalize = (v) => {
  const magnitude = Math.hypot(...v);
  return v.map((x) => x / magnitude);
};
const scale = (v, s) => v.map((x) => x * s);
const add = (a, b) => a.map((x, i) => x + b[i]);
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const asPoint = (v) => ({ x: v[0], y: v[1], z: v[2] });
const perpendicularTo = (axis) => normalize([-axis[1], axis[0], 0]);

test('CAVE-001 data-backed specimen preserves the entrance, chamber and floor across rotations and grid phases', () => {
  const directions = [[3, 2, 6], [-4, 3, 5], [1, -6, 2]].map(normalize);
  const phases = [[0, 0, 0], [0.45, -0.45, 0.25], [-0.35, 0.2, 0.4]];
  for (const radial of directions) {
    for (const offsetFractions of phases) {
      const specimen = createCavePlanetSpecimen({ radialDirection: radial, offsetFractions });
      const query = createTrilinearWorldQuery({ specimen, worldRevision: 7 });
      const perpendicular = perpendicularTo(radial);

      assert.equal(specimen.metadata.cellResolution, 56);
      assert.equal(specimen.grid.values instanceof Float64Array, true);
      assert.equal(specimen.grid.sampler, undefined, 'the stored snapshot must not retain a live sampler');

      let minimumEntranceValue = Infinity;
      for (let radius = 9.3; radius <= 10.5 + 1e-9; radius += 0.05) {
        const result = query.samplePoint(asPoint(scale(radial, radius)));
        assert.equal(result.status, 'resolved');
        assert.equal(result.classification, 'air', 'the trilinear interpolant must preserve the open shaft');
        minimumEntranceValue = Math.min(minimumEntranceValue, result.field.value);
      }
      assert.ok(minimumEntranceValue > 0.15, 'the open shaft retains a positive implicit-value margin');

      for (let radius = 9.3; radius <= 9.9 + 1e-9; radius += 0.1) {
        const sidePoint = add(scale(radial, radius), scale(perpendicular, 0.72));
        assert.equal(query.samplePoint(asPoint(sidePoint)).classification, 'solid', 'the surrounding crust must remain solid beside the passage');
      }

      assert.equal(query.samplePoint(asPoint(scale(radial, 7.8))).classification, 'air', 'the chamber remains open');
      assert.equal(query.samplePoint(asPoint(scale(radial, 6.62))).classification, 'air', 'the cave side of the floor remains open');
      assert.equal(query.samplePoint(asPoint(scale(radial, 6.18))).classification, 'solid', 'material remains under the floor');
    }
  }
});

test('CAVE-001 stored-field floor normal remains radial within a bounded local tolerance', () => {
  const specimen = createCavePlanetSpecimen();
  const radial = specimen.metadata.radialDirection;
  const query = createTrilinearWorldQuery({ specimen });
  const point = asPoint(scale(radial, 6.4));
  const result = query.samplePoint(point);
  assert.equal(result.status, 'resolved');
  assert.equal(result.field.gradientStatus, 'resolved');
  const alignment = dot(result.field.gradient, radial)
    / Math.hypot(...result.field.gradient);
  assert.ok(alignment > 0.97, 'the sampled floor normal should remain aligned with the radial reference');
  assert.ok(Math.abs(result.field.value) < 0.05, 'the sampled zero set remains close to the analytic floor');
});

test('the trilinear backend marks exact cell-boundary gradients unresolved', () => {
  const specimen = createCavePlanetSpecimen();
  const query = createTrilinearWorldQuery({ specimen });
  const gridVertex = specimen.grid.vertexPosition(25, 25, 25);
  const result = query.samplePoint(gridVertex);
  assert.equal(result.status, 'resolved');
  assert.equal(result.field.gradient, null);
  assert.equal(result.field.gradientStatus, 'unresolved-cell-boundary-gradient');
});

test('the trilinear backend reports outside-domain separately and gravity remains unavailable by default', () => {
  const specimen = createCavePlanetSpecimen();
  const query = createTrilinearWorldQuery({ specimen });
  assert.equal(query.samplePoint({ x: 100, y: 0, z: 0 }).status, 'outside-domain');
  assert.equal(query.sampleGravity({ x: 0, y: 0, z: 0 }).status, 'unavailable');
});

test('40-cell control can lose the narrow entrance under a rotated, aligned sampling phase', () => {
  const radial = normalize([1, -6, 2]);
  const specimen = createCavePlanetSpecimen({
    cellResolution: 40,
    passageRadius: 0.34,
    passageEndRadius: 10.5,
    radialDirection: radial,
    offsetFractions: [0, 0, 0],
  });
  const query = createTrilinearWorldQuery({ specimen });
  let lostAir = false;
  for (let radius = 8.5; radius <= 10.5 + 1e-9; radius += 0.05) {
    const point = asPoint(scale(radial, radius));
    const analytic = specimen.analyticTruth.sample(point);
    const sampled = query.samplePoint(point);
    if (analytic > 0 && sampled.status === 'resolved' && sampled.classification !== 'air') {
      lostAir = true;
      break;
    }
  }
  assert.equal(lostAir, true, 'the coarse rotated control must expose the sub-resolution passage loss');
});
