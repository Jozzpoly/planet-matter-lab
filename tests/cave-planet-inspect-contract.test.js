import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('CAVE-001 Inspect is a view of the existing Planet Viewer and the same stored world specimen', async () => {
  const [html, viewer, viewport, caveSource, caveProjection, caveAdapter, queryBackend, css] = await Promise.all([
    readFile(new URL('../planet-viewer.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/planetViewer.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/render/PlanetVolumeViewport.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CavePlanetSpecimen.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CavePlanetProjection.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CavePlanetViewerSpecimen.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/createTrilinearWorldQuery.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/styles/planet-viewer.css', import.meta.url), 'utf8'),
  ]);

  assert.match(viewer, /new URLSearchParams\(location\.search\)\.get\('world'\)==='CAVE-001'/);
  assert.ok(viewer.includes("const BUILD_ID='PML-PLANET-001-PRESENCE-V0';"));
  assert.ok(viewer.includes("const ACTIVE_BUILD_ID=isCaveMode?'PML-CAVE-001-INSPECT-V0':BUILD_ID;"));
  assert.ok(viewer.includes("createCavePlanetSpecimen()"));
  assert.ok(viewer.includes("createCavePlanetProjection(caveSource)"));
  assert.ok(viewer.includes("createCavePlanetViewerSpecimen(caveSource,caveProjection)"));
  assert.ok(viewer.includes("createTrilinearWorldQuery({specimen:caveSource})"));
  assert.ok(viewer.includes("sampleWorldPoint:(point)=>caveQuery.samplePoint(point)"));
  assert.ok(viewer.includes("if(isCaveMode)bootCaveViewer();"));
  assert.ok(viewer.includes("else bootPlanetViewer();"));

  assert.ok(caveSource.includes("samplingMethod: 'uniform-cartesian-vertex-samples-f64'"));
  assert.ok(caveProjection.includes("extractMarchingTetrahedra(grid)"));
  assert.ok(caveProjection.includes("disposable-projection-not-matter-authority"));
  assert.ok(caveAdapter.includes("grid: specimen.grid"));
  assert.ok(caveAdapter.includes("mesh: projection.mesh"));
  assert.ok(queryBackend.includes("sampleTrilinearScalarField(grid, point)"));

  assert.ok(viewport.includes("this.meshOnly=specimen.metadata.viewerProfile==='cave-inspect-v0'"));
  assert.ok(viewport.includes("this.sectionBuffers=this.meshOnly?null:this.updateSection(this.clipX)"));
  assert.ok(viewport.includes("CAVE-001 Inspect supports stored field or its disposable mesh projection."));
  assert.ok(viewport.includes("caveView(){"));
  assert.ok(viewport.includes("if(this.meshOnly)return null;"));

  assert.match(html, /id="cave-query-card"/);
  assert.match(html, /id="cave-world-identity"/);
  assert.match(html, /id="cave-field-backend"/);
  assert.match(html, /id="warning-card"/);
  assert.match(html, /id="viewer-back-link"/);
  assert.ok(html.includes('planet-viewer.html?world=CAVE-001'));
  assert.ok(css.includes('[hidden]{display:none!important}'));

  // The legacy specimen route retains its original stable HTML build contract.
  assert.match(html, /data-pml-build-id="PML-PLANET-001-PRESENCE-V0"/);
  assert.match(html, /id="build-stamp"[^>]*>PML-PLANET-001-PRESENCE-V0/);
});
