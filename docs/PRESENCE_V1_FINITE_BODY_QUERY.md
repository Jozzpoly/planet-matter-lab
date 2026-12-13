# Presence v1 — finite-body query design candidate

**Status:** source-grounded design candidate; not implemented or independently reviewed  
**Date:** 2026-12-13 (Europe/Warsaw)  
**Applies to:** CAVE-001 `walkable-room-v1` stored Float64 trilinear specimen  
**Purpose:** define the smallest query contract that can falsify finite-body clearance before a new movement controller is designed.

This document is deliberately narrower than a character controller or collision engine. It does not choose the final world representation and does not promote CAVE-001 into the production world.

## 1. Why this is the next Presence problem

The existing `stepPlanetaryPawn()` is a spherical research proxy. It samples the pawn's initial and destination positions, uses the local estimate `F / |grad(F)|` for correction, and does not query the swept body volume. The stored trilinear interpolant is explicitly not guaranteed to be an exact signed-distance field.

There is also a query-boundary bypass:
- `createTrilinearWorldQuery().samplePoint()` can report `unresolved-cell-boundary-gradient` and return no gradient.
- `stepPlanetaryPawn()` calls `sampleTrilinearScalarField()` directly instead of consuming that shared query contract.
- The motor adopts a sampled field gradient as character-up before support is established, and can adopt a destination gradient while remaining ungrounded.

The committed negative controls reproduce the latter two behaviours. The existing walkable-room clearance test samples the route at finite intervals and samples the spherical boundary in 1,024 directions. A separate capsule-envelope test uses axial/ring samples. These tests are valuable controls, but neither proves continuous clearance of the complete finite body.

**Decision:** do not start by extending or polishing Presence v0. First establish a trustworthy, data-backed finite-body query over the same stored field used by Inspect. Movement, support and character-up consume that query later.

## 2. Scope and non-goals

First target:
- one bounded CAVE-001 stored trilinear grid;
- a declared sphere or capsule shape, with its position and orientation already expressed in world coordinates;
- static body classification at one world revision;
- explicit complete-domain coverage;
- a bounded adaptive algorithm with deterministic resource limits;
- separate diagnostics for evidence, tolerances and unresolved regions.

Not in this unit:
- a character motor, gravity policy, contact solver, friction or braking;
- a swept movement query or rotational continuous collision detection;
- dynamic or deformable bodies;
- material identity, extraction or custody;
- arbitrary implicit fields or a universal collision API;
- promotion of the specimen into persistent world authority.

The first useful consumer is a Presence candidate that needs to know whether a finite player proxy is definitely clear at a given pose. It is not yet a playable controller.

## 3. Proposed result contract

The query must never turn missing evidence into free space.

| Status | Meaning | Safe interpretation |
|---|---|---|
| `clear` | Complete body coverage; every body-overlapping region is certified strictly on the positive-air side. | May be accepted as geometrically clear for the named field/revision and tolerance. |
| `penetrating` | A point inside the body is proven to have field value strictly on the negative-solid side, or a wholly body-contained region is certified negative. | A solid intersection is established. Include a witness. |
| `unresolved` | Bounds cross the surface tolerance, subdivision/precision budget is exhausted, shape tests are inconclusive, or the field evidence is degenerate. | Never treat as clear. |
| `outside-domain` | The complete body is not covered by the authoritative stored grid. | Missing domain is not air. |

Every result should identify:
- world/specimen ID and revision;
- field backend and exact grid identity (dimensions, scale, phase/offset and domain);
- shape kind, dimensions, pose and orientation;
- clearance tolerance and numeric-bound method;
- cells visited, subdivisions, unresolved boxes and resource budget;
- a negative witness for `penetrating`, where available;
- the reason and coverage details for `unresolved` / `outside-domain`.

A negative witness may still be useful when the body also crosses the domain boundary. Do not claim complete classification in that case: retain `outside-domain` as the overall status and report the known penetration witness as partial evidence.

The query does **not** return gravity, contact normal, support, character-up or a motor response. Those are different questions with different authorities.

## 4. Mathematical candidate: adaptive bounds of the stored trilinear interpolant

### 4.1 The usable property

Inside one grid cell, a trilinear interpolant is multi-affine. On any axis-aligned sub-box contained in that cell, its value at any point is a convex combination of the interpolant's values at the eight corners of that sub-box. Therefore:

```text
min(cornerValues) <= F(p) <= max(cornerValues)
```

for every point `p` in that sub-box.

This is a bound on the **stored trilinear interpolant**, not on the original analytic CAVE surface and not on an exact Euclidean distance. It is useful because the sampler already stores the eight Float64 vertices defining each cell. The bound is valid for a sub-box only when it does not cross an original interpolation-cell boundary.

The property is mathematical; it is not yet implemented as a PML query.

### 4.2 Candidate classification procedure

1. **Validate identity and shape.** Validate the grid, finite shape dimensions and pose, world revision, tolerances and a deterministic work budget. A body pose must not be inferred from a field gradient.
2. **Check complete domain coverage.** The stored domain is defined by the grid's actual offset-aware vertex bounds, not only `halfExtent`. If any part of the body leaves that domain, return `outside-domain`; do not fill the missing region with assumed air.
3. **Partition by source interpolation cells.** Enumerate cells touched by the body bounds. Never apply one cell's trilinear polynomial across a face, edge or vertex into a neighbouring cell.
4. **Build conservative sub-box bounds.** For each candidate sub-box inside one cell, evaluate the interpolant at its eight corners and form an outward-rounded interval `[lower, upper]`. The interval must include Float64 evaluation error; raw min/max of rounded corner evaluations is not automatically a rigorous bound.
5. **Discard only proven irrelevant boxes.** Use a conservative shape/box intersection test. A false positive costs work; a false negative can create an unsafe `clear` and is unacceptable.
6. **Accept a clear sub-box.** If the sub-box may intersect the body but its lower field bound is strictly greater than the positive clearance tolerance, that part is certified air.
7. **Find penetration witnesses.** A directly evaluated point must be proven to lie inside the sphere/capsule and have `F(p) < -tolerance`. Alternatively, a sub-box can witness penetration when it is proven wholly inside the body and its upper field bound is strictly negative. A negative corner outside the body is not a penetration witness.
8. **Refine uncertain regions.** Subdivide the longest or most informative axis, preserving original-cell boundaries. Stop at explicit depth, interval-width or total-work limits.
9. **Return unresolved on insufficient evidence.** A box whose interval intersects the surface band is not clear. Exhausting the resource budget is not permission to guess.

A query is `clear` only when domain coverage is complete and every body-overlapping sub-box has been certified positive. Any proven negative witness establishes penetration. Otherwise the result remains unresolved or outside-domain.

### 4.3 Shape/box geometry requirements

For a sphere, box intersection and containment have simple distance tests.

For a capsule with a world-space axis segment and radius:
- a conservative segment/AABB broad phase may reject boxes that cannot touch the capsule;
- an exact segment-to-AABB minimum-distance test can reduce false positives;
- a box is proven wholly inside the capsule only when the maximum distance from its points to the segment is within the radius. Since distance-to-segment is convex, checking all box vertices supplies a conservative maximum bound;
- a negative sample point is a witness only when its point-to-segment distance is within the capsule radius.

A broad-phase expanded AABB is safe for not missing the capsule, but by itself may leave solid geometry near the capsule's corners unresolved forever. Measure this conservatism; do not hide it as a performance detail.

### 4.4 Floating-point safety

The corner-value theorem is exact over real arithmetic. The implementation uses Float64. To preserve the theorem as a conservative software contract, corner evaluation and interval endpoints must be outward-rounded or otherwise accompanied by a defensible floating-point error bound.

A fixed arbitrary epsilon is not an adequate substitute across different field scales. Test invariance under positive field rescaling and large/small magnitudes. If robust outward bounds cannot be demonstrated in JavaScript, return `unresolved` rather than claim certification.

## 5. Strong alternatives and why they are not the first choice

| Candidate | Strength | Why it is not sufficient alone |
|---|---|---|
| Dense boundary sampling | Easy to visualize and compare with existing tests. | A finite sample set can miss a small/thin penetration between directions, axial samples or path steps. |
| `F / |grad(F)|` distance estimate | Cheap local correction in regular regions. | The field is not an exact SDF; gradients can be degenerate or discontinuous at cell boundaries and CSG ties. |
| Treat the render/collision mesh as the answer | Can reuse an existing surface projection. | It risks making a derived, resolution-dependent projection the authority and can hide unsampled topology/features. |
| Adaptive trilinear sub-box bounds | Uses the same stored field as Inspect and can certify value signs conservatively. | Shape/box predicates, interval rounding, cost and unresolved rate still need falsification. |

The adaptive candidate should be rejected if a simpler method can provide the same safety guarantee and useful performance, or if its unresolved rate makes the actual route unusable.

## 6. Required falsification matrix

### Mathematical interval property
- Generate deterministic trilinear cells with varied signed corner values.
- Generate axis-aligned sub-boxes strictly inside each cell.
- Compare all sub-box corner bounds against an independent direct polynomial evaluation at many interior points.
- Include affine, saddle-like, alternating-sign and near-zero corner patterns.
- Test cell-size, translation and positive field-rescaling changes.
- Preserve exact-cell and boundary fixtures; do not let the candidate calculate its own expected values.

### Shape predicates
- Compare sphere and capsule/AABB intersection and containment against an independent geometric reference.
- Include tangency, near-tangency, zero-length capsule axes, long thin capsules, axis-parallel and diagonal axes, corner/edge grazing, very small and large radii.
- A missed body/AABB intersection is a hard rejection. Conservative false positives are allowed only while the unresolved rate stays useful.

### Stored field and domain
- Use the actual CAVE-001 `walkable-room-v1` grid, not only a synthetic cell.
- Compare the stored interpolant to its own direct cell-polynomial reference; compare the source analytic truth separately and report interpolation disagreement.
- Vary the three radial orientations, grid phases, and resolutions already used by the committed test matrix.
- Cross cell faces, edges and vertices; include rounded-box feature ties, capsule passage joins and host/cave CSG transitions.
- Query bodies tangent to the field, just on the air side, just inside solid, spanning a cell boundary and partly outside the stored domain.
- Keep out-of-domain samples distinct from air. The existing default grid has a measured exterior capsule-envelope coverage gap for the tested route; the larger 12 wu / 62-cell grid is only a bounded fixture candidate, not a planetary-domain solution.

### Safety and usefulness
- Assert that no result marked `clear` contains an independently found negative point in the body.
- Assert every `penetrating` result includes a valid interior witness or a certified contained negative box.
- Assert `unresolved` and `outside-domain` are never consumed as clear by a caller.
- Record boxes visited, depth, time, false-positive broad-phase volume and unresolved fraction.
- Compare the conservative candidate with the existing sampled-sphere baseline, but do not use that baseline as the oracle.
- Retain negative controls demonstrating that finite sampling and endpoint-only movement can miss thin features.

## 7. Order of work after this design

1. Restore a real local checkout and exact native package execution for the current source/test checkpoint. The remote GitHub API exposes source but does not itself provide local test execution.
2. Reconcile the stale `agent-capabilities` test policy and close the current native baseline, without weakening explicit Owner authorization for writes.
3. Implement an isolated mathematical prototype of the sub-box bounds and shape predicates against exact source-independent fixtures. Run focused hostile tests and inspect cost/unresolved rates.
4. Have a reviewer other than the author challenge the result. If no separate reviewer is available, mark the pass as self-review only.
5. Only if the candidate survives, integrate the smallest static finite-body query into the world-query boundary and test exact stored-field behaviour.
6. Then define a swept query. Do not pretend endpoint checks or a static pose query prove continuous movement.
7. Only after finite-body query semantics are trustworthy, design support/contact, gravity alignment, character-up, friction and braking as separate decisions.

## 8. Stop conditions

Reject or redesign the candidate when:
- any independently verified penetration is reported as clear;
- it treats incomplete grid coverage as air;
- it uses a negative sample outside the body as a penetration witness;
- it applies a trilinear bound across an original grid-cell boundary;
- floating-point uncertainty is silently ignored;
- its false-positive/unresolved rate prevents traversing the actual candidate route within a declared cost budget;
- its code path bypasses the common query contract;
- the method becomes a universal framework before a second real consumer needs it.

## 9. Evidence status and source identity

Source facts reviewed on `main` at executable source/test checkpoint `2368fd55f0fe915f84b8de50ed10bbb10eeba542`, with documentation head `61894bdde9058429d334d0a00e81f9fb97022e1f`:
- `src/core/geometry/planetaryPresence.js` — `6fcf30d8c18a6a31171efb81326abb68ee8936dd`;
- `src/core/fields/trilinearScalarSampler.js` — `0eb2682d4b5ff89389e2ce362c213a08843bdf18`;
- `src/core/fields/trilinearBoundaryNormalEvidence.js` — `9abfd039f79c412b492df31900443740aec4ab14`;
- `src/core/world/createTrilinearWorldQuery.js` — `6ba48b71d5368e06702babef951e5bc7b28972d5`;
- `src/core/world/PlanetWorldQuery.js` — `06090ae13bb3466974ecad1165bae71442de46a4`;
- `src/core/geometry/CaveWalkablePlanetTruth.js` — `eb6ad5558bdf4c9ac4bbb9cf21e8935ed0014b1a`;
- `src/core/world/CavePlanetSpecimen.js` — `ef1a43743c3d593a0c3a881c0982bb66cace7263`;
- `tests/cave-walkable-room-presence-clearance.test.js` — `20ce4a8f33d82ecffc2070734820f02fb918bae3`;
- `tests/cave-walkable-room-character-capsule-domain-negative-control.test.js` — `a442e6f3889c46ba83b08f8bb745b7f6630df638`;
- `tests/presence-v0-up-policy-negative-control.test.js` — `d2fdaf9a4d29fdb216705735b490edec7c849d4a`.

**Not performed:** no source code changes, no PML tests, no native test/check/build, no browser run, no Owner observation, and no independent external review. The adaptive bound is a mathematical candidate and this document is a design/review target, not a verified feature.


## 10. First numerical experiment — 2026-12-13

The isolated sub-box range kernel proposed in section 4 has now been implemented at `src/core/experiments/trilinearSubboxBounds.js`. It evaluates the eight corners of a sub-box with outward-rounded Float64 interval arithmetic and relies on the multi-affine corner-extrema property. Its focused scratch test passed 6/6, including 6,912 exact binary-rational point checks across ordinary and extreme Float64 ranges, plus 128 exact Float64Array/subnormal/signed-zero checks.

This does **not** implement the complete finite-body query described here. It does not classify spheres/capsules, traverse all touched cells, prove domain coverage, or produce `clear` / `penetrating` / `unresolved` / `outside-domain`. It has not been integrated into World Query and has received no separate adversarial review. The exact scope, command, receipt and limitations are recorded in [TRILINEAR_SUBBOX_BOUNDS_SPIKE_2026-12-13.md](TRILINEAR_SUBBOX_BOUNDS_SPIKE_2026-12-13.md).


## 11. Conservative sphere/AABB relation — 2026-12-13

The second isolated numerical unit is implemented at `src/core/experiments/conservativeSphereAabb.js`. It compares a sphere against an axis-aligned box using outward-rounded Float64 bounds on squared distances:

- `disjoint` is returned only when a certified lower bound on the nearest point-to-box squared distance is strictly greater than a certified upper bound on the sphere radius squared.
- `contained` is returned only when a certified upper bound on the farthest box-corner squared distance is no greater than a certified lower bound on the radius squared. The farthest squared distance over a box is attained at a vertex.
- `may-overlap` means neither proof was obtained; it is not a claim that the shapes intersect.

The focused suite contains seven sphere/AABB tests, including face/edge/corner/point tangency, zero-radius handling, overflow and 5,000 deterministic randomized cases checked by an independent exact binary-rational oracle. Combined with the trilinear sub-box tests, the isolated run is 13/13 PASS on Node.js 22.16.0.

A conservative capsule/AABB relation has since been added as a separate experiment, but this is still not the finite-body query: there is no touched-cell traversal, no stored-domain coverage proof, no CAVE integration and no Play/Inspect consumer. It remains under `core/experiments` and does not change product runtime behavior. The full scope and limitations are recorded in [TRILINEAR_SUBBOX_BOUNDS_SPIKE_2026-12-13.md](TRILINEAR_SUBBOX_BOUNDS_SPIKE_2026-12-13.md).


## 12. Conservative capsule/AABB relation — 2026-12-13

The third isolated numerical unit is implemented at `src/core/experiments/conservativeCapsuleAabb.js`. A capsule is represented by a finite segment plus radius.

- `disjoint` is certified only when the segment lies outside an outward-expanded AABB along at least one axis. This is a conservative broad phase and may return uncertainty for geometries that are actually separated.
- `contained` is certified by an outward-rounded upper bound on point-to-segment squared distance at all eight AABB vertices. Since squared distance to a convex segment is convex, bounding all vertices bounds the whole AABB.
- `may-overlap` means neither relation could be proved; it does not assert contact.
- Zero-length segments delegate to the sphere/AABB relation. Ambiguous projection, very short segments, tangency and overflow retain uncertainty.

The seven focused tests include 1,200 deterministic randomized configurations checked against an independent exact binary-rational point-to-segment oracle. The combined trilinear, sphere/AABB and capsule/AABB scratch suite is **20/20 PASS** on Node.js 22.16.0.

This is not yet a finite-body query. There is no adaptive touched-cell traversal, proof of complete stored-grid domain coverage, explicit `clear` / `penetrating` / `unresolved` / `outside-domain` result, actual CAVE specimen integration or Play/Inspect consumer. No product runtime collision behaviour has changed. The code remains an isolated experiment pending a separate adversarial review.
