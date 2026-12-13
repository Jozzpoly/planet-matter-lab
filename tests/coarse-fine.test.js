import test from 'node:test';
import assert from 'node:assert/strict';
import { runCoarseFineSweep } from '../src/core/experiments/coarseFineBaseline.js';

const report = runCoarseFineSweep();

test('all shared lattice samples agree exactly', () => assert.equal(report.summary.sharedSamplesExact, true));
test('full fine controls remain closed', () => assert.equal(report.summary.fullFineClosed, true));
test('every naive mixed surface is open and split', () => {
  assert.equal(report.summary.mixedClosed, false);
  for (const row of report.rows) {
    assert.ok(row.mixed.boundaryEdgeCount > 0);
    assert.equal(row.mixed.nonManifoldEdgeCount, 0);
    assert.equal(row.mixed.connectedComponentCount, 2);
  }
});
test('boundary edge count grows for each phase as resolution increases', () => {
  for (let phaseIndex = 0; phaseIndex < 2; phaseIndex += 1) {
    const values = report.rows.filter((_, index) => index % 2 === phaseIndex).map((row) => row.mixed.boundaryEdgeCount);
    for (let index = 1; index < values.length; index += 1) assert.ok(values[index] > values[index - 1]);
  }
});
test('global geometry improves while topology remains invalid', () => {
  for (let phaseIndex = 0; phaseIndex < 2; phaseIndex += 1) {
    const rows = report.rows.filter((_, index) => index % 2 === phaseIndex);
    assert.ok(rows.at(-1).mixed.relativeSurfaceAreaError < rows[0].mixed.relativeSurfaceAreaError);
    assert.ok(rows.at(-1).mixed.relativeVolumeError < rows[0].mixed.relativeVolumeError);
  }
});
test('interface curves remain geometrically separated', () => {
  for (const row of report.rows) assert.ok(Math.max(row.interfaceGap.fineToCoarse, row.interfaceGap.coarseToFine) > 0);
});
