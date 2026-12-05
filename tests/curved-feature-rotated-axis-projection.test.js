import test from 'node:test';
import assert from 'node:assert/strict';
import { createCurvedFeatureCertificate } from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeatureMesh } from '../src/core/features/CurvedFeatureProjection.js';
import { analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const RADIUS = 10;
const BORE = 4 / 3;
const WALLS = [1, 1 / 3, 1 / 15];
const AXES = [
  { id: 'y-axis', value: { x: 0, y: 1, z: 0 } },
  { id: 'oblique-2-3-4', value: { x: 2, y: 3, z: 4 } },
  { id: 'oblique-negative', value: { x: -3, y: 5, z: -2 } },
];
const TOLERANCE = 1e-5;

const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const normalize = (a) => {
  const length = Math.hypot(a.x, a.y, a.z);
  return { x: a.x / length, y: a.y / length, z: a.z / length };
};
const point = (positions, offset) => ({ x: positions[offset], y: positions[offset + 1], z: positions[offset + 2] });
const pointKey = (p) => `${Math.round(p.u / TOLERANCE)},${Math.round(p.v / TOLERANCE)}`;

const extractObliquePlaneSegments = (positions, planePoint, normal, basisU, basisV) => {
  const output = [];
  const segmentKeys = new Set();
  for (let offset = 0; offset < positions.length; offset += 9) {
    const vertices = [0, 3, 6].map((delta) => {
      const p = point(positions, offset + delta);
      return { p, distance: dot(sub(p, planePoint), normal) };
    });
    if (vertices.every((v) => Math.abs(v.distance) <= TOLERANCE)) continue;

    const intersections = new Map();
    const addPoint = (p) => {
      const relative = sub(p, planePoint);
      const projected = { u: dot(relative, basisU), v: dot(relative, basisV) };
      intersections.set(pointKey(projected), projected);
    };
    for (const [aIndex, bIndex] of [[0, 1], [1, 2], [2, 0]]) {
      const a = vertices[aIndex];
      const b = vertices[bIndex];
      const aOn = Math.abs(a.distance) <= TOLERANCE;
      const bOn = Math.abs(b.distance) <= TOLERANCE;
      if (aOn) addPoint(a.p);
      if (bOn) addPoint(b.p);
      if (!aOn && !bOn && ((a.distance < 0 && b.distance > 0) || (a.distance > 0 && b.distance < 0))) {
        const t = a.distance / (a.distance - b.distance);
        addPoint({
          x: a.p.x + (b.p.x - a.p.x) * t,
          y: a.p.y + (b.p.y - a.p.y) * t,
          z: a.p.z + (b.p.z - a.p.z) * t,
        });
      }
    }
    const points = [...intersections.values()];
    if (points.length < 2) continue;
    let best = null;
    let bestDistance = -1;
    for (let a = 0; a < points.length; a += 1) {
      for (let b = a + 1; b < points.length; b += 1) {
        const distance = Math.hypot(points[a].u - points[b].u, points[a].v - points[b].v);
        if (distance > bestDistance) {
          bestDistance = distance;
          best = [points[a], points[b]];
        }
      }
    }
    if (!best || bestDistance <= TOLERANCE) continue;
    const keyA = pointKey(best[0]);
    const keyB = pointKey(best[1]);
    const key = keyA < keyB ? `${keyA}|${keyB}` : `${keyB}|${keyA}`;
    if (segmentKeys.has(key)) continue;
    segmentKeys.add(key);
    output.push(best[0].u, best[0].v, best[1].u, best[1].v);
  }
  return new Float32Array(output);
};

test('curved sphere-cylinder projection preserves both exact tunnel exits under rotated and oblique axes', () => {
  let measured = 0;
  for (const axisCase of AXES) {
    const axis = normalize(axisCase.value);
    const certificate = createCurvedFeatureCertificate({
      id: `feature:rotated-bore:${axisCase.id}`,
      revision: 0,
      ownerOperationId: `operation:rotated-bore:${axisCase.id}`,
      hostFieldId: 'field:host:sphere',
      hostSurfaceId: 'surface:host:sphere',
      boreSurfaceId: 'surface:bore:cylinder',
      positiveRimId: 'rim:bore:positive',
      negativeRimId: 'rim:bore:negative',
      hostCenter: { x: 0, y: 0, z: 0 },
      hostRadius: RADIUS,
      boreAxisDirection: axis,
      boreRadius: BORE,
    });
    const mesh = extractSphereCylinderFeatureMesh(certificate, { axialSegments: 64, angularSegments: 64, axialDistribution: 'cosine-end-refined' });
    const basisU = certificate.rims[0].basisU;
    const basisV = certificate.rims[0].basisV;

    for (const wall of WALLS) {
      const outerRadius = BORE + wall;
      const xMax = Math.sqrt(RADIUS ** 2 - outerRadius ** 2);
      for (const side of [-1, 1]) {
        const planePoint = {
          x: axis.x * side * xMax,
          y: axis.y * side * xMax,
          z: axis.z * side * xMax,
        };
        const segments = extractObliquePlaneSegments(mesh.positions, planePoint, axis, basisU, basisV);
        const topology = analyzeSectionTopology(segments, TOLERANCE);
        const metrics = measureCircleContourAgreement(segments, [
          { center: [0, 0], radius: outerRadius },
          { center: [0, 0], radius: BORE },
        ]);
        assert.equal(topology.closedLoopCount, 2, `${axisCase.id}, wall ${wall}, side ${side}: closed loops`);
        assert.equal(topology.openComponentCount, 0, `${axisCase.id}, wall ${wall}, side ${side}: open components`);
        assert.equal(topology.branchPointCount, 0, `${axisCase.id}, wall ${wall}, side ${side}: branches`);
        assert.ok(metrics.symmetricMax < 0.013, `${axisCase.id}, wall ${wall}, side ${side}: sampled max ${metrics.symmetricMax}`);
        assert.ok(Math.abs(metrics.relativePerimeterError) < 0.01, `${axisCase.id}, wall ${wall}, side ${side}: perimeter ${metrics.relativePerimeterError}`);
        measured += 1;
      }
    }
  }
  assert.equal(measured, 18);
});
