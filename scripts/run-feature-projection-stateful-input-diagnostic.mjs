import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import {
  dispatchKey,
  launchStaticBrowser,
  setControlExpression,
  sleep,
} from './browser-cdp-harness.mjs';

const repositoryRoot = process.cwd();
const artifactDirectory = path.join(repositoryRoot, 'artifacts');
await mkdir(artifactDirectory, { recursive: true });

const browser = await launchStaticBrowser({
  repositoryRoot,
  page: 'feature-projection.html',
  serverPort: 4179,
  debuggerPort: 9339,
  width: 1800,
  height: 1000,
  profilePrefix: 'pml-feature-stateful-input-',
});
const { session } = browser;

try {
  await session.send('Page.navigate', { url: `${browser.baseUrl}/feature-projection.html?stateful-input-diagnostic=1` });
  await session.waitFor(
    `document.documentElement?.dataset?.page === 'feature-projection'
      && document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) === 1`,
    'initial committed page',
  );

  let revision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  for (const [key, code, keyCode, mode] of [
    ['1', 'Digit1', 49, 'scalar'],
    ['2', 'Digit2', 50, 'candidate'],
    ['3', 'Digit3', 51, 'compare'],
  ]) {
    await dispatchKey(session, key, code, keyCode);
    await session.waitFor(
      `document.documentElement.dataset.viewMode === '${mode}'
        && Number(document.documentElement.dataset.viewRevision || 0) > ${revision}`,
      `${mode} mode`,
    );
    revision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  }

  // Native-orbit scope intentionally uses only valid committed transitions.
  // Invalid/frozen semantics belong to the independent browser contract matrix.
  await session.evaluate(setControlExpression('#phase-x', 0.25, ['input']));
  await session.waitFor(
    `document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) === 2
      && document.querySelector('#phase-x')?.value === '0.25'`,
    'valid phase commit',
  );
  await session.evaluate(setControlExpression('#transform', 'compound-shifted', ['change']));
  await session.waitFor(
    `document.documentElement.dataset.sessionStatus === 'committed'
      && Number(document.documentElement.dataset.runCount || 0) === 3
      && document.querySelector('#transform')?.value === 'compound-shifted'`,
    'transform commit',
  );
  const beforeLayerRevision = Number(await session.evaluate('document.documentElement.dataset.viewRevision || 0'));
  await session.evaluate(`document.querySelector('[data-layer="issues"]')?.click(); true`);
  await session.waitFor(
    `Number(document.documentElement.dataset.viewRevision || 0) > ${beforeLayerRevision}
      && document.documentElement.dataset.lastViewAction === 'layer'`,
    'layer change',
  );

  await session.evaluate(`(() => {
    window.__pmlStatefulInputTrace = [];
    const describe = (target) => {
      if (!(target instanceof Element)) return String(target);
      const panel = target.closest?.('[data-panel]')?.dataset?.panel;
      return target.tagName.toLowerCase()
        + (target.id ? '#' + target.id : '')
        + (target.classList?.length ? '.' + [...target.classList].join('.') : '')
        + (panel ? '[panel=' + panel + ']' : '');
    };
    const record = (event) => window.__pmlStatefulInputTrace.push({
      type: event.type,
      target: describe(event.target),
      clientX: event.clientX,
      clientY: event.clientY,
      button: event.button,
      buttons: event.buttons,
      pointerType: event.pointerType || null,
      viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
      lastViewAction: document.documentElement.dataset.lastViewAction || null,
    });
    for (const type of ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup']) {
      window.addEventListener(type, record, { capture: true });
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
    return {
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      point: { x, y },
      element: element instanceof Element
        ? element.tagName.toLowerCase() + (element.id ? '#' + element.id : '') + (element.classList.length ? '.' + [...element.classList].join('.') : '')
        : String(element),
      panel: element?.closest?.('[data-panel]')?.dataset?.panel || null,
      pointerEvents: element ? getComputedStyle(element).pointerEvents : null,
      scalarHidden: document.querySelector('[data-panel="scalar"]')?.hidden,
      candidateHidden: document.querySelector('[data-panel="candidate"]')?.hidden,
      sessionStatus: document.documentElement.dataset.sessionStatus,
      runCount: Number(document.documentElement.dataset.runCount || 0),
      viewMode: document.documentElement.dataset.viewMode,
      viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
      lastViewAction: document.documentElement.dataset.lastViewAction,
    };
  })()`);
  if (!before?.rect) throw new Error(`Could not resolve stateful scalar canvas: ${JSON.stringify(before)}`);

  const { x, y } = before.point;
  await session.send('Page.bringToFront');
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0, pointerType: 'mouse' });
  await sleep(25);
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
  await sleep(300);

  const after = await session.evaluate(`({
    trace: window.__pmlStatefulInputTrace || [],
    viewRevision: Number(document.documentElement.dataset.viewRevision || 0),
    lastViewAction: document.documentElement.dataset.lastViewAction || null,
    runCount: Number(document.documentElement.dataset.runCount || 0),
    sessionStatus: document.documentElement.dataset.sessionStatus,
  })`);
  const report = {
    status: 'stateful-diagnostic-complete',
    scope: 'view-modes-valid-recompute-transform-layer-native-orbit',
    before,
    after,
    eventTypeCounts: Object.fromEntries([...new Set(after.trace.map((event) => event.type))].map((type) => [
      type,
      after.trace.filter((event) => event.type === type).length,
    ])),
  };
  await writeFile(
    path.join(artifactDirectory, 'feature-projection-stateful-input-diagnostic.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(`FEATURE_PROJECTION_STATEFUL_INPUT_DIAGNOSTIC ${JSON.stringify(report)}`);
} finally {
  await browser.cleanup();
}
