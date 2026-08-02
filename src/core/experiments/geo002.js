// @ts-check

import { addVec3, crossVec3, distanceVec3, dotVec3, lengthVec3, normalizeVec3, scaleVec3, vec3 } from '../math/vec3.js';
import { hashJson } from '../reports/stableHash.js';

export const DEFAULT_GEO002_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'GEO-002',
  experimentVersion: 1,
  title: 'Great-circle closure',
  candidateId: 'analytic-great-circle',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'topology-amplifying',
  parameters: Object.freeze({ radius: 10, segmentCount: 360, axis: [0.31, 0.89, -0.21] }),
  tolerances: Object.freeze({ closureError: 1e-10, maxRadialError: 1e-11, relativeLengthError: 2e-5 }),
});

const rodrigues = (point, axis, angle) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return addVec3(
    addVec3(scaleVec3(point, c), scaleVec3(crossVec3(axis, point), s)),
    scaleVec3(axis, dotVec3(axis, point) * (1 - c)),
  );
};

const perpendicular = (axis) => {
  const ref = Math.abs(axis.x) < 0.8 ? vec3(1, 0, 0) : vec3(0, 1, 0);
  return normalizeVec3(crossVec3(axis, ref));
};

export const validateGeo002Manifest = (manifest) => {
  const errors = [];
  if (!(manifest.parameters.radius > 0)) errors.push('Radius must be greater than zero.');
  if (!Number.isInteger(manifest.parameters.segmentCount) || manifest.parameters.segmentCount < 8 || manifest.parameters.segmentCount > 100000) errors.push('Segment count must be an integer from 8 to 100000.');
  if (!Array.isArray(manifest.parameters.axis) || manifest.parameters.axis.length !== 3 || !manifest.parameters.axis.every(Number.isFinite)) errors.push('Axis must contain three finite numbers.');
  return errors;
};

export const cloneGeo002Manifest = (manifest = DEFAULT_GEO002_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters, axis: [...manifest.parameters.axis] },
  tolerances: { ...manifest.tolerances },
});

export const runGeo002 = (manifest) => {
  const errors = validateGeo002Manifest(manifest);
  if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now();
  const radius = manifest.parameters.radius;
  const count = manifest.parameters.segmentCount;
  const axis = normalizeVec3(vec3(...manifest.parameters.axis));
  const start = scaleVec3(perpendicular(axis), radius);
  let current = start;
  let maxRadialError = 0;
  let polylineLength = 0;
  const lineSegments = new Float32Array(count * 6);
  for (let i = 0; i < count; i += 1) {
    const next = rodrigues(current, axis, (Math.PI * 2) / count);
    polylineLength += distanceVec3(current, next);
    maxRadialError = Math.max(maxRadialError, Math.abs(lengthVec3(next) - radius));
    const o = i * 6;
    lineSegments.set([current.x, current.y, current.z, next.x, next.y, next.z], o);
    current = next;
  }
  const closureError = distanceVec3(current, start);
  const analyticLength = Math.PI * 2 * radius;
  const relativeLengthError = Math.abs(polylineLength - analyticLength) / analyticLength;
  const violations = [];
  if (closureError > manifest.tolerances.closureError) violations.push('Great-circle closure tolerance exceeded.');
  if (maxRadialError > manifest.tolerances.maxRadialError) violations.push('Great-circle radial tolerance exceeded.');
  if (relativeLengthError > manifest.tolerances.relativeLengthError) violations.push('Polyline length tolerance exceeded.');
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `geo-002-${manifestHash}`,
    manifest: cloneGeo002Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    metrics: { closureError, maxRadialError, polylineLength, analyticLength, relativeLengthError, segmentCount: count },
    evidence: { lineSegments, metadata: { radius, axis: [axis.x, axis.y, axis.z] } },
  };
};
