// @ts-check

import { createOriginSphere } from '../geometry/SphereTruth.js';
import { clamp, dotVec3, normalizeVec3, scaleVec3, vec3 } from '../math/vec3.js';
import { createSeededRng } from '../math/seededRng.js';
import { hashJson } from '../reports/stableHash.js';

export const DEFAULT_GEO001_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'GEO-001',
  experimentVersion: 1,
  title: 'Analytic sphere sampling',
  candidateId: 'analytic-sphere-truth',
  candidateVersion: '0.1.0',
  seed: 'planet-matter-lab:geo-001:142',
  scaleClass: 'topology-amplifying',
  parameters: Object.freeze({ radius: 10, sampleCount: 768, radialJitter: 1.25 }),
  requestedMetrics: Object.freeze([
    'meanSignedDistanceError',
    'maxSignedDistanceError',
    'maxNormalAngleRadians',
    'analyticVolume',
  ]),
  requestedEvidenceViews: Object.freeze(['truth-surface', 'samples', 'normals', 'axes']),
  tolerances: Object.freeze({
    maxSignedDistanceError: 1e-12,
    maxNormalAngleRadians: 1e-7,
  }),
});

const now = () => performance.now();

const randomUnitVector = (rng) => {
  for (;;) {
    const candidate = vec3(rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1);
    const lengthSquared = dotVec3(candidate, candidate);
    if (lengthSquared > 1e-12 && lengthSquared <= 1) {
      return normalizeVec3(candidate);
    }
  }
};

const metric = (label, value, unit, tolerance) => ({
  label,
  value,
  unit,
  ...(tolerance === undefined ? {} : { tolerance, pass: value <= tolerance }),
});

export const validateGeo001Manifest = (manifest) => {
  const errors = [];
  const { radius, sampleCount, radialJitter } = manifest.parameters;

  if (!Number.isFinite(radius) || radius <= 0) {
    errors.push('Radius must be finite and greater than zero.');
  }
  if (!Number.isInteger(sampleCount) || sampleCount < 16 || sampleCount > 100_000) {
    errors.push('Sample count must be an integer between 16 and 100000.');
  }
  if (!Number.isFinite(radialJitter) || radialJitter < 0 || radialJitter > radius * 0.9) {
    errors.push('Radial jitter must be finite, non-negative, and less than 90% of radius.');
  }
  if (manifest.seed.trim().length === 0) {
    errors.push('Seed must not be empty.');
  }
  return errors;
};

export const cloneGeo001Manifest = (manifest = DEFAULT_GEO001_MANIFEST) => ({
  ...manifest,
  parameters: { ...manifest.parameters },
  requestedMetrics: [...manifest.requestedMetrics],
  requestedEvidenceViews: [...manifest.requestedEvidenceViews],
  tolerances: { ...manifest.tolerances },
});

export const createGeo001Manifest = (overrides = {}) => {
  const manifest = cloneGeo001Manifest();
  return {
    ...manifest,
    seed: overrides.seed ?? manifest.seed,
    parameters: {
      ...manifest.parameters,
      ...overrides,
    },
  };
};

export const runGeo001 = (manifest) => {
  const validationErrors = validateGeo001Manifest(manifest);
  if (validationErrors.length > 0) {
    throw new Error(validationErrors.join(' '));
  }

  const startedAt = new Date().toISOString();
  const runStart = now();
  const steps = [];

  const truthStart = now();
  const sphere = createOriginSphere(manifest.parameters.radius);
  steps.push({
    id: 'create-truth',
    label: 'Create analytic truth body',
    durationMs: now() - truthStart,
    status: 'complete',
    detail: `Sphere radius ${manifest.parameters.radius}.`,
  });

  const sampleStart = now();
  const rng = createSeededRng(manifest.seed);
  const count = manifest.parameters.sampleCount;
  const samplePositions = new Float32Array(count * 3);
  const sampleSignedDistances = new Float32Array(count);
  const normalSegments = new Float32Array(count * 6);

  let signedDistanceErrorSum = 0;
  let maxSignedDistanceError = 0;
  let maxNormalAngleRadians = 0;

  for (let index = 0; index < count; index += 1) {
    const direction = randomUnitVector(rng);
    const expectedDistance = (rng() * 2 - 1) * manifest.parameters.radialJitter;
    const position = scaleVec3(direction, sphere.radius + expectedDistance);
    const actualDistance = sphere.signedDistance(position);
    const projected = sphere.projectToSurface(position);
    const actualNormal = sphere.normal(position);

    const distanceError = Math.abs(actualDistance - expectedDistance);
    signedDistanceErrorSum += distanceError;
    maxSignedDistanceError = Math.max(maxSignedDistanceError, distanceError);

    const alignment = clamp(dotVec3(actualNormal, direction), -1, 1);
    maxNormalAngleRadians = Math.max(maxNormalAngleRadians, Math.acos(alignment));

    const positionOffset = index * 3;
    samplePositions[positionOffset] = position.x;
    samplePositions[positionOffset + 1] = position.y;
    samplePositions[positionOffset + 2] = position.z;
    sampleSignedDistances[index] = actualDistance;

    const normalOffset = index * 6;
    normalSegments[normalOffset] = projected.x;
    normalSegments[normalOffset + 1] = projected.y;
    normalSegments[normalOffset + 2] = projected.z;
    const normalEnd = scaleVec3(actualNormal, sphere.radius * 0.12);
    normalSegments[normalOffset + 3] = projected.x + normalEnd.x;
    normalSegments[normalOffset + 4] = projected.y + normalEnd.y;
    normalSegments[normalOffset + 5] = projected.z + normalEnd.z;
  }

  steps.push({
    id: 'sample-truth',
    label: 'Generate deterministic samples',
    durationMs: now() - sampleStart,
    status: 'complete',
    detail: `${count} seeded samples with radial jitter.`,
  });

  const measureStart = now();
  const meanSignedDistanceError = signedDistanceErrorSum / count;
  const metrics = {
    meanSignedDistanceError: metric('Mean signed-distance error', meanSignedDistanceError, 'world units'),
    maxSignedDistanceError: metric(
      'Maximum signed-distance error',
      maxSignedDistanceError,
      'world units',
      manifest.tolerances.maxSignedDistanceError,
    ),
    maxNormalAngleRadians: metric(
      'Maximum normal-angle error',
      maxNormalAngleRadians,
      'radians',
      manifest.tolerances.maxNormalAngleRadians,
    ),
    analyticVolume: metric('Analytic sphere volume', sphere.volume(), 'world units³'),
    analyticSurfaceArea: metric('Analytic sphere surface area', sphere.surfaceArea(), 'world units²'),
    sampleCount: metric('Sample count', count, 'samples'),
  };

  const invariantViolations = [];
  if (maxSignedDistanceError > manifest.tolerances.maxSignedDistanceError) {
    invariantViolations.push('GEO-001 signed-distance tolerance exceeded.');
  }
  if (maxNormalAngleRadians > manifest.tolerances.maxNormalAngleRadians) {
    invariantViolations.push('GEO-001 normal-angle tolerance exceeded.');
  }

  steps.push({
    id: 'measure',
    label: 'Measure analytic error',
    durationMs: now() - measureStart,
    status: invariantViolations.length === 0 ? 'complete' : 'warning',
    detail: invariantViolations.length === 0 ? 'All analytic tolerances passed.' : invariantViolations.join(' '),
  });

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `${manifest.experimentId.toLowerCase()}-${manifestHash}`,
    manifest: cloneGeo001Manifest(manifest),
    manifestHash,
    startedAt,
    durationMs: now() - runStart,
    status: invariantViolations.length === 0 ? 'pass' : 'fail',
    metrics,
    invariantViolations,
    failures: invariantViolations.length === 0 ? [] : ['F-024'],
    steps,
    evidence: {
      samplePositions,
      sampleSignedDistances,
      normalSegments,
      metadata: { sphereRadius: sphere.radius, center: [0, 0, 0], sampleCount: count },
    },
  };
};
