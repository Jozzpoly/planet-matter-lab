// @ts-check

const length = (v) => Math.hypot(v[0], v[1], v[2]);
const add = (a, b) => a.map((value, index) => value + b[index]);
const subtract = (a, b) => a.map((value, index) => value - b[index]);
const scale = (v, amount) => v.map((value) => value * amount);
const finiteVector = (value, label) => {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    throw new Error(`${label} must contain three finite coordinates.`);
  }
  return [...value];
};

/**
 * Returns named, reproducible orbit-camera positions for the bounded CAVE-001
 * specimen. These presets describe presentation only; they do not alter world
 * geometry, sampling, query semantics, or camera controls after boot.
 */
export const createCaveCameraPreset = (metadata, preset = 'entrance') => {
  if (!metadata || !(metadata.planetRadius > 0) || !(metadata.chamberRadius > 0)) {
    throw new Error('Valid CAVE-001 camera metadata is required.');
  }
  const radial = finiteVector(metadata.radialDirection, 'Radial direction');
  const chamberCenter = finiteVector(metadata.chamberCenter, 'Chamber centre');
  const radialLength = length(radial);
  if (!(radialLength > 1e-10)) throw new Error('Radial direction must be non-zero.');
  const direction = scale(radial, 1 / radialLength);
  let position;
  let target;

  if (preset === 'exterior') {
    const yaw = 0.78;
    const pitch = 0.26;
    const distance = metadata.planetRadius * 2.5;
    const cp = Math.cos(pitch);
    target = [0, 0, 0];
    position = [
      Math.sin(yaw) * cp * distance,
      Math.sin(pitch) * distance,
      Math.cos(yaw) * cp * distance,
    ];
  } else if (preset === 'entrance') {
    // Look down the single radial entrance from outside the planetary shell.
    target = scale(direction, metadata.planetRadius - 0.25);
    position = scale(direction, metadata.planetRadius + 2.8);
  } else if (preset === 'chamber') {
    // Start inside the chamber and look outward toward its only entrance.
    position = subtract(chamberCenter, scale(direction, 0.55));
    target = add(chamberCenter, scale(direction, 0.90));
  } else {
    throw new Error(`Unsupported CAVE-001 camera preset: ${preset}`);
  }

  return Object.freeze({
    preset,
    position: Object.freeze(position),
    target: Object.freeze(target),
  });
};
