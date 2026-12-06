// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createCavePlanetProjection } from '../src/core/world/CavePlanetProjection.js';
import { createCavePlanetViewerSpecimen } from '../src/core/world/CavePlanetViewerSpecimen.js';

test('CAVE-001 viewer adapter preserves the world grid and passes its projection separately', () => {
  const specimen = createCavePlanetSpecimen();
  const projection = createCavePlanetProjection(specimen);
  const viewer = createCavePlanetViewerSpecimen(specimen, projection);
  assert.equal(viewer.metadata.viewerProfile, 'cave-inspect-v0');
  assert.equal(viewer.metadata.radius, specimen.metadata.planetRadius);
  assert.equal(viewer.metadata.tunnelRadius, specimen.metadata.passageRadius);
  assert.equal(viewer.metadata.projectionAuthority, 'disposable-projection-not-matter-authority');
  assert.equal(viewer.grid, specimen.grid);
  assert.equal(viewer.mesh, projection.mesh);
  assert.equal(viewer.truth, specimen.analyticTruth);
  assert.deepEqual(viewer.metadata.initialTarget, specimen.metadata.chamberCenter);
});

test('CAVE-001 viewer adapter rejects a mesh without its specimen reference', () => {
  assert.throws(() => createCavePlanetViewerSpecimen({}, {}), /specimen and its disposable projection/);
});
