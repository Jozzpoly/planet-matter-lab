import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const repositoryRoot = process.cwd();
const artifactDirectory = path.join(repositoryRoot, 'artifacts');
const serverPort = 4176;
const debuggerPort = 9336;
const baseUrl = `http://127.0.0.1:${serverPort}`;
const expectedBuild = 'feature-projection-lab-v0';
const checkpoint = (name, detail = '') => console.log(`FEATURE_PROJECTION_BROWSER stage=${name}${detail ? ` ${detail}` : ''}`);

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const firstAccessible = async (candidates) => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    try { await access(candidate); return candidate; } catch {}
  }
  return null;
};

const waitForHttp = async (url, label, timeoutMs = 15000) => {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
      lastError = new Error(`${label} returned HTTP ${response.status}.`);
    } catch (error) { lastError = error; }
    await sleep(100);
  }
  throw new Error(`${label} did not become ready: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
};

const transientContextError = (error) => {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes('Inspected target navigated or closed')
    || message.includes('Execution context was destroyed')
    || message.includes('Cannot find context with specified id')
    || message.includes('Cannot read properties of null');
};

class CdpSession {
  constructor(webSocketUrl) {
    this.socket = new WebSocket(webSocketUrl);
    this.nextId = 0;
    this.pending = new Map();
    this.events = [];
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', reject, { once: true });
    });
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const pending = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(`${pending.method}: ${JSON.stringify(message.error)}`));
        else pending.resolve(message.result);
        return;
      }
      this.events.push(message);
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve, reject, method });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const response = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (response.exceptionDetails) throw new Error(`Browser evaluation failed: ${JSON.stringify(response.exceptionDetails)}`);
    return response.result.value;
  }

  async waitFor(expression, label, timeoutMs = 45000) {
    const deadline = Date.now() + timeoutMs;
    let lastValue = null;
    let lastError = null;
    while (Date.now() < deadline) {
      try {
        lastValue = await this.evaluate(expression);
        lastError = null;
        if (lastValue) return lastValue;
      } catch (error) {
        if (!transientContextError(error)) throw error;
        lastError = error;
      }
      await sleep(100);
    }
    throw new Error(`Timed out waiting for ${label}; last value: ${JSON.stringify(lastValue)}; last error: ${lastError instanceof Error ? lastError.message : 'none'}`);
  }

  close() { this.socket.close(); }
}

const chromeExecutable = await firstAccessible([
  process.env.PML_CHROME_BIN,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]);
assert(chromeExecutable, 'No Chromium/Chrome executable was found for feature projection validation.');
await access(path.join(repositoryRoot, 'dist', 'feature-projection.html'));
await mkdir(artifactDirectory, { recursive: true });

const profileDirectory = await mkdtemp(path.join(os.tmpdir(), 'pml-feature-projection-browser-'));
const downloadDirectory = path.join(profileDirectory, 'downloads');
await mkdir(downloadDirectory, { recursive: true });
const server = spawn('python3', ['-m', 'http.server', String(serverPort), '--bind', '127.0.0.1', '--directory', 'dist'], {
  cwd: repositoryRoot,
  stdio: ['ignore', 'pipe', 'pipe'],
});
const chrome = spawn(chromeExecutable, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--disable-background-networking',
  '--disable-default-apps',
  '--disable-extensions',
  '--no-first-run',
  '--remote-allow-origins=*',
  `--remote-debugging-port=${debuggerPort}`,
  `--user-data-dir=${profileDirectory}`,
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });

let session = null;
const cleanup = async () => {
  try { session?.close(); } catch {}
  try { chrome.kill('SIGKILL'); } catch {}
  try { server.kill('SIGKILL'); } catch {}
  await sleep(100);
  await rm(profileDirectory, { recursive: true, force: true }).catch(() => {});
};

const setControl = (selector, value, events = ['input', 'change']) => `(() => {
  const control = document.querySelector(${JSON.stringify(selector)});
  if (!control) throw new Error('Missing control ${selector}');
  control.value = ${JSON.stringify(String(value))};
  ${events.map((type) => `control.dispatchEvent(new Event('${type}', { bubbles: true }));`).join('\n  ')}
  return true;
})()`;

const key = async (value, code, virtualKeyCode) => {
  await session.send('Input.dispatchKeyEvent', {
    type: 'keyDown', key: value, code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
  await session.send('Input.dispatchKeyEvent', {
    type: 'keyUp', key: value, code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
};

const waitForDownload = async (expectedName, timeoutMs = 10000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const names = await readdir(downloadDirectory).catch(() => []);
    if (names.includes(expectedName)) return path.join(downloadDirectory, expectedName);
    await sleep(100);
  }
  throw new Error(`Timed out waiting for exported file ${expectedName}.`);
};

try {
  checkpoint('boot');
  await waitForHttp(`${baseUrl}/feature-projection.html`, 'feature projection page');
  await waitForHttp(`http://127.0.0.1:${debuggerPort}/json/version`, 'Chromium debugger');
  const targetResponse = await fetch(`http://127.0.0.1:${debuggerPort}/json/new`, { method: 'PUT' });
  assert(targetResponse.ok, `Could not create Chromium target: HTTP ${targetResponse.status}.`);
  const target = await targetResponse.json();
  session = new CdpSession(target.webSocketDebuggerUrl);
  await session.open();
  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Log.enable');
  await session.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: downloadDirectory,
  });
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: 1800,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await session.send('Page.bringToFront');
  await session.send('Page.navigate', { url: `${baseUrl}/feature-projection.html?browser-matrix=1` });
  await sleep(150);

  await session.waitFor(
    `Boolean(document.documentElement?.dataset && document.documentElement.dataset.page === 'feature-projection' && document.documentElement.dataset.pmlBuild === '${expectedBuild}' && document.documentElement.dataset.sessionStatus === 'committed' && Number(document.documentElement.dataset.runCount || 0) === 1)`,
    'initial committed projection comparison',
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
  assert(initial.observerReady === 'true', 'Feature projection observer did not become ready.');
  assert(initial.runtimeError === '', `Runtime error at boot: ${initial.runtimeError}`);
  assert(initial.runButton === false, 'Feature projection lab unexpectedly exposes a manual Run button.');
  assert(initial.canvasCount === 2, `Expected two projection canvases, found ${initial.canvasCount}.`);
  assert(initial.appliedHash === initial.draftHash, 'Initial draft and applied hashes differ.');
  assert(initial.certificateSignature, 'Initial certificate signature is missing.');
  assert(initial.viewMode === 'compare', `Initial view mode is ${initial.viewMode}.`);
  assert(initial.scalarTopology?.includes('PASS'), `Scalar topology card is wrong: ${initial.scalarTopology}`);
  assert(initial.scalarFeature?.includes('LOSS'), `Scalar feature control does not expose loss: ${initial.scalarFeature}`);
  assert(initial.candidateTopology?.includes('PASS'), `Candidate topology card is wrong: ${initial.candidateTopology}`);
  assert(initial.candidateFeature?.includes('EXACT'), `Candidate feature card is wrong: ${initial.candidateFeature}`);
  checkpoint('identity-and-evidence-pass', `run=${initial.runCount} hash=${initial.appliedHash} cert=${initial.certificateSignature}`);

  const initialRun = initial.runCount;
  let previousRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  for (const [digit, code, keyCode, mode] of [
    ['1', 'Digit1', 49, 'scalar'],
    ['2', 'Digit2', 50, 'candidate'],
    ['3', 'Digit3', 51, 'compare'],
  ]) {
    await key(digit, code, keyCode);
    await session.waitFor(`document.documentElement.dataset.viewMode === '${mode}' && Number(document.documentElement.dataset.viewRevision || 0) > ${previousRevision}`, `${mode} view mode`);
    const viewState = await session.evaluate(`({
      runCount: Number(document.documentElement.dataset.runCount || 0),
      revision: Number(document.documentElement.dataset.viewRevision || 0),
      scalarHidden: document.querySelector('[data-panel="scalar"]')?.hidden,
      candidateHidden: document.querySelector('[data-panel="candidate"]')?.hidden,
    })`);
    assert(viewState.runCount === initialRun, `${mode} view created a scientific run.`);
    if (mode === 'scalar') assert(!viewState.scalarHidden && viewState.candidateHidden, `Scalar view visibility is wrong: ${JSON.stringify(viewState)}`);
    if (mode === 'candidate') assert(viewState.scalarHidden && !viewState.candidateHidden, `Candidate view visibility is wrong: ${JSON.stringify(viewState)}`);
    if (mode === 'compare') assert(!viewState.scalarHidden && !viewState.candidateHidden, `Compare view visibility is wrong: ${JSON.stringify(viewState)}`);
    previousRevision = viewState.revision;
  }
  checkpoint('view-modes-pass', `revision=${previousRevision}`);

  await session.evaluate(setControl('#phase-x', 5));
  await session.waitFor(`document.documentElement.dataset.sessionStatus === 'editing-invalid'`, 'invalid feature projection phase');
  const invalid = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    draftHash: document.documentElement.dataset.draftHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
    banner: document.querySelector('#session-banner')?.textContent,
    issues: document.querySelector('#draft-issues')?.textContent,
    scalarCard: document.querySelector('#scalar-feature-card')?.textContent,
    candidateCard: document.querySelector('#candidate-feature-card')?.textContent,
  })`);
  assert(invalid.runCount === initialRun, 'Invalid phase created a projection run.');
  assert(invalid.appliedHash === initial.appliedHash, 'Invalid phase replaced the applied comparison.');
  assert(invalid.draftHash !== invalid.appliedHash, 'Invalid phase is not distinguishable from applied state.');
  assert(invalid.certificateSignature === initial.certificateSignature, 'Invalid phase changed the displayed certificate.');
  assert(invalid.banner?.includes('INVALID DRAFT') && invalid.banner.includes('Both panels remain frozen'), `Invalid banner is ambiguous: ${invalid.banner}`);
  assert(invalid.issues?.includes('Grid phase must remain'), `Invalid phase issue missing: ${invalid.issues}`);
  assert(invalid.scalarCard?.includes('LOSS') && invalid.candidateCard?.includes('EXACT'), 'Frozen committed evidence was relabelled by invalid draft.');
  checkpoint('invalid-draft-freezes-both-panels');

  await session.evaluate(setControl('#phase-x', 0.25));
  await session.waitFor(`document.documentElement.dataset.sessionStatus === 'committed' && Number(document.documentElement.dataset.runCount || 0) === ${initialRun + 1}`, 'phase recovery projection commit');
  const phaseRecovery = await session.evaluate(`({
    appliedHash: document.documentElement.dataset.appliedHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
  })`);
  assert(phaseRecovery.appliedHash !== initial.appliedHash, 'Phase recovery did not change applied hash.');
  assert(phaseRecovery.certificateSignature === initial.certificateSignature, 'Sampling phase changed certificate identity.');
  checkpoint('phase-recovery-pass', `hash=${phaseRecovery.appliedHash}`);

  await session.evaluate(setControl('#transform', 'compound-shifted', ['change']));
  await session.waitFor(`document.documentElement.dataset.sessionStatus === 'committed' && Number(document.documentElement.dataset.runCount || 0) === ${initialRun + 2}`, 'transform projection commit');
  const transformed = await session.evaluate(`({
    appliedHash: document.documentElement.dataset.appliedHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
  })`);
  assert(transformed.appliedHash !== phaseRecovery.appliedHash, 'Transform did not change applied hash.');
  assert(transformed.certificateSignature !== phaseRecovery.certificateSignature, 'Transform did not change certificate content signature.');
  checkpoint('certificate-transform-pass', `cert=${transformed.certificateSignature}`);

  const beforeLayerRun = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  const beforeLayerRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.evaluate(`(() => { document.querySelector('[data-layer="issues"]')?.click(); return true; })()`);
  await session.waitFor(`Number(document.documentElement.dataset.viewRevision || 0) > ${beforeLayerRevision}`, 'projection layer view revision');
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount')) === beforeLayerRun, 'Layer toggle created a projection run.');

  const canvasBox = await session.evaluate(`(() => {
    const rect = document.querySelector('[data-panel="scalar"] .projection-canvas')?.getBoundingClientRect();
    return rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null;
  })()`);
  assert(canvasBox && canvasBox.width > 100 && canvasBox.height > 100, `Invalid projection canvas box: ${JSON.stringify(canvasBox)}`);
  const startX = canvasBox.x + canvasBox.width * 0.5;
  const startY = canvasBox.y + canvasBox.height * 0.5;
  const beforeOrbitRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.send('Page.bringToFront');
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: startX, y: startY, button: 'none', buttons: 0, pointerType: 'mouse' });
  await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: startX, y: startY, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: startX + 90, y: startY + 34, button: 'left', buttons: 1, pointerType: 'mouse' });
  await session.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: startX + 90, y: startY + 34, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await session.waitFor(`Number(document.documentElement.dataset.viewRevision || 0) > ${beforeOrbitRevision} && document.documentElement.dataset.lastViewAction === 'orbit'`, 'synchronized native orbit');
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount')) === beforeLayerRun, 'Orbit created a projection run.');

  const beforeZoomRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: startX, y: startY, deltaX: 0, deltaY: -160, pointerType: 'mouse' });
  await session.waitFor(`Number(document.documentElement.dataset.viewRevision || 0) > ${beforeZoomRevision} && document.documentElement.dataset.lastViewAction === 'zoom'`, 'synchronized native zoom');
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount')) === beforeLayerRun, 'Zoom created a projection run.');
  checkpoint('view-isolation-pass');

  await session.evaluate(`(() => { const control = document.querySelector('#phase-y'); control.focus(); control.value = '0.13'; control.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(40);
  const beforeResetRun = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  await key('r', 'KeyR', 82);
  await session.waitFor(`document.documentElement.dataset.sessionStatus === 'committed' && Number(document.documentElement.dataset.runCount || 0) > ${beforeResetRun} && document.querySelector('#feature-kind')?.value === 'crease' && document.querySelector('#transform')?.value === 'z37-shifted' && document.querySelector('#resolution')?.value === '24' && document.querySelector('#phase-x')?.value === '0' && document.querySelector('#phase-y')?.value === '0' && document.querySelector('#phase-z')?.value === '0' && document.documentElement.dataset.viewMode === 'compare'`, 'focused keyboard reset');
  const resetState = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    certificateSignature: document.documentElement.dataset.certificateSignature,
    lastAction: document.documentElement.dataset.lastAction,
    lastViewAction: document.documentElement.dataset.lastViewAction,
  })`);
  assert(resetState.certificateSignature === initial.certificateSignature, 'Reset did not restore default certificate signature.');
  checkpoint('keyboard-reset-pass', `run=${resetState.runCount}`);

  const expectedExportName = `feature-projection-run-${resetState.runCount}-${resetState.appliedHash}.json`;
  await session.evaluate(`document.querySelector('#export')?.click(); true`);
  const exportPath = await waitForDownload(expectedExportName);
  const exportPayload = JSON.parse(await readFile(exportPath, 'utf8'));
  assert(exportPayload.configHash === resetState.appliedHash, `Export hash mismatch: ${exportPayload.configHash}`);
  assert(exportPayload.runSequence === resetState.runCount, `Export run mismatch: ${exportPayload.runSequence}`);
  assert(exportPayload.certificate?.signature === resetState.certificateSignature, `Export certificate mismatch: ${exportPayload.certificate?.signature}`);
  checkpoint('export-pass', expectedExportName);

  const screenshot = await session.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const screenshotPath = path.join(artifactDirectory, 'feature-projection-browser-matrix.png');
  await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));

  const runtimeError = await session.evaluate('document.documentElement.dataset.runtimeError || ""');
  const browserIssues = session.events.filter((event) => (
    event.method === 'Runtime.exceptionThrown'
    || (event.method === 'Log.entryAdded' && ['error', 'warning'].includes(event.params?.entry?.level))
  ));
  assert(runtimeError === '', `Feature projection runtime error: ${runtimeError}`);
  assert(browserIssues.length === 0, `Feature projection browser errors/warnings: ${JSON.stringify(browserIssues)}`);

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
    chromeExecutable,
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
  await writeFile(path.join(artifactDirectory, 'feature-projection-browser-matrix.json'), `${JSON.stringify(report, null, 2)}\n`);
  checkpoint('complete', `runs=${finalState.runCount} viewRevision=${finalState.viewRevision}`);
  console.log(JSON.stringify(report));
} finally {
  await cleanup();
}
