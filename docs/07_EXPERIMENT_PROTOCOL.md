# Experiment Protocol

Status: foundation v0.1

Planet Matter Lab is an evidence-producing instrument. Every serious result must be reproducible from a versioned scenario definition and must expose raw representation data alongside final rendering.

## 1. Experiment identity

Every experiment has a stable identifier and explicit version.

Examples:

- `GEO-001@1` — analytic sphere sampling;
- `ORI-001@1` — rotated equivalent cut;
- `LOD-001@1` — narrow tunnel preservation;
- `MAT-001@1` — mass transfer ledger;
- `STR-001@1` — exact slab on terrain;
- `PERF-001@1` — local edit scaling.

Changing test meaning, metric definitions, truth model, or pass criteria increments the experiment version.

## 2. Experiment classes

### Truth comparison

A candidate is compared with an analytic or high-resolution reference.

### Equivalence comparison

Several transformed versions of the same scenario are aligned and compared, such as rotated or translated experiments.

### Lifecycle test

State passes through refine, edit, save, load, coarsen, activate, detach, settle, or reintegrate steps.

### Boundary attack

The scenario is deliberately placed across chunk, worker, frame, material, or LOD boundaries.

### Scaling test

Problem size, planet radius, resolution, edit count, or active-region count is varied systematically.

### Failure-injection test

An operation is cancelled, interrupted, partially committed, or reloaded to validate ownership and recovery.

## 3. Scale classification

Every run declares:

- `topology-amplifying`;
- `local-use`;
- `cross-scale`.

The report also includes dimensionless ratios, especially:

```text
feature_size / planet_radius
cell_size / feature_size
edit_radius / chunk_size
active_region_size / planet_radius
```

These ratios prevent misleading comparisons between tiny control planets and realistic-scale local scenes.

## 4. Determinism requirements

Every stochastic process must use an explicit seeded generator supplied by the experiment runtime.

Forbidden:

- direct use of `Math.random()` in research algorithms;
- timestamps as hidden seeds;
- iteration order dependent on object-map implementation details when it changes results;
- unrecorded GPU-only random generation.

Determinism target:

- bitwise reproducibility for the CPU reference backend where practical;
- tolerance-based reproducibility across browsers, workers, and GPU backends;
- explicit backend and environment metadata in reports.

## 5. Canonical manifest

Each experiment is defined by a JSON-serializable manifest.

```ts
interface ExperimentManifest {
  schemaVersion: number;
  experimentId: string;
  experimentVersion: number;
  title: string;
  candidateId: string;
  candidateVersion: string;
  seed: string;
  scaleClass: 'topology-amplifying' | 'local-use' | 'cross-scale';
  parameters: Record<string, JsonValue>;
  scenarioSteps: ScenarioStep[];
  requestedMetrics: string[];
  requestedEvidenceViews: string[];
  tolerances: Record<string, number>;
}
```

The manifest must contain everything required to replay the authoritative scenario, excluding large optional cached artifacts.

## 6. Scenario steps

Scenarios are explicit command sequences, not hidden UI gestures.

Initial command vocabulary:

- `createTruthBody`;
- `createCandidateRepresentation`;
- `refineRegion`;
- `coarsenRegion`;
- `addMaterial`;
- `removeMaterial`;
- `applyImplicitOperation`;
- `markPersistentFeature`;
- `translateScenario`;
- `rotateScenario`;
- `moveAcrossFrame`;
- `saveCheckpoint`;
- `reloadCheckpoint`;
- `extractMatter`;
- `transferOwnership`;
- `settleMatter`;
- `measure`;
- `captureEvidenceState`.

Every command records start time, completion state, changed region bounds, invalidated projections, and any invariant violations.

## 7. Required run metadata

Each result records:

- repository commit or build identifier;
- experiment manifest hash;
- browser name and version when available;
- operating platform when available;
- execution backend: CPU, worker CPU, WebGL, WebGPU;
- numeric precision and relevant tolerances;
- viewport and render settings for visual evidence;
- elapsed wall time and algorithm timing;
- peak owned typed-array bytes estimated by the runtime;
- warnings, cancellations, and fallback paths.

## 8. Metrics

Metrics are grouped so one average cannot hide a catastrophic local failure.

### Geometry metrics

- signed field error;
- surface point distance;
- normal-angle error;
- enclosed-volume error;
- sharp-feature displacement;
- thin-feature survival;
- tunnel radius and cross-section error;
- boundary continuity error.

### Topology metrics

- connected component count;
- cavity count where tractable;
- tunnel/opening survival flags;
- declared feature connectivity;
- solid/void bridge survival;
- topological event log.

### Material metrics

- total mass error;
- per-material mass error;
- composition error;
- porosity summary;
- ownership cardinality violations;
- unowned quantity;
- duplicated quantity.

### Orientation metrics

- aligned shape difference across rotations;
- directional roughness distribution;
- neighbor-direction histogram;
- fracture or erosion direction histogram;
- worst-orientation deviation.

### Performance metrics

- initialization time;
- local edit time;
- invalidated region volume;
- remesh time;
- serialization size and time;
- worker transfer bytes;
- estimated peak memory;
- long main-thread tasks;
- frame-time disruption.

### Reproducibility metrics

- result hash for canonical arrays;
- tolerance-normalized metric delta;
- topology equality flags;
- backend divergence report.

## 9. Mandatory evidence views

Every visual candidate must support relevant subsets of:

1. final shaded surface;
2. wireframe surface;
3. raw samples;
4. actual cells or basis domains;
5. neighbor connections;
6. chunk and sector boundaries;
7. LOD level boundaries;
8. cross-section slice;
9. material composition slice;
10. error heat field;
11. persistent features;
12. ownership overlay;
13. invalidated region overlay;
14. timing and memory panel;
15. analytic truth overlay.

The application must make it easy to switch from beauty to evidence without rebuilding the scenario.

## 10. Report shape

```ts
interface ExperimentReport {
  schemaVersion: number;
  manifest: ExperimentManifest;
  manifestHash: string;
  build: BuildMetadata;
  startedAt: string;
  durationMs: number;
  status: 'pass' | 'fail' | 'warning' | 'cancelled' | 'error';
  metrics: Record<string, MetricResult>;
  invariantViolations: InvariantViolation[];
  failures: FailureReference[];
  stepResults: StepResult[];
  evidenceStates: EvidenceStateDescriptor[];
  notes: string[];
}
```

Pass/fail is experiment-specific. The raw metric values remain available even when the run passes.

## 11. URL replay contract

Small manifests should be serializable into or referenced by a URL.

Example conceptual route:

```text
/lab?experiment=ORI-001@1&candidate=cartesian-field@0.1&seed=142&preset=thin-tunnel
```

Large manifests may be imported as JSON, but the application should always display a compact replay identifier and manifest hash.

## 12. Reference hierarchy

Comparisons use the clearest available reference.

1. analytic truth;
2. exact constructive geometry;
3. deliberately over-resolved CPU reference;
4. validated previous candidate;
5. cross-candidate comparison without declaring either truth.

A render mesh is never accepted as truth merely because it looks smooth.

## 13. Rotation suite

The standard orientation set begins with:

- principal axes;
- face diagonals;
- body diagonals;
- several deterministic irrational-looking directions;
- a seeded uniform direction set for larger suites.

Each rotated scenario is transformed back to a common reference frame before comparison.

The report includes average, percentile, and worst-case errors. Worst-case failures may disqualify a candidate even when the average is good.

## 14. Boundary-placement suite

The same scenario is placed:

- centered inside a chunk;
- crossing one face;
- crossing one edge;
- crossing one corner;
- crossing an LOD transition;
- crossing active/inactive ownership boundaries;
- crossing a local-frame transition.

Results are transformed into a common frame and compared.

## 15. Lifecycle suite

Standard lifecycle:

```text
create
→ refine
→ edit
→ measure
→ save
→ unload
→ reload
→ coarsen
→ refine again
→ measure
```

Extended matter lifecycle:

```text
static
→ stressed
→ detach
→ fragment or granularize
→ settle
→ integrate
→ unload/reload
→ reactivate
```

Each arrow is an audited ownership transaction.

## 16. Cancellation and failure injection

Long operations must accept cancellation.

The test runtime should be able to stop after:

- destination allocation;
- partial generation;
- pre-commit validation;
- ownership commit;
- source cleanup;
- projection rebuild.

On reload, the system must either recover the prior committed state or complete a logged transaction. Silent partial authority is invalid.

## 17. Browser performance rules

- Heavy research computation should run in workers once the reference path is validated.
- Main-thread tasks above the declared responsiveness budget are reported.
- Typed arrays are preferred for dense numerical data.
- Ownership of buffers must be explicit when transferred to workers.
- Experiments must expose cancellation and progress.
- The UI must remain able to export partial failure evidence after an algorithm error where possible.

## 18. Initial mandatory experiment set

### Foundation geometry

- `GEO-001` analytic sphere field and normal accuracy;
- `GEO-002` great-circle closure;
- `GEO-003` local-frame round trip;
- `GEO-004` sector translation invariance.

### Static substrate baseline

- `SDF-001` sphere reconstruction at several resolutions;
- `SDF-002` smooth hill and sharp plane;
- `SDF-003` tunnel and cavity;
- `ORI-001` rotated cut suite;
- `LOD-001` thin solid and thin void ladder;
- `BND-001` chunk-boundary placement suite.

### Matter semantics

- `MAT-001` abstract ownership transfer without geometry;
- `MAT-002` analytic extraction volume balance;
- `MAT-003` save/load ownership recovery.

### Scale

- `SCL-001` fixed local edit across growing world extent;
- `SCL-002` fixed feature across changing planet radius;
- `MEM-001` representation memory accounting.

## 19. Promotion gate for a candidate

A candidate cannot be promoted based on one experiment family. It must demonstrate:

- reproducibility;
- raw evidence modes;
- bounded local edit cost;
- orientation results;
- boundary placement results;
- topology and feature behavior;
- memory model;
- explicit known failure envelope;
- a plausible ownership role within the larger architecture.
