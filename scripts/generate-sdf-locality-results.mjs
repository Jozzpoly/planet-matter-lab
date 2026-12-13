import { mkdir, writeFile } from 'node:fs/promises';
import { runSdfLocalitySweep } from '../src/core/experiments/sdfLocalitySweep.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const report = runSdfLocalitySweep();
const percent = (value) => `${(value * 100).toFixed(3)}%`;
const bands = report.bands.map((entry) => `| ${entry.bandCells.toFixed(3)} | ${entry.changedVertexCount} | ${entry.changedChunkCount} | ${entry.changedSharedBoundaryVertexCount} | ${entry.matchesExactMesh ? 'yes' : 'no'} | ${entry.maximumCoordinateDeltaCells.toFixed(6)} |`).join('\n');
const markdown = `# SDF Locality Results v0

Generated deterministically by \`npm run results:sdf-locality\`.

## Exact SDF edit footprint

A spherical cavity whose zero set lies inside one 8³ target chunk changes:

- ${report.exactFootprint.changedVertexCount} of ${report.exactFootprint.totalVertexCount} scalar vertices (${percent(report.exactFootprint.changedVertexFraction)});
- ${report.exactFootprint.changedChunkCount} of ${report.exactFootprint.totalChunkCount} independently stored chunks;
- ${report.exactFootprint.changedSharedBoundaryVertexCount} vertices on chunk boundary planes.

The geometry edit is local, but the exact signed-distance values are not equally local.

## Truncated-band sweep

| Band (cells) | Changed vertices | Changed chunks | Changed shared vertices | Exact mesh | Max coordinate delta (cells) |
|---:|---:|---:|---:|---|---:|
${bands}

The exact edited mesh contains ${report.exactMesh.triangleCount} triangles and has byte hash \`${report.exactMesh.meshHash}\`.

## Cross-scene verification

- Scenarios: ${report.summary.scenarioCount}
- Exact matches at sqrt(3) cells: ${report.summary.safeScenarioMatchCount}/${report.summary.scenarioCount}
- Scenarios changed at 1.5 cells: ${report.summary.lowerBandDifferenceCount}/${report.summary.scenarioCount}

The suite covers spheres, a sphere with an internal cavity, rotated boxes, and two grid phases.

## Decision

- Integrity: **${report.decision.integrityStatus}**.
- Candidate assessment: **${report.decision.candidateAssessment}**.

${report.decision.interpretation}

The laboratory retains a conservative two-cell band for the next edit-invalidation phase. This result does not make a truncated SDF the authoritative matter model and does not yet cover reinitialization, composition fields, coarse-fine transitions, or persistent features.
`;

await mkdir('results', { recursive: true });
await writeFile('results/sdf-locality-v0.canonical.json', `${stableStringify(report)}\n`);
await writeFile('results/SDF_LOCALITY_V0.md', markdown);
console.log(`Generated ${report.bands.length} band rows and ${report.verification.length} verification scenes.`);
