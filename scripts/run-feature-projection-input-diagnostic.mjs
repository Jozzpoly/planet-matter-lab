import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const repositoryRoot = process.cwd();
const artifactDirectory = path.join(repositoryRoot, 'artifacts');
const serverPort = 4177;
const debuggerPort = 9337;
const baseUrl = `http://127.0.0.1:${serverPort}`;

const firstAccessible = async (candidates) => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    try { await access(candidate); return candidate; } catch {}
  }
  return null;
};

const waitForHttp = async (url, timeoutMs = 15000) => {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) { lastError = error; }
    await sleep(100);
  }
  throw new Error(`Endpoint did not become ready: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
};

class CdpSession {
  constructor(webSocketUrl) {
    this.socket = new WebSocket(webSocketUrl);
    this.nextId = 0;
    this.pending = new Map();
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', reject, { once: true });
    });
    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !this.pending.has(message.id)) return;
      const pending = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(`${pending.method}: ${JSON.stringify(message.error)}`));
      else pending.resolve(message.result);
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
    while (Date.now() < deadline) {
      lastValue = await this.evaluate(expression).catch(() => null);
      if (lastValue) return lastValue;
      await sleep(100);
    }
    throw new Error(`Timed out waiting for ${label}; last value ${JSON.stringify(lastValue)}`);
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
if (!chromeExecutable) throw new Error('No Chromium/Chrome executable found.');
await access(path.join(repositoryRoot, 'dist', 'feature-projection.html'));
await mkdir(artifactDirectory, { recursive: true });

const profileDirectory = await mkdtemp(path.join(os.tmpdir(), 'pml-feature-input-diagnostic-'));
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
  await waitForHttp(`${baseUrl}/feature-projection.html`);
  await waitForHttp(`http://127.0.0.1:${debuggerPort}/json/version`);
  const targetResponse = await fetch(`http://127.0.0.1:${debuggerPort}/json/new`, { method: 'PUT' });
  if (!targetResponse.ok) throw new Error(`Could not create target: HTTP ${targetResponse.status}`);
  const target = await targetResponse.json();
  session = new CdpSession(target.webSocketDebuggerUrl);
  await session.open();
  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: 1800,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await session.send('Page.bringToFront');
  await session.send('Page.navigate', { url: `${baseUrl}/feature-projection.html?input-diagnostic=1` });
  await session.waitFor(
    `document.documentElement?.dataset?.page === 'feature-projection' && document.documentElement.dataset.sessionStatus === 'committed' && Number(document.documentElement.dataset.runCount || 0) === 1`,
    'committed feature projection page',
  );

  await session.evaluate(`(() => {
    window.__pmlInputTrace = [];
    const describe = (target) => {
      if (!(target instanceof Element)) return String(target);
      const id = target.id ? '#' + target.id : '';
      const classes = target.classList?.length ? '.' + [...target.classList].join('.') : '';
      const panel = target.closest?.('[data-panel]')?.dataset?.panel;
      return target.tagName.toLowerCase() + id + classes + (panel ? '[panel=' + panel + ']' : '');
    };
    const record = (event) => {
      window.__pmlInputTrace.push({
        type: event.type,
        target: describe(event.target),
        currentTarget: event.currentTarget === window ? 'window' : describe(event.currentTarget),
        clientX: event.clientX,
        clientY: event.clientY,
        button: event.button,
        buttons: event.buttons,
        pointerType: event.pointerType || null,
        isTrusted: event.isTrusted,
        defaultPrevented: event.defaultPrevented,
        viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
        lastViewAction: document.documentElement.dataset.lastViewAction || null,
      });
    };
    for (const type of ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup']) {
      window.addEventListener(type, record, { capture: true });
      document.addEventListener(type, record, { capture: true });
    }
    return true;
  })()`);

  const before = await session.evaluate(`(() => {
    const canvas = document.querySelector('[data-panel="scalar"] .projection-canvas');
    const rect = canvas?.getBoundingClientRect();
    if (!rect) return null;
    const x = rect.x + rect.width * 0.5;
    const y = rect.y + rect.height * 0.5;
    const element = document.elementFromPoint(x, y);
    const describe = (target) => target instanceof Element
      ? target.tagName.toLowerCase() + (target.id ? '#' + target.id : '') + (target.classList.length ? '.' + [...target.classList].join('.') : '')
      : String(target);
    return {
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      point: { x, y },
      elementFromPoint: describe(element),
      panel: element?.closest?.('[data-panel]')?.dataset?.panel || null,
      pointerEvents: element ? getComputedStyle(element).pointerEvents : null,
      viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
      lastViewAction: document.documentElement.dataset.lastViewAction || null,
    };
  })()`);
  if (!before?.rect) throw new Error(`Could not resolve scalar canvas: ${JSON.stringify(before)}`);

  const { x, y } = before.point;
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0, pointerType: 'mouse' });
  await sleep(30);
  await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  for (let step = 1; step <= 8; step += 1) {
    await session.send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: x + step * 12,
      y: y + step * 5,
      button: 'left',
      buttons: 1,
      pointerType: 'mouse',
    });
    await sleep(25);
  }
  await session.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: x + 96,
    y: y + 40,
    button: 'left',
    buttons: 0,
    clickCount: 1,
    pointerType: 'mouse',
  });
  await sleep(250);

  const after = await session.evaluate(`(() => ({
    trace: window.__pmlInputTrace || [],
    viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
    lastViewAction: document.documentElement.dataset.lastViewAction || null,
    runCount: Number(document.documentElement.dataset.runCount || 0),
    sessionStatus: document.documentElement.dataset.sessionStatus,
    elementAtStart: (() => {
      const canvas = document.querySelector('[data-panel="scalar"] .projection-canvas');
      const rect = canvas?.getBoundingClientRect();
      const element = rect ? document.elementFromPoint(rect.x + rect.width * 0.5, rect.y + rect.height * 0.5) : null;
      return element instanceof Element
        ? element.tagName.toLowerCase() + (element.id ? '#' + element.id : '') + (element.classList.length ? '.' + [...element.classList].join('.') : '')
        : String(element);
    })(),
  }))()`);

  const report = {
    status: 'diagnostic-complete',
    chromeExecutable,
    before,
    after,
    eventTypeCounts: Object.fromEntries([...new Set(after.trace.map((event) => event.type))].map((type) => [
      type,
      after.trace.filter((event) => event.type === type).length,
    ])),
  };
  await writeFile(
    path.join(artifactDirectory, 'feature-projection-input-diagnostic.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(`FEATURE_PROJECTION_INPUT_DIAGNOSTIC ${JSON.stringify(report)}`);
} finally {
  await cleanup();
}
