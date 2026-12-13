// @ts-check
import { createTopologySectionAtCoordinate } from '../core/surface/topologySection.js';

const rotate = (x, y, z, yaw, pitch) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  return { x: x1, y: cp * y - sp * z1, z: sp * y + cp * z1 };
};

const colorForOwner = (owner) => {
  const map = { 'static-planet': '#6d9fba', 'dynamic-fragment': '#f0a45d', 'granular-active': '#d6c36d', static: '#6d9fba', fragment: '#f0a45d' };
  return map[owner] ?? '#8a9daa';
};

export class EvidenceViewport {
  /** @param {HTMLElement} host */
  constructor(host) {
    this.host = host;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'viewport-canvas';
    this.canvas.setAttribute('aria-label', 'Planet Matter Lab evidence viewport');
    host.replaceChildren(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) throw new Error('Canvas 2D context unavailable.');
    this.record = null;
    this.layers = {};
    this.reportSection = null;
    this.sectionView = null;
    this.sectionCoordinate = null;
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
      if (!this.record || ['ownership-ledger', 'ownership-recovery', 'cartesian-slice'].includes(this.record.evidenceKind)) return;
      this.drag = { x: event.clientX, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      if (!this.drag) return;
      this.yaw = this.drag.yaw + (event.clientX - this.drag.x) * 0.008;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.drag.pitch + (event.clientY - this.drag.y) * 0.008));
      this.draw();
    });
    const endDrag = () => {
      const changed = Boolean(this.drag);
      this.drag = null;
      if (changed) this.canvas.dispatchEvent(new CustomEvent('pml:viewchange'));
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
    this.canvas.addEventListener('wheel', (event) => {
      if (!this.record || ['ownership-ledger', 'ownership-recovery', 'cartesian-slice'].includes(this.record.evidenceKind)) return;
      event.preventDefault();
      this.zoom = Math.max(0.42, Math.min(1.45, this.zoom * Math.exp(-event.deltaY * 0.001)));
      this.draw();
      this.canvas.dispatchEvent(new CustomEvent('pml:viewchange'));
    }, { passive: false });
  }

  getCameraState() {
    return { yaw: this.yaw, pitch: this.pitch, zoom: this.zoom };
  }

  setCameraState(state) {
    const values = [state?.yaw, state?.pitch, state?.zoom];
    if (values.some((value) => !Number.isFinite(value))) {
      throw new Error('Workbench camera pose requires finite yaw, pitch and zoom.');
    }
    if (Math.abs(state.yaw) > 1e6 || state.pitch < -1.35 || state.pitch > 1.35
      || state.zoom < 0.42 || state.zoom > 1.45) {
      throw new Error('Workbench camera pose is outside the supported range.');
    }
    this.yaw = state.yaw;
    this.pitch = state.pitch;
    this.zoom = state.zoom;
    this.draw();
  }

  set(record, layers) {
    this.record = record;
    this.layers = { ...layers };
    this.reportSection = record?.evidence?.section ?? null;
    this.sectionView = this.reportSection;
    this.sectionCoordinate = this.reportSection?.coordinate ?? null;
    this.draw();
  }

  setSectionCoordinate(coordinate) {
    if (!this.record?.evidence?.trianglePositions || !this.reportSection?.truthPrimitives) {
      throw new Error('The active report does not expose a movable analytic section.');
    }
    if (!Number.isFinite(coordinate)) throw new Error('Section coordinate must be finite.');
    const bounded = Math.max(-this.reportSection.extent, Math.min(this.reportSection.extent, coordinate));
    this.sectionView = createTopologySectionAtCoordinate(
      this.reportSection,
      this.record.evidence.trianglePositions,
      bounded,
    );
    this.sectionCoordinate = bounded;
    this.draw();
    return bounded;
  }

  project(x, y, z, radius, width, height, xOffset = 0) {
    const point = rotate(x, y, z, this.yaw, this.pitch);
    const scale = Math.min(width, height) * 0.41 * this.zoom / radius;
    return { x: xOffset + width / 2 + point.x * scale, y: height / 2 - point.y * scale, z: point.z, scale };
  }

  drawCircle3D(radius, axis, width, height, xOffset = 0) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i <= 96; i += 1) {
      const a = i / 96 * Math.PI * 2;
      const c = Math.cos(a) * radius, s = Math.sin(a) * radius;
      const point = axis === 'x' ? [0, c, s] : axis === 'y' ? [c, 0, s] : [c, s, 0];
      const p = this.project(point[0], point[1], point[2], radius, width, height, xOffset);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  drawSphereBase(radius, width, height, options = {}, xOffset = 0) {
    const ctx = this.ctx;
    const centre = this.project(0, 0, 0, radius, width, height, xOffset);
    const screenRadius = radius * centre.scale;
    if (options.surface !== false) {
      const gradient = ctx.createRadialGradient(centre.x - screenRadius * 0.35, centre.y - screenRadius * 0.42, screenRadius * 0.05, centre.x, centre.y, screenRadius);
      gradient.addColorStop(0, '#183849'); gradient.addColorStop(0.72, '#10212d'); gradient.addColorStop(1, '#091018');
      ctx.beginPath(); ctx.arc(centre.x, centre.y, screenRadius, 0, Math.PI * 2); ctx.fillStyle = gradient; ctx.fill();
      ctx.strokeStyle = '#4d7387'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(105,165,190,.2)'; ctx.lineWidth = 0.8;
      this.drawCircle3D(radius, 'x', width, height, xOffset); this.drawCircle3D(radius, 'y', width, height, xOffset); this.drawCircle3D(radius, 'z', width, height, xOffset);
    }
    if (options.axes) {
      for (const [x, y, z, color, label] of [[radius * 1.35, 0, 0, '#e87777', 'X'], [0, radius * 1.35, 0, '#71d5b3', 'Y'], [0, 0, radius * 1.35, '#70b9f2', 'Z']]) {
        const end = this.project(Number(x), Number(y), Number(z), radius, width, height, xOffset);
        ctx.beginPath(); ctx.moveTo(centre.x, centre.y); ctx.lineTo(end.x, end.y); ctx.strokeStyle = String(color); ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = String(color); ctx.font = '11px monospace'; ctx.fillText(String(label), end.x + 4, end.y - 4);
      }
    }
    return { centre, screenRadius };
  }

  drawSphereSamples(width, height) {
    const evidence = this.record.evidence;
    const radius = evidence.metadata.sphereRadius;
    this.drawSphereBase(radius, width, height, { surface: this.layers.truthSurface, axes: this.layers.axes });
    const samples = [];
    for (let i = 0; i < evidence.sampleSignedDistances.length; i += 1) {
      const o = i * 3;
      samples.push({ ...this.project(evidence.samplePositions[o], evidence.samplePositions[o + 1], evidence.samplePositions[o + 2], radius, width, height), d: evidence.sampleSignedDistances[i] });
    }
    samples.sort((a, b) => a.z - b.z);
    if (this.layers.normals) this.drawSegments(evidence.normalSegments, radius, width, height, 'rgba(158,233,206,.34)', 0.7);
    if (this.layers.samples) {
      for (const point of samples) {
        const alpha = point.z < 0 ? 0.25 : 0.88;
        this.ctx.fillStyle = point.d < 0 ? `rgba(85,183,255,${alpha})` : `rgba(255,168,92,${alpha})`;
        this.ctx.beginPath(); this.ctx.arc(point.x, point.y, point.z < 0 ? 1.1 : 1.7, 0, Math.PI * 2); this.ctx.fill();
      }
    }
  }

  drawSegments(segments, radius, width, height, color, lineWidth = 1) {
    const ctx = this.ctx; ctx.strokeStyle = color; ctx.lineWidth = lineWidth;
    for (let i = 0; i < segments.length; i += 6) {
      const a = this.project(segments[i], segments[i + 1], segments[i + 2], radius, width, height);
      const b = this.project(segments[i + 3], segments[i + 4], segments[i + 5], radius, width, height);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }

  drawGreatCircle(width, height) {
    const { radius } = this.record.evidence.metadata;
    this.drawSphereBase(radius, width, height, { surface: this.layers.truthSurface, axes: this.layers.axes });
    if (this.layers.path) this.drawSegments(this.record.evidence.lineSegments, radius, width, height, '#f2be6b', 2);
  }

  drawFrameCloud(width, height) {
    const { radius, localSpan } = this.record.evidence.metadata;
    this.drawSphereBase(radius, width, height, { surface: this.layers.truthSurface, axes: this.layers.axes });
    if (!this.layers.frames) return;
    const source = this.record.evidence.normalSegments;
    const amplified = new Float32Array(source.length);
    const gain = Math.max(1, radius / localSpan * 0.055);
    for (let i = 0; i < source.length; i += 6) {
      const ox = source[i], oy = source[i + 1], oz = source[i + 2];
      amplified.set([ox, oy, oz, ox + (source[i + 3] - ox) * gain, oy + (source[i + 4] - oy) * gain, oz + (source[i + 5] - oz) * gain], i);
    }
    this.drawSegments(amplified, radius, width, height, 'rgba(113,213,179,.46)', 0.65);
    this.ctx.fillStyle = '#778a95'; this.ctx.font = '10px monospace'; this.ctx.fillText(`FRAME DISPLAY GAIN ×${gain.toFixed(1)} · GEOMETRY DATA UNCHANGED`, 14, 24);
  }

  drawOwnership(width, height) {
    const ctx = this.ctx;
    const scenarios = this.record.evidence.scenarios;
    if (scenarios) {
      const columnWidth = (width - 48) / scenarios.length;
      scenarios.forEach((scenario, index) => {
        const x = 18 + index * columnWidth;
        ctx.fillStyle = '#9db0bc'; ctx.font = '600 12px system-ui'; ctx.fillText(scenario.id, x, 34);
        ctx.fillStyle = '#647681'; ctx.font = '10px monospace'; ctx.fillText(`recovered ${scenario.recovery.committed}`, x, 51);
        this.drawBatchBars(scenario.batches, x, 70, columnWidth - 16, height - 112);
        const statuses = scenario.journal.map((tx) => `${tx.id}:${tx.status}`).join(' · ');
        ctx.fillStyle = '#7d909b'; ctx.font = '9px monospace'; this.wrapText(statuses, x, height - 30, columnWidth - 20, 12);
      });
      return;
    }
    this.drawBatchBars(this.record.evidence.batches ?? [], 36, 58, width - 72, height - 116);
    ctx.fillStyle = '#8ea0ab'; ctx.font = '11px monospace'; ctx.fillText('ONE AUTHORITATIVE BAR PER BATCH · WIDTH = MASS SHARE', 36, 32);
  }

  drawBatchBars(batches, x, y, width, height) {
    const ctx = this.ctx;
    const total = batches.reduce((sum, batch) => sum + batch.mass, 0) || 1;
    const rowHeight = Math.min(54, Math.max(28, height / Math.max(1, batches.length)));
    batches.forEach((batch, index) => {
      const top = y + index * rowHeight;
      ctx.fillStyle = '#121c24'; ctx.fillRect(x, top, width, rowHeight - 8);
      ctx.fillStyle = colorForOwner(batch.owner); ctx.fillRect(x, top, width * batch.mass / total, rowHeight - 8);
      ctx.fillStyle = '#e5edf2'; ctx.font = '600 10px monospace'; ctx.fillText(`${batch.owner} · ${batch.mass.toFixed(3)}`, x + 8, top + 16);
      ctx.fillStyle = '#71838e'; ctx.font = '9px monospace'; ctx.fillText(batch.id, x + 8, top + 31);
    });
  }

  drawCartesianSlice(width, height) {
    const ctx = this.ctx;
    const evidence = this.record.evidence;
    const meta = evidence.metadata;
    const n = meta.resolution;
    const size = Math.max(20, Math.min(width - 82, height - 82));
    const left = (width - size) / 2;
    const top = (height - size) / 2;
    const cell = size / n;
    ctx.fillStyle = '#0a1118'; ctx.fillRect(left, top, size, size);

    if (this.layers.cells || this.layers.boundaryCells) {
      for (let v = 0; v < n; v += 1) {
        for (let u = 0; u < n; u += 1) {
          const value = evidence.sliceValues[u + n * v];
          if (value === 1 && this.layers.cells) ctx.fillStyle = '#173245';
          else if (value === 2 && this.layers.boundaryCells) ctx.fillStyle = '#e2a45f';
          else continue;
          ctx.fillRect(left + u * cell, top + (n - 1 - v) * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }

    if (this.layers.grid && cell >= 4) {
      ctx.strokeStyle = 'rgba(101,125,139,.18)'; ctx.lineWidth = 0.5; ctx.beginPath();
      for (let i = 0; i <= n; i += 1) {
        const p = left + i * cell; ctx.moveTo(p, top); ctx.lineTo(p, top + size);
        const q = top + i * cell; ctx.moveTo(left, q); ctx.lineTo(left + size, q);
      }
      ctx.stroke();
    }
    if (this.layers.chunks) {
      ctx.strokeStyle = 'rgba(111,191,239,.65)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i <= n; i += meta.chunkSize) {
        const p = left + i * cell; ctx.moveTo(p, top); ctx.lineTo(p, top + size);
        const q = top + i * cell; ctx.moveTo(left, q); ctx.lineTo(left + size, q);
      }
      ctx.stroke();
    }
    if (this.layers.analyticBoundary && evidence.contourPoints) {
      ctx.strokeStyle = '#71d5b3'; ctx.lineWidth = 1.8; ctx.beginPath();
      let started = false;
      for (let i = 0; i < evidence.contourPoints.length; i += 2) {
        const contourIndex = i / 2;
        if (evidence.contourValid && !evidence.contourValid[contourIndex]) { started = false; continue; }
        const u = evidence.contourPoints[i], v = evidence.contourPoints[i + 1];
        const x = left + (u / (meta.halfExtent * 2) + 0.5) * size;
        const y = top + (0.5 - v / (meta.halfExtent * 2)) * size;
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.strokeStyle = '#3f5260'; ctx.lineWidth = 1; ctx.strokeRect(left, top, size, size);
    ctx.fillStyle = '#80939f'; ctx.font = '10px monospace';
    ctx.fillText(`${n}×${n} SLICE · CELL ${meta.cellSize.toPrecision(4)} WU · ${meta.sliceAxis.toUpperCase()}=${meta.sliceCoordinate.toPrecision(4)}`, left, top - 12);
  }

  drawTruthBox(metadata, width, height, xOffset = 0) {
    const half = metadata.sideLength / 2;
    const yaw = metadata.evidenceAngleDegrees * Math.PI / 180;
    const pitch = yaw * 0.37;
    const rotateLocal = (point) => {
      const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
      const y1 = cp * point.y - sp * point.z, z1 = sp * point.y + cp * point.z;
      return { x: cy * point.x + sy * z1, y: y1, z: -sy * point.x + cy * z1 };
    };
    const corners = [];
    for (const z of [-half, half]) for (const y of [-half, half]) for (const x of [-half, half]) corners.push(rotateLocal({ x, y, z }));
    const edges = [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
    this.ctx.strokeStyle = '#71d5b3'; this.ctx.lineWidth = 1.5;
    for (const [aIndex, bIndex] of edges) {
      const a = this.project(corners[aIndex].x, corners[aIndex].y, corners[aIndex].z, metadata.halfExtent, width, height, xOffset);
      const b = this.project(corners[bIndex].x, corners[bIndex].y, corners[bIndex].z, metadata.halfExtent, width, height, xOffset);
      this.ctx.beginPath(); this.ctx.moveTo(a.x, a.y); this.ctx.lineTo(b.x, b.y); this.ctx.stroke();
    }
  }

  drawSectionPanel(section, left, width, height) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath(); ctx.rect(left, 0, width, height); ctx.clip();
    ctx.fillStyle = '#0b131b'; ctx.fillRect(left, 0, width, height);

    const plotSize = Math.max(24, Math.min(width - 54, height - 94));
    const centreX = left + width / 2;
    const centreY = height / 2 + 5;
    const scale = plotSize / (section.extent * 2);
    const mapPoint = (u, v) => ({ x: centreX + u * scale, y: centreY - v * scale });

    ctx.fillStyle = '#8fa1ad'; ctx.font = '600 10px monospace';
    ctx.fillText(`SECTION ${section.axis.toUpperCase()} = ${section.coordinate.toPrecision(5)}`, left + 14, 21);
    ctx.fillStyle = '#657985'; ctx.font = '8px monospace';
    ctx.fillText('VIEW ONLY · THE SAVED RUN IS UNCHANGED', left + 14, 50);
    ctx.fillStyle = '#657985'; ctx.font = '9px monospace';
    ctx.fillText(`${section.uAxis.toUpperCase()} / ${section.vAxis.toUpperCase()} PLANE · WORLD UNITS`, left + 14, 36);

    ctx.strokeStyle = 'rgba(107,132,147,.17)'; ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let index = -2; index <= 2; index += 1) {
      const offset = index * section.extent * 0.25;
      const vertical = mapPoint(offset, 0);
      const horizontal = mapPoint(0, offset);
      ctx.moveTo(vertical.x, centreY - plotSize / 2); ctx.lineTo(vertical.x, centreY + plotSize / 2);
      ctx.moveTo(centreX - plotSize / 2, horizontal.y); ctx.lineTo(centreX + plotSize / 2, horizontal.y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(126,149,162,.45)'; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(centreX - plotSize / 2, centreY); ctx.lineTo(centreX + plotSize / 2, centreY);
    ctx.moveTo(centreX, centreY - plotSize / 2); ctx.lineTo(centreX, centreY + plotSize / 2);
    ctx.stroke();

    if (this.layers.sectionTruth) {
      ctx.beginPath();
      for (const contour of section.truthContours) {
        const points = contour.points;
        if (!points || points.length < 6) continue;
        const first = mapPoint(points[0], points[1]);
        ctx.moveTo(first.x, first.y);
        for (let index = 2; index < points.length; index += 2) {
          const point = mapPoint(points[index], points[index + 1]);
          ctx.lineTo(point.x, point.y);
        }
        if (contour.closed) ctx.closePath();
      }
      ctx.fillStyle = 'rgba(113,213,179,.12)';
      ctx.fill('evenodd');
      ctx.strokeStyle = '#71d5b3'; ctx.lineWidth = 1.35;
      ctx.stroke();
    }

    if (this.layers.sectionField && section.fieldSegments?.length) {
      const segments = section.fieldSegments;
      ctx.beginPath();
      for (let index = 0; index < segments.length; index += 4) {
        const a = mapPoint(segments[index], segments[index + 1]);
        const b = mapPoint(segments[index + 2], segments[index + 3]);
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = '#70b9f2'; ctx.lineWidth = 1.2; ctx.stroke();
    }

    if (this.layers.sectionCandidate && section.candidateSegments?.length) {
      const segments = section.candidateSegments;
      ctx.beginPath();
      for (let index = 0; index < segments.length; index += 4) {
        const a = mapPoint(segments[index], segments[index + 1]);
        const b = mapPoint(segments[index + 2], segments[index + 3]);
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = '#e2a45f'; ctx.lineWidth = 1.1; ctx.stroke();
    }

    ctx.strokeStyle = '#334957'; ctx.lineWidth = 1;
    ctx.strokeRect(centreX - plotSize / 2, centreY - plotSize / 2, plotSize, plotSize);
    const meshTopology = section.candidateTopology ?? {};
    const fieldTopology = section.fieldTopology;
    const truthContourCount = section.truthContours?.length ?? 0;
    const candidateLoopCount = meshTopology.closedLoopCount ?? 0;
    const fieldLoopCount = fieldTopology?.closedLoopCount;
    const meshClean = truthContourCount === candidateLoopCount
      && (meshTopology.openComponentCount ?? 0) === 0
      && (meshTopology.branchPointCount ?? 0) === 0;
    const fieldClean = fieldTopology
      && truthContourCount === fieldLoopCount
      && (fieldTopology.openComponentCount ?? 0) === 0
      && (fieldTopology.branchPointCount ?? 0) === 0;
    ctx.fillStyle = meshClean && (!fieldTopology || fieldClean) ? '#71d5b3' : '#f2be6b'; ctx.font = '8px monospace';
    ctx.fillText(fieldTopology
      ? `TRUTH ${truthContourCount} · FIELD ${fieldLoopCount} · MESH ${candidateLoopCount}`
      : `TRUTH ${truthContourCount} · MESH ${candidateLoopCount} · OPEN ${meshTopology.openComponentCount ?? 0} · BRANCH ${meshTopology.branchPointCount ?? 0}`,
    left + 14, height - 63);
    if (fieldTopology) {
      ctx.fillStyle = '#8ea2ae'; ctx.font = '8px monospace';
      ctx.fillText(`FIELD OPEN ${fieldTopology.openComponentCount} · BRANCH ${fieldTopology.branchPointCount} · MESH OPEN ${meshTopology.openComponentCount ?? 0} · BRANCH ${meshTopology.branchPointCount ?? 0}`, left + 14, height - 31);
    }
    ctx.fillStyle = '#8ea2ae'; ctx.font = '9px monospace';
    ctx.fillText(section.fieldSegments
      ? `FIELD / MESH ∩ PLANE · ${section.fieldSegmentCount} / ${section.candidateSegmentCount} SEGMENTS`
      : `MESH ∩ PLANE · ${section.candidateSegmentCount} SEGMENTS · DIAGNOSTIC ONLY`, left + 14, height - 47);
    if (section.coplanarTriangleCount > 0) {
      ctx.fillStyle = '#f2be6b'; ctx.font = '8px monospace';
      ctx.fillText(`COPLANAR FACETS SKIPPED: ${section.coplanarTriangleCount}`, left + 14, 53);
    }
    if (Math.abs(section.coordinate - section.reportCoordinate) > section.tolerance) {
      ctx.fillStyle = '#f2be6b'; ctx.font = '8px monospace';
      ctx.fillText(`RUN METRICS REFER TO ${section.axis.toUpperCase()} = ${section.reportCoordinate.toPrecision(5)}`, left + 14, height - 78);
    }
    if (section.partitionComparison && this.layers.sectionPartitions !== false) {
      const p = section.partitionComparison;
      ctx.fillStyle = '#657985'; ctx.font = '8px monospace';
      ctx.fillText(`${p.wholeSegmentCount} / ${p.alignedSegmentCount} / ${p.shiftedSegmentCount} SEGMENTS`, left + 14, height - 31);
      ctx.fillStyle = p.mismatchCount === 0 ? '#71d5b3' : '#f2be6b';
      ctx.fillText(`WHOLE / ALIGNED / SHIFTED · Δ ${p.mismatchCount}`, left + 14, height - 16);
    } else if (section.partitionComparisonCoordinate !== undefined && this.layers.sectionPartitions !== false) {
      ctx.fillStyle = '#657985'; ctx.font = '8px monospace';
      ctx.fillText(`PARTITION CHECK FIXED AT ${section.axis.toUpperCase()} = ${section.partitionComparisonCoordinate.toPrecision(5)}`, left + 14, height - 16);
    } else {
      ctx.fillStyle = '#657985'; ctx.font = '8px monospace';
      ctx.fillText(section.fieldSegments
        ? 'GREEN: ANALYTIC TRUTH · BLUE: STORED TRILINEAR FIELD · AMBER: MESH'
        : 'GREEN: ANALYTIC TRUTH · AMBER: MESH · NOT MATTER AUTHORITY',
      left + 14, height - 16);
    }
    ctx.restore();
  }

  drawTriangleMesh(width, height) {
    const evidence = this.record.evidence;
    const metadata = evidence.metadata;
    const extent = metadata.halfExtent;
    const section = this.sectionView;
    const meshWidth = section ? Math.floor(width * 0.53) : width;
    const ctx = this.ctx;

    ctx.save();
    if (section) {
      ctx.beginPath(); ctx.rect(0, 0, meshWidth, height); ctx.clip();
    }
    if (this.layers.truthSurface) {
      if (metadata.truthType === 'sphere') this.drawSphereBase(metadata.radius, meshWidth, height, { surface: true, axes: this.layers.axes });
      else if (metadata.truthType === 'oriented-box') this.drawTruthBox(metadata, meshWidth, height);
    } else if (this.layers.axes) this.drawSphereBase(extent, meshWidth, height, { surface: false, axes: true });

    const positions = evidence.trianglePositions;
    const triangleCount = positions.length / 9;
    const stride = Math.max(1, Math.ceil(triangleCount / 7000));
    const triangles = [];
    for (let triangle = 0; triangle < triangleCount; triangle += stride) {
      const offset = triangle * 9;
      const a = this.project(positions[offset], positions[offset + 1], positions[offset + 2], extent, meshWidth, height);
      const b = this.project(positions[offset + 3], positions[offset + 4], positions[offset + 5], extent, meshWidth, height);
      const c = this.project(positions[offset + 6], positions[offset + 7], positions[offset + 8], extent, meshWidth, height);
      triangles.push({ a, b, c, z: (a.z + b.z + c.z) / 3 });
    }
    triangles.sort((a, b) => a.z - b.z);
    for (const triangle of triangles) {
      ctx.beginPath(); ctx.moveTo(triangle.a.x, triangle.a.y); ctx.lineTo(triangle.b.x, triangle.b.y); ctx.lineTo(triangle.c.x, triangle.c.y); ctx.closePath();
      if (this.layers.meshFill) { ctx.fillStyle = triangle.z < 0 ? 'rgba(50,104,133,.16)' : 'rgba(226,164,95,.18)'; ctx.fill(); }
      if (this.layers.meshWireframe) { ctx.strokeStyle = triangle.z < 0 ? 'rgba(78,127,151,.20)' : 'rgba(226,164,95,.48)'; ctx.lineWidth = 0.55; ctx.stroke(); }
    }
    ctx.fillStyle = '#80939f'; ctx.font = '10px monospace';
    ctx.fillText(`${triangleCount.toLocaleString()} TRIANGLES · DISPLAY STRIDE ${stride} · NON-AUTHORITATIVE`, 14, 25);
    ctx.restore();

    if (section) {
      ctx.strokeStyle = '#263843'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(meshWidth, 0); ctx.lineTo(meshWidth, height); ctx.stroke();
      this.drawSectionPanel(section, meshWidth, width - meshWidth, height);
    }
  }

  wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' '); let line = '', lineY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (this.ctx.measureText(test).width > maxWidth && line) { this.ctx.fillText(line, x, lineY); line = word; lineY += lineHeight; }
      else line = test;
    }
    if (line) this.ctx.fillText(line, x, lineY);
  }

  draw() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width)); const height = Math.max(1, Math.round(rect.height));
    if (this.canvas.width !== Math.round(width * dpr) || this.canvas.height !== Math.round(height * dpr)) { this.canvas.width = Math.round(width * dpr); this.canvas.height = Math.round(height * dpr); }
    const ctx = this.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#080d12'; ctx.fillRect(0, 0, width, height);
    if (!this.record) return;
    if (this.record.evidenceKind === 'sphere-samples') this.drawSphereSamples(width, height);
    else if (this.record.evidenceKind === 'great-circle') this.drawGreatCircle(width, height);
    else if (this.record.evidenceKind === 'frame-cloud') this.drawFrameCloud(width, height);
    else if (this.record.evidenceKind === 'ownership-ledger' || this.record.evidenceKind === 'ownership-recovery') this.drawOwnership(width, height);
    else if (this.record.evidenceKind === 'cartesian-slice') this.drawCartesianSlice(width, height);
    else if (this.record.evidenceKind === 'triangle-mesh') this.drawTriangleMesh(width, height);
    else { ctx.fillStyle = '#8fa1ad'; ctx.font = '13px monospace'; ctx.fillText(`NO VIEWPORT FOR ${this.record.evidenceKind}`, 24, 36); }
    if (!(this.record.evidenceKind === 'triangle-mesh' && this.record.evidence?.section)) {
      ctx.fillStyle = '#687b87'; ctx.font = '10px monospace'; ctx.fillText('REFERENCE EVIDENCE VIEW · NEVER AUTHORITATIVE WORLD STATE', 14, height - 16);
    }
  }
}
