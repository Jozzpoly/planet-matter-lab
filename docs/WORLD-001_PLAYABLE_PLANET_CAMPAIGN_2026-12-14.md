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

## 2.1 Separate the topology harness from the first inhabitable place

The current R=10 CAVE-001 world is a **topology-amplifying test**, not a use-scale planet. Keep it: it makes curvature, global orientation and route-closure problems visible at manageable cost. Do not make its current ramp the only player-facing route.

The explicit `walkable-planetary-ramp-v2` profile is a useful stress fixture: it has a 4.8-radian, 65-point ascent tube of radius 1.15 wu. The current Viewer gravity-aligned Presence spawn is on the chamber floor, so this path exercises an interior-to-far-side-exterior ascent. It does not yet demonstrate the intended exterior approach → natural cave entrance → chamber → exterior return.

The closer first-place route is the existing `walkable-room-v1` bent-entry geometry. Bind it to the gravity-aligned motor after A1 is sound. Start the player outside near the actual shell crossing, approach the aperture, enter the chamber, then reverse back outside. The same source world, global coordinates and revision must remain active throughout. The long planetary ramp stays as a separate curvature/gravity stress route.

### Why simple radius scaling is not a solution

`CavePlanetSpecimen.js` uses a near-constant reference cell size of `22/56` wu and caps `cellResolution` at 80. For `walkable-room-v1` with an illustrative planet radius of 1000 wu, its own formula requests 5096 cells per axis and the 80-cell guard rejects the specimen. Forcing 80 instead yields 25.025 wu cells; a 2.3 wu passage is only 0.092 cell wide. A four-cells-across illustration would require about 3482 cells per axis, roughly 315 GiB for one dense Float64 scalar field.

This is not a reason to discard the small fixture. It means the product-scale path must not use one dense, full-domain uniform grid. Compare two bounded candidates on the same cave and boundary tests: (a) a global analytic/procedural host with local refined regions, and (b) a sparse hierarchical field. Keep the final representation undecided until one proves local detail, global continuity, finite-body query behaviour and edit locality. A local grid or mesh remains a projection/cache unless explicitly assigned authority.

The initial use-scale world must also carry a world identity/revision and a region-local operation boundary from the start. Do not build a static walk demo whose source state must be replaced before it can support excavation, custody and save/reload.

## 3. Current source reality — inspected on 2026-12-14

The following are source facts, not acceptance claims:

- The standard/default planet Viewer still uses `createPlanetaryPawn/stepPlanetaryPawn`. That legacy prototype samples `grid` directly and uses approximate `F/|∇F|` correction; it is not the finite-body planetary Play foundation.
- CAVE `walkable-room-v1` still uses the older `CaveWalkingMotor` in the Viewer. It is a useful bent-entry geometry candidate, not the current gravity-aligned motor route.
- `walkable-planetary-ramp-v2` is **already source-wired** to `GravityAlignedCapsuleMotor → GravityAlignedPawnController → GravityAlignedPawnAdapter` in an explicit experimental Presence mode. This is source integration only, not a browser run or Owner acceptance. Its spawn is on the chamber floor and its long ramp is an interior-to-exterior stress route, not the exterior-first natural-cave path.
- The ramp Presence path opts into static query depth 14 locally; the canonical static-shape default remains depth 9. The source-level A0 coordinate/range-enclosure concerns are not closed by increasing depth.
- The candidate A1 surface-bond change is still local/uncommitted. Muse reports 8/8 analytic-sphere cases and 11/11 bond tests passing, plus check/build PASS, but the full package report is 566/572 with six failures. These are Muse-reported candidate results, not independently reproduced on canonical main. The complete candidate and test file are not yet available as a commit/PR.
- Independent source review found that the posted candidate's gravity-foot projection is not the same as the existing true local capsule-normal gap, and that post-seat support is not re-probed. The Viewer still advertises bond OFF. Keep the candidate unpromoted until corrected and fully reviewable.
- The current ChatGPT environment has remote GitHub source access but no verified PML checkout/package/browser runtime. Do not claim native execution, browser Play or Owner acceptance from source inspection.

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

The gravity-aligned motor is already source-wired in the experimental planetary-ramp Viewer profile. Do not count this wiring as a completed Play feature. The remaining product work is to:

- correct and promote the motor only after true support-normal gap, post-seat support evidence and the actual-ramp tests pass;
- reuse the same gravity-aligned path for the exterior-first bent-entry cave route rather than relying on the legacy `CaveWalkingMotor`;
- preserve camera yaw/pitch separately from the physical gravity frame and verify jump, release braking, reset, exit and focus/blur key clearing;
- extend `scripts/browser-cdp-harness.mjs` into an exact-build exterior → aperture → chamber → exterior Play runner;
- assert real displacement, finite-body clearance, support, jump/landing, stable world id/revision, no runtime errors and route return; capture checkpoints and screenshots.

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

1. **Muse / A1:** publish the full candidate source and tests; replace the gravity-foot pseudo-gap with the true support-normal capsule gap, re-probe support after any seat correction, and include oblique planes, curved transitions, finite edges, rollback and real-ramp cost. Do not enlarge the gravity probe.
2. **GPT / first place:** keep the R=10 ramp as a stress fixture; prepare the exterior-first `walkable-room-v1` bent-entry route on the gravity-aligned path. The first run should enter from outside and return through the same opening on one world id/revision.
3. **Scale architecture:** build a bounded two-region/use-scale fixture and compare analytic-host-plus-local-refinement with a sparse hierarchical field. Do not scale the current dense full-domain grid or choose a universal representation from one test.
4. **A0 / integration:** audit conservative finite-body bounds on the exact route; combine the accepted query and contact candidates in one Viewer/CDP build. Do not let isolated test passes substitute for the complete route.
5. **Matter convergence:** define the region/revision/operation boundary before the first edit, then deliver one bounded spatial excavation with correct local material measure/composition and save/reload. Keep the aggregate OwnershipLedger out of production authority until its spatial and concurrency failures are repaired.
6. Request Owner observation only after the exact build passes the agent-side route and adversarial checks.

The full native package gate is also non-green in the latest reported baseline, and this ChatGPT environment currently has no PML checkout: `git clone` cannot resolve GitHub here. Remote source inspection is not native execution. Every execution claim must name its exact source/test SHA, runtime and command; do not dispatch GitHub Actions without Owner permission.

**Success is not a green test or a 64/64 route counter. Success is a body the Owner can control across a real curved planetary surface and through the same planet's interior — and a world whose matter can then be changed and remembered.**
