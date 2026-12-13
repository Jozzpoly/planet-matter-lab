// @ts-check

const length = (v) => Math.hypot(v[0], v[1], v[2]);
const add = (a, b) => a.map((value, index) => value + b[index]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (v, amount) => v.map((value) => value * amount);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v) => {
  const magnitude = length(v);
  if (!(magnitude > 1e-10) || !Number.isFinite(magnitude)) {
    throw new Error('Camera basis vector must be non-zero and finite.');
  }
  return scale(v, 1 / magnitude);
};
const finiteVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite coordinates.`);
  }
  return [...value];
};

const validCameraState = (state, metadata) => {
  if (!state || !metadata || !(metadata.planetRadius > 0) || !Number.isFinite(metadata.planetRadius)) return false;
  const target = state.target;
  const values = [state.yaw, state.pitch, state.distance, ...(Array.isArray(target) ? target : [])];
  if (values.length !== 6 || !values.every(Number.isFinite)) return false;
  const radius = metadata.planetRadius;
  return Math.abs(state.yaw) <= 1e6
    && state.pitch >= -1.53 && state.pitch <= 1.53
    && state.distance >= 0.35 && state.distance <= radius * 10
    && target.every((value) => Math.abs(value) <= radius * 10);
};

/**
 * Parses the six bounded orbit-camera values used by PlanetVolumeViewport.
 * Invalid or incomplete URL state is rejected atomically by returning null.
 */
export const parseCaveCameraState = (encoded, metadata) => {
  if (typeof encoded !== 'string' || !encoded.length) return null;
  const parts = encoded.split(',');
  if (parts.length !== 6 || parts.some((part) => !part.trim().length)) return null;
  const [yaw, pitch, distance, x, y, z] = parts.map(Number);
  const state = { yaw, pitch, distance, target: [x, y, z] };
  if (!validCameraState(state, metadata)) return null;
  return Object.freeze({
    yaw,
    pitch,
    distance,
    target: Object.freeze([...state.target]),
  });
};

/** Serializes a validated orbit-camera state without lossy decimal rounding. */
export const serializeCaveCameraState = (state, metadata) => {
  if (!validCameraState(state, metadata)) {
    throw new Error('CAVE-001 camera state is outside the supported URL contract.');
  }
  return [
    state.yaw,
    state.pitch,
    state.distance,
    ...state.target,
  ].map((value) => String(value)).join(',');
};

/**
 * Returns named, reproducible orbit-camera positions for the bounded CAVE-001
 * specimen. These presets describe presentation only; they do not alter world
 * geometry, sampling, query semantics, or camera controls after boot.
 */
export const createCaveCameraPreset = (metadata, preset = 'entrance') => {
  if (!metadata || !(metadata.planetRadius > 0) || !Number.isFinite(metadata.planetRadius)
    || !(metadata.chamberRadius > 0) || !Number.isFinite(metadata.chamberRadius)) {
    throw new Error('Valid CAVE-001 camera metadata is required.');
  }
  const radial = finiteVector(metadata.radialDirection, 'Radial direction');
  const chamberCenter = finiteVector(metadata.chamberCenter, 'Chamber centre');
  const radialLength = length(radial);
  if (!(radialLength > 1e-10)) throw new Error('Radial direction must be non-zero.');
  const direction = scale(radial, 1 / radialLength);
  // The reference radial profile is defined by radialDirection. A bent
  // candidate may override that axis with the actual final passage segment.
  const usesRadialEntrance = metadata.geometryProfile === 'radial-chamber-v0';
  const entranceDirection = usesRadialEntrance
    ? direction
    : normalize(finiteVector(metadata.entranceDirection ?? direction, 'Entrance direction'));
  const entranceSurfaceCenter = usesRadialEntrance
    ? scale(direction, metadata.planetRadius)
    : finiteVector(
      metadata.entranceSurfaceCenter ?? scale(entranceDirection, metadata.planetRadius),
      'Entrance surface centre',
    );
  const entranceReferenceUp = Math.abs(entranceDirection[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const entranceRight = normalize(cross(entranceReferenceUp, entranceDirection));
  const entranceUp = normalize(cross(entranceDirection, entranceRight));
  // A stable tangent frame lets every preset follow a rotated cave placement.
  const referenceUp = Math.abs(direction[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const right = normalize(cross(referenceUp, direction));
  const tangentUp = normalize(cross(direction, right));
  let position;
  let target;

  if (preset === 'exterior') {
    // Keep the entrance on the camera-facing hemisphere even when the cave
    // specimen is rotated in world space. World-up fixes the orbit's roll.
    const viewDirection = normalize(add(
      entranceDirection,
      add(scale(entranceRight, 0.30), scale(entranceUp, 0.14)),
    ));
    target = [0, 0, 0];
    position = scale(viewDirection, metadata.planetRadius * 2.5);
  } else if (preset === 'entrance') {
    // Approach the mouth obliquely: the sightline still crosses the shell
    // inside the aperture, but the camera can see its rim and surrounding
    // planetary surface instead of looking straight down the passage axis.
    target = subtract(entranceSurfaceCenter, scale(entranceDirection, 0.25));
    position = add(
      scale(entranceDirection, metadata.planetRadius + 2.8),
      scale(entranceRight, 1.25),
    );
  } else if (preset === 'chamber') {
    // Look across the room at its inner wall, not down the radial passage.
    // The target stays inside the chamber but off the passage axis so the
    // central view ray intersects a useful interior surface.
    position = add(
      subtract(chamberCenter, scale(direction, 0.35)),
      scale(right, -0.65),
    );
    target = add(
      add(chamberCenter, scale(direction, 0.65)),
      scale(right, -0.65),
    );
  } else {
    throw new Error(`Unsupported CAVE-001 camera preset: ${preset}`);
  }

  return Object.freeze({
    preset,
    position: Object.freeze(position),
    target: Object.freeze(target),
  });
};
