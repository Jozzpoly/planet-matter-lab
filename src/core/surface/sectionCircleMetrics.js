// @ts-check

const distanceSquaredToSegment = (point, start, end) => {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared > 0
    ? Math.max(0, Math.min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared))
    : 0;
  const nearestX = start[0] + dx * t;
  const nearestY = start[1] + dy * t;
  return Math.hypot(point[0] - nearestX, point[1] - nearestY);
};

const summarize = (sumSquared, maximum, count) => count === 0
  ? null
  : Object.freeze({ max: maximum, rms: Math.sqrt(sumSquared / count), sampleCount: count });

/**
 * Compare a 2D candidate contour segment soup with an analytic union of circles.
 *
 * The result is deliberately sampled, not advertised as a formal continuous
 * Hausdorff bound. Both directions are measured:
 * - candidate segments -> nearest analytic circle;
 * - sampled analytic circles -> nearest candidate segment.
 *
 * @param {Float32Array} segments Flat [u0,v0,u1,v1,...] segment endpoints.
 * @param {Array<{center:[number,number],radius:number}>} circles Analytic truth contours.
 * @param {{circleSamples?:number,segmentSubdivisions?:number}} [options]
 */
export const measureCircleContourAgreement = (segments, circles, options = {}) => {
  if (!(segments instanceof Float32Array) || segments.length % 4 !== 0) {
    throw new Error('Contour segments must be a Float32Array of uv endpoint pairs.');
  }
  if (!Array.isArray(circles) || circles.some((circle) =>
    !circle
    || !Array.isArray(circle.center)
    || circle.center.length !== 2
    || !circle.center.every(Number.isFinite)
    || !(circle.radius > 0)
    || !Number.isFinite(circle.radius))) {
    throw new Error('Truth circles must have finite 2D centres and positive finite radii.');
  }

  const circleSamples = options.circleSamples ?? 192;
  const segmentSubdivisions = options.segmentSubdivisions ?? 4;
  if (!Number.isInteger(circleSamples) || circleSamples < 24 || circleSamples > 4096) {
    throw new Error('Circle sample count must be an integer from 24 to 4096.');
  }
  if (!Number.isInteger(segmentSubdivisions) || segmentSubdivisions < 1 || segmentSubdivisions > 64) {
    throw new Error('Segment subdivisions must be an integer from 1 to 64.');
  }

  let candidatePerimeter = 0;
  const candidateToTruthDistances = [];
  const candidateSegmentCount = segments.length / 4;

  for (let offset = 0; offset < segments.length; offset += 4) {
    const start = [segments[offset], segments[offset + 1]];
    const end = [segments[offset + 2], segments[offset + 3]];
    candidatePerimeter += Math.hypot(end[0] - start[0], end[1] - start[1]);

    for (let step = 0; step <= segmentSubdivisions; step += 1) {
      const t = step / segmentSubdivisions;
      const u = start[0] + (end[0] - start[0]) * t;
      const v = start[1] + (end[1] - start[1]) * t;
      let nearestTruth = Infinity;
      for (const circle of circles) {
        const radial = Math.hypot(u - circle.center[0], v - circle.center[1]);
        nearestTruth = Math.min(nearestTruth, Math.abs(radial - circle.radius));
      }
      if (circles.length > 0) candidateToTruthDistances.push(nearestTruth);
    }
  }

  let truthPerimeter = 0;
  const truthToCandidateDistances = [];
  for (const circle of circles) {
    truthPerimeter += 2 * Math.PI * circle.radius;
    for (let sample = 0; sample < circleSamples; sample += 1) {
      const angle = sample / circleSamples * Math.PI * 2;
      const point = [
        circle.center[0] + Math.cos(angle) * circle.radius,
        circle.center[1] + Math.sin(angle) * circle.radius,
      ];
      let nearestCandidate = Infinity;
      for (let offset = 0; offset < segments.length; offset += 4) {
        nearestCandidate = Math.min(nearestCandidate, distanceSquaredToSegment(
          point,
          [segments[offset], segments[offset + 1]],
          [segments[offset + 2], segments[offset + 3]],
        ));
        if (nearestCandidate === 0) break;
      }
      truthToCandidateDistances.push(nearestCandidate);
    }
  }

  const reduceDistances = (values) => {
    let sumSquared = 0;
    let maximum = 0;
    for (const value of values) {
      sumSquared += value * value;
      maximum = Math.max(maximum, value);
    }
    return summarize(sumSquared, maximum, values.length);
  };

  const candidateToTruth = reduceDistances(candidateToTruthDistances);
  const truthToCandidate = reduceDistances(truthToCandidateDistances);
  const symmetricMax = candidateToTruth && truthToCandidate
    ? Math.max(candidateToTruth.max, truthToCandidate.max)
    : circles.length === 0 && candidateSegmentCount === 0 ? 0 : Infinity;
  const symmetricRms = candidateToTruth && truthToCandidate
    ? Math.sqrt((candidateToTruth.rms ** 2 + truthToCandidate.rms ** 2) * 0.5)
    : circles.length === 0 && candidateSegmentCount === 0 ? 0 : Infinity;
  const perimeterDelta = candidatePerimeter - truthPerimeter;

  return Object.freeze({
    candidateSegmentCount,
    truthCircleCount: circles.length,
    candidateToTruth,
    truthToCandidate,
    symmetricMax: symmetricMax,
    symmetricRms,
    candidatePerimeter,
    truthPerimeter,
    perimeterDelta,
    relativePerimeterError: truthPerimeter > 0 ? perimeterDelta / truthPerimeter : null,
    distanceSampling: Object.freeze({
      circleSamples,
      segmentSubdivisions,
      metric: 'sampled-bidirectional-point-to-contour',
    }),
  });
};
