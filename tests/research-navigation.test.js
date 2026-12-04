import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFile(resolve(root, path), 'utf8');

const routes = Object.freeze([
  ['./index.html', 'Workbench'],
  ['./foundation-grounding.html', 'Grounding'],
  ['./transition-stress.html', 'Transitions'],
  ['./feature-projection.html', 'Features'],
]);

test('main experiment workbench links to all research instruments', async () => {
  const app = await read('src/app/LabApp.js');
  for (const [href] of routes) {
    assert.ok(app.includes(`href="${href}"`), `missing workbench route ${href}`);
  }
});

for (const [currentRoute, currentLabel] of routes.slice(1)) {
  test(`${currentLabel} instrument links back to the full research workspace`, async () => {
    const path = currentRoute.slice(2);
    const html = await read(path);
    assert.match(html, /<nav class="lab-links" aria-label="Research workspaces">/);
    for (const [href] of routes) {
      assert.ok(html.includes(`href="${href}"`), `missing route ${href} in ${path}`);
    }
    assert.match(html, new RegExp(`href="\\.\\/${path.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}" aria-current="page"`));
  });
}

test('main workbench and standalone labs provide visible current-route semantics', async () => {
  const [globalCss, labCss] = await Promise.all([
    read('src/styles/global.css'),
    read('src/styles/transition-slab.css'),
  ]);
  assert.match(globalCss, /\.lab-links\s*\{/);
  assert.match(globalCss, /\.lab-links a\[aria-current=page\]/);
  assert.match(labCss, /\.lab-links\s*\{/);
  assert.match(labCss, /\.lab-links a\[aria-current=page\]/);
});
