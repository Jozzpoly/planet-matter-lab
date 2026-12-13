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
**Result:** **9/9 PASS**, zero failures, approximately 0.26 seconds.

The isolated test workspace ran the same source and test contents committed here. Coverage includes:
- 160 deterministic hostile trilinear cells with 100 interior evaluations each;
- 4,608 exact binary-rational polynomial checks using a weighted-sum oracle independent of the implementation's nested interpolation evaluation;
- 2,304 further exact checks spanning the Float64 exponent range;
- degenerate faces/edges/points, affine and saddle cases, positive field scaling, Float64Array input, subnormals, signed zero, invalid inputs and overflow behaviour.

## Review and limitations

A source-level self-review found and corrected two implementation hazards before this checkpoint: typed-array `.map()` coercion when turning corner values into intervals, and adjacent-float handling at negative infinity. The exact test oracle was also changed to an independent weighted-sum formulation rather than repeating the implementation's nested `lerp` structure.

This is still **self-review only**; no separate reviewer has challenged the candidate. The tests exercise exact reference values at many points but do not replace the multi-affine extrema argument or prove the complete finite-body query.

Not yet implemented or established:
- sphere/AABB and capsule/AABB conservative relation predicates;
- adaptive traversal of all original cells touched by a body;
- proof of complete stored-grid domain coverage;
- `clear` / `penetrating` / `unresolved` / `outside-domain` classification;
- an independent actual-CAVE specimen integration test;
- resource and unresolved-rate measurements on the bent route;
- swept movement, support, contact, gravity policy or controller behaviour.

No PML checkout was available in the execution container. This focused test ran in an isolated scratch workspace, **not** through the repository's `npm test`, `npm run check` or `npm run build`. No GitHub Actions workflow was dispatched. There was no browser run or Owner acceptance.

## Next decisive experiment

Implement and falsify conservative sphere/AABB