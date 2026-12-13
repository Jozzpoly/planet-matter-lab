// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetTruth } from '../src/core/geometry/caveWorldTruth.js';
import { createPlanetWorldQuery } from '../src/core/world/PlanetWorldQuery.js';

const normalize = (v) => {
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
};
const scale = (a, k) => a.map((x) => x * k);
const point = (a) => ({ x: a[0], y: a[1], z: a[2] });
const makeQuery = ({ gravity = true, outside = false } = {}) => {
  const radial = normalize([3, 2, 6]);
  const center = scale(radial, 7.8);
  const truth = createCavePlanetTruth({
    planetRadius: 10,
    chamberCenter: center,
    chamberRadius: 1.4,
    passageStart: center,
    passageEnd: scale(radial, 10.5),
    passageRadius: 0.34,
  });
  return {
    radial,
    center,
    query: createPlanetWorldQuery({
      worldId: 'CAVE-001',
      worldRevision: 1,
      fieldContract: {
        backendId: 'CAVE-001-analytic-v0',
        authority: 'specimen-reference',
        valueSemantics: 'signed-implicit-not-distance',
        signConvention: 'positive-air-negative-solid',
        units: 'world-unit',
        interpolation: 'analytic-csg-composition',
        derivativeContinuity: 'piecewise-smooth-with-explicit-unresolved-joins',
        quality: 'exact',
      },
      sampleField: (p) => outside && p.x > 20
        ? { status: 'outside-domain' }
        : { status: 'resolved', ...truth.sampleDetailed(p) },
      ...(gravity ? {
        sampleGravity: () => ({
          status: 'resolved',
          sourceId: 'uniform-sphere-reference',
          quality: 'approximate',
          acceleration: scale(radial, -9.81),
          limitation: 'Does not subtract the mass removed by the cave chamber and passage.',
        }),
      } : {}),
    }),
  };
};

test('world query reports CAVE-001 air/solid semantics without inventing material identity', () => {
  const { radial, center, query } = makeQuery();
  const air = query.samplePoint(point(center));
  const solid = query.samplePoint(point(scale(radial, 6.1)));
  assert.equal(air.status, 'resolved');
  assert.equal(air.world.id, 'CAVE-001');
  assert.equal(air.world.revision, 1);
  assert.equal(air.classification, 'air');
  assert.equal(air.field.valueSemantics, 'signed-implicit-not-distance');
  assert.equal(air.materialIdentity.status, 'unavailable');
  assert.equal(air.featureIdentity.status, 'unavailable');
  assert.equal(solid.classification, 'solid');
});

test('world query preserves unresolved gradients instead of fabricating a contact normal', () => {
  const { radial, center, query } = makeQuery();
  const perpendicular = normalize([-radial[1], radial[0], 0]);
  const along = Math.sqrt(2.12 * 0.34 + 1.06 ** 2);
  const seam = point([
    center[0] + radial[0] * along + perpendicular[0] * 0.34,
    center[1] + radial[1] * along + perpendicular[1] * 0.34,
    center[2] + radial[2] * along + perpendicular[2] * 0.34,
  ]);
  const result = query.samplePoint(seam);
  assert.equal(result.status, 'resolved');
  assert.equal(result.field.gradient, null);
  assert.equal(result.field.gradientStatus, 'unresolved-csg-tie');
});

test('world query reports outside-domain separately from air and solid', () => {
  const { query } = makeQuery({ outside: true });
  assert.equal(query.samplePoint({ x: 21, y: 0, z: 0 }).status, 'outside-domain');
});

test('gravity is queried independently and carries its approximation caveat', () => {
  const { radial, center, query } = makeQuery();
  const field = query.samplePoint(point(center));
  const gravity = query.sampleGravity(point(center));
  assert.equal(gravity.status, 'resolved');
  assert.equal(gravity.sourceId, 'uniform-sphere-reference');
  assert.equal(gravity.limitation.includes('removed by the cave'), true);
  assert.equal(Object.hasOwn(field.field, 'gravity'), false);
  assert.equal(Object.hasOwn(gravity, 'up'), false);
  assert.ok(gravity.acceleration.every((value, i) => Math.abs(value + radial[i] * 9.81) < 1e-12));
});

test('world query marks gravity unavailable when no gravity provider is installed', () => {
  const { center, query } = makeQuery({ gravity: false });
  const result = query.sampleGravity(point(center));
  assert.equal(result.status, 'unavailable');
  assert.equal(result.sourceId, null);
});

test('world query rejects missing semantics and non-finite query positions', () => {
  assert.throws(() => createPlanetWorldQuery({ worldId: 'CAVE', worldRevision: 1, sampleField: () => ({ status: 'resolved', value: 0 }) }), /Field contract/);
  const { query } = makeQuery();
  assert.throws(() => query.samplePoint({ x: NaN, y: 0, z: 0 }), /finite coordinates/);
});
