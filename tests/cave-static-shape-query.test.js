// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const GRID_PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const asPoint = ([x, y, z]) => ({ x, y, z });

const specimenOptions = (radialDirection, offsetFractions) => ({
  geometryProfile: 'walkable-room-v1',
  radialDirection,
  offsetFractions,
});

test('CAVE-001 static sphere/capsule queries cover the room, bent passage and solid negative control', () => {
  const counts = { roomSphereClear: 0, roomCapsuleClear: 0, passageCapsuleClear: 0, solidPenetrating: 0 };

  for (const radialDirection of ORIENTATIONS) {
    for (const offsetFractions of GRID_PHASES) {
      const specimen = createCavePlanetSpecimen(specimenOptions(radialDirection, offsetFractions));
      const query = createTrilinearWorldQuery({
        specimen,
        worldId: `CAVE-001-${radialDirection.join('-')}-${offsetFractions.join('-')}`,
        worldRevision: specimen.metadata.specimenVersion,
      });
      const center = specimen.metadata.chamberCenter;
      const up = specimen.metadata.tangentUp;
      const radial = specimen.metadata.radialDirection;

      const roomSphere = query.queryStaticShape({
        type: 'sphere', center: asPoint(center), radius: 0.22,
      });
      assert.equal(roomSphere.status, 'clear', `room sphere must clear for phase ${offsetFractions}`);
      assert.equal(roomSphere.fieldContract.quality, 'approximate');
      assert.equal(roomSphere.world.revision, specimen.metadata.specimenVersion);
      counts.roomSphereClear += 1;

      const halfAxis = 0.68;
      const roomCapsule = query.queryStaticShape({
        type: 'capsule', radius: 0.22,
        start: asPoint(center.map((value, axis) => value - up[axis] * halfAxis)),
        end: asPoint(center.map((value, axis) => value + up[axis] * halfAxis)),
      });
      assert.equal(roomCapsule.status, 'clear', `room capsule must clear for phase ${offsetFractions}`);
      assert.ok(roomCapsule.diagnostics.visitedSubboxes < 5000);
      counts.roomCapsuleClear += 1;

      const passageCapsule = query.queryStaticShape({
        type: 'capsule',
        start: asPoint(specimen.metadata.passagePoints[0]),
        end: asPoint(specimen.metadata.passagePoints[1]),
        radius: 0.15,
      });
      assert.equal(passageCapsule.status, 'clear', `inner passage capsule must clear for phase ${offsetFractions}`);
      assert.ok(passageCapsule.diagnostics.visitedSubboxes < 5000);
      counts.passageCapsuleClear += 1;

      const solidShell = query.queryStaticShape({
        type: 'sphere',
        center: asPoint(radial.map((value) => -9.5 * value)),
        radius: 0.22,
      });
      assert.equal(solidShell.status, 'penetrating', 'solid host shell must not be certified as air');
      assert.ok(solidShell.witness.fieldValue < 0);
      const witness = solidShell.witness.position;
      assert.ok(Math.hypot(witness.x + 9.5 * radial[0], witness.y + 9.5 * radial[1], witness.z + 9.5 * radial[2]) < 0.22);
      counts.solidPenetrating += 1;
    }
  }

  assert.deepEqual(counts, {
    roomSphereClear: 9,
    roomCapsuleClear: 9,
    passageCapsuleClear: 9,
    solidPenetrating: 9,
  });
});
