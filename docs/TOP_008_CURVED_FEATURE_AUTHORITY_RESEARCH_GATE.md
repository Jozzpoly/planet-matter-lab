# Curved feature authority — research gate proposal

**Status:** research proposal derived from TOP-007 and the existing Feature Certificate / Feature Projection line; not an implemented experiment  
**Current evidence:** Feature Certificate Foundation v0 and Feature-Constrained Full-Fine Projection v0  
**Related failures:** F-026, F-027, F-028, F-029

## Why this gate is needed

Two distinct findings now coexist:

1. TOP-007 shows that a thin curved annular wall can remain topologically unstable even when the physical geometry is held fixed and the grid is refined to 160 cells per axis.
2. The existing Feature-Constrained Full-Fine Projection v0 preserves exact planar features and two-plane creases across its bounded 36-scenario battery, while the scalar-only control visibly loses their fidelity.

The second result is real and valuable. It must not be generalized beyond what its certificate can express.

## What Feature Certificate v0 actually guarantees

The current certificate contract is intentionally narrow:

- one exact plane, or two exact non-parallel planes forming a crease;
- normalized plane equations with an explicit negative material half-space;
- stable certificate, operation, host-field, host-surface, feature-surface, and crease IDs;
- deterministic signature and revision;
- a finite conservative query AABB;
- derived per-cell surface samples and explicit crease adjacency.

The foundation battery passed 36/36 for primitive equations, identity, transforms, phase, resolution, and partition-order-independent evidence.

The full-fine feature-constrained projection also passed 36/36 for:
- closed host topology;
- exact labelled planar feature faces;
- processing-order independence;
- a scalar-only negative control that exposed feature loss.

Its recorded candidate assessment is **full-fine-projection-pass-adaptive-unproven**.

## The boundary that must not be crossed in our interpretation

Feature Certificate v0 does **not** represent a curved primitive surface. It supports `kind: plane` or `kind: crease`, where a crease is the line of intersection of two planes. Its composition is currently limited to plane-half-space intersection.

The `queryBounds` AABB is only a conservative locator. It is not an authored finite patch boundary. The certificate records host-boundary incidence IDs, but not the exact finite intersection curve between a feature surface and the host.

The current constrained extractor:
- reconstructs the host scalar field as an affine field inside each tetrahedron;
- clips that tetrahedral material by exact planar certificate half-spaces;
- emits exact planar feature faces with surface IDs;
- leaves the host surface and the feature/host finite rim dependent on the tetrahedral host reconstruction.

It is a successful full-fine planar feature projection, not yet a general curved-feature authority and not an adaptive LOD solution.

## Why TOP-007's tunnel is a different problem

The TOP-007 fixture is a sphere with an axial cylindrical void:

`matter = inside(sphere) AND outside(cylinder)`.

Its important local geometry is defined by:
- a curved spherical host boundary;
- a curved cylindrical bore boundary;
- their exact intersection, which forms two circular rims;
- a thin annular material region whose topology changes with sampling phase.

A plane/crease certificate cannot encode this relationship. Even if a planar cross-section looks like two circles, those circles are not two planar surfaces or a two-plane crease. They are the cross-section of two curved surfaces and their curved intersection.

This distinction also matters semantically. The cylinder is a void-making operation: matter exists on the outside of its radial surface. A future curved certificate must preserve the material side explicitly rather than assume the v0 negative-half-space rule.

## Feature identity is not matter ownership

The current systems prove different things and are not yet integrated:

- Feature Certificate v0 owns semantic feature identity and exact plane/crease equations. It records `ownerOperationId`, host field/surface identity, feature surface IDs, revision, and signature.
- Feature-Constrained Full-Fine Projection turns those constraints into labelled host/feature surface triangles. This is a geometric projection, not a transfer of matter ownership.
- `OwnershipLedger` tracks batches with owner, mass, material composition, provenance, prepared transfers, commit/recovery and invariant checks. It does not currently bind a batch to a feature certificate, a spatial region, or a specific host-field revision.

Therefore, the planar 36/36 projection battery does **not** prove that an excavation, cut, or wedge edit conserves or transfers matter. The certificate identifies what surface should exist; it does not yet say what happens to the material on either side of that surface.

A future matter operation must state its physical semantics explicitly. For example, a bore-shaped edit could mean:
- a persistent void generated procedurally, with no previously owned material to transfer;
- an excavation that detaches material into one or more recoverable batches;
- a displacement/reformation operation that moves matter elsewhere;
- a destructive removal operation, if that is an intentional world rule.

Those meanings cannot be inferred from the resulting cylinder surface alone. The edit operation, certificate revision, host-region revision, and any material batch transfer must share a durable transaction identity. A failure during the edit must not leave the old matter and the new void both authoritative, or neither authoritative.

This is why the current geometry-first research is a valid bounded stage, but not a claim that the project has solved matter ownership. A later acceptance battery must compare pre/post material quantity and composition, ownership cardinality, save/reload recovery, and feature identity together.

## Proposed next gate: curved feature authority

Do not immediately generalize the extractor to arbitrary NURBS or arbitrary mesh patches. Begin with the smallest meaningful curved primitive vocabulary and a strict evidence contract.

### Stage A — semantic primitive contract

Explore a certificate v1 that can identify, at minimum:
- plane;
- sphere;
- infinite or bounded cylinder;
- the material side/sign convention for each primitive;
- stable semantic surface IDs and owner operation;
- bounded query support;
- host-surface incidence;
- explicit feature/host intersection-curve identity and revision.

The initial sphere/cylinder case should derive exact circular rim geometry analytically. A generic intersection curve must not be inferred from whichever triangles happen to meet after meshing.

This remains a hypothesis, not a decision to make every terrain feature analytic.

### Stage B — two projections from one authority

For one fixed sphere-minus-cylinder specimen, compare:

1. scalar-only sampled field and its mesh;
2. a curved-feature-constrained projection derived from the same analytic primitive/certificate authority.

Preserve identical physical host radius, bore radius, wall thickness, sample values, grid phase, and world-space section coordinates. A candidate may refine or locally adapt, but may not silently change the intended primitive.

### Stage C — falsification battery

Run:
- fixed-world-scale wall thicknesses from TOP-007;
- resolution and phase sweeps;
- both axial ends;
- tunnel rotations relative to the Cartesian axes and the fixed tetrahedral body diagonal;
- exact analytic rim position and radius;
- local edits to the bore and host, including edits that move or split the intersection curve;
- save/unload/reload and certificate revision.

Measure separately:
- topology and component correspondence;
- bidirectional contour distance;
- radial deviation;
- perimeter and enclosed-area error;
- exact rim equation error;
- volume and material-side ownership;
- local recomputation footprint and memory.

### Stage D — adaptive boundary

Only after a full-fine curved feature projection is credible should it enter a coarse/fine transition slab. It must preserve:
- the feature and rim identity;
- the exact transition exit contract;
- edge and corner meetings;
- phase and partition independence;
- deterministic publication and stale-revision rejection.

A 36/36 full-fine pass is not an adaptive pass.

## Kill criteria

Reject or redesign the curved certificate candidate if:
1. surface or rim identity depends on mesh vertices, cell edges, or triangle IDs;
2. changing resolution or phase moves the authoritative rim;
3. a material-side sign flip changes meaning silently;
4. the feature and host both claim the same material quantity, or neither owns it;
5. the query AABB becomes the visible feature boundary;
6. a local feature edit requires global reconstruction;
7. the curved candidate passes only because the section or feature is aligned to the lattice;
8. the mesh becomes the owner of the curved feature after projection.

## Current decision

**Do not replace TOP-007 with Feature Certificate v0. Do not extend v0 by pretending a curved rim is a crease.**

Keep the two research lines separate and converge them through an explicit curved-feature contract:
- TOP-007 tests the limits of sampled curved matter;
- Feature Certificate v0 proves exact planar semantic constraints in a full-fine projection;
- the proposed curved-feature gate asks whether those semantic guarantees can extend to curved surfaces and their host intersections without losing locality, ownership, or adaptive continuity.

No representation is promoted by this proposal. Its purpose is to define the smallest decisive experiment before expanding the data model.
