# Transition slab — stored feature-sample provenance

**Branch:** `revival/boot-to-planet-v0`  
**Status:** lattice/source reconnaissance; no transition feature-constrained extractor integrated  
**Related proposal:** `docs/TOP_009_FEATURE_CONSTRAINED_TRANSITION_INTEGRATION_RECONNAISSANCE.md`

## Finding

The current 2:1 transition slab uses a 22-tetrahedron coned cell. Its geometric vertices are not arbitrary new samples: in the current dyadic construction, every 3×3 fine-face point, four coarse-face corners, and cell centre lie on the already populated fine grid.

The existing transition extractor nevertheless evaluates `truth.sampler` again at every transition tetrahedron vertex, then uses the live sampler again to orient triangle winding. This is not necessary for the current 2:1 lattice fixture and bypasses the stored field as the explicit source of the transition's scalar values.

## Isolated V8 mapping check

The check used:
- fine resolution 32, cell size 0.875 wu;
- coarse resolution 16, cell size 1.75 wu;
- 256 transition cells;
- three fractional phases: aligned, shifted, and near-limit;
- sphere, sphere-with-through-tunnel, and planar-cut fields.

Per phase, the test inspected 3,584 transition-vertex occurrences:
- nine fine-exit lattice points;
- four coarse-exit corners;
- one centre point per transition cell.

Results:
- transition vertices not addressable on the fine grid: **0**;
- maximum coordinate reconstruction error: **0 wu**;
- shared coarse-grid versus every-second fine-grid scalar-value difference: **0**;
- new sampler calls needed to map/read stored transition values: **0**.

In this dyadic fixture, the coarse lattice is an exact restriction of the fine lattice at every second vertex because coarse phase is half the fine phase and coarse spacing is twice the fine spacing.

A durable Node test was added at `tests/transition-feature-sample-provenance.test.js`. It reproduces the mapping and asserts no post-population sampler calls during transition-cell construction and value lookup. The native Node test has **not yet been run with repository `npm test`**.

## Architectural consequence

A feature-constrained transition projection can be built without introducing a second field sampler:

1. reuse the already populated fine-grid scalar values for every transition tetrahedron vertex;
2. verify the coarse-exit values equal the same stored fine-grid values at doubled lattice addresses;
3. pass each oriented tetrahedron's four positions and four scalar values to a shared clipping kernel;
4. derive the host PL gradient/orientation from those four values;
5. apply the same persistent plane/crease certificate constraints used by the full-fine projection;
6. publish feature and host faces while preserving the original fine/coarse exit triangulations.

The generic tetrahedron clipping kernel should be shared by:
- six-tetrahedron regular Cartesian cells;
- 22-tetrahedron transition cells.

This avoids creating a second feature extractor with subtly different clipping semantics.

## Critical limitation

Mapping the samples does not prove that the transition's **interior interpolation** is equivalent to either adjacent region. The coned 22-tet field has a different interior subdivision from the six-tet fine and coarse grids. Shared boundary triangulations and samples make exact boundary traces plausible, but they do not prove:
- geometric continuity or normal continuity of the host surface through the slab;
- absence of local topology changes inside the slab;
- exact feature cap stitching across fine and coarse exits;
- no duplicate planar caps or coincident faces;
- phase/rotation independence.

These remain the purpose of TOP-009's proposed FEATURE-TRANSITION-PLANE-WEDGE-V0 battery.

## Scope of F-029

The regular cube meshers read triangle positions from stored grid values but consult a live sampler for triangle winding. The transition-specific `extractTetrahedraSurface` is more dependent: it obtains both vertex values and winding gradients by calling the live sampler. Thus the transition path currently has no explicit per-tetra stored-value input.

The recommended long-term contract is:
`tetrahedron = (four world positions, four authoritative scalar values, provenance/version)`.
Surface extraction and feature clipping should be deterministic functions of that record, not of a mutable callback.
