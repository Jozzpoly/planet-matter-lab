import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const repositoryRoot = process.cwd();
const artifactDirectory = path.join(repositoryRoot, 'artifacts');
const serverPort = 4173;
const debuggerPort = 9333;
const baseUrl = `http://127.0.0.1:${serverPort}`;
const expectedUiBuild = 'pr14-ui-review-2';
const checkpoint = (name, detail = '') => console.log(`BROWSER_SMOKE stage=${name}${detail ? ` ${detail}` : ''}`);

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const firstAccessible = async (candidates) => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      await access(candidate);
      return candidate;
    } catch {}
  }
  return null;
};

const waitForHttp = async (url, label, timeoutMs = 15000) => {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
      lastError = new Error(`${label} returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
    }
    await sleep(100);
  }
  throw new Error(`${label} did not become ready: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
};

const isTransientNavigationError = (error) => {
  const message = error instanceof Error ? error.message : String(error);
  return [
    'Inspected target navigated or closed',
    'Execution context was destroyed',
    'Cannot find context with specified id',
    'Inspected target navigated',
  ].some((fragment) => message.includes(fragment));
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

  async waitFor(expression, label, timeoutMs = 20000) {
    const deadline = Date.now() + timeoutMs;
    let lastValue;
    let lastTransientError = null;
    while (Date.now() < deadline) {
      try {
        lastValue = await this.evaluate(expression);
        lastTransientError = null;
        if (lastValue) return lastValue;
      } catch (error) {
        if (!isTransientNavigationError(error)) throw error;
        lastTransientError = error;
      }
      await sleep(100);
    }
    const diagnostic = lastTransientError instanceof Error
      ? `last transient error: ${lastTransientError.message}`
      : `last value: ${JSON.stringify(lastValue)}`;
    throw new Error(`Timed out waiting for ${label}; ${diagnostic}`);
  }

  close() {
    this.socket.close();
  }
}

const chromeExecutable = await firstAccessible([
  process.env.PML_CHROME_BIN,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]);
assert(chromeExecutable, 'No Chromium/Chrome executable was found for rendered interaction validation.');

await access(path.join(repositoryRoot, 'dist', 'transition-stress.html'));
await access(path.join(repositoryRoot, 'dist', 'transition-slab.html'));
await access(path.join(repositoryRoot, 'dist', 'favicon.svg'));
await mkdir(artifactDirectory, { recursive: true });

const profileDirectory = await mkdtemp(path.join(os.tmpdir(), 'pml-browser-'));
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

try {
  checkpoint('boot');
  await waitForHttp(`${baseUrl}/transition-slab.html`, 'static laboratory');
  await waitForHttp(`http://127.0.0.1:${debuggerPort}/json/version`, 'Chromium debugger');

  const targetResponse = await fetch(`http://127.0.0.1:${debuggerPort}/json/new`, { method: 'PUT' });
  assert(targetResponse.ok, `Could not create Chromium target: HTTP ${targetResponse.status}.`);
  const target = await targetResponse.json();
  session = new CdpSession(target.webSocketDebuggerUrl);
  await session.open();

  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Log.enable');
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: 1600,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  checkpoint('legacy-route');
  await session.send('Page.navigate', { url: `${baseUrl}/transition-slab.html?browser-smoke=1` });
  await session.waitFor(
    `location.pathname.endsWith('/transition-stress.html') && document.documentElement.dataset.pmlPage === 'transition-stress' && Number(document.documentElement.dataset.runCount || 0) >= 1 && document.querySelector('#run-state')?.textContent.includes('COMPLETE')`,
    'legacy route redirect and initial completed stress run',
    30000,
  );

  const identity = await session.evaluate(`({
    url: location.href,
    title: document.title,
    page: document.documentElement.dataset.pmlPage,
    contract: document.documentElement.dataset.interactionContract,
    resetScope: document.documentElement.dataset.resetScope,
    build: document.documentElement.dataset.pmlBuild,
    brand: document.querySelector('.brand')?.textContent,
    runButtonPresent: Boolean(document.querySelector('#run')),
    resetLabel: document.querySelector('#reset')?.textContent,
    runCount: Number(document.documentElement.dataset.runCount || 0),
    runtimeError: document.documentElement.dataset.runtimeError || '',
  })`);

  assert(identity.url.includes('/transition-stress.html'), `Legacy route did not resolve to the stress lab: ${identity.url}`);
  assert(identity.title.includes('Current Transition Stress Lab'), `Unexpected page title: ${identity.title}`);
  assert(identity.page === 'transition-stress', `Unexpected page identity: ${identity.page}`);
  assert(identity.contract === 'browser-verified-v1', `Interaction contract did not load: ${identity.contract}`);
  assert(identity.resetScope === 'experiment-and-camera', `Unexpected reset scope: ${identity.resetScope}`);
  assert(identity.build === expectedUiBuild, `Unexpected UI build marker: ${identity.build}; expected ${expectedUiBuild}.`);
  assert(identity.brand?.includes('CURRENT'), 'Current-page identity is not visible in the brand.');
  assert(identity.runButtonPresent === false, 'The current auto-run lab unexpectedly exposes a Run button.');
  assert(identity.resetLabel?.includes('Reset experiment') && identity.resetLabel.includes('R'), `Unexpected reset label: ${identity.resetLabel}`);
  assert(identity.runtimeError === '', `Runtime error reported during boot: ${identity.runtimeError}`);
  checkpoint('identity-pass', `runCount=${identity.runCount}`);

  const initialRunCount = identity.runCount;
  const initialSignature = await session.evaluate('document.documentElement.dataset.lastRunSignature || ""');
  await session.evaluate(`(() => {
    const input = document.querySelector('#split-offset');
    input.value = '2';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);

  await session.waitFor(
    `Number(document.documentElement.dataset.runCount || 0) > ${initialRunCount} && document.querySelector('#split-value')?.textContent === '2' && document.querySelector('#run-state')?.textContent.includes('COMPLETE')`,
    'automatic recomputation after LOD input',
    30000,
  );

  const afterAutoRun = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    splitValue: document.querySelector('#split-offset')?.value,
    splitLabel: document.querySelector('#split-value')?.textContent,
    signature: document.documentElement.dataset.lastRunSignature || '',
    lastAction: document.documentElement.dataset.lastAction,
    runtimeError: document.documentElement.dataset.runtimeError || '',
  })`);
  assert(afterAutoRun.splitValue === '2' && afterAutoRun.splitLabel === '2', 'LOD control did not retain the changed value.');
  assert(afterAutoRun.signature !== initialSignature, 'Automatic recomputation did not publish a changed result signature.');
  assert(afterAutoRun.runtimeError === '', `Runtime error after automatic run: ${afterAutoRun.runtimeError}`);
  checkpoint('auto-run-pass', `runCount=${afterAutoRun.runCount}`);

  await session.evaluate(`(() => {
    const phase = document.querySelector('#phase-x');
    phase.value = '0.25';
    phase.dispatchEvent(new Event('input', { bubbles: true }));
    phase.focus();
    return document.activeElement === phase;
  })()`);
  const beforeResetRunCount = afterAutoRun.runCount;
  await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'r', code: 'KeyR', windowsVirtualKeyCode: 82, nativeVirtualKeyCode: 82 });
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'r', code: 'KeyR', windowsVirtualKeyCode: 82, nativeVirtualKeyCode: 82 });

  await session.waitFor(
    `Number(document.documentElement.dataset.runCount || 0) > ${beforeResetRunCount} && document.querySelector('#split-offset')?.value === '0' && document.querySelector('#phase-x')?.value === '0' && document.querySelector('#scene')?.value === 'plane-cut' && document.querySelector('#mode')?.value === 'transition-slab' && document.querySelector('#run-state')?.textContent.includes('COMPLETE')`,
    'R reset while a numeric field owns focus',
    30000,
  );

  const afterReset = await session.evaluate(`({
    runCount: Number(document.documentElement.dataset.runCount || 0),
    split: document.querySelector('#split-offset')?.value,
    phaseX: document.querySelector('#phase-x')?.value,
    scene: document.querySelector('#scene')?.value,
    mode: document.querySelector('#mode')?.value,
    lastAction: document.documentElement.dataset.lastAction,
    activeTag: document.activeElement?.tagName,
    runtimeError: document.documentElement.dataset.runtimeError || '',
  })`);
  assert(afterReset.lastAction === 'reset-keyboard', `Keyboard reset source was not preserved: ${afterReset.lastAction}`);
  assert(afterReset.runtimeError === '', `Runtime error after reset: ${afterReset.runtimeError}`);
  checkpoint('keyboard-reset-pass', `runCount=${afterReset.runCount}`);

  const relevantBrowserErrors = session.events.filter((event) => {
    if (event.method === 'Runtime.exceptionThrown') return true;
    if (event.method === 'Runtime.consoleAPICalled') return event.params?.type === 'error';
    if (event.method === 'Log.entryAdded') return ['error', 'warning'].includes(event.params?.entry?.level);
    return false;
  });
  assert(relevantBrowserErrors.length === 0, `Browser emitted errors/warnings: ${JSON.stringify(relevantBrowserErrors)}`);
  checkpoint('console-pass');

  const screenshot = await session.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const screenshotPath = path.join(artifactDirectory, 'transition-stress-browser-smoke.png');
  await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));

  const report = {
    status: 'pass',
    chromeExecutable,
    viewport: { width: 1600, height: 900 },
    identity,
    afterAutoRun,
    afterReset,
    browserErrorCount: relevantBrowserErrors.length,
    screenshot: path.relative(repositoryRoot, screenshotPath),
  };
  await writeFile(path.join(artifactDirectory, 'transition-stress-browser-smoke.json'), `${JSON.stringify(report, null, 2)}\n`);
  checkpoint('complete', `screenshot=${report.screenshot}`);
  console.log(JSON.stringify(report));
} finally {
  await cleanup();
}
