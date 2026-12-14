import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PLANET-001 exposes a stable visible build identity and measurable section context', async () => {
  const [html, viewer, css, viewport, linkState] = await Promise.all([
    readFile(new URL('../planet-viewer.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/planetViewer.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/styles/planet-viewer.css', import.meta.url), 'utf8'),
    readFile(new URL('../src/render/PlanetVolumeViewport.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/planetViewerLinkState.js', import.meta.url), 'utf8'),
  ]);

  const buildId = 'PML-PLANET-001-PRESENCE-V0';
  assert.match(html, new RegExp('data-pml-build-id="' + buildId + '"'));
  assert.match(html, new RegExp('id="build-stamp"[^>]*>' + buildId));
  assert.ok(html.includes('id="footer-build-stamp">PLANET-001@1 · SECTION METRICS + DIRECT LINK CONTROL v1 · ' + buildId));
  assert.match(html, /id="section-context"/);
  assert.match(html, /Field → truth \/ truth → field/);
  assert.match(html, /Mesh → truth \/ truth → mesh/);

  assert.ok(viewer.includes("const BUILD_ID='" + buildId + "';"));
  assert.ok(viewer.includes('document.documentElement.dataset.pmlBuildId=BUILD_ID;'));
  assert.ok(html.includes('data-pml-build-branch="main"'));
  assert.equal(viewer.split('buildBranch:document.documentElement.dataset.pmlBuildBranch||null').length - 1, 2);
  assert.ok(!viewer.includes('revival/boot-to-planet-v0'));
  assert.ok(viewer.includes("byId('section-context').textContent="));
  assert.ok(viewer.includes('distancePair(s.fieldAgreement)'));
  assert.ok(viewer.includes('distancePair(s.meshAgreement)'));
  assert.ok(viewer.includes('const sectionRange=meta.radius*0.999;'));
  assert.ok(viewer.includes("clipInput.step='any';"));
  assert.ok(viewer.includes('const applyWallPreset=(thicknessCells)=>{'));
  assert.ok(viewer.includes('byId(\'wall-preset-15\').addEventListener'));
  assert.ok(viewer.includes('byId(\'wall-preset-05\').addEventListener'));
  assert.ok(viewer.includes('byId(\'wall-preset-01\').addEventListener'));
  assert.ok(html.includes('id="link-profile-status"'));
  assert.ok(html.includes('id="link-state-url"'));
  assert.ok(viewer.includes('parsePlanetViewerLink(location.search,meta)'));
  assert.ok(viewer.includes('serializePlanetViewerLink(currentLinkState())'));
  assert.ok(viewer.includes('history.replaceState(null,\'\',url)'));
  assert.ok(viewer.includes('getShareUrl:'));
  assert.ok(viewer.includes("camera:currentView==='custom'?viewport.getCameraState():null"));
  assert.ok(viewer.includes("canvas.addEventListener('pml:viewchange'"));
  assert.ok(viewer.includes('viewport.setCameraState(profile.camera)'));
  assert.ok(viewport.includes('getCameraState(){'));
  assert.ok(viewport.includes('setCameraState(state){'));
  assert.ok(viewport.includes('clampCameraTarget(target){'));
  assert.ok(viewport.includes('this.target=this.clampCameraTarget('));
  assert.ok(!viewer.includes('linkProfileOrigin'));
  assert.ok(viewport.includes("new CustomEvent('pml:viewchange')"));
  assert.ok(linkState.includes("const controlKeys = ['pml', 'mode', 'view', 'camera'"));
  assert.ok(html.includes('clip=on&amp;wall=0.5&amp;side=negative&amp;samples=on&amp;probe=1.5%2C0'));
  assert.ok(viewer.includes("camera:currentView==='custom'?viewport.getCameraState():null"));
  assert.ok(viewer.includes("canvas.addEventListener('pml:viewchange'"));
  assert.ok(viewer.includes('viewport.setCameraState(profile.camera)'));
  assert.ok(html.includes('camera=') || html.includes('view=custom'));
  const radius = 10;
  const cellSize = 2 / 3;
  const tunnelRadius = 2 * cellSize;
  const presetCoordinates = [1.5, 0.5, 0.1].map((wallCells) => {
    const outerRadius = tunnelRadius + wallCells * cellSize;
    return Math.sqrt(radius ** 2 - outerRadius ** 2);
  });
  assert.deepEqual(presetCoordinates.map((value) => Number(value.toFixed(3))), [9.724, 9.860, 9.902]);
  assert.ok(presetCoordinates.every((value) => value < radius * 0.999));

  assert.ok(css.includes('.build-stamp{'));
  assert.ok(css.includes('.section-context{'));
});
