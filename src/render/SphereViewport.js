// @ts-check

const rotate = (x, y, z, yaw, pitch) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  return { x: x1, y: cp * y - sp * z1, z: sp * y + cp * z1 };
};

export class SphereViewport {
  /** @param {HTMLElement} host */
  constructor(host) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'viewport-canvas';
    this.canvas.setAttribute('aria-label', 'Analytic sphere evidence viewport');
    host.append(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) throw new Error('Canvas 2D context unavailable.');
    this.report = null;
    this.layers = { truthSurface: true, samples: true, normals: false, axes: true };
    this.yaw = -0.55;
    this.pitch = 0.35;
    this.zoom = 0.82;
    this.drag = null;
    this.resizeObserver = new ResizeObserver(() => this.draw());
    this.resizeObserver.observe(host);
    this.bindInput();
  }

  bindInput() {
    this.canvas.addEventListener('pointerdown', (event) => {
      this.drag = { x: event.clientX, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.drag) return;
      this.yaw = this.drag.yaw + (event.clientX - this.drag.x) * 0.008;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.drag.pitch + (event.clientY - this.drag.y) * 0.008));
      this.draw();
    });
    this.canvas.addEventListener('pointerup', () => { this.drag = null; });
    this.canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoom = Math.max(0.42, Math.min(1.45, this.zoom * Math.exp(-event.deltaY * 0.001)));
      this.draw();
    }, { passive: false });
  }

  set(report, layers) {
    this.report = report;
    this.layers = { ...layers };
    this.draw();
  }

  project(x, y, z, radius, width, height) {
    const point = rotate(x, y, z, this.yaw, this.pitch);
    const scale = Math.min(width, height) * 0.41 * this.zoom / radius;
    return { x: width / 2 + point.x * scale, y: height / 2 - point.y * scale, z: point.z, scale };
  }

  drawCircle3D(radius, axis, width, height) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i <= 96; i += 1) {
      const a = i / 96 * Math.PI * 2;
      const c = Math.cos(a) * radius, s = Math.sin(a) * radius;
      const point = axis === 'x' ? [0, c, s] : axis === 'y' ? [c, 0, s] : [c, s, 0];
      const p = this.project(point[0], point[1], point[2], radius, width, height);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  draw() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (this.canvas.width !== Math.round(width * dpr) || this.canvas.height !== Math.round(height * dpr)) {
      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
    }
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#080d12';
    ctx.fillRect(0, 0, width, height);
    if (!this.report) return;

    const radius = this.report.evidence.metadata.sphereRadius;
    const centre = this.project(0, 0, 0, radius, width, height);
    const screenRadius = radius * centre.scale;

    if (this.layers.truthSurface) {
      const gradient = ctx.createRadialGradient(centre.x - screenRadius * 0.35, centre.y - screenRadius * 0.42, screenRadius * 0.05, centre.x, centre.y, screenRadius);
      gradient.addColorStop(0, '#183849');
      gradient.addColorStop(0.72, '#10212d');
      gradient.addColorStop(1, '#091018');
      ctx.beginPath();
      ctx.arc(centre.x, centre.y, screenRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = '#4d7387';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(105, 165, 190, .22)';
      ctx.lineWidth = 0.8;
      this.drawCircle3D(radius, 'x', width, height);
      this.drawCircle3D(radius, 'y', width, height);
      this.drawCircle3D(radius, 'z', width, height);
    }

    if (this.layers.axes) {
      const axes = [[radius * 1.35, 0, 0, '#e87777', 'X'], [0, radius * 1.35, 0, '#71d5b3', 'Y'], [0, 0, radius * 1.35, '#70b9f2', 'Z']];
      for (const [x, y, z, color, label] of axes) {
        const end = this.project(Number(x), Number(y), Number(z), radius, width, height);
        ctx.beginPath(); ctx.moveTo(centre.x, centre.y); ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = String(color); ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = String(color); ctx.font = '11px monospace'; ctx.fillText(String(label), end.x + 4, end.y - 4);
      }
    }

    const samples = [];
    const positions = this.report.evidence.samplePositions;
    const distances = this.report.evidence.sampleSignedDistances;
    for (let i = 0; i < distances.length; i += 1) {
      const o = i * 3;
      samples.push({ ...this.project(positions[o], positions[o + 1], positions[o + 2], radius, width, height), d: distances[i], i });
    }
    samples.sort((a, b) => a.z - b.z);

    if (this.layers.normals) {
      const segments = this.report.evidence.normalSegments;
      ctx.strokeStyle = 'rgba(158, 233, 206, .34)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < segments.length; i += 6) {
        const a = this.project(segments[i], segments[i + 1], segments[i + 2], radius, width, height);
        const b = this.project(segments[i + 3], segments[i + 4], segments[i + 5], radius, width, height);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }

    if (this.layers.samples) {
      for (const point of samples) {
        const alpha = point.z < 0 ? 0.25 : 0.88;
        ctx.fillStyle = point.d < 0 ? `rgba(85,183,255,${alpha})` : `rgba(255,168,92,${alpha})`;
        ctx.beginPath(); ctx.arc(point.x, point.y, point.z < 0 ? 1.1 : 1.7, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.fillStyle = '#687b87';
    ctx.font = '10px monospace';
    ctx.fillText('CANVAS REFERENCE VIEW · NOT AUTHORITATIVE GEOMETRY', 14, height - 16);
  }
}
