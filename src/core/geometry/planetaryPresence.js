// @ts-check

const EPSILON = 1e-10;
const axes = ['x', 'y', 'z'];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v, message = 'Cannot normalize a zero-length vector.') => {
  const magnitude = length(v);
  if (!Number.isFinite(magnitude) || magnitude <= EPSILON) throw new Error(message);
  return scale(v, 1 / magnitude);
};
const mix = (a, b, t) => a + (b - a) * t;

const validateGrid = (grid) => {
  const n = grid?.cellResolution;
  if (!Number.isInteger(n) || n < 1 || grid.vertexResolution !== n + 1
    || !(grid.cellSize > 0) || !Number.isFinite(grid.cellSize)
    || !(grid.halfExtent >= 0) || !Number.isFinite(grid.halfExtent)
    || !Array.isArray(grid.offsetFractions) || grid.offsetFractions.length !== 3
    || !grid.offsetFractions.every(Number.isFinite)
    || !(grid.values instanceof Float64Array) || grid.values.length !== (n + 1) ** 3) {
    throw new Error('A populated Float64 ScalarVertexGrid is required.');
  }
};

/**
 * Samples the exact trilinear interpolant of the stored Float64 vertex values
 * and returns its analytic cell-local gradient. The gradient is piecewise
 * bilinear and may be discontinuous across cell boundaries.
 *
 * @param {object} grid Populated ScalarVertexGrid.
 * @param {{x:number,y:number,z:number}} point Global Cartesian point.
 */
export const sampleTrilinearScalarField = (grid, point) => {
  validateGrid(grid);
  if (!point || !axes.every((axis) => Number.isFinite(point[axis]))) {
    throw new Error('Field sample position must contain three finite coordinates.');
  }

  const n = grid.cellResolution;
  const coordinates = axes.map((axis, index) =>
    (point[axis] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[index]);
  if (coordinates.some((value) => value < -EPSILON || value > n + EPSILON)) {
    throw new Error('Field sample lies outside the stored grid.');
  }
  const q = coordinates.map((value) => clamp(value, 0, n));
  const cell = q.map((value) => Math.min(n - 1, Math.floor(value)));
  const f = q.map((value, index) => clamp(value - cell[index], 0, 1));
  const width = grid.vertexResolution;
  const read = (dx, dy, dz) => {
    const x = cell[0] + dx, y = cell[1] + dy, z = cell[2] + dz;
    return grid.values[x + width * (y + width * z)];
  };
  const c000 = read(0, 0, 0), c100 = read(1, 0, 0);
  const c010 = read(0, 1, 0), c110 = read(1, 1, 0);
  const c001 = read(0, 0, 1), c101 = read(1, 0, 1);
  const c011 = read(0, 1, 1), c111 = read(1, 1, 1);
  const [u, v, w] = f;

  const x00 = mix(c000, c100, u), x10 = mix(c010, c110, u);
  const x01 = mix(c001, c101, u), x11 = mix(c011, c111, u);
  const value = mix(mix(x00, x10, v), mix(x01, x11, v), w);

  const dx0 = mix(c100 - c000, c110 - c010, v);
  const dx1 = mix(c101 - c001, c111 - c011, v);
  const dy0 = mix(c010 - c000, c110 - c100, u);
  const dy1 = mix(c011 - c001, c111 - c101, u);
  const dz0 = mix(mix(c001 - c000, c101 - c100, u), mix(c011 - c010, c111 - c110, u), v);
  const gradient = [
    mix(dx0, dx1, w) / grid.cellSize,
    mix(dy0, dy1, w) / grid.cellSize,
    dz0 / grid.cellSize,
  ];
  if (!Number.isFinite(value) || !gradient.every(Number.isFinite)) {
    throw new Error('Stored trilinear field produced a non-finite sample.');
  }
  return Object.freeze({
    value,
    gradient: Object.freeze(gradient),
    cellAddress: Object.freeze(cell),
    cellFraction: Object.freeze(f),
  });
};

/**
 * Gravity of a uniform-density reference sphere. Inside the sphere the field
 * is linear in position (and therefore finite at the centre); outside it is
 * inverse-square. This v0 reference deliberately ignores the tunnel's missing
 * mass. It is a gravity model, not an assertion that the terrain field is a
 * physical mass-density solution.
 *
 * @param {{x:number,y:number,z:number}} point Global position.
 * @param {{radius:number,surfaceGravity?:number,center?:number[]}} options Sphere parameters.
 */
export const sampleUniformSphereGravity = (point, options) => {
  const radius = options?.radius;
  const surfaceGravity = options?.surfaceGravity ?? 9.81;
  const center = options?.center ?? [0, 0, 0];
  if (!(radius > 0) || !Number.isFinite(radius)
    || !(surfaceGravity >= 0) || !Number.isFinite(surfaceGravity)
    || !Array.isArray(center) || center.length !== 3 || !center.every(Number.isFinite)
    || !point || !axes.every((axis) => Number.isFinite(point[axis]))) {
    throw new Error('Invalid uniform-sphere gravity input.');
  }
  const displacement = [point.x - center[0], point.y - center[1], point.z - center[2]];
  const r = length(displacement);
  if (r <= EPSILON || surfaceGravity === 0) return Object.freeze([0, 0, 0]);
  const factor = r <= radius
    ? -surfaceGravity / radius
    : -surfaceGravity * radius * radius / (r * r * r);
  return Object.freeze(scale(displacement, factor));
};

const transportTangent = (forward, oldUp, newUp) => {
  const axis = cross(oldUp, newUp);
  const sinAngle = length(axis);
  const cosAngle = clamp(dot(oldUp, newUp), -1, 1);
  let transported = forward;
  if (sinAngle > 1e-9) {
    const unitAxis = scale(axis, 1 / sinAngle);
    // Minimal rotation taking oldUp to newUp (Rodrigues' formula).
    transported = add(
      add(scale(forward, cosAngle), scale(cross(unitAxis, forward), sinAngle)),
      scale(unitAxis, dot(unitAxis, forward) * (1 - cosAngle)),
    );
  } else if (cosAngle < 0) {
    // The antipodal case has no unique minimal rotation. Preserve heading;
    // the following tangent projection and fallback make the ambiguity explicit.
    transported = forward;
  }
  let tangent = sub(transported, scale(newUp, dot(transported, newUp)));
  if (length(tangent) <= 1e-8) {
    const reference = Math.abs(newUp[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
    tangent = cross(reference, newUp);
  }
  return normalize(tangent);
};

/**
 * Creates a small spherical pawn state. The pawn is a technical presence proxy,
 * not a final character controller or a complete rigid-body simulation.
 */
export const createPlanetaryPawn = (options) => {
  const position = options?.position;
  const forward = options?.forward ?? [1, 0, 0];
  const up = options?.up ?? [0, 1, 0];
  const radius = options?.radius ?? 0.22;
  if (!Array.isArray(position) || position.length !== 3 || !position.every(Number.isFinite)
    || !Array.isArray(forward) || forward.length !== 3 || !forward.every(Number.isFinite)
    || !Array.isArray(up) || up.length !== 3 || !up.every(Number.isFinite)
    || !(radius > 0) || !Number.isFinite(radius)) {
    throw new Error('Invalid planetary pawn spawn state.');
  }
  const normalUp = normalize(up);
  const tangentForward = normalize(sub(forward, scale(normalUp, dot(forward, normalUp))), 'Pawn forward must have a tangent component.');
  return Object.freeze({
    position: Object.freeze([...position]),
    velocity: Object.freeze([0, 0, 0]),
    forward: Object.freeze(tangentForward),
    up: Object.freeze(normalUp),
    radius,
    grounded: false,
    collisionStatus: 'not-sampled',
  });
};

/**
 * Advances one deterministic fixed step. Collision uses the stored trilinear
 * field and the local first-order distance estimate F/|grad(F)|. This is a
 * bounded approximate research controller, not an exact offset-surface or rigid-body
 * solver. Unsupported zero-gradient contact strata return unresolved.
 *
 * @param {ReturnType<typeof createPlanetaryPawn>} pawn Current pawn state.
 * @param {object} grid Populated Float64 ScalarVertexGrid.
 * @param {(point:{x:number,y:number,z:number})=>number[]} gravity Gravity query.
 * @param {{forward?:number,strafe?:number}} input Normalized movement input.
 * @param {number} deltaSeconds Fixed step duration.
 */
export const stepPlanetaryPawn = (pawn, grid, gravity, input = {}, deltaSeconds = 1 / 120) => {
  validateGrid(grid);
  if (!(deltaSeconds > 0) || deltaSeconds > 0.05 || !Number.isFinite(deltaSeconds)) {
    throw new Error('Planetary pawn requires a finite fixed step in (0, 0.05] seconds.');
  }
  if (typeof gravity !== 'function') throw new Error('A gravity field query is required.');
  const forwardInput = input.forward ?? 0, strafeInput = input.strafe ?? 0;
  if (![forwardInput, strafeInput].every(Number.isFinite)) throw new Error('Pawn input must be finite.');

  const initialPoint = { x: pawn.position[0], y: pawn.position[1], z: pawn.position[2] };
  const initialField = sampleTrilinearScalarField(grid, initialPoint);
  const initialGradientLength = length(initialField.gradient);
  let contactNormal = initialGradientLength > 1e-8 ? normalize(initialField.gradient) : null;
  let localUp = contactNormal ?? [...pawn.up];
  const tangentForward = transportTangent(pawn.forward, pawn.up, localUp);
  const tangentRight = normalize(cross(tangentForward, localUp));
  let moveDirection = add(scale(tangentForward, clamp(forwardInput, -1, 1)), scale(tangentRight, clamp(strafeInput, -1, 1)));
  if (length(moveDirection) > 1) moveDirection = normalize(moveDirection);

  const gravityVector = gravity(initialPoint);
  if (!Array.isArray(gravityVector) || gravityVector.length !== 3 || !gravityVector.every(Number.isFinite)) {
    throw new Error('Gravity query must return three finite components.');
  }
  const acceleration = add(scale(moveDirection, 8), gravityVector);
  let velocity = add(pawn.velocity, scale(acceleration, deltaSeconds));
  const speed = length(velocity);
  const maxSpeed = 4;
  if (speed > maxSpeed) velocity = scale(velocity, maxSpeed / speed);
  let position = add(pawn.position, scale(velocity, deltaSeconds));

  let grounded = false;
  let collisionStatus = 'free-flight';
  let finalNormal = null;
  for (let iteration = 0; iteration < 4; iteration += 1) {
    const sample = sampleTrilinearScalarField(grid, { x: position[0], y: position[1], z: position[2] });
    const gradientLength = length(sample.gradient);
    if (gradientLength <= 1e-8) {
      if (sample.value < pawn.radius) {
        return Object.freeze({ ...pawn, collisionStatus: 'unresolved-zero-gradient-contact' });
      }
      collisionStatus = 'free-flight-zero-gradient';
      break;
    }
    const normal = normalize(sample.gradient);
    const distanceEstimate = sample.value / gradientLength;
    const penetration = pawn.radius - distanceEstimate;
    finalNormal = normal;
    if (penetration > 1e-5) {
      position = add(position, scale(normal, penetration + 1e-5));
      collisionStatus = 'projected-from-penetration';
      continue;
    }
    collisionStatus = 'field-contact-query';
    const gravityIntoSurface = dot(gravityVector, normal);
    if (distanceEstimate <= pawn.radius + 0.025 && gravityIntoSurface < -1e-5) grounded = true;
    if (penetration >= -0.025 && dot(velocity, normal) < 0) {
      velocity = sub(velocity, scale(normal, dot(velocity, normal)));
    }
    break;
  }

  const gravityMagnitude = length(gravityVector);
  if (!finalNormal && gravityMagnitude > 1e-6) localUp = normalize(scale(gravityVector, -1));
  else if (finalNormal) localUp = finalNormal;
  const nextForward = transportTangent(tangentForward, pawn.up, localUp);
  const nextRight = normalize(cross(nextForward, localUp));
  return Object.freeze({
    position: Object.freeze(position),
    velocity: Object.freeze(velocity),
    forward: Object.freeze(nextForward),
    right: Object.freeze(nextRight),
    up: Object.freeze(localUp),
    radius: pawn.radius,
    grounded,
    collisionStatus,
  });
};
