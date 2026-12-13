# Browser Laboratory Specification

Status: implementation-ready scaffold v0.1

Planet Matter Lab is a browser-based research instrument. The first application must prioritize reproducibility, evidence, and candidate comparison over game presentation.

## 1. Product role

The application answers named research questions by letting the user and agent:

- create deterministic planetary control scenes;
- run representation candidates under identical manifests;
- inspect final surfaces and raw discretization;
- slice volumes and view material fields;
- compare rotations, boundary placements, and LOD levels;
- measure geometry, topology, material balance, time, and memory;
- export replayable manifests and result reports;
- preserve evidence for architectural decisions.

It is not initially:

- a terrain editor for content creation;
- a playable survival game;
- a polished public demo;
- a final simulation engine;
- proof that a candidate scales merely because one scene runs.

## 2. Initial stack

### Application

- TypeScript
- Vite
- React

React owns research controls, experiment state presentation, reports, and evidence-view selection. It must not own numerical algorithms or mutate authoritative experiment data implicitly through component state.

### Visualization

- Three.js on WebGL for the initial viewport
- explicit buffer geometry generated from research data
- shader use limited to visualization, never authoritative computation in the first reference path

### Computational core

- framework-independent TypeScript modules
- deterministic seeded RNG
- typed arrays for dense numeric data
- immutable or versioned experiment manifests
- pure functions where practical
- no direct DOM or Three.js dependencies

### Workers

Heavy computation moves to Web Workers only after a synchronous reference implementation passes correctness tests. Worker messages use versioned serializable contracts and explicit transferable-buffer ownership.

### Testing

- Vitest for computational unit and property tests
- deterministic scenario tests
- build/typecheck in CI
- later browser interaction and screenshot validation when an appropriate browser runner is available

## 3. Repository layout

```text
/
├── AI_PROJECT_MEMORY.md
├── docs/
├── public/
├── src/
│   ├── app/
│   │   ├── components/
│   │   ├── panels/
│   │   ├── state/
│   │   └── App.tsx
│   ├── core/
│   │   ├── math/
│   │   ├── geometry/
│   │   ├── matter/
│   │   ├── representation/
│   │   ├── experiments/
│   │   ├── metrics/
│   │   └── reports/
│   ├── render/
│   │   ├── scene/
│   │   ├── layers/
│   │   └── adapters/
│   ├── workers/
│   ├── styles/
│   └── main.tsx
├── tests/
│   ├── unit/
│   ├── experiments/
│   └── fixtures/
└── results/
    └── README.md
```

## 4. Responsibility boundaries

### `core`

Owns mathematical and semantic behavior:

- vectors, matrices, frames, bounds;
- analytic truth bodies;
- global/local coordinate transforms;
- matter records and ownership ledgers;
- representation candidate interfaces;
- experiment manifests and step execution;
- metric computation;
- report generation.

It must not import React or Three.js.

### `render`

Converts immutable experiment snapshots into visual layers:

- shaded surface;
- wireframe;
- samples;
- cells;
- neighbors;
- chunk/LOD boundaries;
- slices;
- error fields;
- truth overlays;
- ownership overlays.

It must not become an authoritative storage layer.

### `app`

Coordinates user intent:

- select experiment and candidate;
- edit validated parameters;
- run, cancel, reset, and replay;
- choose evidence layers;
- inspect metrics and failures;
- export/import manifests and reports.

### `workers`

Execute bounded computational jobs using contracts defined by `core`.

## 5. Primary screen anatomy

The first research screen uses four regions.

### Top command bar

Contains:

- project and build identifier;
- experiment selector;
- candidate selector;
- run, cancel, reset, replay, import, and export controls;
- current run status.

### Left parameter rail

Contains validated controls grouped by:

- planet truth model;
- scale class;
- candidate resolution and hierarchy;
- scenario geometry;
- transformation/rotation set;
- chunk and LOD placement;
- tolerances;
- deterministic seed.

Parameter changes produce a new manifest state. They do not silently mutate a completed report.

### Central evidence viewport

A large Three.js viewport supporting:

- orbit, pan, focus, and controlled clipping;
- synchronized 3D and cross-section modes;
- stable camera presets;
- evidence layers;
- object and cell inspection;
- screenshot-ready deterministic views.

### Right evidence and metrics rail

Contains:

- pass/fail/warning summary;
- invariant violations;
- geometry/topology/material/performance metrics;
- failure-atlas links;
- selected sample/cell/feature data;
- reference-versus-candidate comparison.

### Bottom scenario timeline

Contains:

- ordered scenario steps;
- execution duration;
- changed bounds;
- ownership transactions;
- checkpoints;
- warnings and errors;
- ability to jump to captured evidence states.

## 6. Visual design direction

The interface should feel like a precise material-science and geometry instrument rather than a generic admin dashboard.

Principles:

- dark or neutral low-glare workspace around the viewport;
- restrained accent color for active evidence and selected state;
- high-contrast metric typography;
- open rails and dense lists rather than decorative card grids;
- consistent monospaced treatment for IDs, hashes, coordinates, and numeric values;
- visible status semantics without excessive badges;
- raw geometric layers as the primary visual identity;
- no art assets that obscure experimental evidence.

The design must remain readable on ordinary desktop browser sizes. Mobile is not a primary research target, but the page should fail gracefully rather than overflow unpredictably.

## 7. Research-state model

```ts
type LabState = {
  draftManifest: ExperimentManifest;
  activeRun: ExperimentRunState | null;
  reports: ExperimentReportSummary[];
  selectedReportId: string | null;
  selectedEvidenceStateId: string | null;
  visibleLayers: EvidenceLayerConfig[];
  viewport: ViewportState;
};
```

Completed reports are immutable. Changing parameters creates a draft for the next run.

## 8. Candidate interface

```ts
interface RepresentationCandidate {
  id: string;
  version: string;
  displayName: string;
  capabilities: CandidateCapability[];
  create(input: CandidateCreateInput): CandidateInstance;
}

interface CandidateInstance {
  readonly bounds: Bounds3;
  evaluateField?(point: Vec3): FieldSample;
  queryMaterial?(region: RegionQuery): MaterialSummary;
  applyStep(step: ScenarioStep, context: StepContext): StepResult;
  createEvidenceSnapshot(request: EvidenceRequest): EvidenceSnapshot;
  dispose(): void;
}
```

The interface will evolve. It should expose capability differences instead of forcing every candidate to implement fake equivalents.

## 9. Truth-model interface

```ts
interface TruthModel {
  id: string;
  signedDistance(point: Vec3): number;
  normal(point: Vec3): Vec3;
  materialAt(point: Vec3): MaterialSample;
  integrate(region: IntegrationRegion, options: IntegrationOptions): QuantityEstimate;
}
```

Initial implementation: analytic sphere with one solid material and empty exterior.

## 10. Experiment registry

Experiments are code-defined, versioned modules.

```ts
interface ExperimentDefinition {
  id: string;
  version: number;
  title: string;
  description: string;
  defaultManifest: ExperimentManifest;
  validate(manifest: ExperimentManifest): ValidationResult;
  run(context: ExperimentContext): Promise<ExperimentReport>;
}
```

Initial registry:

- `GEO-001` analytic sphere sampling;
- `GEO-002` great-circle closure;
- `GEO-003` local-frame round trip;
- `MAT-001` ownership-ledger transaction;
- placeholder manifests for later substrate experiments.

## 11. Evidence snapshot contract

Evidence snapshots should be backend-neutral.

```ts
type EvidenceSnapshot = {
  id: string;
  label: string;
  bounds: Bounds3;
  points?: Float32Array;
  pointScalars?: Float32Array;
  lineSegments?: Float32Array;
  trianglePositions?: Float32Array;
  triangleNormals?: Float32Array;
  triangleScalars?: Float32Array;
  metadata: Record<string, JsonValue>;
};
```

Later versions may add instancing, cells, volume textures, topology graphs, and compressed buffers.

## 12. First scaffold scope

The first runnable scaffold should implement:

1. React/Vite shell;
2. deterministic manifest and report types;
3. seeded RNG utility;
4. vector and analytic sphere utilities;
5. `GEO-001` sample generation and metrics;
6. viewport displaying truth sphere plus sample points and normal lines;
7. evidence-layer toggles;
8. metrics panel;
9. manifest JSON export;
10. unit tests for sphere field, normal, deterministic RNG, and report hashing;
11. CI build, typecheck, and test workflow.

It should not yet implement adaptive voxels, marching cubes, fracture, or terrain editing.

## 13. First scaffold success criteria

- application builds without runtime configuration;
- same manifest and seed produce the same CPU sample set and metric hash;
- truth sphere, samples, normals, and error scale are independently toggleable;
- report includes build version, parameters, metric values, and evidence descriptors;
- UI never treats Three.js objects as authoritative experiment data;
- core unit tests run without browser rendering;
- heavy-run cancellation path exists in the state model even if `GEO-001` finishes quickly;
- no hidden use of `Math.random()`;
- documentation and code agree on experiment ID and schema versions.

## 14. Deferred until after scaffold validation

- adaptive Cartesian field;
- surface extraction;
- Web Workers;
- BCC;
- persistent edits;
- feature constraints;
- exact structures;
- active matter;
- WebGPU;
- database or remote result storage;
- public-facing visual polish.

## 15. Development workflow

1. Read `AI_PROJECT_MEMORY.md` and foundation documents.
2. Implement one named experiment or infrastructure capability.
3. Add deterministic tests.
4. Run build, typecheck, and tests.
5. Run the experiment in the browser.
6. inspect final and raw evidence views;
7. export a report;
8. update failure atlas and decision log when evidence changes the model;
9. update project memory after significant architectural changes.

## 16. Non-negotiable UI behavior

- completed reports remain inspectable after parameter edits;
- error and cancellation states preserve available partial evidence;
- every displayed metric includes units or dimensionless meaning;
- pass/fail thresholds are visible;
- raw evidence is no more than one interaction away from final shading;
- seed and manifest hash are always visible for a selected report;
- no control is decorative or inert in a handed-off build.
