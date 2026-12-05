// @ts-check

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
  if (!Number.isInteger(axialSegments) || axialSegments < 2 || axialSegments > 512) {
    throw new Error('axialSegments must be an integer from 2 to 512.');
  }
  if (!Number.isInteger(angularSegments) || angularSegments < 8 || angularSegments > 2048) {
    throw new Error('angularSegments must be an integer from 8 to 2048.');
  }
  if (!['uniform', 'cosine-end-refined'].includes(axialDistribution)) {
    throw new Error('axialDistribution must be uniform or cosine-end-refined.');
  }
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
  validateOptions(axialSegments, angularSegments, axialDistribution);
  if (!Number.isInteger(patchCount) || patchCount < 1 || patchCount > axialSegments
    || axialSegments % patchCount !== 0) {
    throw new Error('patchCount must be a positive divisor of axialSegments.');
  }
  if (!Number.isInteger(patchIndex) || patchIndex < 0 || patchIndex >= patchCount) {
    throw new Error('patchIndex must identify an existing axial patch.');
  }

  const {
    center, hostRadius, hostSurfaceId, axisPoint, axisDirection,
    boreRadius, boreSurfaceId, plusRim, minusRim, halfLength,
  } = parameters;
  const startIndex = patchIndex * (axialSegments / patchCount);
  const endIndex = (patchIndex + 1) * (axialSegments / patchCount);
  const basisU = plusRim.basisU;
  const basisV = plusRim.basisV;
  const sphereRings = [];
  const boreRings = [];

  for (let axialIndex = startIndex; axialIndex <= endIndex; axialIndex += 1) {
    const u = axialIndex / axialSegments;
    const uniformT = -halfLength + 2 * halfLength * u;
    const cosineT = -halfLength * Math.cos(Math.PI * u);
    const t = axialDistribution === 'cosine-end-refined'
      ? uniformT * 0.15 + cosineT * 0.85
      : uniformT;
    const atRim = axialIndex === 0 || axialIndex === axialSegments;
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
  const triangleSurfaceIds = [];
  const append = (output, surfaceId, a, b, c, expectedNormal) => {
    let second = b;
    let third = c;
    const normal = cross(subtract(second, a), subtract(third, a));
    if (magnitude(normal) <= 1e-12) throw new Error('Curved feature patch produced a degenerate triangle.');
    if (dot(normal, expectedNormal) < 0) [second, third] = [third, second];
    output.push(a.x, a.y, a.z, second.x, second.y, second.z, third.x, third.y, third.z);
    triangleSurfaceIds.push(surfaceId);
  };

  for (let localAxial = 0; localAxial < endIndex - startIndex; localAxial += 1) {
    for (let angleIndex = 0; angleIndex < angularSegments; angleIndex += 1) {
      const nextAngle = (angleIndex + 1) % angularSegments;
      const a = sphereRings[localAxial].points[angleIndex];
      const b = sphereRings[localAxial + 1].points[angleIndex];
      const c = sphereRings[localAxial + 1].points[nextAngle];
      const d = sphereRings[localAxial].points[nextAngle];
      const hostExpectedFirst = normalize(subtract(scale(add(add(a, b), c), 1 / 3), center));
      const hostExpectedSecond = normalize(subtract(scale(add(add(a, d), c), 1 / 3), center));
      append(hostPositions, hostSurfaceId, a, b, c, hostExpectedFirst);
      append(hostPositions, hostSurfaceId, a, d, c, hostExpectedSecond);

      const ba = boreRings[localAxial].points[angleIndex];
      const bb = boreRings[localAxial + 1].points[angleIndex];
      const bc = boreRings[localAxial + 1].points[nextAngle];
      const bd = boreRings[localAxial].points[nextAngle];
      const boreExpectedFirst = scale(normalize(boreRings[localAxial].normals[angleIndex]), -1);
      const boreExpectedSecond = scale(normalize(boreRings[localAxial].normals[angleIndex]), -1);
      // The cylinder is parameterized around the axis; its outward normal points
      // into the void, opposite the radial vector. Correct using the triangle centre.
      const centreFirst = scale(add(add(ba, bb), bc), 1 / 3);
      const centreSecond = scale(add(add(ba, bd), bc), 1 / 3);
      const radialFirst = subtract(centreFirst, add(axisPoint, scale(axisDirection, dot(subtract(centreFirst, axisPoint), axisDirection))));
      const radialSecond = subtract(centreSecond, add(axisPoint, scale(axisDirection, dot(subtract(centreSecond, axisPoint), axisDirection))));
      append(borePositions, boreSurfaceId, ba, bb, bc, scale(normalize(radialFirst), -1));
      append(borePositions, boreSurfaceId, ba, bd, bc, scale(normalize(radialSecond), -1));
    }
  }

  const boundaryId = (index) => {
    if (index === 0) return minusRim.id;
    if (index === axialSegments) return plusRim.id;
    return `partition:${certificate.id}:axial-ring:${index}/${axialSegments}`;
  };
  const makeBoundary = (index, localIndex) => Object.freeze({
    id: boundaryId(index),
    axialIndex: index,
    hostPositions: new Float32Array(sphereRings[localIndex].points.flatMap((p) => [p.x, p.y, p.z])),
    borePositions: new Float32Array(boreRings[localIndex].points.flatMap((p) => [p.x, p.y, p.z])),
    hostNormals: new Float32Array(sphereRings[localIndex].normals.flatMap((p) => [p.x, p.y, p.z])),
    boreNormals: new Float32Array(boreRings[localIndex].normals.flatMap((p) => [p.x, p.y, p.z])),
  });
  const positions = new Float32Array([...hostPositions, ...borePositions]);
  const triangleIds = Object.freeze([
    ...triangleSurfaceIds.slice(0, hostPositions.length / 9),
    ...triangleSurfaceIds.slice(hostPositions.length / 9),
  ]);

  return Object.freeze({
    id: `patch:${certificate.id}:axial:${patchIndex}/${patchCount}`,
    certificateId: certificate.id,
    certificateSignature: certificate.signature,
    patchIndex,
    patchCount,
    axialStartIndex: startIndex,
    axialEndIndex: endIndex,
    startBoundary: makeBoundary(startIndex, 0),
    endBoundary: makeBoundary(endIndex, endIndex - startIndex),
    positions,
    triangleSurfaceIds: triangleIds,
    triangleCount: positions.length / 9,
    hostTriangleCount: hostPositions.length / 9,
    boreTriangleCount: borePositions.length / 9,
    metadata: Object.freeze({ axialSegments, angularSegments, axialDistribution }),
  });
};

/** Build all axial patches; adjacent patches must share identical boundary rings. */
export const extractSphereCylinderFeaturePatches = (certificate, options = {}) => {
  const axialSegments = options.axialSegments ?? 64;
  const angularSegments = options.angularSegments ?? 64;
  const axialDistribution = options.axialDistribution ?? 'cosine-end-refined';
  const patchCount = options.patchCount ?? 4;
  validateOptions(axialSegments, angularSegments, axialDistribution);
  if (!Number.isInteger(patchCount) || patchCount < 1 || patchCount > axialSegments
    || axialSegments % patchCount !== 0) {
    throw new Error('patchCount must be a positive divisor of axialSegments.');
  }
  const patches = Array.from({ length: patchCount }, (_, patchIndex) =>
    extractSphereCylinderFeaturePatch(certificate, {
      axialSegments,
      angularSegments,
      axialDistribution,
      patchCount,
      patchIndex,
    }),
  );
  const positions = new Float32Array(patches.reduce((sum, patch) => sum + patch.positions.length, 0));
  const triangleSurfaceIds = [];
  let cursor = 0;
  for (const patch of patches) {
    positions.set(patch.positions, cursor);
    cursor += patch.positions.length;
    triangleSurfaceIds.push(...patch.triangleSurfaceIds);
  }
  return Object.freeze({
    certificateId: certificate.id,
    certificateSignature: certificate.signature,
    patches: Object.freeze(patches),
    positions,
    triangleSurfaceIds: Object.freeze(triangleSurfaceIds),
    triangleCount: triangleSurfaceIds.length,
    metadata: Object.freeze({ axialSegments, angularSegments, axialDistribution, patchCount }),
  });
};
