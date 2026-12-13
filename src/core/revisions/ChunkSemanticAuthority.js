// @ts-check

import { hashJson } from '../reports/stableHash.js';

const originKey = (origin) => Array.isArray(origin) ? origin.join(',') : origin;

export class ChunkSemanticAuthority {
  constructor({ origins, initialOperationSetHash }) {
    if (!Array.isArray(origins) || origins.length === 0) throw new Error('At least one chunk origin is required.');
    if (typeof initialOperationSetHash !== 'string' || initialOperationSetHash.length === 0) throw new Error('Initial operation-set hash is required.');
    this.commitId = 0;
    this.ticketSequence = 0;
    this.states = new Map();
    this.tickets = new Map();
    this.acceptedSnapshots = new Map();
    for (const origin of origins) this.states.set(originKey(origin), { revision: 0, operationSetHash: initialOperationSetHash });
  }

  stateFor(origin) {
    const key = originKey(origin);
    const state = this.states.get(key);
    if (!state) throw new Error(`Unknown chunk ${key}.`);
    return { ...state };
  }

  issueWork(origin) {
    const chunkKey = originKey(origin);
    const state = this.stateFor(chunkKey);
    const ticket = {
      ticketId: `chunk-work-${++this.ticketSequence}`,
      chunkKey,
      revision: state.revision,
      operationSetHash: state.operationSetHash,
      status: 'active',
    };
    this.tickets.set(ticket.ticketId, ticket);
    return Object.freeze({ ...ticket });
  }

  commit({ affectedOrigins, operationSetHash }) {
    if (!Array.isArray(affectedOrigins) || affectedOrigins.length === 0) throw new Error('Affected origins are required.');
    if (typeof operationSetHash !== 'string' || operationSetHash.length === 0) throw new Error('Operation-set hash is required.');
    const affectedKeys = [...new Set(affectedOrigins.map(originKey))];

    // Validate the entire target set before changing revisions, accepted snapshots or work tickets.
    for (const key of affectedKeys) {
      if (!this.states.has(key)) throw new Error(`Unknown chunk ${key}.`);
    }

    const nextCommitId = this.commitId + 1;
    for (const key of affectedKeys) {
      this.states.set(key, { revision: nextCommitId, operationSetHash });
      this.acceptedSnapshots.delete(key);
    }
    this.commitId = nextCommitId;

    for (const ticket of this.tickets.values()) {
      if (ticket.status === 'active' && affectedKeys.includes(ticket.chunkKey)) ticket.status = 'superseded';
    }
    return Object.freeze({ commitId: this.commitId, affectedKeys });
  }

  completeWork(ticketId, snapshot) {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) throw new Error(`Unknown ticket ${ticketId}.`);
    const current = this.stateFor(ticket.chunkKey);
    const reasons = [];
    if (ticket.status !== 'active') reasons.push(ticket.status);
    if (snapshot.cellOrigin.join(',') !== ticket.chunkKey) reasons.push('wrong-chunk');
    if (snapshot.revision !== ticket.revision || snapshot.operationSetHash !== ticket.operationSetHash) reasons.push('ticket-state-mismatch');
    if (current.revision !== ticket.revision || current.operationSetHash !== ticket.operationSetHash) reasons.push('not-current');
    const existing = this.acceptedSnapshots.get(ticket.chunkKey);
    if (existing && existing.snapshotHash !== snapshot.snapshotHash) reasons.push('accepted-snapshot-conflict');
    if (reasons.length > 0) {
      if (ticket.status === 'active' || ticket.status === 'superseded') ticket.status = 'rejected';
      return Object.freeze({ status: 'rejected', reasons });
    }
    if (existing && existing.snapshotHash === snapshot.snapshotHash) {
      ticket.status = 'accepted';
      return Object.freeze({ status: 'accepted', duplicate: true, identityHash: hashJson(existing) });
    }

    ticket.status = 'accepted';
    const identity = {
      chunkKey: ticket.chunkKey,
      revision: snapshot.revision,
      operationSetHash: snapshot.operationSetHash,
      snapshotHash: snapshot.snapshotHash,
    };
    this.acceptedSnapshots.set(ticket.chunkKey, identity);
    return Object.freeze({ status: 'accepted', identityHash: hashJson(identity) });
  }

  requirementsFor(origins) {
    return Object.fromEntries(origins.map((origin) => {
      const key = originKey(origin);
      return [key, this.stateFor(key)];
    }));
  }

  acceptedFor(origin) {
    const accepted = this.acceptedSnapshots.get(originKey(origin));
    return accepted ? { ...accepted } : null;
  }
}
