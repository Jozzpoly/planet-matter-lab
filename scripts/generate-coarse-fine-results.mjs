import { mkdir, writeFile } from 'node:fs/promises';
import { runCoarseFineSweep } from '../src/core/experiments/coarseFineBaseline.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const report = runCoarseFineSweep();
const percent = (value) => `${(value * 100).toFixed(3)}%`;
const rows = report.rows.map((row) => `| ${row.fineResolution} | ${row.phase.join(', ')} | ${row.sharedSampleCount} | ${row.mixed.boundaryEdgeCount} | ${row.mixed.connectedComponentCount} | ${row.fineInterfaceSegmentCount}/${row.coarseInterfaceSegmentCount} | ${Math.max(row.interfaceGap.fineToCoarseCells, row.interfaceGap.coarseToFineCells).toFixed(6)} | ${percent(row.mixed.relativeSurfaceAreaError)} | ${percent(row.mixed.relativeVolumeError)} |`).join('\n');
const markdown = `# Naive Coarse–Fine Boundary Results v0

Generated deterministically by \`npm run results:coarse-fine\`.

A sphere is split at one plane. The left half uses cell size \`h\`; the right half uses \`2h\`. Both halves independently sample the same analytic signed-distance field and run the same marching-tetrahedra extractor. Their triangle soups are concatenated without transition cells or stitching.

| Fine resolution | Grid phase | Shared samples | Boundary edges | Components | Fine/coarse interface segments | Max sampled gap (fine cells) | Surface error | Volume error |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
${rows}

## Controls

- Every shared coarse-lattice sample matches exactly: **${report.summary.sharedSamplesExact}**.
- Every full-fine control is one closed component: **${report.summary.fullFineClosed}**.
- Every mixed surface is closed: **${report.summary.mixedClosed}**.

## Central finding

The mixed surface remains two open components in every scenario. Boundary-edge count rises from ${report.summary.minimumBoundaryEdgeCount} to ${report.summary.maximumBoundaryEdgeCount} as resolution increases, even while global surface and volume errors decrease. Agreement of shared scalar samples is therefore insufficient; transition connectivity and geometry are independent requirements.

## Decision

- Integrity: **${report.decision.integrityStatus}**.
- Candidate assessment: **${report.decision.candidateAssessment}**.

${report.decision.interpretation}

The next phase must compare explicit transition strategies against this frozen failure baseline.
`;

await mkdir('results', { recursive: true });
await writeFile('results/coarse-fine-v0.canonical.json', `${stableStringify(report)}\n`);
await writeFile('results/COARSE_FINE_V0.md', markdown);
console.log(`Generated ${report.rows.length} deterministic coarse-fine rows.`);
