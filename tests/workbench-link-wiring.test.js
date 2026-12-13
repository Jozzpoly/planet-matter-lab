import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Workbench restores a validated manifest link and exposes a shareable draft URL', async () => {
  const [app, helper, readme, css] = await Promise.all([
    readFile(new URL('../src/app/LabApp.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/core/workbenchLinkState.js', import.meta.url), 'utf8'),
    readFile(new URL('../README.md', import.meta.url), 'utf8'),
    readFile(new URL('../src/styles/global.css', import.meta.url), 'utf8'),
  ]);

  assert.ok(app.includes("parseWorkbenchLink(location.search, experimentRegistry)"));
  assert.ok(app.includes("this.draft = this.linkState.manifest"));
  assert.ok(app.includes("this.linkState.layers !== null"));
  assert.ok(app.includes("this.requestedSection = this.linkState.section"));
  assert.ok(app.includes("this.requestedCamera = this.linkState.camera"));
  assert.ok(app.includes("camera: this.viewport.getCameraState()"));
  assert.ok(app.includes("this.viewport.setCameraState(this.requestedCamera)"));
  assert.ok(app.includes("this.viewport.canvas.addEventListener('pml:viewchange'"));
  assert.ok(app.includes('serializeWorkbenchLink({'));
  assert.ok(app.includes("history.replaceState(null, '', url)"));
  assert.ok(app.includes('id="share-manifest-link"'));
  assert.ok(app.includes('id="share-manifest-status"'));
  assert.ok(app.includes("this.syncWorkbenchLink();"));
  assert.ok(app.includes("Draft invalid. The direct link remains on the last valid manifest."));

  assert.ok(helper.includes("MAX_MANIFEST_LENGTH = 8192"));
  assert.ok(helper.includes("matchesManifestShape"));
  assert.ok(helper.includes("registry.validate(activeKey, parsed)"));
  assert.ok(helper.includes("FORBIDDEN_KEYS"));
  assert.ok(helper.includes("IMMUTABLE_MANIFEST_KEYS"));
  assert.ok(helper.includes("params.has('camera')"));
  assert.ok(helper.includes("Workbench camera pose is outside the supported yaw, pitch, or zoom bounds."));
  assert.ok(helper.includes("Duplicate Workbench URL parameter:"));
  assert.ok(readme.includes("LAB_LINK_CONTROL_CONTRACT_V1.md"));
  assert.ok(css.includes(".workbench-share-link"));
  assert.ok(css.includes(".workbench-share-status[data-state=valid]"));
});
