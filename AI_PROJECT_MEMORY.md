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
- local edits remain local;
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
- active: `lab/partial-publication-v0`.

GitHub is the authoritative repository interface. Git Diff Patcher Bridge / GDP is permanently prohibited.

## Evidence summary

### Geometry

Visible cube faces converge to the Cartesian anisotropic functional `∫(|nx|+|ny|+|nz|)dA`; for a sphere this is exactly 1.5 times Euclidean area. Visible permanent cubic terrain is rejected. Smooth marching-tetrahedra projection over a Cartesian SDF reaches about 0.080% sphere-area error at 48 cells, but still erodes sharp features.

### Topology

Closed manifold validity is insufficient. The current spherical shell remains phase-stable through 1.75 cells and fails every phase at 1.5. Through-tunnels remain stable through 0.5-cell radius; 0.3-cell tunnels survive only half the tested phases.

### Independent chunks

A 32³ domain split into 64 independent 8³ chunks exactly matches monolithic sphere and center-cavity extraction under integer global vertex addressing, half-open cell ownership, inclusive boundary vertices, common operation sets, and one extraction owner per cell. Missing edits and coordinate drift are detected as seams.

### All-domain publication

Snapshot revision, operation-set hash, six face signatures, completeness, and duplicate conflicts are validated before publication. Three arrival orders produce publication hash `06237ba1`. Stale semantic state and one corrupted boundary sample are rejected with zero accepted chunks.

### Target-scoped publication

For target `[8,8,8]`, the current one-hop face closure has seven dependencies and publication hash `61a88751` independent of arrival order.

- missing neighbor: rejected;
- stale neighbor: rejected;
- corrupted neighbor face: rejected;
- stale far chunk outside closure: isolated, target still accepted;
- two adjacent targets: twelve unique dependencies, both accepted, hash `967aea67`.

This is a bounded uniform-streaming reference, not final streaming architecture.

## Candidate ranking

- semantic matter contract: leading;
- procedural base plus sparse versioned operations: leading static-world direction;
- hidden Cartesian field: retained baseline/candidate substrate;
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
- one-hop face dependencies hard-coded for the current method;
- no diagonal or semantic feature dependencies;
- no edit commit racing against generation;
- no persisted halo records;
- no coarse-fine transition;
- scalar signatures do not cover gradients or persistent features;
- no real worker transport/cancellation;
- heavy suites are synchronous;
- rendered browser interaction QA remains blocked by the available Chromium path.

## Immediate order

1. independently validate partial publication;
2. derive dependency closure from algorithm stencils;
3. test semantic edit commits racing with in-flight snapshots;
4. persist halo/version records;
5. implement deterministic worker cancellation and replacement;
6. build the first coarse-fine transition baseline;
7. place thin topology and persistent features across it;
8. compare BCC only after identical evidence exists.

## Agent mode

Lead autonomously, challenge conclusions, and use experiments instead of asking for choices that can be resolved empirically. Raw cells, boundaries, topology, ownership, publication state, performance, and failures remain visible.
