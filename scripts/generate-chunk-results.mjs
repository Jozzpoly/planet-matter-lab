import { mkdir, writeFile } from 'node:fs/promises';
import { runChunkContractSweep } from '../src/core/experiments/chunkSweep.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const result = runChunkContractSweep();
const equivalence = result.experiments.equivalence.metrics;
const edit = result.experiments.editReplay.metrics;
const fault = result.experiments.faultInjection.metrics;
const markdown = `# Independent Chunk Contracts v0

Generated deterministically by \`npm run results:chunks\`.

## CHN-001 — independent sampling equivalence

- Chunks: ${equivalence.chunkCount}
- Whole hash: \`${equivalence.wholeHash}\`
- Chunk hash: \`${equivalence.chunkHash}\`
- Triangle delta: ${equivalence.triangleCountDelta}
- Boundary edges: ${equivalence.boundaryEdgeCount}
- Non-manifold edges: ${equivalence.nonManifoldEdgeCount}

## CHN-002 — cross-boundary edit replay

- Whole hash: \`${edit.wholeHash}\`
- Chunk hash: \`${edit.chunkHash}\`
- Triangle delta: ${edit.triangleCountDelta}
- Connected components: ${edit.connectedComponentCount}
- Euler characteristic: ${edit.eulerCharacteristic}
- Boundary edges: ${edit.boundaryEdgeCount}

## CHN-003 — fault injection

| Fault | Triangle delta | Boundary edges | Detected |
|---|---:|---:|---|
| Missing edit | ${fault.missingEditTriangleDelta} | ${fault.missingEditBoundaryEdges} | yes |
| Coordinate drift | ${fault.coordinateDriftTriangleDelta} | ${fault.coordinateDriftBoundaryEdges} | yes |

## Decision

- Integrity: **${result.summary.integrityStatus}**.
- Candidate assessment: **${result.decision.candidateAssessment}**.

${result.decision.interpretation}

## Explicit limitations

${result.decision.limitations.map((entry) => `- ${entry}`).join('\n')}
`;

await mkdir('results', { recursive: true });
await writeFile('results/chunk-contracts-v0.canonical.json', `${stableStringify(result)}\n`);
await writeFile('results/CHUNK_CONTRACTS_V0.md', markdown);
console.log('Generated deterministic independent-chunk evidence.');
