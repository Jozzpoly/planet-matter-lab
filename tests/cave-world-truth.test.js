// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetTruth } from '../src/core/geometry/caveWorldTruth.js';

const normalize = (v) => {
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
};
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const add = (a, b) => a.map((x, i) => x + b[i]);
const scale = (a, k) => a.map((x) => x * k);
const point = (a) => ({ x: a[0], y: a[1], z: a[2] });
const makeTruth = (radial = normalize([3, 2, 6])) => {
  const center = scale(radial, 7.8);
  return createCavePlanetTruth({
    planetRadius: 10,
    chamberCenter: center,
    chamberRadius: 1.4,
    passageStart: center,
    passageEnd: scale(radial, 10.5),
    passageRadius: 0.34,
  });
};

test('CAVE-001 truth separates chamber, entrance passage, material shell and exterior air', () => {
  const radial = normalize([3, 2, 6]);
  const truth = makeTruth(radial);
  const center = scale(radial, 7.8);
  assert.ok(truth.sample(point(center)) > 0, 'chamber is air');
  assert.ok(truth.sample(point(scale(radial, 9.7))) > 0, 'entrance passage remains air across the surface');
  assert.ok(truth.sample(point(scale(radial, 10.5))) > 0, 'passage exits to exterior air');
  assert.ok(truth.sample(point(scale(radial, 6.1))) < 0, 'planet material remains below the chamber floor');
  const perpendicular = normalize([-radial[1], radial[0], 0]);
  assert.ok(truth.sample(point(add(center, scale(perpendicular, 1.8)))) < 0, 'side wall remains material');
  assert.equal(truth.metadata.signConvention, 'positive-air-negative-solid');
  assert.equal(truth.metadata.valueSemantics, 'signed-implicit-not-distance');
});

test('the inner cave floor exposes a normal opposing radial reference gravity', () => {
  const radial = normalize([3, 2, 6]);
  const truth = makeTruth(radial);
  const center = scale(radial, 7.8);
  const floor = sub(center, scale(radial, 1.4));
  const detailed = truth.sampleDetailed(point(floor));
  assert.equal(detailed.gradientStatus, 'resolved');
  assert.equal(detailed.activeBoundary, 'cave-interior');
  assert.ok(dot(detailed.gradient, radial) > 0.999999, 'gradient points from material into cave air');
  const caveNormal = detailed.gradient;
  const gravity = scale(radial, -9.81);
  assert.ok(dot(gravity, caveNormal) < -9.8, 'gravity presses the body onto the inner cave floor');
});

test('CAVE-001 is invariant under a rigid rotation of the cave placement', () => {
  const radialA = normalize([3, 2, 6]);
  const radialB = [-radialA[1], radialA[0], radialA[2]];
  const a = makeTruth(radialA);
  const b = makeTruth(radialB);
  const probes = [
    scale(radialA, 7.8),
    scale(radialA, 9.7),
    scale(radialA, 6.1),
    add(scale(radialA, 7.8), scale(normalize([-radialA[1], radialA[0], 0]), 1.8)),
  ];
  const rotate = (p) => [-p[1], p[0], p[2]];
  for (const p of probes) {
    assert.ok(Math.abs(a.sample(point(p)) - b.sample(point(rotate(p)))) < 1e-12);
  }
});

test('CAVE-001 marks the chamber/entrance union seam as an unresolved gradient', () => {
  const radial = normalize([3, 2, 6]);
  const truth = makeTruth(radial);
  const perpendicular = normalize([-radial[1], radial[0], 0]);
  const center = scale(radial, 7.8);
  const along = Math.sqrt(2.12 * 0.34 + 1.06 ** 2);
  const seam = add(add(center, scale(radial, along)), scale(perpendicular, 0.34));
  const sample = truth.sampleDetailed(point(seam));
  assert.ok(Math.abs(sample.value) < 1e-10, 'the point lies on both cave primitives');
  assert.equal(sample.gradient, null);
  assert.equal(sample.gradientStatus, 'unresolved-csg-tie');
});

test('CAVE-001 rejects disconnected or unbounded cave inputs and invalid samples', () => {
  const radial = normalize([3, 2, 6]);
  const center = scale(radial, 7.8);
  assert.throws(() => createCavePlanetTruth({
    planetRadius: 10, chamberCenter: center, chamberRadius: 1.4,
    passageStart: scale(radial, 0), passageEnd: scale(radial, 10.5), passageRadius: 0.34,
  }), /intersect the cave chamber/);
  assert.throws(() => createCavePlanetTruth({
    planetRadius: 10, chamberCenter: scale(radial, 9.0), chamberRadius: 1.4,
    passageStart: scale(radial, 9.0), passageEnd: scale(radial, 10.5), passageRadius: 0.34,
  }), /remain inside the planet shell/);
  assert.throws(() => makeTruth().sample({ x: NaN, y: 0, z: 0 }), /finite coordinates/);
});


test('CAVE-001 is a single-entry blind chamber, not a tunnel through the planet', () => {
  const radial = normalize([3, 2, 6]);
  const truth = makeTruth(radial);
  assert.ok(truth.sample(point(scale(radial, 9.7))) > 0, 'the intended radial entrance is air');
  assert.ok(truth.sample(point(scale(radial, -9.7))) < 0, 'the opposite interior shell remains solid');
  assert.ok(truth.sample(point(scale(radial, -10.1))) > 0, 'space beyond the opposite planetary surface is exterior air');
});

test('CAVE-001 entrance is intentionally small relative to planetary diameter', () => {
  const radial = normalize([3, 2, 6]);
  const truth = makeTruth(radial);
  const passageDiameter = truth.metadata.passageRadius * 2;
  const planetDiameter = truth.metadata.planetRadius * 2;
  assert.equal(passageDiameter, 0.68);
  assert.ok(Math.abs((passageDiameter / planetDiameter) * 100 - 3.4) < 1e-12);
});
