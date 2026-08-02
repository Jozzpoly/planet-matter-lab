// @ts-check

import { IndependentScalarChunk } from '../chunks/IndependentScalarChunk.js';
import {
  buildFeatureCertificate,
  FEATURE_CERTIFICATE_PHASES,
  FEATURE_CERTIFICATE_TRANSFORMS,
} from './featureCertificate.js';
import { evaluateFeatureSurface } from '../features/FeatureCertificate.js';
import { extractFeatureConstrainedTetrahedraRegion } from '../surface/featureConstrainedTetrahedra.js';
import { extractMarchingTetrahedraRegion } from '../surface/partitionedMarchingTetrahedra.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../surface/meshTopology.js';
import { hashJson } from '../reports/stableHash.js';

export const FEATURE_PROJECTION_SUITE_ID = 'FEATURE-PROJECTION-FULL-FINE-V0';
export const FEATURE_PROJECTION_RESOLUTIONS = Object.freeze([16, 24, 32]);

const HALF_EXTENT = 6;
const RADIUS = 4.25;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const magnitude = (value) => Math.hypot(value.x, value.y, value.z);
const hostField = (point) => Math.hypot(point.x, point.y, point.z) - RADIUS;
const point = (positions, offset) => ({ x: positions[offset], y: positions[offset + 1], z: positions[offset + 2] });
const triangle = (positions, index) => [point(positions, index * 9), point(positions, index * 9 + 3), point(positions, index * 9 + 6)];
const maximum = (values) => values.length ? Math.max(...values) : 0;

const areaNormal = (points) => {
  const raw = cross(subtract(points[1], points[0]), subtract(points[2], points[0]));
  const twiceArea = magnitude(raw);
  return twiceArea
    ? { normal: { x: raw.x / twiceArea, y: raw.y / twiceArea, z: raw.z / twiceArea }, area: twiceArea * 0.5 }
    : { normal: null, area: 0 };
};

const triangleCentre = (points) => ({
  x: (points[0].x + points[1].x + points[2].x) / 3,
  y: (points[0].y + points[1].y + points[2].y) / 3,
  z: (points[0].z + points[1].z + points[2].z) / 3,
});

const buildGrid = (resolution, phase, sampler) => new IndependentScalarChunk({
  globalCellResolution: resolution,
  chunkCellResolution: resolution,
  cellOrigin: [0, 0, 0],
  cellSize: (2 * HALF_EXTENT) / resolution,
  offsetFractions: phase,
  sampler,
});

const compositeField = (certificate, samplePoint) => Math.max(
  hostField(samplePoint),
  ...certificate.surfaces.map((surface) => evaluateFeatureSurface(surface, samplePoint)),
);

const candidateFeatureMetrics = (mesh, certificate, cellSize, thresholdDegrees = 7.5) => {
  const surfaces = new Map(certificate.surfaces.map((surface) => [surface.id, surface]));
  const seenSurfaceIds = new Set();
  let area = 0;
  let failingArea = 0;
  let weightedAngle = 0;
  let maximumAngle = 0;
  let maximumEquationError = 0;
  let featureTriangleCount = 0;

  mesh.triangleSurfaceIds.forEach((surfaceId, triangleIndex) => {
    const surface = surfaces.get(surfaceId);
    if (!surface) return;
    seenSurfaceIds.add(surfaceId);
    featureTriangleCount += 1;
    const points = triangle(mesh.positions, triangleIndex);
    const metric = areaNormal(points);
    if (!metric.normal) return;
    const angle = Math.acos(clamp(dot(metric.normal, surface.normal), -1, 1));
    area += metric.area;
    weightedAngle += angle * metric.area;
    maximumAngle = Math.max(maximumAngle, angle);
    if (angle > thresholdDegrees * Math.PI / 180) failingArea += metric.area;
    for (const samplePoint of points) {
      maximumEquationError = Math.max(maximumEquationError, Math.abs(evaluateFeatureSurface(surface, samplePoint)));
    }
  });

  return Object.freeze({
    featureTriangleCount,
    seenSurfaceIds: Object.freeze([...seenSurfaceIds].sort()),
    area,
    failingAreaFraction: area ? failingArea / area : 0,
    meanAngleRadians: area ? weightedAngle / area : 0,
    maximumAngleRadians: maximumAngle,
    maximumEquationErrorCells: maximumEquationError / cellSize,
  });
};

const scalarFeatureMetrics = (mesh, certificate, cellSize, thresholdDegrees = 7.5) => {
  const activeBand = cellSize * 0.35;
  const threshold = thresholdDegrees * Math.PI / 180;
  let area = 0;
  let failingArea = 0;
  let weightedAngle = 0;
  let maximumAngle = 0;
  let relevantTriangleCount = 0;

  for (let triangleIndex = 0; triangleIndex < mesh.positions.length / 9; triangleIndex += 1) {
    const points = triangle(mesh.positions, triangleIndex);
    const centre = triangleCentre(points);
    const metric = areaNormal(points);
    if (!metric.normal) continue;
    const values = [
      hostField(centre),
      ...certificate.surfaces.map((surface) => evaluateFeatureSurface(surface, centre)),
    ];
    const activeMaximum = Math.max(...values);
    const featureMaximum = Math.max(...values.slice(1));
    if (featureMaximum < values[0] - activeBand) continue;
    const expected = certificate.surfaces
      .filter((surface, surfaceIndex) => values[surfaceIndex + 1] >= activeMaximum - activeBand)
      .map((surface) => surface.normal);
    if (!expected.length) continue;

    relevantTriangleCount += 1;
    const angle = Math.min(...expected.map((normal) => Math.acos(clamp(dot(metric.normal, normal), -1, 1))));
    area += metric.area;
    weightedAngle += angle * metric.area;
    maximumAngle = Math.max(maximumAngle, angle);
    if (angle > threshold) failingArea += metric.area;
  }

  return Object.freeze({
    relevantTriangleCount,
    area,
    failingAreaFraction: area ? failingArea / area : 0,
    meanAngleRadians: area ? weightedAngle / area : 0,
    maximumAngleRadians: maximumAngle,
  });
};

const truthDistance = (positions, certificate) => {
  let maximumAbsolute = 0;
  let sumSquared = 0;
  let sampleCount = 0;
  for (let offset = 0; offset < positions.length; offset += 3) {
    const value = compositeField(certificate, point(positions, offset));
    maximumAbsolute = Math.max(maximumAbsolute, Math.abs(value));
    sumSquared += value * value;
    sampleCount += 1;
  }
  return Object.freeze({
    maximumAbsolute,
    rms: sampleCount ? Math.sqrt(sumSquared / sampleCount) : 0,
  });
};

const labelledTriangleHash = (mesh, tolerance) => {
  const inverse = 1 / tolerance;
  const rows = [];
  for (let triangleIndex = 0; triangleIndex < mesh.triangleSurfaceIds.length; triangleIndex += 1) {
    const points = triangle(mesh.positions, triangleIndex).map((samplePoint) => (
      `${Math.round(samplePoint.x * inverse)},${Math.round(samplePoint.y * inverse)},${Math.round(samplePoint.z * inverse)}`
    )).sort();
    rows.push(`${mesh.triangleSurfaceIds[triangleIndex]}:${points.join(';')}`);
  }
  rows.sort();
  return hashJson(rows);
};

export const runFeatureProjectionScenario = ({
  kind = 'plane',
  transformId = 'identity',
  resolution = 24,
  phase = FEATURE_CERTIFICATE_PHASES[0],
} = {}) => {
  const certificate = buildFeatureCertificate({ kind, transformId });
  const hostGrid = buildGrid(resolution, phase, hostField);
  const scalarGrid = buildGrid(resolution, phase, (samplePoint) => compositeField(certificate, samplePoint));
  const cellSize = hostGrid.cellSize;
  const topologyTolerance = cellSize * 1e-5;

  const candidate = extractFeatureConstrainedTetrahedraRegion(hostGrid, certificate);
  const candidateReverse = extractFeatureConstrainedTetrahedraRegion(
    hostGrid,
    certificate,
    {},
    { reverseCells: true, reverseTetrahedra: true },
  );
  const scalarControl = extractMarchingTetrahedraRegion(scalarGrid);

  const candidateTopology = analyzeMeshTopology(candidate.positions, topologyTolerance);
  const scalarTopology = analyzeMeshTopology(scalarControl.positions, topologyTolerance);
  const candidateFeature = candidateFeatureMetrics(candidate, certificate, cellSize);
  const scalarFeature = scalarFeatureMetrics(scalarControl, certificate, cellSize);
  const candidateTruth = truthDistance(candidate.positions, certificate);
  const scalarTruth = truthDistance(scalarControl.positions, certificate);
  const candidateHash = canonicalTriangleHash(candidate.positions, topologyTolerance);
  const candidateLabelledHash = labelledTriangleHash(candidate, topologyTolerance);
  const reverseHash = canonicalTriangleHash(candidateReverse.positions, topologyTolerance);
  const reverseLabelledHash = labelledTriangleHash(candidateReverse, topologyTolerance);

  const topologyPass = candidateTopology.connectedComponentCount === 1
    && candidateTopology.eulerCharacteristic === 2
    && candidateTopology.boundaryEdgeCount === 0
    && candidateTopology.nonManifoldEdgeCount === 0
    && candidateTopology.degenerateFaceCount === 0;
  const exactFeaturePass = candidateFeature.featureTriangleCount > 0
    && candidateFeature.seenSurfaceIds.length === certificate.surfaces.length
    && candidateFeature.maximumEquationErrorCells <= 2e-6
    && candidateFeature.failingAreaFraction === 0;
  const orderPass = candidateHash === reverseHash && candidateLabelledHash === reverseLabelledHash;
  const controlExposesLoss = scalarFeature.relevantTriangleCount > 0 && scalarFeature.failingAreaFraction > 0;

  return Object.freeze({
    kind,
    transformId,
    resolution,
    phase: Object.freeze([...phase]),
    cellSize,
    certificateSignature: certificate.signature,
    candidateTriangleCount: candidate.triangleCount,
    scalarTriangleCount: scalarControl.triangleCount,
    candidateTopology,
    scalarTopology,
    candidateFeature,
    scalarFeature,
    candidateTruthDistanceCells: candidateTruth.maximumAbsolute / cellSize,
    scalarTruthDistanceCells: scalarTruth.maximumAbsolute / cellSize,
    candidateHash,
    candidateLabelledHash,
    topologyPass,
    exactFeaturePass,
    orderPass,
    controlExposesLoss,
    pass: topologyPass && exactFeaturePass && orderPass && controlExposesLoss,
  });
};

export const runFeatureProjectionSweep = () => {
  const rows = [];
  for (const kind of ['plane', 'crease']) {
    for (const transform of FEATURE_CERTIFICATE_TRANSFORMS) {
      for (const resolution of FEATURE_PROJECTION_RESOLUTIONS) {
        for (const phase of FEATURE_CERTIFICATE_PHASES) {
          rows.push(runFeatureProjectionScenario({ kind, transformId: transform.id, resolution, phase }));
        }
      }
    }
  }

  const summary = Object.freeze({
    scenarioCount: rows.length,
    passCount: rows.filter((row) => row.pass).length,
    topologyPassCount: rows.filter((row) => row.topologyPass).length,
    exactFeaturePassCount: rows.filter((row) => row.exactFeaturePass).length,
    orderPassCount: rows.filter((row) => row.orderPass).length,
    controlLossVisibleCount: rows.filter((row) => row.controlExposesLoss).length,
    maximumCandidateFeatureEquationErrorCells: maximum(rows.map((row) => row.candidateFeature.maximumEquationErrorCells)),
    maximumCandidateFeatureFailingAreaFraction: maximum(rows.map((row) => row.candidateFeature.failingAreaFraction)),
    maximumScalarFeatureFailingAreaFraction: maximum(rows.map((row) => row.scalarFeature.failingAreaFraction)),
    maximumCandidateTruthDistanceCells: maximum(rows.map((row) => row.candidateTruthDistanceCells)),
    maximumScalarTruthDistanceCells: maximum(rows.map((row) => row.scalarTruthDistanceCells)),
    scalarTopologyFailureCount: rows.filter((row) => (
      row.scalarTopology.boundaryEdgeCount
      || row.scalarTopology.nonManifoldEdgeCount
      || row.scalarTopology.connectedComponentCount !== 1
      || row.scalarTopology.eulerCharacteristic !== 2
    )).length,
  });

  const pass = summary.passCount === summary.scenarioCount;
  return Object.freeze({
    schemaVersion: 1,
    suiteId: FEATURE_PROJECTION_SUITE_ID,
    suiteVersion: 0,
    rows: Object.freeze(rows),
    summary,
    decision: Object.freeze({
      integrityStatus: pass ? 'pass' : 'fail',
      candidateAssessment: pass ? 'full-fine-projection-pass-adaptive-unproven' : 'reject-or-revise',
      interpretation: pass
        ? 'Exact certificate half-space clipping preserves labelled plane/crease faces and closed genus-zero topology across the bounded full-fine battery while the scalar-only control visibly loses feature fidelity. Adaptive transition compatibility, host-patch ownership, publication, and lifecycle remain unproven.'
        : 'The constrained full-fine projection fails at least one topology, feature, order, or negative-control gate.',
    }),
  });
};
