# Static finite-shape query spike — 2026-12-13

## Capability

The shared World Query now provides a revision-bound `queryStaticShape` operation. The first stored-trilinear adapter handles spheres and capsules over the CAVE-001 Float64 grid. It keeps backend storage private: callers provide a geometric shape and receive a classification tied to the same world identity/revision as point and gravity queries.

This is a research capability, not a character controller or final collision authority.

## Result contract

- `clear`: every adaptively subdivided sub-box that intersects the queried shape is enclosed by a stored-field range whose lower bound is strictly positive.
- `penetrating`: an actual trilinear sample is negative at a point strictly inside the actual queried shape.
- `unresolved`: the interval still straddles the field boundary, the query budget is exhausted, or a conservative cover cannot separate true shape overlap from cover-only overlap.
- `outside-domain`: the actual shape bounding box leaves the finite stored domain.
- `unsupported` / `unavailable`: the requested shape type or backend capability is not implemented.

The result carries world identity, world revision, the field contract and per-query diagnostics. It does not convert an implicit field value into a Euclidean distance.

## Method

The field range is obtained from the multi-affine eight-corner extrema of each trilinear sub-box, with outward-rounded interval arithmetic and the current nested-Float64-lerp allowance. Shape AABBs locate candidate interpolation cells; one neighboring cell is included on either side to avoid losing boundary coverage through rounded world-to-grid division. Sub-boxes not intersecting the sphere are pruned; remaining ambiguous ranges are split along their longest dimension until certified or unresolved.

Capsules are partitioned into short axis spans. Each subsegment's radius-`r` capsule is covered by a sphere around its midpoint with radius `r + halfSpan`, justified by the triangle inequality. This covers the hemispherical endpoint regions as well as the cylindrical body. A negative witness from a cover sphere is accepted only when it is also strictly inside the original capsule. The extra cover can cause `unresolved`; it cannot by itself establish penetration or clear the actual capsule.

## Falsification found during implementation

An earlier midpoint cover used `sqrt(r² + halfSpan²)`. This does not cover the axial extent of a hemispherical endpoint cap. A permanent end-cap plane negative-control test was added: with the undersized cover, the query returned false `clear`; with `r + halfSpan`, the result is no longer clear. The test is intentionally retained.

## Evidence and limits

The focused suite has 12 tests and passed 12/12 under Node 22.16.0 in a temporary source harness. The end-cap test was separately run against the rejected formula and failed as expected. This is not a native PML package run: there is no local PML checkout in the execution container, no complete `npm test` / `npm run check` / `npm run build` receipt, no browser verification, no GitHub Actions run and no Owner acceptance.

The stored trilinear field is marked approximate relative to CAVE analytic truth and is still only a bounded specimen reference. The floating-point range allowance is author-derived and has not received independent adversarial review. The certificate declares `rangeBoundReview: author-derived-unreviewed`; `clear` is therefore not yet Play collision authority.

Not included: swept-volume movement, contact/support selection, gravity/up, controller motor, dynamic bodies, material identity, matter custody, persistence, rendering or Play/Inspect integration.

## Next decisive test

Exercise this query through the actual `createCavePlanetSpecimen({ geometryProfile: 'walkable-room-v1' })` factory over the complete bent route, three radial orientations and three grid phases. Record status rates, sub-box and cell counts, unresolved witnesses and worst-case cost. Preserve domain negative controls. Independently review the interval error recurrence, cell coverage and capsule-cover proof before any movement consumer uses `clear`.


## CAVE-001 fixture matrix — local harness result

A temporary Node 22.16.0 harness reconstructed the repository's `createCavePlanetSpecimen` walkable-room path and evaluated 3 radial orientations × 3 grid phases. It ran 36 static queries:

- 9/9 chamber spheres: `clear`.
- 9/9 full-height chamber capsules: `clear`.
- 9/9 capsules along the first interior passage segment: `clear`.
- 9/9 spheres in the solid host shell: `penetrating`, each with a negative witness inside the queried sphere.

Maximum observed subdivision counts were 2,534 for the chamber capsule and 912 for the inner-passage capsule. This indicates the static query is currently useful on this specimen at the existing grid resolution for these poses; it is not evidence that the whole route is traversable or that swept motion is safe.

The permanent regression is now encoded in `tests/cave-static-shape-query.test.js` against the repository factory and adapter imports. The local execution used reconstructed fixture modules rather than a complete exact checkout, so that committed test still needs the native PML package run. The matrix does not cover the final exterior bend, complete route, domain-edge sweep, contact/support or dynamic movement.


## Swept capsule capability — implementation and fixture result

The shared World Query now also exposes `querySweptCapsule`. Inputs are start/end centre positions, start/end unit-up directions, radius and half-segment length. The motion contract is linear centre translation and shortest-arc spherical interpolation of the up direction.

For one time interval, the backend forms a midpoint capsule. The radius is expanded by half the centre displacement and by the maximum endpoint displacement caused by rotation, `2h sin(theta/4)`, plus a Float64 guard. The complete interpolated capsule at every time in that interval lies inside this cover. A strict-positive stored-field range for the cover therefore certifies the entire motion interval. If it does not certify, the time interval is split recursively. A negative field witness is reported as `blocked` only after a separate time sample verifies that the witness is strictly inside the actual moving capsule. A negative sample that belongs only to the enlarged cover triggers subdivision; it is never promoted to a collision.

### Falsification and limits

A coarse global radius inflation was rejected because it generated many unresolved intervals near the cave exit. The adaptive interval method shrinks the extra cover only where needed. Near-antipodal up-axis interpolation is explicitly unresolved; query-budget exhaustion is unresolved; no uncertainty becomes `clear`.

The CAVE integration test covers the complete authored bent passage with 603 consecutive intervals across three orientations and three grid phases. All 603 intervals returned `clear`; four required one extra temporal subdivision (607 cover queries in total). The body uses radius 0.22 and half-segment length 0.68. The test includes a default-domain exterior negative control and a half-extent-12 specimen that preserves the nominal grid spacing.

The 8 swept API tests cover translation clearance, actual blocking witness, translational and rotational cover-only witness rejection, actual rotational blocking, rotational padding, antipodal ambiguity and budget exhaustion. Combined with the 12 static-shape API tests and two cave integration tests, the reconstructed Node 22.16 harness reports 22/22 PASS (~16.6s). This harness does not contain a complete byte-identical checkout: the cave factory/truth modules were reconstructed from their committed sources and an unused boundary-normal-evidence import was stubbed. The committed tests import the exact repository modules; they still require the native package run.

This capability certifies only a prescribed capsule motion through the approximate stored CAVE-001 interpolant. It does not provide a player motor, gravity, support/contact selection, moving-body collision, collision after live edits, or product/Owner acceptance. The author-derived Float64 range guard still needs independent review.
