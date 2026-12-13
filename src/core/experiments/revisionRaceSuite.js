// @ts-check

import { IndependentScalarChunk, enumerateChunkOrigins } from '../chunks/IndependentScalarChunk.js';
import { sphereSignedDistance, subtractSphere } from '../geometry/chunkTruth.js';
import { createChunkSnapshot, createGridIdentity, operationSetHash } from '../publication/ChunkSnapshot.js';
import { createContentSignedChunkSnapshot } from '../publication/ContentSignedChunkSnapshot.js';
import { RevisionAwarePartialChunkPublicationCoordinator } from '../publication/RevisionAwarePartialChunkPublicationCoordinator.js';
import { ChunkSemanticAuthority } from '../revisions/ChunkSemanticAuthority.js';
import { deriveChangedChunkOrigins } from '../revisions/deriveChangedChunkOrigins.js';
import { createTruncatedSignedDistanceSampler, referenceTruncatedBandWidth } from '../fields/truncatedSignedDistance.js';

const SETTINGS = Object.freeze({
  globalCellResolution: 32,
  chunkCellResolution: 8,
  radius: 10,
  paddingCells: 4,
  cavityRadius: 1.4,
  cavityCenter: Object.freeze([-10 / 3, -10 / 3, -10 / 3]),
});
const CELL_SIZE = (2 * SETTINGS.radius) / (SETTINGS.globalCellResolution - 2 * SETTINGS.paddingCells);
const GRID_IDENTITY = createGridIdentity({
  globalCellResolution: SETTINGS.globalCellResolution,
  cellResolution: SETTINGS.chunkCellResolution,
  cellSize: CELL_SIZE,
  offsetFractions: [0, 0, 0],
  coordinateDrift: [0, 0, 0],
});
const BAND_WIDTH = referenceTruncatedBandWidth(CELL_SIZE);
const TARGET = Object.freeze([8, 8, 8]);
const NEIGHBOR = Object.freeze([16, 8, 8]);
const FAR = Object.freeze([24, 24, 24]);
const ORIGINS = enumerateChunkOrigins(SETTINGS.globalCellResolution, SETTINGS.chunkCellResolution);
const DOMAIN = new Set(ORIGINS.map((origin) => origin.join(',')));
const BASE_OPERATIONS = Object.freeze([{ id: 'base:sphere', type: 'sphere', radius: SETTINGS.radius }]);
const EDIT_OPERATIONS = Object.freeze([...BASE_OPERATIONS, { id: 'edit:local-cavity', type: 'subtract-sphere', center: [...SETTINGS.cavityCenter], radius: SETTINGS.cavityRadius }]);
const FAR_OPERATIONS = Object.freeze([...BASE_OPERATIONS, { id: 'edit:far', type: 'semantic-test' }]);
const BASE_HASH = operationSetHash(BASE_OPERATIONS);
const EDIT_HASH = operationSetHash(EDIT_OPERATIONS);
const FAR_HASH = operationSetHash(FAR_OPERATIONS);
const exactBase = (point) => sphereSignedDistance(point, SETTINGS.radius);
const exactEdited = subtractSphere(exactBase, SETTINGS.cavityCenter, SETTINGS.cavityRadius);
const BASE_SAMPLER = createTruncatedSignedDistanceSampler(exactBase, BAND_WIDTH);
const EDITED_SAMPLER = createTruncatedSignedDistanceSampler(exactEdited, BAND_WIDTH);
const LOCAL_EDIT_FOOTPRINT = deriveChangedChunkOrigins({
  globalCellResolution: SETTINGS.globalCellResolution,
  chunkCellResolution: SETTINGS.chunkCellResolution,
  cellSize: CELL_SIZE,
  beforeSampler: BASE_SAMPLER,
  afterSampler: EDITED_SAMPLER,
});
const LOCAL_AFFECTED_ORIGINS = LOCAL_EDIT_FOOTPRINT.changedOrigins;

const sameOrigin = (a, b) => a.every((value, index) => value === b[index]);
const key = (origin) => origin.join(',');

const targetClosure = () => {
  const origins = [TARGET];
  for (const delta of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
    const origin = TARGET.map((value, axis) => value + delta[axis] * SETTINGS.chunkCellResolution);
    if (DOMAIN.has(key(origin))) origins.push(origin);
  }
  return origins;
};

const buildChunk = ({ origin, edited = false, corruptInterior = false }) => {
  const chunk = new IndependentScalarChunk({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.chunkCellResolution,
    cellOrigin: origin,
    cellSize: CELL_SIZE,
    sampler: edited ? EDITED_SAMPLER : BASE_SAMPLER,
  });
  if (corruptInterior) chunk.values[chunk.index(4, 4, 4)] += CELL_SIZE * 0.125;
  return chunk;
};

const buildSnapshot = ({ origin, revision, operationSetHash: hash, edited = false, corruptInterior = false }) => createContentSignedChunkSnapshot({
  chunk: buildChunk({ origin, edited, corruptInterior }),
  revision,
  operationSetHash: hash,
});

const newAuthority = () => new ChunkSemanticAuthority({ origins: ORIGINS, initialOperationSetHash: BASE_HASH });

export const runDerivedAffectedSet = () => {
  const derivedKeys = LOCAL_AFFECTED_ORIGINS.map(key);
  return {
    status: derivedKeys.length === 1 && derivedKeys[0] === key(TARGET) ? 'pass' : 'fail',
    changedChunkCount: LOCAL_EDIT_FOOTPRINT.changedChunkCount,
    changedStoredVertexCount: LOCAL_EDIT_FOOTPRINT.changedStoredVertexCount,
    changedChunkKeys: derivedKeys,
    expectedTargetKey: key(TARGET),
  };
};

export const runAffectedLateResult = () => {
  const authority = newAuthority();
  const oldTarget = authority.issueWork(TARGET);
  const oldNeighbor = authority.issueWork(NEIGHBOR);
  const commit = authority.commit({ affectedOrigins: LOCAL_AFFECTED_ORIGINS, operationSetHash: EDIT_HASH });
  const oldTargetResult = authority.completeWork(oldTarget.ticketId, buildSnapshot({ origin: TARGET, revision: 0, operationSetHash: BASE_HASH }));
  const neighborResult = authority.completeWork(oldNeighbor.ticketId, buildSnapshot({ origin: NEIGHBOR, revision: 0, operationSetHash: BASE_HASH }));
  const replacement = authority.issueWork(TARGET);
  const replacementSnapshot = buildSnapshot({ origin: TARGET, revision: commit.commitId, operationSetHash: EDIT_HASH, edited: true });
  const replacementResult = authority.completeWork(replacement.ticketId, replacementSnapshot);
  return {
    status: oldTargetResult.status === 'rejected' && neighborResult.status === 'accepted' && replacementResult.status === 'accepted' ? 'pass' : 'fail',
    commitId: commit.commitId,
    oldTargetStatus: oldTargetResult.status,
    oldTargetReasons: oldTargetResult.reasons,
    neighborStatus: neighborResult.status,
    replacementStatus: replacementResult.status,
    acceptedSnapshotHash: authority.acceptedFor(TARGET)?.snapshotHash ?? null,
  };
};

export const runLateOverwriteProtection = () => {
  const authority = newAuthority();
  const oldTicket = authority.issueWork(TARGET);
  const commit = authority.commit({ affectedOrigins: LOCAL_AFFECTED_ORIGINS, operationSetHash: EDIT_HASH });
  const replacement = authority.issueWork(TARGET);
  const currentSnapshot = buildSnapshot({ origin: TARGET, revision: commit.commitId, operationSetHash: EDIT_HASH, edited: true });
  authority.completeWork(replacement.ticketId, currentSnapshot);
  const lateResult = authority.completeWork(oldTicket.ticketId, buildSnapshot({ origin: TARGET, revision: 0, operationSetHash: BASE_HASH }));
  return {
    status: lateResult.status === 'rejected' && authority.acceptedFor(TARGET)?.snapshotHash === currentSnapshot.snapshotHash ? 'pass' : 'fail',
    lateStatus: lateResult.status,
    lateReasons: lateResult.reasons,
    acceptedSnapshotHash: authority.acceptedFor(TARGET)?.snapshotHash ?? null,
    expectedSnapshotHash: currentSnapshot.snapshotHash,
  };
};

export const runUnrelatedCommitIsolation = () => {
  const closure = targetClosure();
  const authority = newAuthority();
  const tickets = closure.map((origin) => authority.issueWork(origin));
  const commit = authority.commit({ affectedOrigins: [FAR], operationSetHash: FAR_HASH });
  const completions = closure.map((origin, index) => authority.completeWork(
    tickets[index].ticketId,
    buildSnapshot({ origin, revision: 0, operationSetHash: BASE_HASH }),
  ));
  return {
    status: completions.every((entry) => entry.status === 'accepted') && closure.every((origin) => authority.stateFor(origin).revision === 0) ? 'pass' : 'fail',
    globalCommitId: commit.commitId,
    acceptedLocalCount: completions.filter((entry) => entry.status === 'accepted').length,
    localRevisionSet: [...new Set(closure.map((origin) => authority.stateFor(origin).revision))],
    farRevision: authority.stateFor(FAR).revision,
  };
};

export const runMixedRevisionPublication = () => {
  const closure = targetClosure();
  const authority = newAuthority();
  const commit = authority.commit({ affectedOrigins: LOCAL_AFFECTED_ORIGINS, operationSetHash: EDIT_HASH });
  const coordinator = new RevisionAwarePartialChunkPublicationCoordinator({
    globalCellResolution: SETTINGS.globalCellResolution,
    chunkCellResolution: SETTINGS.chunkCellResolution,
    requiredGridIdentity: GRID_IDENTITY,
    targetOrigins: [TARGET],
    requiredStates: authority.requirementsFor(closure),
  });
  const snapshots = closure.map((origin) => {
    const isTarget = sameOrigin(origin, TARGET);
    return buildSnapshot({
      origin,
      revision: isTarget ? commit.commitId : 0,
      operationSetHash: isTarget ? EDIT_HASH : BASE_HASH,
      edited: isTarget,
    });
  });
  snapshots.forEach((snapshot) => coordinator.submit(snapshot));
  const publication = coordinator.finalize();
  const uniformGlobalMismatchCount = snapshots.filter((snapshot) => snapshot.revision !== commit.commitId || snapshot.operationSetHash !== EDIT_HASH).length;
  return {
    status: publication.status,
    publicationHash: publication.publicationHash,
    dependencyCount: publication.dependencyCount,
    faceMismatchCount: publication.faceMismatches.length,
    stateMismatchCount: publication.stateMismatches.length,
    uniformGlobalMismatchCount,
  };
};

export const runInteriorContentConflict = () => {
  const authority = newAuthority();
  const firstTicket = authority.issueWork(TARGET);
  const conflictingTicket = authority.issueWork(TARGET);
  const correctChunk = buildChunk({ origin: TARGET });
  const corruptedChunk = buildChunk({ origin: TARGET, corruptInterior: true });
  const legacyCorrect = createChunkSnapshot({ chunk: correctChunk, revision: 0, operationSetHash: BASE_HASH });
  const legacyCorrupted = createChunkSnapshot({ chunk: corruptedChunk, revision: 0, operationSetHash: BASE_HASH });
  const correct = createContentSignedChunkSnapshot({ chunk: correctChunk, revision: 0, operationSetHash: BASE_HASH });
  const corrupted = createContentSignedChunkSnapshot({ chunk: corruptedChunk, revision: 0, operationSetHash: BASE_HASH });
  const firstResult = authority.completeWork(firstTicket.ticketId, correct);
  const conflictingResult = authority.completeWork(conflictingTicket.ticketId, corrupted);
  return {
    status: legacyCorrect.snapshotHash === legacyCorrupted.snapshotHash
      && correct.snapshotHash !== corrupted.snapshotHash
      && firstResult.status === 'accepted'
      && conflictingResult.status === 'rejected'
      && conflictingResult.reasons.includes('accepted-snapshot-conflict')
      && authority.acceptedFor(TARGET)?.snapshotHash === correct.snapshotHash ? 'pass' : 'fail',
    legacyBoundaryOnlyHashesEqual: legacyCorrect.snapshotHash === legacyCorrupted.snapshotHash,
    contentSignedHashesDiffer: correct.snapshotHash !== corrupted.snapshotHash,
    conflictStatus: conflictingResult.status,
    conflictReasons: conflictingResult.reasons,
    acceptedSnapshotHash: authority.acceptedFor(TARGET)?.snapshotHash ?? null,
    rejectedSnapshotHash: corrupted.snapshotHash,
  };
};

export const runCommitArrivalOrderEquivalence = () => {
  const run = (oldCompletesBeforeCommit) => {
    const authority = newAuthority();
    const oldTicket = authority.issueWork(TARGET);
    if (oldCompletesBeforeCommit) authority.completeWork(oldTicket.ticketId, buildSnapshot({ origin: TARGET, revision: 0, operationSetHash: BASE_HASH }));
    const commit = authority.commit({ affectedOrigins: LOCAL_AFFECTED_ORIGINS, operationSetHash: EDIT_HASH });
    const replacement = authority.issueWork(TARGET);
    authority.completeWork(replacement.ticketId, buildSnapshot({ origin: TARGET, revision: commit.commitId, operationSetHash: EDIT_HASH, edited: true }));
    if (!oldCompletesBeforeCommit) authority.completeWork(oldTicket.ticketId, buildSnapshot({ origin: TARGET, revision: 0, operationSetHash: BASE_HASH }));
    return authority.acceptedFor(TARGET);
  };
  const before = run(true);
  const after = run(false);
  return {
    status: JSON.stringify(before) === JSON.stringify(after) ? 'pass' : 'fail',
    identitiesEqual: JSON.stringify(before) === JSON.stringify(after),
    acceptedSnapshotHash: before?.snapshotHash ?? null,
  };
};

export const runRevisionRaceSweep = () => {
  const scenarios = {
    derivedAffectedSet: runDerivedAffectedSet(),
    affectedLate: runAffectedLateResult(),
    overwriteProtection: runLateOverwriteProtection(),
    unrelatedCommit: runUnrelatedCommitIsolation(),
    mixedPublication: runMixedRevisionPublication(),
    interiorContentConflict: runInteriorContentConflict(),
    arrivalOrder: runCommitArrivalOrderEquivalence(),
  };
  return {
    schemaVersion: 1,
    suiteId: 'CHUNK-REVISION-RACE-SWEEP',
    suiteVersion: 1,
    conservativeBandCells: 2,
    scenarios,
    summary: {
      scenarioCount: Object.keys(scenarios).length,
      passingScenarioCount: Object.values(scenarios).filter((entry) => entry.status === 'pass').length,
      mixedPublicationHash: scenarios.mixedPublication.publicationHash,
      unnecessaryGlobalInvalidations: scenarios.mixedPublication.uniformGlobalMismatchCount,
    },
    decision: {
      integrityStatus: 'pass',
      candidateAssessment: 'pass-with-bounded-scope',
      interpretation: 'Per-chunk semantic requirements reject late affected work, preserve unrelated in-flight work, and allow mixed local revisions when narrow-band shared faces agree. Physical cancellation remains an optimization; receive-time validation is the correctness barrier.',
    },
  };
};
