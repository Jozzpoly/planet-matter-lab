import test from 'node:test';
import assert from 'node:assert/strict';
import { OwnershipLedger } from '../src/core/matter/OwnershipLedger.js';

test('MAT-002 negative control: concurrent recovery intents overwrite an earlier whole-ledger after-state', () => {
  const ledger = new OwnershipLedger();
  ledger.register({
    id: 'source-a',
    owner: 'planet',
    mass: 10,
    composition: { rock: 1 },
    provenance: ['world-seed-a'],
  });
  ledger.register({
    id: 'source-b',
    owner: 'planet',
    mass: 20,
    composition: { iron: 1 },
    provenance: ['world-seed-b'],
  });

  // Both transactions are prepared against the same committed ledger state.
  // Their afterBatches records are full-ledger snapshots, not isolated deltas.
  const transactionA = ledger.prepareTransfer('source-a', 'fragment-a', 2);
  const transactionB = ledger.prepareTransfer('source-b', 'fragment-b', 3);

  assert.throws(
    () => ledger.commitPrepared(transactionA.id, { failpoint: 'after-journal' }),
    /Simulated crash/,
  );
  assert.throws(
    () => ledger.commitPrepared(transactionB.id, { failpoint: 'after-journal' }),
    /Simulated crash/,
  );

  const restored = OwnershipLedger.fromState(ledger.exportState());
  const recovery = restored.recover();
  const batches = restored.snapshot();

  assert.equal(recovery.committed, 2, 'both journal entries are marked recovered');
  assert.equal(restored.totalMass(), 30, 'scalar total mass still appears conserved');
  assert.ok(batches.some((batch) => batch.owner === 'fragment-b'));
  assert.ok(!batches.some((batch) => batch.owner === 'fragment-a'),
    'the second full-ledger after-state overwrites the first committed intent');
  assert.equal(restored.journalSnapshot().filter((transaction) => transaction.status === 'committed').length, 2,
    'the journal can claim both transactions committed even though one fragment is absent');
});
