// @ts-check

import { hashJson } from '../reports/stableHash.js';

export const FEATURE_CERTIFICATE_SCHEMA = 'pml-feature-certificate-v0';

const EPSILON = 1e-12;
const DEFAULT_PARALLEL_SINE_TOLERANCE = 1e-6;

const finiteNumber = (value, label) => {
  if (!Number.isFinite(value)) throw new Error(`${label} must be a finite number.`);
  return Number(value);
};

const vector = (value, label) => {
  if (!value || typeof value !== 'object') throw new Error(`${label} must be a vector.`);
  return Object.freeze({
    x: finiteNumber(value.x, `${label}.x`),
    y: finiteNumber(value.y, `${label}.y`),
    z: finiteNumber(value.z, `${label}.z`),
  });
};

const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const scale = (value, scalar) => ({ x: value.x * scalar, y: value.y * scalar, z: value.z * scalar });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const magnitude = (value) => Math.hypot(value.x, value.y, value.z);
const normalize = (value, label) => {
  const length = magnitude(value);
  if (!(length > EPSILON)) throw new Error(`${label} must not be a zero vector.`);
  return Object.freeze(scale(value, 1 / length));
};

const stringId = (value, label) => {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${label} must be a non-empty string.`);
  return value;
};

const canonicalLineDirection = (value) => {
  const direction = normalize(value, 'crease direction');
  for (const component of [direction.x, direction.y, direction.z]) {
    if (Math.abs(component) <= EPSILON) continue;
    return component < 0 ? Object.freeze(scale(direction, -1)) : direction;
  }
  return direction;
};

const freezeBounds = (bounds) => {
  if (!bounds || typeof bounds !== 'object') throw new Error('queryBounds are required.');
  const min = vector(bounds.min, 'queryBounds.min');
  const max = vector(bounds.max, 'queryBounds.max');
  if (!(min.x < max.x && min.y < max.y && min.z < max.z)) throw new Error('queryBounds must have positive extent on every axis.');
  return Object.freeze({ min, max });
};

const normalizedSurface = (surface) => {
  if (!surface || typeof surface !== 'object') throw new Error('Feature surface must be an object.');
  const id = stringId(surface.id, 'surface.id');
  const rawNormal = vector(surface.normal, `surface ${id} normal`);
  const length = magnitude(rawNormal);
  if (!(length > EPSILON)) throw new Error(`surface ${id} normal must not be zero.`);
  const normal = Object.freeze(scale(rawNormal, 1 / length));
  const offset = finiteNumber(surface.offset, `surface ${id} offset`) / length;
  return Object.freeze({
    id,
    normal,
    offset,
    materialSide: 'negative',
  });
};

const deriveCrease = (id, surfaceA, surfaceB, parallelSineTolerance) => {
  const rawDirection = cross(surfaceA.normal, surfaceB.normal);
  const sine = magnitude(rawDirection);
  if (!(sine > parallelSineTolerance)) throw new Error(`Crease ${id} requires two non-parallel planes.`);

  const cosine = dot(surfaceA.normal, surfaceB.normal);
  const denominator = 1 - cosine * cosine;
  if (!(denominator > parallelSineTolerance * parallelSineTolerance)) throw new Error(`Crease ${id} is numerically underdetermined.`);

  const alpha = (surfaceA.offset - cosine * surfaceB.offset) / denominator;
  const beta = (surfaceB.offset - cosine * surfaceA.offset) / denominator;
  const anchor = Object.freeze(add(scale(surfaceA.normal, alpha), scale(surfaceB.normal, beta)));
  const direction = canonicalLineDirection(rawDirection);

  return Object.freeze({
    id,
    surfaceIds: Object.freeze([surfaceA.id, surfaceB.id]),
    anchor,
    direction,
    sineAngle: sine,
  });
};

const certificateIdentity = (certificate) => ({
  schema: certificate.schema,
  id: certificate.id,
  revision: certificate.revision,
  kind: certificate.kind,
  ownerOperationId: certificate.ownerOperationId,
  hostFieldId: certificate.hostFieldId,
  hostSurfaceId: certificate.hostSurfaceId,
  composition: certificate.composition,
  queryBounds: certificate.queryBounds,
  surfaces: certificate.surfaces,
  hostBoundaries: certificate.hostBoundaries,
  creases: certificate.creases,
});

export const createFeatureCertificate = ({
  id,
  revision = 0,
  kind,
  ownerOperationId,
  hostFieldId,
  hostSurfaceId,
  composition = 'intersection',
  queryBounds,
  surfaces,
  creaseId = `${id}:crease`,
  parallelSineTolerance = DEFAULT_PARALLEL_SINE_TOLERANCE,
} = {}) => {
  const certificateId = stringId(id, 'certificate.id');
  if (!Number.isInteger(revision) || revision < 0) throw new Error('certificate.revision must be a non-negative integer.');
  if (kind !== 'plane' && kind !== 'crease') throw new Error('certificate.kind must be plane or crease.');
  const owner = stringId(ownerOperationId, 'certificate.ownerOperationId');
  const host = stringId(hostFieldId, 'certificate.hostFieldId');
  const hostSurface = stringId(hostSurfaceId, 'certificate.hostSurfaceId');
  if (composition !== 'intersection') throw new Error('Feature certificate v0 supports only intersection composition.');
  if (!Array.isArray(surfaces)) throw new Error('certificate.surfaces must be an array.');
  const expectedSurfaceCount = kind === 'plane' ? 1 : 2;
  if (surfaces.length !== expectedSurfaceCount) throw new Error(`${kind} certificate requires exactly ${expectedSurfaceCount} surface(s).`);

  const normalized = surfaces.map(normalizedSurface).sort((a, b) => a.id.localeCompare(b.id));
  if (new Set(normalized.map((surface) => surface.id)).size !== normalized.length) throw new Error('Surface IDs must be unique within a certificate.');

  const frozenSurfaces = Object.freeze(normalized);
  if (frozenSurfaces.some((surface) => surface.id === hostSurface)) throw new Error('hostSurfaceId must differ from feature surface IDs.');
  const hostBoundaries = Object.freeze(frozenSurfaces.map((surface) => Object.freeze({
    id: `${certificateId}:host-boundary:${surface.id}`,
    kind: 'derived-host-intersection',
    surfaceIds: Object.freeze([hostSurface, surface.id]),
  })));
  const creases = kind === 'crease'
    ? Object.freeze([deriveCrease(stringId(creaseId, 'crease.id'), frozenSurfaces[0], frozenSurfaces[1], parallelSineTolerance)])
    : Object.freeze([]);

  const certificate = {
    schema: FEATURE_CERTIFICATE_SCHEMA,
    id: certificateId,
    revision,
    kind,
    ownerOperationId: owner,
    hostFieldId: host,
    hostSurfaceId: hostSurface,
    composition,
    queryBounds: freezeBounds(queryBounds),
    surfaces: frozenSurfaces,
    hostBoundaries,
    creases,
  };

  const signature = hashJson(certificateIdentity(certificate));
  return Object.freeze({ ...certificate, signature });
};

export const evaluateFeatureSurface = (surface, point) => dot(surface.normal, point) - surface.offset;

export const evaluateFeatureCertificate = (certificate, point) => {
  const values = certificate.surfaces.map((surface) => ({
    surfaceId: surface.id,
    value: evaluateFeatureSurface(surface, point),
  }));
  return Object.freeze({
    insideHalfspaces: values.every((entry) => entry.value <= 0),
    maximumValue: Math.max(...values.map((entry) => entry.value)),
    values: Object.freeze(values.map(Object.freeze)),
  });
};

const boundsOverlap = (a, b) => !(
  a.max.x < b.min.x || a.min.x > b.max.x
  || a.max.y < b.min.y || a.min.y > b.max.y
  || a.max.z < b.min.z || a.min.z > b.max.z
);

export const certificateOverlapsAabb = (certificate, bounds) => boundsOverlap(certificate.queryBounds, freezeBounds(bounds));

const CUBE_CORNERS = Object.freeze([
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
  [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
]);
const CUBE_EDGES = Object.freeze([
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
]);

const boundsCorners = (bounds) => CUBE_CORNERS.map(([x, y, z]) => ({
  x: x ? bounds.max.x : bounds.min.x,
  y: y ? bounds.max.y : bounds.min.y,
  z: z ? bounds.max.z : bounds.min.z,
}));

const pointKey = (point, tolerance) => {
  const inverse = 1 / tolerance;
  return `${Math.round(point.x * inverse)},${Math.round(point.y * inverse)},${Math.round(point.z * inverse)}`;
};

const surfaceIntersectionsWithBounds = (surface, bounds, tolerance) => {
  const corners = boundsCorners(bounds);
  const values = corners.map((point) => evaluateFeatureSurface(surface, point));
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  if (minimum > tolerance || maximum < -tolerance) return [];

  const intersections = new Map();
  for (const [aIndex, bIndex] of CUBE_EDGES) {
    const a = corners[aIndex];
    const b = corners[bIndex];
    const valueA = values[aIndex];
    const valueB = values[bIndex];

    if (Math.abs(valueA) <= tolerance) intersections.set(pointKey(a, tolerance), a);
    if (Math.abs(valueB) <= tolerance) intersections.set(pointKey(b, tolerance), b);
    if ((valueA < -tolerance && valueB > tolerance) || (valueA > tolerance && valueB < -tolerance)) {
      const t = valueA / (valueA - valueB);
      const point = add(a, scale(subtract(b, a), t));
      intersections.set(pointKey(point, tolerance), point);
    }
  }

  return [...intersections.values()].map((point) => Object.freeze({
    point: Object.freeze(point),
    normal: surface.normal,
    surfaceId: surface.id,
  }));
};

const lineIntersectsBounds = (line, bounds, tolerance) => {
  let minimumT = Number.NEGATIVE_INFINITY;
  let maximumT = Number.POSITIVE_INFINITY;
  for (const axis of ['x', 'y', 'z']) {
    const origin = line.anchor[axis];
    const direction = line.direction[axis];
    const low = bounds.min[axis] - tolerance;
    const high = bounds.max[axis] + tolerance;
    if (Math.abs(direction) <= EPSILON) {
      if (origin < low || origin > high) return false;
      continue;
    }
    let first = (low - origin) / direction;
    let second = (high - origin) / direction;
    if (first > second) [first, second] = [second, first];
    minimumT = Math.max(minimumT, first);
    maximumT = Math.min(maximumT, second);
    if (minimumT > maximumT) return false;
  }
  return true;
};

export const deriveCellFeatureEvidence = (certificate, bounds, tolerance = 1e-9) => {
  const frozenBounds = freezeBounds(bounds);
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) throw new Error('tolerance must be finite and positive.');
  if (!boundsOverlap(certificate.queryBounds, frozenBounds)) {
    return Object.freeze({
      certificateId: certificate.id,
      certificateSignature: certificate.signature,
      overlapsQueryBounds: false,
      surfaceSamples: Object.freeze([]),
      creaseEvidence: Object.freeze([]),
    });
  }

  const surfaceSamples = certificate.surfaces.flatMap((surface) => surfaceIntersectionsWithBounds(surface, frozenBounds, tolerance));
  const creaseEvidence = certificate.creases
    .filter((crease) => lineIntersectsBounds(crease, frozenBounds, tolerance))
    .map((crease) => Object.freeze({
      creaseId: crease.id,
      surfaceIds: crease.surfaceIds,
      anchor: crease.anchor,
      direction: crease.direction,
    }));

  return Object.freeze({
    certificateId: certificate.id,
    certificateSignature: certificate.signature,
    overlapsQueryBounds: true,
    surfaceSamples: Object.freeze(surfaceSamples),
    creaseEvidence: Object.freeze(creaseEvidence),
  });
};

const transformPoint = (matrix, translation, point) => ({
  x: matrix[0][0] * point.x + matrix[0][1] * point.y + matrix[0][2] * point.z + translation.x,
  y: matrix[1][0] * point.x + matrix[1][1] * point.y + matrix[1][2] * point.z + translation.y,
  z: matrix[2][0] * point.x + matrix[2][1] * point.y + matrix[2][2] * point.z + translation.z,
});

const transformDirection = (matrix, direction) => ({
  x: matrix[0][0] * direction.x + matrix[0][1] * direction.y + matrix[0][2] * direction.z,
  y: matrix[1][0] * direction.x + matrix[1][1] * direction.y + matrix[1][2] * direction.z,
  z: matrix[2][0] * direction.x + matrix[2][1] * direction.y + matrix[2][2] * direction.z,
});

const validateRotation = (matrix) => {
  if (!Array.isArray(matrix) || matrix.length !== 3 || matrix.some((row) => !Array.isArray(row) || row.length !== 3 || row.some((value) => !Number.isFinite(value)))) {
    throw new Error('rotation must be a finite 3x3 matrix.');
  }
  const rows = matrix.map((row) => ({ x: row[0], y: row[1], z: row[2] }));
  for (const row of rows) if (Math.abs(magnitude(row) - 1) > 1e-9) throw new Error('rotation rows must be unit length.');
  if (Math.abs(dot(rows[0], rows[1])) > 1e-9 || Math.abs(dot(rows[0], rows[2])) > 1e-9 || Math.abs(dot(rows[1], rows[2])) > 1e-9) {
    throw new Error('rotation rows must be orthogonal.');
  }
  if (dot(cross(rows[0], rows[1]), rows[2]) < 1 - 1e-9) throw new Error('rotation must preserve orientation.');
  return matrix;
};

export const transformFeatureCertificate = (certificate, { rotation, translation, revision = certificate.revision + 1 } = {}) => {
  const matrix = validateRotation(rotation);
  const shift = vector(translation, 'translation');
  const transformedSurfaces = certificate.surfaces.map((surface) => {
    const normal = transformDirection(matrix, surface.normal);
    return {
      id: surface.id,
      normal,
      offset: surface.offset + dot(normal, shift),
    };
  });
  const transformedCorners = boundsCorners(certificate.queryBounds).map((point) => transformPoint(matrix, shift, point));
  const queryBounds = {
    min: {
      x: Math.min(...transformedCorners.map((point) => point.x)),
      y: Math.min(...transformedCorners.map((point) => point.y)),
      z: Math.min(...transformedCorners.map((point) => point.z)),
    },
    max: {
      x: Math.max(...transformedCorners.map((point) => point.x)),
      y: Math.max(...transformedCorners.map((point) => point.y)),
      z: Math.max(...transformedCorners.map((point) => point.z)),
    },
  };

  return createFeatureCertificate({
    id: certificate.id,
    revision,
    kind: certificate.kind,
    ownerOperationId: certificate.ownerOperationId,
    hostFieldId: certificate.hostFieldId,
    hostSurfaceId: certificate.hostSurfaceId,
    composition: certificate.composition,
    queryBounds,
    surfaces: transformedSurfaces,
    creaseId: certificate.creases[0]?.id,
  });
};
