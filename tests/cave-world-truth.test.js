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

test('the inner cave floor has a normal opposing radial reference gravity', () => {
  const radial = normalize([3, 2, 6]);
  const truth = makeTruth(radial);
  const center = scale(radial, 7.8);
  const floor = sub(center, scale(radial, 1.4));
  const epsilon = 1e-4;
  const plus = truth.sample(point(add(floor, scale(radial, epsilon))));
  const minus = truth.sample(point(sub(floor, scale(radial, epsilon))));
  const derivative = (plus - minus) / (2 * epsilon);
  assert.ok(derivative > 0.99 && derivative < 1.01, 'implicit gradient points into cave air');
  const caveNormal = radial;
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
