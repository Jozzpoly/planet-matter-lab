import test from 'node:test';
import assert from 'node:assert/strict';
import { runChunkContractSweep } from '../src/core/experiments/chunkSweep.js';

test('chunk contract sweep is deterministic and bounded in its claims', () => {
  const first = runChunkContractSweep();
  const second = runChunkContractSweep();
  assert.deepEqual(first, second);
  assert.equal(first.summary.integrityStatus, 'pass');
  assert.equal(first.summary.exactIndependentSampling, true);
  assert.equal(first.summary.exactCrossBoundaryEditReplay, true);
  assert.equal(first.summary.detectedFaults, first.summary.injectedFaults);
  assert.ok(first.decision.limitations.includes('no coarse-fine transition'));
});
