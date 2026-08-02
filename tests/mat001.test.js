import test from 'node:test';
import assert from 'node:assert/strict';
import { OwnershipLedger } from '../src/core/matter/OwnershipLedger.js';
import { runMat001 } from '../src/core/experiments/mat001.js';

const batch = () => ({ id: 'a', owner: 'static', mass: 10, composition: { rock: 1 }, provenance: ['base'] });

test('MAT-001 conserves mass, composition, and single ownership', () => {
  const report = runMat001();
  assert.equal(report.status, 'pass');
  assert.equal(report.metrics.massError, 0);
  assert.ok(report.metrics.materialError <= report.manifest.tolerances.materialError);
  assert.equal(report.metrics.ownershipViolations, 0);
});

test('ownership ledger rejects stale concurrent transactions', () => {
  const ledger = new OwnershipLedger();
  ledger.register(batch());
  const first = ledger.beginTransfer('a', 'fragment', 2);
  const stale = ledger.beginTransfer('a', 'granular', 3);
  ledger.commit(first);
  assert.throws(() => ledger.commit(stale), /Stale ownership transaction/);
  assert.equal(ledger.totalMass(), 10);
});

test('full transfer changes owner without duplicating a batch', () => {
  const ledger = new OwnershipLedger();
  ledger.register(batch());
  ledger.commit(ledger.beginTransfer('a', 'fragment', 10));
  assert.equal(ledger.snapshot().length, 1);
  assert.equal(ledger.snapshot()[0].owner, 'fragment');
});
