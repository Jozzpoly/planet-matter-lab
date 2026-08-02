// @ts-check

const root = document.documentElement;
const runState = document.getElementById('run-state');
const metrics = document.getElementById('metrics');
const resetButton = document.getElementById('reset');

if (!runState || !metrics || !resetButton) throw new Error('Transition stress interaction contract cannot find required controls.');

root.dataset.pmlPage = 'transition-stress';
root.dataset.interactionContract = 'browser-verified-v1';
root.dataset.resetScope = 'experiment-and-camera';
root.dataset.runCount = '0';
root.dataset.lastAction = 'boot';
root.dataset.runtimeError = '';
resetButton.innerHTML = 'Reset experiment <kbd>R</kbd>';
resetButton.title = 'Reset scene, mode, parameters, LOD boundary, and camera. Evidence-layer visibility is preserved.';

let runCount = 0;
let wasComplete = false;

const publishRunState = () => {
  const complete = runState.textContent?.includes('COMPLETE') ?? false;
  if (complete && !wasComplete) {
    runCount += 1;
    root.dataset.runCount = String(runCount);
    root.dataset.lastRunSignature = metrics.textContent ?? '';
  }
  wasComplete = complete;
};

new MutationObserver(publishRunState).observe(runState, { childList: true, characterData: true, subtree: true });
publishRunState();

for (const control of document.querySelectorAll('[data-auto-run], #mode')) {
  control.addEventListener('input', () => { root.dataset.lastAction = `input:${control.id || 'anonymous'}`; }, { capture: true });
  control.addEventListener('change', () => { root.dataset.lastAction = `change:${control.id || 'anonymous'}`; }, { capture: true });
}

resetButton.addEventListener('click', () => {
  if (root.dataset.lastAction !== 'reset-keyboard') root.dataset.lastAction = 'reset-button';
}, { capture: true });

window.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key.toLowerCase() !== 'r') return;

  event.preventDefault();
  event.stopImmediatePropagation();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  root.dataset.lastAction = 'reset-keyboard';
  resetButton.click();
}, { capture: true });

window.addEventListener('error', (event) => {
  root.dataset.runtimeError = event.message || 'window error';
});

window.addEventListener('unhandledrejection', (event) => {
  root.dataset.runtimeError = event.reason instanceof Error ? event.reason.message : String(event.reason);
});
