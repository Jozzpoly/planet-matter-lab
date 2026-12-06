# C0-S0b.3 — exact open-slab bilinear signature prototype

**Date:** 2026-12-06 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Branch:** revival/boot-to-planet-v0  
**Parent source baseline:** 10fa6223e1c26d68fa570f09ce387f1a0d59c9bc  
**Scope:** independent value-only certification of bilinear contour signatures within open coordinate-sweep slabs. No modification to the legacy sweep, renderer, mesh publication, matter authority, or event-adjacency graph.

## 1. Scientific question

An ordered event list is not yet a topology result. The next needed statement is: between two adjacent events, does the bilinear slice retain the same contour signature throughout the entire open slab?

For one sweep axis, every one of the four slice-corner values is affine in the sweep coordinate (w). The bilinear saddle determinant (q(w)) is quadratic. The exact event-order primitive now includes every root of those four affine functions (sweep-edge crossings) and every root of (q(w)), together with endpoints 0 and 1.

If an open slab contains no root of any of these functions, then none of their signs can change in that connected interval. One exact rational witness inside the slab is therefore enough to determine the invariant signs for the whole slab. This is a finite exact-sign argument, not a finite sampling heuristic.

## 2. New artifacts

- `src/core/surface/trilinearSweepEventOrder.js` — current source blob `62d46e8fc7887a1dd5063276caa5725c6dbd4a35`.
- `tests/trilinear-sweep-event-order.test.js` — current test blob `cf8d1b08affc4580e3b0e4d85d5a662f422d2f42`.
- `tests/trilinear-sweep-slab-signatures.test.js` — current test blob `3f7bb07d1dbf1e8b4749358c803ff8eaa7a14e3c`.

The module exports `analyzeTrilinearSweepSlabSignatures(values, axis)` in addition to the event-order API.

## 3. Exact slab construction

### 3.1 Rational witness

For two rational events, use their exact rational midpoint. For a rational/irrational pair, construct dyadic candidates immediately above or below the rational event, increase dyadic precision and compare each candidate to the internal exact irrational-root object. If both events are the two irrational roots of the same quadratic, their exact rational vertex lies between them. The search doubles its bit precision up to a conservative 65,536-bit ceiling; an exceeded ceiling returns unresolved. The witness is a reduced numerator/denominator pair; its decimal approximation does not establish placement.

### 3.2 Exact affine-corner signs

Each corner function is (F_i(w)=a_i+d_iw), where (a_i,d_i) are exact dyadic values decoded from the binary64 inputs. At witness (w=n/d), the sign is determined from the integer numerator (a_i d+d_i n) after aligning powers of two. No Float64 interpolation is needed for the predicate.

### 3.3 Exact determinant sign and orientation correction

The q polynomial coefficients are converted to a primitive BigInt polynomial. Root ordering is simplest after normalizing the leading coefficient positive, but the sign of q itself is topological data and must not be changed by this normalization. The internal representation therefore retains an `orientation` multiplier and the public event record exposes `qSignMultiplier`. Slab sign evaluation multiplies by this original orientation.

This was tested against the independent `classifyBilinearFace` implementation. The first prototype had the root set right but could invert asymptotic-decider pairing on an axis whose original q had negative leading coefficient. The cross-check caught it before the slab prototype was accepted; the orientation is now preserved and the Y-axis regression explicitly requires multiplier -1.

### 3.4 From signs to slice signature

For a regular slab:
- no strict sign-changing slice edges → `empty`;
- two strict sign-changing edges → one regular arc with that pair;
- four strict sign-changing edges → two arcs, paired by the exact sign of q using the existing face-topology convention.

A zero corner sign or zero determinant inside an alleged open slab is `unresolved`. Persistent zero sweep-parallel edges and an identically-zero q polynomial are explicitly returned as non-ordinary/unresolved rather than being regularized into ordinary slabs.

## 4. Verification

All checks below used exact source/test blobs fetched from GitHub and an isolated V8 compatibility harness. The harness removed ESM import/export syntax and supplied only the minimal test/assert functions; this is **not** native Node `node --test`.

| Check | Result | Evidence class |
|---|---:|---|
| Event-order suite | 12/12 | Isolated V8 source-blob harness |
| Slab-signature suite | 11/11 | Isolated V8 source-blob harness |
| Previous legacy-sweep regression suite | 11/11 | Isolated V8 source-blob harness |
| R2 slab witness/classifier comparison | X/Y/Z all certified | Focused source-blob harness |
| R1/R2 × three source axes × 48 cube symmetries | 1,728 descriptor comparisons, zero mismatches | Focused source-blob harness |
| 500 random cells × X/Y/Z | 5,694 slabs | Deterministic isolated cross-check |
| Regular vs empty signatures | 4,860 regular; 834 empty | Independent face-classifier cross-check |
| Pairing/component-count mismatches | 0 | Independent face-classifier cross-check |
| Additional exponent stress | 30/30 cell-axis cases certified | Deterministic isolated V8 harness |
| Native Node / full repository test/check/build | Not run | Campaign 0 remains open |

The 500-cell comparison used a deterministic PRNG and moderate random Float64 values. Each rational witness was converted to a numeric coordinate for the independent face classifier; the exact analyzer's own witness/sign predicate remains rational/BigInt. All 5,694 comparisons agreed on every regular pairing and contour component count; 834 empty signatures agreed as empty.

The full R1/R2 covariance test compares each fixture on every source sweep axis with all six axis permutations and eight coordinate reflections; the transformed sweep axis is mapped explicitly and descriptors are compared using slab category/component/crossing counts, event/stratum counts and unresolved status. All 1,728 comparisons match. Current additional stress on the revised source: 120 deterministic cells with exponents in [-700,700] across X/Y/Z produced 360/360 certified cell-axis cases and 1,419 slabs. A separate 24-cell sample spanning the full finite Float64 exponent range, including subnormals, produced 72/72 certified cell-axis cases and 302 slabs. A previous 300-cell extreme run exceeded the isolated harness time limit and is not counted as evidence.

### Sub-ulp slab witness

The adversarial cell `[1,1,-(1+2^-52),-1,3,2,4,3]` has two distinct rational sweep-edge events:
- `1/2`;
- `4503599627370496/9007199254740993`.

Both round to the same Float64 approximation, 0.5, although their exact rational order differs by less than one machine epsilon. The slab analyzer creates an exact rational witness strictly between those two levels. That witness also rounds to 0.5 as a Float64 value, but its exact numerator/denominator is proven to lie strictly between the two edge events; all four corner signs and q sign are nonzero and the slab is classified. This is the regime where the legacy epsilon merge can erase a real interval.

## 5. What this does not establish

- The event-order/slab analyzer is not integrated into `trilinearSliceSweep.js`; its `EVENT_MERGE_TOLERANCE` and three-probe diagnostic remain.
- The current exact event/slab tests have not been run with native Node or the full repository test/check/build gate.
- The rational/irrational witness search uses a conservative 65,536-bit ceiling and returns unresolved if exceeded; stress coverage is broad but does not replace a derived worst-case separation proof.
- The prototype has not passed the entire R1/R2 and MCPro singular/tunnel/exact-isovalue adversarial battery.
- Persistent zero edges, identically-zero q, singular faces, anchor lines and some non-manifold strata remain explicit unresolved cases rather than resolved topology.
- The slab result certifies a bilinear slice arrangement along one coordinate sweep. It does not determine how contours connect through the 3D trilinear cell interior.
- No event/Reeb adjacency graph, six-face attachment, or whole-cell component grouping exists yet.
- No native Node or full repository test/check/build was run.

This is a meaningful C0-S0b.3 proof primitive, not a C0-S0b topology PASS.

## 6. Next campaign — C0-S0b.4 independent analytical reference and adversarial certification

1. Freeze a provenance-qualified fixture envelope, then run every R1/R2 fixture through event ordering and slab signatures on X/Y/Z, including all 48 cube symmetries and positive scale/sign transforms.
2. Import MCPro MC13/tunnel, singular-face and exact-isovalue edge/corner/wedge fixtures only after auditing its original corner order and source commit; add corrected-MC33 13.5 and public datasets.
3. Add near-singular coefficient and discriminant stress; confirm event roots remain distinct, isolators disjoint and witness placement exact.
4. Test adjacent-cell shared-face cases and verify their boundary events/signatures agree under opposite face orientations.
5. Re-derive the Grosso (2016) opposite-face hyperbola/quadratic classifier as an independent whole-cell reference; compare the three opposite-face-pair roots, unit-square membership and same-side-of-asymptote condition to the sweep descriptor.
6. Classify q-roots exactly using the mixed coefficient eta and saddle coordinates; noncritical, boundary, repeated and singular roots need typed outcomes.
7. Verify anchor-line and identically-zero q outcomes remain conservative; do not infer a 3D connection from projection landmarks.
8. Only after the independent reference, event-stratum classification and adversarial battery pass, integrate the exact event-order/slab path into the legacy sweep in shadow-comparison mode. Retain the old probe signatures until parity is reviewed, then remove epsilon merging.
9. Build typed event transitions and attach the first/last slab contour components to canonical six-face boundary-loop identities.
10. Reconcile X/Y/Z decompositions as coordinate-chart covariance evidence, compare against the Grosso reference and corrected-MC33 datasets, and use analytic PML fixtures as truth. Do not use Lewiner as truth and do not infer component count from landmark count.

## 7. Operating boundary

Only `revival/boot-to-planet-v0` is writable. `main` and `research/track-c-c0` remain read-only. No Actions workflow or Owner launch/test action was triggered.


## 8. Continuation entry point

The wider research context, the reason for choosing an opposite-face analytical reference before graph construction, the exact next-session boot sequence and Campaign 0/EVD prerequisites are consolidated in the [continuation readiness plan](2026-12-06-continuation-readiness-and-c0-s0b4-plan.md).
