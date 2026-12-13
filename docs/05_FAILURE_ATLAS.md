# Failure Atlas

Status: foundation v0.1

The atlas describes how the project can fail even when screenshots look convincing. Every implementation experiment should link observed failures to one or more entries here and add new entries when necessary.

Severity:

- **critical** — invalidates a global foundation unless a bounded, demonstrated fix exists;
- **major** — blocks a required use case or corrupts evidence;
- **moderate** — may be acceptable within a documented operating envelope;
- **minor** — quality or tooling issue that does not change world meaning.

## F-001 — Detectable partition seam

- Severity: critical
- Mechanism: chunk, patch, worker, LOD, or sector boundaries use incompatible samples, ownership, topology, or orientation.
- Symptoms:
  - cracks or normal discontinuities;
  - tunnels changing cross-section;
  - edits stopping at boundaries;
  - physics contacts changing when crossing a chunk edge;
  - a structure bending or rotating at a data boundary.
- Smallest test: place one sharp plane, one thin tunnel, and one smooth field feature exactly across a boundary; compare with the same scene translated away from the boundary.
- Reject condition: error depends materially on boundary placement and cannot be bounded below the declared tolerance.

## F-002 — Global axis leakage

- Severity: critical for natural matter foundation
- Mechanism: regular substrate directions visibly influence reconstruction, erosion, fracture, cuts, or tunnels.
- Symptoms:
  - diagonal operations look rougher than axis-aligned operations;
  - cracks prefer three or a small set of directions without material justification;
  - repeated cubic or crystalline signatures across the planet.
- Smallest test: rotate an identical wedge, tunnel, crack seed, and erosion operator through a fixed direction set and align outputs back for comparison.
- Metrics: Hausdorff-like surface distance, volume error, topology difference, direction histogram, spectral anisotropy.
- Reject condition: orientation variation remains visually or physically dominant at practical resolution and cost.

## F-003 — Topology collapse during LOD

- Severity: critical
- Mechanism: coarsening averages away thin solids or narrow voids.
- Symptoms:
  - tunnel closes;
  - cave connects to another cave;
  - thin wall disappears;
  - support bridge breaks;
  - crack heals after unload/reload.
- Smallest test: a ladder of void and solid features with controlled thickness crosses several LOD levels.
- Reject condition: significant topology changes without explicit permission or a preserved topological record.

## F-004 — Persistent feature drift

- Severity: major to critical
- Mechanism: remeshing or resampling moves sharp edges, planar cuts, strata, or anchors.
- Symptoms:
  - wall becomes rounded;
  - foundation anchor migrates;
  - exact cut changes angle after reload;
  - thin ore seam changes thickness.
- Smallest test: repeated refine → coarsen → save → load cycles on exact analytic features.
- Reject condition: accumulated drift exceeds feature tolerance or grows without bound.

## F-005 — Matter loss or creation

- Severity: critical
- Mechanism: resampling, clipping, fragment conversion, settling, or overlap rules fail to conserve material quantities.
- Symptoms:
  - extracted rock weighs less or more than the removed region;
  - repeated LOD changes alter mass;
  - debris reintegration fills more volume than was detached;
  - material mixtures change composition.
- Smallest test: remove a known analytic volume, transfer it through one representation cycle, and integrate quantities before and after.
- Reject condition: unexplained error exceeds a declared tolerance or grows systematically with repeated transitions.

## F-006 — Double ownership

- Severity: critical
- Mechanism: source matter remains authoritative while a fragment, particle set, structure, or settled field also claims it.
- Symptoms:
  - a detached rock exists both in terrain and as a rigid body;
  - mass doubles after reloading;
  - deletion of one representation removes unrelated matter.
- Smallest test: instrument every transition with unique matter batch IDs and assert that authoritative ownership cardinality is exactly one.
- Reject condition: the architecture requires long-lived ambiguous authority rather than temporary projections.

## F-007 — Ownership gap

- Severity: critical
- Mechanism: a transition removes source authority before destination state is valid.
- Symptoms:
  - matter disappears after worker failure;
  - partial save loses active debris;
  - crash during reintegration corrupts the region.
- Smallest test: interrupt each transition phase and reload the last committed state.
- Reject condition: no transactional or recoverable transition protocol can be defined.

## F-008 — Nonlocal edit explosion

- Severity: critical
- Mechanism: local edits trigger global tessellation, relaxation, operation replay, or dependency invalidation.
- Symptoms:
  - tunnel edit time grows with planet size;
  - one cell insertion renumbers distant cells;
  - background chunks rebuild after unrelated work.
- Smallest test: run the same fixed-size edit on increasingly large untouched worlds.
- Reject condition: time or invalidated data scale with total world size rather than bounded physical and hierarchy neighborhoods.

## F-009 — Unbounded edit-history replay

- Severity: critical for procedural-plus-delta models
- Mechanism: reconstructing a region requires replaying all past global operations or a linearly growing local history forever.
- Symptoms:
  - load time grows with world age;
  - operation order changes results;
  - editing becomes progressively slower.
- Smallest test: apply thousands of overlapping local operations, then measure cold reconstruction and compaction.
- Reject condition: no bounded compaction or local baking strategy preserves required features and quantities.

## F-010 — Generator version contradiction

- Severity: major to critical
- Mechanism: untouched procedural base changes beneath persistent deltas when generator code evolves.
- Symptoms:
  - terrain appears inside a saved tunnel;
  - material under a building changes;
  - old deltas reference geometry that no longer exists.
- Smallest test: replay one saved delta set against intentionally altered base generators.
- Reject condition: the model cannot freeze, version, bake, or migrate affected regions.

## F-011 — Precision collapse at planetary coordinates

- Severity: critical
- Mechanism: small geometry is represented directly with insufficient floating-point precision far from the global origin.
- Symptoms:
  - vehicle parts jitter;
  - narrow gaps vanish;
  - contact normals flicker;
  - camera-relative rendering disagrees with physics.
- Smallest test: place identical millimetre- or centimetre-scale structures at increasing global distances while keeping the same local scene.
- Reject condition: local-frame or hierarchical-coordinate strategies cannot preserve required tolerance without teleport-like world changes.

## F-012 — Local-frame seam

- Severity: critical
- Mechanism: changing numerical frames mutates world geometry, momentum, orientation, constraints, or ownership.
- Symptoms:
  - rigid body jumps when crossing a frame boundary;
  - accumulated orientation changes unexpectedly;
  - two workers disagree on the same global point.
- Smallest test: move a constrained assembly repeatedly across frame transitions and compare with an equivalent stationary-frame reference.
- Reject condition: frame changes are observable as world events.

## F-013 — Structure–terrain interface dishonesty

- Severity: critical for the project vision
- Mechanism: exact structures and natural matter use incompatible contact, support, volume, or failure semantics.
- Symptoms:
  - foundations float or sink arbitrarily;
  - undercutting does not affect support;
  - terrain overlaps exact solids;
  - attached soil duplicates on detachment;
  - forces are transferred through render geometry artifacts.
- Smallest test: exact slab on deformable ground, embedded anchor, undercut column, excavated footing, and detached rock carrying a bolted structure.
- Reject condition: the only workable solution forces constructions into terrain cells or makes terrain a static visual collider.

## F-014 — Feature-system explosion

- Severity: major to critical
- Mechanism: preserving every important detail creates a second authoritative mesh or an unbounded constraint graph.
- Symptoms:
  - metadata scales with all surface triangles;
  - edits require global feature conflict resolution;
  - field and feature geometry disagree.
- Smallest test: repeatedly create and simplify dense sharp detail, measuring feature count, conflict rate, and reconstruction cost.
- Reject condition: explicit features cannot remain sparse, semantic, and locally maintainable.

## F-015 — Active-region thrashing

- Severity: major
- Mechanism: matter repeatedly activates and deactivates near thresholds, causing cost spikes and state drift.
- Symptoms:
  - debris alternates between particles and static field;
  - LOD flicker changes mass or geometry;
  - frame time spikes near simulation boundaries.
- Smallest test: oscillate camera, load, or stress near activation thresholds for many cycles.
- Required mitigation: hysteresis, stability criteria, deferred batching, and invariant checks.

## F-016 — Settling destroys material meaning

- Severity: critical for multi-state matter
- Mechanism: granular or fluid state is baked to static matter without preserving quantity, composition, porosity, macrostructure, or important fragments.
- Symptoms:
  - gravel becomes solid rock;
  - mixed materials homogenize incorrectly;
  - pile volume shrinks unpredictably;
  - large stones vanish.
- Smallest test: known mixture and fragment size distribution settles, unloads, reloads, and reactivates.
- Reject condition: no bounded static summary can reproduce required later behavior.

## F-017 — Browser main-thread starvation

- Severity: major engineering failure
- Mechanism: generation, meshing, metrics, or serialization blocks UI and rendering.
- Symptoms:
  - long frozen frames;
  - browser unresponsive warnings;
  - input and experiment cancellation fail.
- Smallest test: run each experiment at increasing sizes with main-thread long-task instrumentation.
- Required mitigation: workers, chunked scheduling, cancellation, progress, hard budgets.

## F-018 — Memory cliff and garbage-collection instability

- Severity: major to critical for web viability
- Mechanism: transient arrays, object-heavy cells, or duplicate projections create memory spikes.
- Symptoms:
  - sudden tab crash;
  - repeated long GC pauses;
  - memory not released between runs.
- Smallest test: repeated experiment create/destroy cycles and peak-memory estimates from typed-array ownership.
- Reject condition: practical scenes require unpredictable allocation multiples or object-per-sample designs without bounded pooling.

## F-019 — GPU result masks CPU truth

- Severity: major research-integrity failure
- Mechanism: visually interpolated GPU output appears smooth while authoritative samples, topology, or conservation are wrong.
- Symptoms:
  - beautiful shader surface disagrees with exported metrics;
  - changing camera changes apparent result;
  - raw cells reveal missing matter.
- Smallest test: compare analytic truth, CPU reference, raw samples, extracted mesh, and shader output separately.
- Reject condition: claims rely only on final shaded images.

## F-020 — Cross-device nondeterminism corrupts comparisons

- Severity: moderate to major
- Mechanism: GPU precision, parallel reduction order, browser engines, or undefined numeric behavior change results.
- Symptoms:
  - same replay yields materially different topology or metrics;
  - pass/fail depends on device.
- Smallest test: export canonical input and compare reference metrics across browsers/devices.
- Mitigation: deterministic CPU reference, tolerance-based acceptance, versioned execution backend.

## F-021 — Small-planet false negative

- Severity: methodology failure
- Mechanism: exaggerated curvature makes ordinary buildings or local grids look invalid even though the target radius would make the effect negligible.
- Smallest test: repeat the same local scene at several radius-to-feature ratios.
- Mitigation: classify topology-amplifying and use-scale experiments separately.

## F-022 — Large-planet false confidence

- Severity: methodology failure
- Mechanism: huge radius hides global seams, orientation transport errors, and closure problems.
- Smallest test: every global architecture also runs on a deliberately tiny planet where one orbit is cheap and visually obvious.

## F-023 — Toy algorithm has no scaling path

- Severity: critical research-program failure
- Mechanism: a beautiful local prototype requires uniform global storage, global remeshing, or O(world-size) queries.
- Smallest test: write an explicit asymptotic and memory model before promoting any candidate.
- Reject condition: scaling relies only on future hardware or unspecified optimization.

## F-024 — Metrics reward the wrong thing

- Severity: major research-integrity failure
- Mechanism: one scalar score hides topology loss, feature drift, or severe local outliers.
- Symptoms:
  - low average error despite a closed tunnel;
  - good volume conservation despite displaced material boundary;
  - stable FPS from silently skipped work.
- Required mitigation: multi-metric reports, failure flags, worst-case regions, and raw evidence views.

## F-025 — Attractive pattern lock-in

- Severity: major strategic failure
- Mechanism: Fibonacci, Voronoi, BCC, or another visually pleasing pattern becomes the project identity before full lifecycle tests.
- Smallest test: require every candidate to show cells, neighbors, edit locality, LOD, structure interface, and transfer losses before promotion.
- Reject condition: rationale is primarily visual resemblance or conceptual elegance.

## F-026 — Local section topology diverges from analytic truth

- Severity: major — research-integrity failure; can invalidate the interpretation of a locally inspected tunnel even while whole-mesh topology passes.
- Mechanism observed: the reconstructed closed triangle surface intersects an axial plane in a different number of connected closed contours than the analytic matter boundary. The discrepancy changes with remaining annular-wall thickness and scalar-grid phase.
- Symptoms:
  - spurious small closed loops appear beside the expected host and bore contours;
  - one or both expected contours disappear while the analytic wall still has positive thickness;
  - the total surface remains closed, manifold, and globally genus one, so ordinary whole-mesh checks do not expose the local failure.
- Smallest current reproduction: `TOP-005@1`, report `top-005-15cce0e3`; radius 10 wu, 24 cells per axis, padding 5, tunnel radius 2 cells; three scalar-grid phases; annular wall levels 1.5, 0.5, and 0.1 cells; both axial ends of each configuration.
- Quantitative evidence:
  - 18 analytic-versus-mesh sections;
  - 13 sections (72.22%) have a different closed-contour count;
  - by wall thickness: 1/6 mismatches at 1.5 cells, 6/6 at 0.5 cells, 6/6 at 0.1 cells;
  - maximum 4 extra loops and maximum 2 missing loops in one section;
  - across all three source runs: one connected boundary component, Euler characteristic 0, genus 1, zero boundary edges, zero non-manifold edges.
- Worst retained diagnostic cut: phase 1, offset `[0.25, -0.25, 0.1]`, remaining wall thickness 0.5 cells; analytic truth has 2 contours and the candidate mesh has 6.
- Additional separation evidence: `TOP-006@1`, report `top-006-3ecd1e85`, uses one `ScalarVertexGrid` instance to derive both the raw trilinear-plane field section and its Marching Tetrahedra mesh. The field section mismatches analytic truth in 12/18 cuts (66.67%); the mesh section mismatches in 13/18 (72.22%). Four cuts differ between the stored field and mesh section; in one cut the raw field matches analytic truth but the mesh does not. All three global meshes remain one connected genus-one surface.
- Interpretation: a substantial portion of the defect is already present in the sampled scalar field before meshing. A smaller but nonzero discrepancy appears between the stored trilinear field section and the derived triangle-mesh section. This does not yet prove whether that second discrepancy comes from tetrahedral reconstruction or the plane/triangle intersection routine; an independent mesh-section implementation is still required.
- Status: **observed / partially separated / open**. TOP-005 establishes the local truth mismatch; TOP-006 separates sampled-field loss from field-to-mesh divergence without yet attributing the latter to one implementation stage.
- Reproduction: run `TOP-005@1` and `TOP-006@1`; inspect `evidence.sectionSweep`, `evidence.bandSummaries`, and the selected three-way `evidence.section`.
- Next falsification work: verify candidate microloops against an independent triangle-plane intersection implementation; compare field contour geometry (not only counts); then test refinement and phase changes at the same physical wall thickness.
- Guardrail: do not infer correct local topology from a closed, manifold, globally genus-one surface alone. Do not repair by silently hiding short loops or by changing the truth contour.

## F-027 — Stored trilinear field and derived mesh sections disagree

- Severity: major — a mesh projection can add or remove a local contour relative to the exact scalar samples from which it was reconstructed.
- Mechanism observed: the restricted trilinear interpolant of a populated scalar-vertex grid and the triangle mesh extracted from that same grid do not always produce the same axial section topology.
- Smallest current reproduction: `TOP-006@1`, report `top-006-3ecd1e85`; same radius, resolution, padding, tunnel radius, phases and remaining-wall levels as F-026.
- Quantitative evidence:
  - 18 identical physical section planes are evaluated against analytic truth, stored-field restriction, and extracted mesh;
  - the stored field differs from truth in 12/18 sections;
  - the mesh differs from truth in 13/18;
  - stored field and mesh differ from one another in 4/18;
  - one section matches analytic truth in the stored field but not in the mesh;
  - no field or mesh section in this sweep has an open component or branch point.
- Example: phase 1, remaining wall thickness 1.5 cells, positive axial end — the raw field has the expected two loops, but the mesh section has three. At the selected worst cut (phase 1, 0.5 cells, negative end), the raw field has zero loops while the mesh section has six.
- Independent triangle-plane cross-check: a strict negative/positive edge-crossing implementation produced identical unoriented segment sets for all 18 canonical cuts; there were zero degenerate crossing triangles, zero mesh vertices within one section tolerance of a cut, and minimum mesh-vertex clearance was 151.97× tolerance. The selected six-loop cut had 55 segments in both implementations. Durable test: `tests/topology-section-independent.test.js`.
- Independent tetrahedral-field cross-check: a separate method clips each fixed tetrahedron to the plane and intersects its affine scalar interpolant with zero, without reading mesh triangles. On all 18 cuts, its emitted contour graph matched the mesh section's loop/open/branch topology; maximum sampled bidirectional contour distance was 0.000008687 wu against a 0.000014286 wu tolerance (0.608×); maximum total contour-length difference was 0.000058877 wu (relative maximum approximately 0.0000042). The difficult selected cut has six loops in both. Durable test: `tests/tetrahedral-plane-section.test.js`.
- Segment counts between the mesh and tetrahedral-field sections may differ because the mesh's internal quad diagonals subdivide continuous line segments. This is a segmentation difference, not a geometric mismatch; geometry is compared with point-to-polyline distance and total length.
- Source-level mechanism: the raw-field section restricts the grid's trilinear interpolant, while Marching Tetrahedra constructs a piecewise-linear zero surface over a fixed six-tetrahedron cube decomposition. Same vertex samples do not imply the same continuous interpolant. The mesher also consults `grid.sampler` for triangle-winding orientation, although vertex positions are derived from stored samples.
- Status: **observed / triangle-plane implementation hypothesis falsified for 18 canonical cuts / emitted mesh agrees with its tetrahedral piecewise-linear field within tested tolerance / trilinear-versus-tetrahedral interpolation is the leading explanation**. This remains limited to the tested axial cuts and does not select tetrahedral interpolation as final matter authority.
- Verification boundary: both new durable Node regression files are committed, but neither has yet been run with the repository's native `npm test`. The numeric cross-checks are from isolated V8 source-algorithm reproductions.
- Next falsification work: compare the trilinear and tetrahedral interpolants directly against analytic truth with fixed world-space tunnel radius and wall thickness; sweep resolution and phase independently; measure component correspondence, contour distance, radial deviation, perimeter, and enclosed-area error.
- Guardrail: do not attribute the 18-cut mismatch to the triangle-plane routine; do not generalize these checks to arbitrary or coplanar planes; do not infer correct geometry from matching loop counts.

## F-028 — Section topology agreement masks geometric drift

- Severity: major — a topology-only acceptance metric can incorrectly suggest that a reconstructed section is faithful.
- Mechanism: section comparisons count closed loops, open components, and branch points but do not compare contour coordinates, radii, perimeter, enclosed area, or geometric distance.
- Symptoms:
  - a contour is displaced or has the wrong radius while retaining the expected loop count;
  - a smooth circle becomes anisotropic or faceted without changing its number of components;
  - two candidate representations have identical section graphs but materially different boundaries;
  - a report describes a low topology-mismatch count as though it measured overall geometric fidelity.
- Smallest test: compare the analytic truth, stored-field section, tetrahedral-field section, and emitted mesh at identical physical planes; retain component correspondence and calculate bidirectional point-to-curve distance, radial error, perimeter, and enclosed-area error.
- Metrics: maximum and percentile bidirectional contour distance; signed radial deviation where a radial reference is valid; perimeter and enclosed-area error; component correspondence; topology as a separate independent axis.
- Status: **measurement gap exposed in TOP-006**. This records an acceptance-method limitation; it does not assert that every topology-matching section is already known to be geometrically wrong.
- Guardrail: never use loop-count agreement as a substitute for contour geometry. Report topology and geometry independently.

## F-029 — Triangle winding depended on a live, non-stored sampler

- Severity: major — oriented surface provenance must be reproducible from the stored scalar samples.
- Historical mechanism: Marching Tetrahedra computed triangle positions from `grid.values`, but `orientAndAppend` used finite-difference gradients from `grid.sampler` to choose winding. Mutating only the callback reversed some face normals while leaving samples and undirected geometry unchanged.
- Scope boundary: this did not move the mesh surface or explain TOP-006's section-position differences. It affected oriented-surface provenance, normals, back-face behavior, signed-volume interpretation, and downstream normal-dependent operations.
- Historical reproduction: populate one sphere grid; extract a mesh; replace only the sampler with its negation while leaving every stored grid value and vertex position unchanged; the former implementation reversed the second and third vertices of affected triangles.
- Correction implemented on `revival/boot-to-planet-v0`:
  - For each tetrahedron, classify its four vertices from the stored scalar values.
  - Compute the centroid of its non-positive vertices and the centroid of its positive vertices.
  - Orient each emitted triangle so its normal points from the inside centroid toward the outside centroid.
  - Do not query `grid.sampler` during regular Marching Tetrahedra extraction.
  - The mesh metadata now declares `stored-tetrahedral-inside-outside-centroids`.
- Regression changed from demonstrating the defect to requiring that inverting or removing the sampler after grid population leaves all emitted positions and winding unchanged. It also checks outward normals on the bounded sphere fixture.
- Implementation commits: source `416486679776682c130a4f0cd9ab6d2945a9e171`; regression `1b8e88990e8f3f71f0428d1c7d0dc115a7c20363`.
- Status: **source correction implemented / regression authored / native test, full suite, build and browser consumers not yet verified**. Do not mark fixed or core-verified until those checks run.
- Next falsification work: run the focused regression and full native suite; then test rotated tunnels, alternative grid phases, face-normal consistency, and signed-volume orientation.
- Guardrail: this correction applies only to the regular cube/tetrahedron extractor. It does not repair the separate transition-path provenance gap F-030, and it does not address F-027's trilinear-versus-tetrahedral contour geometry.

## F-030 — Transition tetrahedral extraction bypasses stored field samples

- Severity: major — a transition region can be reconstructed from a live callback rather than the same versioned scalar samples owned by its neighboring fine/coarse regions.
- Mechanism observed: the 2:1 transition scenario builds populated fine and coarse `IndependentScalarChunk` grids, but `extractTetrahedraSurface` receives only transition tetrahedron positions and a live `sampler`. It evaluates that callback at all four vertices of each transition tetrahedron and calls it again for finite-difference winding.
- Current-fixture check: at fine resolution 32, the transition cell's nine fine-exit vertices, four coarse-exit corners and centre all map to existing fine-grid vertices. Across sphere, tunnel and planar-cut fields and three phases, 3,584 vertex occurrences per phase had zero unmappable addresses and zero coordinate error; coarse boundary samples exactly matched every-second fine-grid values. No additional sampler call is required to retrieve these values.
- Scope boundary: no current exit mismatch is attributed to this dependency; the bounded transition battery still passes its exact exit gate. The issue is that the code does not enforce shared sample ownership/provenance and can silently diverge if the callback revision or source changes independently of the stored grids.
- Status: **source-level bypass identified / exact 2:1 fine-grid mapping verified in isolated V8 / durable regression committed / native test pending**. Sources: `tests/transition-feature-sample-provenance.test.js`, `docs/TRANSITION_FEATURE_SAMPLE_PROVENANCE.md`.
- Preferred correction: carry four explicit stored scalar values with each transition tetrahedron, derive its affine PL gradient from those values, and pass the same generic tetrahedron clipping kernel used by full-fine feature projection.
- Next falsification work: integrate a shared stored-value tetrahedron kernel into fine, 22-tet transition, and coarse regions; preserve exact fine/coarse exit sets; test feature IDs, topology, host-surface geometric continuity, and normals across all three regions.
- Guardrail: do not claim a current visible seam from this finding alone; do not treat a shared callback as a durable field-ownership contract.

## Failure-report template

Every observed failure should record:

```text
Failure ID:
Experiment ID and version:
Seed and parameters:
Representation candidate:
Expected invariant:
Observed symptom:
Quantitative evidence:
Raw-view evidence:
Boundary / orientation / scale conditions:
Reproduction steps:
Likely mechanism:
Containment attempt:
Status: open | bounded | fixed | accepted | disqualifying
```
