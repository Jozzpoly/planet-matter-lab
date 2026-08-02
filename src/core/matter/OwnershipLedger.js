// @ts-check

const cloneComposition = (composition) => Object.fromEntries(Object.entries(composition).sort(([a], [b]) => a.localeCompare(b)));

export class OwnershipLedger {
  constructor() {
    this.batches = new Map();
    this.nextTransaction = 1;
  }

  register(batch) {
    if (this.batches.has(batch.id)) throw new Error(`Batch ${batch.id} already exists.`);
    if (!(batch.mass > 0) || !Number.isFinite(batch.mass)) throw new Error('Batch mass must be finite and positive.');
    this.batches.set(batch.id, { ...batch, composition: cloneComposition(batch.composition), version: 0 });
  }

  beginTransfer(sourceBatchId, destinationOwner, mass) {
    const source = this.batches.get(sourceBatchId);
    if (!source) throw new Error(`Unknown source batch ${sourceBatchId}.`);
    if (!(mass > 0) || mass > source.mass) throw new Error('Transfer mass must be positive and no greater than source mass.');
    return Object.freeze({ id: `tx-${this.nextTransaction++}`, sourceBatchId, sourceVersion: source.version, destinationOwner, mass });
  }

  commit(transaction) {
    const source = this.batches.get(transaction.sourceBatchId);
    if (!source) throw new Error('Transfer source no longer exists.');
    if (source.version !== transaction.sourceVersion) throw new Error('Stale ownership transaction.');
    if (transaction.mass > source.mass) throw new Error('Transfer exceeds current source mass.');
    if (transaction.mass === source.mass) {
      source.owner = transaction.destinationOwner;
      source.version += 1;
      return source.id;
    }
    source.mass -= transaction.mass;
    source.version += 1;
    const destinationId = `${source.id}#${transaction.id}`;
    this.batches.set(destinationId, {
      id: destinationId,
      owner: transaction.destinationOwner,
      mass: transaction.mass,
      composition: cloneComposition(source.composition),
      provenance: [...source.provenance, transaction.id],
      version: 0,
    });
    return destinationId;
  }

  totalMass() {
    let mass = 0;
    for (const batch of this.batches.values()) mass += batch.mass;
    return mass;
  }

  massByMaterial() {
    const totals = new Map();
    for (const batch of this.batches.values()) {
      for (const [material, fraction] of Object.entries(batch.composition)) {
        totals.set(material, (totals.get(material) ?? 0) + batch.mass * fraction);
      }
    }
    return Object.fromEntries([...totals.entries()].sort(([a], [b]) => a.localeCompare(b)));
  }

  snapshot() {
    return [...this.batches.values()].map((batch) => ({ ...batch, composition: { ...batch.composition }, provenance: [...batch.provenance] })).sort((a, b) => a.id.localeCompare(b.id));
  }
}
