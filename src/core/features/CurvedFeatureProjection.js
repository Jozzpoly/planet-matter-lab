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

const triangleNormal = (a, b, c) => cross(subtract(b, a), subtract(c, a));
const triangleCentre = (a, b, c) => scale(add(add(a, b), c), 1 / 3);

// Empirical bounded blend: 85% cosine rim clustering and 15% uniform spacing.
// The uniform component prevents near-zero axial intervals and extremely skinny faces.
const COSINE_RIM_REFINEMENT_BLEND = 0.85;

const appendTriangle = (positions, surfaceIds, surfaceId, a, b, c, expectedNormal) => {
  let second = b;
  let third = c;
  const normal = triangleNormal(a, second, third);
  if (magnitude(normal) <= 1e-12) throw new Error('Curved feature projection produced a degenerate triangle.');
  if (dot(normal, expectedNormal) < 0) [second, third] = [third, second];
  positions.push(
    a.x, a.y, a.z,
    second.x, second.y, second.z,
    third.x, third.y, third.z,
  );
  surfaceIds.push(surfaceId);
};

/**
 * Analytic boundary reference for the experimental sphere-minus-coaxial-cylinder
 * curved-feature certificate. It creates the spherical host band and the inner
 * cylindrical bore wall, joined along the certificate's two exact rim circles.
 *
 * This is a bounded reference projection, not a sampled-field extractor,
 * adaptive LOD implementation, or matter-ownership transaction.
 */
export const extractSphereCylinderFeatureMesh = (certificate, options = {}) => {
  if (certificate?.schema !== 'pml-curved-feature-certificate-v1-experimental'
    || certificate.host?.kind !== 'sphere'
    || certificate.bore?.kind !== 'infinite-cylinder'
    || certificate.rims?.length !== 2) {
    throw new Error('A sphere-cylinder curved feature certificate v1 is required.');
  }
  const axialSegments = options.axialSegments ?? 32;
  const angularSegments = options.angularSegments ?? 64;
  const axialDistribution = options.axialDistribution ?? 'uniform';
  if (!Number.isInteger(axialSegments) || axialSegments < 2 || axialSegments > 512) {
    throw new Error('axialSegments must be an integer from 2 to 512.');
  }
  if (!Number.isInteger(angularSegments) || angularSegments < 8 || angularSegments > 2048) {
    throw new Error('angularSegments must be an integer from 8 to 2048.');
  }
  if (!['uniform', 'cosine-end-refined'].includes(axialDistribution)) {
    throw new Error('axialDistribution must be uniform or cosine-end-refined.');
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

  const basisU = plusRim.basisU;
  const basisV = plusRim.basisV;
  const sphereRings = [];
  const boreRings = [];

  for (let axialIndex = 0; axialIndex <= axialSegments; axialIndex += 1) {
    const u = axialIndex / axialSegments;
    const uniformT = -halfLength + 2 * halfLength * u;
    const cosineT = -halfLength * Math.cos(Math.PI * u);
    const t = axialDistribution === 'cosine-end-refined'
      ? uniformT * (1 - COSINE_RIM_REFINEMENT_BLEND) + cosineT * COSINE_RIM_REFINEMENT_BLEND
      : uniformT;
    const atRim = axialIndex === 0 || axialIndex === axialSegments;
    const sphereSectionRadius = atRim
      ? boreRadius
      : Math.sqrt(Math.max(0, hostRadius ** 2 - t ** 2));
    const axisCentre = add(center, scale(axisDirection, t));
    const sphereRing = [];
    const boreRing = [];

    for (let angleIndex = 0; angleIndex < angularSegments; angleIndex += 1) {
      const angle = angleIndex / angularSegments * Math.PI * 2;
      const radialUnit = add(scale(basisU, Math.cos(angle)), scale(basisV, Math.sin(angle)));
      sphereRing.push(add(axisCentre, scale(radialUnit, sphereSectionRadius)));
      boreRing.push(add(axisCentre, scale(radialUnit, boreRadius)));
    }
    sphereRings.push(sphereRing);
    boreRings.push(boreRing);
  }

  const positions = [];
  const triangleSurfaceIds = [];

  // Sphere exterior band: outward-facing triangles. Its two boundary rings
  // are the exact host/cylinder intersection curves owned by the certificate.
  for (let axialIndex = 0; axialIndex < axialSegments; axialIndex += 1) {
    for (let angleIndex = 0; angleIndex < angularSegments; angleIndex += 1) {
      const nextAngle = (angleIndex + 1) % angularSegments;
      const a = sphereRings[axialIndex][angleIndex];
      const b = sphereRings[axialIndex + 1][angleIndex];
      const c = sphereRings[axialIndex + 1][nextAngle];
      const d = sphereRings[axialIndex][nextAngle];
      const expectedFirst = normalize(subtract(triangleCentre(a, b, c), center));
      const expectedSecond = normalize(subtract(triangleCentre(a, d, c), center));
      appendTriangle(positions, triangleSurfaceIds, hostSurfaceId, a, b, c, expectedFirst);
      appendTriangle(positions, triangleSurfaceIds, hostSurfaceId, a, d, c, expectedSecond);
    }
  }

  // Bore interior: normals point from retained material into the void.
  for (let axialIndex = 0; axialIndex < axialSegments; axialIndex += 1) {
    for (let angleIndex = 0; angleIndex < angularSegments; angleIndex += 1) {
      const nextAngle = (angleIndex + 1) % angularSegments;
      const a = boreRings[axialIndex][angleIndex];
      const b = boreRings[axialIndex + 1][angleIndex];
      const c = boreRings[axialIndex + 1][nextAngle];
      const d = boreRings[axialIndex][nextAngle];
      const centreFirst = triangleCentre(a, b, c);
      const centreSecond = triangleCentre(a, d, c);
      const radialFirst = subtract(centreFirst, add(axisPoint, scale(axisDirection, dot(subtract(centreFirst, axisPoint), axisDirection))));
      const radialSecond = subtract(centreSecond, add(axisPoint, scale(axisDirection, dot(subtract(centreSecond, axisPoint), axisDirection))));
      appendTriangle(positions, triangleSurfaceIds, boreSurfaceId, a, b, c, scale(normalize(radialFirst), -1));
      appendTriangle(positions, triangleSurfaceIds, boreSurfaceId, a, d, c, scale(normalize(radialSecond), -1));
    }
  }

  return Object.freeze({
    positions: new Float32Array(positions),
    triangleSurfaceIds: Object.freeze(triangleSurfaceIds),
    triangleCount: triangleSurfaceIds.length,
    certificateId: certificate.id,
    certificateSignature: certificate.signature,
    metadata: Object.freeze({
      method: 'analytic-sphere-cylinder-boundary-v1',
      axialSegments,
      angularSegments,
      axialDistribution,
      hostSurfaceId,
      boreSurfaceId,
      rimIds: Object.freeze([minusRim.id, plusRim.id]),
    }),
  });
};
