// @ts-check

const EPSILON = 1e-10;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
const normalize = (v, label) => {
  const magnitude = length(v);
  if (!(magnitude > EPSILON) || !Number.isFinite(magnitude)) throw new Error(`${label} must be finite and non-zero.`);
  return scale(v, 1 / magnitude);
};
const frozenVector = (v) => Object.freeze([...v]);
const unresolved = (value, reason) => ({ value, gradient: null, gradientStatus: reason });

const roundedBox = (point, halfExtents, radius) => {
  const q = point.map((value, index) => Math.abs(value) - halfExtents[index]);
  const outside = q.map((value) => Math.max(value, 0));
  const outsideLength = length(outside);
  const inside = Math.min(Math.max(...q), 0);
  const value = outsideLength + inside - radius;
  if (outsideLength > EPSILON) {
    const gradient = outside.map((component, index) => component * Math.sign(point[index] || 1) / outsideLength);
    return { value, gradient, gradientStatus: 'resolved' };
  }
  const maximum = Math.max(...q);
  const activeAxes = q.map((component, index) => Math.abs(component - maximum) <= 1e-9 ? index : -1).filter((index) => index >= 0);
  if (activeAxes.length !== 1 || Math.abs(point[activeAxes[0]]) <= EPSILON) {
    return unresolved(value, 'unresolved-rounded-box-feature-tie');
  }
  const gradient = [0, 0, 0];
  const axis = activeAxes[0];
  gradient[axis] = Math.sign(point[axis]);
  return { value, gradient, gradientStatus: 'resolved' };
};

const capsule = (point, start, end, radius) => {
  const segment = sub(end, start);
  const lengthSquared = dot(segment, segment);
  const t = clamp(dot(sub(point, start), segment) / lengthSquared, 0, 1);
  const closest = add(start, scale(segment, t));
  const delta = sub(point, closest);
  const distance = length(delta);
  if (distance <= EPSILON) return unresolved(-radius, 'unresolved-capsule-axis');
  return { value: distance - radius, gradient: scale(delta, 1 / distance), gradientStatus: 'resolved' };
};

const smoothMinimum = (a, b, radius) => {
  const h = clamp(0.5 + 0.5 * (b.value - a.value) / radius, 0, 1);
  const value = b.value * (1 - h) + a.value * h - radius * h * (1 - h);
  if (!a.gradient || !b.gradient) {
    if (h >= 1 - EPSILON) return a.gradient ? { ...a, value } : unresolved(value, a.gradientStatus ?? 'unresolved-smooth-union-gradient');
    if (h <= EPSILON) return b.gradient ? { ...b, value } : unresolved(value, b.gradientStatus ?? 'unresolved-smooth-union-gradient');
    const reason = h >= 0.5 ? a.gradientStatus : b.gradientStatus;
    return unresolved(value, reason && reason !== 'resolved' ? reason : 'unresolved-smooth-union-gradient');
  }
  return {
    value,
    gradient: add(scale(a.gradient, h), scale(b.gradient, 1 - h)),
    gradientStatus: 'resolved',
  };
};

/**
 * Explicit alternate geometry for CAVE-001. This creates a rounded room and
 * a laterally bent two-segment entrance inside the same spherical host.
 * It remains a replaceable Inspect candidate, not matter authority, collision
 * authority, a controller contract, or the default radial-chamber profile.
 * The field is signed implicit (positive air), not an exact signed-distance field.
 */
export const createCaveWalkablePlanetTruth = (options = {}) => {
  const planetRadius = options.planetRadius ?? 10;
  const chamberDistance = options.chamberDistance ?? 6.6;
  const chamberCenter = options.chamberCenter;
  const radial = normalize(options.radialDirection ?? [3, 2, 6], 'Radial direction');
  const upReference = Math.abs(radial[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const right = normalize([
    upReference[1] * radial[2] - upReference[2] * radial[1],
    upReference[2] * radial[0] - upReference[0] * radial[2],
    upReference[0] * radial[1] - upReference[1] * radial[0],
  ], 'Cave tangent right');
  const tangentUp = normalize([
    radial[1] * right[2] - radial[2] * right[1],
    radial[2] * right[0] - radial[0] * right[2],
    radial[0] * right[1] - radial[1] * right[0],
  ], 'Cave tangent up');
  if (!(chamberDistance > 0) || !Number.isFinite(chamberDistance)) throw new Error('Chamber distance must be positive and finite.');
  const center = chamberCenter === undefined ? scale(radial, chamberDistance) : [...chamberCenter];
  if (!Array.isArray(center) || center.length !== 3 || !center.every(Number.isFinite)) {
    throw new Error('Chamber centre must contain three finite coordinates.');
  }
  const chamberHalfExtents = options.chamberHalfExtents ?? [1.75, 1.50, 1.35];
  const chamberCornerRadius = options.chamberCornerRadius ?? 0.28;
  const passageRadius = options.passageRadius ?? 0.5;
  const unionBlend = options.unionBlend ?? 0.16;

  if (!(planetRadius > 0) || !Number.isFinite(planetRadius)) throw new Error('Planet radius must be positive and finite.');
  if (!Array.isArray(chamberHalfExtents) || chamberHalfExtents.length !== 3
    || !chamberHalfExtents.every((value) => value > 0 && Number.isFinite(value))) {
    throw new Error('Chamber half-extents must contain three positive finite values.');
  }
  // The diagonal is required: max(halfExtent) would miss a corner breach.
  const chamberBoundingRadius = length(chamberHalfExtents) + chamberCornerRadius;
  const smoothUnionExpansionAllowance = unionBlend * 0.5;
  if (length(center) + chamberBoundingRadius + smoothUnionExpansionAllowance >= planetRadius - 1e-6) {
    throw new Error('The chamber bounding volume must remain inside the host shell.');
  }
  if (!(chamberCornerRadius > 0) || !Number.isFinite(chamberCornerRadius)
    || !(passageRadius > 0) || !Number.isFinite(passageRadius)
    || !(unionBlend > 0) || !Number.isFinite(unionBlend)) {
    throw new Error('Cave radii and smooth-union blend must be positive and finite.');
  }

  const passagePoints = [
    add(center, add(scale(radial, 0.75), scale(tangentUp, 0.06))),
    add(add(center, scale(radial, 1.15)), add(scale(right, 0.18), scale(tangentUp, 0.10))),
    add(add(scale(radial, planetRadius + 0.58), scale(right, 0.62)), scale(tangentUp, 0.48)),
  ];
  if (length(passagePoints[1]) >= planetRadius - passageRadius) {
    throw new Error('The interior passage control point must remain inside the host shell.');
  }
  if (length(passagePoints[2]) <= planetRadius + passageRadius) {
    throw new Error('The bent passage endpoint must clear the host shell by its radius.');
  }

  // The surface aperture is lateral to the room's radial axis. Compute its
  // actual shell crossing for camera targeting and later entrance tools.
  const exitSegment = sub(passagePoints[2], passagePoints[1]);
  const exitA = dot(exitSegment, exitSegment);
  const exitB = 2 * dot(passagePoints[1], exitSegment);
  const exitC = dot(passagePoints[1], passagePoints[1]) - planetRadius ** 2;
  const exitDiscriminant = exitB ** 2 - 4 * exitA * exitC;
  if (!(exitDiscriminant >= 0) || !Number.isFinite(exitDiscriminant)) {
    throw new Error('The bent passage centreline must intersect the planetary shell.');
  }
  const exitRoot = Math.sqrt(exitDiscriminant);
  const exitParameters = [
    (-exitB - exitRoot) / (2 * exitA),
    (-exitB + exitRoot) / (2 * exitA),
  ];
  const exitT = exitParameters.find((value) => value >= 0 && value <= 1);
  if (exitT === undefined) throw new Error('The bent passage centreline must cross the shell within its final segment.');
  const entranceSurfaceCenter = add(passagePoints[1], scale(exitSegment, exitT));
  const entranceDirection = normalize(entranceSurfaceCenter, 'Entrance surface direction');

  const localCoordinates = (point) => {
    const relative = sub(point, center);
    return [dot(relative, right), dot(relative, tangentUp), dot(relative, radial)];
  };
  const transformGradient = (gradient) => add(
    add(scale(right, gradient[0]), scale(tangentUp, gradient[1])),
    scale(radial, gradient[2]),
  );
  const sampleCaveVoid = (point) => {
    const local = roundedBox(localCoordinates(point), chamberHalfExtents, chamberCornerRadius);
    const localWorld = { ...local, gradient: local.gradient ? transformGradient(local.gradient) : null };
    const first = capsule(point, passagePoints[0], passagePoints[1], passageRadius);
    const second = capsule(point, passagePoints[1], passagePoints[2], passageRadius);
    return smoothMinimum(localWorld, smoothMinimum(first, second, unionBlend), unionBlend);
  };

  const sampleDetailed = (point) => {
    if (!point || !['x', 'y', 'z'].every((axis) => Number.isFinite(point[axis]))) {
      throw new Error('Cave truth sample must contain three finite coordinates.');
    }
    const p = [point.x, point.y, point.z];
    const radialDistance = length(p);
    const hostValue = radialDistance - planetRadius;
    const hostGradient = radialDistance > EPSILON ? scale(p, 1 / radialDistance) : null;
    const cave = sampleCaveVoid(p);
    const caveValue = -cave.value;
    const tie = Math.abs(hostValue - caveValue) <= 1e-9;
    const activeBoundary = hostValue >= caveValue ? 'planet-exterior' : 'cave-interior';
    const value = Math.max(hostValue, caveValue);
    if (tie) return Object.freeze({ value, gradient: null, gradientStatus: 'unresolved-host-cave-csg-tie', activeBoundary: 'host-cave-tie' });
    if (hostValue > caveValue) {
      return Object.freeze({
        value,
        gradient: hostGradient ? frozenVector(hostGradient) : null,
        gradientStatus: hostGradient ? 'resolved' : 'unresolved-host-centre',
        activeBoundary,
      });
    }
    const gradient = cave.gradient ? scale(cave.gradient, -1) : null;
    return Object.freeze({
      value,
      gradient: gradient ? frozenVector(gradient) : null,
      gradientStatus: gradient ? 'resolved' : cave.gradientStatus,
      activeBoundary,
    });
  };

  const metadata = Object.freeze({
    truthId: 'sphere-with-rounded-walkable-cave-and-bent-passage-v1',
    geometryProfile: 'rounded-room-bent-passage-experiment-v1',
    planetRadius,
    chamberCenter: frozenVector(center),
    chamberHalfExtents: frozenVector(chamberHalfExtents),
    chamberCornerRadius,
    chamberBoundingRadius,
    passagePoints: Object.freeze(passagePoints.map(frozenVector)),
    entranceSurfaceCenter: frozenVector(entranceSurfaceCenter),
    entranceDirection: frozenVector(entranceDirection),
    passageRadius,
    radialDirection: frozenVector(radial),
    tangentRight: frozenVector(right),
    tangentUp: frozenVector(tangentUp),
    valueSemantics: 'signed-implicit-not-distance',
    signConvention: 'positive-air-negative-solid',
    caveComposition: 'host-sphere-minus-smooth-union-of-rounded-room-and-two-bent-capsule-segments',
    gradientContract: 'analytic-on-resolved-active-features; explicit-unresolved-on-feature-ties',
    gravityCaveat: 'No gravity field is defined by this geometry function.',
  });

  return Object.freeze({ metadata, sampleDetailed, sample: (point) => sampleDetailed(point).value });
};
