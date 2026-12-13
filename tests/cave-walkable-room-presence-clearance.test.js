// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';

const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const GRID_PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const PAWN_RADIUS = 0.22;
const FLOOR_CLEARANCE = 0.005;
const MAX_ROUTE_STEP = 0.025;
const SPHERE_DIRECTIONS = 1024;

const add = (a, b) => a.map((value, index) => value + b[index]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (vector, amount) => vector.map((value) => value * amount);
const length = (vector) => Math.hypot(...vector);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const asPoint = ([x, y, z]) => ({ x, y, z });

const makeSphereDirections = (count) => {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - 2 * (index + 0.5) / count;
    const radius = Math.sqrt(1 - y * y);
    const angle = index * goldenAngle;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  });
};

const sphereDirections = makeSphereDirections(SPHERE_DIRECTIONS);

const sampleSphereBoundary = (center, radius, sample) => {
  let minimum = Infinity;
  for (const direction of sphereDirections) {
    const boundaryPoint = add(center, scale(direction, radius));
    minimum = Math.min(minimum, sample(asPoint(boundaryPoint)));
  }
  return minimum;
};

const createRoute = (metadata) => {
  const floorLocalRadial = -(metadata.chamberHalfExtents[2] + metadata.chamberCornerRadius);
  const floorPawnCenter = add(
    metadata.chamberCenter,
    scale(metadata.radialDirection, floorLocalRadial + PAWN_RADIUS + FLOOR_CLEARANCE),
  );
  return [
    metadata.passagePoints[2],
    metadata.passagePoints[1],
    metadata.passagePoints[0],
    metadata.chamberCenter,
    floorPawnCenter,
  ];
};

test('walkable-room-v1 keeps a sampled finite sphere in air along the bent CAVE route', () => {
  for (const radialDirection of ORIENTATIONS) {
    for (const offsetFractions of GRID_PHASES) {
      const specimen = createCavePlanetSpecimen({
        geometryProfile: 'walkable-room-v1',
        radialDirection,
        offsetFractions,
      });
      const { metadata, grid, analyticTruth } = specimen;
      const route = createRoute(metadata);
      let routeSamples = 0;
      let analyticMinimum = Infinity;
      let storedMinimum = Infinity;

      for (let segment = 0; segment < route.length - 1; segment += 1) {
        const start = route[segment];
        const end = route[segment + 1];
        const distance = length(subtract(end, start));
        const steps = Math.max(1, Math.ceil(distance / MAX_ROUTE_STEP));

        for (let step = segment === 0 ? 0 : 1; step <= steps; step += 1) {
          const t = step / steps;
          const center = start.map((value, index) => value + (end[index] - value) * t);
          routeSamples += 1;

          const analyticCenter = analyticTruth.sample(asPoint(center));
          const storedCenter = sampleTrilinearScalarField(grid, asPoint(center)).value;
          assert.ok(analyticCenter > 0, 'analytic route centre remains in cave/exterior air');
          assert.ok(storedCenter > 0, 'stored route centre remains in interpolated air');

          const analyticBoundary = sampleSphereBoundary(center, PAWN_RADIUS, analyticTruth.sample);
          const storedBoundary = sampleSphereBoundary(
            center,
            PAWN_RADIUS,
            (point) => sampleTrilinearScalarField(grid, point).value,
          );
          assert.ok(analyticBoundary > 0, 'sampled sphere boundary remains in analytic air');
          assert.ok(storedBoundary > 0, 'sampled sphere boundary remains in stored-field air');
          analyticMinimum = Math.min(analyticMinimum, analyticBoundary);
          storedMinimum = Math.min(storedMinimum, storedBoundary);
        }
      }

      assert.ok(routeSamples > 200);
      assert.ok(analyticMinimum > 0.004);
      assert.ok(storedMinimum > 0.004);

      const floorCenter = route.at(-1);
      const floorSample = analyticTruth.sampleDetailed(asPoint(floorCenter));
      assert.equal(floorSample.gradientStatus, 'resolved');
      assert.ok(floorSample.gradient);
      const normal = scale(floorSample.gradient, 1 / length(floorSample.gradient));
      assert.ok(dot(normal, metadata.radialDirection) > 0.999999);

      const radialGravityReference = scale(metadata.radialDirection, -1);
      assert.ok(dot(radialGravityReference, normal) < -0.999999);
    }
  }
});
