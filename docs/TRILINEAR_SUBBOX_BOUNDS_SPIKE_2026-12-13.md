# Presence v1 — trilinear sub-box bounds spike

**Date:** 2026-12-13 (Europe/Warsaw)  
**Status:** isolated research implementation; not yet integrated into World Query or a finite-body classifier  
**Product source baseline before this experiment:** `2368fd55f0fe915f84b8de50ed10bbb10eeba542`  
**Repository baseline before this experiment:** `0dcdf4e497a78982c84298a9cb22a4a0a6aa7eb1`

## Decision and scope

Implemented the first numerical building block proposed by [Presence v1 finite-body query design](PRESENCE_V1_FINITE_BODY_QUERY.md): a conservative value-range bound for an axis-aligned sub-box that lies wholly inside **one original trilinear interpolation cell**.

This is deliberately an experiment under `src/core/experiments/`. It does not change the active product query, collision policy, controller, or world authority. It is not a finite-body query by itself.

## Mathematical basis

Within one original cell, a trilinear interpolant is multi-affine: while two coordinates are fixed, it is affine in the third. Restricting it to an axis-aligned sub-box preserves this property. Repeatedly expressing each coordinate as a convex interpolation shows that every value in the sub-box is a convex combination of the interpolant's eight sub-box-corner values. Consequently, the exact minimum and maximum occur at corners.

The implementation evaluates those eight sub-box corners using outward-rounded Float64 interval arithmetic. Every basic arithmetic result is expanded by one adjacent representable Float64 value in each direction. Indeterminate interval operations return the full interval; overflow cannot accidentally become a finite clearance certificate.

The result is a conservative enclosure of the **mathematical trilinear interpolant of the supplied Float64 corner values**, treating input floats as exact binary values. It is not a bound on the original analytic CAVE geometry, Euclidean distance, or an SDF.

## Code

- `src/core/experiments/trilinearSubboxBounds.js`
- `tests/trilinear-subbox-bounds.test.js`

Input contract:
- eight finite corner values in x-fastest order: `[c000,c100,c010,c110,c001,c101,c011,c111]`;
- local `min` and `max` coordinates ordered within `[0,1]^3`;
- the caller must guarantee that this sub-box does not cross an original interpolation-cell boundary.

The result includes lower and upper bounds, a finite-certification flag and the eight outward-rounded corner intervals. When arithmetic overflows or becomes indeterminate, the result expands to an unbounded interval and `finite` is false.

## Focused execution receipt

**Environment:** Node.js `v22.16.0`  
**Command:** `node --test tests/trilinear-subbox-bounds.test.js`  
**Result:** **6/6 PASS**, zero failures, approximately 0.20 seconds.

The isolated test workspace ran the same source and test contents committed here. Coverage includes:
- 4,608 exact point checks over 96 seeded trilinear cells, using an independent weighted-sum oracle;
- 2,304 exact point checks over 96 further cells spanning the Float64 exponent range;
- 128 further exact point checks covering Float64Array input, subnormals and signed zero;
- degenerate faces/edges/points, affine and saddle cases, positive field scaling, invalid inputs and overflow behaviour.

## Sphere/AABB relation — second isolated numerical unit

Implemented `src/core/experiments/conservativeSphereAabb.js`. It returns:
- `disjoint` only when an outward-rounded lower bound on squared distance from sphere centre to AABB is strictly greater than an outward-rounded upper bound on radius squared;
- `contained` only when an outward-rounded upper bound on the farthest AABB-corner distance squared is no greater than a lower bound on radius squared;
- `may-overlap` whenever neither proof is established. This state is not evidence that the shapes intersect.

The farthest-distance argument uses convexity of squared distance over a box: the maximum occurs at a vertex. Ambiguous tangency and overflow deliberately reduce certainty rather than creating a spatial claim.

**Execution:** Node.js `v22.16.0`; combined command `node --test tests/trilinear-subbox-bounds.test.js tests/conservative-sphere-aabb.test.js`; **13/13 PASS**.
- 7 sphere/AABB tests, including face/edge/corner/point tangency, zero-radius sphere and overflow;
- 5,000 deterministic randomized geometry cases checked against an independent exact binary-rational oracle;
- the oracle verifies every `disjoint` and `contained` claim, plus the reported nearest/farthest squared-distance bounds.

This remains an isolated experiment. The sphere predicate is not yet used by a body query and is not evidence about the actual CAVE route.

## Capsule/AABB relation — third isolated numerical unit

Implemented `src/core/experiments/conservativeCapsuleAabb.js`. It returns:
- `disjoint` only when the capsule segment is separated from an outward-expanded AABB along at least one axis. This broad phase is a conservative sufficient condition, not an exact segment-to-box distance test.
- `contained` only when an outward-rounded upper bound on the point-to-segment squared distance at all eight AABB vertices is no greater than a lower bound on radius squared. Squared distance to a convex segment is convex, so its maximum over a box is attained at a vertex.
- `may-overlap` whenever neither proof is established. It is not proof of contact.

Zero-length segments reuse the sphere/AABB relation. Uncertifiable segment length/projection, tangency and overflow retain uncertainty.

**Execution:** Node.js `v22.16.0`; combined command `node --test tests/trilinear-subbox-bounds.test.js tests/conservative-sphere-aabb.test.js tests/conservative-capsule-aabb.test.js`; **20/20 PASS**.
- 7 capsule/AABB tests;
- 1,200 deterministic randomized cases checked by an independent exact binary-rational point-to-segment oracle, which checks every `disjoint` and `contained` result and the farthest-corner upper bound;
- explicit tangency, broad-phase false-positive, zero-length segment, overflow, very short segment and invalid-input cases.

This remains an isolated experiment under `core/experiments`. It does not implement a finite-body query or change product collision behaviour.

## Review and limitations

A source-level self-review found and corrected two implementation hazards before this checkpoint: typed-array `.map()` coercion when turning corner values into intervals, and adjacent-float handling at negative infinity. The exact test oracle was also changed to an independent weighted-sum formulation rather than repeating the implementation's nested `lerp` structure.

This is still **self-review only**; no separate reviewer has challenged the candidate. The tests exercise exact reference values at many points but do not replace the multi-affine extrema argument or prove the complete finite-body query.

Not yet implemented or established:
- adaptive traversal of all original cells touched by a body;
- proof of complete stored-grid domain coverage;
- `clear` / `penetrating` / `unresolved` / `outside-domain` classification;
- an independent actual-CAVE specimen integration test;
- resource and unresolved-rate measurements on the bent route;
- swept movement, support, contact, gravity policy or controller behaviour.

No PML checkout was available in the execution container. This focused test ran in an isolated scratch workspace, **not** through the repository's `npm test`, `npm run check` or `npm run build`. No GitHub Actions workflow was dispatched. There was no browser run or Owner acceptance.

## Next decisive experiment

Integrate the three isolated numerical pieces into an adaptive per-cell traversal over the actual stored `walkable-room-v1` specimen, still in the experiment path. Never use a local trilinear bound across original cell boundaries. Establish complete stored-grid coverage, preserve `outside-domain` separately from `unresolved`, and measure unresolved rate and query cost along the real bent route.

Use sphere/capsule-to-box relations only as pruning and containment primitives. The finite-body query must account for every touched cell/sub-box before it can classify the body. Add explicit negative controls for holes, grid boundaries, cell seams and a route leaving the stored domain. Do not infer `clear` from absence of collision hits.

Only after sound per-cell traversal, independent adversarial review and useful unresolved-rate measurements should this query be considered for World Query integration. Swept movement, support, contact, gravity policy and controller behaviour remain separate later proof obligations.


## Float64 sampler parity regression — evening recovery

The committed test suite now includes an additional direct comparison against the repository's `sampleTrilinearScalarField` implementation. It constructs 1,024 one-cell Float64 grids with alternating-sign corner values spanning the complete binary exponent range from (-1074) through (1023), including subnormals, then evaluates 128 interior points per grid through the real sampler. All **131,072** returned Float64 values were enclosed by `boundTrilinearSubbox` for the whole cell.

This is a runtime-operation parity regression, not a replacement for the exact-rational weighted-sum oracle or the multi-affine corner-extrema argument. The exact test is `tests/trilinear-subbox-bounds.test.js`. It was replayed in the current V8 tool-isolate; the native repository test runner and full package gate remain unexecuted.


## Latest combined replay — commit `16b4031246ab0363341f65c9240bc4214c86b3cf`

The exact current experiment source and test blobs replayed **21/21 PASS** in a V8 tool-isolate:
- trilinear sub-box bounds and the direct stored-sampler parity test: 7/7;
- sphere/AABB relation: 7/7;
- capsule/AABB relation: 7/7.

The harness adapted import wiring and `node:test` registration/assertions only. It is not a native Node.js test-runner or PML package-gate result. The permanent 65,536-sample stored-sampler parity regression is in `tests/trilinear-subbox-bounds.test.js`. No separate reviewer has challenged these kernels.


## Corrected Float64 nested-sampler enclosure

A source audit corrected an earlier documentation/implementation mismatch. The previous kernel outward-rounded the eight sub-box corner evaluations, but did not yet include a separate allowance for rounding in the runtime sampler's three nested Float64 lerp stages. The 65,536-point parity test had passed, but that empirical result did not itself bound all interior evaluation error.

The kernel now widens the mathematical multi-affine interval by `32 * Number.EPSILON * maxAbsCorner + 32 * Number.MIN_VALUE`, rounded outward. The allowance conservatively accumulates subtraction, multiplication and addition rounding through three convex interpolation stages; overflow returns an unbounded interval. A focused test checks that the allowance is present, while the actual sampler parity test remains as a complementary falsifier.

This is an author-derived error budget. It has not been independently reviewed and is not yet a production collision certificate.


### Regression assertion correction

The first dedicated roundoff test incorrectly compared a restricted sub-box range with extrema of the entire source cell. That assertion was invalid: a strict sub-box need not contain the cell extrema. The corrected test compares the final interval against the extrema of its own eight outward-rounded corner intervals and requires both ends to be widened by the additional sampler-roundoff allowance. The previous replay was 21/22 because of this test assumption; it is not counted as a pass.


The deterministic test forces both exponent endpoints rather than relying on random coverage to hit them. It contains subnormal input cells, signed zeros and large finite alternating-sign cells. It remains a sampled regression, complementary to (not a replacement for) the analytical error recurrence in the source.


## Latest exact-source replay — `a76a09508c1ae68ee7db42a2a492988a0cf933f0`

**22/22 PASS** in a V8 tool-isolate using the exact current committed source and test blobs: 8 trilinear, 7 sphere/AABB and 7 capsule/AABB callbacks. This is not a native Node.js or full repository gate.

The trilinear actual-sampler regression performs 131,072 calls across 1,024 one-cell grids, forcing the binary exponent endpoints `-1074` and `1023`; all returned values were enclosed. The new `32*EPSILON*M + 32*MIN_VALUE` nested-lerp error guard is author-derived and has not received independent adversarial review.
