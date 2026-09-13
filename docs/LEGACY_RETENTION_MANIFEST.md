# Legacy Research Retention Manifest

Date: 2026-09-13

## Purpose

This document records what is worth retaining from the first Planet Matter Lab research run before repository cleanup.

The first run is preserved in full by the immutable archival branch:

- `archive/first-research-run-2026-08-03`
- tip commit: `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`

The archival tip is a strict descendant of the checked historical research checkpoints from `research/foundation-v0` through scaffold, topology, chunking, SDF locality, coarse/fine transition work, Transition Stress, Foundation Grounding, and the feature-certificate work. Historical branches are therefore not required as separate long-lived references in order to retain their commits.

## Retention rule

The first run is retained as **evidence and donor material**, not as the accepted architecture of Planet Matter Lab v2.

Nothing in the archive is automatically authoritative merely because it passed its local tests. Claims remain bounded by the experiment that established them.

## Evidence worth carrying forward

### Strong bounded findings

1. **Visible Cartesian cube faces are not Euclidean surface geometry.**
   The original Cartesian baseline measured persistent orientation bias and correctly rejected exposed cube faces as the natural surface representation.

2. **A hidden scalar field can produce good smooth reconstructed surfaces.**
   This remains useful evidence for rebuildable projections, not proof that a scalar field should own all matter semantics.

3. **Closed/manifold mesh is insufficient evidence of semantic topology.**
   Thin shells and narrow tunnels can become topologically wrong while still yielding closed meshes.

4. **Independent fine/coarse extraction does not become correct merely because shared scalar samples agree.**
   The naive 2:1 baseline showed persistent topological cracks despite exact agreement at shared lattice samples.

5. **Cover geometry can hide a crack while being geometrically wrong.**
   The planar zipper negative control closed boundaries but produced near-90-degree tangent/normal error.

6. **A finite transition volume is a viable bounded strategy for one tested 2:1 family.**
   The custom transition slab passed its limited smooth/topological battery. This is not evidence that it is the best global adaptive strategy.

7. **Scalar-only reconstruction loses exact sharp feature identity.**
   Transition-stress and full-fine controls demonstrated that topology and seam correctness do not imply preservation of exact authored planes and creases.

8. **Explicit draft/applied/evidence/view ownership is required in a trustworthy research instrument.**
   Foundation Grounding corrected a real epistemic failure in the laboratory state model and was user-verified for its central contract.

9. **Persistent feature identity can survive independently from current sampling.**
   The feature-certificate foundation showed stable plane/crease identity across its bounded LOD, phase, transform, and partition battery.

10. **Exact feature-constrained clipping is a real donor candidate.**
    The final full-fine constrained-projection battery passed 36/36 bounded scenarios while its scalar-only control visibly lost feature fidelity. Adaptive compatibility and lifecycle remained unproven.

## Findings that must NOT silently become v2 assumptions

- Cartesian SDF/narrow-band storage as the authoritative matter representation.
- Marching Tetrahedra as the primary or final extractor.
- The custom transition slab as the preferred adaptive transition mechanism.
- Feature certificates in their v0 schema as the canonical exact-feature representation.
- Chunk/publication contracts from the first run as production architecture.
- One spatial partition serving simultaneously as global planetary topology, storage, LOD, rendering, collision, and physical simulation.
- A surface-oriented representation being sufficient for volumetric matter lifecycle.

## Why the first run is being retired

The first run accumulated substantial rigor inside one solution lineage before performing a sufficiently broad comparison of competing representation families. The result was high local formalism but weak confidence that the chosen lineage deserved the investment.

The Owner also observed that early hands-on tests were too raw and poor as a research experience. Later Grounding work fixed important laboratory-state defects, but it did not retroactively justify the architectural narrowing that preceded it.

## Repository policy after reset

- `main` is the only branch that represents current accepted project truth.
- Research branches should be short-lived and question-scoped.
- A completed experiment contributes a compact reproducible record to `main`; its branch does not need to live forever.
- Negative results are retained as evidence, not as permanent branches.
- The archive branch is read-only donor material and must not be treated as a continuation target.
- No automatic GitHub-hosted CI should be re-enabled without explicit cost/usage review.

## Legacy source of truth

For forensic recovery, code, reports, tests, browser instruments, and full commit history of the first run, use:

`archive/first-research-run-2026-08-03`
