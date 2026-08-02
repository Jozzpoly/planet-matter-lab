// @ts-check

import {
  createFeatureCertificate,
  deriveCellFeatureEvidence,
  evaluateFeatureSurface,
  transformFeatureCertificate,
} from '../features/FeatureCertificate.js';
import { hashJson } from '../reports/stableHash.js';

export const FEATURE_CERTIFICATE_SUITE_ID = 'FEATURE-CERTIFICATE-FOUNDATION-V0';
export const FEATURE_CERTIFICATE_SUITE_VERSION = 0;
export const FEATURE_CERTIFICATE_RESOLUTIONS = Object.freeze([8, 16, 24]);
export const FEATURE_CERTIFICATE_PHASES = Object.freeze([
  Object.freeze([0, 0, 0]),
  Object.freeze([0.25, -0.25, 0.1]),
]);

const WORLD_MIN = -6;
const WORLD_MAX = 6;
const QUERY_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -3, y: -3, z: -3 }),
  max: Object.freeze({ x: 3, y: 3, z: 3 }),
});

const identity = Object.freeze([
  Object.freeze([1, 0, 0]),
  Object.freeze([0, 1, 0]),
  Object.freeze([0, 0, 1]),
]);

const multiplyMatrix = (a, b) => a.map((row) => Object.freeze(b[0].map((_, columnIndex) => (
  row[0] * b[0][columnIndex] + row[1] * b[1][columnIndex] + row[2] * b[2][columnIndex]
))));

const rotationX = (degrees) => {
  const angle = degrees * Math.PI / 180;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return Object.freeze([
    Object.freeze([1, 0, 0]),
    Object.freeze([0, cosine, -sine]),
    Object.freeze([0, sine, cosine]),
  ]);
};

const rotationY = (degrees) => {
  const angle = degrees * Math.PI / 180;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return Object.freeze([
    Object.freeze([cosine, 0, sine]),
    Object.freeze([0, 1, 0]),
    Object.freeze([-sine, 0, cosine]),
  ]);
};

const rotationZ = (degrees) => {
  const angle = degrees * Math.PI / 180;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return Object.freeze([
    Object.freeze([cosine, -sine, 0]),
    Object.freeze([sine, cosine, 0]),
    Object.freeze([0, 0, 1]),
  ]);
};

export const FEATURE_CERTIFICATE_TRANSFORMS = Object.freeze([
  Object.freeze({ id: 'identity', rotation: identity, translation: Object.freeze({ x: 0, y: 0, z: 0 }) }),
  Object.freeze({ id: 'z37-shifted', rotation: rotationZ(37), translation: Object.freeze({ x: 0.3, y: -0.2, z: 0.4 }) }),
  Object.freeze({
    id: 'compound-shifted',
    rotation: Object.freeze(multiplyMatrix(rotationZ(-29), multiplyMatrix(rotationY(23), rotationX(17)))),
    translation: Object.freeze({ x: -0.35, y: 0.25, z: -0.15 }),
  }),
]);

const baseCertificate = (kind) => {
  if (kind === 'plane') {
    return createFeatureCertificate({
      id: 'feature:plane-cut:v0',
      revision: 0,
      kind: 'plane',
      ownerOperationId: 'edit:plane-cut:v0',
      hostFieldId: 'field:analytic-sphere:v0',
      hostSurfaceId: 'surface:analytic-sphere:v0',
      queryBounds: QUERY_BOUNDS,
      surfaces: [{ id: 'surface:plane:v0', normal: { x: 0.7, y: 0.2, z: -0.6 }, offset: 0.35 }],
    });
  }
  if (kind === 'crease') {
    return createFeatureCertificate({
      id: 'feature:crease:v0',
      revision: 0,
      kind: 'crease',
      ownerOperationId: 'edit:wedge:v0',
      hostFieldId: 'field:analytic-sphere:v0',
      hostSurfaceId: 'surface:analytic-sphere:v0',
      queryBounds: QUERY_BOUNDS,
      surfaces: [
        { id: 'surface:crease-a:v0', normal: { x: 0.8, y: 0.1, z: 0.5 }, offset: 0.4 },
        { id: 'surface:crease-b:v0', normal: { x: 0.2, y: 0.9, z: -0.3 }, offset: -0.2 },
      ],
      creaseId: 'crease:a-b:v0',
    });
  }
  throw new Error(`Unknown feature kind ${kind}.`);
};

export const buildFeatureCertificate = ({ kind = 'plane', transformId = 'identity' } = {}) => {
  const base = baseCertificate(kind);
  const transform = FEATURE_CERTIFICATE_TRANSFORMS.find((entry) => entry.id === transformId);
  if (!transform) throw new Error(`Unknown feature transform ${transformId}.`);
  if (transform.id === 'identity') return base;
  return transformFeatureCertificate(base, {
    rotation: transform.rotation,
    translation: transform.translation,
    revision: FEATURE_CERTIFICATE_TRANSFORMS.indexOf(transform),
  });
};

const pointKey = (point) => [point.x, point.y, point.z].map((value) => Number(value.toPrecision(15)));
const cellKey = (cell) => `${cell[0]},${cell[1]},${cell[2]}`;
const chunkKey = (cell, chunkSize) => `${Math.floor(cell[0] / chunkSize)},${Math.floor(cell[1] / chunkSize)},${Math.floor(cell[2] / chunkSize)}`;

const canonicalEvidenceEntry = (cell, evidence) => ({
  cell,
  surfaceSamples: evidence.surfaceSamples
    .map((sample) => ({ surfaceId: sample.surfaceId, point: pointKey(sample.point), normal: pointKey(sample.normal) }))
    .sort((a, b) => `${a.surfaceId}:${a.point.join(',')}`.localeCompare(`${b.surfaceId}:${b.point.join(',')}`)),
  creaseEvidence: evidence.creaseEvidence
    .map((crease) => ({ creaseId: crease.creaseId, surfaceIds: [...crease.surfaceIds], anchor: pointKey(crease.anchor), direction: pointKey(crease.direction) }))
    .sort((a, b) => a.creaseId.localeCompare(b.creaseId)),
});

const max = (values) => values.length ? Math.max(...values) : 0;

export const runFeatureCertificateScenario = ({
  kind = 'plane',
  resolution = 16,
  phase = FEATURE_CERTIFICATE_PHASES[0],
  transformId = 'identity',
  chunkSize = 4,
} = {}) => {
  if (!['plane', 'crease'].includes(kind)) throw new Error('kind must be plane or crease.');
  if (!FEATURE_CERTIFICATE_RESOLUTIONS.includes(resolution)) throw new Error('Unsupported feature-certificate resolution.');
  if (!Array.isArray(phase) || phase.length !== 3 || !phase.every(Number.isFinite)) throw new Error('phase must contain three finite values.');
  if (!Number.isInteger(chunkSize) || chunkSize <= 0) throw new Error('chunkSize must be a positive integer.');

  const certificate = buildFeatureCertificate({ kind, transformId });
  const cellSize = (WORLD_MAX - WORLD_MIN) / resolution;
  const cellCount = resolution + 2;
  const origin = {
    x: WORLD_MIN - cellSize + phase[0] * cellSize,
    y: WORLD_MIN - cellSize + phase[1] * cellSize,
    z: WORLD_MIN - cellSize + phase[2] * cellSize,
  };
  const tolerance = Math.max(1e-10, cellSize * 1e-10);
  const surfaceById = new Map(certificate.surfaces.map((surface) => [surface.id, surface]));
  const entries = [];
  let surfaceSampleCount = 0;
  let creaseCellCount = 0;
  let creaseCellsWithoutCoincidentLineSample = 0;
  let surfaceIdMismatchCount = 0;
  let creaseIdMismatchCount = 0;
  const surfaceEquationErrors = [];
  const normalLengthErrors = [];
  const creaseEquationErrors = [];

  for (let z = 0; z < cellCount; z += 1) {
    for (let y = 0; y < cellCount; y += 1) {
      for (let x = 0; x < cellCount; x += 1) {
        const min = {
          x: origin.x + x * cellSize,
          y: origin.y + y * cellSize,
          z: origin.z + z * cellSize,
        };
        const bounds = {
          min,
          max: { x: min.x + cellSize, y: min.y + cellSize, z: min.z + cellSize },
        };
        const evidence = deriveCellFeatureEvidence(certificate, bounds, tolerance);
        if (!evidence.surfaceSamples.length && !evidence.creaseEvidence.length) continue;
        const cell = Object.freeze([x, y, z]);
        entries.push(canonicalEvidenceEntry(cell, evidence));

        surfaceSampleCount += evidence.surfaceSamples.length;
        for (const sample of evidence.surfaceSamples) {
          const surface = surfaceById.get(sample.surfaceId);
          if (!surface) {
            surfaceIdMismatchCount += 1;
            continue;
          }
          surfaceEquationErrors.push(Math.abs(evaluateFeatureSurface(surface, sample.point)));
          normalLengthErrors.push(Math.abs(Math.hypot(sample.normal.x, sample.normal.y, sample.normal.z) - 1));
        }

        if (evidence.creaseEvidence.length) {
          creaseCellCount += 1;
          const expectedCrease = certificate.creases[0];
          let hasCoincidentLineSample = false;
          for (const sample of evidence.surfaceSamples) {
            if (certificate.surfaces.every((surface) => Math.abs(evaluateFeatureSurface(surface, sample.point)) <= tolerance * 10)) {
              hasCoincidentLineSample = true;
              break;
            }
          }
          if (!hasCoincidentLineSample) creaseCellsWithoutCoincidentLineSample += 1;

          for (const crease of evidence.creaseEvidence) {
            if (crease.creaseId !== expectedCrease.id || crease.surfaceIds.join('|') !== expectedCrease.surfaceIds.join('|')) creaseIdMismatchCount += 1;
            for (const surface of certificate.surfaces) {
              creaseEquationErrors.push(Math.abs(evaluateFeatureSurface(surface, crease.anchor)));
              creaseEquationErrors.push(Math.abs(surface.normal.x * crease.direction.x + surface.normal.y * crease.direction.y + surface.normal.z * crease.direction.z));
            }
          }
        }
      }
    }
  }

  const sortedEntries = [...entries].sort((a, b) => cellKey(a.cell).localeCompare(cellKey(b.cell)));
  const monolithicHash = hashJson(sortedEntries);
  const chunks = new Map();
  for (const entry of entries) {
    const key = chunkKey(entry.cell, chunkSize);
    const chunk = chunks.get(key) ?? [];
    chunk.push(entry);
    chunks.set(key, chunk);
  }
  const reversedChunkArrival = [...chunks.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .flatMap(([, chunk]) => [...chunk].reverse())
    .sort((a, b) => cellKey(a.cell).localeCompare(cellKey(b.cell)));
  const partitionHash = hashJson(reversedChunkArrival);

  const maximumSurfaceEquationError = max(surfaceEquationErrors);
  const maximumNormalLengthError = max(normalLengthErrors);
  const maximumCreaseEquationError = max(creaseEquationErrors);
  const identityPass = surfaceIdMismatchCount === 0 && creaseIdMismatchCount === 0;
  const exactGeometryPass = maximumSurfaceEquationError <= tolerance * 20
    && maximumNormalLengthError <= 1e-12
    && maximumCreaseEquationError <= tolerance * 20;
  const partitionPass = monolithicHash === partitionHash;
  const adjacencyPass = kind === 'plane'
    ? certificate.creases.length === 0
    : creaseCellCount > 0 && creaseCellsWithoutCoincidentLineSample > 0;

  return Object.freeze({
    kind,
    resolution,
    phase: Object.freeze([...phase]),
    transformId,
    cellSize,
    certificateId: certificate.id,
    certificateRevision: certificate.revision,
    certificateSignature: certificate.signature,
    surfaceIds: Object.freeze(certificate.surfaces.map((surface) => surface.id)),
    creaseIds: Object.freeze(certificate.creases.map((crease) => crease.id)),
    evidenceCellCount: entries.length,
    surfaceSampleCount,
    creaseCellCount,
    creaseCellsWithoutCoincidentLineSample,
    surfaceIdMismatchCount,
    creaseIdMismatchCount,
    maximumSurfaceEquationError,
    maximumNormalLengthError,
    maximumCreaseEquationError,
    monolithicHash,
    partitionHash,
    identityPass,
    exactGeometryPass,
    partitionPass,
    adjacencyPass,
    pass: identityPass && exactGeometryPass && partitionPass && adjacencyPass,
  });
};

export const runFeatureCertificateSweep = () => {
  const rows = [];
  for (const kind of ['plane', 'crease']) {
    for (const transform of FEATURE_CERTIFICATE_TRANSFORMS) {
      for (const resolution of FEATURE_CERTIFICATE_RESOLUTIONS) {
        for (const phase of FEATURE_CERTIFICATE_PHASES) {
          rows.push(runFeatureCertificateScenario({ kind, transformId: transform.id, resolution, phase }));
        }
      }
    }
  }

  const signatureGroups = new Map();
  for (const row of rows) {
    const key = `${row.kind}|${row.transformId}`;
    const signatures = signatureGroups.get(key) ?? new Set();
    signatures.add(row.certificateSignature);
    signatureGroups.set(key, signatures);
  }
  const lodIdentityPass = [...signatureGroups.values()].every((signatures) => signatures.size === 1);
  const summary = Object.freeze({
    scenarioCount: rows.length,
    passCount: rows.filter((row) => row.pass).length,
    identityPassCount: rows.filter((row) => row.identityPass).length,
    exactGeometryPassCount: rows.filter((row) => row.exactGeometryPass).length,
    partitionPassCount: rows.filter((row) => row.partitionPass).length,
    adjacencyPassCount: rows.filter((row) => row.adjacencyPass).length,
    lodIdentityPass,
    maximumSurfaceEquationError: max(rows.map((row) => row.maximumSurfaceEquationError)),
    maximumNormalLengthError: max(rows.map((row) => row.maximumNormalLengthError)),
    maximumCreaseEquationError: max(rows.map((row) => row.maximumCreaseEquationError)),
    creaseCellsWithoutCoincidentLineSample: rows.reduce((sum, row) => sum + row.creaseCellsWithoutCoincidentLineSample, 0),
  });

  const integrityPass = summary.passCount === summary.scenarioCount && lodIdentityPass;
  return Object.freeze({
    schemaVersion: 1,
    suiteId: FEATURE_CERTIFICATE_SUITE_ID,
    suiteVersion: FEATURE_CERTIFICATE_SUITE_VERSION,
    rows: Object.freeze(rows),
    summary,
    decision: Object.freeze({
      integrityStatus: integrityPass ? 'pass' : 'fail',
      candidateAssessment: integrityPass ? 'data-contract-pass-extractor-unproven' : 'reject-or-revise',
      interpretation: integrityPass
        ? 'A finite, owned plane/crease certificate can preserve exact primitive equations, stable surface and crease IDs, rigid-transform meaning, LOD-independent identity, and partition-order-independent derived evidence. This does not prove mesh reconstruction, host-field arbitration, active patch clipping, destruction, or adaptive publication.'
        : 'The proposed certificate loses exact identity or derived evidence under the bounded foundation battery and must be revised before extractor work.',
    }),
  });
};
