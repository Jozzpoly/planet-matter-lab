// @ts-check

import { createTangentFrame, frameDeterminant, globalPointToLocal, localPointToGlobal } from '../geometry/localFrame.js';
import { createSeededRng } from '../math/seededRng.js';
import { distanceVec3, dotVec3, normalizeVec3, scaleVec3, vec3 } from '../math/vec3.js';
import { hashJson } from '../reports/stableHash.js';

export const DEFAULT_GEO003_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'GEO-003',
  experimentVersion: 1,
  title: 'Local-frame round trip',
  candidateId: 'stable-tangent-frame',
  candidateVersion: '0.1.0',
  seed: 'planet-matter-lab:geo-003:1',
  scaleClass: 'cross-scale',
  parameters: Object.freeze({ radius: 6371000, sampleCount: 512, localSpan: 1000 }),
  tolerances: Object.freeze({ maxRoundTripError: 1e-9, maxOrthogonalityError: 1e-12, maxDeterminantError: 1e-12 }),
});

const unitVector = (rng) => {
  const z = rng() * 2 - 1;
  const angle = rng() * Math.PI * 2;
  const r = Math.sqrt(Math.max(0, 1 - z * z));
  return vec3(r * Math.cos(angle), r * Math.sin(angle), z);
};

export const runGeo003 = (manifest = DEFAULT_GEO003_MANIFEST) => {
  const { radius, sampleCount, localSpan } = manifest.parameters;
  if (!(radius > 0) || !Number.isInteger(sampleCount) || sampleCount < 4 || !(localSpan > 0)) throw new Error('Invalid GEO-003 manifest.');
  const started = performance.now();
  const rng = createSeededRng(manifest.seed);
  let maxRoundTripError = 0, maxOrthogonalityError = 0, maxDeterminantError = 0;
  const normalSegments = new Float32Array(sampleCount * 18);
  for (let i = 0; i < sampleCount; i += 1) {
    const up = unitVector(rng);
    const origin = scaleVec3(up, radius);
    const frame = createTangentFrame(origin, up);
    const local = vec3((rng() * 2 - 1) * localSpan, (rng() * 2 - 1) * localSpan, (rng() * 2 - 1) * localSpan);
    const roundTrip = globalPointToLocal(frame, localPointToGlobal(frame, local));
    maxRoundTripError = Math.max(maxRoundTripError, distanceVec3(local, roundTrip));
    maxOrthogonalityError = Math.max(maxOrthogonalityError, Math.abs(dotVec3(frame.east, frame.north)), Math.abs(dotVec3(frame.east, frame.up)), Math.abs(dotVec3(frame.north, frame.up)));
    maxDeterminantError = Math.max(maxDeterminantError, Math.abs(frameDeterminant(frame) - 1));
    const o = i * 18;
    for (const [j, axis] of [frame.east, frame.north, frame.up].entries()) {
      normalSegments.set([origin.x, origin.y, origin.z, origin.x + axis.x * localSpan, origin.y + axis.y * localSpan, origin.z + axis.z * localSpan], o + j * 6);
    }
  }
  const violations = [];
  if (maxRoundTripError > manifest.tolerances.maxRoundTripError) violations.push('Local-frame round-trip tolerance exceeded.');
  if (maxOrthogonalityError > manifest.tolerances.maxOrthogonalityError) violations.push('Frame orthogonality tolerance exceeded.');
  if (maxDeterminantError > manifest.tolerances.maxDeterminantError) violations.push('Frame handedness tolerance exceeded.');
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `geo-003-${manifestHash}`,
    manifest: { ...manifest, parameters: { ...manifest.parameters }, tolerances: { ...manifest.tolerances } },
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    metrics: { maxRoundTripError, maxOrthogonalityError, maxDeterminantError, sampleCount },
    evidence: { normalSegments, metadata: { radius, localSpan } },
  };
};
