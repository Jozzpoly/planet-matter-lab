// @ts-check

const EPSILON = 1e-10;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v, amount) => [v[0] * amount, v[1] * amount, v[2] * amount];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const length = (v) => Math.hypot(v[0], v[1], v[2]);

const readVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite components.`);
  }
  return value;
};

const normalize = (value) => {
  const magnitude = length(value);
  return magnitude > EPSILON && Number.isFinite(magnitude)
    ? scale(value, 1 / magnitude)
    : null;
};

const projectOnPlane = (vector, unitNormal) => (
  subtract(vector, scale(unitNormal, dot(vector, unitNormal)))
);

const clampAxis = (value, label) => {
  const axis = value ?? 0;
  if (!Number.isFinite(axis)) throw new Error(`${label} input must be finite.`);
  return Math.max(-1, Math.min(1, axis));
};

/**
 * @typedef {{
 *   position:number[], radius:number, halfSegmentLength:number,
 *   frame:{up:number[],forward:number[]},
 *   grounded?:boolean, supportNormal?:number[]|null,
 * }} GravityAlignedWalkerState
 * @typedef {{forward:number[],right:number[]}} ViewportCameraBasis
 * @typedef {{forward?:number,strafe?:number,jump?:boolean}} MovementControls
 *
 * Project an immutable GravityAlignedCapsuleMotor state into the exact pawn
 * shape consumed by PlanetVolumeViewport. The motor state remains untouched;
 * its already-frozen vectors are shared rather than copied each render frame.
 *
 * @param {GravityAlignedWalkerState|null} walker
 * @returns {{position:number[],radius:number,halfSegmentLength:number,up:number[],forward:number[]}|null}
 */
export const toGravityAlignedViewportPawn = (walker) => {
  if (walker === null) return null;
  if (!walker || !Array.isArray(walker.position) || walker.position.length !== 3
    || !walker.frame || !Array.isArray(walker.frame.up) || !Array.isArray(walker.frame.forward)
    || !(walker.radius > 0) || !Number.isFinite(walker.radius)
    || !(walker.halfSegmentLength >= 0) || !Number.isFinite(walker.halfSegmentLength)) {
    throw new Error('Gravity-aligned walker state does not satisfy the viewport pawn contract.');
  }
  readVector(walker.position, 'Walker position');
  readVector(walker.frame.up, 'Walker frame up');
  readVector(walker.frame.forward, 'Walker frame forward');
  return Object.freeze({
    position: walker.position,
    radius: walker.radius,
    halfSegmentLength: walker.halfSegmentLength,
    up: walker.frame.up,
    forward: walker.frame.forward,
  });
};

/**
 * Convert camera-relative WASD intent into the GravityAlignedCapsuleMotor's
 * local forward/strafe axes. Camera pitch is removed against gravity-up first;
 * grounded movement is then projected onto the validated support tangent.
 *
 * The camera's screen-right convention follows PlanetVolumeViewport's
 * lookAtView basis: cross(cameraForward, gravityUp). The motor uses the
 * opposite order for its movement-right axis: cross(supportNormal, moveForward).
 * We project the actual viewport camera.right into the support tangent and
 * orthogonalize it against the camera heading, preserving visible A/D semantics
 * on slopes rather than guessing a sign from world axes.
 *
 * @param {GravityAlignedWalkerState} walker GravityAlignedCapsuleMotor state.
 * @param {ViewportCameraBasis} camera Current PlanetVolumeViewport camera state.
 * @param {MovementControls} controls WASD axes.
 */
export const toGravityAlignedMotorInput = (walker, camera, controls = {}) => {
  const frame = walker?.frame;
  const up = normalize(readVector(frame?.up, 'Walker frame up'));
  const frameForward = normalize(readVector(frame?.forward, 'Walker frame forward'));
  if (!up || !frameForward) throw new Error('Walker gravity frame must contain non-zero directions.');

  const supportNormal = walker.grounded && walker.supportNormal
    ? normalize(readVector(walker.supportNormal, 'Walker support normal'))
    : up;
  if (!supportNormal) throw new Error('Walker support normal must be non-zero.');

  // Keep this construction identical to the motor's grounded movement frame.
  const motorForward = normalize(projectOnPlane(frameForward, supportNormal));
  const motorRight = motorForward ? normalize(cross(supportNormal, motorForward)) : null;
  if (!motorForward || !motorRight) {
    throw new Error('Walker state cannot define a stable movement tangent frame.');
  }

  // camera.forward includes pitch. Removing gravity-up first ensures that
  // looking up/down does not alter the horizontal locomotion heading.
  const projectedCameraHeading = normalize(projectOnPlane(
    readVector(camera?.forward, 'Camera forward'),
    up,
  ));
  const cameraForward = projectedCameraHeading ?? motorForward;
  const supportForward = normalize(projectOnPlane(cameraForward, supportNormal)) ?? motorForward;

  // Match the actual camera basis, then project its screen-right direction onto
  // the support plane. Gram-Schmidt keeps the two movement axes orthogonal.
  const viewportRight = projectedCameraHeading ? normalize(projectOnPlane(
    readVector(camera?.right, 'Camera right'),
    supportNormal,
  )) : null;
  const cameraRight = viewportRight
    ? normalize(projectOnPlane(viewportRight, supportForward))
    : null;
  const resolvedCameraRight = cameraRight ?? normalize(cross(supportForward, supportNormal));
  if (!resolvedCameraRight) throw new Error('Camera heading cannot define a stable screen-right direction.');

  const forwardAxis = clampAxis(controls.forward, 'Forward');
  const strafeAxis = clampAxis(controls.strafe, 'Strafe');
  let desired = add(scale(supportForward, forwardAxis), scale(resolvedCameraRight, strafeAxis));
  const desiredMagnitude = length(desired);
  if (desiredMagnitude > 1) desired = scale(desired, 1 / desiredMagnitude);

  return Object.freeze({
    forward: dot(desired, motorForward),
    strafe: dot(desired, motorRight),
    jump: Boolean(controls.jump),
  });
};
