# TOP-006 — tetrahedral field versus emitted mesh

**Branch:** `revival/boot-to-planet-v0`  
**Experiment:** `TOP-006@1`  
**Default report:** `top-006-3ecd1e85`  
**Scope:** 18 canonical axial cuts, 3 grid phases, 3 wall thicknesses, both ends

## Why this test follows the independent mesh-section check

The previous cross-check proved that two triangle-plane intersection algorithms produce identical segment sets for the 18 TOP-006 planes. The next question is more fundamental: does the emitted triangle mesh reproduce the piecewise-linear scalar field defined by the exact six-tetrahedron decomposition used by the mesher?

This matters because TOP-006's stored-field section and its mesh are not two views of the same continuous interpolant:

- the blue field section is the restriction of the grid's trilinear interpolant;
- the amber mesh is generated from a piecewise-linear interpolant over six tetrahedra per cube.

The same scalar samples define both, but their interpolation inside a cube differs.

## Independent tetrahedral-field section

The new reference does not read or intersect mesh triangles. For each tetrahedron it:

1. clips the tetrahedron by the requested axial plane using its six edges;
2. evaluates the tetrahedron's affine scalar interpolant at the resulting triangular or quadrilateral slice polygon vertices;
3. orders that convex polygon in the section plane;
4. intersects the polygon boundary with the scalar zero level, which is a straight line segment within that tetrahedron;
5. de-duplicates shared segment keys between adjacent tetrahedra.

The existing mesh section is computed separately from the emitted triangles. The comparison is geometric rather than segment-key equality: triangle triangulation can split one continuous tetrahedral contour segment into two or more smaller line segments. We therefore compare sampled bidirectional point-to-polyline distance, total contour length, and section graph topology.

## Isolated V8 reproduction result

<badge color="success">18 / 18 cuts within tolerance</badge>

| Measure | Observed |
|---|---:|
| Canonical plane cuts | 18 |
| Maximum sampled bidirectional contour distance | 0.000008687 wu |
| Section tolerance | 0.000014286 wu |
| Maximum distance / tolerance | 0.608× |
| Maximum absolute total-length difference | 0.000058877 wu |
| Maximum relative total-length difference | approximately 0.0000042 |
| Topology loop-count disagreements | 0 |
| Open/branch topology disagreements | 0 |

All 18 cuts retained matching closed-loop, open-component, and branch-point counts. The selected difficult cut (phase 1, 0.5-cell remaining wall, negative end) has six closed loops in both the emitted mesh and independent tetrahedral-field section. Its mesh section contains 55 segments; the independent field section uses a different segmentation count because it does not inherit the mesh's internal quad-triangulation diagonals.

The maximum sampled Hausdorff-like distance is below the section tolerance. The small nonzero difference is consistent with Float32 mesh-position quantization and finite sampling of the distance metric. This is a bounded numerical agreement for these slices, not a proof over all possible planes.

The reference and durable regression source are committed at `tests/tetrahedral-plane-section.test.js`. The current result comes from an isolated V8 reproduction of the source algorithms. The new Node test has **not yet been run with the repository's native `npm test` command**.

## Interpretation update

For these 18 canonical, non-degenerate slices, the emitted Marching Tetrahedra surface agrees geometrically with an independently reconstructed section of its own fixed-tetrahedron piecewise-linear scalar field, within the stated tolerance.

This makes the current explanation materially stronger:

1. the plane-intersection routine agrees with an independent strict-crossing implementation;
2. the emitted mesh agrees with an independent section of the tetrahedral piecewise-linear field;
3. the remaining TOP-006 field-to-mesh difference is therefore best explained by the difference between the trilinear and tetrahedral piecewise-linear interpolation models, not by the current triangle-plane routine or by an observed mesh/PL-field mismatch in these 18 cuts.

This is still not an endorsement of Marching Tetrahedra as final matter authority. It is an attribution of a finite-resolution representation difference. The project still needs to decide which continuous field semantics are appropriate for stored matter, exact features, and later editing.

## Limits

- The cross-check covers the 18 default axial planes only.
- It does not cover arbitrary oblique planes, coplanar configurations, or planes passing close to tetrahedron/grid vertices.
- The distance comparison samples five points per emitted line segment; it is a numerical bidirectional polyline check, not a formal continuous Hausdorff proof.
- It does not validate triangle orientation or sampler-independent normals.
- The mesher still consults `grid.sampler` for finite-difference gradient direction when orienting triangles, although its vertex positions are derived from stored samples.
- Native repository tests, full build/check, browser verification, and Owner acceptance remain pending.

## Next research step

The next experiment should compare the trilinear and tetrahedral interpolants directly as geometric sets while keeping the analytic truth, stored vertex samples, world-space plane coordinates, and physical wall thickness fixed. Measure component correspondence, radial deviation, perimeter and enclosed-area error in addition to topology. Then repeat at higher resolutions and independent grid phases.

Do not turn this result into a decision to adopt tetrahedral interpolation everywhere. It validates one local reconstruction path on the tested slices; it does not solve persistent features, chunk ownership, adaptive LOD, material semantics, or planetary-scale matter continuity.
