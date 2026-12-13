import test from 'node:test';
import assert from 'node:assert/strict';

import { IndependentScalarChunk } from '../src/core/chunks/IndependentScalarChunk.js';
import { ChunkPublicationCoordinator } from '../src/core/publication/ChunkPublicationCoordinator.js';
import { createChunkSnapshot, createGridIdentity } from '../src/core/publication/ChunkSnapshot.js';
import { PartialChunkPublicationCoordinator } from '../src/core/publication/PartialChunkPublicationCoordinator.js';
import { RevisionAwarePartialChunkPublicationCoordinator } from '../src/core/publication/RevisionAwarePartialChunkPublicationCoordinator.js';
import { ChunkSemanticAuthority } from '../src/core/revisions/ChunkSemanticAuthority.js';
import { fnv1a32 } from '../src/core/reports/stableHash.js';

test('chunk semantic authority rejects invalid multi-origin commits atomically', () => {
  const authority = new ChunkSemanticAuthority({
    origins: [[0, 0, 0], [1, 0, 0]],
    initialOperationSetHash: 'seed',
  });
  const pending = authority.issueWork([0, 0, 0]);

  assert.throws(
    () => authority.commit({
      affectedOrigins: [[0, 0, 0], [99, 0, 0]],
      operationSetHash: 'edit:invalid-target',
    }),
    /Unknown chunk 99,0,0/,
  );
  assert.deepEqual(authority.stateFor([0, 0, 0]), { revision: 0, operationSetHash: 'seed' });
  assert.deepEqual(authority.stateFor([1, 0, 0]), { revision: 0, operationSetHash: 'seed' });
  assert.equal(authority.commitId, 0);
  assert.equal(authority.tickets.get(pending.ticketId).status, 'active');
  const stillCurrent = authority.completeWork(pending.ticketId, {
    cellOrigin: [0, 0, 0], revision: 0, operationSetHash: 'seed',
    snapshotHash: 'valid-snapshot-after-rejected-commit',
  });
  assert.equal(stillCurrent.status, 'accepted', 'work from the unchanged revision remains valid');
});

test('chunk semantic authority commits all valid target revisions under one commit id', () => {
  const authority = new ChunkSemanticAuthority({
    origins: [[0, 0, 0], [1, 0, 0]],
    initialOperationSetHash: 'seed',
  });
  const result = authority.commit({
    affectedOrigins: [[0, 0, 0], [1, 0, 0]],
    operationSetHash: 'edit:valid',
  });
  assert.equal(result.commitId, 1);
  assert.deepEqual(result.affectedKeys, ['0,0,0', '1,0,0']);
  assert.deepEqual(authority.stateFor([0, 0, 0]), { revision: 1, operationSetHash: 'edit:valid' });
  assert.deepEqual(authority.stateFor([1, 0, 0]), { revision: 1, operationSetHash: 'edit:valid' });
});

test('chunk publication rejects snapshots outside its domain or from a different grid', () => {
  const sample = (point) => point.x + 2 * point.y - 3 * point.z;
  const expectedChunk = new IndependentScalarChunk({
    globalCellResolution: 2, chunkCellResolution: 2, cellOrigin: [0, 0, 0], cellSize: 1, sampler: sample,
  });
  const foreignChunk = new IndependentScalarChunk({
    globalCellResolution: 4, chunkCellResolution: 2, cellOrigin: [2, 0, 0], cellSize: 1, sampler: sample,
  });
  const sameOriginForeignGridChunk = new IndependentScalarChunk({
    globalCellResolution: 4, chunkCellResolution: 2, cellOrigin: [0, 0, 0], cellSize: 1, sampler: sample,
  });
  const expectedSnapshot = createChunkSnapshot({ chunk: expectedChunk, revision: 0, operationSetHash: 'seed' });
  const foreignSnapshot = createChunkSnapshot({ chunk: foreignChunk, revision: 0, operationSetHash: 'seed' });
  const sameOriginForeignGridSnapshot = createChunkSnapshot({
    chunk: sameOriginForeignGridChunk, revision: 0, operationSetHash: 'seed',
  });
  const coordinator = new ChunkPublicationCoordinator({
    globalCellResolution: 2, chunkCellResolution: 2, requiredRevision: 0, requiredOperationSetHash: 'seed',
    requiredGridIdentity: createGridIdentity(expectedChunk),
  });

  assert.equal(coordinator.submit(expectedSnapshot), true);
  assert.equal(coordinator.submit(foreignSnapshot), false, 'a chunk origin outside the expected domain is rejected');
  assert.equal(coordinator.submit(sameOriginForeignGridSnapshot), false,
    'matching origin does not excuse a foreign grid identity');
  const report = coordinator.finalize();
  assert.equal(report.status, 'fail');
  assert.deepEqual(report.missingChunks, []);
  assert.equal(report.submittedChunkCount, 1);
  assert.equal(report.acceptedChunkCount, 0);
  assert.deepEqual(report.conflicts, [
    { key: '2,0,0', reason: 'outside-domain' },
    { key: '0,0,0', reason: 'grid-mismatch' },
  ]);
});

test('current FNV-1a 32-bit content signature negative control: distinct values can collide', () => {
  const first = '0mZ3dORjWxypreOd';
  const second = 'IeMq4KvaR98QEEry';
  assert.notEqual(first, second);
  assert.equal(fnv1a32(first), 'b496a6f8');
  assert.equal(fnv1a32(second), 'b496a6f8');
});

test('all publication coordinators reject same-index snapshots from a different world-space grid', () => {
  const sample = () => -1;
  const expectedChunk = new IndependentScalarChunk({
    globalCellResolution: 2,
    chunkCellResolution: 2,
    cellOrigin: [0, 0, 0],
    cellSize: 1,
    offsetFractions: [0, 0, 0],
    coordinateDrift: [0, 0, 0],
    sampler: sample,
  });
  const expectedGridIdentity = createGridIdentity(expectedChunk);
  const variants = [
    { label: 'cell size', options: { cellSize: 2 } },
    { label: 'grid phase', options: { offsetFractions: [0.25, 0, 0] } },
    { label: 'coordinate drift', options: { coordinateDrift: [0.125, 0, 0] } },
  ];

  for (const variant of variants) {
    const foreignChunk = new IndependentScalarChunk({
      globalCellResolution: 2,
      chunkCellResolution: 2,
      cellOrigin: [0, 0, 0],
      cellSize: variant.options.cellSize ?? 1,
      offsetFractions: variant.options.offsetFractions ?? [0, 0, 0],
      coordinateDrift: variant.options.coordinateDrift ?? [0, 0, 0],
      sampler: sample,
    });
    const foreignSnapshot = createChunkSnapshot({
      chunk: foreignChunk,
      revision: 0,
      operationSetHash: 'seed',
    });

    const full = new ChunkPublicationCoordinator({
      globalCellResolution: 2,
      chunkCellResolution: 2,
      requiredRevision: 0,
      requiredOperationSetHash: 'seed',
      requiredGridIdentity: expectedGridIdentity,
    });
    assert.equal(full.submit(foreignSnapshot), false, `full publication rejects foreign ${variant.label}`);
    assert.deepEqual(full.finalize().conflicts, [{ key: '0,0,0', reason: 'grid-mismatch' }]);

    const partial = new PartialChunkPublicationCoordinator({
      globalCellResolution: 2,
      chunkCellResolution: 2,
      requiredRevision: 0,
      requiredOperationSetHash: 'seed',
      requiredGridIdentity: expectedGridIdentity,
      targetOrigins: [[0, 0, 0]],
    });
    assert.equal(partial.submit(foreignSnapshot), true);
    assert.deepEqual(partial.finalize().structuralMismatches, ['0,0,0']);

    const revisionAware = new RevisionAwarePartialChunkPublicationCoordinator({
      globalCellResolution: 2,
      chunkCellResolution: 2,
      requiredGridIdentity: expectedGridIdentity,
      targetOrigins: [[0, 0, 0]],
      requiredStates: { '0,0,0': { revision: 0, operationSetHash: 'seed' } },
    });
    assert.equal(revisionAware.submit(foreignSnapshot), true);
    assert.deepEqual(revisionAware.finalize().structuralMismatches, ['0,0,0']);
  }
});
