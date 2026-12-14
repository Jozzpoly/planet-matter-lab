// @ts-check

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (v, amount) => v.map((value) => value * amount);
const toPoint = (v) => ({ x: v[0], y: v[1], z: v[2] });
const sameWorld = (a, b) => a?.id === b?.id && a?.revision === b?.revision;

const readUnit = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(label + ' must contain three finite components.');
  }
  const magnitude = length(value);
  if (!(magnitude > 1e-10)) throw new Error(label + ' must be non-zero.');
  return value.map((component) => component / magnitude);
};

/**
 * Measure the local capsule-support gap along the already-classified support
 * normal. The ray begins at the lower capsule-axis endpoint and moves inward
 * along -normal until it brackets the stored-field zero set. The capsule radius
 * is subtracted from that axis-to-boundary distance.
 *
 * This is a local tangent-plane support gap, not a global shortest-distance
 * query and not the gravity-foot ray measurement. It is diagnostic-only.
 *
 * @param {object} query Revision-bound World Query.
 * @param {object} walker GravityAlignedCapsuleMotor state.
 * @param {{probeDistance?:number,iterations?:number}} [options]
 */
export const measureGravityAlignedNormalGap = (query, walker, options = {}) => {
  const probeDistance = options.probeDistance ?? 0.1;
  const iterations = options.iterations ?? 14;
  if (!(probeDistance > 0) || !Number.isFinite(probeDistance)) {
    throw new Error('Normal-gap probe distance must be finite and positive.');
  }
  if (!Number.isInteger(iterations) || iterations < 4 || iterations > 32) {
    throw new Error('Normal-gap iterations must be an integer from 4 to 32.');
  }
  if (!query?.world || typeof query.samplePoint !== 'function') {
    return { status: 'unavailable', reason: 'world-query-sample-unavailable' };
  }
  if (!walker || !sameWorld(walker.world, query.world)) {
    return { status: 'unresolved', reason: 'walker-query-world-revision-mismatch' };
  }
  if (!walker.grounded || !walker.supportNormal) {
    return { status: 'not-grounded', reason: 'walker-has-no-classified-support-normal' };
  }
  if (query.fieldContract?.signConvention !== 'positive-air-negative-solid') {
    return { status: 'unresolved', reason: 'normal-gap-requires-positive-air-negative-solid-field' };
  }
  if (!(walker.radius > 0) || !Number.isFinite(walker.radius)
    || !(walker.halfSegmentLength >= 0) || !Number.isFinite(walker.halfSegmentLength)) {
    throw new Error('Walker capsule dimensions must be finite and valid.');
  }

  const up = readUnit(walker.frame?.up, 'Walker gravity up');
  const normal = readUnit(walker.supportNormal, 'Walker support normal');
  const axisEndpoint = subtract(walker.position, scale(up, walker.halfSegmentLength));
  if (axisEndpoint.some((component) => !Number.isFinite(component))) {
    throw new Error('Walker lower capsule-axis endpoint must be finite.');
  }

  const sampleAt = (distance) => {
    const position = subtract(axisEndpoint, scale(normal, distance));
    const result = query.samplePoint(toPoint(position));
    if (!sameWorld(result?.world, query.world)) {
      return { status: 'unresolved', reason: 'normal-gap-sample-world-revision-mismatch' };
    }
    if (result?.status !== 'resolved' || !Number.isFinite(result.field?.value)) {
      return { status: 'unresolved', reason: result?.reason ?? 'normal-gap-field-sample-unresolved' };
    }
    return { status: 'resolved', value: result.field.value, position };
  };

  const air = sampleAt(0);
  if (air.status !== 'resolved') return air;
  if (!(air.value > 0)) {
    return { status: 'unresolved', reason: 'lower-capsule-axis-endpoint-is-not-in-air' };
  }

  const maximumAxisDistance = walker.radius + probeDistance + 1e-6;
  const solid = sampleAt(maximumAxisDistance);
  if (solid.status !== 'resolved') return solid;
  if (solid.value > 0) {
    return {
      status: 'not-found',
      reason: 'no-solid-boundary-within-support-normal-probe',
      probeDistance,
    };
  }

  let low = 0;
  let high = maximumAxisDistance;
  for (let index = 0; index < iterations; index += 1) {
    const middle = (low + high) * 0.5;
    const sample = sampleAt(middle);
    if (sample.status !== 'resolved') return sample;
    if (sample.value > 0) low = middle;
    else high = middle;
  }

  const axisToBoundary = (low + high) * 0.5;
  const boundaryPoint = subtract(axisEndpoint, scale(normal, axisToBoundary));
  return Object.freeze({
    status: 'resolved',
    normalGap: axisToBoundary - walker.radius,
    axisToBoundary,
    boundaryPoint: Object.freeze(toPoint(boundaryPoint)),
    supportNormal: Object.freeze([...normal]),
    probeDistance,
    iterations,
    world: Object.freeze({ id: query.world.id, revision: query.world.revision }),
    method: 'stored-field-zero-bracket-along-classified-support-normal-from-lower-capsule-axis-endpoint',
  });
};
