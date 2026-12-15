// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGravityAlignedCapsuleWalker,
  stepGravityAlignedCapsuleWalker,
} from '../src/core/world/GravityAlignedCapsuleMotor.js';

const WORLD = Object.freeze({ id: 'a1-analytic-sphere', revision: 1 });
const PLANET_RADIUS = 10;
const BODY_RADIUS = 0.22;
const HALF_SEGMENT_LENGTH = 0.68;
const SPAWN_GAP = 0.06;
const MAX_SUPPORTED_FOOT_GAP = 0.075;
const FIXED_STEP = 1 / 60;
const CLEAR = () => ({
  status: 'clear',
  world: WORLD,
  certificate: { strictPositiveLowerBound: true },
});

const magnitude = (vector) => Math.hypot(vector[0], vector[1], vector[2]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);

/**
 * Exact analytic spherical host. Collision queries deliberately return a
 * revision-bound CLEAR result so this fixture isolates surface adherence,
 * not the static/swept trilinear enclosure problem (A0).
 */
const createAnalyticSphereQuery = () => {
  const query = {
    world: WORLD,
    sampleGravity(position) {
      const distance = Math.hypot(position.x, position.y, position.z);
      if (!(distance > 1e-10)) {
        return { status: 'unresolved', world: WORLD, reason: 'gravity-at-planet-centre' };
      }
      return {
        status: 'resolved',
        world: WORLD,
        quality: 'exact',
        acceleration: [
          -9.81 * position.x / distance,
          -9.81 * position.y / distance,
          -9.81 * position.z / distance,
        ],
      };
    },
    queryStaticShape() {
      return CLEAR();
    },
    querySweptCapsule() {
      return CLEAR();
    },
    samplePoint(position) {
      const value = Math.hypot(position.x, position.y, position.z) - PLANET_RADIUS;
      return {
        status: 'resolved',
        world: WORLD,
        classification: value > 0 ? 'air' : 'solid',
        field: { value },
      };
    },
    sampleBoundaryNormalEvidence(position) {
      const distance = Math.hypot(position.x, position.y, position.z);
      return {
        status: 'available',
        world: WORLD,
        value: distance - PLANET_RADIUS,
        oneSided: [{
          normal: [
            position.x / distance,
            position.y / distance,
            position.z / distance,
          ],
        }],
      };
    },
  };
  return Object.freeze(query);
};

const radialFootGap = (walker) => {
  const foot = walker.position.map((value, axis) => (
    value - walker.frame.up[axis] * (walker.halfSegmentLength + walker.radius)
  ));
  return magnitude(foot) - PLANET_RADIUS;
};

const spawnOnAxis = (query, orientation, options = {}) => (
  createGravityAlignedCapsuleWalker(query, {
    position: orientation.axis.map((value) => value * (
      PLANET_RADIUS + HALF_SEGMENT_LENGTH + BODY_RADIUS + SPAWN_GAP
    )),
    forwardHint: orientation.forward,
    radius: BODY_RADIUS,
    halfSegmentLength: HALF_SEGMENT_LENGTH,
    ...options,
  })
);

const distanceBetween = (a, b) => magnitude(subtract(a, b));

const ORIENTATIONS = [
  { name: '+X', axis: [1, 0, 0], forward: [0, 0, 1] },
  { name: '-X', axis: [-1, 0, 0], forward: [0, 0, 1] },
  { name: '+Y', axis: [0, 1, 0], forward: [0, 0, 1] },
  { name: '-Y', axis: [0, -1, 0], forward: [0, 0, 1] },
  { name: '+Z', axis: [0, 0, 1], forward: [0, 1, 0] },
  { name: '-Z', axis: [0, 0, -1], forward: [0, 1, 0] },
];

test('A1: 40 wu of spherical surface travel survives a direction change and braking', async (t) => {
  for (const orientation of ORIENTATIONS) {
    await t.test('initial radial orientation ' + orientation.name, () => {
      const query = createAnalyticSphereQuery();
      let walker = spawnOnAxis(query, orientation);
      let forwardDistance = 0;
      let strafeDistance = 0;
      let maximumFootGap = radialFootGap(walker);
      let minimumFootGap = maximumFootGap;
      let firstSupportLoss = null;
      let steps = 0;

      // Travel 20 wu forward, then 20 wu sideways. The second segment changes
      // direction without resetting the body's gravity frame or contact state.
      while (steps < 2400 && (forwardDistance < 20 || strafeDistance < 20)) {
        const controls = forwardDistance < 20 ? { forward: 1 } : { strafe: 1 };
        const next = stepGravityAlignedCapsuleWalker(walker, query, controls, FIXED_STEP, {
          supportProbeDistance: 0.1,
        });
        const travelled = distanceBetween(next.position, walker.position);
        if (forwardDistance < 20) forwardDistance += travelled;
        else strafeDistance += travelled;
        walker = next;
        steps += 1;

        const gap = radialFootGap(walker);
        maximumFootGap = Math.max(maximumFootGap, gap);
        minimumFootGap = Math.min(minimumFootGap, gap);
        assert.ok(gap >= -1e-4,
          'capsule foot penetrated the analytic sphere at step ' + steps + ': ' + gap + ' wu');

        if (!walker.grounded) {
          firstSupportLoss = {
            step: steps,
            gap,
            status: walker.collisionStatus,
            forwardDistance,
            strafeDistance,
          };
          break;
        }
      }

      assert.equal(firstSupportLoss, null,
        'support was lost before 40 wu: ' + JSON.stringify(firstSupportLoss)
          + '; max/min foot gap=' + maximumFootGap + '/' + minimumFootGap + ' wu');
      assert.ok(forwardDistance >= 20 - 1e-6,
        'forward segment did not reach 20 wu; got ' + forwardDistance);
      assert.ok(strafeDistance >= 20 - 1e-6,
        'direction-change segment did not reach 20 wu; got ' + strafeDistance);
      assert.ok(maximumFootGap <= MAX_SUPPORTED_FOOT_GAP,
        'grounded capsule drifted outside the 0.075 wu support envelope: '
          + maximumFootGap + ' wu');

      // Releasing input must brake to standstill without losing surface contact.
      for (let index = 0; index < 90; index += 1) {
        walker = stepGravityAlignedCapsuleWalker(walker, query, {}, FIXED_STEP, {
          supportProbeDistance: 0.1,
        });
        const gap = radialFootGap(walker);
        maximumFootGap = Math.max(maximumFootGap, gap);
        minimumFootGap = Math.min(minimumFootGap, gap);
        assert.equal(walker.grounded, true,
          'support was lost while braking at step ' + index + ': ' + walker.collisionStatus);
        assert.ok(gap >= -1e-4 && gap <= MAX_SUPPORTED_FOOT_GAP,
          'foot gap left the safe support envelope while braking: ' + gap + ' wu');
      }
      assert.ok(magnitude(walker.velocity) < 0.05,
        'walker did not brake to standstill; residual speed=' + magnitude(walker.velocity));
    });
  }
});

test('A1 negative control: a wider gravity probe cannot report detached space as grounded', () => {
  const query = createAnalyticSphereQuery();
  const orientation = { axis: [0, 1, 0], forward: [0, 0, 1] };
  let walker = spawnOnAxis(query, orientation, { supportProbeDistance: 0.5 });

  for (let index = 0; index < 382; index += 1) {
    walker = stepGravityAlignedCapsuleWalker(walker, query, { forward: 1 }, FIXED_STEP, {
      supportProbeDistance: 0.5,
    });
  }

  const gap = radialFootGap(walker);
  assert.ok(!(walker.grounded && gap > MAX_SUPPORTED_FOOT_GAP),
    'false grounded at radial foot gap ' + gap + ' wu after 382 steps; probe widening hides lift-off');
});
