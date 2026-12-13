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

/**
 * Build a small spatial hierarchy over the passage polyline. It belongs to
 * the analytic geometry backend: callers still see only the field sampler.
 * Every leaf contains at most four exact line segments.
 */
const buildPassageSegmentTree = (points) => {
  const segments = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    segments.push({
      start,
      end,
      min: start.map((value, axis) => Math.min(value, end[axis])),
      max: start.map((value, axis) => Math.max(value, end[axis])),
      centroid: start.map((value, axis) => (value + end[axis]) * 0.5),
    });
  }

  const build = (items) => {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const segment of items) {
      for (let axis = 0; axis < 3; axis += 1) {
        min[axis] = Math.min(min[axis], segment.min[axis]);
        max[axis] = Math.max(max[axis], segment.max[axis]);
      }
    }
    const node = { min, max, left: null, right: null, segments: null };
    if (items.length <= 4) {
      node.segments = items;
      return node;
    }
    const extents = max.map((value, axis) => value - min[axis]);
    const axis = extents.indexOf(Math.max(...extents));
    items.sort((a, b) => a.centroid[axis] - b.centroid[axis]);
    const middle = Math.floor(items.length / 2);
    node.left = build(items.slice(0, middle));
    node.right = build(items.slice(middle));
    return node;
  };

  return build(segments);
};

const pointToBoundsDistanceSquared = (point, bounds) => {
  let distanceSquared = 0;
  for (let axis = 0; axis < 3; axis += 1) {
    const coordinate = point[axis];
    const delta = coordinate < bounds.min[axis]
      ? bounds.min[axis] - coordinate
      : coordinate > bounds.max[axis]
        ? coordinate - bounds.max[axis]
        : 0;
    distanceSquared += delta * delta;
  }
  return distanceSquared;
};

/**
 * Exact distance to the authored polyline's capsule union. Branch-and-bound
 * skips segments whose bounds cannot beat the closest known segment. At an
 * unresolved nearest-feature tie the scalar value stays valid, but the
 * derivative is explicitly withheld.
 */
const samplePassageTube = (point, tree, radius) => {
  const state = {
    distanceSquared: Infinity,
    gradientX: 0,
    gradientY: 0,
    gradientZ: 0,
    gradientAmbiguous: false,
  };
  const px = point[0], py = point[1], pz = point[2];

  const visit = (node) => {
    const lowerBound = pointToBoundsDistanceSquared(point, node);
    const tolerance = Number.isFinite(state.distanceSquared)
      ? 64 * Number.EPSILON * Math.max(1, state.distanceSquared)
      : 0;
    if (lowerBound > state.distanceSquared + tolerance) return;

    if (node.segments) {
      for (const segment of node.segments) {
        const ax = segment.start[0], ay = segment.start[1], az = segment.start[2];
        const dx = segment.end[0] - ax;
        const dy = segment.end[1] - ay;
        const dz = segment.end[2] - az;
        const denominator = dx * dx + dy * dy + dz * dz;
        const amount = clamp(((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / denominator, 0, 1);
        const vx = px - (ax + dx * amount);
        const vy = py - (ay + dy * amount);
        const vz = pz - (az + dz * amount);
        const distanceSquared = vx * vx + vy * vy + vz * vz;
        const tieTolerance = Number.isFinite(state.distanceSquared)
          ? 64 * Number.EPSILON * Math.max(1, state.distanceSquared, distanceSquared)
          : 0;

        if (!Number.isFinite(state.distanceSquared) || distanceSquared < state.distanceSquared - tieTolerance) {
          state.distanceSquared = distanceSquared;
          state.gradientX = vx;
          state.gradientY = vy;
          state.gradientZ = vz;
          state.gradientAmbiguous = false;
        } else if (Math.abs(distanceSquared - state.distanceSquared) <= tieTolerance) {
          const priorLength = Math.sqrt(state.distanceSquared);
          const nextLength = Math.sqrt(distanceSquared);
          if (priorLength > 1e-10 && nextLength > 1e-10) {
            const alignment = (state.gradientX * vx + state.gradientY * vy + state.gradientZ * vz)
              / (priorLength * nextLength);
            if (alignment < 1 - 1e-8) state.gradientAmbiguous = true;
          }
        }
      }
      return;
    }

    const leftDistance = pointToBoundsDistanceSquared(point, node.left);
    const rightDistance = pointToBoundsDistanceSquared(point, node.right);
    const canVisit = (distance) => distance <= state.distanceSquared
      + (Number.isFinite(state.distanceSquared)
        ? 64 * Number.EPSILON * Math.max(1, state.distanceSquared)
        : 0);
    if (leftDistance <= rightDistance) {
      if (canVisit(leftDistance)) visit(node.left);
      if (canVisit(rightDistance)) visit(node.right);
    } else {
      if (canVisit(rightDistance)) visit(node.right);
      if (canVisit(leftDistance)) visit(node.left);
    }
  };

  visit(tree);
  const distance = Math.sqrt(state.distanceSquared);
  const value = distance - radius;
  if (distance <= 1e-10) return unresolved(value, 'unresolved-passage-axis');
  if (state.gradientAmbiguous) return unresolved(value, 'unresolved-passage-feature-tie');
  return {
    value,
    gradient: [state.gradientX / distance, state.gradientY / distance, state.gradientZ / distance],
    gradientStatus: 'resolved',
  };
};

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
  const passageTree = passagePathProfile === 'planetary-ascent-v2'
    ? buildPassageSegmentTree(passagePoints)
    : null;

  const sampleCaveVoid = (point) => {
    const local = roundedBox(localCoordinates(point), chamberHalfExtents, chamberCornerRadius);
    const localWorld = { ...local, gradient: local.gradient ? transformGradient(local.gradient) : null };
    if (passageTree) {
      return smoothMinimum(localWorld, samplePassageTube(point, passageTree, passageRadius), unionBlend);
    }
    const first = capsule(point, passagePoints[0], passagePoints[1], passageRadius);
    const second = capsule(point, passagePoints[2], passagePoints[1], passageRadius);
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
      ? 'host-sphere-minus-rounded-room-and-bvh-accelerated-polyline-tube'
      : 'host-sphere-minus-smooth-union-of-rounded-room-and-two-bent-capsule-segments',
    gradientContract: 'analytic-on-resolved-active-features; explicit-unresolved-on-feature-ties',
    gravityCaveat: 'No gravity field is defined by this geometry function.',
  });

  return Object.freeze({ metadata, sampleDetailed, sample: (point) => sampleDetailed(point).value });
};
