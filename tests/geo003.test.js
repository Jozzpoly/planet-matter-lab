import test from 'node:test';
import assert from 'node:assert/strict';
import { createTangentFrame, frameDeterminant, globalPointToLocal, localPointToGlobal } from '../src/core/geometry/localFrame.js';
import { vec3 } from '../src/core/math/vec3.js';
import { DEFAULT_GEO003_MANIFEST, runGeo003 } from '../src/core/experiments/geo003.js';

test('tangent frame remains valid at principal poles', () => {
  for (const up of [vec3(1,0,0), vec3(-1,0,0), vec3(0,1,0), vec3(0,-1,0), vec3(0,0,1), vec3(0,0,-1)]) {
    const frame = createTangentFrame(vec3(10 * up.x, 10 * up.y, 10 * up.z), up);
    assert.ok(Math.abs(frameDeterminant(frame) - 1) < 1e-12);
    const local = vec3(2, -3, 0.5);
    const roundTrip = globalPointToLocal(frame, localPointToGlobal(frame, local));
    assert.ok(Math.abs(roundTrip.x - local.x) < 1e-12);
    assert.ok(Math.abs(roundTrip.y - local.y) < 1e-12);
    assert.ok(Math.abs(roundTrip.z - local.z) < 1e-12);
  }
});

test('GEO-003 passes cross-scale round-trip tolerances', () => {
  const report = runGeo003(DEFAULT_GEO003_MANIFEST);
  assert.equal(report.status, 'pass');
  assert.deepEqual(report.invariantViolations, []);
});
