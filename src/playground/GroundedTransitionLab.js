// @ts-check

import { buildTransitionStressScenario } from '../core/experiments/transitionStress.js';
import {
  FOUNDATION_GROUNDING_BUILD,
  TRANSITION_STRESS_DEFAULTS,
  TRANSITION_STRESS_PARAMETER_SCHEMA,
  deriveSplitOffsetBounds,
  resolveTransitionStressDraft,
  transitionStressApplicability,
} from '../core/experiments/transitionStressConfig.js';
import { GroundedExperimentSession } from './GroundedExperimentSession.js';
import { GroundedStressViewport } from './GroundedStressViewport.js';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}.`);
  return element;
};

const input = (id) => /** @type {HTMLInputElement} */ ($(id));
const select = (id) => /** @type {HTMLSelectElement} */ ($(id));
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const degrees = (radians) => `${(radians * 180 / Math.PI).toFixed(3)}°`;
const percent = (ratio) => `${(ratio * 100).toFixed(3)}%`;

const CONTROL_IDS = Object.freeze({
  radius: 'radius',
  phaseX: 'phase-x',
  phaseY: 'phase-y',
  phaseZ: 'phase-z',
  splitOffsetCells: 'split-offset',
  featureYawDegrees: 'feature-yaw',
  featurePitchDegrees: 'feature-pitch',
  cutOffset: 'cut-offset',
  wedgeOpeningDegrees: 'wedge-opening',
  shellThickness: 'shell-thickness',
});

class GroundedTransitionLab {
  constructor() {
    this.root = document.documentElement;
    this.layers = { fine: true, coarse: true, transition: true, cells: false, plane: true, fill: true, wire: true, issues: true };
    this.lastRenderedRun = 0;
    this.lastState = null;
    this.viewport = new GroundedStressViewport($('viewport'), {
      onViewChange: (viewState) => {
        this.root.dataset.viewRevision = String(viewState.revision);
        this.root.dataset.lastViewAction = viewState.source;
      },
    });
    this.session = new GroundedExperimentSession({
      resolveDraft: resolveTransitionStressDraft,
      execute: (appliedConfig) => buildTransitionStressScenario(appliedConfig),
      onState: (state) => this.renderState(state),
    });
    this.root.dataset.pmlPage = 'foundation-grounding';
    this.root.dataset.groundingBuild = FOUNDATION_GROUNDING_BUILD;
    this.root.dataset.lastAction = 'boot';
    this.root.dataset.viewRevision = '0';
    this.root.dataset.lastViewAction = 'boot';
    this.initializeControlsFromSchema();
    this.bind();
    this.resetExperiment({ source: 'boot', resetView: false });
  }

  initializeControlsFromSchema() {
    for (const [schemaKey, id] of Object.entries(CONTROL_IDS)) {
      const definition = TRANSITION_STRESS_PARAMETER_SCHEMA[schemaKey];
      const control = input(id);
      if (Number.isFinite(definition.min)) control.min = String(definition.min);
      if (Number.isFinite(definition.max)) control.max = String(definition.max);
      if (Number.isFinite(definition.step)) control.step = String(definition.step);
    }
    this.applyDefaultsToControls();
    this.syncSplitBounds({ clamp: true });
    this.updateConditionalControls();
    this.updateApplicability();
  }

  applyDefaultsToControls() {
    select('scene').value = TRANSITION_STRESS_DEFAULTS.scene;
    select('mode').value = TRANSITION_STRESS_DEFAULTS.mode;
    select('resolution').value = String(TRANSITION_STRESS_DEFAULTS.fineResolution);
    input('phase-x').value = String(TRANSITION_STRESS_DEFAULTS.phase[0]);
    input('phase-y').value = String(TRANSITION_STRESS_DEFAULTS.phase[1]);
    input('phase-z').value = String(TRANSITION_STRESS_DEFAULTS.phase[2]);
    input('split-offset').value = String(TRANSITION_STRESS_DEFAULTS.splitOffsetCells);
    input('radius').value = String(TRANSITION_STRESS_DEFAULTS.radius);
    input('shell-thickness').value = String(TRANSITION_STRESS_DEFAULTS.shellThickness);
    input('feature-yaw').value = String(TRANSITION_STRESS_DEFAULTS.featureYawDegrees);
    input('feature-pitch').value = String(TRANSITION_STRESS_DEFAULTS.featurePitchDegrees);
    input('cut-offset').value = String(TRANSITION_STRESS_DEFAULTS.cutOffset);
    input('wedge-opening').value = String(TRANSITION_STRESS_DEFAULTS.wedgeOpeningDegrees);
    $('split-value').textContent = String(TRANSITION_STRESS_DEFAULTS.splitOffsetCells);
  }

  bind() {
    $('reset').addEventListener('click', () => this.resetExperiment({ source: 'reset-button' }));
    $('export').addEventListener('click', () => this.exportCommittedRun());

    for (const button of document.querySelectorAll('[data-mode]')) {
      button.addEventListener('click', () => this.setMode(button.dataset.mode, { source: `mode-button:${button.dataset.mode}` }));
    }

    select('mode').addEventListener('change', () => this.setMode(select('mode').value, { source: 'mode-select' }));
    select('scene').addEventListener('change', () => {
      this.root.dataset.lastAction = 'change:scene';
      this.updateConditionalControls();
      this.updateApplicability();
      this.submitCurrent({ delay: 0, source: 'change:scene' });
    });
    select('resolution').addEventListener('change', () => {
      this.root.dataset.lastAction = 'change:resolution';
      this.syncSplitBounds({ clamp: true });
      this.submitCurrent({ delay: 0, source: 'change:resolution' });
    });

    for (const control of document.querySelectorAll('[data-science-control]')) {
      if (control.id === 'scene' || control.id === 'mode' || control.id === 'resolution') continue;
      control.addEventListener('input', () => {
        const source = `input:${control.id}`;
        this.root.dataset.lastAction = source;
        if (control.id === 'split-offset') $('split-value').textContent = input('split-offset').value;
        this.submitCurrent({ delay: control instanceof HTMLInputElement && control.type === 'range' ? 60 : 220, source });
      });
      control.addEventListener('change', () => {
        const source = `change:${control.id}`;
        this.root.dataset.lastAction = source;
        this.submitCurrent({ delay: 0, source });
      });
    }

    for (const layerControl of document.querySelectorAll('[data-layer]')) {
      layerControl.addEventListener('change', () => {
        const checkbox = /** @type {HTMLInputElement} */ (layerControl);
        this.layers[checkbox.dataset.layer] = checkbox.checked;
        this.root.dataset.lastAction = `view-layer:${checkbox.dataset.layer}`;
        this.viewport.set(this.session.committed?.result ?? null, this.layers, {
          frozen: this.lastState?.status === 'editing-invalid' || this.lastState?.status === 'error',
          runLabel: this.runLabel(this.session.committed),
        });
        this.root.dataset.viewRevision = String(Number(this.root.dataset.viewRevision ?? '0') + 1);
        this.root.dataset.lastViewAction = `layer:${checkbox.dataset.layer}`;
      });
    }

    window.addEventListener('keydown', (event) => this.handleKeydown(event), { capture: true });
  }

  handleKeydown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === 'r') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      this.resetExperiment({ source: 'reset-keyboard' });
      return;
    }

    const editing = event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement;
    if (editing) return;
    if (event.key === '1') this.setMode('full-fine', { source: 'keyboard:1' });
    if (event.key === '2') this.setMode('naive-split', { source: 'keyboard:2' });
    if (event.key === '3') this.setMode('transition-slab', { source: 'keyboard:3' });
    if (event.key === '[') this.nudgeSplit(-1, 'keyboard:[');
    if (event.key === ']') this.nudgeSplit(1, 'keyboard:]');
  }

  setMode(mode, { source = 'mode' } = {}) {
    if (!['full-fine', 'naive-split', 'transition-slab'].includes(mode)) return;
    select('mode').value = mode;
    for (const button of document.querySelectorAll('[data-mode]')) button.classList.toggle('active', button.dataset.mode === mode);
    this.root.dataset.lastAction = source;
    this.updateApplicability();
    this.submitCurrent({ delay: 0, source });
  }

  nudgeSplit(delta, source) {
    if (select('mode').value === 'full-fine') return;
    const control = input('split-offset');
    const next = Math.max(Number(control.min), Math.min(Number(control.max), Number(control.value) + delta));
    control.value = String(next);
    $('split-value').textContent = String(next);
    this.root.dataset.lastAction = source;
    this.submitCurrent({ delay: 0, source });
  }

  syncSplitBounds({ clamp }) {
    const resolution = Number(select('resolution').value);
    const bounds = deriveSplitOffsetBounds(resolution);
    const control = input('split-offset');
    control.min = String(bounds.min);
    control.max = String(bounds.max);
    $('split-range').textContent = `[${bounds.min}, ${bounds.max}]`;
    if (clamp && Number.isFinite(Number(control.value))) {
      const next = Math.max(bounds.min, Math.min(bounds.max, Number(control.value)));
      control.value = String(next);
      $('split-value').textContent = String(next);
    }
  }

  updateConditionalControls() {
    const scene = select('scene').value;
    for (const element of document.querySelectorAll('[data-scene-control]')) {
      const allowed = element.dataset.sceneControl.split(',');
      element.hidden = !allowed.includes(scene);
    }
  }

  updateApplicability() {
    const applicability = transitionStressApplicability({ scene: select('scene').value, mode: select('mode').value });
    for (const element of document.querySelectorAll('[data-applicability]')) {
      const key = element.dataset.applicability;
      const active = applicability[key] !== false;
      element.classList.toggle('not-applicable', !active);
      for (const control of element.querySelectorAll('input,select,button')) control.disabled = !active;
    }
    for (const control of document.querySelectorAll('[data-layer-requires]')) {
      const checkbox = /** @type {HTMLInputElement} */ (control);
      const active = applicability[checkbox.dataset.layerRequires] !== false;
      checkbox.disabled = !active;
      checkbox.closest('label')?.classList.toggle('not-applicable', !active);
    }
    for (const button of document.querySelectorAll('[data-mode]')) button.classList.toggle('active', button.dataset.mode === select('mode').value);
  }

  readRawDraft() {
    return {
      scene: select('scene').value,
      mode: select('mode').value,
      fineResolution: select('resolution').value,
      phaseX: input('phase-x').value,
      phaseY: input('phase-y').value,
      phaseZ: input('phase-z').value,
      splitOffsetCells: input('split-offset').value,
      radius: input('radius').value,
      shellThickness: input('shell-thickness').value,
      featureYawDegrees: input('feature-yaw').value,
      featurePitchDegrees: input('feature-pitch').value,
      cutOffset: input('cut-offset').value,
      wedgeOpeningDegrees: input('wedge-opening').value,
    };
  }

  submitCurrent({ delay = 140, source = 'input' } = {}) {
    this.updateApplicability();
    this.session.submit(this.readRawDraft(), { delay, source });
  }

  resetExperiment({ source = 'reset', resetView = true } = {}) {
    this.applyDefaultsToControls();
    this.syncSplitBounds({ clamp: true });
    this.updateConditionalControls();
    this.updateApplicability();
    if (resetView) this.viewport.resetView();
    this.root.dataset.lastAction = source;
    this.submitCurrent({ delay: 0, source });
  }

  runLabel(committed) {
    return committed ? `RUN ${committed.runSequence} · ${committed.configHash}` : 'NO COMMITTED RUN';
  }

  renderState(state) {
    this.lastState = state;
    const committed = state.committed;
    this.root.dataset.sessionStatus = state.status;
    this.root.dataset.draftHash = state.draft?.hash ?? '';
    this.root.dataset.appliedHash = committed?.configHash ?? '';
    this.root.dataset.runCount = String(committed?.runSequence ?? 0);
    this.root.dataset.stale = String(Boolean(state.stale));
    this.root.dataset.lastSource = state.source ?? '';

    $('session-state').textContent = state.status.toUpperCase().replaceAll('-', ' ');
    $('session-state').dataset.status = state.status;
    $('draft-hash').textContent = state.draft?.hash ?? '—';
    $('applied-hash').textContent = committed?.configHash ?? '—';
    $('run-sequence').textContent = committed ? String(committed.runSequence) : '0';

    this.renderDraftIssues(state);
    if (committed) {
      const isNewRun = committed.runSequence !== this.lastRenderedRun;
      this.viewport.set(committed.result, this.layers, {
        frozen: state.status === 'editing-invalid' || state.status === 'error',
        runLabel: this.runLabel(committed),
      });
      if (isNewRun) {
        this.lastRenderedRun = committed.runSequence;
        this.renderEvidence(committed);
      }
    } else {
      this.viewport.set(null, this.layers, { frozen: false, runLabel: 'NO COMMITTED RUN' });
      this.clearEvidence();
    }

    const banner = $('session-banner');
    banner.className = `session-banner ${state.status}`;
    if (state.status === 'editing-invalid') banner.innerHTML = `<strong>INVALID DRAFT</strong><span>${committed ? `Viewport and evidence are frozen at run ${committed.runSequence} · ${committed.configHash}.` : 'No experiment has been committed.'}</span>`;
    else if (state.status === 'queued') banner.innerHTML = `<strong>VALID DRAFT QUEUED</strong><span>${committed && state.stale ? `Run ${committed.runSequence} remains visible until the new configuration commits.` : 'Waiting for debounce.'}</span>`;
    else if (state.status === 'computing') banner.innerHTML = `<strong>COMPUTING</strong><span>${committed && state.stale ? `Run ${committed.runSequence} remains visible as prior evidence.` : 'Building first result.'}</span>`;
    else if (state.status === 'error') banner.innerHTML = `<strong>RUNTIME ERROR</strong><span>${escapeHtml(state.error?.message ?? 'Unknown error')}${committed ? ` · run ${committed.runSequence} remains frozen.` : ''}</span>`;
    else if (state.status === 'committed') banner.innerHTML = `<strong>COMMITTED RUN ${committed.runSequence}</strong><span>${committed.configHash} · ${committed.durationMs.toFixed(1)} ms · ${escapeHtml(committed.role.label)}</span>`;
    else banner.innerHTML = `<strong>${escapeHtml(state.status.toUpperCase())}</strong><span>Preparing grounded session.</span>`;
  }

  renderDraftIssues(state) {
    const errors = state.draft?.errors ?? [];
    const warnings = state.draft?.warnings ?? [];
    const host = $('draft-issues');
    host.hidden = errors.length === 0 && warnings.length === 0;
    host.innerHTML = [
      ...errors.map((entry) => `<div class="issue error"><strong>${escapeHtml(entry.field)}</strong><span>${escapeHtml(entry.message)}</span></div>`),
      ...warnings.map((entry) => `<div class="issue warning"><strong>${escapeHtml(entry.field)}</strong><span>${escapeHtml(entry.message)}</span></div>`),
    ].join('');
  }

  statusCard(id, label, status, value, note) {
    const host = $(id);
    host.className = `dimension-card ${status}`;
    host.innerHTML = `<small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong><span>${escapeHtml(note)}</span>`;
  }

  renderEvidence(committed) {
    const result = committed.result;
    const topologyPass = result.topologyPass && result.duplicateTriangleCount === 0;
    const exitsApplicable = result.mode === 'transition-slab';
    const exitsPass = exitsApplicable && result.exactFineExit && result.exactCoarseExit;
    const featureApplicable = result.featureKind === 'plane-rim' || result.featureKind === 'wedge-crease';
    const featurePass = featureApplicable && result.sharpFeature.failingArea === 0;

    this.statusCard('role-card', 'Subject role', 'neutral', committed.role.label, result.mode);
    this.statusCard('topology-card', 'Topology', topologyPass ? 'pass' : 'fail', topologyPass ? 'PASS' : 'FAIL', `${result.topology.connectedComponentCount} components · χ ${result.topology.eulerCharacteristic}`);
    this.statusCard('exits-card', 'Interface exits', !exitsApplicable ? 'na' : exitsPass ? 'pass' : 'fail', !exitsApplicable ? 'N/A' : exitsPass ? 'PASS' : 'FAIL', !exitsApplicable ? 'Only transition-slab owns exit evidence.' : `fine ${result.exactFineExit} · coarse ${result.exactCoarseExit}`);
    this.statusCard('feature-card', 'Feature fidelity', !featureApplicable ? 'na' : featurePass ? 'pass' : 'warning', !featureApplicable ? 'N/A' : featurePass ? 'PASS' : 'LOSS', !featureApplicable ? result.featureKind : `${percent(result.sharpFeature.failingAreaFraction)} area beyond ${result.sharpFeature.thresholdDegrees}°`);

    const metrics = [
      ['committed run', committed.runSequence, committed.configHash],
      ['role', committed.role.role, committed.role.label],
      ['components', result.topology.connectedComponentCount, result.expectedTopology.connectedComponentCount],
      ['Euler χ', result.topology.eulerCharacteristic, result.expectedTopology.eulerCharacteristic],
      ['boundary edges', result.topology.boundaryEdgeCount, 0],
      ['non-manifold edges', result.topology.nonManifoldEdgeCount, 0],
      ['duplicate triangles', result.duplicateTriangleCount, 0],
      ['fine exit exact', result.exactFineExit === null ? 'n/a' : String(result.exactFineExit), exitsApplicable ? 'true' : 'n/a'],
      ['coarse exit exact', result.exactCoarseExit === null ? 'n/a' : String(result.exactCoarseExit), exitsApplicable ? 'true' : 'n/a'],
      ['truth distance', `${result.maximumTruthDistanceCells.toFixed(4)} h`, 'positional evidence'],
      ['sharp failing area', percent(result.sharpFeature.failingAreaFraction), featureApplicable ? `>${result.sharpFeature.thresholdDegrees}°` : 'n/a'],
      ['sharp mean angle', degrees(result.sharpFeature.meanAreaWeightedAngleRadians), result.featureKind],
      ['sharp max angle', degrees(result.sharpFeature.maximumAngleRadians), featureApplicable ? 'red overlay' : 'n/a'],
      ['triangles F / T / C', `${result.fineTriangleCount.toLocaleString()} / ${result.transitionTriangleCount.toLocaleString()} / ${result.coarseTriangleCount.toLocaleString()}`, 'fine / transition / coarse'],
      ['LOD plane x', result.mode === 'full-fine' ? 'n/a' : result.planeCoordinate.toFixed(4), 'world units'],
    ];
    $('metrics').innerHTML = metrics.map(([label, value, target]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(target)}</small></div>`).join('');
  }

  clearEvidence() {
    this.statusCard('role-card', 'Subject role', 'na', 'N/A', 'No committed run.');
    this.statusCard('topology-card', 'Topology', 'na', 'N/A', 'No committed run.');
    this.statusCard('exits-card', 'Interface exits', 'na', 'N/A', 'No committed run.');
    this.statusCard('feature-card', 'Feature fidelity', 'na', 'N/A', 'No committed run.');
    $('metrics').replaceChildren();
  }

  exportCommittedRun() {
    const committed = this.session.committed;
    if (!committed) return;
    const payload = {
      schemaVersion: 1,
      lab: 'foundation-grounding',
      build: FOUNDATION_GROUNDING_BUILD,
      runSequence: committed.runSequence,
      configHash: committed.configHash,
      appliedConfig: committed.appliedConfig,
      warnings: committed.warnings,
      durationMs: committed.durationMs,
      result: {
        scene: committed.result.scene,
        mode: committed.result.mode,
        fineResolution: committed.result.fineResolution,
        topology: committed.result.topology,
        expectedTopology: committed.result.expectedTopology,
        topologyPass: committed.result.topologyPass,
        duplicateTriangleCount: committed.result.duplicateTriangleCount,
        exactFineExit: committed.result.exactFineExit,
        exactCoarseExit: committed.result.exactCoarseExit,
        maximumTruthDistanceCells: committed.result.maximumTruthDistanceCells,
        sharpFeature: {
          thresholdDegrees: committed.result.sharpFeature.thresholdDegrees,
          relevantArea: committed.result.sharpFeature.relevantArea,
          failingArea: committed.result.sharpFeature.failingArea,
          failingAreaFraction: committed.result.sharpFeature.failingAreaFraction,
          meanAreaWeightedAngleRadians: committed.result.sharpFeature.meanAreaWeightedAngleRadians,
          maximumAngleRadians: committed.result.sharpFeature.maximumAngleRadians,
        },
        canonicalHash: committed.result.canonicalHash,
      },
    };
    this.root.dataset.lastExportHash = committed.configHash;
    window.__PML_LAST_EXPORT__ = payload;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `foundation-grounding-run-${committed.runSequence}-${committed.configHash}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
  }
}

new GroundedTransitionLab();
