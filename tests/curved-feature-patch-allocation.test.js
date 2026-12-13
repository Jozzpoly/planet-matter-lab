// @ts-check

import test from 'node:test';
import assert from 'node:assert/strict';
import { createCurvedFeatureCertificate } from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeaturePatches } from '../src/core/features/CurvedFeaturePatchProjection.js';
import { analyzeSectionTopology } from '../src/core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const RADIUS = 10;
const BORE = 4 / 3;
const WALLS = [1, 1 / 3, 1 / 15];
const ANGULAR_SEGMENTS = 64;
const SECTION_TOLERANCE = 1e-5;

const AXES = [
  { id: 'x', value: { x: 1, y: 0, z: 0 } },
  { id: 'y', value: { x: 0, y: 1, z: 0 } },
  { id: 'oblique-2-3-4', value: { x: 2, y: 3, z: 4 } },
  { id: 'oblique-negative', value: { x: -3, y: 5, z: -2 } },
];

const normalize = (value) => {
  const length = Math.hypot(value.x, value.y, value.z);
  return { x: value.x / length, y: value.y / length, z: value.z / length };
};

const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const pointAt = (positions, offset) => ({
  x: positions[offset],
  y: positions[offset + 1],
  z: positions[offset + 2],
});
const projectedPointKey = (point) =>
  Math.round(point.u / SECTION_TOLERANCE) + ',' + Math.round(point.v / SECTION_TOLERANCE);

const makeCertificate = (axis, suffix) => createCurvedFeatureCertificate({
  id: 'feature:patch-allocation:' + suffix,
  revision: 0,
  ownerOperationId: 'operation:patch-allocation:' + suffix,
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

/**
 * Intersect the actual Float32 triangle soup with a plane perpendicular to
 * the declared bore axis. The result is projected into the certificate's
 * deterministic rim basis, so all four axis orientations use the same
 * circle-contour metric and physical section definition.
 */
const extractAxisPlaneSegments = (positions, planePoint, normal, basisU, basisV) => {
  const output = [];
  const emittedSegments = new Set();

  for (let offset = 0; offset < positions.length; offset += 9) {
    const vertices = [0, 3, 6].map((delta) => {
      const point = pointAt(positions, offset + delta);
      return { point, distance: dot(subtract(point, planePoint), normal) };
    });
    if (vertices.every((vertex) => Math.abs(vertex.distance) <= SECTION_TOLERANCE)) continue;

    const intersections = new Map();
    const addPoint = (point) => {
      const relative = subtract(point, planePoint);
      const projected = { u: dot(relative, basisU), v: dot(relative, basisV) };
      intersections.set(projectedPointKey(projected), projected);
    };

    for (const [aIndex, bIndex] of [[0, 1], [1, 2], [2, 0]]) {
      const a = vertices[aIndex];
      const b = vertices[bIndex];
      const aOn = Math.abs(a.distance) <= SECTION_TOLERANCE;
      const bOn = Math.abs(b.distance) <= SECTION_TOLERANCE;
      if (aOn) addPoint(a.point);
      if (bOn) addPoint(b.point);

      if (!aOn && !bOn
        && ((a.distance < 0 && b.distance > 0) || (a.distance > 0 && b.distance < 0))) {
        const t = a.distance / (a.distance - b.distance);
        addPoint({
          x: a.point.x + (b.point.x - a.point.x) * t,
          y: a.point.y + (b.point.y - a.point.y) * t,
          z: a.point.z + (b.point.z - a.point.z) * t,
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
    if (!best || bestDistance <= SECTION_TOLERANCE) continue;

    const keyA = projectedPointKey(best[0]);
    const keyB = projectedPointKey(best[1]);
    const key = keyA < keyB ? keyA + '|' + keyB : keyB + '|' + keyA;
    if (emittedSegments.has(key)) continue;
    emittedSegments.add(key);
    output.push(best[0].u, best[0].v, best[1].u, best[1].v);
  }

  return new Float32Array(output);
};

const measureAllocation = (axisInput, allocation, suffix) => {
  const certificate = makeCertificate(axisInput, suffix);
  const axis = normalize(certificate.bore.axisDirection);
  const basisU = certificate.rims[0].basisU;
  const basisV = certificate.rims[0].basisV;
  const assembly = extractSphereCylinderFeaturePatches(certificate, {
    patchAxialSegments: allocation,
    angularSegments: ANGULAR_SEGMENTS,
  });

  const sections = [];
  for (const wall of WALLS) {
    const outerRadius = BORE + wall;
    const axialCoordinate = Math.sqrt(RADIUS ** 2 - outerRadius ** 2);
    const truth = [
      { center: [0, 0], radius: outerRadius },
      { center: [0, 0], radius: BORE },
    ];

    for (const side of [-1, 1]) {
      const planePoint = {
        x: axis.x * side * axialCoordinate,
        y: axis.y * side * axialCoordinate,
        z: axis.z * side * axialCoordinate,
      };
      const segments = extractAxisPlaneSegments(
        assembly.positions, planePoint, axis, basisU, basisV,
      );
      const topology = analyzeSectionTopology(segments, SECTION_TOLERANCE);
      const metrics = measureCircleContourAgreement(segments, truth);
      sections.push({
        wall,
        side,
        segmentCount: segments.length / 4,
        topology,
        metrics,
      });
    }
  }

  return { assembly, sections };
};

const sectionFor = (result, wall, side) =>
  result.sections.find((section) => section.wall === wall && section.side === side);

const assertSectionTopology = (section, label) => {
  assert.equal(section.topology.closedLoopCount, 2, label + ': two closed contours');
  assert.equal(section.topology.openComponentCount, 0, label + ': no open components');
  assert.equal(section.topology.branchPointCount, 0, label + ': no branch points');
  assert.ok(section.segmentCount > 0, label + ': section must contain measured segments');
};

const assertNear = (actual, expected, tolerance, label) => {
  assert.ok(
    Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    label + ': expected ' + expected + ' ± ' + tolerance + ', received ' + actual,
  );
};

test('P1: one-sided axial allocation sweep preserves topology and exposes the N=24 non-monotonic failure', () => {
  const results = new Map();

  for (let n = 16; n <= 49; n += 1) {
    const result = measureAllocation(
      { x: 1, y: 0, z: 0 },
      [n, 16, 16, 16],
      'one-sided-' + n,
    );
    results.set(n, result);

    const expectedFaces = 4 * (n + 48) * ANGULAR_SEGMENTS;
    assert.equal(result.assembly.triangleCount, expectedFaces, 'N=' + n + ': face budget');
    assert.equal(result.assembly.metadata.axialSegments, n + 48, 'N=' + n + ': total axial segments');

    for (const section of result.sections) {
      assertSectionTopology(section, 'N=' + n + ', wall=' + section.wall + ', side=' + section.side);
      assert.ok(
        Number.isFinite(section.metrics.symmetricMax),
        'N=' + n + ', wall=' + section.wall + ', side=' + section.side + ': finite bidirectional error',
      );
    }
  }

  const baseline = results.get(16);
  for (let n = 17; n <= 49; n += 1) {
    const result = results.get(n);
    for (const wall of WALLS) {
      const referencePositive = sectionFor(baseline, wall, 1).metrics.symmetricMax;
      const measuredPositive = sectionFor(result, wall, 1).metrics.symmetricMax;
      assertNear(
        measuredPositive,
        referencePositive,
        1e-12,
        'N=' + n + ', wall=' + wall + ': untouched positive exit must remain unchanged',
      );
    }
  }

  const baselineThinMiddle = sectionFor(baseline, 1 / 3, -1).metrics.symmetricMax;
  const n24ThinMiddle = sectionFor(results.get(24), 1 / 3, -1).metrics.symmetricMax;
  assert.ok(n24ThinMiddle > baselineThinMiddle * 1.10,
    'N=24 must retain the known >10% regression, got ' + (n24ThinMiddle / baselineThinMiddle));
  assertNear(n24ThinMiddle, 0.006589966728188124, 1e-9, 'N=24 one-third-wu negative exit');

  const n49Expected = [
    { wall: 1, error: 0.0032026541496756877 },
    { wall: 1 / 3, error: 0.0027785857680691084 },
    { wall: 1 / 15, error: 0.002859985622225558 },
  ];
  for (const expected of n49Expected) {
    const measured = sectionFor(results.get(49), expected.wall, -1).metrics.symmetricMax;
    assertNear(measured, expected.error, 1e-9, 'N=49 negative exit, wall=' + expected.wall);
    assert.ok(measured < sectionFor(baseline, expected.wall, -1).metrics.symmetricMax,
      'N=49 must improve the negative exit for wall=' + expected.wall);
  }
});

test('P1: symmetric two-exit allocations retain topology and improve across four bore orientations', () => {
  const results = new Map();

  for (const axisCase of AXES) {
    const axisResults = new Map();
    for (const n of [16, 18, 24, 32]) {
      const result = measureAllocation(
        axisCase.value,
        [n, 16, 16, n],
        'symmetric-' + axisCase.id + '-' + n,
      );
      axisResults.set(n, result);

      const expectedFaces = 4 * (2 * n + 32) * ANGULAR_SEGMENTS;
      assert.equal(result.assembly.triangleCount, expectedFaces,
        axisCase.id + ', N=' + n + ': face budget');
      for (const section of result.sections) {
        assertSectionTopology(section,
          axisCase.id + ', N=' + n + ', wall=' + section.wall + ', side=' + section.side);
        assert.ok(Number.isFinite(section.metrics.symmetricMax));
        assert.ok(Math.abs(section.metrics.relativePerimeterError) < 0.01,
          axisCase.id + ', N=' + n + ', wall=' + section.wall + ', side=' + section.side + ': perimeter error');
      }
    }

    const baselineWorst = Math.max(...axisResults.get(16).sections.map((section) =>
      section.metrics.symmetricMax));
    const refined = axisResults.get(32);
    const refinedWorst = Math.max(...refined.sections.map((section) =>
      section.metrics.symmetricMax));
    assert.ok(refinedWorst < 0.00437,
      axisCase.id + ': N=32 worst bidirectional section error ' + refinedWorst);
    assert.ok(refinedWorst < baselineWorst * 0.36,
      axisCase.id + ': N=32 must reduce worst error by more than 64%');
    assert.equal(refined.assembly.triangleCount, 24576,
      axisCase.id + ': N=32 symmetric face budget');
    results.set(axisCase.id, axisResults);
  }

  const obliqueWorst = Math.max(
    ...results.get('oblique-2-3-4').get(32).sections.map((section) => section.metrics.symmetricMax),
    ...results.get('oblique-negative').get(32).sections.map((section) => section.metrics.symmetricMax),
  );
  assert.ok(obliqueWorst < 0.00437,
    'both oblique orientations must remain within the observed error envelope: ' + obliqueWorst);
});
