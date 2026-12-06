# Planet Matter Lab — Owner review after Planetary Presence v0

**Date:** 2026-12-06 (Europe/Warsaw)  
**Reviewed branch:** `revival/boot-to-planet-v0`  
**Reviewed HEAD:** `9cae85b7c64186eb93c243c966eef58d678d9099`  
**Status:** architectural review and proposed sequence; not a final engine or storage selection  
**Authority:** the Vision Contract, current Owner observations, exact source and bounded evidence. This note does not promote source-level claims to product acceptance.

## 1. Owner observation and current delivery state

The Owner downloaded the current branch, started the local server and ran the repository checks on Windows.

Owner report:
- Planetary Presence mode works as a first minimal step.
- Its movement, physics, gravity and overall behavior are currently poor, rough and faulty.
- This is accepted as an experimental first step, not accepted as a good controller or a playable game.

Owner-provided command output:
- `npm test`: 352 tests, 349 pass, 3 fail.
- `npm run check`: syntax checked 218 JavaScript modules.
- `npm run build`: research laboratory, instruments and Planet Specimen 001 built successfully.

The three failures are not three equivalent defects:

1. `tests/agent-capabilities.test.js` expects the build ID declared in `agent-capabilities.json` to occur in the viewer HTML. The capability map still declares `PML-PLANET-001-LINK-CONTROL-V1`, while the active viewer is `PML-PLANET-001-PRESENCE-V0`.
2. `tests/planet-viewer-build-contract.test.js` still hardcodes `PML-PLANET-001-LINK-CONTROL-V1`. Its expectation predates Presence.
3. `tests/workbench-link-state.test.js` labels a valid versioned URL as invalid: `?pmlw=1&experiment=TEST-001%401&layers=truth&section=0`. The parser's contract requires `pmlw=1` for these state parameters, and this example supplies it. The test should use a genuinely versionless layers/section URL. The parser result `applied` is correct for the current contract.

These are source-inspected diagnoses, not a fresh rerun of the suite. No code or test files were changed as part of this review.

Browser observations:
- Chrome's current localhost page exposes build `PML-PLANET-001-PRESENCE-V0`, reports `WEBGL2 READY`, and exposes the Presence controls and specimen measurements.
- Opera was also used to inspect the local lab and current Presence page. Its current accessibility tree exposes the controls; the screenshot successfully captured from a separate older tab was the stale `LINK-CONTROL-V1` page and must not be used as evidence for the current build.
- The Owner's direct use is the evidence that the new mode actually responds. This review did not independently exercise WASD in the browser.

The current result is therefore: first Owner-observed movement integration, rough and not product-accepted; native test suite partly passes; syntax check and build pass according to Owner output.

## 2. Strategic conclusion

Planetary Presence v0 should remain in the repository as a useful integration experiment and baseline. It should not be polished incrementally into the final physics architecture.

The right next step is a deliberately bounded **Planet World Kernel + Presence v1**: a small set of explicit world-query, gravity, collision and character-motion contracts. Rewrite the weak movement core behind those contracts, while retaining the current viewer as the laboratory front end.

Do not attempt to rebuild all planetary physics, all rigid-body simulation, terrain editing, fluids, fracture and game content in one pass. Equally, do not spend another campaign producing topology diagnostics that do not alter the next world capability.

The intended product remains much larger than the current specimen: one continuous globally curved 3D world containing real volume, caves, tunnels, overhangs, smooth terrain, thin and sharp features, exact structures, persistent local edits and multiple matter states. The world must not become a heightmap wrapped around a sphere, a collection of tangent-plane worlds or a permanent visible voxel lattice.

## 3. What the current Presence code actually establishes

Relevant source:
- `src/core/geometry/planetaryPresence.js`
- `src/planetViewer.js`
- `src/render/PlanetVolumeViewport.js`
- `src/core/planetSpecimen.js`
- `tests/planetary-presence.test.js`

Current Presence v0 provides:
- trilinear sampling of the stored Float64 field and a cell-local analytic gradient;
- a uniform-sphere reference gravity query;
- a spherical marker/pawn state;
- tangent-heading transport;
- deterministic fixed-step movement when the same step inputs are supplied;
- approximate field contact correction;
- a WebGL2 world-space marker and gravity-relative follow-camera integration.

It is not a production player controller or a general physics system.

### Known architectural limitations visible in source

- **Body model:** the player is a small sphere proxy, not a capsule or a character with meaningful orientation, stance and support geometry.
- **Collision:** the controller estimates distance as `F / |grad(F)|`. This is a local first-order approximation, not an exact distance to the trilinear zero surface or an exact shape sweep. Contact correction is capped at four iterations.
- **Gradient continuity:** the trilinear field is continuous across cell faces, but its cell-local gradient can jump there. A contact solver must not assume a globally smooth normal field.
- **Support versus orientation:** the current controller can use a field contact normal as the pawn's `up`. Contact normal and gravity-relative up are different concepts. The distinction matters in tunnels, on steep walls and under overhangs.
- **Gravity:** the reference field models a uniform sphere. It is finite at the centre and continuous at the surface, but it does not account for the missing mass of the through-tunnel, heterogeneous density or other bodies.
- **Motion model:** the current step is a small custom acceleration integration with a speed cap. It does not yet provide a complete grounded motor, friction, slope policy, step handling, jump, swept-volume collision or dynamic-body response.
- **Real-time scheduling:** the browser loop uses a 120 Hz accumulator but caps catch-up at six steps and limits elapsed time. Under a long frame stall, simulated time can be dropped. Deterministic fixed-step replay is not the same as deterministic real-time behavior under arbitrary render stalls.

These limitations explain why a minimal working mode can still feel badly wrong. They are source-level risks; they do not assert that every listed symptom was observed by the Owner.

## 4. Proposed responsibility boundaries

The next kernel should keep these responsibilities separate and connect them through small, inspectable contracts.

### A. Global world identity and geometry

One world exists in global 3D coordinates. Local frames, camera frames, sectors and chunks are computational tools only. Sphere remains the G0 analytic control; the geometry path must later survive an ellipsoid and a perturbed implicit body.

### B. Matter authority

The source of truth describes what matter exists, its material composition and state, its ownership, relevant topology/features, and persistent authored changes. Render and collision meshes are derived projections.

A promising direction remains a procedural base plus bounded persistent local operations and locally resolved material data. This is a hypothesis to test, not a final storage decision.

### C. World query

Define one explicit query over the authoritative world state. A query should be able to report, at minimum:
- material/air classification;
- the sampled implicit or occupancy value and its declared meaning;
- gradient or surface normal when supported;
- material identity/composition when available;
- persistent feature references when relevant;
- region and semantic revision;
- whether the result is exact, approximate or unresolved, with a bounded error/validity statement where possible.

Do not label every scalar value a signed distance. A general implicit field, an exact SDF and a locally approximated distance are different information contracts.

### D. Gravity field

Keep gravity as an independent world query. The same field must eventually be used by characters, loose bodies, vehicles and other physical systems. Keep three vectors distinct:
- gravity direction;
- character/world up (normally opposite gravity when gravity is nonzero);
- collision support normal.

A support normal determines contact response and slope policy. It must not silently redefine the character's global orientation.

### E. Collision and physical movement

Separate the player motor from general rigid-body simulation.

For Presence v1, build a robust controlled character motor around a capsule or another explicitly chosen body shape. It needs a declared collision query against the same authoritative matter that drives rendering, not against an independently authoritative display mesh. The motor should support grounded motion, sliding, bounded step handling, steep-slope behavior, falling and traversal through a tunnel.

Dynamic rigid bodies, vehicles, breakable structures, granular matter and fluids are later responsibilities. They should consume the same world contracts but need not share one solver.

### F. Projections

The current analytic view, sampled field, Marching Tetrahedra mesh, GPU texture, render geometry, collision proxy and debug overlays are projections or test controls. They must be rebuildable and must not silently become matter authority.

## 5. Immediate implementation sequence

### Gate 0 — Repair the current evidence snapshot

A small housekeeping change should:
- update the two stale build-ID contracts to `PML-PLANET-001-PRESENCE-V0`;
- change the third Workbench negative test into a genuinely versionless URL;
- update `agent-capabilities.json` and the handoff so current source identity and Owner observation agree;
- rerun the full native suite, check and build on the exact new commit.

Do not use the test repair to claim the controller is good. This gate only makes the repository's evidence honest again.

### Gate 1 — Planet World Query v1

Before tuning movement values, establish a small query contract that can be used by both the controller and the viewer. Test it against:
- analytic sphere and through-tunnel truth;
- stored trilinear field;
- cell boundaries and low-gradient/degenerate cases;
- translated world centres and rotated tunnel axes;
- later, an ellipsoid control.

Keep analytic truth, stored field and display mesh separate. Record which query supplied every collision/contact result.

### Gate 2 — Presence v1

Replace the spherical proxy with a capsule-like body and a deliberate character motor. The controller must keep gravity-up separate from contact normal, use bounded shape/contact queries, and report unsupported contacts instead of silently inventing a normal.

Measure:
- maximum penetration and minimum clearance;
- stable grounded gap and contact jitter;
- motion speed and slope response;
- heading/orientation discontinuity;
- deterministic replay from tick-stamped input;
- behavior while crossing cell and future region boundaries;
- tunnel traversal and both surface and interior behavior.

Test both a topology-amplifying small planet and a local-use scale. Passing only the current radius-10 specimen is not evidence that the controller generalizes.

Do not require final animation or character art for this gate. A well-instrumented capsule proxy is enough.

### Gate 3 — One persistent matter operation

Once the query and movement contracts are coherent, perform one bounded, visible edit and make it survive save/load.

The semantics must be declared before geometry changes. A Boolean cut could mean a generated void, destructive removal, displacement or excavation. These are not interchangeable. The recommended first real edit is a small excavation that transfers the removed material into one explicit batch, preserving material composition and provenance.

The operation, affected region revision, feature identity, material transfer, before/after state and durable journal must be causally linked. After save/load, rendering and collision must query the same new state. Unaffected neighboring regions must remain unchanged.

### Gate 4 — Spatial organization and refinement

Only after a single edit works end-to-end should the project promote chunk/region storage, local refinement, asynchronous publication and LOD into the live world path.

Existing donors are useful:
- `IndependentScalarChunk`: integer global lattice addressing and shared boundary samples;
- revision-aware publication coordinators: dependency closure, stale-revision rejection and consistent shared faces;
- finite transition cells: one bounded 2:1 interface family.

They are not yet a full sparse adaptive planetary authority, an atomic multi-region matter transaction or a complete LOD solution. In particular, the prior transition work did not preserve all sharp-feature geometry in its stress tests.

### Gate 5 — Persistent features and exact structures

Retain the distinction between:
- feature identity/certificate;
- emitted geometric projection;
- material ownership.

The plane/crease certificate work and the experimental sphere-cylinder certificate are valuable donors. The latter is specifically a sphere plus a central coaxial cylindrical bore; it is not a universal curved-host feature system. Exact structures must eventually have their own geometric/physical representation and a meaningful support, embedment, undercutting and load-transfer interface with terrain.

### Gate 6 — Dynamic matter and game world

Only after static editing and ownership are real should the world expand into fragments, fracture, granular matter, fluids, settling and exact engineered objects. The ontology's M0–M7 states and explicit transition operations remain the long-term vocabulary.

## 6. Existing research assets: correct reuse boundaries

| Asset | Reuse | Not yet proven |
|---|---|---|
| Global geometry and local frames | World coordinates, tangent frames and transport reference | Whole-game planetary physics and precision at very large scales |
| ScalarVertexGrid and specimen | Controlled stored-field query baseline | Persistent writable matter storage or sparse planetary scale |
| Marching Tetrahedra and WebGL viewer | Rebuildable surface/display controls | Authoritative world geometry |
| Chunk addressing and publication | Local consistency, revisions and stale-work rejection | Complete adaptive storage, persistent world transaction and all-or-nothing multi-region edit |
| Feature certificates/projections | Stable authored plane/crease identities and bounded exact projection | General feature lifecycle, ownership of removed matter, universal curved-host handling |
| OwnershipLedger | Batch ownership and transfer/recovery semantics | Spatially bound density/volume, local field edit and durable application save |
| C0-S / topology work | Reference fixtures when a specific cell/topology failure blocks a feature | A reason to continue broad diagnostics without a world capability at stake |

The core missing composition is still: **spatially located matter authority + persistent local operations + region revisions + material ownership + derived projections + save/load recovery**.

## 7. Technology research — do not choose a stack prematurely

- OpenVDB is a useful architectural reference for sparse volumetric storage. Its documentation separates a spatial tree, an index-to-world transform and a grid with metadata; it also uses tile/background values to represent large uniform areas compactly. This is a useful design pattern to study, not a decision to embed the C++ library in the browser project. See https://www.openvdb.org/documentation/doxygen/overview.html
- Rapier's JavaScript character controller demonstrates a shape-based move-and-slide controller with obstacle queries and configurable collision handling. Its documented controller does not perform rotational movement, so it is not a turnkey gravity-oriented planetary character solution. It may still be evaluated later for dynamic rigid bodies or as a bounded collision-control comparison. See https://rapier.rs/docs/user_guides/javascript/character_controller/
- WebGPU provides first-class compute as well as rendering, but MDN currently marks the API as limited availability and requiring a secure context in supporting browsers. Keep the existing WebGL2 path as the portable baseline and evaluate WebGPU as an optional acceleration path, not as a prerequisite for world semantics. See https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API

No physics engine, sparse-volume data structure, rendering API or cell family is selected by this review.

## 8. Wider project ecosystem

Planet Matter Lab should remain an independently testable world/matter foundation. Its eventual value can extend beyond one standalone prototype: a world substrate with durable editing and physical behavior could later serve authored worlds and living simulations.

Keep the boundaries clean:
- Jaskinia/Medium can expose the lab, evidence, agent collaboration and project memory; it should not become part of the matter engine.
- World-building/game projects such as Coopege/Feniks can later consume a stable world kernel; they should not dictate its unproven storage model now.
- ReflexBrain-like autonomous behavior and active matter can become later consumers of the physical world, not a reason to mix agents, matter authority and game simulation into one subsystem prematurely.

The common layer is interoperability through explicit contracts and durable artifacts, not repository fusion.

## 9. Decisions proposed by this review

1. Preserve Presence v0 as a successful first integration step but explicitly experimental and replaceable.
2. Prioritize a small Planet World Query + Presence v1 before persistent editing; do not make current movement the base for every later system.
3. Bring the first persistent excavation soon after Presence v1 is stable enough to test the same world query end-to-end.
4. Reuse chunk, publication, feature and ownership work only within its demonstrated scope.
5. Suspend broad C0-S/topology expansion unless a concrete world-query, movement or edit failure requires it.
6. Keep the WebGL2 viewer as the visible laboratory; do not block progress on final renderer, art or engine selection.
7. Keep Planet Matter Lab decoupled from Jaskinia, ReflexBrain and game-world consumers while making its evidence and interfaces portable.

**Next concrete work unit:** Gate 0 repository evidence repair, followed by a minimal Planet World Query v1 contract and a rewritten Presence motor. No further Owner test request should be made until a new exact commit has passed its full local check/build and is ready for a focused product observation.


## 10. Gate 0 — evidence repair prepared (2026-12-06)

The Owner's supplied PowerShell output has now been inspected directly. It confirms 352 tests, 349 passing, 3 failing; the check script passed 218 JavaScript modules and the build completed.

The three failures are exactly:
1. `tests/agent-capabilities.test.js`: the capability map advertises LINK-CONTROL-V1 while `planet-viewer.html` contains PRESENCE-V0;
2. `tests/planet-viewer-build-contract.test.js`: its expected build ID is still LINK-CONTROL-V1;
3. `tests/workbench-link-state.test.js`: a supposed versionless negative URL actually includes `pmlw=1`, so the parser correctly accepts it.

The Gate 0 patch updates the capability map and two build-ID contracts, changes the negative fixture to omit `pmlw=1`, and adds a positive assertion that the correctly versioned URL is accepted. The Owner-provided 349/352 result remains the evidence for the pre-patch checkout; no fresh native run on the corrected commit is claimed here.

The current Chrome tab exposes PRESENCE-V0 and reports WEBGL2 READY; the current Opera accessibility tree exposes the same build and Presence controls. The browser connector did not execute the Presence input matrix. The Owner's direct use is the evidence that the mode responds, while its quality is explicitly not accepted.

The strategic rule is now explicit: prototypes can be replaced; their evidence and the long-horizon requirements cannot be lost. The Vision Contract, Ontology and Geometry Model continue to hold the full destination. Near-term code must remain small enough to test and discard without locking the project into a pawn, gravity, collision, field or storage choice.

**After this patch:** rerun the complete native test suite, check and build on the exact branch ZIP. Then create the neutral World Query adapter and Presence v1; persistent excavation follows once those read/query contracts are usable. The old Presence v0 remains a comparison baseline, not a production dependency.


## 11. Tunnel traversal versus grounded tunnel movement

The current `pawn can travel through the analytic tunnel` regression must be interpreted narrowly. The analytic specimen uses `max(|p|-R, r_bore-sqrt(y²+z²))`. On the bore boundary, the active bore term has gradient directed toward the tunnel axis. The current uniform-sphere gravity points toward the planet centre and does not subtract the bore's missing mass. Near the central bore, these directions do not establish a supporting floor contact under the current controller's own `dot(gravity, contactNormal) < 0` grounded test; at the exact centre the uniform-sphere field is zero.

Therefore this regression proves that the spherical proxy can traverse the empty bore with the measured clearance under the test's simplified field. It does **not** prove that a character can walk on the bore wall, that gravity inside a carved planet is physically correct, or that tunnel support behaves correctly. The actual gravity field of a body with a large void requires the mass distribution to be accounted for. A gameplay gravity or adhesion rule is also possible, but it must be an explicit world/game policy rather than an accidental consequence of the contact normal.

This interpretation is included as a hard evidence boundary in [World Kernel requirements and query contracts v0](WORLD_KERNEL_REQUIREMENTS_AND_QUERY_CONTRACTS_V0.md).


## 12. Additional Presence v0 source findings

A closer reading of `stepPlanetaryPawn` and the browser frame loop reveals further reasons why the prototype feels unfinished:

- **No explicit braking/friction model:** input contributes acceleration, but the controller has no general tangential drag, grounded friction or stop-speed policy. Releasing WASD therefore does not define a deliberate stop behavior; existing tangential velocity remains.
- **No swept body query:** collision samples the pawn centre at the next fixed-step position and applies a local scalar correction. It does not compute time of impact for a swept capsule or sphere volume. A sufficiently thin feature or a large enough step can be crossed without a contact sample.
- **The body radius is an offset estimate:** the `radius` is compared with `F/|grad(F)|`; the actual spherical volume is not swept against the field. This can be useful for the bounded specimen but is not a robust general contact solver.
- **No declared support policy:** the controller has a boolean `grounded`, but no explicit distinction among walkable floor, steep surface, ceiling, adhesive wall, magnetic support or free-flight states.
- **Frame-time loss is deliberate but not accounted as simulation time:** `presenceTick` clamps elapsed wall time to 50 ms and processes at most six 120 Hz steps. After a longer stall, the unprocessed elapsed time is discarded. This is acceptable as a small interactive preview only if the behavior is visible; it is not a complete deterministic simulation clock.

These are not a demand to implement every feature before proceeding. They help isolate the next work: replace the motor's assumptions, not merely tune its acceleration or speed cap. Presence v1 should define friction/braking, shape sweep, grounded/support state and time-step policy as separate, testable choices.
