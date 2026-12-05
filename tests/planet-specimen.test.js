import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';
import { extractTrilinearPlaneSegments } from '../src/core/surface/trilinearPlaneSection.js';
import { extractTrianglePlaneSegments } from '../src/core/surface/topologySection.js';

test('PLANET-001 keeps analytic truth, stored field, and mesh as separate evidence', () => {
  const specimen = createPlanetSpecimen();
  const { grid, mesh, metadata, truth } = specimen;

  assert.equal(metadata.specimenId, 'PLANET-001');
  assert.equal(grid.values.length, metadata.vertexResolution ** 3);
  assert.ok(grid.values instanceof Float64Array);
  assert.equal(grid.sampler, undefined, 'the populated specimen must not retain its callable source sampler');
  assert.ok(mesh.positions instanceof Float32Array);
  assert.ok(mesh.triangleCount > 0);
  assert.equal(metadata.meshOrientation, 'stored-tetrahedral-inside-outside-centroids');

  assert.ok(truth({ x: 0, y: 0, z: 0 }) > 0, 'the tunnel centre is analytic air');
  assert.ok(truth({ x: 0, y: 4, z: 0 }) < 0, 'the surrounding host is analytic solid');
  assert.ok(truth({ x: 11, y: 0, z: 0 }) > 0, 'the exterior is analytic air');

  const x = metadata.cellSize * 0.17320508075688773;
  const tolerance = metadata.cellSize * 1e-5;
  const fieldSection = extractTrilinearPlaneSegments(grid, { axis: 'x', coordinate: x, tolerance });
  const meshSection = extractTrianglePlaneSegments(mesh.positions, { axis: 'x', coordinate: x, tolerance });
  assert.ok(fieldSection.segmentCount > 0);
  assert.ok(meshSection.segmentCount > 0);
  assert.ok([...fieldSection.segments].every(Number.isFinite));
  assert.ok([...meshSection.segments].every(Number.isFinite));
  assert.equal(fieldSection.interpolation, 'trilinear-grid-restricted-to-bilinear-plane');
  assert.equal(meshSection.axis, 'x');
});
