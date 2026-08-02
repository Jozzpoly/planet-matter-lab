# AI Project Memory — Planet Matter Lab

## Project identity

Planet Matter Lab is a web-first research project for a globally curved, adaptive, editable planetary matter system. It is separate from JES, although its results may influence JES or a later project beyond JES.

The project does not aim to build Minecraft on a sphere and does not assume that a voxel is a visible cube, fixed-size cell, or permanent authoritative representation.

## Confirmed vision

- one real, globally curved planet in three-dimensional space;
- no detectable seams, patch teleportation, special surface-grid poles, or stretched flat-map appearance;
- true volumetric matter supporting caves, tunnels, overhangs, smooth hills, sharp cliffs, exact cuts, and angular forms;
- organic irregularity is welcome in natural matter;
- exact buildings, machines, vehicles, wheels, axles, and mechanisms remain independent of terrain-cell irregularity;
- planetary scale requires sparse, adaptive, procedural representation rather than uniform full-resolution storage;
- render and collision geometry are rebuildable projections, not world truth;
- matter may change representation while preserving quantity, composition, ownership, significant topology, persistent features, and relevant provenance;
- multi-iteration falsification comes before selecting a final representation.

## Leading architecture hypothesis

Use a common semantic matter contract above multiple bounded representations. Exactly one representation owns a matter portion authoritatively at a time. Transitions are explicit, versioned, recoverable transactions with invariant checks.

Natural static matter, stressed matter, coherent fragments, granular matter, fluids, settled matter, and exact engineered structures may use different numerical representations while preserving common semantic quantities.

## Core invariants

- mass and composition conservation within declared tolerances;
- exactly one authoritative owner per matter portion;
- significant topology and marked features survive save/load, refinement, coarsening, and representation changes;
- chunk, sector, worker, local-frame, and LOD boundaries do not change world meaning;
- rotated equivalent operations remain equivalent except for real gravity or material anisotropy;
- local edits do not require global reconstruction;
- completed reports remain immutable and replayable from versioned manifests;
- experiment integrity and candidate quality are reported separately.

## Repository state

- repository: `Jozzpoly/planet-matter-lab`;
- default branch: `main`;
- formal foundation: `research/foundation-v0`, draft PR #1;
- analytic/control scaffold: `lab/scaffold-v0`, draft PR #2;
- Cartesian volumetric phase: `lab/cartesian-baseline-v0`, draft PR #3;
- active surface phase: `lab/surface-reconstruction-v0`;
- GitHub is the authoritative repository interface;
- Git Diff Patcher Bridge / GDP is permanently prohibited.

## Implemented control experiments

- `GEO-001@1`: analytic sphere signed distance, normals, volume, area, deterministic evidence;
- `GEO-002@1`: great-circle closure and radial drift;
- `GEO-003@1`: stable tangent frames and Earth-scale local/global round trips;
- `MAT-001@1`: versioned authoritative ownership transfer;
- `MAT-002@1`: write-ahead transaction journal, crash failpoints, state export/reload, idempotent recovery, and explicit abort of prepared-only intent.

## Implemented Cartesian experiments

### CAR-001@1 — sphere occupancy and grid phase

A uniform cubic cell-center field samples an analytic sphere, exposes real cells and chunk lines, measures volume, boundary depth, phase sensitivity, Euclidean surface error, and error against the Cartesian anisotropic surface functional.

### CAR-002@1 — rotated sharp-cube anisotropy

The same exact cube is rotated through a deterministic orientation suite. The report measures orientation-dependent volume, exposed-face area, and convergence toward the analytic Cartesian `L1` surface functional.

### Deterministic resolution sweep

`npm run results:cartesian` generates nine sphere resolutions and seven rotated-cube resolutions in JSON, canonical JSON, and Markdown.

Key evidence:

- sphere volume error is usually small but non-monotonic with resolution and grid phase;
- naïve exposed-face sphere area remains about 48.5%–55.2% above Euclidean area;
- the same measurements approach the predicted Cartesian `L1` surface functional, which equals `1.5 ×` Euclidean area for a sphere;
- rotated-cube Euclidean surface error remains about 41.8%–48.9%;
- surface orientation spread remains about 37.5%–50.0%;
- resolution alone does not remove cubic directional bias.

## Implemented surface-reconstruction experiments

### SUR-001@1 — smooth sphere reconstruction

A Cartesian vertex SDF is reconstructed through deterministic marching tetrahedra. Across 16–48 cells per axis, sphere surface-area error falls from about 0.719% to 0.080%, volume error from 1.396% to 0.155%, and mean normal error from 2.702° to 0.895°. Every tested mesh has zero boundary and non-manifold edges.

### SUR-002@1 — sharp rotated cube

Global area, volume, and orientation metrics improve dramatically relative to exposed blocks. However, the area whose normal is more than 10° from every exact cube face normal remains about 10.107% at 48 cells per axis. Ordinary smooth reconstruction therefore does not preserve exact sharp features.

### Surface sweep decision

- non-authoritative smooth reconstruction over Cartesian samples: retained;
- Marching Tetrahedra as complete sharp/feature representation: rejected;
- feature-preserving reconstruction, thin topology, chunk independence, and adaptive transitions: immediate gates.

## Current candidate ranking

- semantic matter contract: leading architecture hypothesis;
- procedural base plus sparse persistent deltas: leading static-world hypothesis;
- uniform Cartesian occupancy: retained as first correctness baseline and possible hidden substrate;
- visible permanent cube boundary / exposed-face Euclidean surface: rejected;
- smooth non-authoritative reconstruction over Cartesian samples: validated as a useful projection baseline;
- ordinary Marching Tetrahedra for exact sharp features: insufficient;
- feature-preserving and topology-preserving reconstruction: immediate next research gate;
- BCC: retained as first regular non-cubic comparison after shared reconstruction and orientation metrics;
- global dynamic CVT/Voronoi storage: high-risk and demoted;
- tetrahedral, particle, particle-grid, and Voronoi methods: bounded active-state candidates;
- exact solids and structural semantics: required separate construction representation.

## Validation state

Latest local validation for the surface phase:

- syntax check of 51 JavaScript modules;
- 53/53 tests passed, including all prior scaffold and Cartesian tests;
- deterministic Cartesian and surface result generation passed;
- dependency-free static production build passed.

Rendered browser screenshot and interaction QA remain unverified. The available Chromium executable hangs even on a trivial data URL and cannot reach the local server. Do not claim browser QA passed until a working browser path exists.

## Current implementation constraints

The laboratory uses browser-native ES modules, Canvas 2D, typed arrays, and Node built-in tests because package retrieval was unavailable. This is not a rejection of TypeScript, React, Vite, Three.js, workers, or WebGPU. Core experiment IDs, schemas, deterministic behavior, and evidence must survive any framework migration.

The current synchronous reference experiments may block the browser at large resolutions. Worker execution, progress, cancellation, and hard budgets are required before heavy interactive suites are promoted.

## Immediate next order

1. commit and review the surface-reconstruction evidence as its own phase;
2. implement thin-wall, narrow-tunnel, disconnected-cavity, and sharp-wedge truth scenes;
3. measure topology, feature erosion, and chunk-boundary independence;
4. implement a feature-preserving reconstruction baseline;
5. move heavy extraction behind workers with progress, cancellation, and budgets;
6. compare BCC only after identical reconstruction and topology metrics exist;
7. keep static-delta representation and structure–terrain interaction as separate unresolved programs.

## Agent operating mode

The primary agent leads autonomously, challenges its own conclusions, and does not ask for choices that experiments can resolve. No candidate is promoted because it looks attractive. Raw samples/cells, boundaries, anisotropy, LOD behavior, quantity balance, performance, and failure cases must remain visible.
