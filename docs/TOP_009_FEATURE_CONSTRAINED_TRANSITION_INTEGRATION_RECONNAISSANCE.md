# TOP-009 — feature-constrained 2:1 transition integration reconnaissance

**Branch:** `revival/boot-to-planet-v0`  
**Status:** source-architecture inspection + isolated V8 lattice/provenance check; no integrated candidate implemented  
**Relevant lines:** Transition Slab v0, Transition Stress v0, Feature Certificate v0, Feature-Constrained Full-Fine Projection v0  
**Related failures:** F-026 through F-029

## Research question

Can the existing exact planar feature projection be carried through the existing finite 2:1 transition slab without inventing a second feature system or weakening the fine/coarse exit contract?

The first integration target should remain deliberately narrow: one exact plane and one rotated two-plane crease. Curved tunnel features are a separate later gate.

## What already exists

### 1. Adaptive 2:1 transition volume

`buildTransitionCell` replaces one complete coarse cell layer with a finite conforming volume:
- fine exit: a 3×3 vertex lattice and four fine squares;
- coarse exit: four coarse corners and one square;
- four lateral pentagons;
- a centre point coned to the 22 boundary triangles;
- 22 positive tetrahedra per transition cell.

The transition-slab battery records exact fine and coarse exit sets, duplicate-free publication and processing-order determinism in 32/32 scenarios. The Transition Stress battery moves the split and adds planar cuts/wedges: exact exit checks and duplicate-free output pass in all 36 scenarios, while scalar-only sharp-feature loss remains visible in 36/36. Its one topology failure at resolution 40 / aligned phase / split offset +2 is also present in the full-fine control, so it is not classified as an exit-construction failure.

### 2. Feature-constrained full-fine projection

Feature Certificate v0 defines owned plane and two-plane crease semantics. Its full-fine tetrahedral projection clips the PL host material by exact certificate half-spaces, labels feature faces by stable surface IDs, and does not emit internal tetrahedron partition faces.

Its bounded full-fine battery passed 36/36 for topology, exact feature equations/labels, processing-order independence, and a scalar-only negative control that exposes feature loss.

Its own recorded assessment is **full-fine-projection-pass-adaptive-unproven**. It has no transition-cell support.

## Source-level integration seam

The two implementations share the right geometric primitive but currently use different entry points:

- regular full-fine feature projection iterates the standard six tetrahedra of every Cartesian cube and reads four values from the populated grid;
- the 2:1 slab creates 22 tetrahedra per transition cell and calls `extractTetrahedraSurface`, which evaluates a live sampler at each tetrahedron vertex and again for finite-difference gradient orientation.

The feature-constrained extractor's polyhedron clipping is already tetrahedron-based. Its clipping core can in principle accept any positively oriented tetrahedron with four explicit scalar values, then apply the same feature half-space constraints. It need not assume the tetrahedron came from the standard six-tet cube split.

## Stored-sample reuse check

The current 2:1 fixture has a useful exact lattice relation:

- fine grid: resolution (N), cell size (h), phase (p);
- coarse grid: resolution (N/2), cell size (2h), phase (p/2);
- the fine lattice and coarse lattice share the same world positions at every second fine vertex;
- each transition cell's 3×3 fine-exit vertices, four coarse-exit corners and centre all lie on the fine grid lattice.

An isolated V8 check reproduced this relation at resolution **32** with three phases:
- `[0,0,0]`;
- `[0.25,-0.25,0.1]`;
- `[-0.49,0.49,-0.3]`.

Across 256 transition cells per phase, it inspected **3,584 transition-vertex occurrences per phase** (all 3×3 fine-face vertices, four coarse-exit corners, and the centre). Results for sphere, tunnel, and planar-cut fields:
- unmappable transition vertices: **0**;
- maximum coordinate difference from the mapped fine-grid vertex: **0 wu**;
- maximum sampled-value difference: **0**;
- maximum coarse-grid vs every-second fine-grid coordinate difference: **0 wu**;
- maximum coarse/fine scalar-value difference: **0**.

This is strong evidence for the current 2:1 fixture and these three phases: the transition volume does not need to call the analytic sampler to obtain its vertex values. It can reuse values already stored in the fine grid, while the coarse grid's shared vertices are exact restrictions of those same values.

This is not yet a general proof for arbitrary chunk origins, coordinate drifts, independently versioned generators, non-dyadic ratios, or persisted/reloaded chunks. Those require explicit lattice-address and provenance contracts.

## The necessary kernel, not a second extractor

The next implementation should factor one shared operation:

`clipOneTetrahedron(points[4], scalarValues[4], featureCertificate)`

It must:
1. derive the host's affine PL plane/gradient from the four stored positions and values;
2. form the tetrahedron polyhedron;
3. clip it by the host half-space;
4. clip the remaining polyhedron by the certificate's exact feature half-spaces;
5. emit only host and feature faces, with stable semantic surface IDs;
6. derive host-face orientation from the same tetrahedral PL field and feature-face orientation from the certificate primitive;
7. never query a live sampler after the scalar values have been supplied.

The existing six-tet full-fine extractor should call this kernel. The 22-tet transition slab should call the same kernel with values mapped from the fine grid. This reduces duplicated geometry logic and gives one explicit place to enforce sample provenance.

The current `extractTetrahedraSurface` should not silently remain the source of a second sampler-driven geometry path. Its present implementation samples every transition tetrahedron vertex through the callback and uses that callback again for winding. This extends the F-029 provenance concern beyond regular Marching Tetrahedra.

## Proposed experiment: FEATURE-TRANSITION-PLANE-WEDGE-V0

Do not change the existing Transition Stress candidate or its historical evidence. Add a separate experimental projection with three comparable outputs:

1. scalar-only transition slab (negative control);
2. feature-constrained full-fine reference;
3. feature-constrained 2:1 transition slab.

Initial matrix:
- plane-cut sphere;
- rotated two-plane wedge;
- fine resolutions 24, 32, 40;
- phases aligned and shifted;
- split offsets -2, 0, +2 coarse cells;
- both exact feature constraints carried through fine, transition, and coarse regions.

Acceptance dimensions must remain independent:
- exact fine exit set;
- exact coarse exit set;
- no duplicate triangles;
- closed/manifold expected topology;
- exact plane equations and stable surface IDs;
- exact crease incidence and direction;
- equality of feature-boundary traces on both transition exits;
- processing-order and partition determinism;
- host-surface geometric error and normal continuity through the slab;
- no global or unbounded rebuild caused by a local feature.

The candidate must not pass merely because its feature triangles lie exactly on the certificate plane. The adjacent host surface and its rim must also remain valid.

## Failure modes to target deliberately

1. **Exit disagreement after clipping.** A plane/crease can cross the fine or coarse exit. The clipped feature trace must match the neighboring constrained region exactly.
2. **Transition-interior interpolation drift.** The 22-tet coned field differs inside the slab from the six-tet fields outside. Shared boundary traces can match while the host surface develops a normal or position kink.
3. **Duplicate feature caps.** Adjacent tetrahedra must share one canonical semantic surface, without duplicate coincident faces or cracks.
4. **Tetrahedral directional bias.** The fixed transition-cell orientation and centre-cone layout may introduce directional signatures absent in a rotated feature.
5. **Sample authority drift.** The transition vertex samples must be addressed from a versioned stored field, not re-queried from a mutable analytic callback.
6. **Ownership ambiguity.** The feature certificate, host field and active matter region must have explicit material ownership; the mesh cannot become a second owner.

## Curved-feature boundary

Passing this plane/wedge transition experiment would still not solve TOP-007's sphere-minus-cylinder tunnel. Feature Certificate v0 only represents planes and a two-plane crease; it cannot represent the curved cylindrical bore, its positive/outside material side, or the exact circular rim with the spherical host. That requires the separate curved-feature authority gate in `TOP_008_CURVED_FEATURE_AUTHORITY_RESEARCH_GATE.md`.

## Decision

**Proceed with a bounded plane/crease transition experiment before expanding Feature Certificate v0 to curved primitives.**

This uses the existing strongest results instead of building a parallel architecture:
- Transition Slab v0 supplies a bounded 2:1 volumetric interface;
- Feature Projection v0 supplies exact, persistent planar constraints;
- the stored-sample lattice relation makes a sampler-independent shared tetrahedron kernel plausible.

Do not claim adaptive feature preservation until the new candidate passes the fine exit, coarse exit, geometric continuity, topology, semantic identity, and provenance gates together.
