import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { extractMarchingTetrahedra } from '../src/core/surface/marchingTetrahedra.js';
import { measureMeshClosure, measureTriangleSoup } from '../src/core/surface/meshMetrics.js';
import { cloneSur001Manifest, runSur001 } from '../src/core/experiments/sur001.js';
import { cloneSur002Manifest, runSur002 } from '../src/core/experiments/sur002.js';

test('marching tetrahedra produces a closed two-manifold sphere even through exact zero vertices', () => {
  const radius = 10, cellResolution = 24, padding = 3;
  const cellSize = 2 * radius / (cellResolution - 2 * padding);
  const sampler = (point) => Math.hypot(point.x, point.y, point.z) - radius;
  const grid = new ScalarVertexGrid({ cellResolution, cellSize, sampler });
  const mesh = extractMarchingTetrahedra(grid);
  const closure = measureMeshClosure(mesh.positions, cellSize * 1e-6);
  assert.ok(mesh.triangleCount > 0);
  assert.deepEqual(closure, { uniqueEdgeCount: mesh.triangleCount * 3 / 2, boundaryEdgeCount: 0, nonManifoldEdgeCount: 0 });
});

test('SUR-001 removes exposed-face L1 bias for a smooth sphere', () => {
  const report = runSur001();
  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'pass');
  assert.ok(report.metrics.relativeSurfaceAreaError < 0.01);
  assert.ok(report.metrics.relativeVolumeError < 0.01);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
});

test('smooth sphere reconstruction converges with resolution', () => {
  const lowManifest = cloneSur001Manifest(); lowManifest.parameters.cellResolution = 16; lowManifest.parameters.paddingCells = 2;
  const highManifest = cloneSur001Manifest(); highManifest.parameters.cellResolution = 40; highManifest.parameters.paddingCells = 5;
  const low = runSur001(lowManifest), high = runSur001(highManifest);
  assert.ok(high.metrics.relativeSurfaceAreaError < low.metrics.relativeSurfaceAreaError);
  assert.ok(high.metrics.relativeVolumeError < low.metrics.relativeVolumeError);
  assert.ok(high.metrics.meanNormalErrorRadians < low.metrics.meanNormalErrorRadians);
});

test('SUR-002 improves global geometry but exposes unresolved sharp-feature area', () => {
  const report = runSur002();
  assert.equal(report.status, 'pass');
  assert.equal(report.assessment, 'warning');
  assert.ok(report.metrics.maximumRelativeSurfaceAreaError < 0.05);
  assert.ok(report.metrics.maximumDeviatingAreaFraction > report.manifest.tolerances.deviatingAreaFraction);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
});

test('sharp-feature deviation shrinks but is not eliminated by resolution', () => {
  const lowManifest = cloneSur002Manifest(); lowManifest.parameters.cellResolution = 16; lowManifest.parameters.paddingCells = 3;
  const highManifest = cloneSur002Manifest(); highManifest.parameters.cellResolution = 48; highManifest.parameters.paddingCells = 6;
  const low = runSur002(lowManifest), high = runSur002(highManifest);
  assert.ok(high.metrics.maximumDeviatingAreaFraction < low.metrics.maximumDeviatingAreaFraction);
  assert.ok(high.metrics.maximumDeviatingAreaFraction > 0.08);
});

test('triangle soup volume is positive after outward orientation', () => {
  const report = runSur001();
  const measured = measureTriangleSoup(report.evidence.trianglePositions);
  assert.ok(measured.signedVolume > 0);
});
