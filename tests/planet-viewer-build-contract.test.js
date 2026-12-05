import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PLANET-001 exposes a stable visible build identity and measurable section context', async () => {
  const [html, viewer, css] = await Promise.all([
    readFile(new URL('../planet-viewer.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/planetViewer.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/styles/planet-viewer.css', import.meta.url), 'utf8'),
  ]);

  const buildId = 'PML-PLANET-001-METRICS-V1';
  assert.match(html, new RegExp('data-pml-build-id="' + buildId + '"'));
  assert.match(html, new RegExp('id="build-stamp"[^>]*>' + buildId));
  assert.match(html, new RegExp('id="footer-build-stamp"[^>]*>' + 'PLANET-001@1 · SECTION METRICS v1 · ' + buildId));
  assert.match(html, /id="section-context"/);
  assert.match(html, /Field → truth \/ truth → field/);
  assert.match(html, /Mesh → truth \/ truth → mesh/);

  assert.ok(viewer.includes("const BUILD_ID='" + buildId + "';"));
  assert.ok(viewer.includes('document.documentElement.dataset.pmlBuildId=BUILD_ID;'));
  assert.ok(viewer.includes("buildBranch:'revival/boot-to-planet-v0'"));
  assert.ok(viewer.includes("byId('section-context').textContent="));
  assert.ok(viewer.includes('distancePair(s.fieldAgreement)'));
  assert.ok(viewer.includes('distancePair(s.meshAgreement)'));

  assert.ok(css.includes('.build-stamp{'));
  assert.ok(css.includes('.section-context{'));
});
