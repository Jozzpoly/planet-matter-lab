// @ts-check

import { IndependentScalarChunk } from '../core/chunks/IndependentScalarChunk.js';
import { buildFeatureCertificate } from '../core/experiments/featureCertificate.js';
import { runFeatureProjectionScenario } from '../core/experiments/featureProjection.js';
import { evaluateFeatureSurface } from '../core/features/FeatureCertificate.js';
import { extractFeatureConstrainedTetrahedraRegion } from '../core/surface/featureConstrainedTetrahedra.js';
import { extractMarchingTetrahedraRegion } from '../core/surface/partitionedMarchingTetrahedra.js';

export const FEATURE_PROJECTION_HALF_EXTENT = 6;
export const FEATURE_PROJECTION_RADIUS = 4.25;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const subtract = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const magnitude = (value) => Math.hypot(value.x, value.y, value.z);
const hostField = (point) => Math.hypot(point.x, point.y, point.z) - FEATURE_PROJECTION_RADIUS;
const point = (positions, offset) => ({ x: positions[offset], y: positions[offset + 1], z: positions[offset + 2] });

const buildGrid = (resolution, phase, sampler) => new IndependentScalarChunk({
  globalCellResolution: resolution,
  chunkCellResolution: resolution,
  cellOrigin: [0, 0, 0],
  cellSize: (2 * FEATURE_PROJECTION_HALF_EXTENT) / resolution,
  offsetFractions: phase,
  sampler,
});

const compositeField = (certificate, samplePoint) => Math.max(
  hostField(samplePoint),
  ...certificate.surfaces.map((surface) => evaluateFeatureSurface(surface, samplePoint)),
);

const scalarIssueTriangles = (positions, certificate, cellSize, thresholdDegrees = 7.5) => {
  const output = [];
  const activeBand = cellSize * 0.35;
  const threshold = thresholdDegrees * Math.PI / 180;

  for (let offset = 0; offset < positions.length; offset += 9) {
    const a = point(positions, offset);
    const b = point(positions, offset + 3);
    const c = point(positions, offset + 6);
    const normalRaw = cross(subtract(b, a), subtract(c, a));
    const normalLength = magnitude(normalRaw);
    if (!(normalLength > 0)) continue;
    const normal = {
      x: normalRaw.x / normalLength,
      y: normalRaw.y / normalLength,
      z: normalRaw.z / normalLength,
    };
    const centre = {
      x: (a.x + b.x + c.x) / 3,
      y: (a.y + b.y + c.y) / 3,
      z: (a.z + b.z + c.z) / 3,
    };
    const values = [
      hostField(centre),
      ...certificate.surfaces.map((surface) => evaluateFeatureSurface(surface, centre)),
    ];
    const activeMaximum = Math.max(...values);
    if (Math.max(...values.slice(1)) < values[0] - activeBand) continue;
    const expected = certificate.surfaces
      .filter((surface, surfaceIndex) => values[surfaceIndex + 1] >= activeMaximum - activeBand)
      .map((surface) => surface.normal);
    if (!expected.length) continue;
    const angle = Math.min(...expected.map((expectedNormal) => (
      Math.acos(clamp(dot(normal, expectedNormal), -1, 1))
    )));
    if (angle > threshold) output.push(...positions.slice(offset, offset + 9));
  }

  return new Float32Array(output);
};

const creaseSegment = (certificate) => {
  const crease = certificate.creases[0];
  if (!crease) return new Float32Array();
  const anchorRadiusSquared = dot(crease.anchor, crease.anchor);
  const discriminant = FEATURE_PROJECTION_RADIUS ** 2 - anchorRadiusSquared;
  if (!(discriminant > 0)) return new Float32Array();
  const extent = Math.sqrt(discriminant);
  const a = {
    x: crease.anchor.x - crease.direction.x * extent,
    y: crease.anchor.y - crease.direction.y * extent,
    z: crease.anchor.z - crease.direction.z * extent,
  };
  const b = {
    x: crease.anchor.x + crease.direction.x * extent,
    y: crease.anchor.y + crease.direction.y * extent,
    z: crease.anchor.z + crease.direction.z * extent,
  };
  return new Float32Array([a.x, a.y, a.z, b.x, b.y, b.z]);
};

/**
 * Presentation adapter for the already frozen formal projection scenario.
 * It returns renderable evidence but does not redefine the formal metrics.
 */
export const buildFeatureProjectionLabResult = (config) => {
  const certificate = buildFeatureCertificate({
    kind: config.kind,
    transformId: config.transformId,
  });
  const hostGrid = buildGrid(config.resolution, config.phase, hostField);
  const scalarGrid = buildGrid(
    config.resolution,
    config.phase,
    (samplePoint) => compositeField(certificate, samplePoint),
  );
  const candidate = extractFeatureConstrainedTetrahedraRegion(hostGrid, certificate);
  const scalar = extractMarchingTetrahedraRegion(scalarGrid);
  const formal = runFeatureProjectionScenario(config);

  return Object.freeze({
    config: Object.freeze({ ...config, phase: Object.freeze([...config.phase]) }),
    formal,
    certificate,
    halfExtent: FEATURE_PROJECTION_HALF_EXTENT,
    radius: FEATURE_PROJECTION_RADIUS,
    scalar: Object.freeze({
      positions: scalar.positions,
      issuePositions: scalarIssueTriangles(scalar.positions, certificate, hostGrid.cellSize),
      triangleCount: scalar.triangleCount,
    }),
    candidate: Object.freeze({
      positions: candidate.positions,
      triangleSurfaceIds: candidate.triangleSurfaceIds,
      triangleCount: candidate.triangleCount,
    }),
    creaseSegments: creaseSegment(certificate),
  });
};
