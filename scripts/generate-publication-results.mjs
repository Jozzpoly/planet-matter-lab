import { mkdir, writeFile } from 'node:fs/promises';
import { runPublicationContractSweep } from '../src/core/experiments/publicationSweep.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const result = runPublicationContractSweep();
const order = result.experiments.order.metrics;
const stale = result.experiments.stale.metrics;
const corrupt = result.experiments.corrupt.metrics;
const markdown = `# Chunk Publication Contracts v0

Generated deterministically by \`npm run results:publication\`.

## CHN-004 — publication order independence

- Arrival orders: ${order.orderCount}
- Publication hash count: ${order.publicationHashCount}
- Publication hash: \`${order.publicationHash}\`
- Accepted chunks: ${order.acceptedChunkCount}

## CHN-005 — stale semantic state

- Stale chunks: ${stale.staleChunkCount}
- Operation-set mismatches: ${stale.operationMismatchCount}
- Shared-face mismatches: ${stale.faceMismatchCount}
- Accepted chunks: ${stale.acceptedChunkCount}

## CHN-006 — corrupted shared face

- Stale chunks: ${corrupt.staleChunkCount}
- Operation-set mismatches: ${corrupt.operationMismatchCount}
- Shared-face mismatches: ${corrupt.faceMismatchCount}
- Accepted chunks: ${corrupt.acceptedChunkCount}

## Decision

- Integrity: **${result.summary.integrityStatus}**.
- Candidate assessment: **${result.decision.candidateAssessment}**.

${result.decision.interpretation}

## Explicit limitations

${result.decision.limitations.map((entry) => `- ${entry}`).join('\n')}
`;

await mkdir('results', { recursive: true });
await writeFile('results/chunk-publication-v0.canonical.json', `${stableStringify(result)}\n`);
await writeFile('results/CHUNK_PUBLICATION_V0.md', markdown);
console.log('Generated deterministic chunk-publication evidence.');
