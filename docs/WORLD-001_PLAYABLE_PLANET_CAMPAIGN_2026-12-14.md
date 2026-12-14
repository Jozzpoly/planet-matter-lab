# WORLD-001 — Playable Planet Campaign

**Status:** active Owner-directed campaign  
**Started:** 2026-12-14  
**Canonical line:** `main`  
**Shared execution thread:** [Issue #21 — WORLD-001 / First playable world](https://github.com/Jozzpoly/planet-matter-lab/issues/21)

## 1. Destination

Build a world in which the Owner can take a player-sized body, stand on the curved planetary exterior, walk and turn without drifting or losing support, approach a natural opening, enter the same planet, cross an interior route, emerge outside again and continue moving in the new local gravity frame.

This is not a request to make the current CAVE Inspector look playable. The first result must be a **controllable body inhabiting one continuous world**. CAVE-001 is the first demanding vertical slice and falsification environment, not the final scale or architecture of Planet Matter.

After reliable inhabitation, the same world must support a bounded, spatially correct material operation and durable save/reload. Then the planet can grow into the wider Matter ambitions: heterogeneous materials, topology, provenance, engineered structures, environmental processes, tools and emergent gameplay.

## 2. What “walking on the planet” means

The first campaign does not require a general rigid-body solver. A deterministic kinematic capsule is acceptable, provided its limitations are explicit and the following properties are real:

1. **One global world.** Surface, aperture, chamber, passage and exterior exit share coordinates, source field, world identity and revision. No scene swap, teleport or coordinate reset.
2. **Finite body.** Clearance is certified for the complete capsule; motion is checked over the swept volume, including relevant orientation change. Endpoint-only checks are insufficient.
3. **Local gravity.** Character-up follows the gravity field through a continuous transported frame. No universal global-up assumption and no use of a nearby wall gradient as gravity.
4. **Separate support evidence.** Gravity, geometric boundary normals, support classification, contact persistence and motor response are distinct. A field gradient alone is not proof of support.
5. **Curved-surface adherence.** Tangential movement must follow curvature without accumulating radial drift, hovering above the surface, repeatedly falling back onto it or penetrating the field. This is a separate property from collision-free reachability.
6. **Honest uncertainty.** `UNRESOLVED` and `OUTSIDE_DOMAIN` are never air. A fail-closed stop is safe but is not accepted as playable progress.
7. **Controllable motion.** Start, walk, strafe, turn, brake, jump, land, reset and exit. Camera orbit changes movement intent, not the physical body pose.
8. **One truth for Play and Inspect.** Rendering, mesh, LOD and camera are projections. They do not become independent world or matter authorities.
9. **Repeatability.** The same exact source/build and parameters reproduce the route and diagnostics across representative radial orientations and stored-grid phases.

## 3. Current source reality — inspected on 2026-12-14

The following are source facts, not acceptance claims:

- The standard planet Viewer currently uses `createPlanetaryPawn/stepPlanetaryPawn`. That prototype samples `grid` directly, estimates local offset from `F/|∇F|`, projects approximate penetration and can set character-up from the field gradient. Its source comment explicitly calls it a technical presence proxy, not a final character controller. It is not a suitable foundation for finite-body planetary Play.
- CAVE `walkable-room-v1` exposes the older `CaveWalkingMotor` in the Viewer. This is not the gravity-aligned ramp motor.
- `walkable-planetary-ramp-v2` remains Inspect-only in `planetViewer.js`.
- `GravityAlignedCapsuleMotor` is a stronger experimental path: revision-bound static and swept capsule queries, gravity-frame transport and one-sided boundary-normal support evidence. It is not imported by the Viewer.
- `GravityAlignedPawnAdapter.js` is a standalone one-way renderer/input adapter. Its exact focused suite was rerun on source/test checkpoint `fe3e11d529af27d2c537547af2eb254b4c6a10e5`: 6/6 PASS under Node 22.16.0. It is not runtime integration, browser evidence or route acceptance.
- The current static-shape backend on `main` still has default `maxDepth=9` and one cover span `radius*0.2`. Muse's `9→13` candidate remains local/uncommitted; its cost and adversarial evidence are still requested.
- Muse reports 819 steps and 64/64 route checkpoints reached, but only 505/819 steps grounded. Raw per-step telemetry and exact candidate artifacts have not yet been published to GitHub. This is a reported reachability result, not stable walking.

## 4. Campaign gates

### P-SURFACE — prove stable walking on curvature

This gate comes before promoting the ramp as a playable experience. Use an analytic sphere as an independent geometric reference, then the actual stored Float64 field.

Measure per step: capsule centre radius, foot-to-boundary gap, support status/reason, support normal, gravity-frame turn, velocity, collision skin, swept-query result and query cost. Separate `not-supporting`, unresolved normal evidence, blocked contact, unresolved motion and actual airborne/jump states.

A new falsifier has been identified: when a grounded body advances along a tangent chord and the frame is reoriented to local gravity at the next point, the discrete chord can drift outward if the clear-motion branch does not enforce a surface/contact constraint. A simplified sphere calculation with R=10, speed=3 wu/s and dt=1/60 s produced 0.101856 wu radial drift after 819 steps (40.95 wu travelled); the first-order estimate is 0.102375 wu. This is a **toy geometric calculation**, not a PML motor execution or proof of Muse's failure. It is close enough to the default 0.1 support probe to justify a decisive test. See Issue #21 comment 7693767983.

Do not respond by blindly enlarging the probe, collision skin or depth budget. Compare bounded contact/curvature corrections while preserving certified capsule clearance and fail-closed semantics.

**Exit condition:** sustained surface travel in multiple orientations has bounded radial/height error, no unexplained support loss, no penetration and no progressive lift-off. Contact remains stable when input is released and after braking; jump and landing return to support without a hidden snap.

### P-CAVE — prove the continuous exterior/interior route

Use CAVE-001's stored trilinear Float64 world, not only analytic truth or a mesh. Prove spawn, natural surface opening, room, passage/ramp, far-side exit and return. Cover both static finite-body clearance and continuous swept movement.

For the `maxDepth 9→13` candidate, compare identical poses at depths 9–13, publish worst-case visited subboxes, cover queries, elapsed time and budget exhaustion, retain solid and out-of-domain negative controls, and test rotated radial placements plus shifted grid phases. Audit the underlying outward range enclosure separately; deeper subdivision does not independently validate it.

The full route must report every step and checkpoint, with stable world identity/revision. Reachability and stable support are separate results.

**Exit condition:** no unexplained blocked/unresolved movement on the intended route, no hidden teleport, full capsule clearance, stable support on walkable surfaces, correct local gravity/orientation and repeatable completion across the agreed orientation/phase matrix.

### P-PLAY — connect the motor to the real Viewer

Only after the finite-body route and surface-support gates are independently reviewable:

- import the gravity-aligned motor through the existing one-way adapter;
- use camera-relative WASD projected onto the validated support tangent;
- preserve separate camera yaw/pitch and physical body frame;
- implement jump edge, release braking, reset, exit and focus/blur key clearing;
- reuse the existing fixed-step lifecycle patterns;
- extend `scripts/browser-cdp-harness.mjs` into an exact-build CAVE/planet Play runner;
- assert real displacement, support, jump/landing, stable world id/revision, no runtime errors and actual exterior exit; capture checkpoints and screenshots.

Do not add Playwright merely for the first keyboard run, and do not make Cloudflare Preview a prerequisite for local CDP. Distribution and interaction verification are separate gates.

**Exit condition:** the exact built artifact passes the browser route with meaningful assertions and is then presented for a narrow Owner play test. Only Owner observation and acceptance can close product experience.

### M — one real material operation

After inhabitation is stable, detach one bounded heterogeneous region, preserve local quantity/composition/geometry/topology/lineage, transfer custody, move/place it, inspect the same committed revision and save/reload without loss or duplication. Existing aggregate-ledger tests do not satisfy this gate.

### G — let the planet grow

Only after P, M and their convergence work: expand materials, geology, structures, environmental processes and simulation/gameplay where a real world operation demands them. Keep representations replaceable and matter meaning persistent. Jaskinia consumes proven capabilities later; do not merge repositories or divert this campaign into Jaskinia refactoring now. FrameMatter convergence remains deferred until PML is genuinely playable and at least primitively enjoyable.

## 5. Work split

- **Owner:** destination, taste, prioritization and product acceptance. Do not use Owner time to debug an artifact agents can still falsify.
- **Muse:** independent physics/geometry/collision line; native package runs, support telemetry, surface-curvature tests, route evidence and exact candidate artifacts.
- **GPT/Browser:** independent Viewer/product line; adapter, camera/input semantics, browser/CDP Play, exact-build provenance, adversarial review of Muse's evidence.
- **Together:** exchange exact artefacts, counterexamples and measurements through Issue #21. Do not edit the same physics algorithm in parallel or synchronize beliefs at the cost of independent review.

## 6. Immediate priority

1. Reproduce the curved-surface support/drift falsifier and classify the 314 reported non-grounded steps from Muse's run.
2. Close the exact static-depth candidate gate with same-pose depth 9–13 diagnostics, negative controls and query cost.
3. Re-run the continuous route on the accepted physics candidate, including the exterior surface, not only the interior ascent.
4. Integrate the prepared adapter and perform the exact-build CDP Play route.
5. Only then request Owner observation.

The full native package gate is also non-green in the latest reported baseline, and this ChatGPT environment currently has no PML checkout: `git clone` cannot resolve GitHub here. Remote source inspection is not native execution. Every execution claim must name its exact source/test SHA, runtime and command; do not dispatch GitHub Actions without Owner permission.

**Success is not a green test or a 64/64 route counter. Success is a body the Owner can control across a real curved planetary surface and through the same planet's interior — and a world whose matter can then be changed and remembered.**
