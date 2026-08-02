// @ts-check

const cloneComposition = (composition) => Object.fromEntries(Object.entries(composition).sort(([a], [b]) => a.localeCompare(b)));
const cloneBatch = (batch) => ({ ...batch, composition: cloneComposition(batch.composition), provenance: [...batch.provenance] });
const cloneTransaction = (transaction) => ({
  ...transaction,
  ...(transaction.afterBatches ? { afterBatches: transaction.afterBatches.map(cloneBatch) } : {}),
});

const validateBatch = (batch) => {
  if (!batch.id || !batch.owner) throw new Error('Batch requires id and owner.');
  if (!(batch.mass > 0) || !Number.isFinite(batch.mass)) throw new Error('Batch mass must be finite and positive.');
  if (!Array.isArray(batch.provenance)) throw new Error('Batch provenance must be an array.');
  const fractions = Object.values(batch.composition);
  if (!fractions.length || !fractions.every((value) => Number.isFinite(value) && value >= 0)) throw new Error('Batch composition must contain finite non-negative fractions.');
  const total = fractions.reduce((sum, value) => sum + value, 0);
  if (Math.abs(total - 1) > 1e-12) throw new Error('Batch composition fractions must sum to one.');
};

export class OwnershipLedger {
  constructor() {
    this.batches = new Map();
    this.journal = new Map();
    this.nextTransaction = 1;
  }

  register(batch) {
    if (this.batches.has(batch.id)) throw new Error(`Batch ${batch.id} already exists.`);
    validateBatch(batch);
    this.batches.set(batch.id, { ...cloneBatch(batch), version: batch.version ?? 0 });
  }

  beginTransfer(sourceBatchId, destinationOwner, mass) {
    const source = this.batches.get(sourceBatchId);
    if (!source) throw new Error(`Unknown source batch ${sourceBatchId}.`);
    if (!destinationOwner) throw new Error('Destination owner is required.');
    if (!(mass > 0) || mass > source.mass) throw new Error('Transfer mass must be positive and no greater than source mass.');
    return Object.freeze({ id: `tx-${this.nextTransaction++}`, sourceBatchId, sourceVersion: source.version, destinationOwner, mass });
  }

  _applyTransactionToSnapshot(transaction, snapshot = this.snapshot()) {
    const batches = new Map(snapshot.map((batch) => [batch.id, cloneBatch(batch)]));
    const source = batches.get(transaction.sourceBatchId);
    if (!source) throw new Error('Transfer source no longer exists.');
    if (source.version !== transaction.sourceVersion) throw new Error('Stale ownership transaction.');
    if (transaction.mass > source.mass) throw new Error('Transfer exceeds current source mass.');
    if (transaction.mass === source.mass) {
      source.owner = transaction.destinationOwner;
      source.version += 1;
      return { destinationId: source.id, batches: [...batches.values()].sort((a, b) => a.id.localeCompare(b.id)) };
    }
    source.mass -= transaction.mass;
    source.version += 1;
    const destinationId = `${source.id}#${transaction.id}`;
    if (batches.has(destinationId)) throw new Error(`Destination batch ${destinationId} already exists.`);
    batches.set(destinationId, {
      id: destinationId,
      owner: transaction.destinationOwner,
      mass: transaction.mass,
      composition: cloneComposition(source.composition),
      provenance: [...source.provenance, transaction.id],
      version: 0,
    });
    return { destinationId, batches: [...batches.values()].sort((a, b) => a.id.localeCompare(b.id)) };
  }

  _replaceBatches(snapshot) {
    const next = new Map();
    for (const batch of snapshot) {
      validateBatch(batch);
      if (next.has(batch.id)) throw new Error(`Duplicate batch ${batch.id} in snapshot.`);
      next.set(batch.id, cloneBatch(batch));
    }
    this.batches = next;
  }

  commit(transaction) {
    const result = this._applyTransactionToSnapshot(transaction);
    this._replaceBatches(result.batches);
    return result.destinationId;
  }

  prepareTransfer(sourceBatchId, destinationOwner, mass) {
    const transaction = { ...this.beginTransfer(sourceBatchId, destinationOwner, mass), status: 'prepared', destinationBatchId: null, afterBatches: null };
    this.journal.set(transaction.id, transaction);
    return Object.freeze({ ...transaction, afterBatches: null });
  }

  commitPrepared(transactionId, options = {}) {
    const transaction = this.journal.get(transactionId);
    if (!transaction) throw new Error(`Unknown prepared transaction ${transactionId}.`);
    if (transaction.status === 'aborted') throw new Error('Cannot commit an aborted transaction.');
    if (transaction.status === 'committed') return transaction.destinationBatchId;

    if (transaction.status === 'prepared') {
      const result = this._applyTransactionToSnapshot(transaction);
      transaction.status = 'committing';
      transaction.destinationBatchId = result.destinationId;
      transaction.afterBatches = result.batches.map(cloneBatch);
      if (options.failpoint === 'after-journal') throw new Error('Simulated crash after durable commit intent.');
    }

    if (transaction.status !== 'committing' || !transaction.afterBatches) throw new Error('Prepared transaction has an invalid recovery state.');
    this._replaceBatches(transaction.afterBatches);
    if (options.failpoint === 'after-apply-before-marker') throw new Error('Simulated crash after applying batches before commit marker.');
    transaction.status = 'committed';
    transaction.afterBatches = null;
    return transaction.destinationBatchId;
  }

  abortPrepared(transactionId) {
    const transaction = this.journal.get(transactionId);
    if (!transaction) throw new Error(`Unknown prepared transaction ${transactionId}.`);
    if (transaction.status !== 'prepared') throw new Error('Only prepared transactions can be aborted.');
    transaction.status = 'aborted';
  }

  recover() {
    let committed = 0;
    for (const transaction of [...this.journal.values()].sort((a, b) => a.id.localeCompare(b.id))) {
      if (transaction.status !== 'committing') continue;
      if (!transaction.afterBatches) throw new Error(`Transaction ${transaction.id} lacks after-state recovery data.`);
      this._replaceBatches(transaction.afterBatches);
      transaction.status = 'committed';
      transaction.afterBatches = null;
      committed += 1;
    }
    return { committed, prepared: [...this.journal.values()].filter((tx) => tx.status === 'prepared').length };
  }

  exportState() {
    return {
      schemaVersion: 1,
      nextTransaction: this.nextTransaction,
      batches: this.snapshot(),
      journal: this.journalSnapshot(),
    };
  }

  static fromState(state) {
    if (state?.schemaVersion !== 1) throw new Error('Unsupported ownership ledger state version.');
    if (!Number.isInteger(state.nextTransaction) || state.nextTransaction < 1) throw new Error('Invalid next transaction counter.');
    const ledger = new OwnershipLedger();
    ledger.nextTransaction = state.nextTransaction;
    ledger._replaceBatches(state.batches);
    for (const transaction of state.journal) {
      if (!transaction.id || ledger.journal.has(transaction.id)) throw new Error('Invalid or duplicate journal transaction.');
      if (!['prepared', 'committing', 'committed', 'aborted'].includes(transaction.status)) throw new Error('Invalid journal transaction status.');
      ledger.journal.set(transaction.id, cloneTransaction(transaction));
    }
    return ledger;
  }

  totalMass() {
    let mass = 0;
    for (const batch of this.batches.values()) mass += batch.mass;
    return mass;
  }

  massByMaterial() {
    const totals = new Map();
    for (const batch of this.batches.values()) {
      for (const [material, fraction] of Object.entries(batch.composition)) totals.set(material, (totals.get(material) ?? 0) + batch.mass * fraction);
    }
    return Object.fromEntries([...totals.entries()].sort(([a], [b]) => a.localeCompare(b)));
  }

  invariantViolations() {
    const violations = [];
    for (const batch of this.batches.values()) {
      try { validateBatch(batch); } catch (error) { violations.push(error instanceof Error ? `${batch.id}: ${error.message}` : `${batch.id}: invalid batch`); }
    }
    return violations;
  }

  snapshot() { return [...this.batches.values()].map(cloneBatch).sort((a, b) => a.id.localeCompare(b.id)); }
  journalSnapshot() { return [...this.journal.values()].map(cloneTransaction).sort((a, b) => a.id.localeCompare(b.id)); }
}
