import { mkdir, writeFile } from 'node:fs/promises';
import { runTransitionSlabSweep } from '../src/core/experiments/transitionSlab.js';
import { stableStringify } from '../src/core/reports/stableHash.js';

const sweep = runTransitionSlabSweep();
const canonical = {
  schemaVersion: sweep.schemaVersion,
  suiteId: sweep.suiteId,
  suiteVersion: sweep.suiteVersion,
  construction: sweep.construction,
  summary: sweep.summary,
  decision: sweep.decision,
  rows: sweep.rows,
};
const degrees = (radians) => radians * 180 / Math.PI;
const percent = (value) => `${(value * 100).toFixed(4)}%`;
const rowsByScene = Object.groupBy(sweep.rows, (row) => row.scene);
const lines = [
  '# Volumetric 2:1 Transition Slab v0',
  '',
  `Integrity: **${sweep.decision.integrityStatus}**  `,
  `Candidate assessment: **pass with bounded scope**`,
  '',
  '## Construction',
  '',
  '- one coarse cell is replaced by a finite transition volume;',
  '- fine exit: four fine squares / eight triangles;',
  '- coarse exit: one coarse square / two triangles;',
  '- four canonical side pentagons;',
  '- closed 22-triangle boundary coned to one interior point;',
  '- 22 positive tetrahedra per transition cell.',
  '',
  '| Cell invariant | Result |',
  '|---|---:|',
  `| Boundary triangles | ${sweep.construction.boundaryTriangleCount} |`,
  `| Tetrahedra | ${sweep.construction.tetrahedronCount} |`,
  `| Boundary edges | ${sweep.construction.boundaryEdgeCount} |`,
  `| Non-manifold edges | ${sweep.construction.nonManifoldEdgeCount} |`,
  `| Minimum tetrahedron volume | ${sweep.construction.minimumTetrahedronVolume.toExponential(8)} |`,
  `| Absolute cell-volume error | ${sweep.construction.absoluteVolumeError.toExponential(8)} |`,
  `| Absolute boundary-area error | ${sweep.construction.absoluteSurfaceAreaError.toExponential(8)} |`,
  '',
  '## Battery summary',
  '',
  '| Gate | Passed |',
  '|---|---:|',
  `| Expected topology | ${sweep.summary.topologyPassCount}/${sweep.summary.scenarioCount} |`,
  `| Exact fine exit | ${sweep.summary.exactFineExitCount}/${sweep.summary.scenarioCount} |`,
  `| Exact coarse exit | ${sweep.summary.exactCoarseExitCount}/${sweep.summary.scenarioCount} |`,
  `| Duplicate-free | ${sweep.summary.duplicateFreeCount}/${sweep.summary.scenarioCount} |`,
  `| Order deterministic | ${sweep.summary.deterministicOrderCount}/${sweep.summary.scenarioCount} |`,
  '',
  '## Sphere geometry envelope',
  '',
  `- maximum surface-area error: **${percent(sweep.summary.maximumSphereSurfaceAreaError)}**;`,
  `- maximum volume error: **${percent(sweep.summary.maximumSphereVolumeError)}**;`,
  `- maximum whole-mesh mean normal error: **${degrees(sweep.summary.maximumSphereNormalErrorRadians).toFixed(4)}°**;`,
  `- maximum transition-only mean normal error: **${degrees(sweep.summary.maximumTransitionNormalErrorRadians).toFixed(4)}°**;`,
  `- maximum transition truth distance: **${sweep.summary.maximumTransitionTruthDistanceCells.toFixed(5)} fine cells**.`,
  '',
  '## Per-scene topology',
  '',
  '| Scene | Scenarios | Topology passes | Boundary edge max | Non-manifold max |',
  '|---|---:|---:|---:|---:|',
  ...Object.entries(rowsByScene).map(([scene, rows]) => `| ${scene} | ${rows.length} | ${rows.filter((row) => row.topologyPass).length} | ${Math.max(...rows.map((row) => row.boundaryEdgeCount))} | ${Math.max(...rows.map((row) => row.nonManifoldEdgeCount))} |`),
  '',
  '## Decision',
  '',
  sweep.decision.interpretation,
  '',
  'Retain the transition slab as the first adaptive Cartesian candidate that owns a finite three-dimensional replacement volume rather than hiding a crack with planar cover geometry.',
  '',
  'Do not promote it to final architecture. It has not yet survived sharp persistent features, rotated transition orientation, octree edge/corner meetings, material composition, collision, or dynamic refinement history.',
  '',
  '## Hands-on instrument',
  '',
  'Open `transition-slab.html` through a local static server. Compare full-fine, naive split, and transition slab modes; change the grid phase and reduce shell thickness to inspect both successful and deliberately failing cases.',
];
await mkdir('results', { recursive: true });
await writeFile('results/transition-slab-v0.canonical.json', `${stableStringify(canonical)}\n`);
await writeFile('results/TRANSITION_SLAB_V0.md', `${lines.join('\n')}\n`);
console.log(`Generated ${sweep.summary.scenarioCount} transition-slab scenarios.`);
