# Marching Tetrahedra — triangle orientation provenance

**Branch:** `revival/boot-to-planet-v0`  
**Status:** stored-sample-only orientation correction and regression are committed; native validation pending  
**Related experiment:** TOP-006@1  
**Failure:** F-029

## Finding

The original implementation interpolated vertex positions from `grid.value(...)`, hence from the populated `grid.values`, but chose winding with a finite-difference gradient queried from `grid.sampler`. That made oriented output depend on a callback that was not part of the stored lattice snapshot.

The current implementation removes that dependency in the regular cube/tetrahedron extractor. For each tetrahedron it classifies the four stored values, computes the centroids of the non-positive and positive vertex sets, and orients each triangle from the former toward the latter. Within the tetrahedron the declared piecewise-linear scalar interpolant is affine; the inside-to-outside centroid vector has positive projection onto its constant gradient. This is a stored-sample-only orientation witness.

## Regression contract

The regression in `tests/marching-tetrahedra-orientation.test.js` now requires:

1. populate a sphere scalar grid and extract its mesh;
2. invert only `grid.sampler`, leaving every stored sample unchanged, and require byte-for-byte identical triangle positions and winding;
3. replace the sampler with a callback that throws, extract again, and require the same mesh;
4. check that every triangle normal points outward on the bounded convex sphere fixture.

The source correction is in commit `416486679776682c130a4f0cd9ab6d2945a9e171`; the revised regression is in `1b8e88990e8f3f71f0428d1c7d0dc115a7c20363`. These commits are source changes only. The focused Node test, full `npm test`, `npm run check`, `npm run build`, and rendered/browser verification have not been run on this branch revision. Therefore the defect is not yet declared fixed or core-verified.

## Why it matters

- Vertex positions, undirected section contours, and the TOP-006 4/18 positional/topological finding are not explained by this dependency.
- Normals and face orientation are not reproducible from the stored scalar samples alone.
- `extractMarchingTetrahedraRegion` uses the same live-sampler gradient pattern.
- The transition-specific `extractTetrahedraSurface` has a stronger dependency: it obtains both vertex values and winding gradients from the live sampler instead of receiving four explicit stored values per tetrahedron. This separate transition-path provenance risk is tracked as F-030.
- Rebuilding a mesh after loading stored samples requires a compatible, versioned sampler implementation that may not be present or may no longer match the original field.
- Winding affects back-face culling, signed-volume integration, normal-dependent collision, and any downstream operation that relies on oriented boundaries.

This is a provenance and reconstruction-contract issue, not evidence that the underlying geometric triangles are displaced.

## Transition path distinction

The 2:1 transition slab uses `src/core/transition/tetraSurface.js`, not the regular `Marching Tetrahedra` cube extractor. That function samples the supplied callback at all four vertices of each transition tetrahedron and again for finite-difference winding. It has no explicit per-tetra stored-value input.

A separate 2:1 lattice check found that, in the current fixture, every transition-cell vertex already maps to a populated fine-grid vertex and every coarse-exit value matches the corresponding even fine-grid sample. Therefore re-querying the callback is not required for this bounded 2:1 setup. F-030 records this as a stored-field ownership gap, not as an observed geometric defect. See `docs/TRANSITION_FEATURE_SAMPLE_PROVENANCE.md`.

## Current correction and remaining work

The current regular extractor uses the inside-centroid to outside-centroid witness described above. It preserves the same stored-value edge interpolation, six-tetrahedron cube decomposition, and triangle geometry; only the orientation source changed.

Remaining verification:
- run the committed regression and full native test/check/build sequence;
- test rotated tunnel scenes and multiple grid phases;
- compare face orientation and signed-volume results against independent geometric references;
- inspect all downstream consumers that assume the previous triangle ordering.

Do not infer that this regular-extractor correction closes the transition-specific F-030 provenance gap.
 
## Guardrails and next work

- Do not confuse this finding with TOP-006's field-versus-mesh contour geometry.
- Do not repair it by serializing an arbitrary callback as if it were stable provenance.
- Derive orientation from the sampled tetrahedral field, then re-run manifold orientation, signed-volume, and surface-normal tests.
- Test rotated tunnels and alternate cube/tetrahedron orientations separately; a fixed 0→6 body diagonal may introduce directional bias even after winding provenance is corrected.
