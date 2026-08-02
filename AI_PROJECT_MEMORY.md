# AI Project Memory — Planet Matter Lab

## Project identity

Planet Matter Lab is a web-first research project for globally curved, adaptive, editable planetary matter. It is separate from JES, although its results may influence JES or a later project beyond JES.

It is not Minecraft on a sphere. A voxel is not assumed to be a visible cube, fixed-size cell, or permanent authoritative unit of matter.

## Confirmed vision

- one real planet embedded in global three-dimensional space;
- no detectable seams, patch teleportation, special surface-grid poles, or stretched flat-map appearance;
- true volumetric matter supporting caves, tunnels, overhangs, smooth terrain, sharp cliffs, exact cuts, and angular forms;
- organic irregularity is welcome for natural matter;
- exact buildings, machines, vehicles, wheels, axles, and mechanisms remain independent of terrain-cell irregularity;
- planetary scale requires sparse, adaptive, procedural representation rather than uniform full-resolution storage;
- render and collision geometry are rebuildable projections, never world truth;
- matter may change representation while preserving quantity, composition, ownership, significant topology, persistent features, and relevant provenance;
- falsification precedes candidate promotion.

## Leading architecture hypothesis

Use a semantic matter contract above multiple bounded numerical representations. Exactly one representation owns each matter portion authoritatively. Representation transitions are explicit, versioned, recoverable transactions.

Natural static matter, stressed matter, coherent fragments, granular matter, fluids, settled matter, and exact structures may use different computational representations while preserving common semantic quantities.

## Core invariants

- mass and composition conservation within declared tolerances;
- exactly one authoritative owner per matter portion;
- significant topology and marked features survive save/load, refinement, coarsening, and representation changes;
- chunk, sector, worker, local-frame, and LOD boundaries do not change world meaning;
- rotated equivalent operations remain equivalent except for real gravity or material anisotropy;
- local edits do not require global reconstruction;
- reports are immutable and replayable from versioned manifests;
- experiment integrity and candidate quality are reported separately.

## Repository chain

- `research/foundation-v0`, draft PR #1;
- `lab/scaffold-v0`, draft PR #2;
- `lab/cartesian-baseline-v0`, draft PR #3;
- `lab/surface-reconstruction-v0`, draft PR #4;
- `lab/topology-boundaries-v0`, draft PR #5;
- active phase: `lab/independent-chunks-v0`.

GitHub is the authoritative repository interface. Git Diff Patcher Bridge / GDP is permanently prohibited.

## Evidence summary

### Analytic and ownership controls

- analytic sphere distance, normals, volume, and area;
- full great-circle closure;
- stable local tangent frames at planetary scale;
- single authoritative matter ownership;
- write-ahead crash recovery and idempotent transaction replay.

### Cartesian baseline

Visible exposed cube faces converge to the Cartesian anisotropic functional `∫(|nx|+|ny|+|nz|)dA`, not Euclidean area. For a sphere this is exactly 1.5 times Euclidean area. Permanent visible cubic terrain and exposed-face area are rejected. Cartesian sampling remains a possible hidden reference substrate.

### Surface reconstruction

Deterministic marching tetrahedra over a Cartesian vertex SDF reduces sphere area error from about 0.719% at 16 cells per axis to 0.080% at 48. Smooth reconstruction is retained as a rebuildable projection. Sharp rotated cubes still retain about 10.107% off-face-normal area at 48 cells, so ordinary reconstruction is insufficient for exact sharp features.

### Semantic topology

A closed two-manifold mesh may still represent the wrong material topology. In the current reference pair:

- spherical shells remain phase-stable through 1.75 cells of thickness, but fail in every tested phase at 1.5 cells;
- through-tunnels remain genus-one through 0.5 cells of radius, while 0.3-cell tunnels survive only in half the tested phases;
- the tested disconnected cavities remain separate through 0.6 cells;
- partitioning extraction over one shared global grid is triangle-identical, but does not prove independent chunk storage.

### Independent chunks

A 32³ uniform domain split into 64 independently allocated 8³ chunks reproduces the monolithic sphere exactly when:

- shared vertices are derived from integer global lattice coordinates;
- cell ownership is half-open;
- required boundary vertices are stored inclusively;
- every chunk replays the same semantic operation set;
- each cell is extracted exactly once.

`CHN-001` matches monolithic hash `d289fae4` and triangle count 15,540. `CHN-002`, a subtraction crossing the intersection of eight chunks, matches hash `ca1a40a3` and triangle count 16,404.

Fault injection confirms the checks are meaningful:

- one chunk missing the edit creates 30 boundary edges and a triangle delta of -150;
- one chunk drifting by 0.05 cell creates 156 boundary edges and a triangle delta of +24.

This validates a bounded uniform chunk-coordinate contract, not production streaming.

## Current candidate ranking

- semantic matter contract: leading architecture hypothesis;
- procedural base plus sparse, versioned local operations: leading static-world hypothesis;
- uniform Cartesian field: retained as correctness baseline and possible hidden substrate;
- visible cube boundary / exposed-face Euclidean geometry: rejected;
- smooth non-authoritative reconstruction: retained;
- ordinary Marching Tetrahedra for exact sharp or topology-critical features: insufficient;
- integer global lattice plus half-open chunk cell ownership: retained for uniform chunk research;
- persistent sharp/topological feature constraints: immediate major candidate;
- BCC: deferred until identical topology, reconstruction, and chunk metrics exist;
- global dynamic CVT/Voronoi storage: high-risk and demoted;
- exact solids and structural semantics: required separate construction representation.

## Current limitations

- uniform resolution only;
- all independent chunks currently use one analytic sampler implementation;
- no independently persisted halo values or version stamps;
- no asynchronous write races or publication ordering;
- no coarse-fine transition;
- extraction orientation still queries analytic gradients directly;
- heavy reference experiments run synchronously;
- rendered browser screenshot and interaction QA remain unverified because the available Chromium path hangs before executing the app.

## Immediate next order

1. finish and independently validate the independent-chunk phase;
2. add persisted halo/version contracts and stale-neighbor fault injection;
3. test a semantic edit exactly on a chunk boundary under asynchronous publication order;
4. build the first coarse-fine transition baseline;
5. place a thin topology-critical feature on that transition;
6. introduce a persistent feature/topology certificate;
7. move heavy suites behind Web Workers with progress, cancellation, and budgets;
8. compare BCC only after the same full evidence battery is available.

## Agent operating mode

The primary agent leads autonomously, challenges its own conclusions, and does not ask for choices that experiments can resolve. No candidate is promoted because it looks attractive. Raw cells, boundaries, anisotropy, topology, quantity balance, performance, and failure cases must remain visible.
