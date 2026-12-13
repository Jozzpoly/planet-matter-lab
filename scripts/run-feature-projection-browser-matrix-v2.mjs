import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import {
  dispatchKey,
  launchStaticBrowser,
  setControlExpression,
  sleep,
  waitForDownload,
} from './browser-cdp-harness.mjs';

const repositoryRoot = process.cwd();
const artifactDirectory = path.join(repositoryRoot, 'artifacts');
const expectedBuild = 'feature-projection-lab-v0';
const checkpoint = (name, detail = '') => console.log(`FEATURE_PROJECTION_BROWSER_V2 stage=${name}${detail ? ` ${detail}` : ''}`);
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

await mkdir(artifactDirectory, { recursive: true });
const browser = await launchStaticBrowser({
  repositoryRoot,
  page: 'feature-projection.html',
  serverPort: 4178,
  debuggerPort: 9338,
  width: 1800,
  height: 1000,
  profilePrefix: 'pml-feature-projection-v2-',
});
const { session } = browser;

try {
  checkpoint('boot');
  await session.send('Page.navigate', { url: `${browser.baseUrl}/feature-projection.html?browser-matrix-v2=1` });
  await session.waitFor(
    `document.documentElement?.dataset?.page === 'feature-projection'
      && document.documentElement.dataset.pmlBuild === '${expectedBuild}'
      && document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) === 1`,
    'initial committed comparison',
  );

  const initial = await session.evaluate(`({
    page: document.documentElement.dataset.page,
    build: document.documentElement.dataset.pmlBuild,
    observer: document.documentElement.dataset.interactionContract,
    observerReady: document.documentElement.dataset.observerReady,
    runtimeError: document.documentElement.dataset.runtimeError,
    status: document.documentElement.dataset.sessionStatus,
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    draftHash: document.documentElement.dataset.draftHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
    viewMode: document.documentElement.dataset.viewMode,
    canvasCount: document.querySelectorAll('.projection-canvas').length,
    runButton: Boolean(document.querySelector('#run')),
    scalarTopology: document.querySelector('#scalar-topology-card')?.textContent,
    scalarFeature: document.querySelector('#scalar-feature-card')?.textContent,
    candidateTopology: document.querySelector('#candidate-topology-card')?.textContent,
    candidateFeature: document.querySelector('#candidate-feature-card')?.textContent,
  })`);
  assert(initial.page === 'feature-projection', `Unexpected page ${initial.page}`);
  assert(initial.build === expectedBuild, `Unexpected build ${initial.build}`);
  assert(initial.observer === 'passive-feature-projection-observer-v0', `Observer is not passive: ${initial.observer}`);
  assert(initial.observerReady === 'true', 'Observer did not become ready.');
  assert(initial.runtimeError === '', `Runtime error at boot: ${initial.runtimeError}`);
  assert(initial.runButton === false, 'A manual Run button exists.');
  assert(initial.canvasCount === 2, `Expected two canvases, found ${initial.canvasCount}.`);
  assert(initial.appliedHash === initial.draftHash, 'Initial draft and applied hashes differ.');
  assert(initial.certificateSignature, 'Certificate signature is missing.');
  assert(initial.viewMode === 'compare', `Initial view mode is ${initial.viewMode}.`);
  assert(initial.scalarTopology?.includes('PASS'), `Scalar topology card: ${initial.scalarTopology}`);
  assert(initial.scalarFeature?.includes('LOSS'), `Scalar fidelity card: ${initial.scalarFeature}`);
  assert(initial.candidateTopology?.includes('PASS'), `Candidate topology card: ${initial.candidateTopology}`);
  assert(initial.candidateFeature?.includes('EXACT'), `Candidate fidelity card: ${initial.candidateFeature}`);
  checkpoint('identity-pass', `run=${initial.runCount} hash=${initial.appliedHash} cert=${initial.certificateSignature}`);

  let viewRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  for (const [key, code, keyCode, mode] of [
    ['1', 'Digit1', 49, 'scalar'],
    ['2', 'Digit2', 50, 'candidate'],
    ['3', 'Digit3', 51, 'compare'],
  ]) {
    await dispatchKey(session, key, code, keyCode);
    await session.waitFor(
      `document.documentElement.dataset.viewMode === '${mode}'
        && Number(document.documentElement.dataset.viewRevision || 0) > ${viewRevision}`,
      `${mode} view mode`,
    );
    const state = await session.evaluate(`({
      revision: Number(document.documentElement.dataset.viewRevision || 0),
      runCount: Number(document.documentElement.dataset.runCount || 0),
      scalarHidden: document.querySelector('[data-panel="scalar"]')?.hidden,
      candidateHidden: document.querySelector('[data-panel="candidate"]')?.hidden,
    })`);
    assert(state.runCount === initial.runCount, `${mode} view created a run.`);
    if (mode === 'scalar') assert(!state.scalarHidden && state.candidateHidden, `Scalar visibility: ${JSON.stringify(state)}`);
    if (mode === 'candidate') assert(state.scalarHidden && !state.candidateHidden, `Candidate visibility: ${JSON.stringify(state)}`);
    if (mode === 'compare') assert(!state.scalarHidden && !state.candidateHidden, `Compare visibility: ${JSON.stringify(state)}`);
    viewRevision = state.revision;
  }
  checkpoint('view-modes-pass', `revision=${viewRevision}`);

  await session.evaluate(setControlExpression('#phase-x', 5));
  await session.waitFor(`document.documentElement.dataset.sessionStatus === 'editing-invalid'`, 'invalid phase');
  const invalid = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    draftHash: document.documentElement.dataset.draftHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
    banner: document.querySelector('#session-banner')?.textContent,
    issues: document.querySelector('#draft-issues')?.textContent,
    scalarFeature: document.querySelector('#scalar-feature-card')?.textContent,
    candidateFeature: document.querySelector('#candidate-feature-card')?.textContent,
  })`);
  assert(invalid.runCount === initial.runCount, 'Invalid phase created a run.');
  assert(invalid.appliedHash === initial.appliedHash, 'Invalid phase replaced applied evidence.');
  assert(invalid.draftHash !== invalid.appliedHash, 'Invalid draft hash equals applied hash.');
  assert(invalid.certificateSignature === initial.certificateSignature, 'Invalid phase changed certificate identity.');
  assert(invalid.banner?.includes('INVALID DRAFT') && invalid.banner.includes('Both panels remain frozen'), `Invalid banner: ${invalid.banner}`);
  assert(invalid.issues?.includes('Grid phase must remain'), `Invalid issue missing: ${invalid.issues}`);
  assert(invalid.scalarFeature?.includes('LOSS') && invalid.candidateFeature?.includes('EXACT'), 'Frozen evidence was relabelled.');
  checkpoint('invalid-freeze-pass');

  await session.evaluate(setControlExpression('#phase-x', 0.25));
  await session.waitFor(
    `document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) === ${initial.runCount + 1}`,
    'phase recovery',
  );
  const phaseRecovery = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
  })`);
  assert(phaseRecovery.appliedHash !== initial.appliedHash, 'Phase did not change applied hash.');
  assert(phaseRecovery.certificateSignature === initial.certificateSignature, 'Sampling phase changed certificate signature.');
  checkpoint('phase-pass', `hash=${phaseRecovery.appliedHash}`);

  await session.evaluate(setControlExpression('#transform', 'compound-shifted', ['change']));
  await session.waitFor(
    `document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) === ${initial.runCount + 2}`,
    'certificate transform',
  );
  const transformed = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
  })`);
  assert(transformed.appliedHash !== phaseRecovery.appliedHash, 'Transform did not change applied hash.');
  assert(transformed.certificateSignature !== phaseRecovery.certificateSignature, 'Transform did not change certificate signature.');
  checkpoint('transform-pass', `cert=${transformed.certificateSignature}`);

  const beforeViewRun = transformed.runCount;
  const beforeLayerRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.evaluate(`document.querySelector('[data-layer="issues"]')?.click(); true`);
  await session.waitFor(
    `Number(document.documentElement.dataset.viewRevision || 0) > ${beforeLayerRevision}
      && document.documentElement.dataset.lastViewAction === 'layer'`,
    'view-only layer change',
  );
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount || 0')) === beforeViewRun, 'Layer toggle created a run.');

  const canvasBox = await session.evaluate(`(() => {
    const rect = document.querySelector('[data-panel="scalar"] .projection-canvas')?.getBoundingClientRect();
    if (!rect) return null;
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  })()`);
  assert(canvasBox && canvasBox.width > 100 && canvasBox.height > 100, `Invalid canvas box: ${JSON.stringify(canvasBox)}`);
  const startX = canvasBox.x + canvasBox.width * 0.5;
  const startY = canvasBox.y + canvasBox.height * 0.5;
  const beforeOrbitRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.send('Page.bringToFront');
  await session.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved', x: startX, y: startY, button: 'none', buttons: 0, pointerType: 'mouse',
  });
  await sleep(25);
  await session.send('Input.dispatchMouseEvent', {
    type: 'mousePressed', x: startX, y: startY, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse',
  });
  for (let step = 1; step <= 8; step += 1) {
    await session.send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: startX + step * 12,
      y: startY + step * 5,
      button: 'left',
      buttons: 1,
      pointerType: 'mouse',
    });
    await sleep(25);
  }
  await session.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased', x: startX + 96, y: startY + 40, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse',
  });
  await session.waitFor(
    `Number(document.documentElement.dataset.viewRevision || 0) > ${beforeOrbitRevision}
      && document.documentElement.dataset.lastViewAction === 'orbit'`,
    'synchronized native orbit',
  );
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount || 0')) === beforeViewRun, 'Orbit created a run.');

  const beforeZoomRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.send('Input.dispatchMouseEvent', {
    type: 'mouseWheel', x: startX, y: startY, deltaX: 0, deltaY: -160, pointerType: 'mouse',
  });
  await session.waitFor(
    `Number(document.documentElement.dataset.viewRevision || 0) > ${beforeZoomRevision}
      && document.documentElement.dataset.lastViewAction === 'zoom'`,
    'synchronized native zoom',
  );
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount || 0')) === beforeViewRun, 'Zoom created a run.');
  checkpoint('view-isolation-pass');

  await session.evaluate(`(() => {
    const control = document.querySelector('#phase-y');
    control.focus();
    control.value = '0.13';
    control.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(40);
  const beforeResetRun = Number(await session.evaluate('document.documentElement.dataset.runCount || 0'));
  await dispatchKey(session, 'r', 'KeyR', 82);
  await session.waitFor(
    `document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) > ${beforeResetRun}
      && document.querySelector('#feature-kind')?.value === 'crease'
      && document.querySelector('#transform')?.value === 'z37-shifted'
      && document.querySelector('#resolution')?.value === '24'
      && document.querySelector('#phase-x')?.value === '0'
      && document.querySelector('#phase-y')?.value === '0'
      && document.querySelector('#phase-z')?.value === '0'
      && document.documentElement.dataset.viewMode === 'compare'`,
    'focused keyboard reset',
  );
  const resetState = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
    lastAction: document.documentElement.dataset.lastAction,
    lastViewAction: document.documentElement.dataset.lastViewAction,
  })`);
  assert(resetState.certificateSignature === initial.certificateSignature, 'Reset did not restore default certificate signature.');
  checkpoint('reset-pass', `run=${resetState.runCount}`);

  const expectedExportName = `feature-projection-run-${resetState.runCount}-${resetState.appliedHash}.json`;
  await session.evaluate(`document.querySelector('#export')?.click(); true`);
  const exportPath = await waitForDownload(browser.downloadDirectory, expectedExportName);
  const exportPayload = JSON.parse(await readFile(exportPath, 'utf8'));
  assert(exportPayload.configHash === resetState.appliedHash, `Export hash mismatch ${exportPayload.configHash}.`);
  assert(exportPayload.runSequence === resetState.runCount, `Export run mismatch ${exportPayload.runSequence}.`);
  assert(exportPayload.certificate?.signature === resetState.certificateSignature, 'Export certificate mismatch.');
  checkpoint('export-pass', expectedExportName);

  const screenshot = await session.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  const screenshotPath = path.join(artifactDirectory, 'feature-projection-browser-matrix.png');
  await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));

  const runtimeError = await session.evaluate('document.documentElement.dataset.runtimeError || ""');
  const browserIssues = session.events.filter((event) => (
    event.method === 'Runtime.exceptionThrown'
    || (event.method === 'Log.entryAdded' && ['error', 'warning'].includes(event.params?.entry?.level))
  ));
  assert(runtimeError === '', `Runtime error: ${runtimeError}`);
  assert(browserIssues.length === 0, `Browser errors/warnings: ${JSON.stringify(browserIssues)}`);

  const finalState = await session.evaluate(`({
    status: document.documentElement.dataset.sessionStatus,
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    draftHash: document.documentElement.dataset.draftHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
    viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
    viewMode: document.documentElement.dataset.viewMode,
    lastAction: document.documentElement.dataset.lastAction,
    lastViewAction: document.documentElement.dataset.lastViewAction,
    build: document.documentElement.dataset.pmlBuild,
  })`);
  const report = {
    status: 'pass',
    chromeExecutable: browser.chromeExecutable,
    viewport: { width: 1800, height: 1000 },
    initial,
    invalid,
    phaseRecovery,
    transformed,
    resetState,
    exportIdentity: {
      fileName: expectedExportName,
      configHash: exportPayload.configHash,
      runSequence: exportPayload.runSequence,
      certificateSignature: exportPayload.certificate.signature,
    },
    finalState,
    browserErrorCount: browserIssues.length,
    screenshot: 'artifacts/feature-projection-browser-matrix.png',
  };
  await writeFile(
    path.join(artifactDirectory, 'feature-projection-browser-matrix.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  checkpoint('complete', `runs=${finalState.runCount} viewRevision=${finalState.viewRevision}`);
  console.log(JSON.stringify(report));
} finally {
  await browser.cleanup();
}
