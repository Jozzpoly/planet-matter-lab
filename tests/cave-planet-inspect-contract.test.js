import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildMeshData } from '../src/render/PlanetVolumeViewport.js';

test('CAVE-001 Inspect is a view of the existing Planet Viewer and the same stored world specimen', async () => {
  const [html, viewer, viewport, caveSource, caveProjection, caveAdapter, queryBackend, cameraPresets, css, manifestText, buildScript] = await Promise.all([
    readFile(new URL('../planet-viewer.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/planetViewer.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/render/PlanetVolumeViewport.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CavePlanetSpecimen.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CavePlanetProjection.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CavePlanetViewerSpecimen.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/createTrilinearWorldQuery.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/world/CaveCameraPresets.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/styles/planet-viewer.css', import.meta.url), 'utf8'),
    readFile(new URL('../pml-build.json', import.meta.url), 'utf8'),
    readFile(new URL('../scripts/build.mjs', import.meta.url), 'utf8'),
  ]);

  assert.ok(viewer.includes("const initialUrlParams=new URLSearchParams(location.search);"));
  assert.ok(viewer.includes("const isCaveMode=initialUrlParams.get('world')==='CAVE-001';"));
  assert.ok(viewer.includes("const BUILD_ID='PML-PLANET-001-PRESENCE-V0';"));
  assert.ok(viewer.includes("const ACTIVE_BUILD_ID=isPlanetaryRampMode?'PML-CAVE-PLANETARY-RAMP-V2-EXPERIMENTAL':isWalkableCaveMode?'PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL':isCaveMode?'PML-CAVE-001-INSPECT-V0':BUILD_ID;"));
  assert.ok(viewer.includes("const caveSource=isCaveMode?createCavePlanetSpecimen(isRoundedCaveMode?{geometryProfile:caveProfile,halfExtent:isPlanetaryRampMode?13:12,cellResolution:isPlanetaryRampMode?67:62}:{}):null;"));
  assert.ok(viewer.includes("createCavePlanetProjection(caveSource)"));
  assert.ok(viewer.includes("createCavePlanetViewerSpecimen(caveSource,caveProjection)"));
  assert.ok(viewer.includes("const caveQuery=isCaveMode?createTrilinearWorldQuery({")); 
  assert.ok(viewer.includes("specimen:caveSource,"));
  assert.ok(viewer.includes("sampleWorldPoint:(point)=>caveQuery.samplePoint(point)"));
  assert.ok(viewer.includes("caveUrlParams.get('cameraVersion')==='1'"));
  assert.ok(viewer.includes("url.searchParams.set('cameraVersion','1')"));
  assert.ok(viewer.includes("parseCaveCameraState(caveUrlParams.get('camera'),meta)"));
  assert.ok(viewer.includes("serializeCaveCameraState(viewport.getCameraState(),meta)"));
  assert.ok(viewer.includes("viewport.setCameraState(requestedCamera)"));
  const cameraRestoreStart = viewer.indexOf("  if(requestedCamera){");
  const cameraRestoreEnd = viewer.indexOf("  byId('show-samples')", cameraRestoreStart);
  assert.ok(cameraRestoreStart >= 0 && cameraRestoreEnd > cameraRestoreStart);
  const cameraRestoreFlow = viewer.slice(cameraRestoreStart, cameraRestoreEnd);
  assert.match(cameraRestoreFlow, /if\(requestedCamera\)\{\s+viewport\.setCameraState\(requestedCamera\);\s+markCustomCaveCamera\(\{updateUrl:false\}\);\s+\}else\{\s+setCaveView\(requestedView,\{updateUrl:false\}\);\s+\}\s+syncCaveUrl\(\);/);
  assert.ok(!cameraRestoreFlow.includes("setCaveView(requestedView);"), 'a later named-preset call must not overwrite the restored custom camera');
  assert.ok(viewer.includes("canvas.addEventListener('pml:viewchange',()=>markCustomCaveCamera())"));
  assert.ok(viewer.includes("cameraState:viewport.getCameraState()"));
  assert.ok(viewer.includes("const requestedView=allowedViews.has(caveUrlParams.get('view'))?caveUrlParams.get('view'):'entrance';"));
  assert.ok(viewer.includes("const requestedMode=allowedModes.has(caveUrlParams.get('mode'))?caveUrlParams.get('mode'):'mesh';"));
  assert.ok(viewer.includes("applyCaveMode(requestedMode,{updateUrl:false})"));
  assert.ok(viewer.includes("byId('view-label').textContent=mode==='field'"));
  assert.ok(viewer.includes("byId('surface-mode').addEventListener('change',()=>applyCaveMode(byId('surface-mode').value))"));
  assert.ok(viewer.includes("setCameraPreset:(preset)=>setCaveView(preset)"));
  assert.ok(viewer.includes("getCameraDiagnostics:()=>({"));
  assert.ok(viewer.includes("renderDiagnosticsEnabled=caveUrlParams.get('renderDebug')==='1'"));
  assert.ok(viewer.includes("renderDiagnosticsPanel.hidden=!renderDiagnosticsEnabled"));
  assert.ok(viewer.includes("canvas.addEventListener('pml:renderdiagnostics',updateRenderDiagnostics)"));
  assert.ok(viewer.includes("renderDiagnostics:viewport.getRenderDiagnostics()"));
  assert.ok(viewer.includes("fetch('./pml-build.json',{cache:'no-store'})"));
  assert.ok(viewer.includes("dataset.pmlSourceRevision"));
  assert.ok(viewer.includes("manifest?.buildIds?.cave!=='PML-CAVE-001-INSPECT-V0'"));
  assert.ok(buildScript.includes("await cp('pml-build.json', 'dist/pml-build.json');"));
  const buildManifest=JSON.parse(manifestText);
  assert.equal(buildManifest.schema,'pml.build-provenance');
  assert.match(buildManifest.sourceCodeCheckpoint,/^[0-9a-f]{40}$/);
  assert.match(buildManifest.sourceTestCheckpoint,/^[0-9a-f]{40}$/);
  assert.ok(viewer.includes("if(isCaveMode)bootCaveViewer();"));
  assert.ok(viewer.includes("else bootPlanetViewer();"));

  assert.ok(caveSource.includes("samplingMethod: 'uniform-cartesian-vertex-samples-f64'"));
  assert.ok(caveProjection.includes("extractMarchingTetrahedra(grid)"));
  assert.ok(caveProjection.includes("disposable-projection-not-matter-authority"));
  assert.ok(caveProjection.includes("implicit-field-unit-not-geometric-distance"));
  assert.ok(caveAdapter.includes("grid: specimen.grid"));
  assert.ok(caveAdapter.includes("mesh: projection.mesh"));
  assert.ok(queryBackend.includes("sampleTrilinearScalarField(grid, point)"));

  assert.ok(cameraPresets.includes("preset === 'exterior'"));
  assert.ok(cameraPresets.includes("preset === 'entrance'"));
  assert.ok(cameraPresets.includes("preset === 'chamber'"));
  assert.ok(cameraPresets.includes("export const parseCaveCameraState"));
  assert.ok(cameraPresets.includes("export const serializeCaveCameraState"));
  assert.ok(viewport.includes("this.meshOnly=specimen.metadata.viewerProfile==='cave-inspect-v0'"));
  assert.ok(viewport.includes("this.sectionBuffers=this.meshOnly?null:this.updateSection(this.clipX)"));
  assert.ok(viewport.includes("CAVE-001 Inspect supports stored field or its disposable mesh projection."));
  assert.ok(viewport.includes("caveView(preset='chamber')"));
  assert.ok(viewport.includes("createCaveCameraPreset(this.specimen.metadata,preset)"));
  assert.ok(viewport.includes("setCameraPose(position,target)"));
  assert.ok(viewport.includes("const drainGlErrors = (gl) => {"));
  assert.ok(viewport.includes("drawMesh(matrix,frame,diagnosticsEnabled=this.renderDiagnosticsEnabled)"));
  assert.ok(viewport.includes("gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)"));
  assert.ok(viewport.includes("gl.getUniform(p,location)"));
  assert.ok(viewport.includes("shaderMatrixMatchesCpu:matrixMatches"));
  assert.ok(viewport.includes("gl.isEnabled(gl.CULL_FACE)"));
  assert.ok(viewport.includes("gl.drawArrays(gl.TRIANGLES,0,this.meshVertexCount)"));
  assert.ok(viewport.includes("afterSetup:setupErrors"));
  assert.ok(viewport.includes("afterDraw:drawErrors"));
  assert.ok(viewport.includes("afterAttributeCleanup:cleanupErrors"));
  assert.ok(viewport.includes("gl.readPixels(readPixelX,readPixelY,readPixelWidth,readPixelHeight,gl.RGBA,gl.UNSIGNED_BYTE,centrePixels)"));
  assert.ok(viewport.includes("pixelSamples.push(Array.from(centrePixels.subarray(offset,offset+4)))"));
  assert.ok(viewport.includes("framebufferReadback:{"));
  assert.ok(viewport.includes("afterPixelRead:pixelReadErrors"));
  assert.ok(viewport.includes("expectedBufferBytes:this.meshData.byteLength"));
  assert.ok(viewport.includes("shaderMatrixMatchesCpu:matrixMatches"));
  assert.ok(viewport.includes("getRenderDiagnostics(){return this.lastRenderDiagnostics;}"));
  assert.ok(viewport.includes("setRenderDiagnosticsEnabled(enabled)"));
  assert.ok(viewport.includes("if(!diagnosticsEnabled){"));
  assert.ok(viewer.includes("viewport.setRenderDiagnosticsEnabled(renderDiagnosticsEnabled)"));
  assert.ok(viewport.includes("pml:renderdiagnostics"));

  assert.match(html, /id="cave-query-card"/);
  assert.match(html, /id="cave-world-identity"/);
  assert.match(html, /id="cave-source-revision"/);
  assert.match(html, /id="cave-test-revision"/);
  assert.match(html, /id="cave-field-backend"/);
  assert.match(html, /id="cave-opening-size"/);
  assert.match(html, /id="cave-share-view-url"/);
  assert.match(html, /id="cave-render-diagnostics"[^>]*hidden/);
  assert.match(html, /id="cave-render-diagnostics-text"/);
  assert.match(html, /id="planet-view-buttons"/);
  assert.match(html, /id="cave-view-buttons"[^>]*hidden/);
  assert.match(html, /id="cave-view-exterior"/);
  assert.match(html, /id="cave-view-entrance"/);
  assert.match(html, /id="cave-view-chamber"/);
  assert.ok(html.includes('id="view-outside" class="secondary" type="button">Outside</button>'));
  assert.ok(html.includes('id="view-tunnel" class="secondary" type="button">Inside tunnel</button>'));
  assert.ok(viewer.includes("hide('planet-view-buttons')"));
  assert.ok(viewer.includes("byId('cave-view-buttons').hidden=false"));
  assert.ok(viewer.includes("byId('cave-view-entrance').addEventListener('click'"));
  assert.ok(viewer.includes("byId('view-tunnel').addEventListener('click',()=>{"));
  assert.match(html, /id="warning-card"/);
  assert.match(html, /id="viewer-back-link"/);
  assert.match(html, /aria-label="CAVE-001 camera presets"/);
  assert.ok(html.includes('planet-viewer.html?world=CAVE-001'));
  assert.ok(css.includes('[hidden]{display:none!important}'));
  assert.ok(css.includes('.cave-view-buttons button[aria-pressed=true]'));
  assert.ok(css.includes('.render-diagnostics pre{'));

  // The legacy specimen route retains its original stable HTML build contract.
  assert.match(html, /data-pml-build-id="PML-PLANET-001-PRESENCE-V0"/);
  assert.match(html, /id="build-stamp"[^>]*>PML-PLANET-001-PRESENCE-V0/);
});


test('GPU mesh buffer packing preserves every source triangle and vertex in order', () => {
  const sourcePositions = new Float32Array([
    1, 2, 3,  2, 2, 3,  1, 3, 3,
    4, 5, 6,  4, 5, 7,  4, 6, 6,
    -2, 4, 8,  -1, 4, 8,  -2, 5, 8,
  ]);
  const packed = buildMeshData(sourcePositions);

  assert.equal(packed.length, sourcePositions.length * 2);
  assert.equal(packed.length / 18, sourcePositions.length / 9);
  assert.ok(packed.every(Number.isFinite), 'every packed position and normal must be finite');

  const unpackedPositions = new Float32Array(sourcePositions.length);
  for (let vertex = 0; vertex < sourcePositions.length / 3; vertex += 1) {
    const packedOffset = vertex * 6;
    unpackedPositions.set(packed.subarray(packedOffset, packedOffset + 3), vertex * 3);
  }
  assert.deepEqual(unpackedPositions, sourcePositions, 'all source vertices must be copied exactly once and in source order');

  let maximumNormalLengthError = 0;
  let maximumWithinTriangleNormalDifference = 0;
  for (let triangle = 0; triangle < sourcePositions.length / 9; triangle += 1) {
    const triangleOffset = triangle * 18;
    const nx = packed[triangleOffset + 3];
    const ny = packed[triangleOffset + 4];
    const nz = packed[triangleOffset + 5];
    maximumNormalLengthError = Math.max(
      maximumNormalLengthError,
      Math.abs(Math.hypot(nx, ny, nz) - 1),
    );
    for (let vertex = 1; vertex < 3; vertex += 1) {
      const normalOffset = triangleOffset + vertex * 6 + 3;
      maximumWithinTriangleNormalDifference = Math.max(
        maximumWithinTriangleNormalDifference,
        Math.abs(packed[normalOffset] - nx),
        Math.abs(packed[normalOffset + 1] - ny),
        Math.abs(packed[normalOffset + 2] - nz),
      );
    }
  }
  assert.ok(maximumNormalLengthError < 1e-6, 'each triangle normal must remain normalized');
  assert.equal(maximumWithinTriangleNormalDifference, 0, 'all three vertices of a triangle must share its face normal');
});
