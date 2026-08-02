// @ts-check

import { DEFAULT_GEO001_MANIFEST, cloneGeo001Manifest, runGeo001, validateGeo001Manifest } from '../core/experiments/geo001.js';
import { hashJson } from '../core/reports/stableHash.js';
import { serializeReport } from '../core/reports/serializeReport.js';
import { SphereViewport } from '../render/SphereViewport.js';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}.`);
  return element;
};
const number = (id) => Number(/** @type {HTMLInputElement} */ ($(id)).value);
const metricValue = (metric) => metric.unit === 'samples'
  ? Math.round(metric.value).toLocaleString()
  : (Math.abs(metric.value) > 10000 || (metric.value !== 0 && Math.abs(metric.value) < 0.0001))
    ? metric.value.toExponential(4)
    : metric.value.toLocaleString(undefined, { maximumFractionDigits: 8 });

export class LabApp {
  /** @param {HTMLElement} root */
  constructor(root) {
    this.root = root;
    this.draft = cloneGeo001Manifest(DEFAULT_GEO001_MANIFEST);
    this.report = runGeo001(this.draft);
    this.layers = { truthSurface: true, samples: true, normals: false, axes: true };
    this.runId = 0;
  }

  mount() {
    this.root.className = 'lab-shell';
    this.root.innerHTML = `
      <header class="top-bar">
        <div class="brand"><b>PML</b><span><strong>Planet Matter Lab</strong><small>Research scaffold · GEO-001</small></span></div>
        <div class="identity"><small>ACTIVE EXPERIMENT</small><strong>Analytic sphere sampling</strong><code>analytic-sphere-truth@0.1.0</code></div>
        <div class="commands"><span id="status" class="status"></span><button id="reset">Reset</button><button id="export">Export JSON</button><button id="cancel" disabled>Cancel</button><button id="run" class="primary">Run experiment</button></div>
      </header>
      <div class="workspace">
        <aside class="rail left">
          <section><h2>Manifest</h2><label>Deterministic seed<input id="seed" class="mono"></label><label>Scale class<select id="scale"><option>topology-amplifying</option><option>local-use</option><option>cross-scale</option></select></label></section>
          <section><h2>Truth body</h2><label>Sphere radius<div class="unit"><input id="radius" type="number" min=".1" step=".1"><i>wu</i></div></label><label>Sample count<div class="unit"><input id="count" type="number" min="16" max="100000" step="16"><i>samples</i></div></label><label>Radial jitter<div class="unit"><input id="jitter" type="number" min="0" step=".05"><i>wu</i></div></label></section>
          <section><h2>Evidence layers</h2><label class="check"><input id="truth" type="checkbox">truth surface</label><label class="check"><input id="samples" type="checkbox">samples</label><label class="check"><input id="normals" type="checkbox">normals</label><label class="check"><input id="axes" type="checkbox">axes</label></section>
          <section id="invalid" class="invalid" hidden></section>
        </aside>
        <section class="viewport"><div class="view-top"><code>WORLD / GLOBAL FRAME</code><code id="radius-label"></code></div><div id="viewport"></div><div class="view-bottom"><span>Drag to orbit · scroll to zoom</span><span><i class="dot in"></i>inside</span><span><i class="dot out"></i>outside</span></div></section>
        <aside class="rail right"><section class="verdict"><span><small>EVIDENCE VERDICT</small><strong id="verdict"></strong></span><i id="verdict-bar"></i></section><section><h2>Geometry metrics</h2><div id="metrics"></div></section><section><h2>Run identity</h2><dl id="meta"></dl></section><section><h2>Invariant violations</h2><div id="violations"></div></section></aside>
      </div>
      <footer><span><small>SCENARIO TIMELINE</small><strong id="timeline-title"></strong></span><div id="timeline"></div></footer>`;

    this.viewport = new SphereViewport($('viewport'));
    this.bind();
    this.syncInputs();
    this.render();
  }

  bind() {
    for (const id of ['seed', 'scale', 'radius', 'count', 'jitter']) $(id).addEventListener('input', () => this.readDraft());
    for (const id of ['truth', 'samples', 'normals', 'axes']) $(id).addEventListener('change', () => {
      this.layers = {
        truthSurface: /** @type {HTMLInputElement} */ ($('truth')).checked,
        samples: /** @type {HTMLInputElement} */ ($('samples')).checked,
        normals: /** @type {HTMLInputElement} */ ($('normals')).checked,
        axes: /** @type {HTMLInputElement} */ ($('axes')).checked,
      };
      this.viewport.set(this.report, this.layers);
    });
    $('run').addEventListener('click', () => this.run());
    $('cancel').addEventListener('click', () => this.cancel());
    $('reset').addEventListener('click', () => { this.draft = cloneGeo001Manifest(); this.syncInputs(); this.run(); });
    $('export').addEventListener('click', () => this.export());
  }

  syncInputs() {
    /** @type {HTMLInputElement} */ ($('seed')).value = this.draft.seed;
    /** @type {HTMLSelectElement} */ ($('scale')).value = this.draft.scaleClass;
    /** @type {HTMLInputElement} */ ($('radius')).value = String(this.draft.parameters.radius);
    /** @type {HTMLInputElement} */ ($('count')).value = String(this.draft.parameters.sampleCount);
    /** @type {HTMLInputElement} */ ($('jitter')).value = String(this.draft.parameters.radialJitter);
    for (const [id, key] of [['truth', 'truthSurface'], ['samples', 'samples'], ['normals', 'normals'], ['axes', 'axes']]) {
      /** @type {HTMLInputElement} */ ($(id)).checked = this.layers[key];
    }
  }

  readDraft() {
    this.draft = {
      ...this.draft,
      seed: /** @type {HTMLInputElement} */ ($('seed')).value,
      scaleClass: /** @type {HTMLSelectElement} */ ($('scale')).value,
      parameters: { radius: number('radius'), sampleCount: number('count'), radialJitter: number('jitter') },
    };
    this.renderValidation();
    $('run').classList.toggle('dirty', hashJson(this.draft) !== this.report.manifestHash);
  }

  run() {
    const errors = validateGeo001Manifest(this.draft);
    if (errors.length) { this.renderValidation(); return; }
    const token = ++this.runId;
    $('run').setAttribute('disabled', '');
    $('cancel').removeAttribute('disabled');
    $('status').textContent = 'RUNNING';
    requestAnimationFrame(() => {
      if (token !== this.runId) return;
      try { this.report = runGeo001(cloneGeo001Manifest(this.draft)); }
      catch (error) { $('status').textContent = `ERROR · ${error instanceof Error ? error.message : String(error)}`; }
      $('run').removeAttribute('disabled'); $('cancel').setAttribute('disabled', ''); this.render();
    });
  }

  cancel() {
    this.runId += 1;
    $('run').removeAttribute('disabled'); $('cancel').setAttribute('disabled', ''); $('status').textContent = 'CANCELLED';
  }

  export() {
    const blob = new Blob([serializeReport(this.report)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob); link.download = `${this.report.reportId}.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
  }

  renderValidation() {
    const errors = validateGeo001Manifest(this.draft);
    const block = $('invalid');
    block.hidden = errors.length === 0;
    block.innerHTML = errors.length ? `<h2>Manifest invalid</h2>${errors.map((e) => `<p>${e}</p>`).join('')}` : '';
    /** @type {HTMLButtonElement} */ ($('run')).disabled = errors.length > 0;
  }

  render() {
    this.renderValidation();
    $('status').textContent = `${this.report.status.toUpperCase()} · ${this.report.reportId}`;
    $('verdict').textContent = this.report.status;
    $('verdict-bar').className = this.report.status;
    $('radius-label').textContent = `R=${this.report.evidence.metadata.sphereRadius} WU`;
    $('metrics').innerHTML = Object.values(this.report.metrics).map((m) => `<div class="metric"><span><b>${m.label}</b><small>${m.unit}${m.tolerance === undefined ? '' : ` · limit ${m.tolerance}`}</small></span><strong class="${m.pass === false ? 'bad' : m.pass === true ? 'good' : ''}">${metricValue(m)}</strong></div>`).join('');
    $('meta').innerHTML = [['report', this.report.reportId], ['manifest hash', this.report.manifestHash], ['seed', this.report.manifest.seed], ['duration', `${this.report.durationMs.toFixed(3)} ms`], ['scale', this.report.manifest.scaleClass]].map(([a, b]) => `<div><dt>${a}</dt><dd class="mono">${b}</dd></div>`).join('');
    $('violations').innerHTML = this.report.invariantViolations.length ? this.report.invariantViolations.map((v) => `<p class="bad">${v}</p>`).join('') : '<p class="good">No invariant violations.</p>';
    $('timeline-title').textContent = `${this.report.steps.length} completed steps`;
    $('timeline').innerHTML = this.report.steps.map((s, i) => `<article><code>0${i + 1}</code><span><b>${s.label}</b><small>${s.detail}</small></span><em>${s.durationMs.toFixed(3)} ms</em></article>`).join('');
    $('run').classList.remove('dirty');
    this.viewport.set(this.report, this.layers);
  }
}
