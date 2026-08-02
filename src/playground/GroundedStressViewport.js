// @ts-check

import { STRESS_HALF_EXTENT } from '../core/experiments/transitionStress.js';

const rotate = (x, y, z, yaw, pitch) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  return { x: x1, y: cp * y - sp * z1, z: sp * y + cp * z1 };
};

export class GroundedStressViewport {
  constructor(host, { onViewChange = () => {} } = {}) {
    this.host = host;
    this.onViewChange = onViewChange;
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
    this.pointerActive = false;
    this.frozen = false;
    this.runLabel = 'NO COMMITTED RUN';
    this.viewRevision = 0;
    new ResizeObserver(() => this.draw()).observe(host);
    this.bind();
  }

  publishViewChange(source) {
    const root = this.host.ownerDocument.documentElement;
    const publishedRevision = Number(root.dataset.viewRevision || 0);
    this.viewRevision = Math.max(this.viewRevision, publishedRevision) + 1;
    this.onViewChange(Object.freeze({
      source,
      revision: this.viewRevision,
      yaw: this.yaw,
      pitch: this.pitch,
      zoom: this.zoom,
    }));
  }

  bind() {
    const insideCanvas = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    };
    const startDrag = (event) => {
      this.drag = { x: event.clientX, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
    };
    const moveDrag = (event) => {
      if (!this.drag) return;
      this.yaw = this.drag.yaw + (event.clientX - this.drag.x) * 0.008;
      this.pitch = Math.max(-1.42, Math.min(1.42, this.drag.pitch + (event.clientY - this.drag.y) * 0.008));
      this.draw();
      this.publishViewChange('orbit');
    };
    const endDrag = () => { this.drag = null; };

    this.canvas.addEventListener('pointerdown', (event) => {
      this.pointerActive = true;
      startDrag(event);
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove', moveDrag);
    this.canvas.addEventListener('pointerup', () => {
      this.pointerActive = false;
      endDrag();
    });
    this.canvas.addEventListener('pointercancel', () => {
      this.pointerActive = false;
      endDrag();
    });

    window.addEventListener('mousedown', (event) => {
      if (this.pointerActive || event.button !== 0 || !insideCanvas(event)) return;
      startDrag(event);
    }, { capture: true });
    window.addEventListener('mousemove', (event) => {
      if (this.pointerActive) return;
      if (!this.drag && event.buttons === 1 && insideCanvas(event)) {
        this.drag = { x: event.clientX - 1, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      }
      moveDrag(event);
    });
    window.addEventListener('mouseup', () => {
      if (this.pointerActive) return;
      endDrag();
    });

    this.canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoom = Math.max(0.35, Math.min(2.2, this.zoom * Math.exp(-event.deltaY * 0.001)));
      this.draw();
      this.publishViewChange('zoom');
    }, { passive: false });
  }

  resetView({ publish = true } = {}) {
    this.yaw = -0.72;
    this.pitch = 0.34;
    this.zoom = 0.92;
    this.draw();
    if (publish) this.publishViewChange('reset-view');
  }

  set(result, layers, { frozen = false, runLabel = this.runLabel } = {}) {
    this.result = result;
    this.layers = { ...layers };
    this.frozen = frozen;
    this.runLabel = runLabel;
    this.draw();
  }

  setPresentation({ frozen = this.frozen, runLabel = this.runLabel } = {}) {
    this.frozen = frozen;
    this.runLabel = runLabel;
    this.draw();
  }

  project(x, y, z, width, height) {
    const point = rotate(x, y, z, this.yaw, this.pitch);
    const scale = Math.min(width, height) * 0.42 * this.zoom / STRESS_HALF_EXTENT;
    return { x: width / 2 + point.x * scale, y: height / 2 - point.y * scale, z: point.z };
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
    if (!this.result || !this.layers.plane || this.result.mode === 'full-fine') return;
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

  drawFrozenOverlay(width, height) {
    if (!this.frozen) return;
    this.ctx.fillStyle = 'rgba(8,11,16,.52)';
    this.ctx.fillRect(0, 0, width, height);
    this.ctx.fillStyle = 'rgba(255,190,92,.96)';
    this.ctx.font = '700 13px ui-monospace, monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('FROZEN LAST VALID RUN — CURRENT DRAFT WAS NOT APPLIED', width / 2, 48);
    this.ctx.textAlign = 'left';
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
    if (!this.result) {
      this.ctx.fillStyle = '#8ea1ae';
      this.ctx.font = '12px ui-monospace, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('NO COMMITTED EXPERIMENT RESULT', width / 2, height / 2);
      this.ctx.textAlign = 'left';
      return;
    }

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
    const splitText = this.result.mode === 'full-fine' ? 'NO LOD SPLIT' : `SPLIT ${this.result.splitOffsetCells >= 0 ? '+' : ''}${this.result.splitOffsetCells} COARSE`;
    this.ctx.fillText(`${this.result.geometry.triangleCount.toLocaleString()} TRIANGLES · ${splitText} · DRAG / WHEEL`, 14, 22);
    this.ctx.fillText(`${this.runLabel} · BLUE FINE · AMBER COARSE · GREEN TRANSITION · RED EVIDENCE`, 14, height - 16);
    this.drawFrozenOverlay(width, height);
  }
}
