// @ts-check

const axes = ['x', 'y', 'z'];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const subtract = (a, b) => axes.map((axis) => a[axis] - b[axis]);
const addScaled = (a, b, amount) => Object.fromEntries(axes.map((axis, i) => [axis, a[axis] + b[i] * amount]));
const length = (vector) => Math.hypot(...vector);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const normalize = (vector) => {
  const magnitude = length(vector);
  if (!(magnitude > 1e-12)) return null;
  return vector.map((value) => value / magnitude);
};
const asArray = (point) => axes.map((axis) => point[axis]);
const asPoint = (vector) => Object.freeze({ x: vector[0], y: vector[1], z: vector[2] });

const slerp = (a, b, t) => {
  const cosine = clamp(dot(a, b), -1, 1);
  const theta = Math.acos(cosine);
  if (Math.PI - theta < 1e-7) return null;
  if (theta < 1e-8) return normalize(a.map((value, index) => value + (b[index] - value) * t));
  const sine = Math.sin(theta);
  const left = Math.sin((1 - t) * theta) / sine;
  const right = Math.sin(t * theta) / sine;
  return normalize(a.map((value, index) => left * value + right * b[index]));
};

const pointSegmentDistance = (point, start, end) => {
  const direction = subtract(end, start);
  const denominator = dot(direction, direction);
  const t = denominator > 0 ? clamp(dot(subtract(point, start), direction) / denominator, 0, 1) : 0;
  const closest = addScaled(start, direction, t);
  return length(subtract(point, closest));
};

const maxAbs = (...points) => Math.max(1, ...points.flatMap((point) => axes.map((axis) => Math.abs(point[axis]))));

/**
 * Conservative swept-capsule query for linear centre translation and shortest-
 * arc interpolation of the capsule up axis. Each time interval is enclosed by
 * a midpoint capsule enlarged for half translation and maximum endpoint
 * rotation. A negative sample in that cover is never called a collision until
 * it is also verified inside the actual moving capsule at an explicit time.
 */
export const createTrilinearSweptCapsuleQuery = (options) => {
  const queryStaticShape = options?.queryStaticShape;
  if (typeof queryStaticShape !== 'function') throw new Error('Swept capsule query requires a static-shape backend.');
  const maxDepth = options.maxDepth ?? 8;
  const maxQueries = options.maxQueries ?? 1024;
  if (!Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 16) throw new Error('Swept capsule maxDepth must be from 0 to 16.');
  if (!Number.isInteger(maxQueries) || maxQueries < 1 || maxQueries > 16384) throw new Error('Swept capsule maxQueries must be from 1 to 16384.');

  return (motion) => {
    const startCenter = motion.startCenter;
    const endCenter = motion.endCenter;
    const upStart = motion.upStart;
    const upEnd = motion.upEnd;
    const radius = motion.radius;
    const halfSegmentLength = motion.halfSegmentLength;
    const diagnostics = {
      coverQueries: 0,
      certifiedIntervals: 0,
      unresolvedIntervals: 0,
      coverOnlyNegativeWitnesses: 0,
      visitedCells: 0,
      visitedSubboxes: 0,
      maxVisitedSubboxes: 0,
      maxDepthReached: 0,
      maxTranslationPadding: 0,
      maxRotationPadding: 0,
    };

    const verifyWitness = (witness, aCenter, bCenter, aUp, bUp, timeOffset, timeScale) => {
      const point = witness.position;
      // A single time sample strictly inside the physical capsule is a proof.
      // Sampling only finds witnesses; failure remains unresolved or subdivides.
      for (let index = 0; index <= 32; index += 1) {
        const t = index / 32;
        const center = asPoint(asArray(aCenter).map((value, axis) => value + (bCenter[axes[axis]] - value) * t));
        const up = slerp(aUp, bUp, t);
        if (!up) continue;
        const upScaled = up.map((value) => value * halfSegmentLength);
        const start = addScaled(center, upScaled, -1);
        const end = addScaled(center, upScaled, 1);
        const margin = 64 * Number.EPSILON * maxAbs(center, start, end, witness.position, { x: radius, y: radius, z: radius });
        const distance = pointSegmentDistance(point, start, end);
        if (distance < Math.max(0, radius - margin)) {
          return { time: timeOffset + timeScale * t, distance };
        }
      }
      return null;
    };

    const visit = (aCenter, bCenter, aUp, bUp, depth, timeOffset, timeScale) => {
      if (diagnostics.coverQueries >= maxQueries) {
        diagnostics.unresolvedIntervals += 1;
        return { status: 'unresolved', reason: 'Swept capsule query exhausted its cover-query budget.' };
      }
      diagnostics.maxDepthReached = Math.max(diagnostics.maxDepthReached, depth);
      const a = asArray(aCenter), b = asArray(bCenter);
      const midpointCenter = asPoint(a.map((value, index) => (value + b[index]) * 0.5));
      const midpointUp = slerp(aUp, bUp, 0.5);
      if (!midpointUp) {
        diagnostics.unresolvedIntervals += 1;
        return { status: 'unresolved', reason: 'Capsule up-axis interpolation is ambiguous near an antipodal turn.' };
      }
      const totalAngle = Math.acos(clamp(dot(aUp, bUp), -1, 1));
      const halfTranslation = length(subtract(bCenter, aCenter)) * 0.5;
      const rotationPadding = 2 * halfSegmentLength * Math.sin(totalAngle / 4);
      const numericPadding = 64 * Number.EPSILON * maxAbs(aCenter, bCenter, midpointCenter, { x: radius, y: radius, z: radius });
      const coverRadius = radius + halfTranslation + rotationPadding + numericPadding;
      diagnostics.maxTranslationPadding = Math.max(diagnostics.maxTranslationPadding, halfTranslation);
      diagnostics.maxRotationPadding = Math.max(diagnostics.maxRotationPadding, rotationPadding);
      const offset = midpointUp.map((value) => value * halfSegmentLength);
      const raw = queryStaticShape({
        type: 'capsule',
        radius: coverRadius,
        start: asPoint(asArray(midpointCenter).map((value, index) => value - offset[index])),
        end: asPoint(asArray(midpointCenter).map((value, index) => value + offset[index])),
      });
      diagnostics.coverQueries += 1;
      diagnostics.visitedCells += raw.diagnostics?.visitedCells ?? 0;
      diagnostics.visitedSubboxes += raw.diagnostics?.visitedSubboxes ?? 0;
      diagnostics.maxVisitedSubboxes = Math.max(diagnostics.maxVisitedSubboxes, raw.diagnostics?.visitedSubboxes ?? 0);

      if (raw.status === 'clear' && raw.certificate?.strictPositiveLowerBound === true) {
        diagnostics.certifiedIntervals += 1;
        return { status: 'clear' };
      }
      if (raw.status === 'penetrating') {
        const verified = verifyWitness(raw.witness, aCenter, bCenter, aUp, bUp, timeOffset, timeScale);
        if (verified) {
          return {
            status: 'blocked',
            witness: {
              position: raw.witness.position,
              fieldValue: raw.witness.fieldValue,
              time: verified.time,
              distanceToAxis: verified.distance,
              cellAddress: raw.witness.cellAddress,
            },
          };
        }
        diagnostics.coverOnlyNegativeWitnesses += 1;
      }

      if (depth >= maxDepth) {
        diagnostics.unresolvedIntervals += 1;
        return { status: 'unresolved', reason: raw.reason ?? 'The swept-shape cover could not be certified at the subdivision limit.' };
      }

      const midpointTime = timeOffset + timeScale * 0.5;
      const left = visit(aCenter, midpointCenter, aUp, midpointUp, depth + 1, timeOffset, timeScale * 0.5);
      if (left.status === 'blocked') return left;
      const right = visit(midpointCenter, bCenter, midpointUp, bUp, depth + 1, midpointTime, timeScale * 0.5);
      if (right.status === 'blocked') return right;
      if (left.status === 'unresolved' || right.status === 'unresolved') {
        return { status: 'unresolved', reason: left.reason ?? right.reason ?? 'At least one swept interval remains unresolved.' };
      }
      return { status: 'clear' };
    };

    const result = visit(startCenter, endCenter, upStart, upEnd, 0, 0, 1);
    if (result.status === 'clear') {
      return {
        status: 'clear',
        certificate: {
          method: 'adaptive-midpoint-capsule-cover-with-translation-and-shortest-arc-rotation-bounds',
          strictPositiveLowerBound: true,
          motionModel: 'linear-center-translation-and-shortest-arc-up-axis-interpolation',
          witnessPolicy: 'negative-cover-sample-is-blocked-only-if-verified-inside-actual-moving-capsule',
        },
        diagnostics,
      };
    }
    if (result.status === 'blocked') return { ...result, diagnostics };
    return { status: 'unresolved', reason: result.reason, diagnostics };
  };
};
