# Planet Matter Lab — First Playable World Slice

**Date:** 2026-12-06 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Status:** GPT-6 working direction after Owner clarification; product hypothesis, not a locked game design or final architecture.

## 1. Product direction

Planet Matter Lab must grow toward a real game world, not toward an ever-larger collection of research instruments. The user should normally enter a place, inhabit it, move through it and change it. Research remains essential, but every active research unit must unlock or protect an observable world capability.

The main experience and developer inspection are two views of **the same world state**:
- **Play:** ordinary movement, exploration, interaction and world feedback. No cell grids, topology metrics or internal revision panels in the player's way.
- **Inspect:** deliberate access to world queries, field semantics, gravity, contacts, regions, revisions, projections and evidence.

These are not separate worlds, separate saves or competing authorities. The same point, matter and operation must mean the same thing in both views.

## 2. First deliverable: one coherent place

Do not start by promising a whole game loop with inventory, crafting, vehicles, residents or a complete material catalogue. First make one small place that feels like part of a continuous planet.

Proposed first scene: **CAVE-001**, a natural, off-centre cave system in the crust, connected to the exterior by a traversable entrance. It is intentionally not the existing centre-crossing PLANET-001 bore.

CAVE-001 should be chosen to pressure exactly the capabilities that the existing bore cannot test:
- an exterior surface with real planetary curvature;
- a chamber and entrance passage away from the planet centre;
- an interior floor on which the character can actually stand and move;
- a continuous route from exterior into the cave and back out;
- non-axis-aligned/rotated variants so the result is not tied to one convenient global axis.

The first scene may use an analytic implicit composition as its truth source and a sampled field as a projection/reference backend. That is a replaceable scene fixture, not a decision that analytic CSG or a uniform grid owns the final planet.

### Gravity must be declared honestly

The existing `sampleUniformSphereGravity` is a reference field for a uniform sphere. It ignores removed mass and must not silently become the physically correct gravity of a carved planet. For CAVE-001, either quantify the error of using that reference in the small cave region or use a mass-distribution-derived reference for comparison. An authored/gameplay gravity policy is allowed only when it is explicit and identified as a game rule rather than presented as Newtonian truth.

At the cave floor, the motor must establish support from the relation between gravity and the contact surface. It must not infer character up from a noisy field gradient or from whichever contact happened last.

## 3. Play acceptance path

The first useful Play milestone should let the Owner:

1. enter the world at a known exterior location;
2. orient and move without fighting the camera or input focus;
3. walk, release input, stop, turn and resume with intentional acceleration/braking;
4. cross stored-field cell boundaries without visible or physical jumps;
5. find and traverse the natural cave entrance;
6. stand, turn and move on its floor under the declared support/gravity policy;
7. return to the exterior without a seam, teleport or change of world identity;
8. switch to Inspect, examine the same location and return to Play without changing world state.

The body representation, camera style and movement parameters remain replaceable. A human-scale capsule is a strong starting candidate for a game controller, but is not yet a final physics-engine or character-system decision.

## 4. Minimum World Query: consumer-first, not a universal kernel

Do not implement every requirement in `WORLD_KERNEL_REQUIREMENTS_AND_QUERY_CONTRACTS_V0.md` as a large API. Introduce only the queries required by CAVE-001, Play and Inspect.

Initial query responsibilities:

- **Sample implicit field:** position → inside/air/boundary/unknown, scalar value, declared value semantics and sign convention, derivative availability/continuity, domain status and world/region revision.
- **Sample gravity:** position → acceleration, source/model identity, fidelity/quality and whether its direction is usable. Gravity remains independent from the surface gradient and contact normal.
- **Query character movement/contact:** body shape and intended displacement → resolved contact/support or explicit unresolved/outside-domain. Start with the smallest bounded query needed by the first character; do not advertise exact capsule sweeps if the backend only does point samples and projection.

The current PLANET-001 field is a signed implicit value whose zero set is meaningful; `F / |grad(F)|` is only a local first-order distance estimate. Do not label it an exact signed distance. The trilinear gradient is cell-local and may jump at cell boundaries. Missing material/composition, feature identity or spatial ownership must be reported as unavailable, not invented.

Each query result needs enough provenance to prevent mixing different worlds or stale projections: world identity/revision, backend identity/version, field contract and region revision where available. Keep result qualities explicit: exact, bounded, approximate, unresolved or outside-domain.

## 5. Presence v0 is evidence, not the base

Keep `src/core/geometry/planetaryPresence.js` and the existing viewer integration as a historical comparator. The Owner observed that it responds, but judged its movement, gravity and physics rough and faulty. Its current spherical proxy, centre-radial reference gravity, `F / |grad(F)|` collision estimate, contact-derived up, lack of friction/braking and lack of swept-volume query must not be polished into permanent architecture.

Presence v1 should be a new implementation behind the smallest CAVE-001-tested contracts. Required separation:
- gravity direction / character orientation policy;
- contact normal / support classification;
- locomotion intent / braking and friction;
- body geometry / collision query;
- fixed simulation time / render-frame scheduling.

Use explicit unresolved states where the current world representation cannot answer safely. Keep deterministic tick-based replay, but do not mistake replay determinism for robust real-time behavior during frame stalls.

## 6. Next material interaction — only after the place works

After the Owner can traverse and inhabit CAVE-001, make one bounded excavation. It must:
- modify authoritative world state, not just the mesh or collision projection;
- declare whether it is excavation/recovery rather than a destructive void;
- preserve the removed material as an owned batch with quantity, composition and provenance;
- connect operation identity, affected region revision, ownership journal and projection invalidation;
- survive save/load and idempotent crash recovery;
- leave untouched regions unchanged and avoid duplicated/lost material.

Then use some of that recovered matter in one simple physical construction. Do not implement a general inventory/crafting economy before this single transfer/use cycle proves itself.

## 7. Research priorities and stop rules

Prioritize work in this order:

1. Build the CAVE-001 world fixture and test its implicit sign, topology, opening, floor and gravity reference limits.
2. Add the minimum world-query adapter consumed by that scene, Play and Inspect.
3. Replace Presence v0 with a bounded Presence v1 that passes the exterior → cave → exterior path.
4. Deliver one Owner-facing versioned build and request a narrow product observation.
5. Add persistent excavation, material recovery and save/load.
6. Add one construction using recovered material.
7. Promote adaptive publication, sparse planetary storage, exact structures and dynamic matter only when the running world exposes the need.

Do not broaden C0-S or any topology campaign unless a specific query, contact, cave or edit failure depends on that information. The existing centre bore remains a geometry/traversal benchmark; it is not the first grounded cave.

## 8. Owner evidence and delivery

Test PASS, source inspection and rendered browser state are distinct from Owner experience. The Owner's observed product behavior is authoritative for product acceptance. Do not ask the Owner to run a server until an exact branch/commit ZIP, launch command and narrow observation request are prepared.

Gate 0 for source snapshot `84a7f023ab752701f0177c81c77bd92fd59a718f` is now complete from the Owner-provided Windows PowerShell transcript: Node v24.16.0; `npm test` 352/352 pass, zero failures, zero skipped; `npm run check` syntax-checked 218 modules; `npm run build` completed and reported that the research laboratory, existing instruments and standalone Planet Specimen 001 were built. This validates the delivered source snapshot's tests/check/build, not game quality or browser/Owner acceptance of a new slice.

## 9. Long-horizon constraints remain

One continuous globally curved 3D planet; genuine volumetric matter; no semantic seams; smooth and sharp/thin features; exact engineered structures independent from terrain discretization; sparse planetary-scale operation; local edits; persistent quantity/composition/ownership/provenance; topology and feature continuity across representation changes; explicit transitions among dormant, resolved, stressed, fragment, granular, fluid, settled and engineered matter. This first slice may implement very little of that list, but must not contradict it or falsely claim it is solved.

## 10. CAVE-001 truth fixture — first implementation checkpoint

**Implemented on this branch:**
- `src/core/geometry/caveWorldTruth.js` — source blob `3226a807523ba25efd9a6b973d79ed0861b71515`.
- `tests/cave-world-truth.test.js` — test blob `c00d7741077c9665acc9bfc3aae04af45b8b7df8`.

The current fixture composes a spherical host, one off-centre spherical chamber and a finite capsule-shaped entrance shaft. It declares positive air / negative solid and explicitly labels the output `signed-implicit-not-distance`. The source also declares that it does not define a gravity field.

**Focused local verification of these exact source/test blobs:** `node --test tests/cave-world-truth.test.js` — 5/5 PASS; `node --check` passes for both module and test. `sampleDetailed()` exposes an analytic gradient on a smooth active primitive and returns `unresolved-csg-tie` where the chamber and passage union is non-differentiable. The tests cover chamber/shaft air, surrounding solid, surface exit, floor normal versus a radial reference vector, rigid-rotation invariance, explicit unresolved seam behavior and invalid/disconnected inputs.

### Scope limit — not yet a playable cave

This is a geometry truth fixture, not a fully built CAVE-001 level. The first passage is a straight radial capsule/shaft; it does not yet prove that a player can walk through a natural sloped corridor, climb back out, or stand in a rendered scene. The floor test compares its normal against a declared radial reference vector; it does not solve the gravity field of the planet after excavation. The passage/chamber mass deficit is not yet represented by a physical density solver.

Do not call this playable or Owner-accepted. The next integration should put this truth source behind the minimum sampled-field/World Query contract, add the declared gravity reference and its approximation limits, and test a character body in the same scene. Geometry and gravity must remain independently replaceable.

## 11. Minimum Planet World Query — CAVE-001 reference adapter

**Implemented on this branch:**
- `src/core/world/PlanetWorldQuery.js` — source blob `06090ae13bb3466974ecad1165bae71442de46a4`.
- `tests/planet-world-query.test.js` — test blob `a3b836fdf3126ee40590c215a3e6dcc482023dbb`.

This adapter is intentionally small and consumer-driven. It captures the current world identity/revision, a declared field contract, one point-field sampler and an independent optional gravity sampler. It returns air/solid/boundary classification, preserves gradient status (including unresolved CSG seams), distinguishes outside-domain/unresolved, explicitly marks material and feature identity unavailable, and carries gravity source/quality/limitations separately. It rejects a field that does not declare its sign, value semantics and specimen-reference status.

**Focused local verification against the exact GitHub blob contents:** the combined CAVE truth and World Query suites pass **11/11**; `node --check` passes for the World Query source and test. Coverage includes sign classification, unavailable material/feature data, unresolved gradient propagation, outside-domain, independent approximate gravity with an explicit caveat, missing gravity provider and contract/input validation.

### Scope limit

This is an analytic specimen/reference query backend. It does not yet query a sampled/trilinear field, persistent world matter, spatial region revisions, material composition, feature ownership, shape sweeps or edited-world state. The gravity test uses the explicitly approximate uniform-sphere reference and does not claim that the cave's removed mass is modelled. The adapter is not yet wired into the visible viewer or a character motor.

### Immediate next integration

Create one data-backed CAVE-001 world fixture from the same analytic truth, derive a stored field and disposable mesh projection, then add a second World Query backend for the stored trilinear interpolant. Both backends must retain their distinct value semantics and revision/quality claims. Only after that should the Presence v1 motor consume the shared query contract. Do not silently substitute the mesh for matter authority.

## 12. Data-backed CAVE-001 specimen and surface projection

**Implemented on this branch:**
- `src/core/fields/trilinearScalarSampler.js` — blob `0eb2682d4b5ff89389e2ce362c213a08843bdf18`.
- `src/core/world/CavePlanetSpecimen.js` — blob `afd744eb43e7cc950281ab5c84274d5979bf897b`.
- `src/core/world/createTrilinearWorldQuery.js` — blob `26845129f110322ce8a09c3a76171d998c6d8288`.
- `src/core/world/CavePlanetProjection.js` — blob `b9a93c7c3dc4da8e39464fe4e481e0f8dbcf5e55`.
- `src/core/surface/marchingTetrahedra.js` — blob `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`.
- `src/core/surface/meshTopology.js` — blob `014b2534ba087f5fc5f38627747606b69bf4113b`.
- `src/core/reports/stableHash.js` — blob `598285e1df6cdaddeedf02b8d1e8ebb344f4fe0e`.
- `tests/cave-planet-specimen.test.js` — blob `4348842c3a1095cfc1d76e3e54c33bcdcb4d72b7`.
- `tests/cave-planet-projection.test.js` — blob `65fc3cd2abd2dc190f39ef6f8190f7fe4c46732f`.

### Specimen configuration under test

- Planet radius: 10 world units.
- Off-centre chamber: radius 1.4, centre at 7.8 units along the chosen radial direction.
- Entrance: finite capsule passage, radius 0.5, ending beyond the exterior at radius 10.7.
- Stored field: uniform Cartesian Float64 vertex grid, 56 cells per axis, half-extent 11, cell size approximately 0.392857 world units.
- Three radial orientations × three grid phases were checked. The passage remains air with a positive implicit-value margin; adjacent crust remains solid; chamber and floor-side material signs remain correct.
- A 40-cell / 0.34-radius aligned rotated control reproduces a lost-opening failure. Therefore 40 is not accepted for this narrow fixture; 56 is only a bounded working choice, not a global resolution/LOD policy.

The trilinear sampler has been extracted from Presence v0 into a shared field module. Presence v0 imports the shared sampler and validator through the old public module path. Its existing tests were rerun with the new CAVE suites to catch extraction regressions.

### Surface projection evidence

`CavePlanetProjection` derives a disposable mesh from the stored sample grid using the existing six-tetrahedron piecewise-linear extractor. This is intentionally a different interpolant from the trilinear World Query and is labelled accordingly. The analytic function is used only for a sampled vertex-residual diagnostic.

Observed on the default CAVE-001 fixture:
- 74,168 triangles; approximately 2.67 MB of Float32 positions.
- Topology diagnostic: one connected component, Euler characteristic 2, genus 0, zero boundary edges, zero non-manifold edges and zero degenerate faces.
- Maximum sampled analytic implicit residual at mesh vertices: approximately 0.17055; RMS approximately 0.00314, in the analytic implicit function's declared world-unit value scale.

These figures are bounded diagnostics for this one specimen and this topology quantization tolerance. Vertex residual is not a continuous Hausdorff bound, does not establish collision accuracy, and does not make the mesh authoritative. A closed mesh is not by itself proof that the cave is playable.

### Focused verification

Using the exact GitHub source/test blob contents in a local Node project-layout fixture:
- CAVE analytic truth: 5 tests.
- Analytic World Query: 6 tests.
- Data-backed specimen and trilinear World Query: 5 tests.
- Surface projection and topology: 3 tests.
- Existing Presence v0 regression suite: 11 tests.
- **Combined result: 32/32 PASS**, zero failures, zero skipped/cancelled. The two added viewer-adapter tests are included; the later browser-route source-contract test is a separate committed test and has not yet been executed.
- `node --check` passes for the new field sampler, specimen, query backend, projection, mesher, topology analyser, Presence v0 and the new specimen/projection tests.

This is a focused exact-source local suite, not a full repository `npm test`/`npm run check`/`npm run build` on the current branch HEAD. Gate 0 remains Owner-confirmed only on the earlier delivered source snapshot `84a7f023...`; the new CAVE commits need a fresh full-package gate before a new downloadable build.

### Scope limit and next move

CAVE-001 is still not wired into the visible application. There is no rendered in-game scene, no integrated Play/Inspect UI, no player motor v1, no physical gravity solution for the removed cave mass, no excavation, no material ownership tied to spatial matter and no edited-world save/load.

The next delivery should be **one CAVE-001 world view in the existing application**, not another separate research page. It must use this exact specimen/query/projection lineage. Inspect should reveal analytic truth, stored trilinear field and disposable mesh as distinct representations of one world. Play should eventually consume the same specimen and query state. Before a character motor is connected, verify that the displayed mesh, stored field and analytic cave agree on the entrance and floor within the declared bounded error. Do not polish Presence v0 or treat this specimen's resolution as a universal scale choice.

## 13. CAVE-001 Inspect integrated into the existing Planet Viewer

**Route:** `planet-viewer.html?world=CAVE-001`  
**Runtime build ID:** `PML-CAVE-001-INSPECT-V0`  
**Existing PLANET-001 build ID:** `PML-PLANET-001-PRESENCE-V0` remains the stable default/static contract.

CAVE-001 now opens as an Inspect profile inside the existing Planet Viewer. It does not add another lab page or another renderer. `PlanetVolumeViewport` is reused with a CAVE-specific profile that starts in mesh view, focuses the off-centre chamber, accepts only the stored trilinear field or the disposable mesh, and disables the old bore-specific section/presence controls in this scene.

The route builds one CAVE-001 specimen, one mesh projection from that specimen's stored Float64 samples, one viewer adapter and one trilinear World Query over the same grid. The query object is exposed on `window.__planetViewer` for inspection. The evidence panel reports world identity/revision, field backend/semantics, sampled classifications at exterior/entrance/chamber/floor/below-floor probes, mesh topology and sampled analytic residual. A direct link is exposed from the existing viewer and the CAVE view has a return link to Planet Specimen 001.

**Important distinction:** Inspect is implemented; Play is not. The route does not add a character, movement, collision support or physical cave gravity. The route has not yet been opened in a real browser, and no WebGL render or Owner experience has been observed. Source wiring and static contract tests are not a browser pass.

### Route-level contract

- `src/core/world/CavePlanetViewerSpecimen.js` preserves the specimen grid and passes its projection separately.
- `src/render/PlanetVolumeViewport.js` uses the existing viewport class; `meshOnly` profile disables through-bore section extraction and limits CAVE representation switching to `field` and `mesh`.
- `src/planetViewer.js` selects CAVE only when `world=CAVE-001`, assigns `PML-CAVE-001-INSPECT-V0` at runtime, and exposes the same CAVE source/query/projection on `window.__planetViewer`.
- `planet-viewer.html` links to the route from the existing direct-link list and hosts the CAVE query/evidence panel.
- `agent-capabilities.json` advertises the route separately from the legacy Planet Specimen and deliberately labels browser path/effect and Owner acceptance as not yet assessed.
- The existing static PLANET-001 build identity is retained so older build/link contracts are not silently invalidated.

`tests/cave-planet-inspect-contract.test.js` now checks route selection, same-grid/query/projection wiring, viewport profile boundaries, return navigation and preserved PLANET build identity. It is committed but awaits the next full package test run.

### Next gate

Run full `npm test`, `npm run check` and `npm run build` on one exact current commit containing CAVE Inspect. The Owner's 352/352 receipt still closes Gate 0 for ZIP `84a7f023...`; it does not transfer to this later source. Do not start the server or request Owner review until this newer exact package passes. After that, the only requested browser observation should be to open the existing viewer's CAVE-001 Inspect direct link, confirm WebGL rendering, switch stored field/mesh, inspect the five query probes and return to Planet Specimen 001. This is an Inspect-only observation, not an acceptance test of Play or Presence v1.

## 14. CAVE-001 Inspect — corrected geometry interpretation and camera verification — 2026-12-07

CAVE-001 is currently a bounded **single-entry blind chamber**:
- one off-centre chamber;
- one short radial capsule passage connecting it to the exterior;
- no second opening on the opposite side of the planet.

The Owner confirmed that the visible entrance looked small and did not resemble a through-planet tunnel. This is expected from the analytic truth composition. The current fixture's default passage radius is 0.5 wu (diameter 1.0 wu) against a planet diameter of 20 wu. Its opposite inner shell is solid. This is a deterministic geometry test, not yet a natural cave design.

The first browser screenshot was one camera pose. It showed a close brown surface and a small opening, but did not establish that the geometry itself was incorrect. The previous camera target was the chamber centre with a 3.2-wu offset, placing the camera outside the chamber near the passage end-cap. Do not infer a through-hole or redesign the truth geometry from that image.

The viewer now has named, directly addressable presentation states:
- `view=exterior` — planet overview;
- `view=entrance` — approach to the small entrance;
- `view=chamber` — camera inside the chamber looking toward the entrance;
- `mode=field` or `mode=mesh` — stored trilinear surface or disposable six-tetrahedron projection.

These changes are committed but have not yet passed a new full package gate or been captured in the connected browser. The prior 374/374 Owner package gate is for ZIP `224a1c8`, before these camera changes.

The next acceptance sequence is:
1. pass full native tests/check/build on one exact current ZIP;
2. capture the three views in both representations through the connected browser, without asking the Owner to upload screenshots;
3. verify the direct return to PLANET-001;
4. decide whether a new cave geometry revision is needed.

Preserve the current primitive chamber as a control even if the next cave becomes curved, sloped and more natural. The first playable cave must eventually support a finite body and meaningful floor contact; a visually attractive mesh alone is not sufficient.
