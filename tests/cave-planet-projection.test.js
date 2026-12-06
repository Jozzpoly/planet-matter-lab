// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createCavePlanetProjection } from '../src/core/world/CavePlanetProjection.js';

test('CAVE-001 mesh is a disposable projection of the stored sample snapshot', () => {
  const specimen = createCavePlanetSpecimen();
  const projection = createCavePlanetProjection(specimen);
  assert.equal(projection.authority, 'disposable-projection-not-matter-authority');
  assert.equal(projection.diagnostics.sourceWorldId, 'CAVE-001');
  assert.equal(projection.diagnostics.sourceGridResolution, 56);
  assert.equal(projection.diagnostics.projection, 'six-tetrahedron-piecewise-linear-surface');
  assert.equal(projection.mesh.metadata.method, 'marching-tetrahedra');
  assert.ok(projection.mesh.triangleCount > 10000);
  assert.ok(projection.mesh.positions instanceof Float32Array);
});

test('CAVE-001 surface projection preserves one closed manifold boundary in the bounded fixture', () => {
  const specimen = createCavePlanetSpecimen();
  const projection = createCavePlanetProjection(specimen);
  assert.equal(projection.topology.connectedComponentCount, 1);
  assert.equal(projection.topology.eulerCharacteristic, 2);
  assert.equal(projection.topology.boundaryEdgeCount, 0);
  assert.equal(projection.topology.nonManifoldEdgeCount, 0);
  assert.equal(projection.topology.degenerateFaceCount, 0);
  assert.equal(projection.topology.components[0].genus, 0);
});

test('CAVE-001 mesh vertices remain within a bounded analytic-reference residual', () => {
  const specimen = createCavePlanetSpecimen();
  const projection = createCavePlanetProjection(specimen);
  assert.ok(projection.diagnostics.maximumVertexResidual < specimen.metadata.cellSize * 0.5);
  assert.ok(projection.diagnostics.rmsVertexResidual < 0.02);
  assert.equal(projection.diagnostics.residualUnit, 'world-unit-of-analytic-implicit-function');
});
