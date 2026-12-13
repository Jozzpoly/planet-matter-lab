import { mkdir, writeFile } from 'node:fs/promises';
import { buildTransitionStressScenario, runTransitionStressSweep } from '../src/core/experiments/transitionStress.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const sweep = runTransitionStressSweep();
const diagnosticOptions = { scene: 'plane-cut', fineResolution: 40, phase: [0, 0, 0], splitOffsetCells: 2 };
const diagnosticSlab = buildTransitionStressScenario({ ...diagnosticOptions, mode: 'transition-slab' });
const diagnosticFine = buildTransitionStressScenario({ ...diagnosticOptions, mode: 'full-fine' });
const compactTopology = (result) => ({
  topologyPass: result.topologyPass,
  boundaryEdgeCount: result.topology.boundaryEdgeCount,
  nonManifoldEdgeCount: result.topology.nonManifoldEdgeCount,
  connectedComponentCount: result.topology.connectedComponentCount,
  eulerCharacteristic: result.topology.eulerCharacteristic,
  exactFineExit: result.exactFineExit,
  exactCoarseExit: result.exactCoarseExit,
  canonicalHash: result.canonicalHash,
});
const baselineControl = {
  case: diagnosticOptions,
  transitionSlab: compactTopology(diagnosticSlab),
  fullFine: compactTopology(diagnosticFine),
  classification: 'The three-edge topology failure is reproduced by the full-fine control. It is a shared scalar-only extraction failure at the exact sharp intersection, not a failure of the transition exits.',
};
const rowSignatures = sweep.rows.map((row) => [
  row.scene,
  row.fineResolution,
  row.phase,
  row.splitOffsetCells,
  row.topologyPass,
  row.boundaryEdgeCount,
  row.nonManifoldEdgeCount,
  row.exactFineExit && row.exactCoarseExit,
  row.sharpFailingAreaFraction,
  row.sharpMeanAngleRadians,
  row.sharpMaximumAngleRadians,
  row.maximumTruthDistanceCells,
  row.canonicalHash,
]);
const canonical = {
  schemaVersion: sweep.schemaVersion,
  suiteId: sweep.suiteId,
  suiteVersion: sweep.suiteVersion,
  rowSignatureSchema: ['scene', 'fineResolution', 'phase', 'splitOffsetCells', 'topologyPass', 'boundaryEdgeCount', 'nonManifoldEdgeCount', 'exactExits', 'sharpFailingAreaFraction', 'sharpMeanAngleRadians', 'sharpMaximumAngleRadians', 'maximumTruthDistanceCells', 'canonicalHash'],
  summary: sweep.summary,
  baselineControl,
  decision: sweep.decision,
  rowSignatures,
};
const degrees = (radians) => `${(radians * 180 / Math.PI).toFixed(4)}°`;
const percent = (value) => `${(value * 100).toFixed(4)}%`;
const lines = [
  '# Transition Stress Lab v0',
  '',
  `Integrity: **${sweep.decision.integrityStatus}**  `,
  `Candidate assessment: **${sweep.decision.candidateAssessment}**`,
  '',
  '## Purpose',
  '',
  'Move the finite 2:1 transition slab away from the favorable central split and intersect it with exact planar and wedge features. Topology/exit validity is measured separately from sharp-feature fidelity.',
  '',
  '## Summary',
  '',
  '| Gate | Result |',
  '|---|---:|',
  `| Scenarios | ${sweep.summary.scenarioCount} |`,
  `| Expected topology | ${sweep.summary.topologyPassCount}/${sweep.summary.scenarioCount} |`,
  `| Exact fine and coarse exits | ${sweep.summary.exactExitCount}/${sweep.summary.scenarioCount} |`,
  `| Duplicate-free | ${sweep.summary.duplicateFreeCount}/${sweep.summary.scenarioCount} |`,
  `| Visible sharp-feature loss | ${sweep.summary.sharpFailureVisibleCount}/${sweep.summary.scenarioCount} |`,
  `| Maximum failing feature-area fraction | ${percent(sweep.summary.maximumSharpFailingAreaFraction)} |`,
  `| Maximum feature-normal error | ${degrees(sweep.summary.maximumSharpAngleRadians)} |`,
  '',
  '## Baseline-control diagnosis',
  '',
  'The only topological failure occurs for the aligned plane-cut at resolution 40 and split offset +2.',
  '',
  '| Projection | Boundary edges | Components | Euler χ | Exact exits |',
  '|---|---:|---:|---:|---|',
  `| Transition slab | ${baselineControl.transitionSlab.boundaryEdgeCount} | ${baselineControl.transitionSlab.connectedComponentCount} | ${baselineControl.transitionSlab.eulerCharacteristic} | ${baselineControl.transitionSlab.exactFineExit && baselineControl.transitionSlab.exactCoarseExit ? 'pass' : 'fail'} |`,
  `| Full fine control | ${baselineControl.fullFine.boundaryEdgeCount} | ${baselineControl.fullFine.connectedComponentCount} | ${baselineControl.fullFine.eulerCharacteristic} | n/a |`,
  '',
  baselineControl.classification,
  '',
  '## Scenario rows',
  '',
  '| Scene | Fine resolution | Phase | Split offset | Topology | Exact exits | Boundary | Non-manifold | Sharp failing area | Sharp mean | Sharp max | Truth distance | Hash |',
  '|---|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---|',
  ...sweep.rows.map((row) => `| ${row.scene} | ${row.fineResolution} | ${row.phase.join(', ')} | ${row.splitOffsetCells} | ${row.topologyPass ? 'pass' : 'fail'} | ${row.exactFineExit && row.exactCoarseExit ? 'pass' : 'fail'} | ${row.boundaryEdgeCount} | ${row.nonManifoldEdgeCount} | ${percent(row.sharpFailingAreaFraction)} | ${degrees(row.sharpMeanAngleRadians)} | ${degrees(row.sharpMaximumAngleRadians)} | ${row.maximumTruthDistanceCells.toFixed(5)} h | ${row.canonicalHash} |`),
  '',
  '## Interpretation',
  '',
  sweep.decision.interpretation,
  '',
  'A topological pass does not promote scalar-only reconstruction for engineered or persistent sharp features. Red triangles in `transition-stress.html` are evidence that an exact face or crease has been replaced by interpolated geometry.',
  '',
  'The next representation gate is a persistent sharp-feature certificate or equivalent Hermite constraint. It must repair the shared full-fine and adaptive failure without weakening the exact transition-exit contract.',
];

await mkdir('results', { recursive: true });
await writeFile('results/transition-stress-v0.canonical.json', `${stableStringify(canonical)}\n`);
await writeFile('results/TRANSITION_STRESS_V0.md', `${lines.join('\n')}\n`);
console.log(JSON.stringify({ ...sweep.summary, baselineControl }));
