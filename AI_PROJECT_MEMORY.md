# AI Project Memory — Planet Matter Lab

## Identity and confirmed vision

Planet Matter Lab researches globally curved, adaptive, editable planetary matter. It is not Minecraft on a sphere. A voxel is not assumed to be a visible cube, fixed-size cell, or permanent authoritative unit.

The confirmed direction requires one real planet in global 3D space, true volumetric editing, smooth and sharp natural forms, exact independent structures, no detectable seams, sparse/adaptive planetary scale, and rebuildable render/collision projections rather than mesh authority.

## Leading architecture

Use a semantic matter contract above bounded numerical representations. Exactly one representation owns each matter portion. Transitions are explicit, versioned, recoverable transactions.

Chunking is a storage, scheduling, dependency, and publication partition over one global matter-coordinate contract. Chunk boundaries may not define geometry or world meaning. Worker completion never grants publication authority.

## Core invariants

- mass and composition conservation;
- one authoritative owner per matter portion;
- topology and persistent features survive representation and LOD changes;
- chunk, worker, frame, sector, and LOD boundaries do not change behavior;
- equivalent rotated operations remain equivalent except for real anisotropy;
- local edits remain local in the chosen stored representation, not merely in visible geometry;
- completed evidence is immutable and reproducible;
- integrity and candidate quality are separate verdicts.

## Repository chain

- PR #1 `research/foundation-v0`;
- PR #2 `lab/scaffold-v0`;
- PR #3 `lab/cartesian-baseline-v0`;
- PR #4 `lab/surface-reconstruction-v0`;
- PR #5 `lab/topology-boundaries-v0`;
- PR #6 `lab/independent-chunks-v0`;
- PR #7 `lab/chunk-publication-v0`;
- PR #8 `lab/partial-publication-v0`;
- active: `lab/sdf-locality-v0`.

GitHub is the authoritative repository interface. Git Diff Patcher Bridge / GDP is permanently prohibited.

## Evidence summary

### Geometry

Visible cube faces converge to the Cartesian anisotropic functional `∫(|nx|+|ny|+|nz|)dA`; for a sphere this is exactly 1.5 times Euclidean area. Visible permanent cubic terrain is rejected. Smooth marching-tetrahedra projection over a Cartesian SDF reaches about 0.080% sphere-area error at 48 cells, but still erodes sharp features.

### Topology

Closed manifold validity is insufficient. The current spherical shell remains phase-stable through 1.75 cells and fails every phase at 1.5. Through-tunnels remain stable through 0.5-cell radius; 0.3-cell tunnels survive only half the tested phases.

### Independent chunks and publication

A 32³ domain split into 64 independent 8³ chunks exactly matches monolithic extraction under integer global vertex addressing, half-open cell ownership, inclusive boundary vertices, common operation sets, and one extraction owner per cell. Snapshot publication is revisioned, face-validated, deterministic across arrival orders, and target-scoped. Missing, stale, or corrupted required neighbors are rejected; unrelated failures outside the dependency closure are isolated.

### SDF locality

A spherical cavity whose zero set lies inside one target chunk changes 1003 exact-SDF vertices, eleven chunks, and 313 shared-boundary vertices. Local geometry therefore does not imply local exact-SDF storage updates.

Symmetric truncation restores locality:

- at `sqrt(3)h`, the edit changes 171 vertices in one chunk and no shared-boundary vertices;
- the resulting mesh is bit-identical to the exact-SDF mesh;
- all twelve sphere, CSG, rotated-box, and grid-phase verification scenes match exactly;
- a narrower `1.5h` band changes four of twelve scenes and moves the cavity surface by up to about 0.00476 cell.

The laboratory retains a conservative `2h` band for the next revision/invalidation phase. This is a bounded surface-storage contract, not a final matter ontology.

## Candidate ranking

- semantic matter contract: leading;
- procedural base plus sparse versioned operations: leading static-world direction;
- hidden Cartesian narrow-band field: promoted from generic baseline to a serious bounded surface-storage candidate;
- exact global SDF storage for locally edited planetary matter: demoted because edit influence is wider than zero-set geometry;
- visible cube geometry: rejected;
- smooth rebuildable reconstruction: retained;
- ordinary Marching Tetrahedra for exact sharp/topology features: insufficient;
- integer global lattice and half-open chunk ownership: retained;
- canonical snapshot publication and target-scoped dependency closure: retained reference contracts;
- persistent sharp/topological feature certificates: immediate major candidate;
- BCC: deferred until the same complete evidence battery exists;
- global dynamic CVT/Voronoi storage: high risk;
- exact engineered structures: required separate representation.

## Current limitations

- uniform resolution;
- narrow-band reinitialization is not implemented;
- scalar locality is tested for surface reconstruction, not material composition or physics;
- one-hop face dependencies are hard-coded for the current method;
- no per-chunk edit-revision race handling yet;
- no persisted halo records;
- no coarse-fine transition;
- scalar signatures do not cover gradients or persistent features;
- no real worker transport/cancellation;
- heavy suites are synchronous;
- rendered browser interaction QA remains blocked by the available Chromium path.

## Immediate order

1. independently validate SDF locality and the conservative `2h` support rule;
2. implement per-chunk semantic requirements and reject late results using band-expanded affected sets;
3. keep unrelated in-flight work valid across distant commits;
4. build the first intentionally naive coarse-fine boundary;
5. measure cracks, topology changes, and metric error at that boundary;
6. add a persistent thin/sharp feature crossing the transition;
7. compare explicit transition strategies before considering BCC.

## Agent mode

Lead autonomously, challenge conclusions, and use experiments instead of asking for choices that can be resolved empirically. Raw cells, field bands, boundaries, topology, ownership, publication state, performance, and failures remain visible.
