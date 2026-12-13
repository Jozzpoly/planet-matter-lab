import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCurvedFeatureCertificate,
  evaluateCurvedFeatureCertificate,
} from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeatureMesh } from '../src/core/features/CurvedFeatureProjection.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../src/core/surface/meshTopology.js';
import { extractTrianglePlaneSegments, analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const certificate = (overrides = {}) => createCurvedFeatureCertificate({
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

const trianglePoint = (positions, offset) => ({
  x: positions[offset], y: positions[offset + 1], z: positions[offset + 2],
});
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const normalize = (a) => {
  const length = Math.hypot(a.x, a.y, a.z);
  return { x: a.x / length, y: a.y / length, z: a.z / length };
};
const close = (actual, expected, tolerance = 5e-6) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
};

const measureCentroidResiduals = (mesh, cert) => {
  let host = 0;
  let bore = 0;
  for (let triangle = 0; triangle < mesh.triangleCount; triangle += 1) {
    const offset = triangle * 9;
    const a = trianglePoint(mesh.positions, offset);
    const b = trianglePoint(mesh.positions, offset + 3);
    const c = trianglePoint(mesh.positions, offset + 6);
    const centre = {
      x: (a.x + b.x + c.x) / 3,
      y: (a.y + b.y + c.y) / 3,
      z: (a.z + b.z + c.z) / 3,
    };
    const values = evaluateCurvedFeatureCertificate(cert, centre);
    if (mesh.triangleSurfaceIds[triangle] === cert.host.id) host = Math.max(host, Math.abs(values.hostValue));
    else bore = Math.max(bore, Math.abs(values.boreValue));
  }
  return { host, bore, maximum: Math.max(host, bore) };
};

test('analytic sphere-cylinder projection creates one closed genus-one boundary with exact semantic surface labels', () => {
  const cert = certificate();
  const mesh = extractSphereCylinderFeatureMesh(cert, { axialSegments: 24, angularSegments: 64 });
  const topology = analyzeMeshTopology(mesh.positions, 1e-5);

  assert.equal(mesh.triangleCount, 4 * 24 * 64);
  assert.equal(mesh.positions.length, mesh.triangleCount * 9);
  assert.equal(mesh.triangleSurfaceIds.length, mesh.triangleCount);
  assert.equal(topology.connectedComponentCount, 1);
  assert.equal(topology.eulerCharacteristic, 0);
  assert.equal(topology.components[0].genus, 1);
  assert.equal(topology.boundaryEdgeCount, 0);
  assert.equal(topology.nonManifoldEdgeCount, 0);
  assert.equal(topology.degenerateFaceCount, 0);
  assert.equal(mesh.triangleSurfaceIds.filter((id) => id === cert.host.id).length, 2 * 24 * 64);
  assert.equal(mesh.triangleSurfaceIds.filter((id) => id === cert.bore.id).length, 2 * 24 * 64);
  assert.equal(mesh.certificateSignature, cert.signature);
});

test('every emitted triangle has the expected outward host or inward bore orientation', () => {
  const cert = certificate({ boreAxisDirection: { x: 2, y: 3, z: -4 } });
  const mesh = extractSphereCylinderFeatureMesh(cert, { axialSegments: 12, angularSegments: 32 });
  for (let triangle = 0; triangle < mesh.triangleCount; triangle += 1) {
    const offset = triangle * 9;
    const a = trianglePoint(mesh.positions, offset);
    const b = trianglePoint(mesh.positions, offset + 3);
    const c = trianglePoint(mesh.positions, offset + 6);
    const centre = {
      x: (a.x + b.x + c.x) / 3,
      y: (a.y + b.y + c.y) / 3,
      z: (a.z + b.z + c.z) / 3,
    };
    const raw = cross(subtract(b, a), subtract(c, a));
    const axis = cert.bore.axisDirection;
    const relative = subtract(centre, cert.bore.axisPoint);
    const axial = dot(relative, axis);
    const radial = {
      x: relative.x - axis.x * axial,
      y: relative.y - axis.y * axial,
      z: relative.z - axis.z * axial,
    };
    const expected = mesh.triangleSurfaceIds[triangle] === cert.host.id
      ? normalize(subtract(centre, cert.host.center))
      : normalize({ x: -radial.x, y: -radial.y, z: -radial.z });
    assert.ok(dot(normalize(raw), expected) > 0.9, `triangle ${triangle} orientation`);
  }
});

test('analytic surface equations hold at emitted vertices and centroid error converges with tessellation', () => {
  const cert = certificate();
  const levels = [
    [8, 16],
    [16, 32],
    [32, 64],
    [64, 128],
  ].map(([axialSegments, angularSegments]) => {
    const mesh = extractSphereCylinderFeatureMesh(cert, { axialSegments, angularSegments });
    let maximumVertexResidual = 0;
    for (let triangle = 0; triangle < mesh.triangleCount; triangle += 1) {
      const surfaceId = mesh.triangleSurfaceIds[triangle];
      for (let vertex = 0; vertex < 3; vertex += 1) {
        const point = trianglePoint(mesh.positions, triangle * 9 + vertex * 3);
        const values = evaluateCurvedFeatureCertificate(cert, point);
        const residual = surfaceId === cert.host.id ? Math.abs(values.hostValue) : Math.abs(values.boreValue);
        maximumVertexResidual = Math.max(maximumVertexResidual, residual);
      }
    }
    return { mesh, maximumVertexResidual, centroid: measureCentroidResiduals(mesh, cert) };
  });

  assert.ok(levels.every((level) => level.maximumVertexResidual < 5e-6));
  assert.ok(levels[1].centroid.maximum < levels[0].centroid.maximum);
  assert.ok(levels[2].centroid.maximum < levels[1].centroid.maximum);
  assert.ok(levels[3].centroid.maximum < levels[2].centroid.maximum);
  assert.ok(levels[3].centroid.maximum < 0.03);
});

test('curved projection is deterministic and rejects unsupported certificate types or invalid tessellation', () => {
  const cert = certificate();
  const first = extractSphereCylinderFeatureMesh(cert, { axialSegments: 16, angularSegments: 48 });
  const second = extractSphereCylinderFeatureMesh(cert, { axialSegments: 16, angularSegments: 48 });
  assert.deepEqual(first.positions, second.positions);
  assert.deepEqual(first.triangleSurfaceIds, second.triangleSurfaceIds);
  assert.equal(canonicalTriangleHash(first.positions, 1e-6), canonicalTriangleHash(second.positions, 1e-6));
  assert.throws(() => extractSphereCylinderFeatureMesh(cert, { axialSegments: 1 }), /axialSegments/);
  assert.throws(() => extractSphereCylinderFeatureMesh(cert, { angularSegments: 4 }), /angularSegments/);
  assert.throws(() => extractSphereCylinderFeatureMesh({ schema: 'wrong' }), /certificate v1/);
});

test('high-density analytic boundary preserves both exit sections within a sub-centimetre geometric tolerance', () => {
  const cert = certificate();
  const mesh = extractSphereCylinderFeatureMesh(cert, { axialSegments: 512, angularSegments: 256 });
  const expected = [
    { wall: 1, distance: 0.0010687078921032267, perimeter: -0.0002699268941461338 },
    { wall: 1 / 3, distance: 0.0034089522351026247, perimeter: -0.0011196089549563519 },
    { wall: 1 / 15, distance: 0.0046350783659960815, perimeter: -0.001682675718738635 },
  ];
  for (const row of expected) {
    const outerRadius = cert.bore.radius + row.wall;
    const xMax = Math.sqrt(cert.host.radius ** 2 - outerRadius ** 2);
    for (const side of [-1, 1]) {
      const section = extractTrianglePlaneSegments(mesh.positions, {
        axis: 'x', coordinate: side * xMax, tolerance: 1e-5,
      });
      const topology = analyzeSectionTopology(section.segments, 1e-5);
      const agreement = measureCircleContourAgreement(section.segments, [
        { center: [0, 0], radius: outerRadius },
        { center: [0, 0], radius: cert.bore.radius },
      ]);
      assert.equal(topology.closedLoopCount, 2);
      assert.equal(topology.openComponentCount, 0);
      assert.equal(topology.branchPointCount, 0);
      assert.ok(Math.abs(agreement.symmetricMax - row.distance) < 1e-9);
      assert.ok(Math.abs(agreement.relativePerimeterError - row.perimeter) < 1e-9);
      assert.ok(agreement.symmetricMax < 0.005);
      assert.ok(Math.abs(agreement.relativePerimeterError) < 0.002);
    }
  }
});
