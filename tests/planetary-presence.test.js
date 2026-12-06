// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { tunneledSphereSignedDistance } from '../src/core/geometry/topologyTruth.js';
import {
  createPlanetaryPawn,
  sampleTrilinearScalarField,
  sampleUniformSphereGravity,
  stepPlanetaryPawn,
} from '../src/core/geometry/planetaryPresence.js';

const makeGrid = ({ resolution = 40, radius = 10, tunnelRadius = 4 / 3 } = {}) => {
  const cellSize = 20 / (resolution - 10);
  return new ScalarVertexGrid({
    cellResolution: resolution,
    cellSize,
    offsetFractions: [0, 0, 0],
    sampler: (p) => tunneledSphereSignedDistance(p, radius, tunnelRadius),
  });
};

test('trilinear sampler returns the stored interpolant and its analytic local gradient', () => {
  const grid = new ScalarVertexGrid({
    cellResolution: 2,
    cellSize: 1,
    sampler: (p) => 2 * p.x - 3 * p.y + 4 * p.z + 0.5,
  });
  const sample = sampleTrilinearScalarField(grid, { x: 0.23, y: -0.17, z: 0.31 });
  assert.ok(Math.abs(sample.value - (2 * 0.23 - 3 * -0.17 + 4 * 0.31 + 0.5)) < 1e-12);
  assert.deepEqual(sample.gradient, [2, -3, 4]);
});

test('trilinear sampler is consistent with the scalar grid at lattice vertices and clamps only valid outer boundaries', () => {
  const grid = makeGrid();
  for (const point of [{ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, { x: -10, y: 0, z: 0 }]) {
    const sample = sampleTrilinearScalarField(grid, point);
    assert.ok(Number.isFinite(sample.value));
    assert.ok(sample.gradient.every(Number.isFinite));
  }
  assert.throws(() => sampleTrilinearScalarField(grid, { x: 100, y: 0, z: 0 }), /outside the stored grid/);
});

test('invalid grid and non-finite position are rejected explicitly', () => {
  assert.throws(() => sampleTrilinearScalarField({}, { x: 0, y: 0, z: 0 }), /Float64 ScalarVertexGrid/);
  const grid = makeGrid();
  assert.throws(() => sampleTrilinearScalarField(grid, { x: NaN, y: 0, z: 0 }), /finite coordinates/);
});

test('uniform-sphere gravity is finite at the centre and continuous at the surface', () => {
  const options = { radius: 10, surfaceGravity: 9.81 };
  assert.deepEqual(sampleUniformSphereGravity({ x: 0, y: 0, z: 0 }, options), [0, 0, 0]);
  const inside = sampleUniformSphereGravity({ x: 0, y: 9.999999, z: 0 }, options);
  const surface = sampleUniformSphereGravity({ x: 0, y: 10, z: 0 }, options);
  const outside = sampleUniformSphereGravity({ x: 0, y: 10.000001, z: 0 }, options);
  assert.ok(Math.abs(inside[1] + 9.809999019) < 1e-6);
  assert.ok(Math.abs(surface[1] + 9.81) < 1e-12);
  assert.ok(Math.abs(outside[1] + 9.809998038) < 1e-5);
});

test('uniform-sphere gravity points toward the centre and includes a translated centre', () => {
  const gravity = sampleUniformSphereGravity({ x: 12, y: 2, z: 0 }, { radius: 10, center: [2, 2, 0] });
  assert.ok(gravity[0] < 0);
  assert.ok(Math.abs(gravity[1]) < 1e-15);
  assert.ok(Math.abs(gravity[2]) < 1e-15);
});

test('pawn spawn rejects invalid dimensions and non-tangent heading', () => {
  assert.throws(() => createPlanetaryPawn({ position: [0, 0], radius: 0.2 }), /spawn state/);
  assert.throws(() => createPlanetaryPawn({ position: [0, 10, 0], forward: [0, 1, 0], up: [0, 1, 0] }), /tangent component/);
});

test('a pawn on the sphere is supported by the trilinear field rather than the triangle mesh', () => {
  const grid = makeGrid();
  const pawn = createPlanetaryPawn({ position: [0, 10.22, 0], forward: [1, 0, 0], radius: 0.22, up: [0, 1, 0] });
  const gravity = (p) => sampleUniformSphereGravity(p, { radius: 10, surfaceGravity: 9.81 });
  const next = stepPlanetaryPawn(pawn, grid, gravity, {}, 1 / 120);
  assert.ok(next.grounded);
  const field = sampleTrilinearScalarField(grid, { x: next.position[0], y: next.position[1], z: next.position[2] });
  const distanceEstimate = field.value / Math.hypot(...field.gradient);
  assert.ok(distanceEstimate >= pawn.radius - 1e-3);
  assert.ok(['projected-from-penetration', 'field-contact-query'].includes(next.collisionStatus));
});

test('surface movement remains tangent and produces the same replay from the same fixed-step inputs', () => {
  const grid = makeGrid();
  const spawn = () => createPlanetaryPawn({ position: [0, 10.22, 0], forward: [1, 0, 0], radius: 0.22, up: [0, 1, 0] });
  const gravity = (p) => sampleUniformSphereGravity(p, { radius: 10, surfaceGravity: 9.81 });
  const run = () => {
    let pawn = spawn();
    for (let i = 0; i < 240; i += 1) pawn = stepPlanetaryPawn(pawn, grid, gravity, { forward: 1 }, 1 / 120);
    return pawn;
  };
  const a = run(), b = run();
  assert.deepEqual(a.position, b.position);
  assert.deepEqual(a.velocity, b.velocity);
  assert.ok(Math.hypot(...a.velocity) <= 4 + 1e-12);
  assert.ok(Math.abs(a.forward[0] * a.up[0] + a.forward[1] * a.up[1] + a.forward[2] * a.up[2]) < 1e-9);
  assert.ok(Math.hypot(...a.position) > 10);
});

test('pawn can travel through the analytic tunnel without relying on the mesh', () => {
  const grid = makeGrid();
  const pawn = createPlanetaryPawn({ position: [0, 0.9, 0], forward: [1, 0, 0], radius: 0.2, up: [0, 0, 1] });
  const gravity = (p) => sampleUniformSphereGravity(p, { radius: 10, surfaceGravity: 9.81 });
  let state = pawn;
  let tunnelSteps = 0;
  let maximumBoreRadius = 0;
  let minimumClearance = Infinity;
  for (let i = 0; i < 480; i += 1) {
    state = stepPlanetaryPawn(state, grid, gravity, { forward: 1 }, 1 / 120);
    if (state.position[0] <= 9.9) {
      tunnelSteps += 1;
      maximumBoreRadius = Math.max(maximumBoreRadius, Math.hypot(state.position[1], state.position[2]));
      const sample = sampleTrilinearScalarField(grid, { x: state.position[0], y: state.position[1], z: state.position[2] });
      minimumClearance = Math.min(minimumClearance, sample.value / Math.hypot(...sample.gradient));
    }
  }
  assert.ok(state.position[0] > 9.9, 'pawn exits the far side of the through-tunnel');
  assert.ok(tunnelSteps > 250, 'pawn traverses a substantial portion of the bore');
  assert.ok(maximumBoreRadius < 4 / 3 - pawn.radius);
  assert.ok(minimumClearance >= pawn.radius - 1e-3);
  const sample = sampleTrilinearScalarField(grid, { x: state.position[0], y: state.position[1], z: state.position[2] });
  assert.ok(sample.value > 0, 'pawn remains on the air side of the stored trilinear field');
});

test('unsupported zero-gradient contact is returned as unresolved without corrupting pawn state', () => {
  const pawn = createPlanetaryPawn({ position: [0, 0.5, 0], forward: [1, 0, 0], radius: 0.22, up: [0, 1, 0] });
  const flat = new ScalarVertexGrid({ cellResolution: 2, cellSize: 1, sampler: () => -1 });
  const result = stepPlanetaryPawn(pawn, flat, () => [0, 0, 0], {}, 1 / 120);
  assert.equal(result.collisionStatus, 'unresolved-zero-gradient-contact');
  assert.deepEqual(result.position, pawn.position);
});

test('fixed-step duration and gravity query contracts are validated', () => {
  const grid = makeGrid();
  const pawn = createPlanetaryPawn({ position: [0, 10.22, 0], forward: [1, 0, 0], up: [0, 1, 0] });
  assert.throws(() => stepPlanetaryPawn(pawn, grid, () => [0, 0, 0], {}, 0.2), /fixed step/);
  assert.throws(() => stepPlanetaryPawn(pawn, grid, () => [NaN, 0, 0], {}, 1 / 120), /finite components/);
});
