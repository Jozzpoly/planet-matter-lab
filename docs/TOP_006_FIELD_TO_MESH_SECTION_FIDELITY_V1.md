# TOP-006 — Tunnel field-to-mesh section fidelity v1

**Status:** source implemented and isolated-V8 tested; candidate intentionally reports **FAIL** for local section topology. Browser rendering and Owner verification are pending.  
**Branch:** `revival/boot-to-planet-v0`  
**Report:** `top-006-3ecd1e85`  
**Related failures:** F-026 and F-027

## Research question

TOP-005 established that a globally closed genus-one tunnel can have locally incorrect axial sections. It did not isolate where that discrepancy first appears.

TOP-006 compares three representations at the **same world-space plane**:

1. **Analytic truth:** the exact host sphere and X-axis bore geometry.
2. **Stored scalar field:** the trilinear interpolant restricted to the plane, using only the populated scalar-vertex samples.
3. **Extracted triangle mesh:** the same grid's Marching Tetrahedra mesh, intersected with the plane.

The point is not to assume that the mesh is wrong. It is to find out whether the sampled field already lost or changed the topology before surface extraction, and whether the mesh section then differs from the field section.

## Method and provenance

For each phase, TOP-006 creates one `ScalarVertexGrid` from the tunnel's analytic implicit field. It then uses that same grid instance to:

- call `extractTrilinearPlaneSegments`, which reads `grid.values` and interpolates between stored vertex layers along the plane normal; and
- call `extractMarchingTetrahedra`, producing the mesh that is intersected by the existing triangle-plane section routine.

The raw-field extractor does not call `grid.sampler` after grid construction. Its in-plane bilinear cells are resolved with the asymptotic decider. The decision compares the sign of the bilinear saddle value with the sign at the first corner; the sign alone is insufficient because either diagonal may be positive.

Every cut uses one physical coordinate derived from the analytic host radius, tunnel radius, and remaining wall thickness. Both axial ends are tested. The same stored scalar values and extracted mesh supply both candidate views.

Default setup:
- host radius 10 wu;
- 24 cells per axis, padding 5;
- tunnel radius 2 cells;
- remaining wall levels 1.5, 0.5, and 0.1 cells;
- three deterministic phase offsets: `[0,0,0]`, `[0.25,-0.25,0.1]`, and `[-0.49,0.49,-0.3]`;
- both axial ends: 18 sections total.

## Default result

<badge color="warning">Candidate assessment: FAIL</badge>

<badge color="success">Run integrity: PASS</badge>

| Representation / comparison | Mismatched sections |
|---|---:|
| Stored-field topology vs analytic truth | 12 / 18 (66.67%) |
| Extracted-mesh topology vs analytic truth | 13 / 18 (72.22%) |
| Extracted-mesh topology vs stored-field topology | 4 / 18 (22.22%) |
| Field matches truth but mesh does not | 1 / 18 |
| Field fails but mesh matches truth | 0 / 18 |

All mismatch counts above are **topological only**: the test compares closed-loop, open-component, and branch-point counts. It does not compare the contours' coordinates, radii, perimeters, enclosed areas, or bidirectional distances. A matching loop count is therefore not evidence of geometric agreement; the measured mismatch fractions are lower bounds on the number of problematic cuts, not a complete geometric-fidelity score.

All three whole meshes still preserve one connected genus-one surface, Euler characteristic zero, zero boundary edges, and zero non-manifold edges. This confirms that global topology does not provide a sufficient guarantee for the local sections.

### By remaining wall thickness

| Wall thickness | Sections | Field / truth mismatches | Mesh / truth mismatches | Mesh / field differences |
|---:|---:|---:|---:|---:|
| 1.5 cells | 6 | 0 | 1 | 1 |
| 0.5 cells | 6 | 6 | 6 | 2 |
| 0.1 cells | 6 | 6 | 6 | 1 |

The pattern has at least two distinct parts:

- At 0.5 and 0.1 cells, the stored trilinear field already loses or changes contours in every tested cut. This is a pre-meshing information/topology limitation for these sampled fields.
- In four cuts, the triangle-mesh section differs from the trilinear field section. In one cut the stored field still matches analytic truth but the mesh has an extra loop. In other cuts the mesh adds or removes loops relative to an already incorrect field.

### Selected diagnostic cut

The selected panel shows phase 1, offset `[0.25,-0.25,0.1]`, remaining wall thickness 0.5 cells, negative axial end.

- Analytic truth: 2 contours
- Stored trilinear field: 0 contours
- Extracted triangle mesh: 6 contours

This is intentionally selected because it makes all three layers' disagreement visible in one fixed plane.

## What this establishes — and what it does not

## Independent triangle-plane cross-check

The 18 canonical cuts were independently recomputed with a strict negative/positive edge-crossing method. All 18 unoriented segment sets were identical to the existing triangle-plane routine; there were zero ambiguous crossing triangles and zero mesh vertices within one section tolerance of a cut. The minimum vertex clearance was 151.97 times the section tolerance. The selected diagnostic cut retained 55 segments and six closed loops in both implementations.

This falsifies the plane-intersection routine as the cause of the TOP-006 field-to-mesh differences for these 18 cuts. It does not establish arbitrary-plane correctness. See `docs/TOP_006_INDEPENDENT_SECTION_CROSSCHECK_V1.md` and the durable regression at `tests/topology-section-independent.test.js`. The new Node test has not yet been run with the repository's native test command.

Source inspection also confirms that TOP-006 compares two different interpolation models: a trilinear grid interpolant versus a piecewise-linear field over a fixed six-tetrahedron decomposition. The next experiment must isolate that model transition directly.

Established:
- The sampled scalar field itself can already disagree with analytic topology before meshing.
- The triangle-mesh section can also differ from the restricted trilinear field section.
- Whole-mesh genus/manifold checks can pass while local truth/field/mesh sections disagree.
- The new asymptotic-decider test covers both signs of the alternating diagonal pattern.

Not established:
- Both independent checks cover the 18 canonical TOP-006 planes only; arbitrary oblique, near-vertex, and coplanar cases remain open.
- The bidirectional distance is sampled along line segments (five samples per segment), not a formal continuous Hausdorff proof.
- This does not validate triangle orientation or sampler-independent normals.
- The trilinear-versus-tetrahedral geometric error has not yet been measured against analytic truth with fixed physical wall thickness over a resolution ladder.
- No authoritative material cross-section, editable matter volume, or planetary-scale continuity is delivered.

## Independent tetrahedral-field reconstruction

A second independent check now compares the emitted mesh with the piecewise-linear scalar field defined by the exact six-tetrahedron cube decomposition. This reference does not read or intersect mesh triangles: it clips each tetrahedron to the plane, evaluates its affine field on the resulting polygon, and intersects that polygon with zero.

Across the same 18 canonical cuts:
- sampled bidirectional contour distance: maximum **0.000008687 wu**;
- section tolerance: **0.000014286 wu**;
- maximum sampled distance: **0.608× tolerance**;
- maximum total contour-length difference: **0.000058877 wu** (relative maximum approximately **0.0000042**);
- topology loop-count disagreements: **0/18**;
- open-component and branch-point disagreements: **0/18**.

The difficult selected cut retains six loops in both representations. Segment counts are not expected to match: the emitted mesh's internal quad diagonals can split one continuous zero-line segment into smaller pieces. The geometry comparison therefore uses bidirectional point-to-polyline distance and total length, not segment-key equality.

This strengthens the attribution: for these 18 canonical slices, the triangle-plane routine is independently cross-checked, and the emitted mesh agrees with an independent section of its own tetrahedral piecewise-linear field within tolerance. The remaining difference from the trilinear section is best explained by the two interpolation models, not by an observed error in the triangle-plane routine or mesh-versus-tetrahedral-field geometry.

The durable Node regression is `tests/tetrahedral-plane-section.test.js`. The current numbers were obtained in an isolated V8 reproduction of the source algorithms; the new Node test has **not yet run under the repository's native `npm test` command**. See `docs/TOP_006_TETRAHEDRAL_FIELD_RECONSTRUCTION_V1.md`.

## Reproduction

Open the Workbench experiment `TOP-006@1`. Its section panel overlays:

- green — analytic truth;
- blue — stored trilinear scalar-field section;
- amber — extracted triangle-mesh section.

The selected cut is fixed for this experiment version. It is not movable because the report stores the section samples for that selected view only; moving one of the three curves without recomputing the other two would create a false comparison.

Inspect `evidence.sectionSweep` for all 18 rows and `evidence.bandSummaries` for the thickness-level summaries.

## Next falsification work

1. Compare the trilinear and tetrahedral interpolants directly against analytic truth with fixed world-space tunnel radius and wall thickness.
2. Sweep resolution and grid phase independently; do not keep the feature thickness in cell units when testing convergence.
3. Measure component correspondence, sampled bidirectional contour distance, radial deviation, perimeter, and enclosed-area error alongside topology.
4. After the interpolation semantics are understood, test feature-constrained preservation and local refinement against the same frozen fixtures.

Do not hide short loops, loosen loop equality, or modify the analytic truth to make a candidate pass.

## Verification boundary

The exact TOP-006 test bodies passed **3/3** in an isolated V8 harness. The trilinear section test bodies passed **6/6**, including the asymptotic-decider sign cases, sub-cell normal interpolation, and the check that the source sampler is not called after grid population.

TOP-006 was also executed in an isolated V8 runtime: report `top-006-3ecd1e85`, integrity `pass`, candidate `fail`, 12/18 field mismatches, 13/18 mesh mismatches, 4/18 field-to-mesh topology differences, and 0/3 global topology mismatches. The exact RunRecord and JSON serializer implementations preserved the typed field and mesh evidence.

This is not yet the repository's full `npm test`, `npm run check`, or `npm run build`; nor is it browser-verified or Owner-verified. No GitHub Actions workflow was triggered.
