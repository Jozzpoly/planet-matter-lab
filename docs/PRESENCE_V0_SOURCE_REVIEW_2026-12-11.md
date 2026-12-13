# Presence v0 — source review and the smallest useful Presence v1 falsifier

**Date:** 2026-12-11  
**Working ref:** `revival/boot-to-planet-v0`  
**Production source checkpoint:** `50d3c05a08c01d7c1f0086fe359e43b643c15bb6`  
**Review type:** direct source/test inspection; no runtime execution or Owner observation in this review.

> This is a bounded review of the existing Presence prototype, not a final controller design and not an architecture selection. Presence v0 remains useful historical research. The findings below describe what its source currently does and what remains unproven for CAVE-001.

## 1. Exact sources inspected

| File | Git blob | Role |
|---|---|---|
| `src/core/geometry/planetaryPresence.js` | `6fcf30d8c18a6a31171efb81326abb68ee8936dd` | Pawn state, gravity reference and fixed-step update |
| `src/core/fields/trilinearScalarSampler.js` | `0eb2682d4b5ff89389e2ce362c213a08843bdf18` | Stored trilinear field sample and cell-local gradient |
| `src/core/world/createTrilinearWorldQuery.js` | `0b90e94aca086d763ecf847b9d60028495124979` | World Query adapter and gradient validity status |
| `tests/planetary-presence.test.js` | `698ec693d53d2c7e3909f893aab7ed4d9c339953` | Current Presence v0 regression scope |
| `src/core/geometry/CaveWalkablePlanetTruth.js` | `eb6ad5558bdf4c9ac4bbb9cf21e8935ed0014b1a` | Rounded-room and bent-passage implicit geometry |
| `src/core/world/CavePlanetSpecimen.js` | `ef1a43743c3d593a0c3a881c0982bb66cace7263` | Stored CAVE-001 specimen and grid configuration |

The sampler blob is identified separately by the source checkpoint; this review does not depend on a locally executed copy.

## 2. What Presence v0 actually implements

- `createPlanetaryPawn` creates a **spherical proxy**, default radius `0.22` world units. It is not a human capsule or a rigid body.
- `sampleUniformSphereGravity` is an explicit uniform-sphere reference. Its own source comment says it ignores the tunnel's missing mass.
- `stepPlanetaryPawn` advances a deterministic fixed step, accelerates from movement input plus gravity, caps speed at `4` and checks the destination position against the stored trilinear field.
- Collision is an approximate local projection using `F / |grad(F)|`, with at most four correction iterations. It is not an exact offset-surface query and does not query the swept body volume between the old and new positions.
- There is no explicit tangential friction or braking term. With neutral input, tangential velocity is not actively brought to rest by a motor brake.
- Gravity is sampled at the initial position for the step and that same vector is used later for support classification.

These are reasonable bounds for a first technical proxy. They are not yet a trustworthy planetary character motor.

## 3. A specific contract bypass: field gradient becomes character up

`createTrilinearWorldQuery` marks a gradient as `unresolved-cell-boundary-gradient` when a sample lies on a stored cell boundary. The adapter returns no gradient for that case.

`stepPlanetaryPawn` does not consume that World Query result. It calls `sampleTrilinearScalarField` directly at the pawn's initial and destination positions, then uses the returned cell-local gradient without consulting the adapter's gradient status.

There is a second, more consequential coupling in the motor:

1. At the start of the step, the gradient at the pawn's position is assigned to `contactNormal` and immediately used as `localUp`, whether or not the pawn is supported.
2. During the destination correction loop, `finalNormal` is assigned whenever the sampled gradient is non-degenerate, before the code decides whether the pawn is actually penetrating or in support contact.
3. At the end of the step, any such `finalNormal` becomes the next character `up`. This can happen even while `grounded` remains false.

Therefore the present motor's character-up policy is implicitly **field-gradient-following**, not clearly gravity-aligned and not strictly contact-supported. In a bent cave, the nearest active field boundary can be a wall, ceiling, passage side or floor. The field gradient is useful geometric evidence, but it is not automatically a valid character-up policy.

This is a source-level conclusion from the assignments and branch conditions above. It is not a claim that a particular browser frame visibly failed; no current browser runtime was exercised here.

## 4. What the current tests do and do not establish

The 11-test suite checks useful bounded contracts: trilinear interpolation, a uniform-sphere gravity reference, one supported pawn on a spherical surface, deterministic tangent movement, clearance through an analytic **central through-tunnel**, unresolved zero-gradient contact and input validation.

The tunnel test checks that a spherical proxy clears the analytic bore and exits it. It does not test the off-centre `walkable-room-v1` bent entrance, standing on its chamber floor, transition from floor to wall/ceiling, gravity/contact disagreement, character-up policy, active braking or swept collision against a thin feature.

The `walkable-room-v1` specimen stores a passage radius of `0.5` with a reference cell size `22/56 ≈ 0.392857`; its nominal passage diameter is therefore about **2.55 cells** across. This is not proof of failure, but it is a reason to test finite-body clearance across grid phases and orientations rather than infer it from a closed mesh or a centreline sample.

## 5. The smallest high-information Presence v1 falsifier

Do not begin with a new general physics engine. Build one bounded test route through the actual CAVE-001 walkable specimen and ask whether one finite player body can reliably inhabit it.

The test should exercise the same route at representative grid phases and radial orientations, with these separate quantities visible in every diagnostic:

- **Gravity direction:** the chosen world/scene gravity model and its source/quality.
- **Contact normal:** the geometric normal at an actual resolved contact, not merely the field gradient at an arbitrary point.
- **Support classification:** whether the body has stable support under the declared policy.
- **Character up:** a separately declared control policy; compare gravity-aligned and surface-following behaviour rather than silently equating it to the last gradient.
- **Body query:** finite shape clearance over the intended displacement, including the bent passage and transitions onto the chamber floor.
- **Locomotion:** accelerate, release, brake, stop, turn and resume without depending on frame rate.
- **Field validity:** do not silently consume a gradient that the shared World Query has declared unresolved.

A useful compact geometry matrix is exterior slope → bent entrance → chamber floor → side wall → ceiling/overhang → return to exterior. The same test should include rotated placements and shifted grid phases. Preserve unresolved states instead of manufacturing a normal.

Do not choose the final character-up feel from code aesthetics alone. Gravity-aligned orientation, surface-following orientation and any constrained hybrid are different gameplay policies. The architecture must make the choice explicit and testable; the Owner's intended experience ultimately determines acceptance.

## 6. Stop conditions

- Do not polish Presence v0 into the permanent motor.
- Do not treat deterministic replay as evidence of stable support or robust collision.
- Do not treat `F/|grad(F)|` as an exact distance or finite-shape sweep.
- Do not let the render mesh become collision or matter authority.
- Do not claim CAVE-001 Play readiness until the actual bent route, floor support, braking and return path are observed in the product.
- Keep Presence research in parallel with MCC-001. Neither workstream should be used to postpone the other; both must later converge on the same persistent world revision.

## 7. Evidence boundary

This review began as a source-only inspection. A later focused execution now supplements it: exact current GitHub blobs for the six production modules and the two Presence test files were reconstructed in an isolated Node project and run with Node.js v22.16.0 using `node --test`. The result is **13/13 PASS**: all 11 existing `tests/planetary-presence.test.js` cases plus the two cases in `tests/presence-v0-up-policy-negative-control.test.js`. Exact blob identities are recorded below. This is a focused scratch run, not the repository's full `npm test`, `npm run check` or `npm run build`; it is not browser/Owner acceptance or an independent external review.

## 8. Focused execution receipt — Presence v0 up-policy negative controls

**Execution:** Node.js `v22.16.0`; `node --test tests/planetary-presence.test.js tests/presence-v0-up-policy-negative-control.test.js`; **13/13 PASS**, zero failures, skipped or cancelled. The run used an isolated project layout. The following upstream Git blob identities were checked against the exact files used:

| File | Git blob SHA |
|---|---|
| `src/core/geometry/planetaryPresence.js` | `6fcf30d8c18a6a31171efb81326abb68ee8936dd` |
| `src/core/fields/trilinearScalarSampler.js` | `0eb2682d4b5ff89389e2ce362c213a08843bdf18` |
| `src/core/surface/ScalarVertexGrid.js` | `06d100a5540e5e9bc00680a669565c6aac1f18c5` |
| `src/core/world/createTrilinearWorldQuery.js` | `0b90e94aca086d763ecf847b9d60028495124979` |
| `src/core/world/PlanetWorldQuery.js` | `06090ae13bb3466974ecad1165bae71442de46a4` |
| `src/core/geometry/topologyTruth.js` | `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0` |
| `tests/planetary-presence.test.js` | `698ec693d53d2c7e3909f893aab7ed4d9c339953` |
| `tests/presence-v0-up-policy-negative-control.test.js` | `e94629ea5d782f3057aba6d148f4684915b4499a` |

### What the two negative controls reproduce

1. A synthetic continuous kinked field has distinct one-sided cell gradients at `x=0`: `[1,1,0]` on the left and `[2,1,0]` on the right. At the boundary, the shared World Query correctly returns `unresolved-cell-boundary-gradient` and no gradient. Presence v0 bypasses that contract, selects the right-cell gradient, projects along it and uses its normalized direction as character `up`, despite `grounded === false`.
2. In a resolved cell, the pawn is about `0.671` world units from the implicit surface while its radius is `0.22`; it does not move or make contact. Presence v0 still sets `up` to the normalized wall gradient and remains ungrounded.

This confirms two independent source-level defects in the current v0 policy: one-sided gradient selection at a derivative-discontinuous grid boundary, and coupling character-up to a field gradient even without contact/support. The fixtures are synthetic and do **not** prove that the actual CAVE-001 bent route has already failed in a browser. They prove the motor's current behaviour under the declared inputs.

**Limits:** no `src/` production code changed; no full repository package gate, current browser session, Owner observation or independent external review was performed. These are passing negative controls because they reproduce the current defect, not because the behaviour is accepted.

## 9. Actual walkable-room CAVE route — static sampled finite-body clearance

A second, separate experiment now checks the actual `walkable-room-v1` CAVE specimen rather than relying only on a synthetic plane. The committed test is `tests/cave-walkable-room-presence-clearance.test.js` (Git blob `20ce4a8f33d82ecffc2070734820f02fb918bae3`). It constructs the specimen through the exact upstream `createCavePlanetSpecimen({ geometryProfile: 'walkable-room-v1' })` path, including the actual bent capsule entrance, rounded chamber, stored Float64 samples and trilinear interpolant.

### Tested matrix

- 3 radial orientations: `[3,2,6]`, `[1,3,2]`, `[6,1,2]`.
- 3 grid phases: `[0,0,0]`, `[0.25,-0.2,0.15]`, `[-0.31,0.27,-0.18]`.
- 9 actual specimen variants, each with 56 cells per axis and cell size `22/56 ≈ 0.392857` wu.
- Route: exterior endpoint → first bent-passage control point → second passage control point → chamber centre → a deliberately selected standing position above the chamber floor.
- Route centre spacing no greater than `0.025` wu; 223 route-centre samples in each variant.
- At every route-centre sample, the test checks the centre plus 1,024 Fibonacci-distributed points on the boundary of a sphere of radius `0.22` wu. Both analytic truth and the stored trilinear field must classify every sampled point as positive-air.
- At the floor, the analytic boundary gradient must align with the radial direction; the declared radial gravity reference must point into the floor, not away from it.

### Result

The exact test passed in a focused isolated Node.js `v22.16.0` project. It was run together with all 11 existing Presence tests and the two Presence v0 up-policy negative controls:

`node --test tests/planetary-presence.test.js tests/presence-v0-up-policy-negative-control.test.js tests/cave-walkable-room-presence-clearance.test.js`

**14/14 PASS**, zero failures, skipped or cancelled. The following exact GitHub blob identities were checked against the files used:

| File | Git blob SHA |
|---|---|
| `src/core/world/CavePlanetSpecimen.js` | `ef1a43743c3d593a0c3a881c0982bb66cace7263` |
| `src/core/geometry/CaveWalkablePlanetTruth.js` | `eb6ad5558bdf4c9ac4bbb9cf21e8935ed0014b1a` |
| `src/core/geometry/caveWorldTruth.js` | `3226a807523ba25efd9a6b973d79ed0861b71515` |
| `src/core/surface/ScalarVertexGrid.js` | `06d100a5540e5e9bc00680a669565c6aac1f18c5` |
| `src/core/fields/trilinearScalarSampler.js` | `0eb2682d4b5ff89389e2ce362c213a08843bdf18` |
| `tests/cave-walkable-room-presence-clearance.test.js` | `20ce4a8f33d82ecffc2070734820f02fb918bae3` |

### What this result does and does not say

This is positive evidence that the present analytic fixture and its 56-cells-per-axis stored field do not obviously pinch off the chosen bent route for the current 0.22-wu spherical proxy under the sampled orientations and grid phases. It makes the geometry a reasonable candidate for a first controller experiment; it does not certify continuous clearance.

The body boundary is sampled at 1,024 directions, not exhaustively. Route centres are sampled at 0.025-wu spacing, not continuously swept. The test does not run a character motor, resolve stable contact over time, test braking, or prove support on the floor during movement. The field value is explicitly a signed implicit quantity, not a globally exact distance. The chosen floor offset is a test parameter, not a physical support tolerance. The radial gravity value is only a reference direction at that floor, not a mass-distribution solution for the carved planet.

**Decision:** do not redesign the cave geometry or increase its resolution on the basis of Presence v0's poor behaviour. The first bounded Presence v1 experiment should consume this exact specimen, add a finite-body movement/sweep and support policy, and compare explicit gravity-aligned versus surface-aligned character orientation. No product `src/` code changed in this iteration.

## 10. Provisional standing capsule — local-domain coverage versus exterior fallback

The sphere probe is deliberately forgiving. A second static geometry probe therefore uses a provisional upright character capsule: radius `0.22` wu, total height `1.8` wu, with its axis aligned to a uniform-sphere gravity-up reference `normalize(position)`. This is a test scale, not a final game-unit or character-size decision.

The committed negative control is `tests/cave-walkable-room-character-capsule-domain-negative-control.test.js` (Git blob `a442e6f3889c46ba83b08f8bb745b7f6630df638`). It samples the actual exterior → bent passage → room → floor route in the same nine orientation/grid-phase variants:
- maximum route-centre spacing `0.05` wu; 99 route centres per variant;
- 15 axial sphere-centre slices along the 1.36-wu capsule segment, including both endpoints;
- 256 Fibonacci-distributed directions on each 0.22-wu sphere ring;
- every sampled point is checked against analytic CAVE truth and, when in range, the stored trilinear field.

### Finding

The analytic shape remains air at every sampled capsule-envelope point. No sampled point intersects the analytic solid.

The current default local grid (half-extent 11, 56 cells per axis) leaves **14 sampled capsule points outside its query domain** in the nine-variant matrix. All 14 are in exterior space with radius greater than the 10-wu host planet; **zero** of the out-of-domain samples lie inside the planet. This is an honest `outside-domain` result, not evidence of collision or missing matter inside the cave.

A guarded local-grid candidate using half-extent 12 and 62 cells per axis covers every sampled point and preserves a slightly smaller cell size:
- default: `22/56 ≈ 0.392857` wu;
- guarded candidate: `24/62 ≈ 0.387097` wu.
The candidate therefore removes the tested exterior-domain misses, but increases the nominal cell count by approximately 35.7% (`62³` versus `56³`). This is a comparison result, not a chosen production configuration.

### Architectural implication

Do not automatically enlarge every local field to cover arbitrary exterior space. The more promising candidate for a sparse planetary world is a composed query:
1. use the active local stored field inside its declared domain;
2. resolve known exterior space outside the host surface from the planetary/exterior authority, while considering active detached bodies and structures;
3. keep any out-of-domain point inside the planet unresolved unless a dormant/coarse bulk representation can answer it.

The guarded larger grid remains a useful control. The exterior fallback is a hypothesis requiring its own test, especially for entity overlays, stale revisions and boundaries crossing the host surface.

The focused combined run now includes 11 existing Presence tests, 2 Presence v0 up-policy negative controls, the CAVE sphere probe and this capsule/domain negative control: **15/15 PASS** on Node.js `v22.16.0`, using exact Git-blob-matched production and test files. This is still a static sampled experiment, not a swept capsule or moving character. No product `src/` code changed.

## 11. World Query boundary status — unresolved can also mean “not checked”

The third case in `tests/presence-v0-up-policy-negative-control.test.js` (current Git blob `d2fdaf9a4d29fdb216705735b490edec7c849d4a`) supplies a globally linear scalar field:

`F(x,y,z) = 2x - 3y + 4z + 0.5`

At the grid boundary `x=0`, the shared World Query reports `unresolved-cell-boundary-gradient` and returns `gradient: null`. Yet direct samples at `x=-10⁻⁶` and `x=+10⁻⁶` both produce exactly the same one-sided gradient: `[2,-3,4]`.

The earlier kinked-plane control remains the opposite case: the left gradient is `[1,1,0]`, the right is `[2,1,0]`, and the boundary really is derivative-discontinuous.

**The distinction matters:** current World Query's status is conservative because it labels every cell boundary unresolved without comparing adjacent-cell derivatives. That is safe as a warning, but it does not mean every such point lacks a unique usable normal. If Presence v1 simply obeys `gradient: null` by refusing all boundary contact, it may become unnecessarily unstable or lose support on smooth surfaces. If it ignores the status, it repeats v0's one-sided-gradient bug.

### Required next contact-query experiment

- At a candidate boundary, sample the one-sided derivatives from every adjacent cell relevant to the point (two cells for a face, four for an edge, eight for a vertex).
- If all valid gradients agree within an explicit scale-aware tolerance, return a resolved boundary gradient with provenance describing the multi-cell comparison.
- If they disagree, preserve an unresolved state or expose a set/normal cone; do not silently select the cell chosen by floating-point floor/indexing.
- At actual contact, combine that geometric result with the finite-body support query and gravity policy. A smooth scalar gradient at an arbitrary point is not itself proof of contact or support.

This is a candidate contract, not an implemented production fix. The correct tolerance and the treatment of non-smooth feature junctions still need adversarial tests on real CAVE surfaces, not just linear/kinked synthetic fields.

### Updated focused receipt

The exact isolated Node.js `v22.16.0` run now executes:
- 11 existing `tests/planetary-presence.test.js` cases;
- 3 `tests/presence-v0-up-policy-negative-control.test.js` cases (two motor defects plus the smooth-boundary conservatism control);
- 1 actual CAVE sphere-route clearance case;
- 1 upright capsule/local-domain comparison.

Command:

`node --test tests/planetary-presence.test.js tests/presence-v0-up-policy-negative-control.test.js tests/cave-walkable-room-presence-clearance.test.js tests/cave-walkable-room-character-capsule-domain-negative-control.test.js`

**16/16 PASS**, zero failures, skipped or cancelled. The updated up-policy test blob is `d2fdaf9a4d29fdb216705735b490edec7c849d4a`. All production modules were exact Git-blob-matched. This remains a focused scratch run, not the full repository package gate, browser runtime, independent review or Owner acceptance.

## 12. Actual CAVE floor boundary — the adapter rejects a usable normal

The new committed test `tests/cave-walkable-room-boundary-gradient-conservatism.test.js` has Git blob `850b42793defc29fdabdbc2fa63c6209a4fd31b6`.

It constructs the actual `walkable-room-v1` specimen and places query points on the **flat analytic chamber floor**, choosing exact world-axis grid planes independently for x, y and z. It repeats this across:
- radial orientations `[3,2,6]`, `[1,3,2]`, `[6,1,2]`;
- grid phases `[0,0,0]`, `[0.25,-0.2,0.15]`, `[-0.31,0.27,-0.18]`;
- all three Cartesian grid-plane orientations.

That gives **27 boundary points**. At every point:
- analytic CAVE truth reports a resolved floor gradient aligned with the radial direction;
- the point is classified as the field boundary;
- World Query reports `unresolved-cell-boundary-gradient` and `gradient: null`;
- stored trilinear gradients sampled from either side of the boundary agree within `1e-8` relative error.

The independently inspected scratch measurements show maximum relative one-sided gradient jump below approximately `4.3 × 10⁻¹⁵` (floating-point noise only). The discrepancy is therefore not a kink in the sampled CAVE floor; it is the adapter's unconditional cell-boundary policy.

### Combined exact-blob focused receipt

Command:

`node --test tests/planetary-presence.test.js tests/presence-v0-up-policy-negative-control.test.js tests/cave-walkable-room-presence-clearance.test.js tests/cave-walkable-room-character-capsule-domain-negative-control.test.js tests/cave-walkable-room-boundary-gradient-conservatism.test.js`

**17/17 PASS**, zero failures, skipped or cancelled, Node.js `v22.16.0`, isolated project layout. The new floor test Git blob is `850b42793defc29fdabdbc2fa63c6209a4fd31b6`; the preceding exact source/test identities are recorded in the sections above. The new test exercises actual CAVE geometry, actual specimen construction, World Query and stored trilinear values.

### Consequence for Presence v1

The current adapter's `unresolved` means “the sampler did not inspect neighbouring cell derivatives”, not necessarily “the boundary has no unique normal”. The v0 motor's behaviour is still wrong: it chooses one side without checking. The adapter's behaviour is also incomplete: it rejects a normal at a genuinely smooth floor.

The next implementation candidate should add a local boundary-continuity query that examines the adjacent cells relevant to the sample:
- 2 one-sided gradients at a face;
- 4 at an edge;
- 8 at a vertex.

If they agree within a scale-aware tolerance, return a resolved normal with explicit multi-cell provenance. If they disagree, preserve the discontinuity as unresolved or expose a set/normal cone. The tolerance must be tested against scale, interpolation error, and actual CAVE surfaces. Edge/vertex cases and CSG feature ties remain untested; no production resolver has been implemented.

This does not make the gradient the character's `up`: gravity policy, contact normal, support classification and character orientation remain independent. It only makes the geometric query capable of returning a useful normal where one exists.


## 13. Normal-direction continuity is not gradient-vector continuity

The strict one-sided-gradient candidate in `tests/presence-boundary-gradient-candidate.test.js` (Git blob `d5fbdad8168987228e84540e696f4280de7f161e`) computes the exact derivative of every adjacent trilinear cell at the same boundary point. It resolves the flat CAVE floor faces/edges because the one-sided gradient vectors agree, and rejects a synthetic kink, a zero-gradient point and an incomplete domain neighbourhood. This is a useful exact-`C1`-style control, but it is too strict as a normal query on curved sampled surfaces.

A second test-only candidate was added in `tests/presence-boundary-normal-candidate.test.js` (Git blob `70ee31fd0157e42f00c92b1cc4c3c15b4ce9e24a`). It deliberately answers a narrower question: **do all incident cells provide sufficiently aligned normal directions?** It normalizes each one-sided gradient, computes a representative direction, and reports:
- maximum angular deviation from that direction;
- the one-sided gradient magnitudes and their relative spread;
- adjacent cell addresses and count;
- unresolved reasons for opposite normals, degenerate gradients, domain-edge neighbourhoods and excessive directional disagreement.

The current candidate uses a **2° maximum deviation from the representative normal**. This is an experimental query tolerance, not a universal geometric smoothness threshold or accepted gameplay parameter.

### Curved planetary shell result

The candidate was exercised on actual CAVE-001 specimen grids at five cell resolutions: 40, 48, 56, 64 and 80 cells per axis. Each resolution used three radial orientations, three phase offsets and three exact world-axis grid-plane intersections with the far side of the host sphere: **135 curved-shell boundary samples** in total. Every point was verified to lie on the analytic planet-exterior boundary; the candidate returned a normal within the 2° limit and aligned with the analytic truth gradient.

At the default 56-cell configuration, the earlier strict vector-continuity probe measured one-sided normal deviation below about 1.1° from the representative direction while raw gradient magnitude spread reached about 1.93%. Across the five tested resolutions, the raw gradient-vector spread remained greater than 1% in the coarsest cases. Thus a field can be geometrically usable for a stable contact normal while its one-sided derivative magnitudes differ. The exact numerical values for the candidate run are guarded by the test assertions (<2° and >1% magnitude spread), rather than copied as universal constants.

### Adversarial limits made explicit

The normal-only tests also establish that:
- a sharp synthetic kink with clearly divergent directions remains unresolved;
- a continuous, magnitude-only derivative jump can still return a stable normal, while its relative gradient-magnitude spread is reported separately;
- positive field rescaling by factors 1e-12, 1 and 1e12 does not change the returned normal;
- a sub-threshold kink is intentionally accepted under the 2° policy;
- opposing one-sided normals are rejected.

The sub-threshold case is important. This candidate does **not** prove differentiability or absence of a material/feature crease. It says only that the local normal directions fall within a declared angular budget. A downstream consumer must decide whether that approximation is safe for its operation, and the result must keep the tolerance and one-sided evidence visible.

### Combined focused execution receipt

The latest combined command was:

`node --test tests/planetary-presence.test.js tests/presence-v0-up-policy-negative-control.test.js tests/cave-walkable-room-presence-clearance.test.js tests/cave-walkable-room-character-capsule-domain-negative-control.test.js tests/cave-walkable-room-boundary-gradient-conservatism.test.js tests/presence-boundary-normal-candidate.test.js`

**22/22 PASS**, Node.js `v22.16.0`, zero failures, skipped or cancelled, using exact Git-blob-matched production and test files. The separate exact-gradient candidate retains its previous 20/20 receipt on blob `d5fbdad...`; it is not included in this latest 22-case command. The new normal-only test blob is `70ee31fd0157e42f00c92b1cc4c3c15b4ce9e24a`.

**Decision:** keep both candidates as research controls, not production APIs. Presence v1 must not confuse:
1. a usable contact-normal direction;
2. continuity of the gradient magnitude used by `F/|grad(F)|`;
3. actual finite-body contact/support;
4. character-up policy and gravity.

No production `src/` code changed. The 22/22 result is a focused suite only; full package gates, browser Play runtime, continuous swept collision, independent external review and Owner acceptance remain open.


## 14. Additive one-sided boundary-normal evidence API

The 2° normal-only candidate was useful for discovering resolution-dependent variation, but its binary tolerance was not a sound universal contract. It intentionally accepts sub-threshold kinks, and the host-shell edge/vertex probe showed that even a smooth sphere produces a resolution-dependent spread. The better next step was not another threshold. It was to preserve the one-sided evidence itself.

### Implemented capability

Two exact source files were added in commit `13d6d44d7ef3c967bc311bf712310490a8defada`:

- `src/core/fields/trilinearBoundaryNormalEvidence.js` — `sampleTrilinearBoundaryNormalEvidence(grid, point, options)`, blob `9abfd039f79c412b492df31900443740aec4ab14`.
- `src/core/world/createTrilinearWorldQuery.js` — adds `sampleBoundaryNormalEvidence(point, options)` to the CAVE query adapter, blob `6ba48b71d5368e06702babef951e5bc7b28972d5`.

The method is additive. Existing `samplePoint()` remains unchanged: at a cell boundary it still reports `unresolved-cell-boundary-gradient` with `gradient: null`. A caller can separately request the evidence record.

At a grid face, edge or vertex, the new function evaluates the exact derivative of every incident stored trilinear polynomial at the **same world-space point** and retains all one-sided results:
- 2 incident cells at a face;
- 4 at an edge;
- 8 at a vertex.

For each incident cell it returns the cell address, exact one-sided derivative vector, its magnitude and (when non-degenerate) its unit normal. It also reports the gradient-magnitude range and a convenient enclosing angular cap around the normalized mean axis. The cap is explicitly a **normalized-mean-axis enclosing cap, not a minimum spherical cap**.

It does not:
- decide whether the boundary is geometrically smooth;
- collapse the one-sided normals into an accepted contact normal;
- claim that the interpolated field is an exact signed-distance field;
- prove that the analytic/source surface normal lies inside the interpolant-normal cap;
- infer contact, support, character-up or gravity policy.

The returned status `available` means that the evidence was computed. It is not a verdict that the geometry is smooth or safe for every consumer. Opposed normal sets, degenerate gradients, invalid stored derivatives, outside-domain points and incomplete incident-cell neighbourhoods remain explicit statuses.

### Why the 2° threshold was retired as a global decision

The host-sphere experiment was repeated using the exact current `ScalarVertexGrid` and the stored trilinear interpolant on the far side of the host, where the CAVE subtraction is inactive. It covered five resolutions (40, 48, 56, 64, 80), three orientations, three phase offsets and three axis-pair/grid-vertex cases:
- **135 grid-edge intersections**, each with four incident derivatives;
- **2,864 grid vertices**, each with eight incident derivatives.

The measured one-sided-normal caps exceeded 2° at:
- **3/135 edges**;
- **217/2,864 vertices**.

All measured exceedances occurred at the coarsest tested resolution, N=40. At N=56 and above, none of these sampled caps exceeded 2°. This does not establish a universal convergence law, but it does show why 2° must not be used as a global smoothness predicate. The evidence API preserves the distribution instead of hiding it behind that threshold.

The cap is scoped to the normals of the sampled adjacent **trilinear interpolant cells**. It is not a minimal cap, and one independently measured analytic sphere normal lay just outside the interpolant cap (by less than 0.1° in the test matrix). The consumer must retain both the one-sided data and this limitation.

### Focused verification

Two committed tests:
- `tests/trilinear-boundary-normal-evidence.test.js`, blob `80385f6c7f0f92d7ba20039744eabe872a532c1f`;
- `tests/trilinear-world-query-boundary-evidence.test.js`, blob `6c522701c689a316d1be8a52f5a3cd8ab6795347`.

Command:

`node --test tests/trilinear-boundary-normal-evidence.test.js tests/trilinear-world-query-boundary-evidence.test.js`

**11/11 PASS**, Node.js `v22.16.0`, isolated scratch project, exact Git-blob-matched source and test files. This is not the full repository `npm test`, `npm run check` or `npm run build`.

### Decision and remaining boundary

The branch now has the missing *evidence channel*, not a completed Presence controller. The next hard review should challenge actual non-smooth CAVE locations: rounded-box feature ties, capsule passage joins, host-sphere/CAVE intersections, and any feature/CSG transition where the set of adjacent interpolant normals may not preserve the source feature's provenance.

Do not let this API make the movement decision. Contact resolution, finite-body support, character-up, gravity and braking remain separate responsibilities. No browser Play runtime, continuous swept-body test, full package gate, independent external review or Owner acceptance has been completed by this focused iteration.
