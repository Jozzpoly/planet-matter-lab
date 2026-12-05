import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURVED_FEATURE_CERTIFICATE_SCHEMA,
  createCurvedFeatureCertificate,
  evaluateCurvedFeatureCertificate,
  evaluateCurvedFeatureRimPoint,
} from '../src/core/features/CurvedFeatureCertificate.js';
import { tunneledSphereSignedDistance } from '../src/core/geometry/topologyTruth.js';

const base = (overrides = {}) => createCurvedFeatureCertificate({
  id: 'feature:tunnel:sphere-cylinder:v1',
  revision: 0,
  ownerOperationId: 'operation:procedural-through-bore:v1',
  hostFieldId: 'field:planet-001:analytic-host:v1',
  hostSurfaceId: 'surface:planet-host:sphere:v1',
  boreSurfaceId: 'surface:planet-bore:cylinder:v1',
  positiveRimId: 'rim:planet-bore:positive:v1',
  negativeRimId: 'rim:planet-bore:negative:v1',
  hostCenter: { x: 0, y: 0, z: 0 },
  hostRadius: 10,
  boreAxisDirection: { x: 1, y: 0, z: 0 },
  boreRadius: 4 / 3,
  ...overrides,
});

const close = (actual, expected, tolerance = 1e-10) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
};

test('curved certificate declares a sphere host, positive-side bore exclusion and two stable rim identities', () => {
  const certificate = base();
  assert.equal(certificate.schema, CURVED_FEATURE_CERTIFICATE_SCHEMA);
  assert.equal(certificate.composition, 'host-intersection-bore-exclusion');
  assert.equal(certificate.host.kind, 'sphere');
  assert.equal(certificate.host.materialSide, 'negative');
  assert.equal(certificate.bore.kind, 'infinite-cylinder');
  assert.equal(certificate.bore.materialSide, 'positive');
  assert.equal(certificate.rims.length, 2);
  assert.deepEqual(certificate.rims.map((rim) => rim.id), [
    'rim:planet-bore:positive:v1',
    'rim:planet-bore:negative:v1',
  ]);
  assert.deepEqual(certificate.rims.map((rim) => rim.incidentSurfaceIds), [
    ['surface:planet-host:sphere:v1', 'surface:planet-bore:cylinder:v1'],
    ['surface:planet-host:sphere:v1', 'surface:planet-bore:cylinder:v1'],
  ]);
  assert.match(certificate.signature, /^[0-9a-f]{8}$/);
});

test('cylinder axis direction is normalized and sign-canonicalized before rim identity is derived', () => {
  const positive = base({ boreAxisDirection: { x: 0, y: 7, z: 0 } });
  const negative = base({ boreAxisDirection: { x: 0, y: -3, z: 0 } });
  assert.deepEqual(positive.bore.axisDirection, { x: 0, y: 1, z: 0 });
  assert.deepEqual(negative.bore.axisDirection, { x: 0, y: 1, z: 0 });
  assert.equal(positive.signature, negative.signature);
  assert.deepEqual(positive.rims, negative.rims);
});

test('sphere-minus-cylinder composition retains material while keeping bore and exterior air', () => {
  const certificate = base();
  const material = evaluateCurvedFeatureCertificate(certificate, { x: 0, y: 2, z: 0 });
  const bore = evaluateCurvedFeatureCertificate(certificate, { x: 0, y: 0.5, z: 0 });
  const exterior = evaluateCurvedFeatureCertificate(certificate, { x: 10.1, y: 2, z: 0 });

  assert.equal(material.insideHost, true);
  assert.equal(material.outsideBore, true);
  assert.equal(material.material, true);
  assert.ok(material.compositeValue < 0);

  assert.equal(bore.insideHost, true);
  assert.equal(bore.outsideBore, false);
  assert.equal(bore.material, false);
  assert.ok(bore.compositeValue > 0);

  assert.equal(exterior.insideHost, false);
  assert.equal(exterior.material, false);
  assert.ok(exterior.compositeValue > 0);
});

test('exact rim circles satisfy both host-sphere and cylindrical-bore equations', () => {
  const certificate = base();
  const axialOffset = Math.sqrt(10 ** 2 - (4 / 3) ** 2);
  assert.equal(certificate.rims.length, 2);
  for (const rim of certificate.rims) {
    close(Math.hypot(
      rim.center.x - certificate.host.center.x,
      rim.center.y - certificate.host.center.y,
      rim.center.z - certificate.host.center.z,
    ), axialOffset);
    close(rim.radius, 4 / 3);
    for (let sample = 0; sample < 256; sample += 1) {
      const point = evaluateCurvedFeatureRimPoint(certificate, rim.id, sample / 256 * Math.PI * 2);
      const result = evaluateCurvedFeatureCertificate(certificate, point);
      close(result.hostValue, 0, 2e-12);
      close(result.boreValue, 0, 2e-12);
    }
  }
  close(certificate.rims[0].center.x, axialOffset);
  close(certificate.rims[1].center.x, -axialOffset);
});

test('rim parameterization is orthonormal, perpendicular to the bore axis and right-handed', () => {
  const certificate = base({ boreAxisDirection: { x: 2, y: 3, z: 4 } });
  for (const rim of certificate.rims) {
    const u = rim.basisU;
    const v = rim.basisV;
    const axis = certificate.bore.axisDirection;
    close(Math.hypot(u.x, u.y, u.z), 1);
    close(Math.hypot(v.x, v.y, v.z), 1);
    close(u.x * v.x + u.y * v.y + u.z * v.z, 0);
    close(u.x * axis.x + u.y * axis.y + u.z * axis.z, 0);
    close(v.x * axis.x + v.y * axis.y + v.z * axis.z, 0);
  }
});

test('certificate identity is independent of grid resolution and phase because neither is part of semantic authority', () => {
  const first = base();
  const second = base();
  assert.equal(first.signature, second.signature);
  assert.equal(first.id, second.id);
  assert.deepEqual(first.rims, second.rims);
});

test('revision changes the content signature without replacing semantic IDs', () => {
  const first = base({ revision: 0 });
  const second = base({ revision: 1 });
  assert.notEqual(first.signature, second.signature);
  assert.equal(first.id, second.id);
  assert.deepEqual(first.rims.map((rim) => rim.id), second.rims.map((rim) => rim.id));
});

test('query support encloses the finite host and both analytic intersection rims', () => {
  const certificate = base({ hostCenter: { x: 5, y: -2, z: 3 } });
  assert.deepEqual(certificate.queryBounds, {
    min: { x: -5, y: -12, z: -7 },
    max: { x: 15, y: 8, z: 13 },
  });
  for (const rim of certificate.rims) {
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(rim.center[axis] >= certificate.queryBounds.min[axis] - rim.radius);
      assert.ok(rim.center[axis] <= certificate.queryBounds.max[axis] + rim.radius);
    }
  }
});

test('invalid radii, zero axis, duplicate identities and invalid revisions are rejected', () => {
  assert.throws(() => base({ hostRadius: 0 }), /host.radius must be positive/);
  assert.throws(() => base({ boreRadius: 0 }), /bore.radius must be positive/);
  assert.throws(() => base({ boreRadius: 10 }), /bore.radius must be positive/);
  assert.throws(() => base({ boreAxisDirection: { x: 0, y: 0, z: 0 } }), /must not be a zero vector/);
  assert.throws(() => base({ revision: -1 }), /non-negative integer/);
  assert.throws(() => base({ negativeRimId: 'rim:planet-bore:positive:v1' }), /identities must be unique/);
});

test('rim lookup and angle validation are explicit', () => {
  const certificate = base();
  assert.throws(() => evaluateCurvedFeatureRimPoint(certificate, 'rim:missing', 0), /Unknown curved-feature rim ID/);
  assert.throws(() => evaluateCurvedFeatureRimPoint(certificate, certificate.rims[0].id, NaN), /angle must be finite/);
});

test('sphere-minus-cylinder certificate reproduces PLANET-001 analytic truth over a deterministic 3D lattice', () => {
  const certificate = base();
  for (let xIndex = -10; xIndex <= 10; xIndex += 1) {
    for (let yIndex = -6; yIndex <= 6; yIndex += 1) {
      for (let zIndex = -6; zIndex <= 6; zIndex += 1) {
        const point = { x: xIndex * 0.7, y: yIndex * 0.53, z: zIndex * 0.61 };
        const expected = tunneledSphereSignedDistance(point, 10, 4 / 3);
        const actual = evaluateCurvedFeatureCertificate(certificate, point).compositeValue;
        close(actual, expected, 2e-14);
      }
    }
  }
});

test('arbitrarily oriented coaxial bore preserves exact sphere and cylinder equations', () => {
  const certificate = base({
    hostCenter: { x: 1.25, y: -2.5, z: 0.75 },
    boreAxisDirection: { x: 2, y: 3, z: -4 },
  });
  const axis = certificate.bore.axisDirection;
  const basis = certificate.rims[0];
  for (const axial of [-8, -3, 0, 3, 8]) {
    for (const radial of [0.2, 1, 4 / 3, 1.5, 4]) {
      const point = {
        x: certificate.host.center.x + axis.x * axial + basis.basisU.x * radial,
        y: certificate.host.center.y + axis.y * axial + basis.basisU.y * radial,
        z: certificate.host.center.z + axis.z * axial + basis.basisU.z * radial,
      };
      const result = evaluateCurvedFeatureCertificate(certificate, point);
      close(result.hostValue, Math.hypot(axial, radial) - 10, 2e-12);
      close(result.boreValue, radial - 4 / 3, 2e-12);
    }
  }
});

test('geometry changes alter the semantic signature while preserving explicit owner and surface identity', () => {
  const first = base();
  const resized = base({ boreRadius: 1.5 });
  assert.notEqual(first.signature, resized.signature);
  assert.equal(first.ownerOperationId, resized.ownerOperationId);
  assert.equal(first.bore.id, resized.bore.id);
  assert.equal(first.rims[0].id, resized.rims[0].id);
});
