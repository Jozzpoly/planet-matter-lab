import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const repositoryRoot = process.cwd();
const artifactDirectory = path.join(repositoryRoot, 'artifacts');
const serverPort = 4175;
const debuggerPort = 9335;
const baseUrl = `http://127.0.0.1:${serverPort}`;
const expectedBuild = 'foundation-grounding-v0';
const checkpoint = (name, detail = '') => console.log(`GROUNDING_BROWSER stage=${name}${detail ? ` ${detail}` : ''}`);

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

  async waitFor(expression, label, timeoutMs = 30000) {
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
assert(chromeExecutable, 'No Chromium/Chrome executable was found for grounding validation.');
await access(path.join(repositoryRoot, 'dist', 'foundation-grounding.html'));
await mkdir(artifactDirectory, { recursive: true });

const profileDirectory = await mkdtemp(path.join(os.tmpdir(), 'pml-grounding-browser-'));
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
  await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: value, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode });
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: value, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode });
};

try {
  checkpoint('boot');
  await waitForHttp(`${baseUrl}/foundation-grounding.html`, 'foundation grounding page');
  await waitForHttp(`http://127.0.0.1:${debuggerPort}/json/version`, 'Chromium debugger');
  const targetResponse = await fetch(`http://127.0.0.1:${debuggerPort}/json/new`, { method: 'PUT' });
  assert(targetResponse.ok, `Could not create Chromium target: HTTP ${targetResponse.status}.`);
  const target = await targetResponse.json();
  session = new CdpSession(target.webSocketDebuggerUrl);
  await session.open();
  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Log.enable');
  await session.send('Emulation.setDeviceMetricsOverride', { width: 1720, height: 980, deviceScaleFactor: 1, mobile: false });
  await session.send('Page.bringToFront');
  await session.send('Page.navigate', { url: `${baseUrl}/foundation-grounding.html?browser-matrix=2` });
  await sleep(150);

  await session.waitFor(
    `Boolean(document.documentElement?.dataset && document.documentElement.dataset.pmlPage === 'foundation-grounding' && document.documentElement.dataset.groundingBuild === '${expectedBuild}' && document.documentElement.dataset.sessionStatus === 'committed' && Number(document.documentElement.dataset.runCount || 0) === 1)`,
    'initial grounded committed run',
  );

  const initial = await session.evaluate(`({
    page: document.documentElement?.dataset.pmlPage,
    build: document.documentElement?.dataset.groundingBuild,
    observer: document.documentElement?.dataset.interactionContract,
    observerReady: document.documentElement?.dataset.observerReady,
    runtimeError: document.documentElement?.dataset.runtimeError,
    runCount: Number(document.documentElement?.dataset.runCount || 0),
    appliedHash: document.documentElement?.dataset.appliedHash,
    draftHash: document.documentElement?.dataset.draftHash,
    status: document.documentElement?.dataset.sessionStatus,
    runButton: Boolean(document.querySelector('#run')),
  })`);
  assert(initial.page === 'foundation-grounding', `Unexpected page ${initial.page}`);
  assert(initial.build === expectedBuild, `Unexpected build ${initial.build}`);
  assert(initial.observer === 'passive-grounding-observer-v1', `Observer contract is not passive: ${initial.observer}`);
  assert(initial.observerReady === 'true', 'Observer did not become ready.');
  assert(initial.runtimeError === '', `Runtime error at boot: ${initial.runtimeError}`);
  assert(initial.runButton === false, 'Grounding lab unexpectedly exposes a manual Run button.');
  assert(initial.appliedHash === initial.draftHash, 'Initial committed and draft hashes differ.');
  checkpoint('identity-pass', `run=${initial.runCount} hash=${initial.appliedHash}`);

  await session.evaluate(setControl('#phase-x', 5));
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'editing-invalid' && document.documentElement?.dataset.stale === 'true'`, 'invalid phase draft');
  const invalidPhase = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    draftHash: document.documentElement.dataset.draftHash,
    banner: document.querySelector('#session-banner')?.textContent,
    issues: document.querySelector('#draft-issues')?.textContent,
    status: document.documentElement.dataset.sessionStatus,
  })`);
  assert(invalidPhase.runCount === initial.runCount, 'Invalid phase created a scientific run.');
  assert(invalidPhase.appliedHash === initial.appliedHash, 'Invalid phase replaced applied evidence.');
  assert(invalidPhase.draftHash !== invalidPhase.appliedHash, 'Invalid phase is not distinguishable from applied state.');
  assert(invalidPhase.banner?.includes('FROZEN') || invalidPhase.banner?.includes('INVALID DRAFT'), `Invalid phase banner is ambiguous: ${invalidPhase.banner}`);
  assert(invalidPhase.issues?.includes('Grid phase must remain'), `Invalid phase issue missing: ${invalidPhase.issues}`);
  checkpoint('invalid-phase-frozen');

  await session.evaluate(setControl('#phase-x', 0.25));
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && Number(document.documentElement?.dataset.runCount || 0) === ${initial.runCount + 1}`, 'phase recovery commit');
  const recoveredHash = await session.evaluate('document.documentElement.dataset.appliedHash');
  assert(recoveredHash !== initial.appliedHash, 'Recovered phase did not change applied hash.');

  await session.evaluate(setControl('#radius', 55));
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'editing-invalid'`, 'invalid radius draft');
  const invalidRadius = await session.evaluate(`({ runCount: Number(document.documentElement.dataset.runCount || 0), appliedHash: document.documentElement.dataset.appliedHash, issues: document.querySelector('#draft-issues')?.textContent })`);
  assert(invalidRadius.runCount === initial.runCount + 1, 'Invalid radius created a scientific run.');
  assert(invalidRadius.appliedHash === recoveredHash, 'Invalid radius replaced committed evidence.');
  assert(invalidRadius.issues?.includes('Radius must remain'), `Invalid radius issue missing: ${invalidRadius.issues}`);

  await session.evaluate(setControl('#radius', 10));
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && Number(document.documentElement?.dataset.runCount || 0) === ${initial.runCount + 2}`, 'radius recovery commit');
  checkpoint('invalid-recovery-pass', `run=${initial.runCount + 2}`);

  const beforeResolutionRun = initial.runCount + 2;
  await session.evaluate(setControl('#resolution', 48, ['change']));
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && Number(document.documentElement?.dataset.runCount || 0) > ${beforeResolutionRun}`, 'resolution 48 commit', 45000);
  const splitBounds = await session.evaluate(`({ min: document.querySelector('#split-offset')?.min, max: document.querySelector('#split-offset')?.max, label: document.querySelector('#split-range')?.textContent })`);
  assert(splitBounds.min === '-11' && splitBounds.max === '10', `Dynamic LOD bounds are wrong: ${JSON.stringify(splitBounds)}`);
  assert(splitBounds.label?.includes('-11') && splitBounds.label.includes('10'), `Dynamic LOD label is wrong: ${splitBounds.label}`);
  checkpoint('dynamic-bounds-pass', `${splitBounds.min}..${splitBounds.max}`);

  const beforeModes = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  await session.evaluate('document.body.focus(); true');
  await key('1', 'Digit1', 49);
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && document.querySelector('#mode')?.value === 'full-fine' && Number(document.documentElement?.dataset.runCount || 0) > ${beforeModes}`, 'full-fine keyboard mode');
  const referenceState = await session.evaluate(`({
    splitDisabled: document.querySelector('#split-offset')?.disabled,
    coarseDisabled: document.querySelector('[data-layer="coarse"]')?.disabled,
    transitionDisabled: document.querySelector('[data-layer="transition"]')?.disabled,
    active: document.querySelector('[data-mode].active')?.dataset.mode,
    exits: document.querySelector('#exits-card')?.textContent,
    role: document.querySelector('#role-card')?.textContent,
  })`);
  assert(referenceState.splitDisabled && referenceState.coarseDisabled && referenceState.transitionDisabled, `Reference applicability is wrong: ${JSON.stringify(referenceState)}`);
  assert(referenceState.active === 'full-fine', `Reference tab not synchronized: ${referenceState.active}`);
  assert(referenceState.exits?.includes('N/A'), `Reference exit status is not N/A: ${referenceState.exits}`);
  assert(referenceState.role?.includes('Reference control'), `Reference role missing: ${referenceState.role}`);

  const beforeNegative = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  await key('2', 'Digit2', 50);
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && document.querySelector('#mode')?.value === 'naive-split' && Number(document.documentElement?.dataset.runCount || 0) > ${beforeNegative}`, 'negative-control keyboard mode');
  const negativeState = await session.evaluate(`({ splitDisabled: document.querySelector('#split-offset')?.disabled, transitionDisabled: document.querySelector('[data-layer="transition"]')?.disabled, active: document.querySelector('[data-mode].active')?.dataset.mode, role: document.querySelector('#role-card')?.textContent })`);
  assert(!negativeState.splitDisabled && negativeState.transitionDisabled, `Negative-control applicability is wrong: ${JSON.stringify(negativeState)}`);
  assert(negativeState.active === 'naive-split', 'Negative-control tab not synchronized.');
  assert(negativeState.role?.includes('Negative control'), `Negative role missing: ${negativeState.role}`);

  const beforeCandidate = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  await key('3', 'Digit3', 51);
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && document.querySelector('#mode')?.value === 'transition-slab' && Number(document.documentElement?.dataset.runCount || 0) > ${beforeCandidate}`, 'candidate keyboard mode');
  checkpoint('mode-applicability-pass');

  const beforeViewRun = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  const beforeViewRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.evaluate(`(() => { const control = document.querySelector('[data-layer="wire"]'); control.click(); return true; })()`);
  await session.waitFor(`Number(document.documentElement?.dataset.viewRevision || 0) > ${beforeViewRevision}`, 'view layer revision');
  assert(Number(await session.evaluate('document.documentElement.dataset.runCount')) === beforeViewRun, 'View-layer toggle created a scientific run.');

  const canvasBox = await session.evaluate(`(() => { const rect = document.querySelector('.playground-canvas').getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, target: document.elementFromPoint(rect.x + rect.width * 0.52, rect.y + rect.height * 0.52)?.className || document.elementFromPoint(rect.x + rect.width * 0.52, rect.y + rect.height * 0.52)?.tagName }; })()`);
  assert(canvasBox.width > 100 && canvasBox.height > 100, `Canvas has invalid bounds: ${JSON.stringify(canvasBox)}`);
  assert(String(canvasBox.target).includes('playground-canvas'), `Orbit point does not target canvas: ${JSON.stringify(canvasBox)}`);
  const startX = canvasBox.x + canvasBox.width * 0.52;
  const startY = canvasBox.y + canvasBox.height * 0.52;
  const beforeOrbitRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.send('Page.bringToFront');
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: startX, y: startY, button: 'none', buttons: 0, pointerType: 'mouse' });
  await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: startX, y: startY, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: startX + 90, y: startY + 45, button: 'left', buttons: 1, pointerType: 'mouse' });
  await session.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: startX + 90, y: startY + 45, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(250);
  const orbitState = await session.evaluate(`({ revision: Number(document.documentElement.dataset.viewRevision || 0), action: document.documentElement.dataset.lastViewAction, runCount: Number(document.documentElement.dataset.runCount || 0) })`);
  assert(orbitState.revision > beforeOrbitRevision && orbitState.action === 'orbit', `Native orbit did not publish view evidence: ${JSON.stringify({ canvasBox, beforeOrbitRevision, orbitState })}`);
  assert(orbitState.runCount === beforeViewRun, 'Orbit created a scientific run.');

  const beforeZoomRevision = orbitState.revision;
  await session.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: startX, y: startY, deltaX: 0, deltaY: -180, pointerType: 'mouse' });
  await sleep(250);
  const zoomState = await session.evaluate(`({ revision: Number(document.documentElement.dataset.viewRevision || 0), action: document.documentElement.dataset.lastViewAction, runCount: Number(document.documentElement.dataset.runCount || 0) })`);
  assert(zoomState.revision > beforeZoomRevision && zoomState.action === 'zoom', `Native zoom did not publish view evidence: ${JSON.stringify(zoomState)}`);
  assert(zoomState.runCount === beforeViewRun, 'Zoom created a scientific run.');
  checkpoint('view-isolation-pass', `revision=${zoomState.revision}`);

  await session.evaluate(`(() => { const field = document.querySelector('#phase-y'); field.value = '0.4'; field.dispatchEvent(new Event('input', { bubbles: true })); field.focus(); return true; })()`);
  const beforeReset = Number(await session.evaluate('document.documentElement.dataset.runCount'));
  await key('r', 'KeyR', 82);
  await session.waitFor(`document.documentElement?.dataset.sessionStatus === 'committed' && Number(document.documentElement?.dataset.runCount || 0) > ${beforeReset} && document.querySelector('#phase-y')?.value === '0' && document.querySelector('#resolution')?.value === '32' && document.querySelector('#mode')?.value === 'transition-slab'`, 'keyboard reset from focused field');
  assert(await session.evaluate('document.documentElement.dataset.lastAction') === 'reset-keyboard', 'Production controller did not own keyboard reset.');
  checkpoint('keyboard-reset-pass');

  const appliedHashBeforeExport = await session.evaluate('document.documentElement.dataset.appliedHash');
  await session.evaluate(`document.querySelector('#export').click(); true`);
  await session.waitFor(`document.documentElement?.dataset.lastExportHash === document.documentElement?.dataset.appliedHash && Boolean(window.__PML_LAST_EXPORT__)`, 'committed export identity');
  const exportIdentity = await session.evaluate(`({ datasetHash: document.documentElement.dataset.lastExportHash, payloadHash: window.__PML_LAST_EXPORT__.configHash, payloadRun: window.__PML_LAST_EXPORT__.runSequence })`);
  assert(exportIdentity.datasetHash === appliedHashBeforeExport && exportIdentity.payloadHash === appliedHashBeforeExport, `Export did not use committed hash: ${JSON.stringify(exportIdentity)}`);
  checkpoint('export-pass', `run=${exportIdentity.payloadRun} hash=${exportIdentity.payloadHash}`);

  const relevantBrowserErrors = session.events.filter((event) => {
    if (event.method === 'Runtime.exceptionThrown') return true;
    if (event.method === 'Runtime.consoleAPICalled') return event.params?.type === 'error';
    if (event.method === 'Log.entryAdded') return ['error', 'warning'].includes(event.params?.entry?.level);
    return false;
  });
  const runtimeError = await session.evaluate('document.documentElement.dataset.runtimeError || ""');
  assert(runtimeError === '', `Runtime error field is not empty: ${runtimeError}`);
  assert(relevantBrowserErrors.length === 0, `Browser emitted errors/warnings: ${JSON.stringify(relevantBrowserErrors)}`);

  const screenshot = await session.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const screenshotPath = path.join(artifactDirectory, 'foundation-grounding-browser-matrix.png');
  await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));
  const finalState = await session.evaluate(`({
    status: document.documentElement.dataset.sessionStatus,
    runCount: Number(document.documentElement.dataset.runCount || 0),
    appliedHash: document.documentElement.dataset.appliedHash,
    draftHash: document.documentElement.dataset.draftHash,
    viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
    lastAction: document.documentElement.dataset.lastAction,
    lastViewAction: document.documentElement.dataset.lastViewAction,
    build: document.documentElement.dataset.groundingBuild,
  })`);
  const report = {
    status: 'pass',
    chromeExecutable,
    viewport: { width: 1720, height: 980 },
    initial,
    invalidPhase,
    invalidRadius,
    splitBounds,
    referenceState,
    negativeState,
    orbitState,
    zoomState,
    exportIdentity,
    finalState,
    browserErrorCount: relevantBrowserErrors.length,
    screenshot: path.relative(repositoryRoot, screenshotPath),
  };
  await writeFile(path.join(artifactDirectory, 'foundation-grounding-browser-matrix.json'), `${JSON.stringify(report, null, 2)}\n`);
  checkpoint('complete', `runs=${finalState.runCount} viewRevision=${finalState.viewRevision}`);
  console.log(JSON.stringify(report));
} finally {
  await cleanup();
}
