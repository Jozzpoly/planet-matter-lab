// @ts-check

import {
  FEATURE_PROJECTION_DEFAULTS,
  FEATURE_PROJECTION_LAB_BUILD,
  resolveFeatureProjectionDraft,
} from '../core/experiments/featureProjectionConfig.js';
import { GroundedExperimentSession } from './GroundedExperimentSession.js';
import { FeatureProjectionViewport } from './FeatureProjectionViewport.js';
import { buildFeatureProjectionLabResult } from './featureProjectionLabModel.js';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}.`);
  return element;
};
const input = (id) => /** @type {HTMLInputElement} */ ($(id));
const select = (id) => /** @type {HTMLSelectElement} */ ($(id));
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
})[character]);
const percent = (ratio) => `${(ratio * 100).toFixed(3)}%`;
const degrees = (radians) => `${(radians * 180 / Math.PI).toFixed(3)}°`;
const scientific = (value) => Number(value).toExponential(3);

const root = document.documentElement;
root.dataset.page = 'feature-projection';
root.dataset.pmlBuild = FEATURE_PROJECTION_LAB_BUILD;
root.dataset.runCount = '0';
root.dataset.draftHash = '';
root.dataset.appliedHash = '';
root.dataset.certificateSignature = '';
root.dataset.viewRevision = '0';
root.dataset.viewMode = 'compare';
root.dataset.lastAction = 'boot';
root.dataset.lastViewAction = 'none';

const controls = Object.freeze({
  kind: select('feature-kind'),
  transformId: select('transform'),
  resolution: select('resolution'),
  phaseX: input('phase-x'),
  phaseY: input('phase-y'),
  phaseZ: input('phase-z'),
});

for (const phaseInput of [controls.phaseX, controls.phaseY, controls.phaseZ]) {
  phaseInput.min = '-0.49';
  phaseInput.max = '0.49';
  phaseInput.step = '0.01';
}

const layerInputs = [...document.querySelectorAll('[data-layer]')].map((element) => /** @type {HTMLInputElement} */ (element));
const tabs = [...document.querySelectorAll('[data-view-mode]')].map((element) => /** @type {HTMLButtonElement} */ (element));

const readDraft = () => ({
  kind: controls.kind.value,
  transformId: controls.transformId.value,
  resolution: controls.resolution.value,
  phase: [controls.phaseX.value, controls.phaseY.value, controls.phaseZ.value],
});

const writeDefaults = () => {
  controls.kind.value = FEATURE_PROJECTION_DEFAULTS.kind;
  controls.transformId.value = FEATURE_PROJECTION_DEFAULTS.transformId;
  controls.resolution.value = String(FEATURE_PROJECTION_DEFAULTS.resolution);
  controls.phaseX.value = String(FEATURE_PROJECTION_DEFAULTS.phase[0]);
  controls.phaseY.value = String(FEATURE_PROJECTION_DEFAULTS.phase[1]);
  controls.phaseZ.value = String(FEATURE_PROJECTION_DEFAULTS.phase[2]);
};

const readLayers = () => Object.fromEntries(layerInputs.map((element) => [element.dataset.layer, element.checked]));

const viewport = new FeatureProjectionViewport($('viewport'), {
  onViewChange: (event) => {
    root.dataset.viewRevision = String(event.revision);
    root.dataset.lastViewAction = event.source;
    root.dataset.viewMode = event.viewMode;
  },
});

const setViewMode = (viewMode, { publish = true } = {}) => {
  for (const tab of tabs) tab.classList.toggle('active', tab.dataset.viewMode === viewMode);
  viewport.setViewMode(viewMode, { publish });
  root.dataset.viewMode = viewMode;
};

const renderIssues = (draft) => {
  const host = $('draft-issues');
  const entries = [
    ...draft.errors.map((entry) => ({ ...entry, severity: 'error' })),
    ...draft.warnings.map((entry) => ({ ...entry, severity: 'warning' })),
  ];
  host.hidden = entries.length === 0;
  host.innerHTML = entries.map((entry) => `
    <div class="issue ${entry.severity}">
      <strong>${escapeHtml(entry.field)}</strong>
      <span>${escapeHtml(entry.message)}</span>
    </div>
  `).join('');
};

const setCard = (id, status, title, detail) => {
  const card = $(id);
  card.className = `dimension-card ${status}`;
  card.querySelector('strong').textContent = title;
  card.querySelector('span').textContent = detail;
};

const scalarTopologyPass = (topology) => topology.connectedComponentCount === 1
  && topology.eulerCharacteristic === 2
  && topology.boundaryEdgeCount === 0
  && topology.nonManifoldEdgeCount === 0;

const renderCommittedEvidence = (committed) => {
  if (!committed) {
    setCard('scalar-topology-card', 'na', 'N/A', 'No committed run.');
    setCard('scalar-feature-card', 'na', 'N/A', 'No committed run.');
    setCard('candidate-topology-card', 'na', 'N/A', 'No committed run.');
    setCard('candidate-feature-card', 'na', 'N/A', 'No committed run.');
    $('metrics').innerHTML = '';
    $('certificate-signature').textContent = '—';
    return;
  }

  const result = committed.result;
  const formal = result.formal;
  const scalarTopology = scalarTopologyPass(formal.scalarTopology);
  setCard(
    'scalar-topology-card',
    scalarTopology ? 'pass' : 'fail',
    scalarTopology ? 'PASS' : 'FAIL',
    `${formal.scalarTopology.connectedComponentCount} component · χ=${formal.scalarTopology.eulerCharacteristic}`,
  );
  setCard(
    'scalar-feature-card',
    formal.scalarFeature.failingAreaFraction > 0 ? 'fail' : 'pass',
    formal.scalarFeature.failingAreaFraction > 0 ? 'LOSS' : 'PASS',
    `${percent(formal.scalarFeature.failingAreaFraction)} beyond 7.5°`,
  );
  setCard(
    'candidate-topology-card',
    formal.topologyPass ? 'pass' : 'fail',
    formal.topologyPass ? 'PASS' : 'FAIL',
    `${formal.candidateTopology.connectedComponentCount} component · χ=${formal.candidateTopology.eulerCharacteristic}`,
  );
  setCard(
    'candidate-feature-card',
    formal.exactFeaturePass ? 'pass' : 'fail',
    formal.exactFeaturePass ? 'EXACT' : 'FAIL',
    `${percent(formal.candidateFeature.failingAreaFraction)} failing area`,
  );

  $('certificate-signature').textContent = result.certificate.signature;
  const surfaceIds = result.certificate.surfaces.map((surface) => surface.id).join(', ');
  const creaseIds = result.certificate.creases.map((crease) => crease.id).join(', ') || 'N/A';
  const rows = [
    ['committed run', `${committed.runSequence} · ${committed.configHash}`],
    ['certificate', `${result.certificate.id} · rev ${result.certificate.revision}`],
    ['surface IDs', surfaceIds],
    ['crease ID', creaseIds],
    ['scalar triangles', formal.scalarTriangleCount.toLocaleString()],
    ['candidate triangles', formal.candidateTriangleCount.toLocaleString()],
    ['scalar failing area', percent(formal.scalarFeature.failingAreaFraction)],
    ['scalar mean angle', degrees(formal.scalarFeature.meanAngleRadians)],
    ['candidate failing area', percent(formal.candidateFeature.failingAreaFraction)],
    ['candidate equation error', `${scientific(formal.candidateFeature.maximumEquationErrorCells)} h`],
    ['candidate truth distance', `${formal.candidateTruthDistanceCells.toFixed(6)} h`],
    ['scalar truth distance', `${formal.scalarTruthDistanceCells.toFixed(6)} h`],
    ['candidate hash', formal.candidateHash],
    ['labelled hash', formal.candidateLabelledHash],
    ['compute time', `${committed.durationMs.toFixed(1)} ms`],
  ];
  $('metrics').innerHTML = rows.map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('');
};

const renderBanner = (state) => {
  const banner = $('session-banner');
  banner.className = `session-banner ${state.status}`;
  const committed = state.committed;
  if (state.status === 'editing-invalid') {
    banner.innerHTML = `<strong>INVALID DRAFT</strong><span>Both panels remain frozen at run ${committed?.runSequence ?? 0} · ${committed?.configHash ?? 'none'}.</span>`;
  } else if (state.status === 'queued') {
    banner.innerHTML = `<strong>QUEUED</strong><span>Current committed comparison remains visible until the new draft completes.</span>`;
  } else if (state.status === 'computing') {
    banner.innerHTML = `<strong>COMPUTING</strong><span>Building scalar control and constrained candidate from one applied configuration.</span>`;
  } else if (state.status === 'error') {
    banner.innerHTML = `<strong>RUNTIME ERROR</strong><span>${escapeHtml(state.error?.message ?? 'Unknown error')}</span>`;
  } else if (state.status === 'committed') {
    banner.innerHTML = `<strong>COMMITTED RUN ${committed.runSequence}</strong><span>${committed.configHash} · certificate ${committed.result.certificate.signature}</span>`;
  } else {
    banner.innerHTML = '<strong>BOOT</strong><span>Preparing grounded projection comparison.</span>';
  }
};

let lastRenderedRun = 0;
const renderState = (state) => {
  root.dataset.sessionStatus = state.status;
  root.dataset.lastAction = state.source ?? 'boot';
  root.dataset.draftHash = state.draft?.hash ?? '';
  root.dataset.appliedHash = state.committed?.configHash ?? '';
  root.dataset.runCount = String(state.committed?.runSequence ?? 0);
  root.dataset.certificateSignature = state.committed?.result?.certificate?.signature ?? '';

  $('session-state').dataset.status = state.status;
  $('session-state').textContent = state.status.replaceAll('-', ' ').toUpperCase();
  $('draft-hash').textContent = state.draft?.hash ?? '—';
  $('applied-hash').textContent = state.committed?.configHash ?? '—';
  $('run-sequence').textContent = String(state.committed?.runSequence ?? 0);
  renderIssues(state.draft ?? resolveFeatureProjectionDraft(readDraft()));
  renderBanner(state);
  renderCommittedEvidence(state.committed);

  const committed = state.committed;
  const frozen = Boolean(committed && (state.status !== 'committed' || state.stale));
  if (committed && committed.runSequence !== lastRenderedRun) {
    lastRenderedRun = committed.runSequence;
    viewport.set(committed.result, readLayers(), {
      frozen,
      runLabel: `RUN ${committed.runSequence} · ${committed.configHash}`,
    });
  } else {
    viewport.setPresentation({
      frozen,
      runLabel: committed ? `RUN ${committed.runSequence} · ${committed.configHash}` : 'NO COMMITTED RUN',
    });
  }
};

const session = new GroundedExperimentSession({
  resolveDraft: resolveFeatureProjectionDraft,
  execute: buildFeatureProjectionLabResult,
  onState: renderState,
});

const submit = (source, delay = 160) => session.submit(readDraft(), { source, delay });

for (const control of Object.values(controls)) {
  control.addEventListener('input', () => submit('input'));
  control.addEventListener('change', () => submit('change'));
}

for (const layerInput of layerInputs) {
  layerInput.addEventListener('change', () => {
    const committed = session.snapshot().committed;
    if (committed) viewport.set(committed.result, readLayers(), {
      frozen: session.snapshot().status !== 'committed' || session.snapshot().stale,
      runLabel: `RUN ${committed.runSequence} · ${committed.configHash}`,
    });
    viewport.publishViewChange('layer');
  });
}

for (const tab of tabs) {
  tab.addEventListener('click', () => setViewMode(tab.dataset.viewMode));
}

const resetExperiment = (source = 'reset-button') => {
  writeDefaults();
  setViewMode('compare', { publish: false });
  viewport.resetView({ publish: false });
  root.dataset.lastViewAction = 'reset-view';
  submit(source, 0);
};

$('reset').addEventListener('click', () => resetExperiment('reset-button'));
$('export').addEventListener('click', () => {
  const committed = session.snapshot().committed;
  if (!committed) return;
  const result = committed.result;
  const payload = {
    schema: 'pml-feature-projection-export-v0',
    runSequence: committed.runSequence,
    configHash: committed.configHash,
    appliedConfig: committed.appliedConfig,
    certificate: {
      id: result.certificate.id,
      revision: result.certificate.revision,
      signature: result.certificate.signature,
      surfaceIds: result.certificate.surfaces.map((surface) => surface.id),
      creaseIds: result.certificate.creases.map((crease) => crease.id),
    },
    formal: result.formal,
  };
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json' });
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = `feature-projection-run-${committed.runSequence}-${committed.configHash}.json`;
  anchor.dataset.configHash = committed.configHash;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
  root.dataset.lastAction = 'export';
});

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const viewMode = event.key === '1' ? 'scalar' : event.key === '2' ? 'candidate' : event.key === '3' ? 'compare' : null;
  if (viewMode) {
    event.preventDefault();
    setViewMode(viewMode);
  } else if (event.key.toLowerCase() === 'r') {
    event.preventDefault();
    resetExperiment('reset-keyboard');
  }
}, { capture: true });

writeDefaults();
setViewMode('compare', { publish: false });
submit('boot', 0);
