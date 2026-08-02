// @ts-check

import {
  buildTransitionStressScenario,
  STRESS_HALF_EXTENT,
  STRESS_MODES,
  STRESS_SCENES,
} from '../core/experiments/transitionStress.js';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}.`);
  return element;
};
const number = (id) => Number(/** @type {HTMLInputElement} */ ($(id)).value);
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const degrees = (radians) => `${(radians * 180 / Math.PI).toFixed(3)}°`;
const percent = (ratio) => `${(ratio * 100).toFixed(3)}%`;

const rotate = (x, y, z, yaw, pitch) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  return { x: x1, y: cp * y - sp * z1, z: sp * y + cp * z1 };
};

class StressViewport {
  constructor(host) {
    this.host = host;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'playground-canvas';
    host.replaceChildren(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) throw new Error('Canvas 2D context unavailable.');
    this.result = null;
    this.layers = { fine: true, coarse: true, transition: true, cells: false, plane: true, fill: true, wire: true, issues: true };
    this.yaw = -0.72;
    this.pitch = 0.34;
    this.zoom = 0.92;
    this.drag = null;
    new ResizeObserver(() => this.draw()).observe(host);
    this.bind();
  }

  bind() {
    this.canvas.addEventListener('pointerdown', (event) => {
      this.drag = { x: event.clientX, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.drag) return;
      this.yaw = this.drag.yaw + (event.clientX - this.drag.x) * 0.008;
      this.pitch = Math.max(-1.42, Math.min(1.42, this.drag.pitch + (event.clientY - this.drag.y) * 0.008));
      this.draw();
    });
    this.canvas.addEventListener('pointerup', () => { this.drag = null; });
    this.canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoom = Math.max(0.35, Math.min(2.2, this.zoom * Math.exp(-event.deltaY * 0.001)));
      this.draw();
    }, { passive: false });
  }

  resetView() {
    this.yaw = -0.72;
    this.pitch = 0.34;
    this.zoom = 0.92;
    this.draw();
  }

  set(result, layers) {
    this.result = result;
    this.layers = { ...layers };
    this.draw();
  }

  project(x, y, z, width, height) {
    const point = rotate(x, y, z, this.yaw, this.pitch);
    const scale = Math.min(width, height) * 0.42 * this.zoom / STRESS_HALF_EXTENT;
    return { x: width / 2 + point.x * scale, y: height / 2 - point.y * scale, z: point.z, scale };
  }

  addTriangles(list, positions, group, width, height) {
    const triangleCount = positions.length / 9;
    const stride = Math.max(1, Math.ceil(triangleCount / 16000));
    for (let triangle = 0; triangle < triangleCount; triangle += stride) {
      const offset = triangle * 9;
      const a = this.project(positions[offset], positions[offset + 1], positions[offset + 2], width, height);
      const b = this.project(positions[offset + 3], positions[offset + 4], positions[offset + 5], width, height);
      const c = this.project(positions[offset + 6], positions[offset + 7], positions[offset + 8], width, height);
      list.push({ a, b, c, z: (a.z + b.z + c.z) / 3, group });
    }
  }

  drawPlane(width, height) {
    if (!this.result || !this.layers.plane) return;
    const x = this.result.planeCoordinate;
    const extent = STRESS_HALF_EXTENT;
    const corners = [[x, -extent, -extent], [x, extent, -extent], [x, extent, extent], [x, -extent, extent]]
      .map(([px, py, pz]) => this.project(px, py, pz, width, height));
    this.ctx.beginPath();
    this.ctx.moveTo(corners[0].x, corners[0].y);
    corners.slice(1).forEach((point) => this.ctx.lineTo(point.x, point.y));
    this.ctx.closePath();
    this.ctx.fillStyle = 'rgba(191,139,255,.045)';
    this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(191,139,255,.65)';
    this.ctx.lineWidth = 1.2;
    this.ctx.stroke();
  }

  drawSegments(segments, width, height, color, lineWidth) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    for (let offset = 0; offset < segments.length; offset += 6) {
      const a = this.project(segments[offset], segments[offset + 1], segments[offset + 2], width, height);
      const b = this.project(segments[offset + 3], segments[offset + 4], segments[offset + 5], width, height);
      this.ctx.beginPath();
      this.ctx.moveTo(a.x, a.y);
      this.ctx.lineTo(b.x, b.y);
      this.ctx.stroke();
    }
  }

  draw() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(width * dpr) || this.canvas.height !== Math.round(height * dpr)) {
      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = this.ctx.createRadialGradient(width * 0.5, height * 0.42, 20, width * 0.5, height * 0.5, Math.max(width, height) * 0.7);
    gradient.addColorStop(0, '#111f2b');
    gradient.addColorStop(1, '#05080d');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, width, height);
    if (!this.result) return;

    this.drawPlane(width, height);
    const triangles = [];
    if (this.result.mode === 'full-fine') {
      if (this.layers.fine) this.addTriangles(triangles, this.result.positions.fine, 'fine', width, height);
    } else {
      if (this.layers.fine) this.addTriangles(triangles, this.result.positions.fine, 'fine', width, height);
      if (this.layers.coarse) this.addTriangles(triangles, this.result.positions.coarse, 'coarse', width, height);
      if (this.layers.transition) this.addTriangles(triangles, this.result.positions.transition, 'transition', width, height);
    }
    triangles.sort((a, b) => a.z - b.z);
    const palette = {
      fine: { fillBack: 'rgba(58,139,190,.16)', fillFront: 'rgba(77,171,225,.32)', wireBack: 'rgba(70,137,173,.16)', wireFront: 'rgba(101,196,245,.48)' },
      coarse: { fillBack: 'rgba(191,119,48,.15)', fillFront: 'rgba(242,167,82,.31)', wireBack: 'rgba(179,117,58,.16)', wireFront: 'rgba(255,187,104,.50)' },
      transition: { fillBack: 'rgba(62,155,117,.23)', fillFront: 'rgba(91,224,157,.48)', wireBack: 'rgba(73,166,129,.24)', wireFront: 'rgba(129,255,190,.72)' },
    };
    for (const triangle of triangles) {
      const color = palette[triangle.group];
      this.ctx.beginPath();
      this.ctx.moveTo(triangle.a.x, triangle.a.y);
      this.ctx.lineTo(triangle.b.x, triangle.b.y);
      this.ctx.lineTo(triangle.c.x, triangle.c.y);
      this.ctx.closePath();
      if (this.layers.fill) {
        this.ctx.fillStyle = triangle.z < 0 ? color.fillBack : color.fillFront;
        this.ctx.fill();
      }
      if (this.layers.wire) {
        this.ctx.strokeStyle = triangle.z < 0 ? color.wireBack : color.wireFront;
        this.ctx.lineWidth = triangle.group === 'transition' ? 0.9 : 0.5;
        this.ctx.stroke();
      }
    }

    if (this.layers.cells && this.result.positions.transitionCells.length) {
      this.drawSegments(this.result.positions.transitionCells, width, height, 'rgba(210,154,255,.42)', 0.72);
    }
    if (this.layers.issues) {
      if (this.result.positions.sharpIssues.length) {
        const issues = [];
        this.addTriangles(issues, this.result.positions.sharpIssues, 'issue', width, height);
        issues.sort((a, b) => a.z - b.z);
        for (const triangle of issues) {
          this.ctx.beginPath();
          this.ctx.moveTo(triangle.a.x, triangle.a.y);
          this.ctx.lineTo(triangle.b.x, triangle.b.y);
          this.ctx.lineTo(triangle.c.x, triangle.c.y);
          this.ctx.closePath();
          this.ctx.fillStyle = triangle.z < 0 ? 'rgba(255,55,72,.22)' : 'rgba(255,61,76,.58)';
          this.ctx.fill();
          this.ctx.strokeStyle = triangle.z < 0 ? 'rgba(255,80,92,.28)' : 'rgba(255,132,138,.85)';
          this.ctx.lineWidth = 0.85;
          this.ctx.stroke();
        }
      }
      if (this.result.positions.topologyIssues.length) {
        this.drawSegments(this.result.positions.topologyIssues, width, height, 'rgba(255,44,68,.95)', 2.4);
      }
    }

    this.ctx.fillStyle = '#8ea1ae';
    this.ctx.font = '10px ui-monospace, monospace';
    this.ctx.fillText(`${this.result.geometry.triangleCount.toLocaleString()} TRIANGLES · SPLIT ${this.result.splitOffsetCells >= 0 ? '+' : ''}${this.result.splitOffsetCells} COARSE · DRAG / WHEEL`, 14, 22);
    this.ctx.fillText('BLUE FINE · AMBER COARSE · GREEN TRANSITION · RED LOST FEATURE / BROKEN TOPOLOGY', 14, height - 16);
  }
}

class TransitionStressPlayground {
  constructor() {
    this.viewport = new StressViewport($('viewport'));
    this.result = null;
    this.layers = { fine: true, coarse: true, transition: true, cells: false, plane: true, fill: true, wire: true, issues: true };
    this.runToken = 0;
    this.debounceTimer = 0;
    this.bind();
    this.reset(false);
    this.run();
  }

  bind() {
    $('reset').addEventListener('click', () => this.reset());
    $('export').addEventListener('click', () => this.export());
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.addEventListener('click', () => this.setMode(button.dataset.mode));
    }
    for (const input of document.querySelectorAll('[data-layer]')) {
      input.addEventListener('change', () => {
        this.layers[input.dataset.layer] = /** @type {HTMLInputElement} */ (input).checked;
        this.viewport.set(this.result, this.layers);
      });
    }
    for (const control of document.querySelectorAll('[data-auto-run]')) {
      control.addEventListener('input', () => this.scheduleRun());
      control.addEventListener('change', () => this.scheduleRun(0));
    }
    $('scene').addEventListener('change', () => this.updateConditionalControls());
    $('mode').addEventListener('change', () => this.setMode(/** @type {HTMLSelectElement} */ ($('mode')).value));
    $('split-offset').addEventListener('input', () => { $('split-value').textContent = String(number('split-offset')); });
    window.addEventListener('keydown', (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === '1') this.setMode('full-fine');
      if (event.key === '2') this.setMode('naive-split');
      if (event.key === '3') this.setMode('transition-slab');
      if (event.key.toLowerCase() === 'r') this.viewport.resetView();
      if (event.key === '[') this.nudgeSplit(-1);
      if (event.key === ']') this.nudgeSplit(1);
    });
  }

  scheduleRun(delay = 140) {
    window.clearTimeout(this.debounceTimer);
    this.debounceTimer = window.setTimeout(() => this.run(), delay);
  }

  setMode(mode, shouldRun = true) {
    if (!STRESS_MODES.includes(mode)) return;
    /** @type {HTMLSelectElement} */ ($('mode')).value = mode;
    for (const button of document.querySelectorAll('[data-mode]')) button.classList.toggle('active', button.dataset.mode === mode);
    if (shouldRun) this.scheduleRun(0);
  }

  nudgeSplit(delta) {
    const input = /** @type {HTMLInputElement} */ ($('split-offset'));
    const next = Math.max(Number(input.min), Math.min(Number(input.max), Number(input.value) + delta));
    input.value = String(next);
    $('split-value').textContent = String(next);
    this.scheduleRun(0);
  }

  reset(shouldRun = true) {
    /** @type {HTMLSelectElement} */ ($('scene')).value = 'plane-cut';
    /** @type {HTMLSelectElement} */ ($('mode')).value = 'transition-slab';
    /** @type {HTMLSelectElement} */ ($('resolution')).value = '32';
    const defaults = {
      'phase-x': 0,
      'phase-y': 0,
      'phase-z': 0,
      radius: 10,
      'split-offset': 0,
      'shell-thickness': 3.5,
      'feature-yaw': 27.5,
      'feature-pitch': 13,
      'cut-offset': 1.5,
      'wedge-opening': 70,
    };
    for (const [id, value] of Object.entries(defaults)) /** @type {HTMLInputElement} */ ($(id)).value = String(value);
    $('split-value').textContent = '0';
    this.viewport.resetView();
    this.updateConditionalControls();
    this.setMode('transition-slab', false);
    if (shouldRun) this.scheduleRun(0);
  }

  updateConditionalControls() {
    const scene = /** @type {HTMLSelectElement} */ ($('scene')).value;
    for (const element of document.querySelectorAll('[data-scene-control]')) {
      const allowed = element.dataset.sceneControl.split(',');
      element.hidden = !allowed.includes(scene);
    }
  }

  readOptions() {
    return {
      scene: /** @type {HTMLSelectElement} */ ($('scene')).value,
      mode: /** @type {HTMLSelectElement} */ ($('mode')).value,
      fineResolution: Number(/** @type {HTMLSelectElement} */ ($('resolution')).value),
      phase: [number('phase-x'), number('phase-y'), number('phase-z')],
      splitOffsetCells: number('split-offset'),
      radius: number('radius'),
      shellThickness: number('shell-thickness'),
      featureYawDegrees: number('feature-yaw'),
      featurePitchDegrees: number('feature-pitch'),
      cutOffset: number('cut-offset'),
      wedgeOpeningDegrees: number('wedge-opening'),
    };
  }

  validate(options) {
    const errors = [];
    if (!STRESS_SCENES.includes(options.scene)) errors.push('Unknown stress scene.');
    if (!STRESS_MODES.includes(options.mode)) errors.push('Unknown comparison mode.');
    if (!Number.isInteger(options.fineResolution) || options.fineResolution % 4 !== 0) errors.push('Resolution must be divisible by four.');
    if (!options.phase.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49)) errors.push('Phase values must remain in [-0.49, 0.49].');
    if (!Number.isInteger(options.splitOffsetCells)) errors.push('LOD split offset must be an integer coarse-cell count.');
    const coarseResolution = options.fineResolution / 2;
    const coarseSplit = coarseResolution / 2 + options.splitOffsetCells;
    if (coarseSplit < 1 || coarseSplit > coarseResolution - 2) errors.push('LOD split leaves no complete fine or coarse region.');
    if (!(options.radius > 2 && options.radius < 13)) errors.push('Radius must remain inside the fixed domain.');
    if (!(options.shellThickness > 0 && options.shellThickness < options.radius * 2)) errors.push('Shell thickness is invalid.');
    if (!(options.wedgeOpeningDegrees >= 15 && options.wedgeOpeningDegrees <= 150)) errors.push('Wedge opening must be in [15°, 150°].');
    return errors;
  }

  run() {
    const options = this.readOptions();
    const errors = this.validate(options);
    const errorBlock = $('errors');
    errorBlock.hidden = errors.length === 0;
    errorBlock.innerHTML = errors.map((error) => `<p>${escapeHtml(error)}</p>`).join('');
    if (errors.length) return;
    const token = ++this.runToken;
    $('run-state').textContent = 'COMPUTING…';
    requestAnimationFrame(() => {
      if (token !== this.runToken) return;
      try {
        const started = performance.now();
        this.result = buildTransitionStressScenario(options);
        this.viewport.set(this.result, this.layers);
        this.renderMetrics(performance.now() - started);
        $('run-state').textContent = 'AUTO · COMPLETE';
      } catch (error) {
        errorBlock.hidden = false;
        errorBlock.innerHTML = `<p>${escapeHtml(error instanceof Error ? error.message : String(error))}</p>`;
        $('run-state').textContent = 'ERROR';
      }
    });
  }

  renderMetrics(durationMs) {
    const result = this.result;
    const exitsPass = result.mode !== 'transition-slab' || (result.exactFineExit && result.exactCoarseExit);
    const topologyPass = result.topologyPass && result.duplicateTriangleCount === 0 && exitsPass;
    const featureWarning = result.sharpFeature.failingArea > 0;
    $('verdict').className = `verdict ${topologyPass ? (featureWarning ? 'warning' : 'pass') : 'fail'}`;
    $('verdict').innerHTML = `<small>${result.mode.toUpperCase().replaceAll('-', ' ')}</small><strong>${topologyPass ? (featureWarning ? 'TOPOLOGY PASS · FEATURE LOSS' : 'PASS') : 'TOPOLOGY FAIL'}</strong><span>${result.scene} · split ${result.splitOffsetCells >= 0 ? '+' : ''}${result.splitOffsetCells} · ${durationMs.toFixed(1)} ms</span>`;
    const metrics = [
      ['components', result.topology.connectedComponentCount, result.expectedTopology.connectedComponentCount],
      ['Euler χ', result.topology.eulerCharacteristic, result.expectedTopology.eulerCharacteristic],
      ['boundary edges', result.topology.boundaryEdgeCount, 0],
      ['non-manifold edges', result.topology.nonManifoldEdgeCount, 0],
      ['duplicate triangles', result.duplicateTriangleCount, 0],
      ['fine exit exact', result.exactFineExit === null ? 'n/a' : String(result.exactFineExit), result.mode === 'transition-slab' ? 'true' : 'n/a'],
      ['coarse exit exact', result.exactCoarseExit === null ? 'n/a' : String(result.exactCoarseExit), result.mode === 'transition-slab' ? 'true' : 'n/a'],
      ['truth distance', `${result.maximumTruthDistanceCells.toFixed(4)} h`, 'positional evidence'],
      ['sharp failing area', percent(result.sharpFeature.failingAreaFraction), `>${result.sharpFeature.thresholdDegrees}° from expected face`],
      ['sharp mean angle', degrees(result.sharpFeature.meanAreaWeightedAngleRadians), result.featureKind],
      ['sharp max angle', degrees(result.sharpFeature.maximumAngleRadians), 'red overlay'],
      ['triangles F / T / C', `${result.fineTriangleCount.toLocaleString()} / ${result.transitionTriangleCount.toLocaleString()} / ${result.coarseTriangleCount.toLocaleString()}`, 'fine / transition / coarse'],
      ['LOD plane x', result.planeCoordinate.toFixed(4), 'world units'],
    ];
    $('metrics').innerHTML = metrics.map(([label, value, target]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(target)}</small></div>`).join('');
    $('mode-note').textContent = !topologyPass
      ? 'Red lines are real boundary or non-manifold edges. The representation is topologically invalid.'
      : featureWarning
        ? 'The mesh is closed, but red triangles no longer preserve an exact plane or wedge face. This is the failure we need before designing a feature certificate.'
        : result.mode === 'naive-split'
          ? 'Independent extraction is being shown without repair.'
          : 'No sharp-feature loss exceeded the current display threshold.';
  }

  export() {
    if (!this.result) return;
    const serializable = { ...this.result, positions: Object.fromEntries(Object.entries(this.result.positions).map(([key, array]) => [key, Array.from(array)])) };
    const blob = new Blob([JSON.stringify(serializable, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transition-stress-${this.result.scene}-${this.result.mode}-${this.result.fineResolution}-split-${this.result.splitOffsetCells}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
  }
}

new TransitionStressPlayground();
