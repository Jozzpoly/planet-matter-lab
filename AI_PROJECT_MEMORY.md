# AI Project Memory — Planet Matter Lab v2

Date: 2026-09-13
Status: current

## Project identity

Planet Matter Lab is a separate web-first R&D project for globally curved, adaptive, editable planetary matter.

The target is one real three-dimensional planet with true volumetric topology, sparse planetary-scale representation, local editing, exact engineered geometry, and later multiple physical regimes.

It is not a spherical Minecraft clone and does not assume that any voxel, SDF, mesh, octree, tetrahedral mesh, CSG tree, BSP, particle system, or surface tiling is the single permanent representation of matter.

## Current phase

**Research reset v2 — pre-architecture.**

Do not continue the first research run as if its architecture had been accepted.

Read first:

1. `docs/RESEARCH_CHARTER_V2.md`
2. `docs/LEGACY_RETENTION_MANIFEST.md`
3. `README.md`

## Why the reset happened

The first run produced substantial bounded evidence but invested too deeply in one lineage before comparing enough competing approaches:

`Cartesian scalar field -> Marching Tetrahedra -> chunks -> coarse/fine transition -> custom transition slab -> feature certificates -> feature-constrained tetrahedral clipping`

The Owner's hands-on experience with early laboratories was also too raw. Later Foundation Grounding fixed important state/evidence problems, but it did not prove that the narrowed architecture was the right global direction.

The first run is preserved intact at:

- branch `archive/first-research-run-2026-08-03`
- tip `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`

Treat it as evidence and donor material, not current architecture.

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

## Immediate research direction

The next implementation stage is **Tournament 0 neutral foundations**.

Do not start with a full representation candidate. First establish:

- analytic truth scenes independent of candidate representation;
- reusable topology/geometry measurements where applicable;
- deterministic run/evidence identity and draft/applied separation;
- visualization primitives capable of exposing unlike candidate internals;
- one tiny pilot from at least two different tracks, specifically to falsify whether the harness is genuinely neutral.

Initial serious research targets include:

- authority: analytic/procedural operation history, robust local CSG/BSP, sampled implicit authority, explicit-feature/solid hybrids;
- storage: blocked sparse/VDB-like trees, SVO, compressed editable DAGs;
- projection: scalar MT/MC control, Dual Contouring/Manifold DC, Dual Marching Cubes, feature-aware tetrahedral/cut-cell approaches;
- adaptivity: Transvoxel-style cells, adaptive dual contouring, simplicial multiresolution partitions, and explicit promotion regions between representations.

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

Use bounded claim language. A passing local experiment does not become architecture without comparative evidence appropriate to its layer.

Owner testing should be used when Owner judgement or experience provides unique evidence. Do not use the Owner as routine QA that can be automated or inspected independently.

## Repository workflow

- `main` is current accepted truth.
- Research branches are short-lived and question-scoped.
- Completed evidence is consolidated back into `main`.
- The first run remains read-only in the archive branch.
- Do not re-enable automatic GitHub-hosted CI without explicit cost/cadence review.

## Next action

Design the smallest neutral Tournament 0 truth/instrumentation foundation and use two deliberately unlike pilot specimens to verify that the harness does not encode the assumptions of either one.
