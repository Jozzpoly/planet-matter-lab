import assert from 'node:assert/strict';
import test from 'node:test';

import {
  FEATURE_CERTIFICATE_SCHEMA,
  createFeatureCertificate,
  deriveCellFeatureEvidence,
  evaluateFeatureCertificate,
  evaluateFeatureSurface,
  transformFeatureCertificate,
} from '../src/core/features/FeatureCertificate.js';

const close = (actual, expected, tolerance = 1e-10) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
const pointClose = (actual, expected, tolerance = 1e-10) => {
  close(actual.x, expected.x, tolerance);
  close(actual.y, expected.y, tolerance);
  close(actual.z, expected.z, tolerance);
};

const bounds = { min: { x: -4, y: -4, z: -4 }, max: { x: 4, y: 4, z: 4 } };

const planeCertificate = () => createFeatureCertificate({
  id: 'feature:plane-cut',
  revision: 3,
  kind: 'plane',
  ownerOperationId: 'edit:cut-17',
  hostFieldId: 'field:planet-base',
  hostSurfaceId: 'surface:planet-base',
  queryBounds: bounds,
  surfaces: [{ id: 'surface:cut', normal: { x: 0, y: 2, z: 0 }, offset: 2 }],
});

const creaseCertificate = () => createFeatureCertificate({
  id: 'feature:wedge',
  revision: 2,
  kind: 'crease',
  ownerOperationId: 'edit:wedge-4',
  hostFieldId: 'field:planet-base',
  hostSurfaceId: 'surface:planet-base',
  queryBounds: bounds,
  surfaces: [
    { id: 'surface:b', normal: { x: 0, y: 1, z: 0 }, offset: 1 },
    { id: 'surface:a', normal: { x: 1, y: 0, z: 0 }, offset: 2 },
  ],
  creaseId: 'crease:a-b',
});

test('plane certificate normalizes its plane and owns stable semantic identity', () => {
  const certificate = planeCertificate();
  assert.equal(certificate.schema, FEATURE_CERTIFICATE_SCHEMA);
  assert.equal(certificate.kind, 'plane');
  assert.equal(certificate.ownerOperationId, 'edit:cut-17');
  assert.equal(certificate.hostFieldId, 'field:planet-base');
  assert.equal(certificate.hostSurfaceId, 'surface:planet-base');
  assert.equal(certificate.hostBoundaries.length, 1);
  assert.deepEqual(certificate.hostBoundaries[0].surfaceIds, ['surface:planet-base', 'surface:cut']);
  assert.equal(certificate.surfaces[0].id, 'surface:cut');
  pointClose(certificate.surfaces[0].normal, { x: 0, y: 1, z: 0 });
  close(certificate.surfaces[0].offset, 1);
  assert.match(certificate.signature, /^[0-9a-f]{8}$/);
  assert.equal(certificate.signature, planeCertificate().signature);
});

test('plane evaluation preserves the negative material halfspace', () => {
  const certificate = planeCertificate();
  assert.equal(evaluateFeatureCertificate(certificate, { x: 0, y: 0, z: 0 }).insideHalfspaces, true);
  assert.equal(evaluateFeatureCertificate(certificate, { x: 0, y: 2, z: 0 }).insideHalfspaces, false);
  close(evaluateFeatureSurface(certificate.surfaces[0], { x: 3, y: 1, z: -5 }), 0);
});

test('crease certificate derives an exact line independent of cell sampling', () => {
  const certificate = creaseCertificate();
  assert.deepEqual(certificate.surfaces.map((surface) => surface.id), ['surface:a', 'surface:b']);
  assert.equal(certificate.creases.length, 1);
  assert.equal(certificate.hostBoundaries.length, 2);
  assert.deepEqual(certificate.hostBoundaries.map((boundary) => boundary.surfaceIds), [
    ['surface:planet-base', 'surface:a'],
    ['surface:planet-base', 'surface:b'],
  ]);
  const crease = certificate.creases[0];
  assert.equal(crease.id, 'crease:a-b');
  pointClose(crease.anchor, { x: 2, y: 1, z: 0 });
  pointClose(crease.direction, { x: 0, y: 0, z: 1 });
  for (const surface of certificate.surfaces) close(evaluateFeatureSurface(surface, crease.anchor), 0);
});

test('crease input ordering does not alter semantic identity', () => {
  const a = creaseCertificate();
  const b = createFeatureCertificate({
    id: 'feature:wedge',
    revision: 2,
    kind: 'crease',
    ownerOperationId: 'edit:wedge-4',
    hostFieldId: 'field:planet-base',
    hostSurfaceId: 'surface:planet-base',
    queryBounds: bounds,
    surfaces: [
      { id: 'surface:a', normal: { x: 1, y: 0, z: 0 }, offset: 2 },
      { id: 'surface:b', normal: { x: 0, y: 1, z: 0 }, offset: 1 },
    ],
    creaseId: 'crease:a-b',
  });
  assert.equal(a.signature, b.signature);
  assert.deepEqual(a.creases, b.creases);
  assert.deepEqual(a.hostBoundaries, b.hostBoundaries);
});

test('parallel or nearly parallel planes cannot claim a crease', () => {
  assert.throws(() => createFeatureCertificate({
    id: 'feature:invalid',
    kind: 'crease',
    ownerOperationId: 'edit:invalid',
    hostFieldId: 'field:planet-base',
    hostSurfaceId: 'surface:planet-base',
    queryBounds: bounds,
    surfaces: [
      { id: 'a', normal: { x: 1, y: 0, z: 0 }, offset: 0 },
      { id: 'b', normal: { x: 1, y: 1e-10, z: 0 }, offset: 1 },
    ],
  }), /non-parallel|underdetermined/);
});

test('cell evidence carries exact plane identity at coarse and fine scales', () => {
  const certificate = planeCertificate();
  const coarse = deriveCellFeatureEvidence(certificate, {
    min: { x: -2, y: 0, z: -2 },
    max: { x: 2, y: 2, z: 2 },
  });
  const fine = deriveCellFeatureEvidence(certificate, {
    min: { x: -1, y: 0.5, z: -1 },
    max: { x: 1, y: 1.5, z: 1 },
  });
  assert.equal(coarse.certificateSignature, fine.certificateSignature);
  assert.ok(coarse.surfaceSamples.length >= 4);
  assert.ok(fine.surfaceSamples.length >= 4);
  for (const evidence of [coarse, fine]) {
    for (const sample of evidence.surfaceSamples) {
      assert.equal(sample.surfaceId, 'surface:cut');
      close(evaluateFeatureSurface(certificate.surfaces[0], sample.point), 0, 1e-9);
      pointClose(sample.normal, { x: 0, y: 1, z: 0 });
    }
  }
});

test('crease identity survives cells that contain the line at different LODs', () => {
  const certificate = creaseCertificate();
  const coarse = deriveCellFeatureEvidence(certificate, {
    min: { x: 0, y: 0, z: -3 },
    max: { x: 4, y: 4, z: 3 },
  });
  const fine = deriveCellFeatureEvidence(certificate, {
    min: { x: 1.5, y: 0.5, z: -0.5 },
    max: { x: 2.5, y: 1.5, z: 0.5 },
  });
  for (const evidence of [coarse, fine]) {
    assert.equal(evidence.creaseEvidence.length, 1);
    assert.equal(evidence.creaseEvidence[0].creaseId, 'crease:a-b');
    assert.deepEqual(evidence.creaseEvidence[0].surfaceIds, ['surface:a', 'surface:b']);
    pointClose(evidence.creaseEvidence[0].anchor, { x: 2, y: 1, z: 0 });
    pointClose(evidence.creaseEvidence[0].direction, { x: 0, y: 0, z: 1 });
  }
});

test('query bounds prevent an infinite analytic plane from becoming a global feature', () => {
  const certificate = planeCertificate();
  const outside = deriveCellFeatureEvidence(certificate, {
    min: { x: 10, y: 0, z: 10 },
    max: { x: 11, y: 2, z: 11 },
  });
  assert.equal(outside.overlapsQueryBounds, false);
  assert.equal(outside.surfaceSamples.length, 0);
});

test('rigid transform preserves plane and crease equations in transformed space', () => {
  const certificate = creaseCertificate();
  const rotation = [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ];
  const translation = { x: 5, y: -2, z: 3 };
  const transformed = transformFeatureCertificate(certificate, { rotation, translation });
  assert.equal(transformed.revision, certificate.revision + 1);
  assert.equal(transformed.id, certificate.id);
  assert.notEqual(transformed.signature, certificate.signature);

  const originalPoint = { x: 2, y: 1, z: 7 };
  const transformedPoint = { x: 4, y: 0, z: 10 };
  for (let index = 0; index < certificate.surfaces.length; index += 1) {
    close(evaluateFeatureSurface(certificate.surfaces[index], originalPoint), 0);
    close(evaluateFeatureSurface(transformed.surfaces[index], transformedPoint), 0);
  }
  pointClose(transformed.creases[0].anchor, { x: 4, y: 0, z: 0 });
  pointClose(transformed.creases[0].direction, { x: 0, y: 0, z: 1 });
});

test('certificate rejects missing ownership, host, support, and invalid surface count', () => {
  assert.throws(() => createFeatureCertificate({ id: 'x', kind: 'plane', hostFieldId: 'host', hostSurfaceId: 'host-surface', queryBounds: bounds, surfaces: [{ id: 'p', normal: { x: 1, y: 0, z: 0 }, offset: 0 }] }), /ownerOperationId/);
  assert.throws(() => createFeatureCertificate({ id: 'x', kind: 'plane', ownerOperationId: 'owner', queryBounds: bounds, surfaces: [{ id: 'p', normal: { x: 1, y: 0, z: 0 }, offset: 0 }] }), /hostFieldId/);
  assert.throws(() => createFeatureCertificate({ id: 'x', kind: 'plane', ownerOperationId: 'owner', hostFieldId: 'host', queryBounds: bounds, surfaces: [{ id: 'p', normal: { x: 1, y: 0, z: 0 }, offset: 0 }] }), /hostSurfaceId/);
  assert.throws(() => createFeatureCertificate({ id: 'x', kind: 'plane', ownerOperationId: 'owner', hostFieldId: 'host', hostSurfaceId: 'host-surface', surfaces: [{ id: 'p', normal: { x: 1, y: 0, z: 0 }, offset: 0 }] }), /queryBounds/);
  assert.throws(() => createFeatureCertificate({ id: 'x', kind: 'plane', ownerOperationId: 'owner', hostFieldId: 'host', hostSurfaceId: 'host-surface', queryBounds: bounds, surfaces: [] }), /exactly 1/);
});
