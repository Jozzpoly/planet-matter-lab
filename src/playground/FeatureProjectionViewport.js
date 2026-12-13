// @ts-check

const rotate = (x, y, z, yaw, pitch) => {
  const cosineYaw = Math.cos(yaw);
  const sineYaw = Math.sin(yaw);
  const cosinePitch = Math.cos(pitch);
  const sinePitch = Math.sin(pitch);
  const rotatedX = cosineYaw * x + sineYaw * z;
  const rotatedZ = -sineYaw * x + cosineYaw * z;
  return {
    x: rotatedX,
    y: cosinePitch * y - sinePitch * rotatedZ,
    z: sinePitch * y + cosinePitch * rotatedZ,
  };
};

const PANEL_LABELS = Object.freeze({
  scalar: Object.freeze({ title: 'Scalar-only control', subtitle: 'closed topology · feature identity absent' }),
  candidate: Object.freeze({ title: 'Certificate-constrained candidate', subtitle: 'labelled exact planes · full-fine only' }),
});

export class FeatureProjectionViewport {
  constructor(host, { onViewChange = () => {} } = {}) {
    this.host = host;
    this.onViewChange = onViewChange;
    this.panels = {};
    for (const key of ['scalar', 'candidate']) {
      const section = document.createElement('section');
      section.className = `projection-panel ${key}`;
      section.dataset.panel = key;
      const heading = document.createElement('header');
      heading.innerHTML = `<strong>${PANEL_LABELS[key].title}</strong><span>${PANEL_LABELS[key].subtitle}</span>`;
      const canvas = document.createElement('canvas');
      canvas.className = 'projection-canvas';
      section.append(heading, canvas);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas 2D context unavailable.');
      this.panels[key] = { section, canvas, context };
    }
    host.replaceChildren(this.panels.scalar.section, this.panels.candidate.section);

    this.result = null;
    this.layers = {
      scalar: true,
      candidateHost: true,
      candidateFeatures: true,
      crease: true,
      issues: true,
      fill: true,
      wire: true,
    };
    this.viewMode = 'compare';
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
    this.applyViewMode();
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
      viewMode: this.viewMode,
    }));
  }

  bind() {
    const insideCanvas = (event, canvas) => {
      const rect = canvas.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
    };
    const anyCanvasContains = (event) => Object.values(this.panels).some(({ canvas }) => (
      !canvas.closest('[hidden]') && insideCanvas(event, canvas)
    ));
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
    const endPointerDrag = () => {
      this.pointerActive = false;
      this.drag = null;
    };
    const endMouseDrag = () => {
      if (this.pointerActive) return;
      this.drag = null;
    };

    window.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !anyCanvasContains(event)) return;
      this.pointerActive = true;
      startDrag(event);
    }, { capture: true });
    window.addEventListener('pointermove', (event) => {
      if (!this.pointerActive) {
        if (event.buttons !== 1 || !anyCanvasContains(event)) return;
        this.pointerActive = true;
        this.drag = { x: event.clientX - 1, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      }
      moveDrag(event);
    }, { capture: true });
    window.addEventListener('pointerup', endPointerDrag, { capture: true });
    window.addEventListener('pointercancel', endPointerDrag, { capture: true });

    window.addEventListener('mousedown', (event) => {
      if (this.pointerActive || event.button !== 0 || !anyCanvasContains(event)) return;
      startDrag(event);
    }, { capture: true });
    window.addEventListener('mousemove', (event) => {
      if (this.pointerActive) return;
      if (!this.drag && event.buttons === 1 && anyCanvasContains(event)) {
        this.drag = { x: event.clientX - 1, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      }
      moveDrag(event);
    }, { capture: true });
    window.addEventListener('mouseup', endMouseDrag, { capture: true });

    for (const { canvas } of Object.values(this.panels)) {
      canvas.addEventListener('wheel', (event) => {
        event.preventDefault();
        this.zoom = Math.max(0.35, Math.min(2.2, this.zoom * Math.exp(-event.deltaY * 0.001)));
        this.draw();
        this.publishViewChange('zoom');
      }, { passive: false });
    }
  }

  applyViewMode() {
    this.host.dataset.viewMode = this.viewMode;
    this.panels.scalar.section.hidden = this.viewMode === 'candidate';
    this.panels.candidate.section.hidden = this.viewMode === 'scalar';
  }

  setViewMode(viewMode, { publish = true } = {}) {
    if (!['scalar', 'candidate', 'compare'].includes(viewMode)) throw new Error(`Unknown projection view mode ${viewMode}.`);
    this.viewMode = viewMode;
    this.applyViewMode();
    this.draw();
    if (publish) this.publishViewChange('view-mode');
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
    const rotated = rotate(x, y, z, this.yaw, this.pitch);
    const halfExtent = this.result?.halfExtent ?? 6;
    const scale = Math.min(width, height) * 0.42 * this.zoom / halfExtent;
    return {
      x: width / 2 + rotated.x * scale,
      y: height / 2 - rotated.y * scale,
      z: rotated.z,
    };
  }

  addTriangles(list, positions, groups, width, height) {
    const triangleCount = positions.length / 9;
    const stride = Math.max(1, Math.ceil(triangleCount / 18000));
    for (let triangleIndex = 0; triangleIndex < triangleCount; triangleIndex += stride) {
      const offset = triangleIndex * 9;
      const a = this.project(positions[offset], positions[offset + 1], positions[offset + 2], width, height);
      const b = this.project(positions[offset + 3], positions[offset + 4], positions[offset + 5], width, height);
      const c = this.project(positions[offset + 6], positions[offset + 7], positions[offset + 8], width, height);
      list.push({
        a,
        b,
        c,
        z: (a.z + b.z + c.z) / 3,
        group: Array.isArray(groups) ? groups[triangleIndex] : groups,
      });
    }
  }

  drawTriangle(context, triangle, palette) {
    const colors = palette[triangle.group] ?? palette.unknown;
    context.beginPath();
    context.moveTo(triangle.a.x, triangle.a.y);
    context.lineTo(triangle.b.x, triangle.b.y);
    context.lineTo(triangle.c.x, triangle.c.y);
    context.closePath();
    if (this.layers.fill) {
      context.fillStyle = triangle.z < 0 ? colors.fillBack : colors.fillFront;
      context.fill();
    }
    if (this.layers.wire) {
      context.strokeStyle = triangle.z < 0 ? colors.wireBack : colors.wireFront;
      context.lineWidth = colors.lineWidth ?? 0.55;
      context.stroke();
    }
  }

  drawSegments(context, segments, width, height, color, lineWidth) {
    context.strokeStyle = color;
    context.lineWidth = lineWidth;
    for (let offset = 0; offset < segments.length; offset += 6) {
      const a = this.project(segments[offset], segments[offset + 1], segments[offset + 2], width, height);
      const b = this.project(segments[offset + 3], segments[offset + 4], segments[offset + 5], width, height);
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
    }
  }

  drawFrozenOverlay(context, width, height) {
    if (!this.frozen) return;
    context.fillStyle = 'rgba(8,11,16,.55)';
    context.fillRect(0, 0, width, height);
    context.fillStyle = 'rgba(255,190,92,.96)';
    context.font = '700 11px ui-monospace, monospace';
    context.textAlign = 'center';
    context.fillText('FROZEN LAST VALID RUN', width / 2, 44);
    context.textAlign = 'left';
  }

  drawPanel(key) {
    const { canvas, context } = this.panels[key];
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gradient = context.createRadialGradient(width * 0.5, height * 0.42, 16, width * 0.5, height * 0.5, Math.max(width, height) * 0.72);
    gradient.addColorStop(0, key === 'scalar' ? '#17212b' : '#10231d');
    gradient.addColorStop(1, '#05080d');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    if (!this.result) {
      context.fillStyle = '#8ea1ae';
      context.font = '11px ui-monospace, monospace';
      context.textAlign = 'center';
      context.fillText('NO COMMITTED PROJECTION RESULT', width / 2, height / 2);
      context.textAlign = 'left';
      return;
    }

    const triangles = [];
    if (key === 'scalar' && this.layers.scalar) {
      this.addTriangles(triangles, this.result.scalar.positions, 'scalar', width, height);
    }
    if (key === 'candidate') {
      const surfaceGroups = this.result.candidate.triangleSurfaceIds.map((surfaceId) => {
        if (surfaceId === this.result.certificate.hostSurfaceId) return 'host';
        const index = this.result.certificate.surfaces.findIndex((surface) => surface.id === surfaceId);
        return index === 0 ? 'featureA' : index === 1 ? 'featureB' : 'unknown';
      });
      const filteredPositions = [];
      const filteredGroups = [];
      for (let triangleIndex = 0; triangleIndex < surfaceGroups.length; triangleIndex += 1) {
        const group = surfaceGroups[triangleIndex];
        const visible = group === 'host' ? this.layers.candidateHost : this.layers.candidateFeatures;
        if (!visible) continue;
        filteredPositions.push(...this.result.candidate.positions.slice(triangleIndex * 9, triangleIndex * 9 + 9));
        filteredGroups.push(group);
      }
      this.addTriangles(triangles, new Float32Array(filteredPositions), filteredGroups, width, height);
    }
    triangles.sort((a, b) => a.z - b.z);

    const palette = {
      scalar: { fillBack: 'rgba(54,119,161,.17)', fillFront: 'rgba(75,164,218,.34)', wireBack: 'rgba(65,126,160,.18)', wireFront: 'rgba(106,198,246,.52)' },
      host: { fillBack: 'rgba(41,105,145,.16)', fillFront: 'rgba(62,151,205,.34)', wireBack: 'rgba(55,113,147,.18)', wireFront: 'rgba(104,194,239,.54)' },
      featureA: { fillBack: 'rgba(46,144,102,.24)', fillFront: 'rgba(79,225,151,.56)', wireBack: 'rgba(55,154,111,.26)', wireFront: 'rgba(128,255,191,.82)', lineWidth: 0.9 },
      featureB: { fillBack: 'rgba(176,111,39,.22)', fillFront: 'rgba(246,166,72,.55)', wireBack: 'rgba(177,119,57,.24)', wireFront: 'rgba(255,195,111,.84)', lineWidth: 0.9 },
      unknown: { fillBack: 'rgba(137,82,167,.2)', fillFront: 'rgba(196,126,235,.45)', wireBack: 'rgba(142,92,169,.2)', wireFront: 'rgba(222,160,255,.7)' },
    };
    for (const triangle of triangles) this.drawTriangle(context, triangle, palette);

    if (key === 'scalar' && this.layers.issues && this.result.scalar.issuePositions.length) {
      const issues = [];
      this.addTriangles(issues, this.result.scalar.issuePositions, 'issue', width, height);
      issues.sort((a, b) => a.z - b.z);
      const issuePalette = {
        issue: { fillBack: 'rgba(255,52,71,.22)', fillFront: 'rgba(255,61,79,.62)', wireBack: 'rgba(255,80,93,.28)', wireFront: 'rgba(255,140,148,.9)', lineWidth: 0.9 },
        unknown: { fillBack: '#000', fillFront: '#000', wireBack: '#000', wireFront: '#000' },
      };
      for (const triangle of issues) this.drawTriangle(context, triangle, issuePalette);
    }
    if (key === 'candidate' && this.layers.crease && this.result.creaseSegments.length) {
      this.drawSegments(context, this.result.creaseSegments, width, height, 'rgba(255,248,192,.98)', 2.6);
    }

    context.fillStyle = '#8ea1ae';
    context.font = '9px ui-monospace, monospace';
    const triangleCount = key === 'scalar' ? this.result.scalar.triangleCount : this.result.candidate.triangleCount;
    context.fillText(`${triangleCount.toLocaleString()} TRIANGLES · DRAG / WHEEL`, 12, 18);
    context.fillText(`${this.runLabel}`, 12, height - 13);
    this.drawFrozenOverlay(context, width, height);
  }

  draw() {
    this.applyViewMode();
    for (const key of ['scalar', 'candidate']) {
      if (!this.panels[key].section.hidden) this.drawPanel(key);
    }
  }
}
