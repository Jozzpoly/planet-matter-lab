# C0-S0b — topology candidate audit: Track C, MCPro and material semantics

**Date:** 2026-12-06  
**Branch:** `revival/boot-to-planet-v0`  
**Scope:** research and source audit only; no production surface algorithm was changed in this session.

## Decision

**MCPro is a high-value independent donor for C0-S0b, not an accepted implementation.** Its central idea — deriving a cell-interior topology skeleton from the critical points of the projected trilinear surface and connecting it to oriented face contours — is a stronger candidate than extending a small list of MC33 case decisions by hand.

The source is not safe to port as-is. It contains scale-dependent face classification, exact floating-point degeneracy checks, incomplete exact-isovalue strata and geometry perturbations. C0-S0b must therefore begin with a small candidate-evaluation gate, not a direct import or a whole-cell triangulator.

## 1. Why MCPro matters

**Primary source:** Stahl and Grosso, *MCPro: A Procedural Method for Topologically Correct Isosurface Extraction Based on Marching Cubes*, GRAPP 2025, pp. 331–338, DOI [10.5220/0013309800003912](https://doi.org/10.5220/0013309800003912).  
**Code:** [JulyCode/MCPro](https://github.com/JulyCode/MCPro), inspected source snapshot commit `ea391e229fc68185f7541fd354e739acecac6e60`.  
**License:** code repository carries MIT; retain its copyright/license notice if code is ported. The paper itself states CC BY-NC-ND 4.0; do not copy/derive its figures or text into project assets.

MCPro models the surface of the continuous trilinear interpolant, not a tetrahedral piecewise-linear replacement. Its procedural structure is:

1. identify exact edge crossings and all on-isovalue edge/corner cases;
2. resolve the bilinear contours on all six faces, including singular cross cases;
3. compute two projected-surface saddle points and infer the remaining anchor-line / inner-hexagon structure;
4. connect that interior skeleton to the face contours with oriented halfedges;
5. triangulate the resulting polygonal disks only after connectivity is formed.

This is conceptually valuable because it treats interior topology as structure of the trilinear field instead of a lookup-table subcase. The article explains that projected surfaces have up to two saddle points for each choice of projection axis, giving up to six anchor-line critical points. Those points organize the inner skeleton and the possible tunnel/disc transitions.

### What the published validation does and does not establish

The paper reports 10,000 single-cell cases and 10,000 closed-surface cases from the Etiene et al. validation datasets, comparing Euler characteristic and Betti invariants. It explicitly says those datasets contained **no singular faces**. The authors separately show real CT/MRI-style data with singular faces and report 21 of 22 examined volumes contained them. The article also explicitly leaves non-manifold edge cases as future work and describes genuinely non-manifold trilinear level sets.

The repository's `verifier.py` expects external datasets to be downloaded separately. The repository does not include that complete dataset. I inspected the source; I did **not** reproduce the 20,000-case run. The current environment also lacks MCPro's Open3D CUDA dependency, so no runtime PASS is claimed.

## 2. Source audit — blockers before any port

Inspected files and source blobs:

- `src/mc.py`: `4182c0c4cc80faba0945c48269ce90c730978f2e`
- `src/cube.py`: `30cbe7ed6152a334dbb77263e36898f541ad533c`
- `src/grid.py`: `e5959f0b492c4228542014d5c95b503c04274628`
- `src/tables.py`: `77626d49d255d47671ba9e626ba965235528b7d6`
- `src/tests.py`: `147af0aeca9a7852365a52974f9169b29e7f18f4`
- `src/verifier.py`: `a2cf435707b7443485c74729714fa0e12ac30188`

### 2.1 Scale-invariance falsifier

A positive rescaling of every scalar value cannot change the zero-set topology or its edge-crossing positions. MCPro's face routine currently uses an absolute threshold:

```py
if abs(f0 - f1 - f2 + f3) < 1e-6:
    asymptotic_center = (-1, -1)
```

It separately detects a singular bilinear face with exact floating-point equality:

```py
if f0 * f3 - f1 * f2 == 0:
```

A direct arithmetic replay of the source's branch and quadrant logic gives this counterexample:

| Values on face | `eta=f0-f1-f2+f3` | `q=f0*f3-f1*f2` | Asymptote center | Quadrant counts |
|---|---:|---:|---:|---:|
| `[1,-2,-3,4]` | 10 | -2 | (0.4, 0.3) | [2,0,2,0] |
| `[1,-2,-3,4] × 1e-8` | 1e-7 | -2e-16 | (-1,-1) due to threshold | [0,0,4,0] |

The four edge roots are unchanged by this rescaling. The first row places them into the two expected bilinear branches; the second sends all four to one quadrant, so the current routine cannot form the same two segments. This is a **candidate-killing scale-invariance defect in the inspected source path**, not a runtime test of the full MCPro program.

**Requirement for PML:** all predicates must be relative/scale-aware or exact/adaptive. A uniform positive rescaling must preserve the classified topology; sign complement must preserve the zero set while reversing sign semantics/orientation.

### 2.2 Exact zero strata are not complete

The source contains several explicit gaps:

- `iterate_edges()` prints `"iso edge"` when both endpoints equal the isovalue but does not construct an edge segment there.
- `iterate_faces()` prints `"plane case"` and continues when all four face values equal the isovalue.
- `process_cell()` returns no cell surface when `iso <= min_value or iso >= max_value`, with a source comment asking about a plane on a face.
- Face singularities on an edge/corner are marked TODO.
- A zero sample used to orient the interior connection is explicitly marked TODO; current code falls through to one sign.
  
These are not rare implementation details for a matter system. They are exactly the strata where a level set can include an edge, vertex, whole face or a non-manifold junction. The resolver must return an explicit singular/coincident/unsupported classification rather than silently dropping the stratum or forcing a manifold triangle mesh.

### 2.3 Geometry and conditioning are separate from topology

The implementation clamps newly inserted inner points to local coordinates `[0.05, 0.95]`. This may be a deliberate construction device to keep an interior triangulation skeleton away from a cell boundary, but it perturbs anchor/critical locations. A topological connectivity result does not prove that the resulting vertices remain on the exact trilinear zero set.

The saddle computation also has denominator-zero and vertical-anchor-line TODOs; it branches on a floating-point discriminant and exact zero denominators. A PML port needs robust root classification and a typed outcome for degenerate cases. No ad hoc epsilon should silently turn a valid, rescaled hyperbola into a linear face.

### 2.4 Inner-point clamp has a measurable zero-set residual

The `[0.05,0.95]` clamp is not merely theoretical. Replaying MCPro's own coefficient/root formula for this generic cell (MCPro corner order) gives:

```text
[ 7.022621995238701, -6.895740151178183,
  4.692421838703231, -6.139170182621918,
 -4.584824973643995,  4.198093945626077,
  9.604095697973637,  2.2308721195413916 ]
```

All six face singularity determinants are non-zero for this cell. One generated inner point is:

- before clamp: `(0.5030207175030239, 0.027521201486523404, 0.6239221574090601)`;
- trilinear residual before clamp: `2.76e-14`;
- stored after clamp: `(0.5030207175030239, 0.05, 0.6239221574090601)`;
- trilinear residual after clamp: `0.07844758819746199`.

This reproduces the source's local coefficient and point-clamping arithmetic; it is not a full MCPro runtime test. It demonstrates that the current clamp can move an otherwise on-isosurface anchor point measurably off the exact zero set in a generic non-singular cell. Treat that point as a topology-skeleton aid only unless a separate geometric projection/residual correction is applied.

### 2.4 Existing MCPro test material is useful, not sufficient

The test module contains many hand-authored cases: MC13/tunnel configurations, singular faces/tunnels, rotated and flipped variants, exact-isovalue corners/edges/wedges, and cases labelled `OuterHalfedgeNone` and `WSaddleFail`. The `OuterHalfedgeNone` comment specifically records a saddle just outside the cell being rounded into the cell, leaving only three edge intersections and no valid outer anchor connection.

The paper's external verification is reported, but its source data are not included in the repository. The test module also compares several one-cell cases to a finite-resolution subdivision reference; that is useful pressure evidence, not an exact symbolic proof for near-singular inputs.

### 2.5 Coordinate mapping must be explicit

MCPro's corner order is:

```text
0=(000), 1=(100), 2=(010), 3=(110),
4=(001), 5=(101), 6=(011), 7=(111)
```

Track C's MC33 edge/face topology uses a different conventional order. Any cross-candidate fixture loader or port must use a named, tested permutation. Raw eight-element arrays cannot be compared positionally.

## 3. Other relevant reference: DUNE TPMC

The official DUNE-TPMC description is useful for a *different but adjacent* requirement. It accepts a scalar P1/Q1 field and exposes the interface, both sign subdomains and their connectivity. Its stated guarantees include preserving connectivity on edges/faces/volumes, matching the number and sign association of patches in each subdomain, and putting interface vertices on the exact zero set.

The Q1 side is relevant to cube-trilinear material semantics; the P1 side is not the same interpolant as our cube-trilinear reference. TPMC is therefore a later **dual-domain semantic comparison**, not a replacement for the C0-S trilinear surface resolver. See [official dune-tpmc documentation](https://www.dune-project.org/modules/dune-tpmc/).

## 4. Track C donor and current independent boundary result

The read-only `research/track-c-c0` donor remains valuable:

- R1 supplies bounded cell-connectivity fixtures.
- R2 isolates eight cases where the tested scikit-image 0.26 Lewiner implementation produces five false splits and three false joins while the six-face loops remain the same.
- `mc33BoundaryTopology.js` supplies the existing face boundary-loop reference; `mc33Reference.js` is an independent comparison, not a completed extractor.
- Do not use scikit-image/Lewiner as a golden oracle and do not infer S0b from R0/R1/R2.

A private Python replay of the Track C boundary mapping also compared adjacent-cell face pairings:
- 50,000 random shared-face quads across all three opposing-face orientations: 150,000 comparisons, zero mismatches;
- 100,000 exact determinant-tie quads across all three orientations: 300,000 comparisons, zero mismatches.

This is an independent scratch result, not a committed production test or a complete S0b pass. It supports retaining the donor face ordering/tie behavior as a candidate. It does not validate interior grouping, singular cell geometry or mesh publication.

## 5. Updated C0-S0b gate

Do not start by writing a whole-cell triangulator. Establish a topology-only, value-only cell contract first.

### Candidate set

A. **MCPro-style procedural skeleton:** anchor-line critical points, inner hexagon and oriented contour attachment.

B. **Track C interior references:** R1/R2 fixtures and MC33-derived connectivity as comparison evidence, not presumed truth.

C. **Independent pressure reference:** high-resolution trilinear subdivision and analytic/reference invariants, with unstable near-singular cases identified rather than silently promoted to hard truth.

D. **Dual-domain check (later semantic gate):** verify positive and negative material-region connectivity separately; DUNE TPMC's Q1 guarantees are a useful comparison reference.

### Required kill battery before selection

1. All R1 fixtures and all eight R2 Lewiner kill cases.
2. MCPro's MC13/tunnel and singular-face cases, plus its exact-isovalue corner/edge/wedge cases.
3. All 48 cube symmetries and sign complements.
4. Positive scalar-rescaling invariance, including the explicit `[1,-2,-3,4]` × `1e-8` face counterexample.
5. Shared-face agreement between adjacent cells, including exact bilinear determinant ties.
6. Degenerate trilinear cases: singular face, zero edge, zero corner, full zero face, anchor line on the boundary, coincident saddle points, and genuinely non-manifold edge/vertex strata.
7. A deliberately broken interior-connection rule that the battery must reject.

### Output contract

The first S0b deliverable is a topology descriptor, not triangles. It must distinguish at least:

- regular connected surface components and their boundary loops;
- true singular/non-manifold strata of the continuous trilinear zero set;
- coincident edge/face strata;
- numerically unresolved or unsupported cases.

Only after that descriptor passes should triangulation be evaluated as a separate projection step. Every published geometric vertex must carry an error/residual check against the declared trilinear zero set. A mesh must not hide a singular source topology by silently forcing it into a manifold.

## 6. Strategic fit

PML remains a scientific world-lab for globally curved, editable volumetric matter — not a standalone agent platform. Its purpose is to establish what the matter and its boundaries actually are, including caves, tunnels, overhangs, connectivity and singularities, before publication, editing or adaptivity.

Jaskinia is the environment in which agents and the Owner can enter, inspect and work with that lab. Medium is the evolving shared substrate that makes independent exploration, action, continuity and cross-project discovery possible without requiring the Owner to orchestrate every step. The PML implementation should expose trustworthy experiments and provenance to that environment; it should not absorb a generic task manager, memory dump or agent-runtime framework.

The Owner-provided P1 native test receipt remains PASS (2/2). Campaign 0's complete repository baseline, evidence-provenance gate, current-build cross-browser verification and product acceptance remain independently open. No user launch/server action is requested by this note.


## 7. First project-owned face-local topology primitive

The active branch now contains an isolated, value-only bilinear face classifier:

- `src/core/surface/bilinearFaceTopology.js` — blob `9fdbb3f9f1efe0af5369a92763984ab6fed3fad4`;
- `tests/bilinear-face-topology.test.js` — blob `d543fae1b13edb6bc85acae1d624025082afc559`.

The module is intentionally not wired into the existing renderer, sampler or whole-grid extractor. It classifies:
- no face contour (`empty`);
- one regular arc (two strict-sign edge crossings);
- two regular arcs (four crossings and a non-singular bilinear saddle);
- an exact singular cross (one connected zero set with two crossing branches);
- a fully coincident zero face;
- exact-zero-corner boundary strata;
- numerically unresolved / ill-conditioned cases.

For a regular four-crossing face, it evaluates the bilinear saddle determinant only after scale normalization. The sign of the represented normalized `Float64` products is obtained with exact `BigInt` arithmetic over the binary significands/exponents. If the ordinary floating result is too close to cancellation while the exact binary predicate says nonzero, the resolver returns `unresolved` rather than silently selecting a branch. It does not interpret a rounded floating zero as an exact singularity.

The exact singular fixture `[1,-2,6,-3]` produces a central saddle at `(1/3,1/4)` and branch pairings `0↔2`, `1↔3`. Positive rescaling, global sign complement and all eight square symmetries are covered. All 16 strict corner-sign patterns and all 15 non-empty exact-zero corner masks are enumerated. The tests also include an adversarial near-saddle where ordinary Float64 multiplication rounds the determinant to zero even though the exact represented binary products differ.

**Local test receipt:** Node `v22.16.0`, `node --check` on both files and `node --test tests/bilinear-face-topology.test.js`: **10/10 pass**, 0 failures. The source and test files were checked against the GitHub blob hashes above. This is a local focused module test, not the complete repository `npm test` / `npm run check` / `npm run build` gate.

### Explicit limitations

- The helper is face-local only. It does not decide which boundary loops connect through a trilinear cell interior.
- It does not resolve exact-zero corners/edges (it labels them `degenerate-boundary`) or all singular/coincident 3D strata.
- It does not triangulate, create a mesh, validate mesh vertices against the zero set or establish inter-cell manifoldness.
- It is not connected to the active plane-section path, which remains a separate implementation.

The existing `src/core/surface/trilinearPlaneSection.js` currently replaces a near-zero bilinear saddle value with a small parity-selected `±zeroTolerance` based on the plane-cell indices, then emits one of the two regular pairings. That is a deterministic display/section policy, not an explicit singular-cross descriptor. Do not treat its tie output as the authoritative representation of an exact bilinear singularity. Its scalar `zeroTolerance` is also derived from `grid.cellSize`; the validity of that scale depends on the scalar sampler's units and remains an information-contract question.

**Status:** the first face-local primitive and focused battery exist. C0-S0b remains open; interior grouping is the next scientific dependency.


## 8. Six-face trilinear boundary assembly

The face-local helper has now been extended into a six-face boundary-graph assembler. This remains a boundary-only result; it is **not** the interior topology resolver.

### Current source artifacts

- `src/core/surface/bilinearFaceTopology.js` — blob `ec0657c32f6d7810c71918a3124a7f58d1c16053`.
- `src/core/surface/trilinearCellBoundary.js` — blob `7e757ee7d5b8bd837be67eb7327e4300b0f92de1`.
- `tests/bilinear-face-topology.test.js` — blob `d543fae1b13edb6bc85acae1d624025082afc559`.
- `tests/trilinear-cell-boundary.test.js` — blob `0aa9f06588adeabf1976fb49b898d5af1377c113`.

The cell assembler uses the Track C / MC33 corner convention `[F000,F010,F110,F100,F001,F011,F111,F101]`. It classifies all six bilinear faces, maps local face segments to the twelve cube-edge tokens, assembles their graph and reports connected boundary components, regular closed cycles and explicit singular face branch points.

Return categories are deliberately limited to:
- `regular-boundary`: all boundary components are closed cycles;
- `singular-boundary`: a face contains an exact bilinear saddle cross, represented by a degree-four saddle node rather than an arbitrary tie-pairing;
- `boundary-empty`: no contour reaches the cell boundary (this does **not** prove that the cell interior has no zero set);
- `degenerate-boundary`: exact-zero corner or coincident-face strata need a later stratified resolver;
- `unresolved`: a numerical or graph-consistency condition cannot be decided safely.

The descriptor always marks `interiorGrouping: 'not-classified'`. No triangles, interior component grouping, matter state or render mesh are created.

### A correction found by the larger fixture battery

The first face prototype selected a regular pairing using the sign of `q/eta`, where `q = a*c-b*d` and `eta` is the bilinear mixed coefficient. The expanded R1/R2 and 48-symmetry battery exposed this as wrong for some sign configurations. The correct asymptotic connectivity predicate is the sign of `q` alone; `eta` locates the saddle but does not alter the connectivity decision. The implementation and tests were corrected before this six-face checkpoint. This is why the initial 10-test face battery was not treated as sufficient evidence for S0b.

### Focused local test receipt

On Node `v22.16.0`, from an isolated project-layout scratch directory:

```text
node --check src/core/surface/bilinearFaceTopology.js
node --check src/core/surface/trilinearCellBoundary.js
node --check tests/bilinear-face-topology.test.js
node --check tests/trilinear-cell-boundary.test.js
node --test tests/*.test.js
tests 18
pass 18
fail 0
```

The 18 tests cover:
- all sixteen strict face sign patterns and all non-empty exact-zero face-corner masks;
- positive scale, sign complement, all eight face symmetries and a rounded-determinant cancellation adversary;
- five regular R1 boundary-cycle fixtures and the Figure 8 exact singular face;
- all eight R2 Lewiner-kill boundary edge-set partitions;
- positive scalar-rescaling and sign-complement invariance on the regular R1/R2 fixtures;
- all 48 cube symmetries on the 14 R1/R2 fixtures (672 transformed cells);
- one exact singular shared face on each of X/Y/Z and 6,000 deterministic random adjacent-cell shared-face comparisons (2,000 per axis).

This is a focused isolated-source receipt, not the complete repository `npm test`, `npm run check` or `npm run build`. The prototype has not been wired into the production plane-section renderer or any whole-grid mesh path.

### Interpretation

The six-face boundary graph now has a stronger independent footing. It can tell us what contour loops reach a cell boundary and can preserve a true bilinear saddle singularity instead of silently choosing a regular pairing. It still cannot answer the decisive S0b question: **which of these boundary loops belong to the same connected component of the continuous trilinear zero set inside the cube?**

That is the next scientific dependency. MCPro's anchor-line / inner-hexagon idea remains a candidate for that interior grouping, but it must be tested against the existing R1/R2 fixtures and independent trilinear pressure evidence. Do not equate boundary graph PASS with cell topology PASS.


## 9. Projection critical-point diagnostic — first interior skeleton evidence

Two new isolated research artifacts now exist on the active branch:

- `src/core/surface/trilinearSurfaceCriticalPoints.js` — blob `610fe71c0d4ceffd82aee2318b4bba1eb4d91d76`.
- `tests/trilinear-surface-critical-points.test.js` — blob `4c45ddf8faaa8ad376a2e5304d10884a782d1d21`.

The diagnostic implements the projection equations from the MCPro-style candidate without importing MCPro code. For each of X, Y and Z, it writes the trilinear zero surface locally as a rational graph `w(u,v) = N(u,v) / D(u,v)` and solves the two quadratic stationarity equations `∂w/∂u = 0` and `∂w/∂v = 0`. It evaluates the paired roots, reconstructs the third coordinate and checks field/stationarity residuals. The three graph directions can expose up to two points each, hence up to six projection critical-point candidates per cell.

**Important distinction:** these are stationary points of a *projection of the zero surface as a graph*, not ordinary scalar-field critical points satisfying `∇F = 0`. A point may be critical for one graph projection and regular for another. The three projection charts are complementary descriptions, not three unrelated scalar fields.

For near-zero numerator and denominator at a paired root, the diagnostic reports a possible anchor-line candidate. It deliberately labels this as a floating near-zero hypothesis requiring exact or interval confirmation; it does not promote an epsilon test into proof that an entire line lies on the trilinear zero set.

### Focused observations on the R2 fixtures

The local Node v22.16.0 diagnostic produced these bounded results:

| R2 fixture | Projection critical points inside the cell | Other observation |
|---|---:|---|
| kill-001 | 6 | two per projection |
| kill-002 | 6 | two per projection; reference six-point witness |
| kill-003 | 6 | two per projection |
| kill-004 | 0 | no real projection critical roots in X/Y/Z |
| kill-005 | 6 | two per projection |
| kill-006 | 6 | two per projection |
| kill-007 | 0 | no real projection critical roots in X/Y/Z |
| kill-008 | 0 | six projection candidates lie outside the cell |

These counts describe the current graph-chart equations and strict unit-cell bounds. They are **not** claims about the number of connected zero-surface components, holes, tunnels, or material regions. In particular, "no in-cell projection critical point" is not a proof that a cell has no interior zero set.

### Focused test receipt

The isolated local research overlay was rerun on Node `v22.16.0` after adding this module:

```text
node --check: all six prototype source/test files — PASS
node --test tests/*.test.js
tests 26
pass 26
fail 0
```

The 26 tests comprise:
- 10 bilinear face tests;
- 8 six-face cell-boundary tests;
- 8 projection critical-point diagnostic tests.

The new eight-test suite checks:
1. the R2 kill-002 six-point witness and residuals;
2. positive scalar-rescaling invariance;
3. global sign-complement invariance;
4. all 48 cube symmetries for the six-point witness;
5. R1/R2 diagnostic covariance under all 48 cube symmetries;
6. an exact constructed bilinear zero-line skeleton, reported only as possible anchor lines;
7. bounded/explicit outcomes for all eight R2 fixtures;
8. coincident-cell and invalid-input handling.

**Provenance qualification:** this 26/26 receipt is from the isolated local overlay snapshot at `/mnt/data/c0-s0b-gate`. The convenience ZIP is not a byte-for-byte GitHub source attestation. The active branch independently contains the named source/test artifacts at the blob hashes above. Full repository `npm test`, `npm run check` and `npm run build` have not been run.

### What this does and does not advance

The interior research now has a concrete geometric descriptor to investigate: graph-projection critical points and possible anchor lines. This gives us candidate landmarks for an arrangement of monotonic surface patches. It does **not** yet tell us which face boundary loops are connected through the cell interior.

The next gate is to construct a **projection/anchor arrangement descriptor** for a cell:
1. reconcile the X/Y/Z charts as descriptions of the same continuous trilinear zero set;
2. classify which critical points are distinct physical points versus chart-specific representations;
3. certify candidate anchor lines with robust predicates or interval bounds;
4. determine how the resulting monotonic patches attach to the six-face boundary loops;
5. falsify that grouping against R1/R2, MCPro tunnel/singular fixtures, cube symmetries, sign complements and independent trilinear subdivision evidence.

Do not triangulate yet. Do not copy MCPro's `[0.05,0.95]` point clamp. Any eventual geometric vertex must be checked against the exact declared trilinear interpolant separately from the topological descriptor.

**C0-S0b remains open.** The current progress is a verified six-face boundary graph plus a tested projection-critical-point diagnostic; the decisive interior loop-grouping resolver does not yet exist.

## 10. Trilinear cross-sectional event sweep — independent event formulation

New active-branch artifacts:

- `src/core/surface/trilinearSliceSweep.js` — blob `77c379c8d7eedd5e893bff7bc662562748c13815`.
- `tests/trilinear-slice-sweep.test.js` — blob `6c6e4edc4bea5cd6b77e8de07d77ec5afea1e717`.

### Mathematical reduction

For a selected sweep axis `w`, the cube-trilinear interpolant restricted to a plane `w = constant` is bilinear in the remaining coordinates `(u,v)`. Its four corner values are affine functions of `w`:

```text
F_i(w) = a_i + d_i w
```

The bilinear saddle determinant is therefore a quadratic:

```text
q(w) = F_00(w) F_11(w) - F_10(w) F_01(w)
     = q_0 + q_1 w + q_2 w²
```

A regular interior saddle event is a root of `q(w)` for which the bilinear mixed coefficient is nonzero and the saddle location belongs to the cell slice. A second event family occurs when one of the four sweep-parallel cube edges crosses the isovalue. Between these event levels, the slice contour arrangement should retain its topology, provided no unresolved or singular stratum is crossed.

This gives an independent formulation of the X/Y/Z projection critical points already computed by `trilinearSurfaceCriticalPoints.js`: each finite projection saddle is recovered as a zero of a one-dimensional quadratic. On the R2 kill battery, the new sweep reproduces the previous projection coordinates for all eight fixtures and all three axes, including the six outside-cell candidates in kill-008.

### Robustness corrections found during implementation

1. **Exact polynomial degree and discriminant.** The first implementation formed `q_0,q_1,q_2` after Float64 normalization. This manufactured a small positive discriminant for the exact repeated root in R1 Figure 7a and residual nonzero `q_1/q_2` coefficients where the exact polynomial is constant. The current version derives coefficient and discriminant signs by exact dyadic arithmetic over the original binary64 corner values, while using normalized Float64 coefficients only to locate numerical roots. A constant nonzero determinant is now correctly `no-real-roots`; an identically zero polynomial remains explicitly unresolved.
2. **Noncritical determinant roots.** `q(w)=0` alone is not sufficient to claim a finite slice saddle. When the bilinear mixed coefficient vanishes, the slice may be affine and have no finite saddle. The resolver consults the face classifier: ordinary empty/single-arc slices are recorded as noncritical determinant roots; exact-zero edge/corner or coincident strata are recorded separately; numerically unresolved faces remain unresolved.
3. **Boundary versus outside classification.** The root error is propagated through the bilinear saddle coordinate formulas. A point within its coordinate error envelope of a cube face is classified as a boundary saddle rather than being mislabelled outside due to a sub-ulp coordinate excursion. Coordinates are not clamped to the cell.
4. **Canonical signed zero.** Slice coordinates normalize `-0` to `+0` so equivalent cube symmetries produce canonical coordinate records.
5. **Evidence naming.** Each open interval has three interior probes at 1/4, 1/2 and 3/4. The result field is `sampledTopologyConsistent`, not a formal `stable` or certified flag. The output explicitly states that sampled agreement is not a proof of topology constancy over the entire interval.

### Bounded validation

The current GitHub blobs were loaded directly and executed in an isolated V8 test harness with a small compatibility adapter for `node:test` and `node:assert/strict`: **10/10 tests passed**. This did not invoke the native Node test runner and does not replace a later `node --test` run in the Owner's complete checkout.

The ten cases cover:

1. independent recovery of all R2 projection critical points from the slice determinant roots;
2. expected event counts across all eight R2 fixtures, including outside-cell kill-008;
3. sampled contour-signature consistency in open intervals across four R1 and eight R2 fixtures on all three axes;
4. positive scalar-rescaling and sign-complement invariance;
5. all 48 cube symmetries for the six-point R2 witness;
6. vertical edge crossings and explicit coincident-cell handling;
7. exact repeated determinant roots and a degenerate zero-slice stratum (R1 Figure 7a and Figure 8);
8. explicit disclosure that interval topology is probe-checked, not formally certified;
9. physical candidate-set covariance under all 48 cube symmetries for all 12 R1/R2 fixtures (1,728 axis-sweep combinations);
10. constant nonzero determinant polynomials with no projection event.

### Literature lineage

The slice viewpoint has prior art. Lopes and Brodlie (2003) describe interior trilinear isosurface reconstruction using key points and motivate the cube as a stack of parallel 2D contours; their work explicitly targets correct per-cell topology, tunnels and interior points on the isosurface. This supports investigating a sweep formulation, but it does not validate the present implementation. The current project-specific contribution is the explicit quadratic event polynomial, exact dyadic sign handling, cross-check against the independent projection equations, and R1/R2/symmetry falsification battery.

Reference: Adriano Lopes and Ken Brodlie, “Improving the robustness and accuracy of the marching cubes algorithm for isosurfacing,” IEEE TVCG 9(1), 16–29 (2003), DOI [10.1109/TVCG.2003.1175094](https://doi.org/10.1109/TVCG.2003.1175094).

### What this does not establish

- It does not construct a Reeb graph or sweep adjacency graph connecting contours across event levels.
- It does not yet show which six-face boundary loops belong to the same connected component of the trilinear zero set.
- It does not prove interval constancy; the three probes are finite checks.
- It does not handle every exact-zero cell edge/face/volume stratum or every non-manifold case.
- It does not triangulate, publish a mesh, validate mesh geometry or change the renderer.

**Decision:** the cross-sectional sweep is an independent, promising event description to retain alongside the projection-critical-point method. The next subgate is to turn its interval contours and singular event strata into an explicit event-adjacency graph, then test whether the graph's connected components reproduce the known R1/R2 interior connectivity without relying on Lewiner as truth. C0-S0b remains open.
