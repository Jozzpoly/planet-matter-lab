import test from 'node:test';
import assert from 'node:assert/strict';
import { OwnershipLedger } from '../src/core/matter/OwnershipLedger.js';
import { runMat002 } from '../src/core/experiments/mat002.js';

const batch = () => ({ id: 'a', owner: 'static', mass: 10, composition: { rock: 1 }, provenance: ['base'] });

test('legacy ownership API remains compatible', () => {
  const ledger = new OwnershipLedger(); ledger.register(batch());
  const first = ledger.beginTransfer('a', 'fragment', 2); const stale = ledger.beginTransfer('a', 'granular', 3);
  ledger.commit(first); assert.throws(() => ledger.commit(stale), /Stale ownership transaction/); assert.equal(ledger.totalMass(), 10);
});

test('full transfer changes owner without duplication', () => {
  const ledger = new OwnershipLedger(); ledger.register(batch()); ledger.commit(ledger.beginTransfer('a', 'fragment', 10));
  assert.equal(ledger.snapshot().length, 1); assert.equal(ledger.snapshot()[0].owner, 'fragment');
});

test('recovery after durable intent commits exactly once', () => {
  const ledger = new OwnershipLedger(); ledger.register(batch());
  const tx = ledger.prepareTransfer('a', 'fragment', 2);
  assert.throws(() => ledger.commitPrepared(tx.id, { failpoint: 'after-journal' }), /Simulated crash/);
  const restored = OwnershipLedger.fromState(ledger.exportState());
  assert.equal(restored.recover().committed, 1); const mass = restored.totalMass();
  assert.equal(restored.recover().committed, 0); assert.equal(restored.totalMass(), mass); assert.equal(mass, 10);
});

test('recovery after apply-before-marker is idempotent', () => {
  const ledger = new OwnershipLedger(); ledger.register(batch());
  const tx = ledger.prepareTransfer('a', 'fragment', 2);
  assert.throws(() => ledger.commitPrepared(tx.id, { failpoint: 'after-apply-before-marker' }), /Simulated crash/);
  const restored = OwnershipLedger.fromState(ledger.exportState());
  assert.equal(restored.recover().committed, 1); assert.equal(restored.totalMass(), 10);
  assert.equal(restored.snapshot().filter((entry) => entry.owner === 'fragment').length, 1);
});

test('prepared-only transaction is not invented by recovery', () => {
  const ledger = new OwnershipLedger(); ledger.register(batch()); const tx = ledger.prepareTransfer('a', 'fragment', 2);
  const restored = OwnershipLedger.fromState(ledger.exportState()); assert.equal(restored.recover().committed, 0);
  assert.equal(restored.snapshot().length, 1); restored.abortPrepared(tx.id); assert.equal(restored.journalSnapshot()[0].status, 'aborted');
});

test('MAT-002 passes all crash scenarios', () => {
  const report = runMat002(); assert.equal(report.status, 'pass'); assert.equal(report.metrics.maxMassError, 0); assert.equal(report.metrics.unresolvedCommitting, 0);
});
