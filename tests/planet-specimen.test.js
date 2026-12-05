import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanetSpecimen } from '../src/core/planetSpecimen.js';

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
});
