import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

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
      if (response.ok) return;
      lastError = new Error(`${label} returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
    }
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

export class CdpSession {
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
    if (response.exceptionDetails) {
      throw new Error(`Browser evaluation failed: ${JSON.stringify(response.exceptionDetails)}`);
    }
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

  close() {
    this.socket.close();
  }
}

export const launchStaticBrowser = async ({
  repositoryRoot,
  distDirectory = 'dist',
  page,
  serverPort,
  debuggerPort,
  width,
  height,
  profilePrefix,
}) => {
  const chromeExecutable = await firstAccessible([
    process.env.PML_CHROME_BIN,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]);
  if (!chromeExecutable) throw new Error('No Chromium/Chrome executable was found.');
  await access(path.join(repositoryRoot, distDirectory, page));

  const profileDirectory = await mkdtemp(path.join(os.tmpdir(), profilePrefix));
  const downloadDirectory = path.join(profileDirectory, 'downloads');
  await mkdir(downloadDirectory, { recursive: true });
  const baseUrl = `http://127.0.0.1:${serverPort}`;
  const server = spawn(
    'python3',
    ['-m', 'http.server', String(serverPort), '--bind', '127.0.0.1', '--directory', distDirectory],
    { cwd: repositoryRoot, stdio: ['ignore', 'pipe', 'pipe'] },
  );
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
    await waitForHttp(`${baseUrl}/${page}`, `${page} page`);
    await waitForHttp(`http://127.0.0.1:${debuggerPort}/json/version`, 'Chromium debugger');
    const targetResponse = await fetch(`http://127.0.0.1:${debuggerPort}/json/new`, { method: 'PUT' });
    if (!targetResponse.ok) throw new Error(`Could not create Chromium target: HTTP ${targetResponse.status}.`);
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
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await session.send('Page.bringToFront');
    return {
      session,
      cleanup,
      chromeExecutable,
      downloadDirectory,
      baseUrl,
    };
  } catch (error) {
    await cleanup();
    throw error;
  }
};

export const dispatchKey = async (session, key, code, virtualKeyCode) => {
  await session.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
  await session.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
};

export const setControlExpression = (selector, value, events = ['input', 'change']) => `(() => {
  const control = document.querySelector(${JSON.stringify(selector)});
  if (!control) throw new Error('Missing control ${selector}');
  control.value = ${JSON.stringify(String(value))};
  ${events.map((type) => `control.dispatchEvent(new Event('${type}', { bubbles: true }));`).join('\n  ')}
  return true;
})()`;

export const waitForDownload = async (directory, expectedName, timeoutMs = 10000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const names = await readdir(directory).catch(() => []);
    if (names.includes(expectedName)) return path.join(directory, expectedName);
    await sleep(100);
  }
  throw new Error(`Timed out waiting for exported file ${expectedName}.`);
};
