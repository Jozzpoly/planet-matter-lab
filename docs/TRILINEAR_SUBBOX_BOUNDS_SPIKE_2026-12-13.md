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

This remains an isolated experiment. The sphere predicate is not yet used by a body query, and it is not evidence about the capsule-shaped player proxy or the actual CAVE route.

## Review and limitations

A source-level self-review found and corrected two implementation hazards before this checkpoint: typed-array `.map()` coercion when turning corner values into intervals, and adjacent-float handling at negative infinity. The exact test oracle was also changed to an independent weighted-sum formulation rather than repeating the implementation's nested `lerp` structure.

This is still **self-review only**; no separate reviewer has challenged the candidate. The tests exercise exact reference values at many points but do not replace the multi-affine extrema argument or prove the complete finite-body query.

Not yet implemented or established:
- capsule/AABB conservative relation predicates;
- adaptive traversal of all original cells touched by a body;
- proof of complete stored-grid domain coverage;
- `clear` / `penetrating` / `unresolved` / `outside-domain` classification;
- an independent actual-CAVE specimen integration test;
- resource and unresolved-rate measurements on the bent route;
- swept movement, support, contact, gravity policy or controller behaviour.

No PML checkout was available in the execution container. This focused test ran in an isolated scratch workspace, **not** through the repository's `npm test`, `npm run check` or `npm run build`. No GitHub Actions workflow was dispatched. There was no browser run or Owner acceptance.

## Next decisive experiment

The next required geometry experiment is a conservative capsule/AABB relation. It must handle a finite segment plus radius, prove separation only when the capsule is certainly outside the box, prove box containment only with a conservative upper bound on the maximum point-to-segment distance, and preserve uncertainty for tangency or ill-conditioned cases. Falsifiers must include face/edge/corner grazing, zero-length segments, very short and long diagonal capsules, near-parallel configurations and extreme Float64 scales.

After that, combine the trilinear sub-box range bound with sphere/capsule-to-box relations in a cell traversal over the actual stored `walkable-room-v1` specimen. The traversal must never cross an interpolation-cell boundary with one local polynomial bound, must prove complete stored-grid domain coverage, and must report `unresolved` rather than guessing when a cell, boundary or arithmetic result cannot be certified. Measure the unresolved rate and cost on the real bent route before integrating anything into World Query.

Swept movement, support, contact, gravity policy and controller behaviour remain separate later proof obligations.
