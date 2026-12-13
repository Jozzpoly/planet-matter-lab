const axes = ['x', 'y', 'z'];
const EPSILON = 1e-10;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const scale = (v, s) => [v[0] * s, v[1] * s, v[2] * s];
const normalizeOrNull = (v) => {
  const magnitude = length(v);
  return magnitude > EPSILON ? scale(v, 1 / magnitude) : null;
};
const vector = (value, name) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${name} must contain three finite coordinates.`);
  }
  return [...value];
};

/**
 * Creates a bounded analytic truth source for a spherical planet with one
 * off-centre spherical chamber and a finite capsule-shaped entrance passage.
 * Positive values are air; negative values are solid. The composition is a
 * signed implicit function, not an exact Euclidean signed-distance function.
 */
export const createCavePlanetTruth = (options) => {
  const planetRadius = options?.planetRadius;
  const chamberCenter = vector(options?.chamberCenter, 'Chamber centre');
  const passageStart = vector(options?.passageStart, 'Passage start');
  const passageEnd = vector(options?.passageEnd, 'Passage end');
  const chamberRadius = options?.chamberRadius;
  const passageRadius = options?.passageRadius;

  if (!(planetRadius > 0) || !Number.isFinite(planetRadius)) throw new Error('Planet radius must be finite and positive.');
  if (!(chamberRadius > 0) || !Number.isFinite(chamberRadius)) throw new Error('Chamber radius must be finite and positive.');
  if (!(passageRadius > 0) || !Number.isFinite(passageRadius)) throw new Error('Passage radius must be finite and positive.');
  if (length(chamberCenter) + chamberRadius >= planetRadius) throw new Error('The cave chamber must remain inside the planet shell.');

  const segment = sub(passageEnd, passageStart);
  const segmentLengthSquared = dot(segment, segment);
  if (!(segmentLengthSquared > 1e-12)) throw new Error('The entrance passage must have non-zero length.');
  if (length(sub(passageStart, chamberCenter)) > chamberRadius + passageRadius) {
    throw new Error('The entrance passage must intersect the cave chamber.');
  }
  if (length(passageEnd) <= planetRadius + passageRadius) {
    throw new Error('The entrance passage must extend beyond the planetary surface.');
  }

  const frozenCenter = Object.freeze(chamberCenter);
  const frozenStart = Object.freeze(passageStart);
  const frozenEnd = Object.freeze(passageEnd);
  const metadata = Object.freeze({
    truthId: 'sphere-with-off-centre-cave-v0',
    planetRadius,
    chamberCenter: frozenCenter,
    chamberRadius,
    passageStart: frozenStart,
    passageEnd: frozenEnd,
    passageRadius,
    valueSemantics: 'signed-implicit-not-distance',
    signConvention: 'positive-air-negative-solid',
    caveComposition: 'sphere-minus-spherical-chamber-and-capsule-passage',
    gradientContract: 'exact-on-smooth-active-primitive; unresolved-at-degenerate-or-csg-tie',
    gravityCaveat: 'No gravity field is defined by this geometry function.',
  });

  const sampleDetailed = (point) => {
    if (!point || !axes.every((axis) => Number.isFinite(point[axis]))) {
      throw new Error('Cave truth sample must contain three finite coordinates.');
    }
    const p = [point.x, point.y, point.z];
    const hostVector = p;
    const hostLength = length(hostVector);
    const host = {
      value: hostLength - planetRadius,
      gradient: normalizeOrNull(hostVector),
    };
    const chamberVector = sub(p, chamberCenter);
    const chamberLength = length(chamberVector);
    const chamber = {
      value: chamberLength - chamberRadius,
      gradient: normalizeOrNull(chamberVector),
    };
    const fromStart = sub(p, passageStart);
    const t = clamp(dot(fromStart, segment) / segmentLengthSquared, 0, 1);
    const closest = [
      passageStart[0] + segment[0] * t,
      passageStart[1] + segment[1] * t,
      passageStart[2] + segment[2] * t,
    ];
    const passageVector = sub(p, closest);
    const passageLength = length(passageVector);
    const passage = {
      value: passageLength - passageRadius,
      gradient: normalizeOrNull(passageVector),
    };

    const isVoidTie = Math.abs(chamber.value - passage.value) <= EPSILON;
    const activeVoid = chamber.value <= passage.value ? chamber : passage;
    const caveComplement = {
      value: -activeVoid.value,
      gradient: !isVoidTie && activeVoid.gradient ? scale(activeVoid.gradient, -1) : null,
    };
    const isCsgTie = Math.abs(host.value - caveComplement.value) <= EPSILON;
    const active = host.value >= caveComplement.value ? host : caveComplement;
    const gradient = isVoidTie || isCsgTie ? null : active.gradient;
    return Object.freeze({
      value: Math.max(host.value, caveComplement.value),
      gradient: gradient ? Object.freeze(gradient) : null,
      gradientStatus: isVoidTie || isCsgTie ? 'unresolved-csg-tie' : gradient ? 'resolved' : 'unresolved-degenerate-primitive',
      activeBoundary: host.value > caveComplement.value ? 'planet-exterior' : 'cave-interior',
    });
  };

  const sample = (point) => sampleDetailed(point).value;
  return Object.freeze({ metadata, sample, sampleDetailed });
};
