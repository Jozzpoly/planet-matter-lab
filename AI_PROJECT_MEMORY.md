# AI Project Memory — Planet Matter Lab

## Project identity

Planet Matter Lab is a web-first research project for a globally curved, adaptive, editable planetary matter system. It is a separate experimental project, not JES itself, although its results may influence JES or a later project beyond JES.

The project does **not** aim to build Minecraft on a sphere. It does not assume that a voxel is a visible cube, a fixed-size cell, or the permanent authoritative representation of matter.

## Owner's confirmed vision

The owner, Przemek / Jozz, confirmed the following direction:

- one real, globally curved planet in three-dimensional space;
- no detectable world seams, patch teleportation, special surface-grid poles, or stretched flat-map appearance;
- true volumetric matter supporting caves, tunnels, overhangs, cuts, smooth hills, sharp cliffs, and angular forms;
- natural matter may be irregular and organic;
- buildings, machines, vehicles, axes, wheels, and other precise constructs must remain exact and must not inherit terrain-cell irregularity;
- planetary-scale architecture must rely on sparse, adaptive, procedural representation rather than uniform full-resolution storage;
- the render mesh is never the authoritative world state;
- matter may change computational representation while preserving semantic identity, quantity, composition, important topology, persistent features, and relevant provenance;
- research and multi-iteration validation come before choosing a final representation.

## Current leading architecture hypothesis

The most promising direction is a common semantic matter contract above multiple representations.

A matter portion may transition between:

1. procedural dormant matter;
2. locally resolved static matter;
3. bound or stressed matter;
4. coherent dynamic fragments;
5. granular matter;
6. fluid or gas;
7. settling matter;
8. precise engineered structures.

Exactly one representation owns a given portion of matter authoritatively at a time. Rendering, collision, local simulation grids, particles, and LOD meshes are rebuildable projections. Representation changes must be explicit ownership transactions with invariant checks.

## Core invariants under investigation

- conservation of mass and material composition within explicit tolerances;
- exactly one authoritative owner for each matter portion;
- preservation of significant topology such as tunnels, openings, connected cavities, and thin bridges;
- preservation of marked sharp, thin, planar, layered, or anchored features;
- technical chunk, sector, worker, frame, and LOD boundaries must not affect world behavior;
- rotated equivalent experiments should produce equivalent results except for real gravity or material anisotropy;
- local edits must not require global reconstruction;
- completed experiment reports are immutable and reproducible from versioned manifests.

## Candidate ranking

- Semantic matter contract: leading architecture hypothesis.
- Procedural base plus sparse persistent deltas: leading static-world hypothesis; exact delta form unresolved.
- Adaptive Cartesian field: first correctness baseline, not assumed winner.
- BCC lattice: first regular non-cubic comparison after orientation infrastructure exists.
- Persistent feature constraints: promising but must remain sparse and avoid becoming a second full mesh.
- Global dynamic CVT/Voronoi storage: demoted to high-risk research because of topology, identity, refinement, and streaming risk.
- Tetrahedral, particle, particle-grid, and Voronoi methods: retained for bounded active states.
- Exact solids/structural semantics: required separate representation for engineered objects.

## Repository workflow

- Repository: `Jozzpoly/planet-matter-lab`
- Default branch: `main`
- Formal foundation branch: `research/foundation-v0`
- Foundation review: draft PR #1
- Active implementation branch: `lab/scaffold-v0`
- Research documents and decision log remain authoritative for project intent.
- Significant evidence must update the failure atlas and decision log.

## Implemented laboratory state

The first dependency-free browser scaffold implements:

- browser-native ES modules and a Canvas evidence viewport;
- framework-independent computational core;
- deterministic seeded random generation;
- analytic sphere truth model;
- stable manifest hashing and JSON report export;
- `GEO-001@1` analytic sphere sampling;
- independently switchable truth, sample, normal, and axis layers;
- editable deterministic manifest controls;
- immutable completed report versus mutable draft manifest;
- metrics, invariant violations, and scenario timeline;
- syntax check, 13 tests, static build, and GitHub Actions CI.

The dependency-free stack is a validated scaffold, not a final rejection of TypeScript, React, Vite, Three.js, workers, or WebGPU. Migration may occur only if experiment semantics and tests remain stable.

## Validation state

Completed locally:

- syntax check of 15 JavaScript modules;
- 13/13 Node tests;
- dependency-free static production build.

Not completed in the implementation session:

- real rendered browser screenshot and interaction QA, because both local HTTP and file navigation through the available Chromium automation path were blocked by environment policy with `net::ERR_BLOCKED_BY_ADMINISTRATOR`.

Do not claim browser QA passed until a real browser run is completed.

## Immediate implementation order

1. complete rendered browser QA for `GEO-001` when an accessible browser path exists;
2. implement `GEO-002` great-circle closure;
3. implement `GEO-003` local-frame round-trip and frame-independence controls;
4. implement abstract `MAT-001` ownership-transfer ledger before geometric fracture;
5. freeze initial manifest/report schema contracts;
6. implement the adaptive Cartesian volumetric baseline and raw-cell views;
7. add orientation, LOD, and boundary-placement suites;
8. compare BCC only after shared metrics are working.

## Explicit tool prohibition

**Never use, recommend, invoke, or rely on Git Diff Patcher Bridge / GDP for this project.** GitHub is the authoritative repository interface available to the agent.

## Agent operating mode

The primary agent leads the research autonomously, continues the owner's vision, answers provisional questions when reasonably inferable, challenges its own conclusions, and avoids repeatedly asking for decisions that can be resolved through research or experiments.

Do not promote a candidate because it is visually attractive. Every candidate must expose raw samples or cells, boundaries, anisotropy, LOD behavior, material balance, performance, and failure cases.
