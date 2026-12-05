// @ts-check

import { hashJson } from '../reports/stableHash.js';

export const CURVED_FEATURE_CERTIFICATE_SCHEMA = 'pml-curved-feature-certificate-v1-experimental';
const EPSILON = 1e-12;

const finite = (value, label) => {
  if (!Number.isFinite(value)) throw new Error(`${label} must be finite.`);
  return Number(value);
};

const id = (value, label) => {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${label} must be a non-empty string.`);
  return value;
};

const freezeVector = (value, label) => {
  if (!value || typeof value !== 'object') throw new Error(`${label} must be a 3D vector.`);
  return Object.freeze({
    x: finite(value.x, `${label}.x`),
    y: finite(value.y, `${label}.y`),
    z: finite(value.z, `${label}.z`),
  });
};

const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const scale = (a, scalar) => ({ x: a.x * scalar, y: a.y * scalar, z: a.z * scalar });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const magnitude = (a) => Math.hypot(a.x, a.y, a.z);

// The cylinder is geometrically an unoriented axis. Canonicalizing its sign
// gives the two rim IDs a stable meaning independent of input vector sign.
const canonicalAxis = (rawAxis) => {
  const axis = freezeVector(rawAxis, 'bore.axisDirection');
  const length = magnitude(axis);
  if (!(length > EPSILON)) throw new Error('bore.axisDirection must not be a zero vector.');
  let normalized = scale(axis, 1 / length);
  for (const component of [normalized.x, normalized.y, normalized.z]) {
    if (Math.abs(component) <= EPSILON) continue;
    if (component < 0) normalized = scale(normalized, -1);
    break;
  }
  return Object.freeze({
    x: normalized.x === 0 ? 0 : normalized.x,
    y: normalized.y === 0 ? 0 : normalized.y,
    z: normalized.z === 0 ? 0 : normalized.z,
  });
};

const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

const rimBasis = (axis) => {
  const references = [{ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }];
  references.sort((a, b) => Math.abs(dot(a, axis)) - Math.abs(dot(b, axis)));
  const rawU = cross(references[0], axis);
  const length = magnitude(rawU);
  const u = Object.freeze(scale(rawU, 1 / length));
  const v = Object.freeze(cross(axis, u));
  return Object.freeze({ u, v });
};

const certificateIdentity = (certificate) => ({
  schema: certificate.schema,
  id: certificate.id,
  revision: certificate.revision,
  ownerOperationId: certificate.ownerOperationId,
  hostFieldId: certificate.hostFieldId,
  composition: certificate.composition,
  host: certificate.host,
  bore: certificate.bore,
  rims: certificate.rims,
  queryBounds: certificate.queryBounds,
});

/**
 * Experimental semantic contract for one sphere host with one infinite,
 * coaxial cylindrical void. It is intentionally not a general curved-CSG API.
 *
 * Material exists where host signed distance <= 0 AND bore signed distance >= 0.
 * The latter positive-side rule is essential: a bore is an exclusion, not a
 * solid cylinder added to the host.
 *
 * The bore axis is constrained to pass through the sphere centre. This makes
 * the host/bore intersection exactly two analytic circular rim curves.
 */
export const createCurvedFeatureCertificate = ({
  id: certificateId,
  revision = 0,
  ownerOperationId,
  hostFieldId,
  hostSurfaceId,
  boreSurfaceId,
  positiveRimId,
  negativeRimId,
  hostCenter,
  hostRadius,
  boreAxisDirection,
  boreRadius,
} = {}) => {
  const stableId = id(certificateId, 'certificate.id');
  const ownerId = id(ownerOperationId, 'certificate.ownerOperationId');
  const fieldId = id(hostFieldId, 'certificate.hostFieldId');
  const hostId = id(hostSurfaceId, 'certificate.hostSurfaceId');
  const boreId = id(boreSurfaceId, 'certificate.boreSurfaceId');
  const plusId = id(positiveRimId, 'certificate.positiveRimId');
  const minusId = id(negativeRimId, 'certificate.negativeRimId');
  if (!Number.isInteger(revision) || revision < 0) throw new Error('certificate.revision must be a non-negative integer.');

  const centre = freezeVector(hostCenter, 'host.center');
  const sphereRadius = finite(hostRadius, 'host.radius');
  const cylinderRadius = finite(boreRadius, 'bore.radius');
  if (!(sphereRadius > 0)) throw new Error('host.radius must be positive.');
  if (!(cylinderRadius > 0 && cylinderRadius < sphereRadius)) {
    throw new Error('bore.radius must be positive and smaller than host.radius.');
  }
  const axis = canonicalAxis(boreAxisDirection);
  const axialOffset = Math.sqrt(sphereRadius ** 2 - cylinderRadius ** 2);
  const basis = rimBasis(axis);
  const plusCentre = Object.freeze(add(centre, scale(axis, axialOffset)));
  const minusCentre = Object.freeze(add(centre, scale(axis, -axialOffset)));

  const host = Object.freeze({
    id: hostId,
    kind: 'sphere',
    center: centre,
    radius: sphereRadius,
    materialSide: 'negative',
  });
  const bore = Object.freeze({
    id: boreId,
    kind: 'infinite-cylinder',
    axisPoint: centre,
    axisDirection: axis,
    radius: cylinderRadius,
    materialSide: 'positive',
  });
  const rims = Object.freeze([
    Object.freeze({
      id: plusId,
      kind: 'circle-intersection-curve',
      axialSide: 'positive',
      center: plusCentre,
      normal: axis,
      radius: cylinderRadius,
      basisU: basis.u,
      basisV: basis.v,
      incidentSurfaceIds: Object.freeze([hostId, boreId]),
    }),
    Object.freeze({
      id: minusId,
      kind: 'circle-intersection-curve',
      axialSide: 'negative',
      center: minusCentre,
      normal: Object.freeze(scale(axis, -1)),
      radius: cylinderRadius,
      basisU: basis.u,
      basisV: basis.v,
      incidentSurfaceIds: Object.freeze([hostId, boreId]),
    }),
  ]);
  if (new Set([stableId, ownerId, fieldId, hostId, boreId, plusId, minusId]).size !== 7) {
    throw new Error('Certificate, owner, host, bore and rim identities must be unique.');
  }

  const queryBounds = Object.freeze({
    min: Object.freeze({ x: centre.x - sphereRadius, y: centre.y - sphereRadius, z: centre.z - sphereRadius }),
    max: Object.freeze({ x: centre.x + sphereRadius, y: centre.y + sphereRadius, z: centre.z + sphereRadius }),
  });
  const certificate = {
    schema: CURVED_FEATURE_CERTIFICATE_SCHEMA,
    id: stableId,
    revision,
    ownerOperationId: ownerId,
    hostFieldId: fieldId,
    composition: 'host-intersection-bore-exclusion',
    host,
    bore,
    rims,
    queryBounds,
  };
  return Object.freeze({ ...certificate, signature: hashJson(certificateIdentity(certificate)) });
};

export const evaluateCurvedFeatureCertificate = (certificate, point) => {
  const sample = freezeVector(point, 'point');
  const hostDelta = {
    x: sample.x - certificate.host.center.x,
    y: sample.y - certificate.host.center.y,
    z: sample.z - certificate.host.center.z,
  };
  const hostValue = magnitude(hostDelta) - certificate.host.radius;
  const relative = {
    x: sample.x - certificate.bore.axisPoint.x,
    y: sample.y - certificate.bore.axisPoint.y,
    z: sample.z - certificate.bore.axisPoint.z,
  };
  const axial = dot(relative, certificate.bore.axisDirection);
  const radial = {
    x: relative.x - certificate.bore.axisDirection.x * axial,
    y: relative.y - certificate.bore.axisDirection.y * axial,
    z: relative.z - certificate.bore.axisDirection.z * axial,
  };
  const boreValue = magnitude(radial) - certificate.bore.radius;
  const insideHost = hostValue <= 0;
  const outsideBore = boreValue >= 0;
  return Object.freeze({
    hostValue,
    boreValue,
    insideHost,
    outsideBore,
    material: insideHost && outsideBore,
    compositeValue: Math.max(hostValue, -boreValue),
  });
};

export const evaluateCurvedFeatureRimPoint = (certificate, rimId, angle) => {
  const rim = certificate.rims.find((candidate) => candidate.id === rimId);
  if (!rim) throw new Error(`Unknown curved-feature rim ID: ${String(rimId)}.`);
  if (!Number.isFinite(angle)) throw new Error('Rim angle must be finite.');
  const radial = add(
    scale(rim.basisU, Math.cos(angle) * rim.radius),
    scale(rim.basisV, Math.sin(angle) * rim.radius),
  );
  return Object.freeze(add(rim.center, radial));
};
