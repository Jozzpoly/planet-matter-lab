import { mkdir, writeFile } from 'node:fs/promises';
import { runRevisionRaceSweep } from '../src/core/experiments/revisionRaceSuite.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const report = runRevisionRaceSweep();
const s = report.scenarios;
const markdown = `# Chunk Revision Race Results v0

Generated deterministically by \`npm run results:revision-race\`.

## Derived narrow-band affected set

- Changed independently stored vertices: ${s.derivedAffectedSet.changedStoredVertexCount}
- Changed chunks: ${s.derivedAffectedSet.changedChunkCount}
- Changed chunk: \`${s.derivedAffectedSet.changedChunkKeys.join(', ')}\`

The commit does not receive a hand-authored target list. The laboratory derives this set by comparing the stored pre-edit and post-edit narrow-band fields chunk by chunk.

## Affected versus unrelated in-flight work

- Old affected target result: **${s.affectedLate.oldTargetStatus}**
- Unrelated neighbor result: **${s.affectedLate.neighborStatus}**
- Replacement target result: **${s.affectedLate.replacementStatus}**
- Accepted replacement snapshot: \`${s.affectedLate.acceptedSnapshotHash}\`

A distant commit advances the global commit order to ${s.unrelatedCommit.globalCommitId}, while all seven snapshots in the unrelated target closure remain at local revision ${s.unrelatedCommit.localRevisionSet.join(', ')} and are accepted.

## Mixed local revisions

- Dependencies: ${s.mixedPublication.dependencyCount}
- State mismatches: ${s.mixedPublication.stateMismatchCount}
- Face mismatches: ${s.mixedPublication.faceMismatchCount}
- Publication hash: \`${s.mixedPublication.publicationHash}\`
- Snapshots a uniform global barrier would reject unnecessarily: ${s.mixedPublication.uniformGlobalMismatchCount}

## Interior content conflict

- Historical boundary-only hashes equal: **${s.interiorContentConflict.legacyBoundaryOnlyHashesEqual}**
- Content-signed hashes differ: **${s.interiorContentConflict.contentSignedHashesDiffer}**
- Conflicting completion: **${s.interiorContentConflict.conflictStatus}**
- Accepted snapshot: \`${s.interiorContentConflict.acceptedSnapshotHash}\`
- Rejected snapshot: \`${s.interiorContentConflict.rejectedSnapshotHash}\`

The previous face-only snapshot identity cannot distinguish two chunks with identical boundaries and different interior scalar values. Snapshot schema v2 signs every stored scalar value and rejects the second conflicting result.

## Arrival-order equivalence

A result completed before the edit commit and the same old result completed after the commit both converge to accepted current snapshot \`${s.arrivalOrder.acceptedSnapshotHash}\`.

## Decision

- Integrity: **${report.decision.integrityStatus}**.
- Candidate assessment: **${report.decision.candidateAssessment}**.
- Passing scenarios: ${report.summary.passingScenarioCount}/${report.summary.scenarioCount}

${report.decision.interpretation}

## Explicit limitations

- the changed-chunk derivation is a slow correctness oracle, not a production spatial index;
- revision numbers identify local semantic projections, while global commit IDs only order history;
- physical worker transport and cancellation are not implemented;
- no persisted recovery format for accepted snapshots;
- no coarse-fine dependencies;
- content signatures cover scalar values, not gradients, Hermite samples, composition, or persistent-feature certificates.
`;

await mkdir('results', { recursive: true });
await writeFile('results/chunk-revision-race-v0.canonical.json', `${stableStringify(report)}\n`);
await writeFile('results/CHUNK_REVISION_RACE_V0.md', markdown);
console.log(`Generated ${report.summary.scenarioCount} deterministic revision-race scenarios.`);
