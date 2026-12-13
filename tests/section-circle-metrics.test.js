import test from 'node:test';
import assert from 'node:assert/strict';
import { measureCircleContourAgreement } from '../src/core/surface/sectionCircleMetrics.js';

const circleSegments = (radius, count = 512, centre = [0, 0]) => {
  const values = new Float32Array(count * 4);
  for (let index = 0; index < count; index += 1) {
    const a = index / count * Math.PI * 2;
    const b = (index + 1) / count * Math.PI * 2;
    values[index * 4] = centre[0] + Math.cos(a) * radius;
    values[index * 4 + 1] = centre[1] + Math.sin(a) * radius;
    values[index * 4 + 2] = centre[0] + Math.cos(b) * radius;
    values[index * 4 + 3] = centre[1] + Math.sin(b) * radius;
  }
  return values;
};

test('a finely segmented pair of analytic circles agrees within its sampling chord error', () => {
  const segments = new Float32Array([
    ...circleSegments(3),
    ...circleSegments(1),
  ]);
  const result = measureCircleContourAgreement(segments, [
    { center: [0, 0], radius: 3 },
    { center: [0, 0], radius: 1 },
  ], { circleSamples: 512 });

  assert.equal(result.candidateSegmentCount, 1024);
  assert.equal(result.truthCircleCount, 2);
  assert.ok(result.symmetricMax < 0.001);
  assert.ok(result.symmetricRms < 0.001);
  assert.ok(Math.abs(result.relativePerimeterError) < 1e-5);
});

test('a displaced candidate contour is measured in both directions', () => {
  const result = measureCircleContourAgreement(
    circleSegments(3.25),
    [{ center: [0, 0], radius: 3 }],
    { circleSamples: 512 },
  );

  assert.ok(result.candidateToTruth.max > 0.249);
  assert.ok(result.truthToCandidate.max > 0.249);
  assert.ok(result.symmetricMax > 0.249 && result.symmetricMax < 0.252);
  assert.ok(result.relativePerimeterError > 0.08);
});

test('missing a truth component is exposed by the truth-to-candidate direction', () => {
  const result = measureCircleContourAgreement(
    circleSegments(3),
    [
      { center: [0, 0], radius: 3 },
      { center: [0, 0], radius: 1 },
    ],
    { circleSamples: 256 },
  );

  assert.ok(result.candidateToTruth.max < 0.001);
  assert.ok(result.truthToCandidate.max > 1.9);
  assert.ok(result.symmetricMax > 1.9);
});

test('an absent candidate cannot silently pass when analytic contours exist', () => {
  const result = measureCircleContourAgreement(
    new Float32Array(),
    [{ center: [0, 0], radius: 2 }],
  );

  assert.equal(result.candidateToTruth, null);
  assert.equal(result.truthToCandidate.max, Infinity);
  assert.equal(result.symmetricMax, Infinity);
  assert.equal(result.relativePerimeterError, -1);
});

test('invalid segment and analytic circle inputs are rejected', () => {
  assert.throws(
    () => measureCircleContourAgreement([0, 0, 1, 1], []),
    /Float32Array/,
  );
  assert.throws(
    () => measureCircleContourAgreement(new Float32Array(), [{ center: [0, 0], radius: 0 }]),
    /positive finite radii/,
  );
});
