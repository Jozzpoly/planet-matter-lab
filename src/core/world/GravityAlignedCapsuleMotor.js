// @ts-check
import { createGravityFrame, transportGravityFrame } from './GravityFrame.js';
import { classifyGravitySupport } from './GravitySupportEvidence.js';

const EPSILON = 1e-9;
const axes = ['x', 'y', 'z'];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const scale = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const point = (v) => ({ x: v[0], y: v[1], z: v[2] });
const freezeVector = (v) => Object.freeze(v.map((value) => value === 0 ? 0 : value));
const sameWorld = (a, b) => a?.id === b?.id && a?.revision === b?.revision;
const lerpVector = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);

const normalize = (v) => {
  const magnitude = length(v);
  if (!(magnitude > EPSILON) || !Number.isFinite(magnitude)) return null;
  return scale(v, 1 / magnitude);
};

const slerpUnit = (a, b, t) => {
  const cosine = clamp(dot(a, b), -1, 1);
  const angle = Math.acos(cosine);
  if (Math.PI - angle < 1e-7) return null;
  if (angle < 1e-8) return normalize(lerpVector(a, b, t));
  const sine = Math.sin(angle);
  const left = Math.sin((1 - t) * angle) / sine;
  const right = Math.sin(t * angle) / sine;
  return normalize(add(scale(a, left), scale(b, right)));
};

const readVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite components.`);
  }
  return [...value];
};

const readOptions = (options = {}) => {
  const config = {
    radius: options.radius ?? 0.22,
    halfSegmentLength: options.halfSegmentLength ?? 0.68,
    maxSpeed: options.maxSpeed ?? 3,
    acceleration: options.acceleration ?? 18,
    braking: options.braking ?? 20,
    jumpSpeed: options.jumpSpeed ?? 4.4,
    maximumFallSpeed: options.maximumFallSpeed ?? 7.5,
    supportProbeDistance: options.supportProbeDistance ?? 0.1,
    collisionSkinDistance: options.collisionSkinDistance ?? 0.06,
    minimumGravityMagnitude: options.minimumGravityMagnitude ?? 1e-8,
    maximumSlopeRadians: options.maximumSlopeRadians ?? 50 * Math.PI / 180,
    maximumNormalSpreadRadians: options.maximumNormalSpreadRadians ?? 15 * Math.PI / 180,
    maximumBoundaryFieldMagnitude: options.maximumBoundaryFieldMagnitude ?? 1e-4,
    collisionSearchIterations: options.collisionSearchIterations ?? 10,
  };
  for (const key of ['radius', 'maxSpeed', 'acceleration', 'braking', 'jumpSpeed', 'maximumFallSpeed',
    'supportProbeDistance', 'collisionSkinDistance']) {
    if (!(config[key] > 0) || !Number.isFinite(config[key])) {
      throw new Error(`Gravity-aligned capsule ${key} must be finite and positive.`);
    }
  }
  if (!(config.halfSegmentLength >= 0) || !Number.isFinite(config.halfSegmentLength)) {
    throw new Error('Gravity-aligned capsule half-segment length must be finite and non-negative.');
  }
  if (!(config.minimumGravityMagnitude >= 0) || !Number.isFinite(config.minimumGravityMagnitude)) {
    throw new Error('Minimum gravity magnitude must be finite and non-negative.');
  }
  if (!(config.maximumSlopeRadians >= 0 && config.maximumSlopeRadians < Math.PI / 2)
    || !Number.isFinite(config.maximumSlopeRadians)) {
    throw new Error('Maximum walkable slope must be finite and in [0, PI/2).');
  }
  if (!(config.maximumNormalSpreadRadians >= 0 && config.maximumNormalSpreadRadians <= Math.PI)
    || !Number.isFinite(config.maximumNormalSpreadRadians)) {
    throw new Error('Maximum normal spread must be finite and in [0, PI].');
  }
  if (!(config.maximumBoundaryFieldMagnitude >= 0) || !Number.isFinite(config.maximumBoundaryFieldMagnitude)) {
    throw new Error('Maximum boundary field magnitude must be finite and non-negative.');
  }
  if (!Number.isInteger(config.collisionSearchIterations) || config.collisionSearchIterations < 1
    || config.collisionSearchIterations > 20) {
    throw new Error('Collision search iterations must be an integer from 1 to 20.');
  }
  return Object.freeze(config);
};

const assertQuery = (query) => {
  if (!query?.world || typeof query.world.id !== 'string'
    || !(typeof query.world.revision === 'string'
      || (Number.isInteger(query.world.revision) && query.world.revision >= 0))
    || typeof query.sampleGravity !== 'function'
    || typeof query.queryStaticShape !== 'function'
    || typeof query.querySweptCapsule !== 'function'
    || typeof query.samplePoint !== 'function'
    || typeof query.sampleBoundaryNormalEvidence !== 'function') {
    throw new Error('Gravity-aligned capsule requires revision-bound gravity, static, swept and boundary-evidence queries.');
  }
};

const readGravity = (query, position) => {
  const result = query.sampleGravity(point(position));
  if (!sameWorld(result?.world, query.world)) {
    return { status: 'unresolved', reason: 'gravity-query-world-revision-mismatch' };
  }
  if (result?.status !== 'resolved' || !Array.isArray(result.acceleration)
    || result.acceleration.length !== 3 || !result.acceleration.every(Number.isFinite)) {
    return { status: 'unresolved', reason: result?.reason ?? `gravity-${result?.status ?? 'missing'}` };
  }
  return { status: 'resolved', acceleration: [...result.acceleration], quality: result.quality };
};

const freezeWalker = (walker) => Object.freeze({
  ...walker,
  position: freezeVector(walker.position),
  velocity: freezeVector(walker.velocity),
  frame: Object.freeze({
    right: freezeVector(walker.frame.right),
    up: freezeVector(walker.frame.up),
    forward: freezeVector(walker.frame.forward),
  }),
  supportNormal: walker.supportNormal ? freezeVector(walker.supportNormal) : null,
  world: Object.freeze({ id: walker.world.id, revision: walker.world.revision }),
});

const moveTowards = (current, target, maximumDelta) => {
  const delta = subtract(target, current);
  const magnitude = length(delta);
  return magnitude <= maximumDelta || magnitude === 0
    ? [...target]
    : add(current, scale(delta, maximumDelta / magnitude));
};

const capsuleShape = (position, up, radius, halfSegmentLength) => ({
  type: 'capsule',
  radius,
  start: point(subtract(position, scale(up, halfSegmentLength))),
  end: point(add(position, scale(up, halfSegmentLength))),
});

const sweptCapsule = (query, walker, startCenter, endCenter, upStart, upEnd) => {
  const result = query.querySweptCapsule({
    startCenter: point(startCenter),
    endCenter: point(endCenter),
    upStart,
    upEnd,
    radius: walker.radius,
    halfSegmentLength: walker.halfSegmentLength,
  });
  if (!sameWorld(result?.world, query.world)) {
    return { status: 'unresolved', reason: 'swept-query-world-revision-mismatch' };
  }
  if (result?.status === 'clear' && result.certificate?.strictPositiveLowerBound !== true) {
    return { status: 'unresolved', reason: 'swept-clear-result-lacks-strict-positive-certificate' };
  }
  if (!['clear', 'blocked', 'unresolved'].includes(result?.status)) {
    return { status: 'unresolved', reason: 'swept-query-returned-invalid-status' };
  }
  return result;
};

const readFieldValue = (query, position) => {
  const result = query.samplePoint(point(position));
  if (!sameWorld(result?.world, query.world) || result?.status !== 'resolved'
    || !Number.isFinite(result.field?.value)) {
    return { status: 'unresolved', reason: result?.reason ?? 'contact-field-sample-unavailable' };
  }
  return { status: 'resolved', value: result.field.value };
};

/**
 * A short gravity ray from the capsule's foot pole brackets air against solid.
 * The body pose itself remains clear; this probe asks only whether solid lies
 * immediately below it. The field boundary's incident normals then decide if
 * the contacted feature is actually a walkable support surface.
 */
const evaluateGravityRaySupport = (query, walker, position, frame, config) => {
  const foot = subtract(position, scale(frame.up, walker.halfSegmentLength + walker.radius));
  const probeDistance = config.supportProbeDistance;
  const sampleCount = 4;
  let previousPoint = foot;
  let previousSample = readFieldValue(query, previousPoint);
  if (previousSample.status !== 'resolved') return previousSample;
  if (!(previousSample.value > 0)) {
    return { status: 'unresolved', reason: 'capsule-foot-is-not-in-certified-air' };
  }

  let bracket = null;
  for (let index = 1; index <= sampleCount; index += 1) {
    const distance = probeDistance * index / sampleCount;
    const candidatePoint = subtract(foot, scale(frame.up, distance));
    const candidateSample = readFieldValue(query, candidatePoint);
    if (candidateSample.status !== 'resolved') return candidateSample;
    if (previousSample.value > 0 && candidateSample.value <= 0) {
      bracket = {
        airPoint: previousPoint,
        solidPoint: candidatePoint,
      };
      break;
    }
    previousPoint = candidatePoint;
    previousSample = candidateSample;
  }
  if (!bracket) return { status: 'not-supporting', reason: 'no-solid-boundary-within-gravity-probe-distance' };

  let airPoint = bracket.airPoint;
  let solidPoint = bracket.solidPoint;
  for (let iteration = 0; iteration < 24; iteration += 1) {
    const midpoint = scale(add(airPoint, solidPoint), 0.5);
    const sample = readFieldValue(query, midpoint);
    if (sample.status !== 'resolved') return sample;
    if (sample.value > 0) airPoint = midpoint;
    else solidPoint = midpoint;
  }
  const boundaryPoint = scale(add(airPoint, solidPoint), 0.5);
  const evidence = query.sampleBoundaryNormalEvidence(point(boundaryPoint));
  if (!sameWorld(evidence?.world, query.world)) {
    return { status: 'unresolved', reason: 'support-normal-evidence-world-revision-mismatch' };
  }
  const support = classifyGravitySupport(evidence, frame, query.world, {
    maximumSlopeRadians: config.maximumSlopeRadians,
    maximumNormalSpreadRadians: config.maximumNormalSpreadRadians,
    maximumBoundaryFieldMagnitude: config.maximumBoundaryFieldMagnitude,
  });
  return { ...support, boundaryPoint };
};

/**
 * Resolve a blocked capsule sweep into conservative support evidence.
 * The penetration witness must lie under the capsule, and a zero-field point
 * is refined between that solid witness and the air-side capsule axis. Every
 * incident-cell normal is then checked by classifyGravitySupport().
 */
const evaluateSupportWitness = (query, walker, result, startCenter, endCenter, upStart, upEnd, config) => {
  const witness = result?.witness;
  if (!witness?.position || !Number.isFinite(witness.time) || witness.time < 0 || witness.time > 1
    || !(Number.isFinite(witness.fieldValue) && witness.fieldValue < 0)) {
    return { status: 'unresolved', reason: 'blocked-sweep-has-no-valid-negative-witness' };
  }
  const up = slerpUnit(upStart, upEnd, witness.time);
  if (!up) return { status: 'unresolved', reason: 'contact-up-interpolation-is-antipodal' };
  const center = lerpVector(startCenter, endCenter, witness.time);
  const witnessPosition = [witness.position.x, witness.position.y, witness.position.z];
  const relative = subtract(witnessPosition, center);
  const footThreshold = -walker.halfSegmentLength - walker.radius * 0.25;
  if (dot(relative, up) > footThreshold) {
    return { status: 'not-supporting', reason: 'penetration-witness-is-not-under-the-capsule' };
  }

  const axisParameter = clamp(dot(relative, up), -walker.halfSegmentLength, walker.halfSegmentLength);
  const axisPoint = add(center, scale(up, axisParameter));
  const solidSample = readFieldValue(query, witnessPosition);
  const airSample = readFieldValue(query, axisPoint);
  if (solidSample.status !== 'resolved' || airSample.status !== 'resolved') {
    return { status: 'unresolved', reason: solidSample.reason ?? airSample.reason };
  }
  if (!(solidSample.value < 0) || !(airSample.value > 0)) {
    return { status: 'unresolved', reason: 'capsule-axis-does-not-bracket-the-contact-boundary' };
  }

  let solidPoint = witnessPosition;
  let airPoint = axisPoint;
  for (let iteration = 0; iteration < 32; iteration += 1) {
    const midpoint = scale(add(solidPoint, airPoint), 0.5);
    const sample = readFieldValue(query, midpoint);
    if (sample.status !== 'resolved') return { status: 'unresolved', reason: sample.reason };
    if (sample.value < 0) solidPoint = midpoint;
    else airPoint = midpoint;
  }
  const boundaryPoint = scale(add(solidPoint, airPoint), 0.5);
  const evidence = query.sampleBoundaryNormalEvidence(point(boundaryPoint));
  if (!sameWorld(evidence?.world, query.world)) {
    return { status: 'unresolved', reason: 'boundary-normal-evidence-world-revision-mismatch' };
  }
  const support = classifyGravitySupport(evidence, { up }, query.world, {
    maximumSlopeRadians: config.maximumSlopeRadians,
    maximumNormalSpreadRadians: config.maximumNormalSpreadRadians,
    maximumBoundaryFieldMagnitude: config.maximumBoundaryFieldMagnitude,
  });
  return { ...support, up, boundaryPoint, contactTime: witness.time };
};

const findLastClearPrefix = (query, walker, startCenter, endCenter, upStart, upEnd, startFrame, config) => {
  let clearFraction = 0;
  let blockedFraction = 1;
  let encounteredUnresolvedBound = false;
  for (let iteration = 0; iteration < config.collisionSearchIterations; iteration += 1) {
    const fraction = (clearFraction + blockedFraction) * 0.5;
    const candidateCenter = lerpVector(startCenter, endCenter, fraction);
    const candidateUp = slerpUnit(upStart, upEnd, fraction);
    if (!candidateUp) return { status: 'unresolved', reason: 'collision-prefix-up-interpolation-is-antipodal' };
    const candidate = sweptCapsule(query, walker, startCenter, candidateCenter, upStart, candidateUp);
    if (candidate.status === 'clear') {
      clearFraction = fraction;
    } else if (candidate.status === 'blocked') {
      blockedFraction = fraction;
    } else {
      // The lower endpoint remains a certified-clear prefix. An unresolved
      // midpoint is therefore a conservative upper bound: narrow toward the
      // last known clear pose instead of discarding all safe progress.
      blockedFraction = fraction;
      encounteredUnresolvedBound = true;
    }
  }

  const requestedDistance = length(subtract(endCenter, startCenter));
  const skinFraction = requestedDistance > EPSILON
    ? config.collisionSkinDistance / requestedDistance
    : 0;
  const safeFraction = Math.max(0, clearFraction - skinFraction);
  const position = lerpVector(startCenter, endCenter, safeFraction);
  const interpolatedUp = slerpUnit(upStart, upEnd, safeFraction);
  if (!interpolatedUp) return { status: 'unresolved', reason: 'safe-prefix-up-interpolation-is-antipodal' };
  const gravity = readGravity(query, position);
  if (gravity.status !== 'resolved') return gravity;
  const frameResult = transportGravityFrame(startFrame, gravity.acceleration, {
    minimumGravityMagnitude: config.minimumGravityMagnitude,
  });
  if (frameResult.status !== 'resolved') return { status: 'unresolved', reason: frameResult.reason };
  const rotation = sweptCapsule(query, walker, position, position, interpolatedUp, frameResult.frame.up);
  if (rotation.status !== 'clear') {
    return { status: 'unresolved', reason: rotation.reason ?? 'safe-pose-gravity-alignment-could-not-be-certified' };
  }
  return {
    status: 'clear-prefix',
    position,
    frame: frameResult.frame,
    fraction: safeFraction,
    certifiedClearFraction: clearFraction,
    retainedCollisionSkin: Math.min(config.collisionSkinDistance, requestedDistance * clearFraction),
    encounteredUnresolvedBound,
  };
};

/**
 * Spawn a finite capsule with up opposite local gravity. The initial static
 * capsule must be certified clear in the same revision-bound world.
 */
export const createGravityAlignedCapsuleWalker = (query, options = {}) => {
  assertQuery(query);
  const config = readOptions(options);
  const position = readVector(options.position, 'Capsule spawn position');
  const forwardHint = readVector(options.forwardHint, 'Capsule forward hint');
  const gravity = readGravity(query, position);
  if (gravity.status !== 'resolved') throw new Error(`Cannot spawn gravity-aligned capsule: ${gravity.reason}`);
  const frameResult = createGravityFrame(gravity.acceleration, forwardHint, {
    minimumGravityMagnitude: config.minimumGravityMagnitude,
  });
  if (frameResult.status !== 'resolved') throw new Error(`Cannot create gravity frame: ${frameResult.reason}`);

  const clearance = query.queryStaticShape(capsuleShape(
    position, frameResult.frame.up, config.radius, config.halfSegmentLength,
  ));
  if (!sameWorld(clearance?.world, query.world)) throw new Error('Spawn clearance belongs to a different world revision.');
  if (clearance?.status !== 'clear' || clearance.certificate?.strictPositiveLowerBound !== true) {
    throw new Error(`Initial capsule pose is not certified clear: ${clearance?.status ?? 'missing'}.`);
  }

  return freezeWalker({
    world: query.world,
    position,
    velocity: [0, 0, 0],
    frame: frameResult.frame,
    supportNormal: null,
    radius: config.radius,
    halfSegmentLength: config.halfSegmentLength,
    grounded: false,
    collisionStatus: 'spawned',
    lastQueryStatus: 'not-queried',
    gravityQuality: gravity.quality ?? 'unspecified',
    collisionAuthority: 'revision-bound-swept-capsule-and-stored-field-support-evidence',
  });
};

/**
 * One deterministic kinematic step. It uses gravity to transport character-up,
 * swept-capsule queries to certify simultaneous translation/rotation, and
 * one-sided field normals to classify foot support. It is not a rigid-body or
 * friction solver; unresolved contact evidence never becomes grounded.
 */
export const stepGravityAlignedCapsuleWalker = (walker, query, input = {}, deltaSeconds = 1 / 60, options = {}) => {
  assertQuery(query);
  const config = readOptions({
    radius: walker.radius,
    halfSegmentLength: walker.halfSegmentLength,
    ...options,
  });
  if (!(deltaSeconds > 0) || deltaSeconds > 0.05 || !Number.isFinite(deltaSeconds)) {
    throw new Error('Gravity-aligned capsule requires a fixed step in (0, 0.05] seconds.');
  }
  if (!sameWorld(walker.world, query.world)) {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, collisionStatus: 'unresolved-world-revision' });
  }
  const rawForwardInput = input.forward ?? 0;
  const rawStrafeInput = input.strafe ?? 0;
  if (!Number.isFinite(rawForwardInput) || !Number.isFinite(rawStrafeInput)) {
    throw new Error('Capsule movement input must be finite.');
  }
  const forwardInput = clamp(rawForwardInput, -1, 1);
  const strafeInput = clamp(rawStrafeInput, -1, 1);

  const gravity = readGravity(query, walker.position);
  if (gravity.status !== 'resolved') {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, supportNormal: null, collisionStatus: 'unresolved-gravity' });
  }
  const frameStartResult = transportGravityFrame(walker.frame, gravity.acceleration, {
    minimumGravityMagnitude: config.minimumGravityMagnitude,
  });
  if (frameStartResult.status !== 'resolved') {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, supportNormal: null, collisionStatus: 'unresolved-gravity-frame' });
  }
  const frameStart = frameStartResult.frame;
  const up = frameStart.up;
  const forward = frameStart.forward;
  const storedSupportNormal = walker.supportNormal
    ? normalize(readVector(walker.supportNormal, 'Stored support normal'))
    : null;
  if (walker.supportNormal && !storedSupportNormal) {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, supportNormal: null, collisionStatus: 'unresolved-support-normal' });
  }
  // Body orientation follows gravity, but grounded locomotion follows the
  // supporting surface tangent. This adds the vertical component needed to
  // walk up/down a slope without tilting the character away from gravity-up.
  const movementPlaneNormal = walker.grounded && storedSupportNormal ? storedSupportNormal : up;
  const moveForward = normalize(subtract(forward, scale(movementPlaneNormal, dot(forward, movementPlaneNormal))));
  const moveRight = moveForward ? normalize(cross(movementPlaneNormal, moveForward)) : null;
  if (!moveForward || !moveRight) {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, supportNormal: null, collisionStatus: 'unresolved-ground-movement-frame' });
  }
  let moveDirection = add(scale(moveForward, forwardInput), scale(moveRight, strafeInput));
  if (length(moveDirection) > 1) moveDirection = normalize(moveDirection);

  const priorVerticalSpeed = dot(walker.velocity, up);
  const currentPlanarVelocity = subtract(
    walker.velocity,
    scale(movementPlaneNormal, dot(walker.velocity, movementPlaneNormal)),
  );
  const hasInput = length(moveDirection) > EPSILON;
  const targetPlanarVelocity = scale(moveDirection, config.maxSpeed);
  const horizontalVelocity = moveTowards(
    currentPlanarVelocity,
    targetPlanarVelocity,
    (hasInput ? config.acceleration : config.braking) * deltaSeconds,
  );
  const jumpRequested = Boolean(input.jump) && walker.grounded;
  let verticalSpeed = walker.grounded
    ? 0
    : clamp(priorVerticalSpeed + dot(gravity.acceleration, up) * deltaSeconds,
      -config.maximumFallSpeed, config.jumpSpeed);
  if (jumpRequested) verticalSpeed = config.jumpSpeed;

  const velocity = walker.grounded && !jumpRequested
    ? horizontalVelocity
    : add(horizontalVelocity, scale(up, verticalSpeed));
  const candidatePosition = add(walker.position, scale(velocity, deltaSeconds));
  const gravityEnd = readGravity(query, candidatePosition);
  if (gravityEnd.status !== 'resolved') {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, collisionStatus: 'unresolved-end-gravity' });
  }
  const frameEndResult = transportGravityFrame(frameStart, gravityEnd.acceleration, {
    minimumGravityMagnitude: config.minimumGravityMagnitude,
  });
  if (frameEndResult.status !== 'resolved') {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, collisionStatus: 'unresolved-end-frame' });
  }
  const frameEnd = frameEndResult.frame;
  const motion = sweptCapsule(query, walker, walker.position, candidatePosition, up, frameEnd.up);
  if (motion.status === 'unresolved') {
    return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, collisionStatus: 'unresolved-motion' });
  }

  let position = [...walker.position];
  let frame = frameStart;
  let grounded = false;
  let nextVelocity = [...velocity];
  let supportNormal = null;
  let collisionStatus = 'moving';
  let lastQueryStatus = motion.status;

  if (motion.status === 'clear') {
    position = candidatePosition;
    frame = frameEnd;
    if (jumpRequested) {
      grounded = false;
      supportNormal = null;
      collisionStatus = 'jumping';
    }
  } else {
    const contact = evaluateSupportWitness(
      query, walker, motion, walker.position, candidatePosition, up, frameEnd.up, config,
    );
    const safe = findLastClearPrefix(
      query, walker, walker.position, candidatePosition, up, frameEnd.up, frameStart, config,
    );
    if (safe.status !== 'clear-prefix') {
      return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, collisionStatus: 'unresolved-safe-prefix' });
    }
    position = safe.position;
    frame = safe.frame;
    nextVelocity = [...horizontalVelocity];
    if (contact.status === 'supported') {
      grounded = true;
      supportNormal = contact.supportNormal;
      if (supportNormal) nextVelocity = subtract(nextVelocity, scale(supportNormal, dot(nextVelocity, supportNormal)));
      collisionStatus = 'grounded';
    } else if (contact.status === 'unresolved') {
      grounded = false;
      supportNormal = null;
      collisionStatus = 'unresolved-contact-evidence';
      nextVelocity = [0, 0, 0];
    } else {
      grounded = false;
      supportNormal = null;
      collisionStatus = 'blocked-not-supporting';
      nextVelocity = [0, 0, 0];
    }
    lastQueryStatus = 'blocked';
  }

  if (!jumpRequested && motion.status === 'clear') {
    const support = evaluateGravityRaySupport(query, walker, position, frame, config);
    lastQueryStatus = support.status;
    if (support.status === 'unresolved') {
      return freezeWalker({ ...walker, velocity: [0, 0, 0], grounded: false, supportNormal: null, collisionStatus: 'unresolved-support-evidence' });
    }
    if (support.status === 'supported') {
      // The swept capsule keeps the body clear; the foot ray confirms nearby
      // solid and returns a coherent support normal for slope-tangent motion.
      supportNormal = support.supportNormal;
      nextVelocity = subtract(nextVelocity, scale(supportNormal, dot(nextVelocity, supportNormal)));
      grounded = true;
      collisionStatus = 'grounded';
    } else {
      grounded = false;
      supportNormal = null;
      collisionStatus = 'not-supporting-surface';
    }
  }

  return freezeWalker({
    ...walker,
    position,
    velocity: nextVelocity,
    frame,
    supportNormal,
    grounded,
    collisionStatus,
    lastQueryStatus,
    gravityQuality: gravityEnd.quality ?? gravity.quality ?? walker.gravityQuality,
  });
};
