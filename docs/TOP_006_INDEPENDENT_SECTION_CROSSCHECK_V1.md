# TOP-006 — independent triangle-plane cross-check

**Branch:** `revival/boot-to-planet-v0`  
**Experiment:** `TOP-006@1`  
**Base report:** `top-006-3ecd1e85`  
**Scope:** the 18 canonical axial cuts in the default TOP-006 sweep

## Question

Could the four stored-field-versus-mesh topology disagreements be caused by the existing triangle-plane intersection routine rather than by the extracted mesh?

## Independent method

The current routine treats vertices within a tolerance as lying on the plane, handles on-plane edges, and otherwise intersects sign-changing triangle edges. The independent reference uses a deliberately narrower generic-plane contract:

1. measure the minimum absolute distance from every mesh vertex to the target plane;
2. require every vertex to be farther than 100 section tolerances from that plane;
3. for each triangle, partition its vertices by strict negative and positive plane-distance signs;
4. intersect every negative/positive pair and require exactly two intersection points for each straddling triangle;
5. quantize and compare the resulting unoriented segment sets.

This avoids sharing the current routine's on-plane tolerance handling or its edge-by-edge case logic. The test regenerates each of the three meshes from the default manifest and checks both axial ends at all three wall thicknesses.

## Result

<badge color="success">18 / 18 segment sets identical</badge>

| Check | Result |
|---|---:|
| Canonical plane cuts | 18 |
| Different segment keys | 0 |
| Crossing triangles with other than two strict hits | 0 |
| Mesh vertices within one section tolerance of a plane | 0 |
| Minimum vertex clearance | 0.002171 wu |
| Section tolerance | 0.000014286 wu |
| Minimum clearance / tolerance | 151.97× |

The phase meshes contained 5,304, 6,672, and 6,652 triangles. The selected worst cut (phase 1, 0.5-cell remaining wall, negative end) produced 55 segments and six closed loops in both implementations, with no open component or branch point.

The isolated V8 reproduction of this check returned zero segment-set differences across all 18 cuts. A durable Node test was added at `tests/topology-section-independent.test.js`; it compares the actual repository intersection routine with the independent strict-crossing reference. The committed Node test has **not yet been run under the repository's native `npm test` command**.

## Interpretation

For these 18 non-degenerate canonical cuts, the existing triangle-plane intersection routine is not a credible explanation for the observed field-to-mesh topology differences. Its segment sets agree exactly with a second implementation, and the plane positions are not close to mesh vertices.

The source code exposes a more important distinction:

- `extractTrilinearPlaneSegments` restricts the grid's **trilinear interpolant** to the plane. Its in-plane restriction is bilinear.
- `extractMarchingTetrahedra` divides each grid cube into a fixed set of six tetrahedra and linearly interpolates the stored vertex values inside each tetrahedron. This creates a **piecewise-linear tetrahedral interpolant**, not the same trilinear interpolant.

Sharing the same vertex samples therefore does not make the two continuous fields identical. At finite resolution, their zero surfaces can differ, and a narrow annular wall can gain or lose local section loops during that change of interpolation model. TOP-006 has exposed this representation boundary; it has not yet shown whether the tetrahedral reconstruction is the best or required choice for the eventual matter authority.

One additional implementation caveat: the Marching Tetrahedra routine uses `grid.sampler` for finite-difference gradient orientation when choosing triangle winding. The triangle positions are interpolated from stored grid values, but the orientation step is not fully sampler-independent. This does not explain the section-position mismatch, but it should be separated from stored-field-derived normal/orientation work later.

## Limits

This result is limited to the 18 tested planes and their non-degenerate vertex clearance. It is not a proof for arbitrary, oblique, near-vertex, or coplanar cuts. It does not validate the full mesher against an independent tetrahedral-field reconstruction, and it does not measure contour position or shape when loop counts agree.

## Next falsification

The next experiment should compare three explicitly named objects, without conflating them:

1. stored trilinear scalar field;
2. fixed-tetrahedron piecewise-linear scalar field derived from the same vertex values;
3. mesh surface emitted from that tetrahedral field.

First prove that (2) and (3) have identical section geometry. Then measure geometric differences between (1) and (2): bidirectional contour distance, radial error, enclosed area, component correspondence, and topology. Repeat at higher resolution while holding the physical wall thickness fixed, and vary phase independently.

Do not relabel TOP-006's 4/18 as a generic mesh failure. It is a topological disagreement between two different interpolation models, with the plane-intersection implementation independently cross-checked for these 18 cases.
