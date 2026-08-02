import { mkdir, writeFile } from 'node:fs/promises';
import { runCoarseFineStrategySweep } from '../src/core/experiments/coarseFineStrategySweep.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const report = runCoarseFineStrategySweep();
const percent = (value) => `${(value * 100).toFixed(3)}%`;
const degrees = (radians) => `${(radians * 180 / Math.PI).toFixed(3)}°`;
const zipperRows = report.zipper.map((row) => `| ${row.fineResolution} | ${row.phase.join(', ')} | ${row.bridgeTriangleCount} | ${row.boundaryEdgeCount} | ${row.nonManifoldEdgeCount} | ${row.connectedComponentCount} | ${degrees(row.bridgeMeanNormalErrorRadians)} | ${row.bridgeMaximumTruthDistanceCells.toFixed(6)} | ${percent(row.relativeSurfaceAreaError)} | ${row.topologyPass ? 'pass' : 'fail'} | ${row.candidatePass ? 'pass' : 'fail'} |`).join('\n');
const refinementRows = report.refinement.map((scenario) => `| ${scenario.fineResolution} | ${scenario.phase.join(', ')} | ${scenario.layersUntilClosed} | ${scenario.firstClosedTransitionPlane.toFixed(6)} | ${scenario.physicalRefinementWidth.toFixed(6)} | ${scenario.refinedXFraction.toFixed(6)} | ${scenario.firstClosedCoarseTriangleCount} | ${scenario.activeTransitionPassCount} |`).join('\n');
const markdown = `# Coarse–Fine Strategy Controls v0

Generated deterministically by \`npm run results:coarse-fine-strategies\`.

This phase compares two deliberately simple responses to the frozen PR #11 failure. Both are negative controls, not promoted transition operators.

## Planar angular zipper

The fine and coarse interface vertices are independently deduplicated, sorted by angle around the interface plane, and connected by a coplanar triangle strip.

| Fine resolution | Grid phase | Bridge triangles | Boundary edges | Non-manifold edges | Components | Mean bridge normal error | Max bridge truth distance (fine cells) | Surface error | Topology | Candidate |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|---|
${zipperRows}

The zipper removes boundary edges in all eight scenes, but only seven remain one component and only five pass the manifold topology gate. More importantly, every bridge fails the analytic normal contract: mean normal error is between ${degrees(report.summary.minimumBridgeMeanNormalErrorRadians)} and ${degrees(report.summary.maximumBridgeMeanNormalErrorRadians)}. The strip lies in the LOD interface plane, so it is a skirt-like cover rather than a reconstruction of the sphere surface.

Small bridge area and decreasing global area/volume error do not excuse the wrong local tangent geometry.

## Coarse-boundary refinement retreat

Fine extraction is extended by whole coarse-cell layers into the coarse half. The new transition is measured after each extension.

| Fine resolution | Grid phase | Layers until closed | Final plane | Physical refinement width | Refined x fraction | Remaining coarse triangles | Valid active transitions |
|---:|---|---:|---:|---:|---:|---:|---:|
${refinementRows}

Every row with active coarse surface remains two open components. Closure occurs only after the transition plane has moved beyond the sphere and the coarse side contributes zero triangles.

## Summary

- Zipper boundary-closed scenarios: ${report.summary.zipperBoundaryClosedCount}/${report.summary.scenarioCount}
- Zipper one-component scenarios: ${report.summary.zipperSingleComponentCount}/${report.summary.scenarioCount}
- Zipper topology passes: ${report.summary.zipperTopologyPassCount}/${report.summary.scenarioCount}
- Zipper normal passes: ${report.summary.zipperNormalPassCount}/${report.summary.scenarioCount}
- Zipper candidate passes: ${report.summary.zipperCandidatePassCount}/${report.summary.scenarioCount}
- Zipper non-manifold scenarios: ${report.summary.zipperNonManifoldScenarioCount}
- Valid active-surface refinement transitions: ${report.summary.refinementActiveTransitionPassCount}
- Closures caused by eliminating coarse surface: ${report.summary.refinementClosedAfterRemovingCoarseSurfaceCount}/${report.summary.scenarioCount}
- Minimum refined x fraction before closure: ${report.summary.minimumClosedRefinedXFraction.toFixed(3)}
- Minimum physical refinement width before closure: ${report.summary.minimumPhysicalRefinementWidth.toFixed(3)}

## Decision

- Integrity: **${report.decision.integrityStatus}**.
- Candidate assessment: **${report.decision.candidateAssessment}**.

${report.decision.interpretation}

The next serious candidate must replace a finite three-dimensional transition slab or use explicit transition cells. A coplanar patch can hide a crack without representing the material surface.
`;

await mkdir('results', { recursive: true });
await writeFile('results/coarse-fine-strategies-v0.canonical.json', `${stableStringify(report)}\n`);
await writeFile('results/COARSE_FINE_STRATEGIES_V0.md', markdown);
console.log(`Generated ${report.zipper.length} zipper and ${report.refinement.length} refinement scenarios.`);
