# AI Project Memory — Planet Matter Lab

## Project identity

Planet Matter Lab is a web-first research project for a globally curved, adaptive, editable planetary matter system. It is a separate experimental project, not JES itself, although its results may influence JES or a later project beyond JES.

The project does not aim to build Minecraft on a sphere and does not assume that a voxel is a visible cube, fixed-size cell, or permanent authoritative representation.

## Confirmed vision

- one real, globally curved planet in three-dimensional space;
- no detectable world seams, patch teleportation, special surface-grid poles, or stretched flat-map appearance;
- true volumetric matter supporting caves, tunnels, overhangs, cuts, smooth hills, sharp cliffs, and angular forms;
- organic irregularity is welcome in natural matter;
- exact buildings, machines, vehicles, wheels, axles, and mechanisms must remain independent of terrain-cell irregularity;
- planetary scale requires sparse, adaptive, procedural representation rather than uniform full-resolution storage;
- render and collision geometry are rebuildable projections, not world truth;
- matter may change representation while preserving quantity, composition, ownership, significant topology, persistent features, and relevant provenance;
- multi-iteration falsification comes before choosing a final representation.

## Leading architecture hypothesis

Use a common semantic matter contract above multiple bounded representations. A matter portion may transition between procedural dormant matter, locally resolved static matter, stressed matter, coherent fragments, granular matter, fluids, settling matter, and exact structures.

Exactly one representation owns a matter portion authoritatively at a time. Transitions are explicit transactions with invariant checks.

## Core invariants

- mass and composition conservation within visible tolerances;
- exactly one authoritative owner per matter portion;
- significant topology and marked features survive save/load, refinement, coarsening, and representation changes;
- chunk, sector, worker, local-frame, and LOD boundaries do not affect world meaning;
- rotated equivalent operations remain equivalent except for real gravity or material anisotropy;
- local edits do not require global reconstruction;
- completed reports remain immutable and replayable from versioned manifests.

## Candidate ranking

- semantic matter contract: leading architecture hypothesis;
- procedural base plus sparse deltas: leading static-world hypothesis;
- adaptive Cartesian field: first correctness baseline, not assumed winner;
- BCC: first regular non-cubic comparison after shared orientation metrics;
- persistent feature constraints: promising but must remain sparse;
- global CVT/Voronoi storage: high-risk and currently demoted;
- tetrahedral, particle, particle-grid, and Voronoi methods: bounded active-state candidates;
- exact solids and structural semantics: required separate construction representation.

## Repository state

- repository: `Jozzpoly/planet-matter-lab`;
- default branch: `main`;
- formal foundation: `research/foundation-v0`, draft PR #1;
- active laboratory: `lab/scaffold-v0`, draft PR #2;
- GitHub is the authoritative repository interface;
- significant evidence must update the failure atlas and decision log.

## Implemented experiments

### GEO-001@1 — Analytic sphere sampling

Deterministic inside/outside samples, signed-distance and normal error, analytic volume/area, evidence layers, stable manifest hash, and JSON report export.

### GEO-002@1 — Great-circle closure

Repeated Rodrigues rotation around an arbitrary normalized axis completes a full orbit. The report measures closure error, radial drift, numerical polyline length, analytic circumference, and relative length error.

### GEO-003@1 — Local-frame round trip

Stable tangent frames choose a least-aligned reference axis rather than a privileged planetary pole. Tests cover all six principal poles, random global locations, orthogonality, right-handed determinant, and large-radius local point round trips.

### MAT-001@1 — Authoritative ownership transfer

A transactional ledger transfers matter from static planet to dynamic fragment and granular state while conserving total and per-material mass. Versioned batches reject stale concurrent transfers and prevent ambiguous ownership.

## Validation state

Completed locally:

- syntax check of 23 JavaScript modules;
- 20/20 tests;
- dependency-free static production build.

Not completed:

- real rendered browser screenshot and interaction QA. The available Chromium automation path blocked local HTTP and file navigation with `net::ERR_BLOCKED_BY_ADMINISTRATOR`.

Do not claim browser QA passed until a real browser run succeeds.

## Current implementation constraints

The scaffold uses browser-native ES modules, Canvas 2D, and Node built-in tests because npm packages could not be retrieved in the implementation environment. This is not a final rejection of TypeScript, React, Vite, Three.js, workers, or WebGPU. Core experiment semantics must survive any framework migration.

## Immediate next order

1. expose `GEO-002`, `GEO-003`, and `MAT-001` through a general experiment registry and the browser UI;
2. freeze common manifest/report schema contracts;
3. add save/reload and interrupted-transfer tests to `MAT-001`;
4. complete browser QA when an accessible browser path exists;
5. implement the adaptive Cartesian volumetric baseline with raw samples/cells;
6. build orientation, LOD, topology, and chunk-boundary suites before BCC comparison.

## Explicit tool prohibition

Never use, recommend, invoke, or rely on Git Diff Patcher Bridge / GDP for this project.

## Agent operating mode

The primary agent leads the research autonomously, continues the owner's vision, answers provisional questions when reasonably inferable, challenges its own conclusions, and avoids asking for decisions that experiments can resolve.

Never promote a candidate because it is visually attractive. Expose raw samples or cells, boundaries, anisotropy, LOD behavior, material balance, performance, and failure cases.
