import test from 'node:test';
import { createTopologySectionAtCoordinate } from '../src/core/surface/topologySection.js';
import assert from 'node:assert/strict';
import {
  runTop001,
  cloneTop001Manifest,
} from '../src/core/experiments/top001.js';
import {
  runTop002,
  cloneTop002Manifest,
} from '../src/core/experiments/top002.js';
import {
  runTop003,
  cloneTop003Manifest,
} from '../src/core/experiments/top003.js';
import {
  runTop004,
  cloneTop004Manifest,
} from '../src/core/experiments/top004.js';

test('shell topology preserves two closed components and Euler characteristic four', () => {
  const report = runTop001();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.connectedComponentCount, 2);
  assert.equal(report.metrics.eulerCharacteristic, 4);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
  assert.equal(report.evidence.section.axis, 'z');
  assert.equal(report.evidence.section.truthContours.length, 2);
  assert.ok(report.evidence.section.candidateSegmentCount > 0);
  assert.equal(report.metrics.sectionClosedLoopCount, 2);
  assert.equal(report.metrics.sectionOpenComponentCount, 0);
  assert.equal(report.metrics.sectionBranchPointCount, 0);
});

test('thin shell below the tested feature scale loses its topology', () => {
  const manifest = cloneTop001Manifest();
  manifest.parameters.thicknessCells = 0.55;
  assert.notEqual(runTop001(manifest).assessment, 'pass');
});

test('shell rejects invalid phase offsets and non-finite radii', () => {
  const invalidOffset = cloneTop001Manifest();
  invalidOffset.parameters.offsetFractions[0] = 0.5;
  assert.throws(() => runTop001(invalidOffset), /Grid offsets/);

  const invalidRadius = cloneTop001Manifest();
  invalidRadius.parameters.radius = Infinity;
  assert.throws(() => runTop001(invalidRadius), /Radius must be finite/);
});

test('through-tunnel topology retains one connected genus-one surface', () => {
  const report = runTop002();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.connectedComponentCount, 1);
  assert.equal(report.metrics.eulerCharacteristic, 0);
  assert.equal(report.metrics.genus, 1);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
  assert.equal(report.evidence.section.axis, 'x');
  assert.equal(report.evidence.section.truthContours.length, 2);
  assert.ok(report.evidence.section.candidateSegmentCount > 0);
  assert.equal(report.metrics.sectionClosedLoopCount, 2);
  assert.equal(report.metrics.sectionOpenComponentCount, 0);
  assert.equal(report.metrics.sectionBranchPointCount, 0);
});

test('tunnel rejects a bore that consumes the host radius', () => {
  const manifest = cloneTop002Manifest();
  manifest.parameters.tunnelRadiusCells = 20;
  assert.throws(() => runTop002(manifest), /Tunnel radius/);
});

test('disconnected enclosed cavities produce three boundary components', () => {
  const report = runTop003();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.connectedComponentCount, 3);
  assert.equal(report.metrics.eulerCharacteristic, 6);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
  assert.equal(report.evidence.section.axis, 'y');
  assert.equal(report.evidence.section.truthContours.length, 3);
  assert.ok(report.evidence.section.candidateSegmentCount > 0);
  assert.equal(report.metrics.sectionClosedLoopCount, 3);
  assert.equal(report.metrics.sectionOpenComponentCount, 0);
  assert.equal(report.metrics.sectionBranchPointCount, 0);
});

test('cavities must remain separate and enclosed inside the host', () => {
  const manifest = cloneTop003Manifest();
  manifest.parameters.cavityOffsetFraction = 0.1;
  assert.throws(() => runTop003(manifest), /remain separate and fully enclosed/);
});

test('partitioned extraction matches the whole-grid canonical mesh', () => {
  const report = runTop004();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.hashMismatchCount, 0);
  assert.equal(report.metrics.sectionSegmentMismatchCount, 0);
  assert.ok(report.metrics.sectionSegmentCount > 0);
  assert.equal(report.evidence.section.axis, 'x');
  assert.equal(report.evidence.section.truthContours.length, 2);
  assert.ok(report.evidence.section.candidateSegmentCount > 0);
  assert.equal(report.evidence.section.partitionComparison.mismatchCount, 0);
  const movedSection = createTopologySectionAtCoordinate(report.evidence.section, report.evidence.trianglePositions, report.evidence.section.coordinate + 0.5);
  assert.equal(movedSection.partitionComparison, undefined);
  assert.equal(movedSection.partitionComparisonCoordinate, report.evidence.section.coordinate);
  const restoredSection = createTopologySectionAtCoordinate(report.evidence.section, report.evidence.trianglePositions, report.evidence.section.coordinate);
  assert.equal(restoredSection.partitionComparison.mismatchCount, 0);
  assert.equal(report.metrics.sectionClosedLoopCount, 2);
  assert.equal(report.metrics.sectionOpenComponentCount, 0);
  assert.equal(report.metrics.sectionBranchPointCount, 0);
  assert.equal(report.metrics.triangleCountDelta, 0);
  assert.equal(report.metrics.boundaryEdgeCount, 0);
  assert.equal(report.metrics.nonManifoldEdgeCount, 0);
});

test('axial section topology follows the shell, tunnel, and cavity features', () => {
  const inspect = (report, axis, coordinates) => coordinates.map(([coordinate, expectedLoops]) => {
    const section = createTopologySectionAtCoordinate(report.evidence.section, report.evidence.trianglePositions, coordinate);
    const topology = section.candidateTopology;
    assert.equal(section.axis, axis);
    assert.equal(section.coordinate, coordinate);
    assert.equal(section.reportCoordinate, report.evidence.section.coordinate);
    assert.equal(topology.closedLoopCount, expectedLoops, `Unexpected loops at ${axis}=${coordinate}.`);
    assert.equal(topology.openComponentCount, 0);
    assert.equal(topology.endpointCount, 0);
    assert.equal(topology.branchPointCount, 0);
  });

  const shell = runTop001();
  inspect(shell, 'z', [[0, 2], [2.5, 2], [-5, 2], [8, 2], [9.5, 1]]);

  const tunnel = runTop002();
  inspect(tunnel, 'x', [[0, 2], [4, 2], [-4, 2], [8, 2], [9, 2]]);

  const cavities = runTop003();
  inspect(cavities, 'y', [[0, 3], [0.5, 3], [1, 3], [1.6, 1], [5, 1]]);
});

test('near-pole tunnel section exposes spurious closed loops in the candidate mesh', () => {
  const report = runTop002();
  assert.equal(report.status, 'pass');
  const section = createTopologySectionAtCoordinate(
    report.evidence.section,
    report.evidence.trianglePositions,
    9.65,
  );
  assert.equal(section.truthContours.length, 2);
  assert.equal(section.candidateTopology.closedLoopCount, 6);
  assert.equal(section.candidateTopology.openComponentCount, 0);
  assert.equal(section.candidateTopology.branchPointCount, 0);
  const smallClosedLoops = section.candidateTopology.components.filter(
    (component) => component.closed && component.perimeter < 2,
  );
  assert.equal(smallClosedLoops.length, 4);
  const vanished = createTopologySectionAtCoordinate(
    report.evidence.section,
    report.evidence.trianglePositions,
    9.9,
  );
  assert.equal(vanished.truthContours.length, 2);
  assert.equal(vanished.candidateTopology.closedLoopCount, 0);
});

test('partitioning rejects a shifted boundary that is not inside the first region', () => {
  const manifest = cloneTop004Manifest();
  manifest.parameters.shiftedBoundary = manifest.parameters.chunkSize;
  assert.throws(() => runTop004(manifest), /Shifted boundary/);
});
