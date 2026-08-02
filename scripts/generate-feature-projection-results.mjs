import { mkdir, writeFile } from 'node:fs/promises';
import { runFeatureProjectionSweep } from '../src/core/experiments/featureProjection.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const sweep = runFeatureProjectionSweep();
const compactTopology = (value) => ({
  components: value.connectedComponentCount,
  euler: value.eulerCharacteristic,
  boundary: value.boundaryEdgeCount,
  nonManifold: value.nonManifoldEdgeCount,
  degenerate: value.degenerateFaceCount,
});
const rows = sweep.rows.map((row) => ({
  kind: row.kind,
  transformId: row.transformId,
  resolution: row.resolution,
  phase: row.phase,
  certificateSignature: row.certificateSignature,
  candidateTriangleCount: row.candidateTriangleCount,
  scalarTriangleCount: row.scalarTriangleCount,
  candidateTopology: compactTopology(row.candidateTopology),
  scalarTopology: compactTopology(row.scalarTopology),
  candidateFeature: row.candidateFeature,
  scalarFeature: row.scalarFeature,
  candidateTruthDistanceCells: row.candidateTruthDistanceCells,
  scalarTruthDistanceCells: row.scalarTruthDistanceCells,
  candidateHash: row.candidateHash,
  candidateLabelledHash: row.candidateLabelledHash,
  pass: row.pass,
}));
const canonical = {
  schemaVersion: sweep.schemaVersion,
  suiteId: sweep.suiteId,
  suiteVersion: sweep.suiteVersion,
  summary: sweep.summary,
  decision: sweep.decision,
  rows,
};

const percent = (value) => `${(value * 100).toFixed(4)}%`;
const scientific = (value) => Number(value).toExponential(4);
const lines = [
  '# Feature-Constrained Full-Fine Projection v0',
  '',
  `Integrity: **${sweep.decision.integrityStatus}**  `,
  `Candidate assessment: **${sweep.decision.candidateAssessment}**`,
  '',
  '## Purpose',
  '',
  'Compare the same authoritative plane/crease certificate through scalar-only Marching Tetrahedra and an experimental full-fine tetrahedral clipping projection. The host field remains linearly reconstructed per tetrahedron; certificate half-spaces are clipped exactly and emitted with stable surface IDs.',
  '',
  '## Summary',
  '',
  '| Gate | Result |',
  '|---|---:|',
  `| Scenarios | ${sweep.summary.scenarioCount} |`,
  `| Complete candidate pass | ${sweep.summary.passCount}/${sweep.summary.scenarioCount} |`,
  `| Candidate topology pass | ${sweep.summary.topologyPassCount}/${sweep.summary.scenarioCount} |`,
  `| Exact labelled feature pass | ${sweep.summary.exactFeaturePassCount}/${sweep.summary.scenarioCount} |`,
  `| Processing-order pass | ${sweep.summary.orderPassCount}/${sweep.summary.scenarioCount} |`,
  `| Scalar control exposes loss | ${sweep.summary.controlLossVisibleCount}/${sweep.summary.scenarioCount} |`,
  `| Candidate maximum feature equation error | ${scientific(sweep.summary.maximumCandidateFeatureEquationErrorCells)} h |`,
  `| Candidate maximum feature failing area | ${percent(sweep.summary.maximumCandidateFeatureFailingAreaFraction)} |`,
  `| Scalar maximum feature failing area | ${percent(sweep.summary.maximumScalarFeatureFailingAreaFraction)} |`,
  `| Candidate maximum truth distance | ${sweep.summary.maximumCandidateTruthDistanceCells.toFixed(6)} h |`,
  `| Scalar maximum truth distance | ${sweep.summary.maximumScalarTruthDistanceCells.toFixed(6)} h |`,
  `| Scalar topology failures | ${sweep.summary.scalarTopologyFailureCount} |`,
  '',
  '## Scenario rows',
  '',
  '| Kind | Transform | Resolution | Phase | Candidate topology | Candidate feature error | Candidate fail area | Scalar fail area | Candidate truth | Scalar truth | Candidate triangles | Scalar triangles | Labelled hash |',
  '|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
  ...sweep.rows.map((row) => `| ${row.kind} | ${row.transformId} | ${row.resolution} | ${row.phase.join(', ')} | ${row.topologyPass ? 'pass' : 'fail'} | ${scientific(row.candidateFeature.maximumEquationErrorCells)} h | ${percent(row.candidateFeature.failingAreaFraction)} | ${percent(row.scalarFeature.failingAreaFraction)} | ${row.candidateTruthDistanceCells.toFixed(6)} h | ${row.scalarTruthDistanceCells.toFixed(6)} h | ${row.candidateTriangleCount} | ${row.scalarTriangleCount} | ${row.candidateLabelledHash} |`),
  '',
  '## Interpretation',
  '',
  sweep.decision.interpretation,
  '',
  'The candidate is not Dual Contouring and does not move an existing scalar mesh onto a plane. Each tetrahedron is intersected with the linearly reconstructed host half-space and the exact certificate half-spaces. Faces created by certificate clipping carry their authoritative surface IDs.',
  '',
  'The scalar control remains useful: it often stays closed, but a topological pass does not preserve the exact plane or crease. In every scenario its feature-relevant triangles exceed the 7.5-degree fidelity contract.',
  '',
  '## Explicitly unproven',
  '',
  '- adaptive transition-slab compatibility;',
  '- exact fine/coarse exit preservation;',
  '- certificate publication and revision transactions;',
  '- exact finite host-patch ownership beyond analytic intersection;',
  '- destruction, splitting, merging, degradation, and baking;',
  '- material, collision, and structure-contact semantics;',
  '- LOD edge/corner meetings;',
  '- curved feature primitives.',
  '',
  '## Next gate',
  '',
  'Expose scalar and constrained projections side by side under Foundation Grounding. Then replace the full-fine side of one transition-slab scenario with the constrained projection while retaining the exact transition exit contract.',
];

await mkdir('results', { recursive: true });
await writeFile('results/feature-projection-full-fine-v0.canonical.json', `${stableStringify(canonical)}\n`);
await writeFile('results/FEATURE_PROJECTION_FULL_FINE_V0.md', `${lines.join('\n')}\n`);
console.log(JSON.stringify(sweep.summary));
