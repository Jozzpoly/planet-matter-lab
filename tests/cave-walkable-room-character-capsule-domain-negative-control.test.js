// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';

const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const GRID_PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const BODY_RADIUS = 0.22;
const BODY_HEIGHT = 1.8;
const HALF_SEGMENT = BODY_HEIGHT / 2 - BODY_RADIUS;
const ROUTE_STEP = 0.05;
const AXIAL_STEP = 0.1;
const RING_DIRECTIONS = 256;

const add = (a, b) => a.map((value, index) => value + b[index]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (vector, amount) => vector.map((value) => value * amount);
const length = (vector) => Math.hypot(...vector);
const normalize = (vector) => scale(vector, 1 / length(vector));
const asPoint = ([x, y, z]) => ({ x, y, z });

const makeRingDirections = (count) => {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - 2 * (index + 0.5) / count;
    const radius = Math.sqrt(1 - y * y);
    const angle = index * goldenAngle;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  });
};

const ringDirections = makeRingDirections(RING_DIRECTIONS);
const axialCentres = [-HALF_SEGMENT];
for (let offset = AXIAL_STEP; offset < HALF_SEGMENT - 1e-8; offset += AXIAL_STEP) {
  axialCentres.push(-HALF_SEGMENT + offset);
}
axialCentres.push(HALF_SEGMENT);

const makeRoute = (metadata) => {
  const floorLocalRadial = -(metadata.chamberHalfExtents[2] + metadata.chamberCornerRadius);
  const floorCapsuleCenter = add(
    metadata.chamberCenter,
    scale(metadata.radialDirection, floorLocalRadial + BODY_HEIGHT / 2 + 0.005),
  );
  return [
    metadata.passagePoints[2],
    metadata.passagePoints[1],
    metadata.passagePoints[0],
    metadata.chamberCenter,
    floorCapsuleCenter,
  ];
};

const isOutsideGrid = (grid, point) => {
  const axes = ['x', 'y', 'z'];
  const coordinates = axes.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  return coordinates.some((value) => value < -1e-10 || value > grid.cellResolution + 1e-10);
};

test('negative control: only exterior capsule samples leave the default CAVE grid; a guarded grid covers them', () => {
  let defaultOutsideSamples = 0;
  let defaultOutsideWithinPlanetSamples = 0;
  let expandedOutsideSamples = 0;
  let analyticNegativeSamples = 0;
  let expandedStoredNegativeSamples = 0;
  let defaultCellSize = 0;
  let expandedCellSize = 0;
  let totalRouteCentres = 0;

  for (const radialDirection of ORIENTATIONS) {
    for (const offsetFractions of GRID_PHASES) {
      const current = createCavePlanetSpecimen({
        geometryProfile: 'walkable-room-v1',
        radialDirection,
        offsetFractions,
      });
      const expanded = createCavePlanetSpecimen({
        geometryProfile: 'walkable-room-v1',
        radialDirection,
        offsetFractions,
        halfExtent: 12,
        cellResolution: 62,
      });
      defaultCellSize = current.metadata.cellSize;
      expandedCellSize = expanded.metadata.cellSize;
      const route = makeRoute(current.metadata);

      for (let segment = 0; segment < route.length - 1; segment += 1) {
        const start = route[segment];
        const end = route[segment + 1];
        const distance = length(subtract(end, start));
        const steps = Math.max(1, Math.ceil(distance / ROUTE_STEP));

        for (let step = segment === 0 ? 0 : 1; step <= steps; step += 1) {
          const t = step / steps;
          const centre = start.map((value, index) => value + (end[index] - value) * t);
          const gravityUp = normalize(centre);
          totalRouteCentres += 1;

          for (const axialOffset of axialCentres) {
            const sphereCentre = add(centre, scale(gravityUp, axialOffset));
            for (const direction of ringDirections) {
              const point = asPoint(add(sphereCentre, scale(direction, BODY_RADIUS)));
              const analyticValue = current.analyticTruth.sample(point);
              assert.ok(analyticValue > 0, 'analytic body-envelope sample remains in cave/exterior air');
              if (analyticValue < 0) analyticNegativeSamples += 1;

              if (isOutsideGrid(current.grid, point)) {
                defaultOutsideSamples += 1;
                if (length([point.x, point.y, point.z]) <= current.metadata.planetRadius) {
                  defaultOutsideWithinPlanetSamples += 1;
                }
              } else {
                const stored = sampleTrilinearScalarField(current.grid, point);
                assert.ok(stored.value > 0, 'in-domain default grid sample remains in stored air');
              }

              if (isOutsideGrid(expanded.grid, point)) {
                expandedOutsideSamples += 1;
              } else {
                const stored = sampleTrilinearScalarField(expanded.grid, point);
                assert.ok(stored.value > 0, 'guarded candidate grid sample remains in stored air');
                if (stored.value < 0) expandedStoredNegativeSamples += 1;
              }
            }
          }
        }
      }
    }
  }

  assert.ok(totalRouteCentres > 800);
  assert.ok(analyticNegativeSamples === 0);
  assert.ok(defaultOutsideSamples > 0, 'the current default grid has at least one capsule-envelope sample outside its domain');
  assert.equal(defaultOutsideWithinPlanetSamples, 0, 'all default-grid misses are in analytically empty exterior space, not inside the planet');
  assert.equal(expandedOutsideSamples, 0, 'the larger candidate domain covers all sampled capsule-envelope points');
  assert.equal(expandedStoredNegativeSamples, 0);
  assert.ok(expandedCellSize <= defaultCellSize, 'the larger candidate domain does not reduce the nominal grid resolution');
});
