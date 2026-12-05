# Marching Tetrahedra — triangle orientation provenance

**Branch:** `revival/boot-to-planet-v0`  
**Status:** source-level dependency identified; diagnostic Node regression committed, native execution pending  
**Related experiment:** TOP-006@1  
**Failure:** F-029

## Finding

The positions of Marching Tetrahedra vertices are interpolated from `grid.value(...)`, hence from the populated `grid.values`. However, each triangle's winding is selected by `orientAndAppend`, which calls a finite-difference `gradient(grid.sampler, triangleCentre, epsilon)`.

Consequently, extraction is not solely a function of the stored scalar samples. The callable source sampler remains an external input to the resulting oriented triangle soup.

## Controlled reproduction

The committed diagnostic at `tests/marching-tetrahedra-orientation.test.js`:

1. populates a scalar grid from a sphere signed-distance function;
2. extracts the mesh;
3. replaces only `grid.sampler` with the negated function, leaving `grid.values`, cell positions, and all samples unchanged;
4. extracts again and compares every triangle.

For the same triangle vertex set, the current implementation retains the first vertex and swaps the second and third when the sampler gradient reverses. This preserves triangle positions but reverses the winding and therefore the normal direction.

The underlying operation is mathematically direct: the sampler gradient changes sign, so the dot product used by `orientAndAppend` changes sign and selects the opposite vertex order. The exact isolated V8 check on a representative tetrahedral facet confirmed identical unordered geometry and reversed winding. The committed Node regression has not yet been run with native `npm test`.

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

## Preferred correction direction

Orient each triangle using the local tetrahedron's stored vertex values:

- compute the affine gradient of the tetrahedral piecewise-linear interpolant from its four positions and four scalar values; or
- use the vector from the negative-value vertex/inside centroid toward the positive-value vertex/outside centroid as an orientation witness.

The exact affine gradient is the stronger option because it is the gradient of the field the tetrahedron actually represents. In either case, extraction of an oriented mesh should not query the original procedural sampler after grid population.

A future acceptance test should mutate or remove `grid.sampler` after population and prove that both triangle positions **and winding** remain unchanged.

## Guardrails and next work

- Do not confuse this finding with TOP-006's field-versus-mesh contour geometry.
- Do not repair it by serializing an arbitrary callback as if it were stable provenance.
- Derive orientation from the sampled tetrahedral field, then re-run manifold orientation, signed-volume, and surface-normal tests.
- Test rotated tunnels and alternate cube/tetrahedron orientations separately; a fixed 0→6 body diagonal may introduce directional bias even after winding provenance is corrected.
