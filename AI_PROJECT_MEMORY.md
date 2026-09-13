# AI Project Memory — Planet Matter Lab v2

Date: 2026-09-13
Status: current

## Project identity

Planet Matter Lab is a separate web-first R&D project for globally curved, adaptive, editable planetary matter.

The target is one real three-dimensional planet with true volumetric topology, sparse planetary-scale representation, local editing, exact engineered geometry, and later multiple physical regimes.

It is not a spherical Minecraft clone and does not assume that any voxel, SDF, mesh, octree, tetrahedral mesh, CSG tree, BSP, particle system, or surface tiling is the single permanent representation of matter.

## Current phase

**Research reset v2 — pre-architecture, layer-separated comparative research.**

Do not continue the first research run as if its architecture had been accepted.

Read first:

1. `docs/RESEARCH_CHARTER_V2.md`
2. `docs/TOURNAMENT_0_FOUNDATION.md`
3. `docs/TOURNAMENT_0_FOUNDATION_OUTCOME.md`
4. `docs/TRACK_C_PROJECTION_RESEARCH.md`
5. `docs/LEGACY_RETENTION_MANIFEST.md`
6. `README.md`

## Why the reset happened

The first run produced substantial bounded evidence but invested too deeply in one lineage before comparing enough competing approaches:

`Cartesian scalar field -> Marching Tetrahedra -> chunks -> coarse/fine transition -> custom transition slab -> feature certificates -> feature-constrained tetrahedral clipping`

The Owner's hands-on experience with early laboratories was also too raw. Later Foundation Grounding fixed important state/evidence problems, but it did not prove that the narrowed architecture was the right global direction.

The first run is preserved intact at:

- branch `archive/first-research-run-2026-08-03`
- tip `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`

Treat it as evidence and donor material, not current architecture.

All first-run draft PRs `#1..#14` are closed. Their commits/evidence remain recoverable through the archive lineage.

## Current strongest meta-hypothesis

A common semantic matter contract above multiple computational representations is the leading **meta-hypothesis**, not an accepted design.

Possible future roles may include different representations for dormant matter, locally resolved static matter, exact authored features, render/collision projections, coherent dynamic fragments, granular matter, and fluids.

No representation should inherit authority over all roles merely because it is convenient for one role.

## Critical methodological rule

Do not run one mixed tournament across methods from different abstraction layers.

Dual Contouring, OpenVDB, SVDAGs, BSP solids, transition cells, and tetrahedral cut cells are not automatically head-to-head alternatives. They may solve different parts of a representation stack.

Research is separated into layer-specific tracks:

- **Track A — authoritative solid / matter semantics**;
- **Track B — sparse spatial storage / indexing**;
- **Track C — surface / boundary projection**;
- **Track D — adaptivity and representation interfaces**;
- **Track E — global planetary coordinates and partitioning**;
- **Track F — dynamic matter regimes**, later.

Only after useful candidates are understood within their own layer should composed stacks be compared.

## Tournament 0 foundation state

The bounded neutral T0.0 foundation and unlike A0/B0 pilots are now **accepted into `main`** through PR `#17`.

Merge commit:

- `a9829514f5eb94ba697c3778e879056cb79c6d8c`

Core evidence:

- core tests: `16/16` pass;
- syntax gate: `16` modules pass;
- deterministic foundation sweep: `56` runs;
- canonical report hash: `fec92d0d`;
- published implementation was audited blob-for-blob against the locally tested snapshot;
- the neutral harness supports unlike authority and storage pilots without forcing a universal voxel/chunk/mesh interface.

Browser-rendered verification remains **open debt** because the available execution environment blocks local Chromium navigation, lacks installed Firefox/WebKit binaries, and could not download them. This is not a product pass or product failure.

Important evidence-dimension rule:

- browser verification blocks claims about browser UI quality, rendered interaction, and Owner delivery;
- it does **not** invalidate independently core-verified non-rendered research results.

The old `research/tournament-0-foundation` branch is no longer current truth after the merge; it may remain only because branch-ref deletion is not exposed by the available connector.

## Track C current research decision

Track C surface projection must compare **information contracts before algorithms**.

The initial lanes are:

- `C0-S` — scalar-only;
- `C0-H` — scalar/sign information plus Hermite intersections/normals, with numeric and oracle sources distinguished;
- `C0-E` — explicit exact feature primitives/IDs/incidences.

A method using richer input information cannot be declared globally superior to a scalar-only method without accounting for that information privilege.

Current candidate decisions:

- corrected **MC33**: primary scalar scientific control because it targets topology of the trilinear interpolant;
- **Marching Tetrahedra**: secondary/legacy scalar control, not canonical scalar-grid truth extractor because tetrahedralization changes interpolation semantics;
- bounded uniform **Manifold-Dual-Contouring-style** specimen: first Hermite-aware candidate;
- **Dual Marching Cubes**: serious later candidate, especially for adaptivity;
- legacy feature-constrained tetrahedral clipping: exact-feature donor for C0-E, not architecture;
- FlexiCubes: watchlist, not foundational because its primary problem is differentiable optimization;
- Neural Dual Contouring: excluded from foundational causal research;
- adaptive LOD: deferred until uniform projection semantics are understood.

Important kill probe: do not assume one surface component, one minimizer, or one sharp feature per spatial cell.

See `docs/TRACK_C_PROJECTION_RESEARCH.md`.

## Legacy findings worth retaining

Bounded evidence from the first run supports the following statements:

- visible Cartesian cube surfaces are anisotropic and are not Euclidean surface geometry;
- hidden scalar fields can reconstruct smooth surfaces well in bounded cases;
- closed/manifold mesh does not prove semantic topology;
- exact shared fine/coarse scalar samples do not guarantee a valid adaptive surface;
- planar cover geometry can hide cracks while introducing severe tangent/normal error;
- a finite transition volume can work for one bounded 2:1 family, but is not accepted as the preferred global strategy;
- scalar-only extraction loses exact authored sharp-feature identity;
- draft, applied state, scientific evidence, and view state need explicit ownership;
- persistent plane/crease identity can survive independently from current sampling in bounded experiments;
- legacy exact feature-constrained tetrahedral clipping is a serious donor candidate, but adaptive compatibility and lifecycle remain unproven.

## Non-assumptions

Do NOT silently assume:

- Cartesian SDF/narrow-band storage is authoritative matter;
- Marching Tetrahedra is the primary extractor;
- the custom transition slab is the chosen adaptive seam solution;
- the v0 feature-certificate schema is canonical;
- first-run chunk/publication contracts are production architecture;
- OpenVDB, SVO, or SVDAG storage determines visible surface geometry;
- a surface extractor owns matter semantics;
- one spatial partition should own storage, LOD, rendering, collision, physics, and global planet topology simultaneously.

## Research discipline

Always separate:

- authoritative/semantic state;
- spatial storage/indexing;
- geometric boundary representation;
- render projection;
- collision/physics projection;
- LOD/streaming;
- global planetary coordinates;
- dynamic-regime representation.

For Track C specifically, every run must record what information the extractor was allowed to consume.

Use bounded claim language. A passing local experiment does not become architecture without comparative evidence appropriate to its layer.

Owner testing should be used when Owner judgement or experience provides unique evidence. Do not use the Owner as routine QA that can be automated or inspected independently.

## Repository workflow

- `main` is current accepted research truth.
- Research branches are short-lived and question-scoped.
- Completed evidence is consolidated back into `main` only after its stated gates are met.
- The first run remains read-only in the archive branch.
- Historical research branches may remain visible until a safe branch-delete interface is available; they are not current truth.
- Do not re-enable automatic GitHub-hosted CI without explicit cost/cadence review.

## Next action

Do not implement adaptive LOD.

Design and then implement the smallest bounded **uniform Track C C0-S/C0-H experiment** with explicit information-contract provenance: corrected MC33 scalar control, Marching Tetrahedra secondary cross-check if it adds cheap falsification value, and a bounded Manifold-DC-style Hermite candidate.

First ground the exact experiment contract and reference implementation provenance. Only after uniform projection semantics are understood should C0-E or Track D begin.
