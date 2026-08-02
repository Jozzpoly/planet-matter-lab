// @ts-check

import {
  buildTransitionScenario,
  TRANSITION_HALF_EXTENT,
  TRANSITION_MODES,
  TRANSITION_SCENES,
} from '../core/experiments/transitionSlab.js';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}.`);
  return element;
};
const number = (id) => Number(/** @type {HTMLInputElement} */ ($(id)).value);
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
const deg = (radians) => radians === null ? '—' : `${(radians * 180 / Math.PI).toFixed(3)}°`;
const ratio = (value) => value === null ? '—' : `${(value * 100).toFixed(4)}%`;

const rotate = (x, y, z, yaw, pitch) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  return { x: x1, y: cp * y - sp * z1, z: sp * y + cp * z1 };
};

class TransitionViewport {
  constructor(host) {
    this.host = host;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'playground-canvas';
    host.replaceChildren(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) throw new Error('Canvas 2D context unavailable.');
    this.result = null;
    this.layers = { fine: true, coarse: true, transition: true, cells: false, plane: true, fill: true, wire: true };
    this.yaw = -0.7;
    this.pitch = 0.35;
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
      this.zoom = Math.max(0.35, Math.min(2, this.zoom * Math.exp(-event.deltaY * 0.001)));
      this.draw();
    }, { passive: false });
  }

  set(result, layers) { this.result = result; this.layers = { ...layers }; this.draw(); }

  project(x, y, z, width, height) {
    const p = rotate(x, y, z, this.yaw, this.pitch);
    const scale = Math.min(width, height) * 0.42 * this.zoom / TRANSITION_HALF_EXTENT;
    return { x: width / 2 + p.x * scale, y: height / 2 - p.y * scale, z: p.z, scale };
  }

  addTriangles(list, positions, group, width, height) {
    const triangleCount = positions.length / 9;
    const stride = Math.max(1, Math.ceil(triangleCount / 15000));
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
    const extent = TRANSITION_HALF_EXTENT;
    const corners = [[x,-extent,-extent],[x,extent,-extent],[x,extent,extent],[x,-extent,extent]]
      .map(([px,py,pz]) => this.project(px,py,pz,width,height));
    this.ctx.beginPath(); this.ctx.moveTo(corners[0].x,corners[0].y);
    corners.slice(1).forEach((p) => this.ctx.lineTo(p.x,p.y)); this.ctx.closePath();
    this.ctx.fillStyle = 'rgba(191,139,255,.045)'; this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(191,139,255,.55)'; this.ctx.lineWidth = 1.2; this.ctx.stroke();
  }

  drawSegments(segments, width, height) {
    this.ctx.strokeStyle = 'rgba(210,154,255,.42)'; this.ctx.lineWidth = 0.72;
    for (let offset = 0; offset < segments.length; offset += 6) {
      const a = this.project(segments[offset], segments[offset+1], segments[offset+2], width, height);
      const b = this.project(segments[offset+3], segments[offset+4], segments[offset+5], width, height);
      this.ctx.beginPath(); this.ctx.moveTo(a.x,a.y); this.ctx.lineTo(b.x,b.y); this.ctx.stroke();
    }
  }

  draw() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width)), height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(width * dpr) || this.canvas.height !== Math.round(height * dpr)) {
      this.canvas.width = Math.round(width * dpr); this.canvas.height = Math.round(height * dpr);
    }
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    const gradient = this.ctx.createRadialGradient(width * 0.5, height * 0.42, 20, width * 0.5, height * 0.5, Math.max(width,height) * 0.7);
    gradient.addColorStop(0, '#111f2b'); gradient.addColorStop(1, '#05080d');
    this.ctx.fillStyle = gradient; this.ctx.fillRect(0,0,width,height);
    if (!this.result) return;

    this.drawPlane(width,height);
    const triangles = [];
    if (this.result.mode === 'full-fine') {
      if (this.layers.fine) this.addTriangles(triangles, this.result.positions.fine, 'fine', width, height);
    } else {
      if (this.layers.fine) this.addTriangles(triangles, this.result.positions.fine, 'fine', width, height);
      if (this.layers.coarse) this.addTriangles(triangles, this.result.positions.coarse, 'coarse', width, height);
      if (this.layers.transition) this.addTriangles(triangles, this.result.positions.transition, 'transition', width, height);
    }
    triangles.sort((a,b) => a.z - b.z);
    const palette = {
      fine: { fillBack: 'rgba(58,139,190,.16)', fillFront: 'rgba(77,171,225,.32)', wireBack: 'rgba(70,137,173,.16)', wireFront: 'rgba(101,196,245,.48)' },
      coarse: { fillBack: 'rgba(191,119,48,.15)', fillFront: 'rgba(242,167,82,.31)', wireBack: 'rgba(179,117,58,.16)', wireFront: 'rgba(255,187,104,.50)' },
      transition: { fillBack: 'rgba(62,155,117,.23)', fillFront: 'rgba(91,224,157,.48)', wireBack: 'rgba(73,166,129,.24)', wireFront: 'rgba(129,255,190,.72)' },
    };
    for (const triangle of triangles) {
      const color = palette[triangle.group];
      this.ctx.beginPath(); this.ctx.moveTo(triangle.a.x,triangle.a.y); this.ctx.lineTo(triangle.b.x,triangle.b.y); this.ctx.lineTo(triangle.c.x,triangle.c.y); this.ctx.closePath();
      if (this.layers.fill) { this.ctx.fillStyle = triangle.z < 0 ? color.fillBack : color.fillFront; this.ctx.fill(); }
      if (this.layers.wire) { this.ctx.strokeStyle = triangle.z < 0 ? color.wireBack : color.wireFront; this.ctx.lineWidth = triangle.group === 'transition' ? 0.9 : 0.5; this.ctx.stroke(); }
    }
    if (this.layers.cells && this.result.positions.transitionCells.length) this.drawSegments(this.result.positions.transitionCells,width,height);

    this.ctx.fillStyle = '#8ea1ae'; this.ctx.font = '10px ui-monospace, monospace';
    this.ctx.fillText(`${this.result.geometry.triangleCount.toLocaleString()} TRIANGLES · ${this.result.canonicalHash} · DRAG / WHEEL`, 14, 22);
    this.ctx.fillText('BLUE FINE · AMBER COARSE · GREEN TRANSITION VOLUME', 14, height - 16);
  }
}

class TransitionSlabPlayground {
  constructor() {
    this.viewport = new TransitionViewport($('viewport'));
    this.result = null;
    this.layers = { fine: true, coarse: true, transition: true, cells: false, plane: true, fill: true, wire: true };
    this.bind();
    this.setMode('transition-slab', false);
    this.run();
  }

  bind() {
    $('run').addEventListener('click', () => this.run());
    $('reset').addEventListener('click', () => this.reset());
    $('export').addEventListener('click', () => this.export());
    for (const button of document.querySelectorAll('[data-mode]')) button.addEventListener('click', () => this.setMode(button.dataset.mode));
    for (const input of document.querySelectorAll('[data-layer]')) input.addEventListener('change', () => {
      this.layers[input.dataset.layer] = /** @type {HTMLInputElement} */ (input).checked;
      this.viewport.set(this.result, this.layers);
    });
    $('scene').addEventListener('change', () => this.updateConditionalControls());
    window.addEventListener('keydown', (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === '1') this.setMode('full-fine');
      if (event.key === '2') this.setMode('naive-split');
      if (event.key === '3') this.setMode('transition-slab');
      if (event.key.toLowerCase() === 'r') this.run();
    });
  }

  setMode(mode, shouldRun = true) {
    if (!TRANSITION_MODES.includes(mode)) return;
    /** @type {HTMLSelectElement} */ ($('mode')).value = mode;
    for (const button of document.querySelectorAll('[data-mode]')) button.classList.toggle('active', button.dataset.mode === mode);
    if (shouldRun) this.run();
  }

  reset() {
    /** @type {HTMLSelectElement} */ ($('scene')).value = 'sphere';
    /** @type {HTMLSelectElement} */ ($('mode')).value = 'transition-slab';
    /** @type {HTMLSelectElement} */ ($('resolution')).value = '32';
    for (const [id,value] of [['phase-x',0],['phase-y',0],['phase-z',0],['radius',10],['tunnel-radius',2.4],['shell-thickness',3.5],['double-radius',3.5],['double-offset',5]]) /** @type {HTMLInputElement} */ ($(id)).value = String(value);
    this.updateConditionalControls(); this.setMode('transition-slab');
  }

  updateConditionalControls() {
    const scene = /** @type {HTMLSelectElement} */ ($('scene')).value;
    for (const element of document.querySelectorAll('[data-scene-control]')) element.hidden = element.dataset.sceneControl !== scene;
  }

  readOptions() {
    return {
      scene: /** @type {HTMLSelectElement} */ ($('scene')).value,
      mode: /** @type {HTMLSelectElement} */ ($('mode')).value,
      fineResolution: Number(/** @type {HTMLSelectElement} */ ($('resolution')).value),
      phase: [number('phase-x'),number('phase-y'),number('phase-z')],
      radius: number('radius'), tunnelRadius: number('tunnel-radius'), shellThickness: number('shell-thickness'),
      doubleSphereRadius: number('double-radius'), doubleSphereOffset: number('double-offset'),
    };
  }

  validate(options) {
    const errors = [];
    if (!TRANSITION_SCENES.includes(options.scene)) errors.push('Unknown scene.');
    if (!TRANSITION_MODES.includes(options.mode)) errors.push('Unknown mode.');
    if (!Number.isInteger(options.fineResolution) || options.fineResolution % 4 !== 0) errors.push('Resolution must be divisible by four.');
    if (!options.phase.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.49)) errors.push('Phase values must remain in [-0.49, 0.49].');
    if (!(options.radius > 0 && options.tunnelRadius > 0 && options.tunnelRadius < options.radius)) errors.push('Tunnel radius must be positive and smaller than sphere radius.');
    if (!(options.shellThickness > 0 && options.shellThickness < options.radius * 2)) errors.push('Shell thickness is invalid.');
    if (!(options.doubleSphereRadius > 0 && options.doubleSphereOffset > options.doubleSphereRadius && options.doubleSphereOffset + options.doubleSphereRadius < 14)) errors.push('Double-sphere parameters must create two separate bodies inside the domain.');
    return errors;
  }

  run() {
    const options = this.readOptions();
    const errors = this.validate(options);
    const errorBlock = $('errors'); errorBlock.hidden = errors.length === 0; errorBlock.innerHTML = errors.map((error) => `<p>${escapeHtml(error)}</p>`).join('');
    if (errors.length) return;
    $('run').setAttribute('disabled',''); $('run-state').textContent = 'COMPUTING…';
    requestAnimationFrame(() => {
      try {
        const started = performance.now();
        this.result = buildTransitionScenario(options);
        this.viewport.set(this.result, this.layers);
        this.renderMetrics(performance.now() - started);
        $('run-state').textContent = 'COMPLETE';
      } catch (error) {
        errorBlock.hidden = false; errorBlock.innerHTML = `<p>${escapeHtml(error instanceof Error ? error.message : String(error))}</p>`;
        $('run-state').textContent = 'ERROR';
      } finally { $('run').removeAttribute('disabled'); }
    });
  }

  renderMetrics(durationMs) {
    const r = this.result;
    const pass = r.topologyPass && r.duplicateTriangleCount === 0 && (r.mode !== 'transition-slab' || (r.exactFineExit && r.exactCoarseExit));
    $('verdict').className = `verdict ${pass ? 'pass' : 'fail'}`;
    $('verdict').innerHTML = `<small>${r.mode.toUpperCase().replaceAll('-',' ')}</small><strong>${pass ? 'TOPOLOGY PASS' : 'TOPOLOGY FAIL'}</strong><span>${r.scene} · ${durationMs.toFixed(1)} ms</span>`;
    const metrics = [
      ['components', r.topology.connectedComponentCount, r.expectedTopology.connectedComponentCount],
      ['Euler χ', r.topology.eulerCharacteristic, r.expectedTopology.eulerCharacteristic],
      ['boundary edges', r.topology.boundaryEdgeCount, 0],
      ['non-manifold edges', r.topology.nonManifoldEdgeCount, 0],
      ['duplicate triangles', r.duplicateTriangleCount, 0],
      ['fine exit exact', r.exactFineExit === null ? 'n/a' : String(r.exactFineExit), r.mode === 'transition-slab' ? 'true' : 'n/a'],
      ['coarse exit exact', r.exactCoarseExit === null ? 'n/a' : String(r.exactCoarseExit), r.mode === 'transition-slab' ? 'true' : 'n/a'],
      ['truth distance', `${r.maximumTruthDistanceCells.toFixed(4)} h`, '≤ 0.4 h'],
      ['transition truth', r.mode === 'transition-slab' ? `${r.transitionMaximumTruthDistanceCells.toFixed(4)} h` : 'n/a', '≤ 0.4 h'],
      ['mean normal', deg(r.meanNormalErrorRadians), '≤ 4.584°'],
      ['transition normal', r.mode === 'transition-slab' ? deg(r.transitionMeanNormalErrorRadians) : 'n/a', '≤ 4.584°'],
      ['sphere area error', ratio(r.relativeSurfaceAreaError), 'reference'],
      ['sphere volume error', ratio(r.relativeVolumeError), 'reference'],
      ['triangles F / T / C', `${r.fineTriangleCount.toLocaleString()} / ${r.transitionTriangleCount.toLocaleString()} / ${r.coarseTriangleCount.toLocaleString()}`, 'fine / transition / coarse'],
    ];
    $('metrics').innerHTML = metrics.map(([label,value,target]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(target)}</small></div>`).join('');
    $('cell-metrics').innerHTML = [
      ['boundary faces', r.cellAnalysis.boundaryTriangleCount], ['tetrahedra', r.cellAnalysis.tetrahedronCount],
      ['cell boundary edges', r.cellAnalysis.boundaryEdgeCount], ['minimum tet volume', r.cellAnalysis.minimumTetrahedronVolume.toExponential(4)],
      ['volume error', r.cellAnalysis.absoluteVolumeError.toExponential(3)], ['surface error', r.cellAnalysis.absoluteSurfaceAreaError.toExponential(3)],
    ].map(([label,value]) => `<div><span>${label}</span><code>${value}</code></div>`).join('');
    $('mode-note').textContent = r.mode === 'naive-split' ? 'Shared scalar samples agree, but independent extraction leaves a real topological crack.' : r.mode === 'transition-slab' ? 'One coarse layer is removed and owned by a finite tetrahedral transition volume.' : 'Uniform fine control: no LOD boundary exists.';
  }

  export() {
    if (!this.result) return;
    const serializable = { ...this.result, positions: Object.fromEntries(Object.entries(this.result.positions).map(([key,array]) => [key, Array.from(array)])) };
    const blob = new Blob([JSON.stringify(serializable,null,2)], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `transition-slab-${this.result.scene}-${this.result.mode}-${this.result.fineResolution}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href),0);
  }
}

new TransitionSlabPlayground();
