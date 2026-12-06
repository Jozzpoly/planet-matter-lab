// @ts-check
import { experimentRegistry } from '../core/registry/catalog.js';
import { getPath, setPath } from '../core/registry/valuePath.js';
import { hashJson } from '../core/reports/stableHash.js';
import { serializeReport } from '../core/reports/serializeReport.js';
import { EvidenceViewport } from '../render/EvidenceViewport.js';
import { coerceControlValue } from './controlCodec.js';
import { parseWorkbenchLink, serializeWorkbenchLink } from '../core/workbenchLinkState.js';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}.`);
  return element;
};

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const formatMetric = (metric) => {
  const value = metric.value;
  if (Number.isInteger(value) && ['samples', 'segments', 'frames', 'cells', 'batches', 'count', 'scenarios', 'transactions', 'orientations'].includes(metric.unit)) return value.toLocaleString();
  if (Math.abs(value) > 100000 || (value !== 0 && Math.abs(value) < 0.0001)) return value.toExponential(4);
  return value.toLocaleString(undefined, { maximumFractionDigits: 8 });
};

export class LabApp {
  /** @param {HTMLElement} root */
  constructor(root) {
    this.root = root;
    this.linkState = parseWorkbenchLink(location.search, experimentRegistry);
    this.linkError = this.linkState.status === 'invalid' ? [...this.linkState.errors] : null;
    this.activeKey = this.linkState.key;
    this.descriptor = experimentRegistry.get(this.activeKey);
    this.draft = this.linkState.manifest;
    this.record = experimentRegistry.run(this.activeKey, this.draft);
    this.layers = this.defaultLayers();
    if (this.linkState.layers !== null) {
      for (const layerId of Object.keys(this.layers)) this.layers[layerId] = this.linkState.layers.includes(layerId);
    }
    this.requestedSection = this.linkState.section;
    this.requestedCamera = this.linkState.camera;
    this.sectionCoordinate = null;
    this.runId = 0;
    this.controlElements = new Map();
  }

  defaultLayers() { return Object.fromEntries(this.descriptor.layers.map((layer) => [layer.id, layer.default])); }

  mount() {
    this.root.className = 'lab-shell';
    this.root.innerHTML = `
      <header class="top-bar">
        <div class="brand"><b>PML</b><span><strong>Planet Matter Lab</strong><small>Deterministic research instrument</small><nav class="lab-links" aria-label="Research workspaces"><a href="./index.html" aria-current="page">Workbench</a><a href="./foundation-grounding.html">Grounding</a><a href="./transition-stress.html">Transitions</a><a href="./feature-projection.html">Features</a><a href="./planet-viewer.html">Planet</a></nav></span></div>
        <div class="experiment-switch"><label for="experiment-select">ACTIVE EXPERIMENT</label><select id="experiment-select"></select><small id="experiment-summary"></small><a id="share-manifest-link" class="workbench-share-link" href="./index.html">Open this manifest as a direct link ↗</a><small id="share-manifest-status" class="workbench-share-status"></small></div>
        <div class="commands"><span id="status" class="status"></span><button id="reset">Reset</button><button id="export">Export JSON</button><button id="cancel" disabled>Cancel</button><button id="run" class="primary">Run experiment</button></div>
      </header>
      <div class="workspace">
        <aside class="rail left"><div id="manifest-controls"></div><section><h2>Evidence layers</h2><div id="layer-controls"></div></section><section id="invalid" class="invalid" hidden></section></aside>
        <section class="viewport"><div class="view-top"><code id="view-kind"></code><code id="candidate-id"></code></div><div id="viewport"></div><div id="section-controls" class="section-controls" hidden></div><div class="view-bottom"><span id="viewport-help"></span><span><i class="dot truth"></i>analytic truth</span><span><i class="dot candidate"></i>candidate evidence</span></div></section>
        <aside class="rail right">
          <section class="verdict-grid"><div><small>RUN INTEGRITY</small><strong id="integrity"></strong><i id="integrity-bar"></i></div><div><small>CANDIDATE SIGNAL</small><strong id="assessment"></strong><i id="assessment-bar"></i></div></section>
          <section><h2>Metrics</h2><div id="metrics"></div></section>
          <section><h2>Run identity</h2><dl id="meta"></dl></section>
          <section><h2>Violations and warnings</h2><div id="violations"></div></section>
        </aside>
      </div>
      <footer><span><small>SCENARIO TIMELINE</small><strong id="timeline-title"></strong></span><div id="timeline"></div></footer>`;
    this.viewport = new EvidenceViewport($('viewport'));
    this.renderExperimentSelect();
    this.bindGlobal();
    this.renderDescriptor();
    this.renderRecord();
    this.syncWorkbenchLink(false);
  }

  renderExperimentSelect() {
    const select = /** @type {HTMLSelectElement} */ ($('experiment-select'));
    const groups = new Map();
    for (const descriptor of experimentRegistry.list()) {
      if (!groups.has(descriptor.category)) groups.set(descriptor.category, []);
      groups.get(descriptor.category).push(descriptor);
    }
    select.innerHTML = [...groups.entries()].map(([category, descriptors]) => `<optgroup label="${escapeHtml(category)}">${descriptors.map((descriptor) => `<option value="${descriptor.key}">${descriptor.id} · ${escapeHtml(descriptor.title)}</option>`).join('')}</optgroup>`).join('');
    select.value = this.activeKey;
  }

  bindGlobal() {
    $('experiment-select').addEventListener('change', () => this.selectExperiment(/** @type {HTMLSelectElement} */ ($('experiment-select')).value));
    this.viewport.canvas.addEventListener('pml:viewchange', () => this.syncWorkbenchLink());
    $('run').addEventListener('click', () => this.run());
    $('cancel').addEventListener('click', () => this.cancel());
    $('reset').addEventListener('click', () => { this.draft = experimentRegistry.createManifest(this.activeKey); this.requestedSection = null; this.sectionCoordinate = null; this.linkError = null; this.renderDescriptor(); this.run(); });
    $('export').addEventListener('click', () => this.export());
  }

  selectExperiment(key) {
    this.runId += 1;
    this.activeKey = key;
    this.descriptor = experimentRegistry.get(key);
    this.draft = experimentRegistry.createManifest(key);
    this.layers = this.defaultLayers();
    this.requestedSection = null;
    this.sectionCoordinate = null;
    this.linkError = null;
    this.record = experimentRegistry.run(key, this.draft);
    this.renderDescriptor(); this.renderRecord();
    this.syncWorkbenchLink();
  }

  renderDescriptor() {
    $('experiment-summary').textContent = this.descriptor.summary;
    $('view-kind').textContent = this.descriptor.evidenceKind.toUpperCase().replaceAll('-', ' / ');
    $('candidate-id').textContent = this.descriptor.candidateId;
    $('viewport-help').textContent = ['ownership-ledger', 'ownership-recovery', 'cartesian-slice'].includes(this.descriptor.evidenceKind) ? 'Static evidence view' : 'Drag to orbit · scroll to zoom';
    this.renderManifestControls(); this.renderLayerControls(); this.renderValidation();
  }

  renderManifestControls() {
    this.controlElements.clear();
    const common = `
      <section><h2>Manifest</h2>
        <label>Deterministic seed<input data-common="seed" value="${escapeHtml(this.draft.seed)}" class="mono"></label>
        <label>Scale class<select data-common="scaleClass">${['topology-amplifying','local-use','cross-scale'].map((value) => `<option ${this.draft.scaleClass === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
      </section>`;
    const sections = new Map();
    this.descriptor.controls.forEach((control, index) => {
      if (!sections.has(control.section)) sections.set(control.section, []);
      sections.get(control.section).push(this.controlMarkup(control, index));
    });
    $('manifest-controls').innerHTML = common + [...sections.entries()].map(([section, controls]) => `<section><h2>${escapeHtml(section)}</h2>${controls.join('')}</section>`).join('');

    for (const element of document.querySelectorAll('[data-common]')) element.addEventListener('input', () => this.readDraft());
    this.descriptor.controls.forEach((control, index) => {
      const elements = [...document.querySelectorAll(`[data-control="${index}"]`)];
      this.controlElements.set(index, elements);
      for (const element of elements) element.addEventListener('input', () => this.readDraft());
    });
  }

  controlMarkup(control, index) {
    const value = getPath(this.draft, control.path);
    const attributes = [control.min !== undefined ? `min="${control.min}"` : '', control.max !== undefined ? `max="${control.max}"` : '', control.step !== undefined ? `step="${control.step}"` : ''].filter(Boolean).join(' ');
    if (control.type === 'boolean') return `<label class="check"><input data-control="${index}" type="checkbox" ${value ? 'checked' : ''}>${escapeHtml(control.label)}</label>`;
    if (control.type === 'select') return `<label>${escapeHtml(control.label)}<select data-control="${index}">${control.options.map((option) => `<option ${value === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select></label>`;
    if (control.type === 'vector3') return `<label>${escapeHtml(control.label)}<div class="vector3">${value.map((component, componentIndex) => `<input data-control="${index}" data-component="${componentIndex}" type="number" value="${component}" ${attributes}>`).join('')}</div></label>`;
    if (control.type === 'numberList') return `<label>${escapeHtml(control.label)}<input data-control="${index}" value="${escapeHtml(value.join(', '))}" class="mono"></label>`;
    const max = control.maxPath ? Math.max(0, Number(getPath(this.draft, control.maxPath)) - 1) : control.max;
    const dynamicAttributes = [control.min !== undefined ? `min="${control.min}"` : '', max !== undefined ? `max="${max}"` : '', control.step !== undefined ? `step="${control.step}"` : ''].filter(Boolean).join(' ');
    return `<label>${escapeHtml(control.label)}<div class="unit"><input data-control="${index}" type="number" value="${value}" ${dynamicAttributes}><i>${escapeHtml(control.unit ?? '')}</i></div></label>`;
  }

  renderLayerControls() {
    $('layer-controls').innerHTML = this.descriptor.layers.length ? this.descriptor.layers.map((layer) => `<label class="check"><input data-layer="${layer.id}" type="checkbox" ${this.layers[layer.id] ? 'checked' : ''}>${escapeHtml(layer.label)}</label>`).join('') : '<p class="quiet">This experiment exposes structured records rather than switchable geometric layers.</p>';
    for (const element of document.querySelectorAll('[data-layer]')) element.addEventListener('change', () => {
      const input = /** @type {HTMLInputElement} */ (element); this.layers[input.dataset.layer] = input.checked; this.viewport.set(this.record, this.layers); this.linkError = null; this.syncWorkbenchLink();
    });
  }

  readDraft() {
    try {
      const seed = /** @type {HTMLInputElement} */ (document.querySelector('[data-common="seed"]')).value;
      const scaleClass = /** @type {HTMLSelectElement} */ (document.querySelector('[data-common="scaleClass"]')).value;
      let next = { ...this.draft, seed, scaleClass };
      this.descriptor.controls.forEach((control, index) => {
        const elements = this.controlElements.get(index);
        if (!elements?.length) return;
        let raw;
        if (control.type === 'boolean') raw = /** @type {HTMLInputElement} */ (elements[0]).checked;
        else if (control.type === 'vector3') raw = elements.map((element) => /** @type {HTMLInputElement} */ (element).value);
        else raw = /** @type {HTMLInputElement|HTMLSelectElement} */ (elements[0]).value;
        next = setPath(next, control.path, coerceControlValue(control, raw));
      });
      this.draft = next;
      const validationErrors = experimentRegistry.validate(this.activeKey, this.draft);
      this.renderValidation();
      $('run').classList.toggle('dirty', hashJson(this.draft) !== this.record.manifestHash);
      if (validationErrors.length === 0) {
        this.linkError = null;
        this.syncWorkbenchLink();
      } else {
        $('share-manifest-status').textContent = 'Draft invalid. The direct link remains on the last valid manifest.';
        $('share-manifest-status').dataset.state = 'error';
      }
    } catch (error) {
      const block = $('invalid'); block.hidden = false; block.innerHTML = `<h2>Control value invalid</h2><p>${escapeHtml(error instanceof Error ? error.message : String(error))}</p>`;
      /** @type {HTMLButtonElement} */ ($('run')).disabled = true;
    }
  }

  renderValidation() {
    const errors = experimentRegistry.validate(this.activeKey, this.draft);
    const block = $('invalid'); block.hidden = errors.length === 0;
    block.innerHTML = errors.length ? `<h2>Manifest invalid</h2>${errors.map((error) => `<p>${escapeHtml(error)}</p>`).join('')}` : '';
    /** @type {HTMLButtonElement} */ ($('run')).disabled = errors.length > 0;
  }

  run() {
    const errors = experimentRegistry.validate(this.activeKey, this.draft); if (errors.length) { this.renderValidation(); return; }
    const token = ++this.runId; $('run').setAttribute('disabled', ''); $('cancel').removeAttribute('disabled'); $('status').textContent = 'RUNNING';
    requestAnimationFrame(() => {
      if (token !== this.runId) return;
      try { this.record = experimentRegistry.run(this.activeKey, this.draft); $('status').textContent = 'COMPLETE'; }
      catch (error) { $('status').textContent = `ERROR · ${error instanceof Error ? error.message : String(error)}`; }
      $('run').removeAttribute('disabled'); $('cancel').setAttribute('disabled', ''); this.renderRecord(); this.syncWorkbenchLink();
    });
  }

  cancel() { this.runId += 1; $('run').removeAttribute('disabled'); $('cancel').setAttribute('disabled', ''); $('status').textContent = 'CANCELLED'; }

  export() {
    const blob = new Blob([serializeReport(this.record)], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `${this.record.reportId}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 0);
  }

  renderSectionControls() {
    const host = $('section-controls');
    const section = this.record.evidence?.section;
    if (!section?.truthPrimitives?.length || section.viewOnlyMovable === false || !this.record.evidence?.trianglePositions) {
      if (this.requestedSection !== null) {
        this.linkError = [...(this.linkError ?? []), 'This experiment does not expose a movable section.'];
        this.requestedSection = null;
      }
      this.sectionCoordinate = null;
      host.hidden = true;
      host.replaceChildren();
      return;
    }
    const halfRange = section.extent;
    const step = Math.max(section.tolerance * 100, this.record.evidence.metadata.cellSize / 10);
    host.innerHTML = `
      <label for="section-position">
        <span>SECTION POSITION · ${section.axis.toUpperCase()} · RELEASE TO UPDATE</span>
        <output id="section-position-value"></output>
      </label>
      <input id="section-position" type="range"
        min="${-halfRange}" max="${halfRange}" step="${step}" value="${section.coordinate}">
    `;
    const slider = /** @type {HTMLInputElement} */ ($('section-position'));
    const output = $('section-position-value');
    const display = (value) => `${section.axis.toUpperCase()} = ${Number(value).toFixed(3)} wu`;
    let initialCoordinate = this.sectionCoordinate ?? section.coordinate;
    if (this.requestedSection !== null) {
      if (Math.abs(this.requestedSection) > halfRange) {
        this.linkError = [...(this.linkError ?? []), 'Requested section coordinate is outside this experiment extent.'];
      } else initialCoordinate = this.requestedSection;
      this.requestedSection = null;
    } else if (Math.abs(initialCoordinate) > halfRange) {
      this.linkError = [...(this.linkError ?? []), 'Previous section coordinate is outside the new experiment extent; reset to its default.'];
      initialCoordinate = section.coordinate;
    }
    this.sectionCoordinate = this.viewport.setSectionCoordinate(initialCoordinate);
    slider.value = String(this.sectionCoordinate);
    output.textContent = display(this.sectionCoordinate);
    slider.addEventListener('input', () => {
      output.textContent = display(slider.value);
    });
    slider.addEventListener('change', () => {
      const coordinate = this.viewport.setSectionCoordinate(Number(slider.value));
      this.sectionCoordinate = coordinate;
      output.textContent = display(coordinate);
      this.linkError = null;
      this.syncWorkbenchLink();
    });
    host.hidden = false;
  }

  syncWorkbenchLink(updateAddress = true) {
    const selectedLayers = Object.keys(this.layers).filter((layerId) => this.layers[layerId]);
    try {
      const search = serializeWorkbenchLink({
        key: this.activeKey,
        manifest: this.draft,
        layers: selectedLayers,
        section: this.sectionCoordinate,
        camera: this.viewport.getCameraState(),
      }, experimentRegistry);
      const url = new URL(location.href);
      url.search = search;
      url.hash = '';
      $('share-manifest-link').href = url.pathname + url.search;
      if (updateAddress) history.replaceState(null, '', url);
      const invalid = this.linkError?.length;
      $('share-manifest-status').dataset.state = invalid ? 'error' : 'valid';
      $('share-manifest-status').textContent = invalid
        ? 'Link warnings: ' + this.linkError.join(' ')
        : 'Validated direct link · ' + this.activeKey + ' · ' + search.length + ' characters';
      document.documentElement.dataset.pmlWorkbenchLinkState = search.slice(1);
      return search;
    } catch (error) {
      $('share-manifest-status').dataset.state = 'error';
      $('share-manifest-status').textContent = 'Direct link unavailable: ' + (error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  renderRecord() {
    this.renderValidation();
    $('status').textContent = `${this.record.integrityStatus.toUpperCase()} · ${this.record.reportId}`;
    $('integrity').textContent = this.record.integrityStatus; $('integrity-bar').className = this.record.integrityStatus;
    $('assessment').textContent = this.record.candidateAssessment; $('assessment-bar').className = this.record.candidateAssessment;
    $('metrics').innerHTML = this.record.metrics.map((metric) => `<div class="metric"><span><b>${escapeHtml(metric.label)}</b><small>${escapeHtml(metric.unit)}${metric.tolerance === undefined ? '' : ` · limit ${metric.tolerance}`}</small></span><strong class="${metric.pass === false ? 'bad' : metric.pass === true ? 'good' : ''}">${formatMetric(metric)}</strong></div>`).join('');
    $('meta').innerHTML = [['experiment', this.record.experimentKey], ['report', this.record.reportId], ['manifest hash', this.record.manifestHash], ['candidate', this.record.candidateId], ['duration', `${this.record.durationMs.toFixed(3)} ms`], ['scale', this.record.manifest.scaleClass]].map(([label, value]) => `<div><dt>${label}</dt><dd class="mono">${escapeHtml(value)}</dd></div>`).join('');
    const warnings = this.record.evidence?.assessmentWarnings ?? [];
    const messages = [...this.record.invariantViolations.map((message) => ({ type: 'bad', message })), ...warnings.map((message) => ({ type: 'warning', message }))];
    $('violations').innerHTML = messages.length ? messages.map(({ type, message }) => `<p class="${type}">${escapeHtml(message)}</p>`).join('') : '<p class="good">No invariant violations or candidate warnings.</p>';
    const steps = this.record.steps.length ? this.record.steps : [{ id: 'run', label: 'Execute deterministic experiment', detail: `${this.record.experimentKey} completed.`, durationMs: this.record.durationMs }];
    $('timeline-title').textContent = `${steps.length} completed steps`;
    $('timeline').innerHTML = steps.map((step, index) => `<article><code>${String(index + 1).padStart(2, '0')}</code><span><b>${escapeHtml(step.label)}</b><small>${escapeHtml(step.detail ?? '')}</small></span><em>${Number(step.durationMs ?? 0).toFixed(3)} ms</em></article>`).join('');
    $('run').classList.remove('dirty');
    this.viewport.set(this.record, this.layers);
    if (this.requestedCamera !== null) {
      this.viewport.setCameraState(this.requestedCamera);
      this.requestedCamera = null;
    }
    this.renderSectionControls();
  }
}
