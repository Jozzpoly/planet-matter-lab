// @ts-check

const root = document.documentElement;
root.dataset.interactionContract = 'passive-feature-projection-observer-v0';
root.dataset.runtimeError = '';
root.dataset.observerReady = 'true';

const required = [
  'session-state',
  'draft-hash',
  'applied-hash',
  'run-sequence',
  'certificate-signature',
  'session-banner',
  'viewport',
  'metrics',
  'reset',
  'export',
];

const missing = required.filter((id) => !document.getElementById(id));
if (missing.length) {
  root.dataset.runtimeError = `Feature projection observer missing: ${missing.join(', ')}`;
  throw new Error(root.dataset.runtimeError);
}

window.addEventListener('error', (event) => {
  root.dataset.runtimeError = event.message || 'window error';
});

window.addEventListener('unhandledrejection', (event) => {
  root.dataset.runtimeError = event.reason instanceof Error
    ? event.reason.message
    : String(event.reason);
});
