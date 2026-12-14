// @ts-check

const EPSILON = 1e-10;
const ANTIPODAL_AXIS_EPSILON = 1e-7;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v) => {
  const magnitude = length(v);
  if (!(magnitude > EPSILON) || !Number.isFinite(magnitude)) return null;
  return scale(v, 1 / magnitude);
};
const freezeVector = (v) => Object.freeze(v.map((value) => value === 0 ? 0 : value));
const freezeFrame = (frame) => Object.freeze({
  right: freezeVector(frame.right),
  up: freezeVector(frame.up),
  forward: freezeVector(frame.forward),
});
const unresolved = (reason, details = {}) => Object.freeze({
  status: 'unresolved',
  frame: null,
  reason,
  ...details,
});

const readVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite components.`);
  }
  return [...value];
};

const readMinimumGravity = (options) => {
  const minimum = options?.minimumGravityMagnitude ?? 1e-8;
  if (!(minimum >= 0) || !Number.isFinite(minimum)) {
    throw new Error('Minimum gravity magnitude must be finite and non-negative.');
  }
  return minimum;
};

const normalizeFrame = (upInput, forwardInput) => {
  const up = normalize(upInput);
  if (!up) return null;
  const forwardProjected = subtract(forwardInput, scale(up, dot(forwardInput, up)));
  const forward = normalize(forwardProjected);
  if (!forward) return null;
  const right = normalize(cross(up, forward));
  if (!right) return null;
  const orthogonalForward = normalize(cross(right, up));
  if (!orthogonalForward) return null;
  return { right, up, forward: orthogonalForward };
};

/**
 * Creates an orthonormal character frame from gravity and a heading hint.
 *
 * The frame's up axis is opposite gravity. The heading hint is projected onto
 * the gravity tangent plane; if it is parallel to gravity, the result is
 * unresolved rather than selecting an arbitrary global axis.
 *
 * @param {number[]} acceleration Local gravitational acceleration.
 * @param {number[]} forwardHint Desired initial heading in world coordinates.
 * @param {{minimumGravityMagnitude?:number}} [options]
 */
export const createGravityFrame = (acceleration, forwardHint, options = {}) => {
  const gravity = readVector(acceleration, 'Gravity acceleration');
  const heading = readVector(forwardHint, 'Forward hint');
  const minimumGravityMagnitude = readMinimumGravity(options);
  const magnitude = length(gravity);
  if (!Number.isFinite(magnitude) || magnitude <= minimumGravityMagnitude) {
    return unresolved('gravity-magnitude-too-small', { gravityMagnitude: magnitude });
  }
  const up = scale(gravity, -1 / magnitude);
  const frame = normalizeFrame(up, heading);
  if (!frame) {
    return unresolved('forward-hint-has-no-gravity-tangent-component', { gravityMagnitude: magnitude });
  }
  return Object.freeze({
    status: 'resolved',
    frame: freezeFrame(frame),
    gravityMagnitude: magnitude,
    rotationAngleRadians: 0,
    transport: 'gravity-reference-frame-initialization',
  });
};

/**
 * Parallel-transports an existing tangent frame to a new gravity direction
 * using the unique minimal rotation between old-up and new-up.
 *
 * This avoids a global-up pole and minimizes artificial character twist.
 * An antipodal gravity flip has infinitely many valid half-turn axes, so it
 * returns unresolved instead of inventing one.
 *
 * @param {{right:number[],up:number[],forward:number[]}} previousFrame
 * @param {number[]} nextAcceleration New local gravitational acceleration.
 * @param {{minimumGravityMagnitude?:number}} [options]
 */
export const transportGravityFrame = (previousFrame, nextAcceleration, options = {}) => {
  const right = readVector(previousFrame?.right, 'Previous frame right');
  const oldUp = readVector(previousFrame?.up, 'Previous frame up');
  const forward = readVector(previousFrame?.forward, 'Previous frame forward');
  const oldFrame = normalizeFrame(oldUp, forward);
  if (!oldFrame) throw new Error('Previous gravity frame must have a valid tangent heading.');

  const gravity = readVector(nextAcceleration, 'Gravity acceleration');
  const minimumGravityMagnitude = readMinimumGravity(options);
  const gravityMagnitude = length(gravity);
  if (!Number.isFinite(gravityMagnitude) || gravityMagnitude <= minimumGravityMagnitude) {
    return unresolved('gravity-magnitude-too-small', { gravityMagnitude });
  }

  // Reject malformed frames rather than hiding accumulated or caller errors.
  const rightMagnitude = length(right);
  const oldUpMagnitude = length(oldUp);
  const forwardMagnitude = length(forward);
  const handedness = dot(cross(oldUp, forward), right);
  if (Math.abs(rightMagnitude - 1) > 1e-6
    || Math.abs(oldUpMagnitude - 1) > 1e-6
    || Math.abs(forwardMagnitude - 1) > 1e-6
    || Math.abs(dot(oldUp, forward)) > 1e-6
    || handedness < 1 - 1e-6) {
    throw new Error('Previous gravity frame must be orthonormal and right-handed.');
  }

  const nextUp = scale(gravity, -1 / gravityMagnitude);
  const cosine = Math.max(-1, Math.min(1, dot(oldFrame.up, nextUp)));
  const rotationAxis = cross(oldFrame.up, nextUp);
  const sine = length(rotationAxis);
  if (sine <= ANTIPODAL_AXIS_EPSILON && cosine < 0) {
    return unresolved('antipodal-gravity-direction-has-no-unique-transport-axis', {
      gravityMagnitude,
      upDot: cosine,
    });
  }

  let transportedForward = [...oldFrame.forward];
  if (sine > EPSILON) {
    const axis = scale(rotationAxis, 1 / sine);
    const angleSine = sine;
    transportedForward = add(
      add(
        scale(oldFrame.forward, cosine),
        scale(cross(axis, oldFrame.forward), angleSine),
      ),
      scale(axis, dot(axis, oldFrame.forward) * (1 - cosine)),
    );
  }

  const nextFrame = normalizeFrame(nextUp, transportedForward);
  if (!nextFrame) {
    return unresolved('transported-heading-lost-tangent-component', {
      gravityMagnitude,
      upDot: cosine,
    });
  }

  return Object.freeze({
    status: 'resolved',
    frame: freezeFrame(nextFrame),
    gravityMagnitude,
    rotationAngleRadians: Math.atan2(sine, cosine),
    transport: 'minimal-rotation-parallel-transport',
  });
};
