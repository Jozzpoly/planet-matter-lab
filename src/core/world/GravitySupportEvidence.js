// @ts-check

const EPSILON = 1e-10;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const angleBetween = (a, b) => Math.atan2(length(cross(a, b)), Math.max(-1, Math.min(1, dot(a, b))));
const freeze = (value) => Object.freeze(value);
const freezeArray = (value) => Object.freeze([...value]);
const freezeVector = (value) => freezeArray(value.map((component) => component === 0 ? 0 : component));

const readOptions = (options) => {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new Error('Gravity support options must be an object.');
  }
  const maximumSlopeRadians = options.maximumSlopeRadians ?? (50 * Math.PI / 180);
  const maximumNormalSpreadRadians = options.maximumNormalSpreadRadians ?? (15 * Math.PI / 180);
  const maximumBoundaryFieldMagnitude = options.maximumBoundaryFieldMagnitude ?? 1e-4;
  if (!(maximumSlopeRadians >= 0 && maximumSlopeRadians < Math.PI / 2)
    || !Number.isFinite(maximumSlopeRadians)) {
    throw new Error('Maximum walkable slope must be finite and in [0, PI/2).');
  }
  if (!(maximumNormalSpreadRadians >= 0 && maximumNormalSpreadRadians <= Math.PI)
    || !Number.isFinite(maximumNormalSpreadRadians)) {
    throw new Error('Maximum normal spread must be finite and in [0, PI].');
  }
  if (!(maximumBoundaryFieldMagnitude >= 0) || !Number.isFinite(maximumBoundaryFieldMagnitude)) {
    throw new Error('Maximum boundary field magnitude must be finite and non-negative.');
  }
  return { maximumSlopeRadians, maximumNormalSpreadRadians, maximumBoundaryFieldMagnitude };
};

const unresolved = (reason, details = {}) => freeze({
  status: 'unresolved',
  supported: false,
  reason,
  ...details,
});

const sameWorld = (a, b) => a?.id === b?.id && a?.revision === b?.revision;

/**
 * Classify whether a stored-field boundary may support a gravity-aligned body.
 *
 * The gravity frame supplies "up"; every one-sided interpolant normal supplies
 * independent surface evidence. No mean normal or non-minimal normal cone is
 * used to hide a steep or ambiguous incident cell.
 *
 * This is a conservative support-evidence policy, not a contact solver. It
 * expects evidence sampled at (or very close to) the zero boundary and bound
 * to the same world revision as the query producing it.
 *
 * @param {object} normalEvidence Output of sampleBoundaryNormalEvidence().
 * @param {{up:number[]}} gravityFrame Gravity-derived local frame.
 * @param {{id:string,revision:string|number}} expectedWorld Expected query identity.
 * @param {{maximumSlopeRadians?:number,maximumNormalSpreadRadians?:number,maximumBoundaryFieldMagnitude?:number}} [options]
 */
export const classifyGravitySupport = (normalEvidence, gravityFrame, expectedWorld, options = {}) => {
  const limits = readOptions(options);
  const up = gravityFrame?.up;
  if (!Array.isArray(up) || up.length !== 3 || !up.every(Number.isFinite)) {
    throw new Error('Gravity frame must provide a finite up vector.');
  }
  const upMagnitude = length(up);
  if (!(upMagnitude > EPSILON) || Math.abs(upMagnitude - 1) > 1e-6) {
    throw new Error('Gravity frame up must be a unit vector.');
  }
  if (typeof expectedWorld?.id !== 'string'
    || !(typeof expectedWorld.revision === 'string'
      || (Number.isInteger(expectedWorld.revision) && expectedWorld.revision >= 0))) {
    throw new Error('Expected world identity must include an id and revision.');
  }

  if (!sameWorld(normalEvidence?.world, expectedWorld)) {
    return unresolved('normal-evidence-world-revision-mismatch', {
      expectedWorld: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
      evidenceWorld: normalEvidence?.world ?? null,
    });
  }
  if (normalEvidence?.status !== 'available') {
    return unresolved(normalEvidence?.reason ?? normalEvidence?.status ?? 'normal-evidence-unavailable', {
      evidenceStatus: normalEvidence?.status ?? 'missing',
      world: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
    });
  }
  if (!Number.isFinite(normalEvidence.value)
    || Math.abs(normalEvidence.value) > limits.maximumBoundaryFieldMagnitude) {
    return unresolved('normal-evidence-is-not-at-the-field-boundary', {
      fieldValue: normalEvidence?.value ?? null,
      world: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
    });
  }

  const oneSided = normalEvidence.oneSided;
  if (!Array.isArray(oneSided) || oneSided.length === 0) {
    return unresolved('normal-evidence-has-no-one-sided-normals');
  }
  const normals = [];
  for (let index = 0; index < oneSided.length; index += 1) {
    const normal = oneSided[index]?.normal;
    if (!Array.isArray(normal) || normal.length !== 3 || !normal.every(Number.isFinite)) {
      return unresolved('one-or-more-incident-cell-normals-are-unavailable', { invalidNormalIndex: index });
    }
    const magnitude = length(normal);
    if (!(magnitude > EPSILON) || Math.abs(magnitude - 1) > 1e-5) {
      return unresolved('one-or-more-incident-cell-normals-are-not-unit-vectors', { invalidNormalIndex: index });
    }
    normals.push(normal);
  }

  const alignments = normals.map((normal) => dot(normal, up));
  const minimumUpAlignment = Math.min(...alignments);
  const requiredAlignment = Math.cos(limits.maximumSlopeRadians);
  if (minimumUpAlignment < requiredAlignment) {
    return freeze({
      status: 'not-supporting',
      supported: false,
      reason: 'surface-normal-exceeds-walkable-slope',
      minimumUpAlignment,
      requiredAlignment,
      maximumSlopeRadians: limits.maximumSlopeRadians,
      normalCount: normals.length,
      world: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
    });
  }

  let maximumPairwiseAngleRadians = 0;
  for (let first = 0; first < normals.length; first += 1) {
    for (let second = first + 1; second < normals.length; second += 1) {
      maximumPairwiseAngleRadians = Math.max(
        maximumPairwiseAngleRadians,
        angleBetween(normals[first], normals[second]),
      );
    }
  }
  if (maximumPairwiseAngleRadians > limits.maximumNormalSpreadRadians) {
    return unresolved('incident-cell-normal-set-is-too-wide', {
      maximumPairwiseAngleRadians,
      maximumNormalSpreadRadians: limits.maximumNormalSpreadRadians,
      minimumUpAlignment,
      normalCount: normals.length,
      world: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
    });
  }

  const normalSum = normals.reduce((sum, normal) => [
    sum[0] + normal[0],
    sum[1] + normal[1],
    sum[2] + normal[2],
  ], [0, 0, 0]);
  const normalSumMagnitude = length(normalSum);
  if (!(normalSumMagnitude > EPSILON)) {
    return unresolved('support-normal-set-has-no-stable-direction', {
      normalCount: normals.length,
      world: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
    });
  }
  const supportNormal = normalSum.map((component) => component / normalSumMagnitude);

  return freeze({
    status: 'supported',
    supported: true,
    reason: null,
    supportNormal: freezeArray(supportNormal),
    minimumUpAlignment,
    requiredAlignment,
    maximumSlopeRadians: limits.maximumSlopeRadians,
    maximumPairwiseAngleRadians,
    maximumNormalSpreadRadians: limits.maximumNormalSpreadRadians,
    normalCount: normals.length,
    world: freeze({ id: expectedWorld.id, revision: expectedWorld.revision }),
  });
};
