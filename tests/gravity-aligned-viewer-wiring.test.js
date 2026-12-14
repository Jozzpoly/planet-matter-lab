// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('planetary-ramp Presence uses the gravity motor through the viewport adapter', async () => {
  const [viewer, controller, adapter, motor, html] = await Promise.all([
    read('src/planetViewer.js'),
    read('src/render/GravityAlignedPawnController.js'),
    read('src/render/GravityAlignedPawnAdapter.js'),
    read('src/core/world/GravityAlignedCapsuleMotor.js'),
    read('planet-viewer.html'),
  ]);

  assert.match(viewer, /import \{ createGravityAlignedPawnController \} from '\.\/render\/GravityAlignedPawnController\.js'/);
  assert.match(viewer, /if\(isPlanetaryRampMode\)\s*\{[\s\S]*?presenceToggle\.addEventListener\('click'/);
  assert.match(viewer, /presence-control'\)\.hidden=false/);
  assert.match(viewer, /staticShapeMaxDepth:isPlanetaryRampMode\?14:undefined/);
  assert.match(viewer, /surface bond OFF/);

  assert.match(controller, /createGravityAlignedCapsuleWalker/);
  assert.match(controller, /stepGravityAlignedCapsuleWalker/);
  assert.match(controller, /toGravityAlignedMotorInput/);
  assert.match(controller, /toGravityAlignedViewportPawn/);
  assert.match(controller, /viewport\.camera\(\)/);
  assert.match(controller, /viewport\.setPawnState\(pawn\)/);

  assert.match(adapter, /export const toGravityAlignedViewportPawn/);
  assert.match(adapter, /export const toGravityAlignedMotorInput/);
  assert.match(motor, /export const createGravityAlignedCapsuleWalker/);
  assert.match(motor, /export const stepGravityAlignedCapsuleWalker/);

  assert.match(html, /id="presence-normal-gap"/);
  assert.match(html, /id="presence-step-cost"/);
  assert.match(html, /walkable-planetary-ramp-v2/);
});

test('ramp Presence remains a candidate, not an accepted surface-bond or Play mode', async () => {
  const [viewer, html, map] = await Promise.all([
    read('src/planetViewer.js'),
    read('planet-viewer.html'),
    read('agent-capabilities.json').then(JSON.parse),
  ]);

  assert.match(viewer, /documentElement\.dataset\.pmlSurfaceBond='off'/);
  assert.match(viewer, /surface bond OFF in canonical main/);
  assert.doesNotMatch(viewer, /surfaceBond\s*:\s*['"]snap['"]/);
  assert.match(html, /the planetary-ramp Presence preview uses the gravity-aligned capsule/);
  assert.ok(!map.linkContracts.some((contract) =>
    contract.id === 'cave-gravity-aligned-presence-preview'
    && contract.verification?.reachability?.OWNER_PRODUCT_PASS === 'pass'));
});

test('browser telemetry measures the controller step and local support-normal gap separately', async () => {
  const [viewer, diagnostics] = await Promise.all([
    read('src/planetViewer.js'),
    read('src/render/GravityAlignedPawnDiagnostics.js'),
  ]);

  assert.match(viewer, /const started=performance\.now\(\);\s*const stepped=gravityWalkerController\.step/);
  assert.match(viewer, /gravityWalkerStepCosts\.push\(gravityWalkerLastStepCost\)/);
  assert.match(viewer, /gravityWalkerSupportTransitions\+\+'?/);
  assert.match(viewer, /measureGravityAlignedNormalGap\(caveQuery,walker/);
  assert.match(diagnostics, /!walker\.grounded\s*\|\|\s*!walker\.supportNormal/);
  assert.match(diagnostics, /walker\.halfSegmentLength/);
  assert.match(diagnostics, /normalGap:\s*axisToBoundary\s*-\s*walker\.radius/);
  assert.match(diagnostics, /local tangent-plane support gap/);
});
