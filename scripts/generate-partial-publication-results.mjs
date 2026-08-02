import { mkdir, writeFile } from 'node:fs/promises';
import { runPartialPublicationSweep } from '../src/core/experiments/partialPublicationSweep.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const result = runPartialPublicationSweep();
const order = result.experiments.order.metrics;
const missing = result.experiments.missing.metrics;
const stale = result.experiments.stale.metrics;
const isolated = result.experiments.isolated.metrics;
const adjacent = result.experiments.adjacent.metrics;
const corrupt = result.experiments.corrupt.metrics;
const markdown = `# Partial Chunk Publication v0

Generated deterministically by \`npm run results:partial-publication\`.

## CHN-007 — target-scoped order independence

- Arrival orders: ${order.orderCount}
- Publication hash: \`${order.publicationHash}\`
- Accepted targets: ${order.acceptedTargetCount}
- Dependency closure: ${order.dependencyCount}
- Ignored extraneous snapshots: ${order.extraneousSnapshotCount}

## CHN-008 — missing dependency

- Dependency closure: ${missing.dependencyCount}
- Submitted dependencies: ${missing.submittedDependencyCount}
- Missing dependency: \`${missing.missingDependency}\`
- Accepted targets: ${missing.acceptedTargetCount}

## CHN-009 — stale dependency

- Stale dependencies: ${stale.staleDependencyCount}
- Operation mismatches: ${stale.operationMismatchCount}
- Face mismatches: ${stale.faceMismatchCount}
- Accepted targets: ${stale.acceptedTargetCount}

## CHN-010 — unrelated failure isolation

- Injected stale extraneous snapshots: ${isolated.injectedExtraneousStaleSnapshots}
- Dependency closure: ${isolated.dependencyCount}
- Extraneous snapshots: ${isolated.extraneousSnapshotCount}
- Accepted targets: ${isolated.acceptedTargetCount}
- Publication hash: \`${isolated.publicationHash}\`

## CHN-011 — adjacent targets

- Targets: ${adjacent.targetCount}
- Accepted targets: ${adjacent.acceptedTargetCount}
- Deduplicated dependency closure: ${adjacent.dependencyCount}
- Publication hash: \`${adjacent.publicationHash}\`

## CHN-012 — corrupted scoped boundary

- Face mismatches: ${corrupt.faceMismatchCount}
- Semantic stale mismatches: ${corrupt.staleDependencyCount}
- Accepted targets: ${corrupt.acceptedTargetCount}

## Decision

- Integrity: **${result.summary.integrityStatus}**.
- Candidate assessment: **${result.decision.candidateAssessment}**.

${result.decision.interpretation}

## Explicit limitations

${result.decision.limitations.map((entry) => `- ${entry}`).join('\n')}
`;

await mkdir('results', { recursive: true });
await writeFile('results/partial-publication-v0.canonical.json', `${stableStringify(result)}\n`);
await writeFile('results/PARTIAL_PUBLICATION_V0.md', markdown);
console.log('Generated deterministic partial-publication evidence.');
