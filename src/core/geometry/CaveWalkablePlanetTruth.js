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

  const passagePathProfile = options.passagePathProfile ?? 'bent-entry-v1';
  if (!['bent-entry-v1', 'planetary-ascent-v2'].includes(passagePathProfile)) {
    throw new Error(`Unsupported cave passage path profile: ${passagePathProfile}`);
  }
  let passageSweepAngle = null;
  let passagePoints;
  if (passagePathProfile === 'planetary-ascent-v2') {
    passageSweepAngle = options.passageSweepAngle ?? 4.8;
    const pointCount = options.passagePointCount ?? 65;
    const floorOffset = -(chamberHalfExtents[2] + chamberCornerRadius);
    const startRadius = length(center) + floorOffset + passageRadius;
    const endRadius = planetRadius + passageRadius + 0.5;
    if (!(passageSweepAngle > Math.PI && passageSweepAngle < Math.PI * 2)
      || !Number.isFinite(passageSweepAngle)
      || !Number.isInteger(pointCount) || pointCount < 17 || pointCount > 129) {
      throw new Error('Planetary ascent requires a sweep angle in (PI, 2PI) and 17–129 path points.');
    }
    if (!(startRadius > passageRadius) || !(endRadius > planetRadius + passageRadius)) {
      throw new Error('Planetary ascent endpoints must leave the centre and clear the host shell.');
    }
    const startRadial = normalize(center, 'Planetary ascent start radial');
    const startTangent = normalize(
      sub(tangentUp, scale(startRadial, dot(tangentUp, startRadial))),
      'Planetary ascent start tangent',
    );
    passagePoints = Array.from({ length: pointCount }, (_, index) => {
      const t = index / (pointCount - 1);
      const eased = 3 * t * t - 2 * t * t * t;
      const theta = passageSweepAngle * t;
      const radius = startRadius + (endRadius - startRadius) * eased;
      const direction = add(scale(startRadial, Math.cos(theta)), scale(startTangent, Math.sin(theta)));
      return scale(direction, radius);
    });
  } else {
    passagePoints = [
      add(center, add(scale(radial, 0.75), scale(tangentUp, 0.06))),
      add(add(center, scale(radial, 1.15)), add(scale(right, 0.18), scale(tangentUp, 0.10))),
      add(add(scale(radial, planetRadius + 0.58), scale(right, 0.62)), scale(tangentUp, 0.48)),
    ];
  }
  if (length(passagePoints[1]) >= planetRadius - passageRadius) {
    throw new Error('The interior passage control point must remain inside the host shell.');
  }
  if (passagePathProfile === 'planetary-ascent-v2'
    && length(passagePoints[Math.floor((passagePoints.length - 1) * 0.5)]) >= planetRadius) {
    throw new Error('The middle of the planetary ascent must remain inside the host shell.');
  }
  if (length(passagePoints.at(-1)) <= planetRadius + passageRadius) {
    throw new Error('The passage endpoint must clear the host shell by its radius.');
  }

  // The surface aperture is lateral to the room's radial axis. Compute its
  // actual shell crossing for camera targeting and later entrance tools.
  let entranceSurfaceCenter = null;
  let entranceSegmentIndex = -1;
  for (let index = 0; index < passagePoints.length - 1; index += 1) {
    const segmentStart = passagePoints[index];
    const segment = sub(passagePoints[index + 1], segmentStart);
    if (length(segmentStart) > planetRadius || length(passagePoints[index + 1]) < planetRadius) continue;
    const a = dot(segment, segment);
    const b = 2 * dot(segmentStart, segment);
    const c = dot(segmentStart, segmentStart) - planetRadius ** 2;
    const discriminant = b * b - 4 * a * c;
    if (!(discriminant >= 0) || !Number.isFinite(discriminant)) continue;
    const root = Math.sqrt(discriminant);
    const t = [(-b - root) / (2 * a), (-b + root) / (2 * a)]
      .find((value) => value >= 0 && value <= 1);
    if (t !== undefined) {
      entranceSurfaceCenter = add(segmentStart, scale(segment, t));
      entranceSegmentIndex = index;
      break;
    }
  }
  if (!entranceSurfaceCenter) throw new Error('The passage centreline must cross the planetary shell.');
  const entranceDirection = normalize(entranceSurfaceCenter, 'Entrance surface direction');

  let passagePathLength = 0;
  for (let index = 0; index < entranceSegmentIndex; index += 1) {
    passagePathLength += length(sub(passagePoints[index + 1], passagePoints[index]));
  }
  if (entranceSegmentIndex >= 0) {
    passagePathLength += length(sub(entranceSurfaceCenter, passagePoints[entranceSegmentIndex]));
  }
  let passageMaximumGradeRadians = null;
  if (passagePathProfile === 'planetary-ascent-v2') {
    const startRadius = length(center) - (chamberHalfExtents[2] + chamberCornerRadius) + passageRadius;
    const endRadius = planetRadius + passageRadius + 0.5;
    passageMaximumGradeRadians = 0;
    for (let index = 0; index <= 1024; index += 1) {
      const t = index / 1024;
      const radius = startRadius + (endRadius - startRadius) * (3 * t * t - 2 * t * t * t);
      const radialRate = (endRadius - startRadius) * 6 * t * (1 - t) / passageSweepAngle;
      passageMaximumGradeRadians = Math.max(passageMaximumGradeRadians, Math.atan2(radialRate, radius));
    }
  }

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
    let passage = capsule(point, passagePoints[0], passagePoints[1], passageRadius);
    for (let index = 1; index < passagePoints.length - 1; index += 1) {
      const segment = capsule(point, passagePoints[index], passagePoints[index + 1], passageRadius);
      passage = smoothMinimum(passage, segment, unionBlend);
    }
    return smoothMinimum(localWorld, passage, unionBlend);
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
    truthId: passagePathProfile === 'planetary-ascent-v2'
      ? 'sphere-with-rounded-room-and-planetary-ascent-v2'
      : 'sphere-with-rounded-walkable-cave-and-bent-passage-v1',
    geometryProfile: passagePathProfile === 'planetary-ascent-v2'
      ? 'rounded-room-planetary-ascent-v2'
      : 'rounded-room-bent-passage-experiment-v1',
    planetRadius,
    chamberCenter: frozenVector(center),
    chamberHalfExtents: frozenVector(chamberHalfExtents),
    chamberCornerRadius,
    chamberBoundingRadius,
    passagePoints: Object.freeze(passagePoints.map(frozenVector)),
    passagePathProfile,
    passageSweepAngle,
    passagePathLength,
    passageMaximumGradeRadians,
    entranceSurfaceCenter: frozenVector(entranceSurfaceCenter),
    entranceDirection: frozenVector(entranceDirection),
    passageRadius,
    radialDirection: frozenVector(radial),
    tangentRight: frozenVector(right),
    tangentUp: frozenVector(tangentUp),
    valueSemantics: 'signed-implicit-not-distance',
    signConvention: 'positive-air-negative-solid',
    caveComposition: passagePathProfile === 'planetary-ascent-v2'
      ? `host-sphere-minus-rounded-room-and-smooth-union-of-${passagePoints.length - 1}-curved-passage-capsule-segments`
      : 'host-sphere-minus-smooth-union-of-rounded-room-and-two-bent-capsule-segments',
    gradientContract: 'analytic-on-resolved-active-features; explicit-unresolved-on-feature-ties',
    gravityCaveat: 'No gravity field is defined by this geometry function.',
  });

  return Object.freeze({ metadata, sampleDetailed, sample: (point) => sampleDetailed(point).value });
};
