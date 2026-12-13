// @ts-check

import { hashJson } from '../reports/stableHash.js';

const PATCH_ARTIFACT_SCHEMA = 'pml-curved-feature-patch-artifact-v1';
const PATCH_ASSEMBLY_SCHEMA = 'pml-curved-feature-patch-assembly-v1';
const PATCH_PROJECTION_VERSION = 'analytic-sphere-cylinder-patch-v1';

const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const scale = (a, scalar) => ({ x: a.x * scalar, y: a.y * scalar, z: a.z * scalar });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const magnitude = (a) => Math.hypot(a.x, a.y, a.z);
const normalize = (a) => {
  const length = magnitude(a);
  if (!(length > 0)) throw new Error('Cannot normalize a zero vector.');
  return scale(a, 1 / length);
};

const rimParameters = (certificate) => {
  if (certificate?.schema !== 'pml-curved-feature-certificate-v1-experimental'
    || certificate.host?.kind !== 'sphere'
    || certificate.bore?.kind !== 'infinite-cylinder'
    || certificate.rims?.length !== 2) {
    throw new Error('A sphere-cylinder curved feature certificate v1 is required.');
  }
  const { center, radius: hostRadius, id: hostSurfaceId } = certificate.host;
  const { axisPoint, axisDirection, radius: boreRadius, id: boreSurfaceId } = certificate.bore;
  const plusRim = certificate.rims.find((rim) => rim.axialSide === 'positive');
  const minusRim = certificate.rims.find((rim) => rim.axialSide === 'negative');
  if (!plusRim || !minusRim) throw new Error('Both positive and negative analytic rim identities are required.');
  const halfLength = dot(subtract(plusRim.center, center), axisDirection);
  const negativeHalfLength = dot(subtract(minusRim.center, center), axisDirection);
  if (!(halfLength > 0) || Math.abs(negativeHalfLength + halfLength) > hostRadius * 1e-10) {
    throw new Error('Curved feature certificate has inconsistent coaxial rim positions.');
  }
  return { center, hostRadius, hostSurfaceId, axisPoint, axisDirection, boreRadius, boreSurfaceId, plusRim, minusRim, halfLength };
};

const validateOptions = (axialSegments, angularSegments, axialDistribution) => {
  if (!Number.isInteger(axialSegments) || axialSegments < 1 || axialSegments > 512) {
    throw new Error('local axialSegments must be an integer from 1 to 512.');
  }
  if (!Number.isInteger(angularSegments) || angularSegments < 8 || angularSegments > 2048) {
    throw new Error('angularSegments must be an integer from 8 to 2048.');
  }
  if (!['uniform', 'cosine-end-refined'].includes(axialDistribution)) {
    throw new Error('axialDistribution must be uniform or cosine-end-refined.');
  }
};

const resolvePatchAxialSegments = (axialSegments, patchCount, supplied) => {
  if (supplied !== undefined) {
    if (!Array.isArray(supplied) || supplied.length !== patchCount
      || supplied.some((value) => !Number.isInteger(value) || value < 1)) {
      throw new Error('patchAxialSegments must contain one positive integer per patch.');
    }
    const total = supplied.reduce((sum, value) => sum + value, 0);
    if (total < 2 || total > 512) throw new Error('Total patchAxialSegments must sum to a value from 2 to 512.');
    if (axialSegments !== undefined && axialSegments !== total) {
      throw new Error('axialSegments must equal the sum of patchAxialSegments.');
    }
    return Object.freeze([...supplied]);
  }
  if (axialSegments % patchCount !== 0) {
    throw new Error('axialSegments must be a positive divisor-compatible total when patchAxialSegments is omitted.');
  }
  return Object.freeze(Array(patchCount).fill(axialSegments / patchCount));
};

const greatestCommonDivisor = (a, b) => {
  let left = Math.abs(a);
  let right = Math.abs(b);
  while (right !== 0) [left, right] = [right, left % right];
  return left || 1;
};

const canonicalFraction = (numerator, denominator) => {
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator) || denominator <= 0
    || numerator < 0 || numerator > denominator) {
    throw new Error('Partition fractions must be integer ratios within [0, 1].');
  }
  const divisor = greatestCommonDivisor(numerator, denominator);
  const reducedNumerator = numerator / divisor;
  const reducedDenominator = denominator / divisor;
  return Object.freeze({
    numerator: reducedNumerator,
    denominator: reducedDenominator,
    value: reducedNumerator / reducedDenominator,
    label: `${reducedNumerator}/${reducedDenominator}`,
  });
};

const diagnosticContentSignature = (positions, triangleSurfaceIds, startBoundary, endBoundary) => {
  // Hash Float32 values as canonical little-endian bytes without materializing
  // a huge JSON string for high-resolution patches. This remains diagnostic
  // FNV-1a, not collision-resistant provenance.
  let hash = 0x811c9dc5;
  const buffer = new ArrayBuffer(4);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const updateByte = (byte) => {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  };
  const updateText = (value) => {
    for (let index = 0; index < value.length; index += 1) updateByte(value.charCodeAt(index));
  };
  const updateFloat32Array = (values) => {
    updateText(`${values.length}:`);
    for (const value of values) {
      view.setFloat32(0, value, true);
      for (const byte of bytes) updateByte(byte);
    }
  };
  updateText(`${triangleSurfaceIds.length}:`);
  for (const surfaceId of triangleSurfaceIds) updateText(`${surfaceId.length}:${surfaceId}`);
  updateFloat32Array(positions);
  for (const boundary of [startBoundary, endBoundary]) {
    updateText(`${boundary.id}|`);
    updateFloat32Array(boundary.hostPositions);
    updateFloat32Array(boundary.borePositions);
    updateFloat32Array(boundary.hostNormals);
    updateFloat32Array(boundary.boreNormals);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

/**
 * Generate one axial patch of the analytic host+bore boundary.
 * Internal patch edges carry a deterministic shared boundary ID and duplicated,
 * bit-identical host/bore ring positions and normals for cross-patch validation.
 */
export const extractSphereCylinderFeaturePatch = (certificate, options = {}) => {
  const parameters = rimParameters(certificate);
  const axialSegments = options.axialSegments ?? 64;
  const angularSegments = options.angularSegments ?? 64;
  const axialDistribution = options.axialDistribution ?? 'cosine-end-refined';
  const patchCount = options.patchCount ?? 4;
  const patchIndex = options.patchIndex ?? 0;
  if (!Number.isInteger(patchCount) || patchCount < 1 || patchCount > 512) {
    throw new Error('patchCount must be a positive integer no greater than 512.');
  }
  if (!Number.isInteger(patchIndex) || patchIndex < 0 || patchIndex >= patchCount) {
    throw new Error('patchIndex must identify an existing axial patch.');
  }
  let localAxialSegments = options.localAxialSegments;
  if (localAxialSegments === undefined) {
    const suppliedTotal = Array.isArray(options.patchAxialSegments)
      ? options.patchAxialSegments.reduce((sum, value) => sum + value, 0)
      : 64;
    const legacySegments = resolvePatchAxialSegments(
      options.axialSegments ?? suppliedTotal,
      patchCount,
      options.patchAxialSegments,
    );
    localAxialSegments = legacySegments[patchIndex];
  }
  validateOptions(localAxialSegments, angularSegments, axialDistribution);

  const {
    center, hostRadius, hostSurfaceId, axisPoint, axisDirection,
    boreRadius, boreSurfaceId, plusRim, minusRim, halfLength,
  } = parameters;
  const startFraction = canonicalFraction(patchIndex, patchCount);
  const endFraction = canonicalFraction(patchIndex + 1, patchCount);
  const startT = startFraction.value;
  const endT = endFraction.value;
  const basisU = plusRim.basisU;
  const basisV = plusRim.basisV;
  const sphereRings = [];
  const boreRings = [];

  for (let localAxialIndex = 0; localAxialIndex <= localAxialSegments; localAxialIndex += 1) {
    const u = startT + (endT - startT) * localAxialIndex / localAxialSegments;
    const uniformT = -halfLength + 2 * halfLength * u;
    const cosineT = -halfLength * Math.cos(Math.PI * u);
    const t = axialDistribution === 'cosine-end-refined'
      ? uniformT * 0.15 + cosineT * 0.85
      : uniformT;
    const atRim = (patchIndex === 0 && localAxialIndex === 0) || (endFraction.numerator === endFraction.denominator && localAxialIndex === localAxialSegments);
    const sphereSectionRadius = atRim
      ? boreRadius
      : Math.sqrt(Math.max(0, hostRadius ** 2 - t ** 2));
    const axisCentre = add(center, scale(axisDirection, t));
    const sphereRing = [];
    const boreRing = [];
    const hostNormals = [];
    const boreNormals = [];

    for (let angleIndex = 0; angleIndex < angularSegments; angleIndex += 1) {
      const angle = angleIndex / angularSegments * Math.PI * 2;
      const radialUnit = add(scale(basisU, Math.cos(angle)), scale(basisV, Math.sin(angle)));
      const spherePoint = add(axisCentre, scale(radialUnit, sphereSectionRadius));
      const borePoint = add(axisCentre, scale(radialUnit, boreRadius));
      sphereRing.push(spherePoint);
      boreRing.push(borePoint);
      hostNormals.push(normalize(subtract(spherePoint, center)));
      boreNormals.push(scale(normalize(radialUnit), -1));
    }
    sphereRings.push({ points: sphereRing, normals: hostNormals });
    boreRings.push({ points: boreRing, normals: boreNormals });
  }

  const hostPositions = [];
  const borePositions = [];
  const hostSurfaceIds = [];
  const boreSurfaceIds = [];
  const append = (output, surfaceIds, surfaceId, a, b, c, expectedNormal) => {
    let second = b;
    let third = c;
    const normal = cross(subtract(second, a), subtract(third, a));
    if (magnitude(normal) <= 1e-12) throw new Error('Curved feature patch produced a degenerate triangle.');
    if (dot(normal, expectedNormal) < 0) [second, third] = [third, second];
    output.push(a.x, a.y, a.z, second.x, second.y, second.z, third.x, third.y, third.z);
    surfaceIds.push(surfaceId);
  };

  for (let localAxial = 0; localAxial < localAxialSegments; localAxial += 1) {
    for (let angleIndex = 0; angleIndex < angularSegments; angleIndex += 1) {
      const nextAngle = (angleIndex + 1) % angularSegments;
      const a = sphereRings[localAxial].points[angleIndex];
      const b = sphereRings[localAxial + 1].points[angleIndex];
      const c = sphereRings[localAxial + 1].points[nextAngle];
      const d = sphereRings[localAxial].points[nextAngle];
      const hostExpectedFirst = normalize(subtract(scale(add(add(a, b), c), 1 / 3), center));
      const hostExpectedSecond = normalize(subtract(scale(add(add(a, d), c), 1 / 3), center));
      append(hostPositions, hostSurfaceIds, hostSurfaceId, a, b, c, hostExpectedFirst);
      append(hostPositions, hostSurfaceIds, hostSurfaceId, a, d, c, hostExpectedSecond);

      const ba = boreRings[localAxial].points[angleIndex];
      const bb = boreRings[localAxial + 1].points[angleIndex];
      const bc = boreRings[localAxial + 1].points[nextAngle];
      const bd = boreRings[localAxial].points[nextAngle];
      // The cylinder is parameterized around the axis; its outward normal points
      // into the void, opposite the radial vector. Correct using the triangle centre.
      const centreFirst = scale(add(add(ba, bb), bc), 1 / 3);
      const centreSecond = scale(add(add(ba, bd), bc), 1 / 3);
      const radialFirst = subtract(centreFirst, add(axisPoint, scale(axisDirection, dot(subtract(centreFirst, axisPoint), axisDirection))));
      const radialSecond = subtract(centreSecond, add(axisPoint, scale(axisDirection, dot(subtract(centreSecond, axisPoint), axisDirection))));
      append(borePositions, boreSurfaceIds, boreSurfaceId, ba, bb, bc, scale(normalize(radialFirst), -1));
      append(borePositions, boreSurfaceIds, boreSurfaceId, ba, bd, bc, scale(normalize(radialSecond), -1));
    }
  }

  const makeBoundary = (fraction, localIndex) => {
    const isNegativeTerminal = fraction.numerator === 0;
    const isPositiveTerminal = fraction.numerator === fraction.denominator;
    const boundaryId = isNegativeTerminal
      ? minusRim.id
      : isPositiveTerminal
        ? plusRim.id
        : 'partition:' + certificate.id + ':axial:' + fraction.label;
    const ring = sphereRings[localIndex];
    const boreRing = boreRings[localIndex];
    return Object.freeze({
      id: boundaryId,
      featureId: certificate.id,
      certificateRevision: certificate.revision ?? 0,
      certificateSignature: certificate.signature,
      fraction,
      hostPositions: new Float32Array(ring.points.flatMap((p) => [p.x, p.y, p.z])),
      borePositions: new Float32Array(boreRing.points.flatMap((p) => [p.x, p.y, p.z])),
      hostNormals: new Float32Array(ring.normals.flatMap((p) => [p.x, p.y, p.z])),
      boreNormals: new Float32Array(boreRing.normals.flatMap((p) => [p.x, p.y, p.z])),
    });
  };
  const positions = new Float32Array([...hostPositions, ...borePositions]);
  const triangleSurfaceIds = Object.freeze([...hostSurfaceIds, ...boreSurfaceIds]);
  const startBoundary = makeBoundary(startFraction, 0);
  const endBoundary = makeBoundary(endFraction, localAxialSegments);
  const localConfig = Object.freeze({
    projectionVersion: PATCH_PROJECTION_VERSION,
    axialSegments: localAxialSegments,
    angularSegments,
    axialDistribution,
  });
  const key = Object.freeze({
    featureId: certificate.id,
    certificateRevision: certificate.revision ?? 0,
    certificateSignature: certificate.signature,
    interval: Object.freeze({ start: startFraction, end: endFraction }),
    localConfig,
  });
  const artifactId = 'patch:' + certificate.id + ':axial:' + startFraction.label + '-' + endFraction.label;
  const contentSignature = diagnosticContentSignature(positions, triangleSurfaceIds, startBoundary, endBoundary);

  return Object.freeze({
    schema: PATCH_ARTIFACT_SCHEMA,
    id: artifactId,
    key,
    featureId: certificate.id,
    certificateRevision: certificate.revision ?? 0,
    certificateSignature: certificate.signature,
    projectionVersion: PATCH_PROJECTION_VERSION,
    interval: key.interval,
    startBoundary,
    endBoundary,
    positions,
    triangleSurfaceIds,
    triangleCount: positions.length / 9,
    hostTriangleCount: hostPositions.length / 9,
    boreTriangleCount: borePositions.length / 9,
    localConfig,
    localContentSignature: contentSignature,
    localContentSignatureAlgorithm: 'fnv1a32-float32le-diagnostic-only',
    bufferOwnership: 'artifact-owned; consumers must not mutate; publication must copy',
  });
};

/** Build an assembly layout from independently identified local patch artifacts. */
export const extractSphereCylinderFeaturePatches = (certificate, options = {}) => {
  const suppliedTotal = Array.isArray(options.patchAxialSegments)
    ? options.patchAxialSegments.reduce((sum, value) => sum + value, 0)
    : 64;
  const axialSegments = options.axialSegments ?? suppliedTotal;
  const angularSegments = options.angularSegments ?? 64;
  const axialDistribution = options.axialDistribution ?? 'cosine-end-refined';
  const patchCount = options.patchCount ?? 4;
  const layoutRevision = options.layoutRevision ?? 0;
  if (!Number.isInteger(patchCount) || patchCount < 1 || patchCount > 512) {
    throw new Error('patchCount must be a positive integer no greater than 512.');
  }
  if (!Number.isInteger(layoutRevision) || layoutRevision < 0) {
    throw new Error('layoutRevision must be a non-negative integer.');
  }
  const patchAxialSegments = resolvePatchAxialSegments(axialSegments, patchCount, options.patchAxialSegments);
  const totalAxialSegments = patchAxialSegments.reduce((sum, value) => sum + value, 0);
  if (totalAxialSegments < 2 || totalAxialSegments > 512) {
    throw new Error('Total axialSegments must be from 2 to 512.');
  }
  validateOptions(Math.max(...patchAxialSegments), angularSegments, axialDistribution);

  const patches = Array.from({ length: patchCount }, (_, patchIndex) =>
    extractSphereCylinderFeaturePatch(certificate, {
      localAxialSegments: patchAxialSegments[patchIndex],
      angularSegments,
      axialDistribution,
      patchCount,
      patchIndex,
    }),
  );
  const axialOffsets = [0];
  for (const segments of patchAxialSegments) axialOffsets.push(axialOffsets.at(-1) + segments);
  const placements = Object.freeze(patches.map((artifact, patchIndex) => Object.freeze({
    patchIndex,
    artifactId: artifact.id,
    artifactKey: artifact.key,
    interval: artifact.interval,
    axialStartIndex: axialOffsets[patchIndex],
    axialEndIndex: axialOffsets[patchIndex + 1],
    axialSegments: patchAxialSegments[patchIndex],
  })));
  const boundaryFractions = Object.freeze([
    patches[0].startBoundary.fraction,
    ...patches.map((patch) => patch.endBoundary.fraction),
  ]);
  const layoutIdentity = {
    featureId: certificate.id,
    certificateRevision: certificate.revision ?? 0,
    certificateSignature: certificate.signature,
    patchCount,
    boundaryFractions,
    patchAxialSegments,
    axialOffsets,
    totalAxialSegments,
    angularSegments,
    axialDistribution,
    layoutRevision,
  };
  const layout = Object.freeze({
    schema: 'pml-curved-feature-patch-layout-v1',
    id: 'layout:' + certificate.id + ':' + hashJson(layoutIdentity),
    layoutRevision,
    patchCount,
    boundaryFractions,
    patchAxialSegments,
    axialOffsets: Object.freeze(axialOffsets),
    totalAxialSegments,
    angularSegments,
    axialDistribution,
    layoutSignature: hashJson(layoutIdentity),
    layoutSignatureAlgorithm: 'fnv1a32-diagnostic-only',
  });

  const positions = new Float32Array(patches.reduce((sum, patch) => sum + patch.positions.length, 0));
  const triangleSurfaceIds = [];
  let cursor = 0;
  for (const patch of patches) {
    positions.set(patch.positions, cursor);
    cursor += patch.positions.length;
    triangleSurfaceIds.push(...patch.triangleSurfaceIds);
  }
  const manifestIdentity = {
    layoutSignature: layout.layoutSignature,
    artifactKeys: patches.map((patch) => patch.key),
  };
  return Object.freeze({
    schema: PATCH_ASSEMBLY_SCHEMA,
    id: 'assembly:' + certificate.id + ':' + hashJson(manifestIdentity),
    certificateId: certificate.id,
    certificateRevision: certificate.revision ?? 0,
    certificateSignature: certificate.signature,
    patches: Object.freeze(patches),
    placements,
    layout,
    positions,
    triangleSurfaceIds: Object.freeze(triangleSurfaceIds),
    triangleCount: triangleSurfaceIds.length,
    metadata: Object.freeze({
      axialSegments: totalAxialSegments,
      patchAxialSegments,
      angularSegments,
      axialDistribution,
      patchCount,
      layoutRevision,
    }),
    bufferOwnership: 'assembly-owned; consumers must not mutate; publication must copy',
  });
};
