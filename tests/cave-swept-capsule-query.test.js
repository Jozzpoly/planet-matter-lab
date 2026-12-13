// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const GRID_PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const length = (vector) => Math.hypot(...vector);
const normalize = (vector) => {
  const magnitude = length(vector);
  return vector.map((value) => value / magnitude);
};
const asPoint = (vector) => ({ x: vector[0], y: vector[1], z: vector[2] });

const routeFor = (passagePoints, maxStep) => {
  const route = [];
  for (let segment = 0; segment < passagePoints.length - 1; segment += 1) {
    const start = passagePoints[segment];
    const end = passagePoints[segment + 1];
    const steps = Math.max(1, Math.ceil(length(subtract(end, start)) / maxStep));
    for (let step = segment === 0 ? 0 : 1; step <= steps; step += 1) {
      const t = step / steps;
      route.push(start.map((value, axis) => value + (end[axis] - value) * t));
    }
  }
  return route;
};

test('upright capsule sweep clears the complete bent CAVE-001 passage across orientations and grid phases', () => {
  let totalIntervals = 0;
  let totalCoverQueries = 0;
  let totalVisitedSubboxes = 0;
  let maxVisitedSubboxes = 0;
  let maxAdaptiveDepth = 0;

  for (const radialDirection of ORIENTATIONS) {
    for (const offsetFractions of GRID_PHASES) {
      const specimen = createCavePlanetSpecimen({
        geometryProfile: 'walkable-room-v1',
        radialDirection,
        offsetFractions,
        halfExtent: 12,
      });
      const query = createTrilinearWorldQuery({
        specimen,
        worldId: `CAVE-001-sweep-${radialDirection.join('-')}-${offsetFractions.join('-')}`,
        worldRevision: specimen.metadata.specimenVersion,
        sweptCapsuleMaxDepth: 8,
        sweptCapsuleMaxQueries: 1024,
      });
      const route = routeFor(specimen.metadata.passagePoints, 0.05);
      assert.ok(route.length > 60);

      for (let index = 0; index < route.length - 1; index += 1) {
        const start = route[index];
        const end = route[index + 1];
        const result = query.querySweptCapsule({
          startCenter: asPoint(start),
          endCenter: asPoint(end),
          upStart: normalize(start),
          upEnd: normalize(end),
          radius: 0.22,
          halfSegmentLength: 0.68,
        });
        assert.equal(result.status, 'clear', `sweep failed at orientation ${radialDirection}, phase ${offsetFractions}, segment ${index}: ${result.reason ?? result.status}`);
        assert.equal(result.world.id, query.world.id);
        assert.equal(result.world.revision, query.world.revision);
        assert.equal(result.certificate.motionModel, 'linear-center-translation-and-shortest-arc-up-axis-interpolation');
        totalIntervals += 1;
        totalCoverQueries += result.diagnostics.coverQueries;
        totalVisitedSubboxes += result.diagnostics.visitedSubboxes;
        maxVisitedSubboxes = Math.max(maxVisitedSubboxes, result.diagnostics.maxVisitedSubboxes);
        maxAdaptiveDepth = Math.max(maxAdaptiveDepth, result.diagnostics.maxDepthReached);
      }
    }
  }

  assert.equal(totalIntervals, 603);
  assert.ok(totalCoverQueries >= totalIntervals);
  assert.ok(maxVisitedSubboxes < 5000);
  assert.ok(totalVisitedSubboxes > 0);
  assert.ok(maxAdaptiveDepth <= 2);

  const narrowDomain = createCavePlanetSpecimen({
    geometryProfile: 'walkable-room-v1',
    radialDirection: [6, 1, 2],
    offsetFractions: [-0.31, 0.27, -0.18],
  });
  const narrowQuery = createTrilinearWorldQuery({ specimen: narrowDomain });
  const endpoint = narrowDomain.metadata.passagePoints.at(-1);
  const up = normalize(endpoint);
  const halfLength = 0.68;
  const edgePose = narrowQuery.queryStaticShape({
    type: 'capsule',
    radius: 0.22,
    start: asPoint(endpoint.map((value, axis) => value - up[axis] * halfLength)),
    end: asPoint(endpoint.map((value, axis) => value + up[axis] * halfLength)),
  });
  assert.equal(edgePose.status, 'outside-domain');
});
