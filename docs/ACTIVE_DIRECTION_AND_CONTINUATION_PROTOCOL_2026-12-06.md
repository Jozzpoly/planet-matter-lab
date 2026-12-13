# Planet Matter Lab — active direction and continuation contract

> **Historical direction snapshot — 2026-12-06.** The product intent and engineering distinctions remain useful; its immediate next action and exact checkpoint are historical. Resolve current work from [AGENT_ENTRY.md](../AGENT_ENTRY.md) and [Project Operating System](PROJECT_OPERATING_SYSTEM.md).

**Date:** 2026-12-06 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Active branch:** `revival/boot-to-planet-v0`  
**Parent checkpoint at creation:** `71e8c478d2a4a5df5a0496117c6d80dc3203a0b0`  
**Authority:** this is the current operating direction. It does not erase the Vision Contract, Research Charter, lineage history, or existing evidence. Where it changes immediate sequencing, it supersedes older session-level next-step lists.

## 1. The actual destination

We are trying to build a world on a planet that can eventually become the foundation of a game. The research laboratory, meshing experiments, topology solvers, provenance machinery, and viewer are means to that outcome. They are not the outcome.

The target is one continuous, globally curved, genuinely volumetric planet. Matter must have persistent meaning and survive edits, representation changes, save/load, and local computation. Terrain, caves, tunnels, cavities, cuts, structures, and later active matter must belong to one coherent world rather than independent demonstrations or mesh fragments.

A technically elegant topology resolver that never reaches a usable world is not sufficient progress. Conversely, a playable-looking scene whose mesh is its only authority is also not the target.

The project should therefore advance on two connected fronts:

1. **World delivery:** turn the existing planet specimen into a small, genuinely explorable and eventually editable planetary world.
2. **Scientific foundations:** resolve only the specific truth and representation problems that block that world, with bounded evidence and explicit unresolved cases.

The user-visible world is the destination. Research is justified by a concrete capability it unlocks.

## 2. Honest current state

The repository already has valuable foundations:

- `PLANET-001` is a bounded analytic sphere with a through-tunnel, a stored sampled field, a derived triangle mesh, a WebGL volume viewport, clipping, section measurements, and a read-only field probe.
- `TOP-001..006` and related investigations distinguish analytic truth, stored samples, interpolation, extraction, and measured mesh/field disagreement.
- The geometry model defines global 3D space, transient local tangent frames, gravity as a queryable field, and separate small-planet and local-use scales.
- `OwnershipLedger` has material batches, ownership transfers, journal states, and recovery logic.
- The repository contains chunk/publication, feature-certificate, Foundation Grounding, and transition research worth preserving.

But the most important product gaps remain:

- PLANET-001 is a specimen/viewer, not an embodied world. There is no player locomotion with planet-relative gravity and field-derived collision.
- The specimen does not yet support authoritative persistent local matter edits with save/load.
- `UniformCartesianField` is a bounded occupancy experiment, not the planet's continuous matter authority.
- `OwnershipLedger` is not yet spatially bound to regions of the planet's authoritative field. It does not by itself make a field edit an ownership-safe matter transaction.
- The current renderer and mesh are derived views; they must remain so.
- C0-S has not yet produced a complete connected-component descriptor for a trilinear cell.

Do not describe the current project as an editable planet or a game. Describe it as a working research laboratory with an explorable visual specimen and substantial but incomplete world foundations.

## 3. What recent C0-S work is for

C0-S is valuable because it asks a bounded, important question: what is the topology of the zero set of the declared continuous cube-trilinear interpolant inside one cell?

The work already provides:
- bilinear face classification and six-face boundary assembly;
- projection-critical-point diagnostics;
- exact q(w) event ordering and regular open-slab signatures;
- a first Grosso opposite-face analytic reference;
- exact q-root/saddle classification;
- a root/event identity bridge and a three-pair criterion wrapper.

These are supporting descriptions, not yet one integrated cell resolver. The legacy slice sweep still has its epsilon merge and three interior probes; the exact event-order/slab path remains separate. No transition graph or whole-cell connected-component resolver is complete.

**The 2026-12-06 C0-S0b.4 package is durably preserved in this repository as eight base64 shards** under `research-archives/c0-s0b4-review-2026-12-06.tar.gz.b64/`. Follow that directory's README to reconstruct the original gzip tar archive. Its SHA-256 is `8ea46edf53cd804126a218791bb8f2c11299e05a9e96118e8fc853c628456d08`. The package contains three source modules, four focused test files, two dated research notes, a README, and SHA256SUMS.

The package's native Node 22.16.0 focused suite was rerun from a clean extracted directory: **49/49 passed**. It is an isolated package result, not a full-repository test/check/build result. The bridge tests use synthetic report contracts; an end-to-end integration test against the committed event-order module is still required.

### Scope correction

Do not turn C0-S into an unlimited project to prove every pathological trilinear set before building anything visible.

The next C0-S work is:
1. restore the archived source/tests as ordinary tracked project files;
2. add a real integration test that passes one identical value-only cell through the committed event-order and saddle modules, then checks the bridge;
3. connect the resulting events to the six-face boundary identities only as far as required to compute a trustworthy cell-component partition;
4. run the compact representative fixture battery: current R1/R2 and eight kill cases, a generic Grosso tunnel, TOP shell/tunnel/cavities, and selected singular/exact-isovalue cases;
5. return explicit `unresolved` for unsupported strata instead of endlessly growing special cases.

Do not implement another parallel root solver, a production triangulator, or a Reeb graph until the integrated descriptors show that a graph is actually necessary. Grosso is an independent generic-case reference, not the whole-cell authority for every singular case. MCPro and Corrected-MC33 are comparative candidates, not unquestioned oracles.

## 4. The first real world/game vertical slice

The next product milestone should make the planet more than a camera around a mesh. Build a deliberately small **Planetary Presence v0** on the existing PLANET-001 specimen.

Its first acceptance path is:

1. A player-sized body can spawn at a known point on the spherical surface.
2. Gravity points toward the planet's center through a shared gravity query.
3. The body can move over the curved surface while maintaining a local tangent orientation; crossing working-frame boundaries must not create a physical jump.
4. Collision queries use the declared stored/interpolated field, not the display mesh as authority.
5. The same body can approach and traverse the existing tunnel specimen without losing the world-up / gravity contract.
6. State can be reset and replayed deterministically from a recorded start condition.

This is a technical playable slice, not a final camera choice, art direction, combat system, or game design decision. Keep presentation minimal. It should be possible to enter the world, move through it, and understand that the planet is a place rather than a static object.

The next milestone after presence is **one persistent matter operation**:
- cut or add one bounded local region;
- modify the authoritative field/material representation transactionally;
- save and reload the edit;
- rebuild the surface/collision projections from the same authoritative state;
- verify that untouched regions are unchanged and that ownership/mass accounting is not silently duplicated or lost.

A world that can only be viewed is still a specimen. A world in which the player can move and make a persistent, recoverable change is the beginning of the game foundation.

Do not jump to infinite procedural terrain, a full voxel engine, fluid simulation, a complete inventory system, or decorative biomes. One small planet and one real local interaction are enough to expose the next architecture problems.

## 5. Work sequencing and decision rules

### Current order

**A. Deliver Planetary Presence v0.**  
The first core mechanics now exist in `src/core/geometry/planetaryPresence.js`: stored-trilinear-field sampling with analytic local gradient, a centre-safe uniform-sphere gravity reference, tangent-heading transport, a deterministic fixed-step spherical pawn and field-based approximate collision. Its focused suite exercises surface support, deterministic replay and passage through the existing tunnel. It is not yet wired to the visible viewer; the next task is to render and control this pawn in PLANET-001.

**B. Verify the visible Presence integration.**  
The existing Planet viewer now has a separate Presence mode, a world-space spherical pawn, radial-gravity fixed-step movement, field-based approximate collision, tangent-relative follow camera, WASD movement, mouse orbit/zoom, and deterministic reset. Run syntax and focused regression checks on the exact committed source, then browser-verify the visible pawn on the outer surface and through the tunnel. Keep the established orbit/inspection mode intact.

**C. Define authoritative persistent matter edits.**  
Bind spatial regions, scalar/material state, ownership, revision, transactions, and save/load. Reuse the OwnershipLedger where it fits, but do not pretend its current batch ledger already owns geometric field regions. The first interaction should modify one bounded region and survive reload.

**D. Close only the C0-S topology gap that actually blocks the world.**  
The C0-S0b.4 source package is durably preserved in the repository archive. Do not spend another work unit merely rehydrating a second copy of the archive. Restore individual C0 sources when an actual integration or collision/publication decision requires them. Use explicit `unresolved` for unsupported strata; do not make a complete pathological cell resolver a prerequisite for the first playable slice.

**E. Promote scale and complexity only after the small-planet slice works.**  
Then investigate persistent world-building tools, sparse planetary storage, adaptive publication, exact structures, and active matter transitions.

### Stop conditions for research

Every new diagnostic or test expansion must answer:
- Which concrete failure or decision does it address?
- Which existing method or fixture cannot answer it?
- What result would change our implementation decision?
- What is the smallest adversarial test that distinguishes the possibilities?

If no implementation decision or world capability can change as a result, do not build it now.

A stress-test count is not a project milestone. A new module is not progress unless it connects to an actual gate.

## 6. Continuation protocol — repository first, no disposable sessions

The GitHub campaign branch is the durable project memory. Conversation context, local scratch folders, generated links, and temporary archives are not durable enough to hold unique research.

For every substantial work unit:

1. Start by resolving the live branch SHA and reading this direction plus the relevant technical handoff.
2. Work directly from the branch's current source whenever possible. Do not fork another isolated project copy unless it is required for a clean controlled experiment.
3. Any isolated experiment must have a reproducible script/fixture and must write its source, tests, and result note back into the repository.
4. Before beginning a different workstream, create a commit containing all valuable source, tests, fixtures, and decisions from the current one.
5. Update `AI_HANDOFF.md` with the exact current SHA, verified commands, evidence limits, open gates, and one next action.
6. Update Issue #18 with the commit and the next decision. The issue is the campaign index, not a substitute for source or detailed notes.
7. Do not end a substantial session with unique work available only in the conversation, a sandbox link, or an uncommitted local package.

A completed work unit means:
- tracked source/test/docs are committed to `revival/boot-to-planet-v0`;
- exact commit and parent are recorded;
- the relevant tests were run on the committed source;
- claims distinguish native focused, full-repository, browser, and Owner evidence;
- the next step is explicit and small enough to execute without reconstructing the conversation.

If GitHub write operations fail, stop new research, preserve an exact recovery artifact and report the blocker plainly. Never continue adding ephemeral work while persistence is broken.

### Repository boundaries

- `revival/boot-to-planet-v0` is the sole writable campaign branch.
- `main`, `research/track-c-c0`, and historical donor refs remain read-only.
- No force push, branch deletion, merge into main, or manual-only Actions dispatch.
- The Owner should be asked to run or inspect something only when a specific product/browser/Windows observation is necessary. Provide the exact branch, commit, package, and command first.

## 7. Immediate next action

1. Integrate `src/core/geometry/planetaryPresence.js` into the existing `planet-viewer.html` / `src/planetViewer.js` route as a separate Presence mode. Draw a real world-space pawn marker/body; do not reuse the read-only probe as if it were the character.
2. Keep orbit-camera navigation available and separate from pawn input. Add a gravity-relative follow camera and deterministic reset/replay.
3. Exercise the outer spherical surface and through-tunnel in the running browser. Only then ask the Owner for a local product observation, with the exact branch, commit and command.
4. Define the first persistent local matter operation after movement/collision is observable. It must update authoritative field/material state transactionally, save/load, and rebuild derived projections.
5. Return to C0-S only where a measured failure in these capabilities requires more cell-topology information. Its recovered C0-S0b.4 archive and hash are already preserved; do not repeat broad diagnostics for their own sake.

The next visible milestone is no longer another topology report. It is a person-sized presence moving across the curved specimen and through its tunnel.

## 8. Planetary Presence v0 — first core checkpoint (2026-12-06)

New tracked core module: `src/core/geometry/planetaryPresence.js`.

It currently provides:
- exact trilinear interpolation of the stored Float64 vertex values plus the analytic cell-local gradient;
- a uniform-density reference-sphere gravity model: linear inside, inverse-square outside, finite at the centre and continuous at the surface;
- a small spherical pawn state with tangent heading transport by the minimal rotation between successive local up vectors;
- deterministic fixed-step movement with bounded speed;
- collision against the stored trilinear field using the local first-order estimate `F / |grad(F)|`, never the display triangle mesh;
- explicit `unresolved-zero-gradient-contact` rather than guessing through unsupported contact strata.

Focused suite: **11/11 native Node tests pass on Node v22.16.0** in an isolated project-layout test directory. Its two existing dependencies were checked against the exact repository blob IDs for `ScalarVertexGrid.js` and `topologyTruth.js`. This is not a full-repository `npm test`, `npm run check` or `npm run build` receipt.

The tunnel regression moves the pawn from the centre of the through-bore, stays within the bore's radial clearance for the in-cell portion of the path, and exits the far side. A separate replay test produces identical state from identical fixed-step inputs.

Limits are intentional and must remain visible:
- the pawn is a technical spherical proxy, not a finished humanoid/capsule controller;
- the gravity reference ignores the tunnel's missing mass and is not solved from a physical density field;
- `F / |grad(F)|` is a local first-order distance estimate, not an exact signed-distance or exact offset-surface solution;
- the implementation is not yet wired to the viewer, renderer, controls or browser QA;
- no jump, dynamic rigid-body interactions, damage, inventory or persistent matter edit exists yet.

This is the first actual game-facing mechanics foundation, not a claim that the planet is already playable.

## 9. Visible Presence integration checkpoint — 2026-12-06

The source integration is now committed in the existing PLANET-001 viewer:
- `planet-viewer.html` exposes Enter/Exit Presence, Reset pawn, status, world position and contact readout;
- `src/planetViewer.js` runs the deterministic fixed-step controller at 120 Hz, maps WASD independently of the orbit camera, supports reset and escape, and supplies the existing stored grid plus centre-safe sphere gravity to the controller;
- `src/render/PlanetVolumeViewport.js` draws a player-sized world-space sphere and follows it with a camera whose up vector is the pawn's local gravity/contact frame. The old orbit camera is restored on exit; the read-only probe and link v1 contract are not repurposed as player state.

This is source integration only at the time of this checkpoint. The viewer has **not yet received a new local/browser/Owner execution receipt**, and the repository's full native `npm test`, `npm run check`, and `npm run build` have not yet been rerun on this revision. Do not call the planet playable or Owner-accepted until visible browser behavior is observed.

Known mechanics limits remain: spherical proxy pawn, uniform-sphere gravity ignores missing tunnel mass, first-order `F/|grad(F)|` collision estimate, and explicit unresolved zero-gradient contact. The pawn's visible marker and controller are a first presence experiment, not a production character or full rigid-body simulation.


### Exact-source integration checks — 2026-12-06

Latest source checkpoint: `094196527f54f9c47d3da5c7402714ea86f6c3d7`.

- JavaScript parser pass using an isolated V8 syntax harness on the exact GitHub blobs for `planetaryPresence.js`, `planetViewer.js`, and `PlanetVolumeViewport.js`. This strips only module import/export declarations before parsing; it is **not** a native `node --check` or `npm run check` receipt.
- Static viewer wiring audit: every literal `byId(...)` reference in `planetViewer.js` resolves to an HTML element ID; no duplicate HTML IDs; HTML and JS build IDs both equal `PML-PLANET-001-PRESENCE-V0`.
- Isolated V8 execution of exact GitHub blobs for `ScalarVertexGrid.js` and `planetaryPresence.js`: 12 focused invariant assertions passed, covering affine interpolation/gradient, gravity at centre/surface, field grounding, deterministic 240-step replay, movement over the curved surface, tunnel far-side exit and clearance. The tunnel sampler in this harness is synthetic analytic sphere-minus-bore truth. This is not the committed native Node test runner and not full-repository verification.
- Existing native focused Node suite remains 11/11 on Node v22.16.0 from the earlier isolated package run; it is not a full-repository result.

The pawn UV sphere parameterization was corrected to cover both hemispheres. Entering Presence now focuses the canvas so WASD starts controlling the pawn immediately; resetting the pawn restores canvas focus; exiting Presence restores both the orbit camera and its label.

**Still open:** native `node --check` / full `npm run check`, full `npm test`, `npm run build`, actual browser/WebGL execution on this revision, and Owner observation. Do not claim visible presence works until the browser has actually rendered and accepted input.


## 10. Owner local verification gate — completed historical checkpoint

The former instructions in this section were completed by the Owner on the Presence v0 source package. They are retained as history only; do not ask the Owner to repeat them.

Owner-provided result:
- `npm test`: 352 total, 349 pass, 3 fail.
- `npm run check`: 218 JavaScript modules syntax-checked.
- `npm run build`: success.
- The Owner confirmed that Presence responds as a first minimal step, while judging movement, gravity and physics rough and faulty.

The exact three failing assertions are recorded in [Owner review and World Kernel direction](OWNER_REVIEW_AND_WORLD_KERNEL_DIRECTION_2026-12-06.md). The first two were stale Presence build-ID contracts; the third used a valid `pmlw=1` URL as an invalid fixture. The parser contract is not to be weakened to satisfy that incorrect test.

The previous ZIP/head instructions below this section are superseded. Current evidence and sequencing are recorded in section 11 and the current `AI_HANDOFF.md`.

## 11. Owner execution — Presence v0 observed (2026-12-06 evening)

The Owner downloaded the current branch, started the local server and ran the repository checks.

**Owner product observation:** Planetary Presence mode works as a first minimal step, but movement, gravity, physics and overall behavior are rough, faulty and not acceptable as finished mechanics. Record this as a real Owner-observed integration step, not product-quality acceptance.

**Owner-provided native results:**
- `npm test`: 352 total, 349 pass, 3 fail.
- `npm run check`: 218 JavaScript modules syntax-checked.
- `npm run build`: success; laboratory, existing instruments and Planet Specimen 001 built.

Two test failures are stale build-ID contracts: `agent-capabilities.json` and `tests/planet-viewer-build-contract.test.js` still refer to `PML-PLANET-001-LINK-CONTROL-V1`, while the active viewer uses `PML-PLANET-001-PRESENCE-V0`.

The third failure is an invalid negative fixture, not a demonstrated parser defect. `?pmlw=1&experiment=TEST-001%401&layers=truth&section=0` is a valid versioned link. The test should use a genuinely versionless layers/section URL.

Browser inspection on 2026-12-06:
- Chrome's current localhost page exposes `PML-PLANET-001-PRESENCE-V0`, `WEBGL2 READY` and Presence controls.
- Opera's newly opened current page exposes Presence controls in its accessibility tree. A screenshot from a separate older Opera tab showed the stale `LINK-CONTROL-V1` build and is not evidence for the current Presence source.
- The Owner's direct use confirms the mode responds. This is not a claim that the assistant independently exercised movement or that the Owner accepts its quality.

**Sequencing correction:** the earlier instruction to move directly from Presence v0 to persistent editing is superseded. The controller is too weak to become the base for future physics. Keep v0 as a replaceable integration experiment. First repair the evidence snapshot, then define the minimal Planet World Query contract and rewrite Presence v1 around separate world query, gravity, collision support and character orientation. Add one persistent excavation soon after the new query/motor can be tested end-to-end.

The detailed source review, reusable asset boundaries and proposed campaign are in [Owner review and World Kernel direction](OWNER_REVIEW_AND_WORLD_KERNEL_DIRECTION_2026-12-06.md). The next concrete work unit is Gate 0 repository evidence repair, followed by Planet World Query v1 and Presence v1. Do not expand topology research unless a measured failure blocks one of those capabilities.

## 12. Long-horizon requirement preservation

The project must remember the complete destination without forcing every capability into the next prototype. The Vision Contract and Terms/Ontology remain the source of long-term requirements: one continuous globally curved 3D world; real volumetric matter; no semantic seams; smooth and sharp/thin features; exact engineered structures; sparse planetary scale; persistent local edits; representation-independent matter meaning; explicit ownership and conservation; and later static, stressed, fragmented, granular, fluid, settled and engineered states.

Presence v0 is deliberately replaceable. Do not treat its pawn shape, movement equations, gravity approximation, contact estimate, tangent-frame policy, renderer or current sample grid as permanent interfaces. Preserve its tests and observed failure modes as historical evidence. Future prototypes may be discarded, but the requirements, raw evidence and decisions must remain durable.

Immediate sequencing remains bounded: repair the current evidence snapshot; define a representation-neutral Planet World Query contract; build a stronger Presence v1 against it; then demonstrate one persistent excavation and save/load transaction. Do not make a universal physics engine, storage format, mesher, LOD system or all matter states a prerequisite for that vertical slice.


## 13. World Kernel contract map and Gate 0 patch

The representation-neutral boundaries are now written in [World Kernel requirements and query contracts v0](WORLD_KERNEL_REQUIREMENTS_AND_QUERY_CONTRACTS_V0.md). It is a requirements/meaning contract, not a selected data structure or implementation API. It explicitly separates matter authority, field semantics, world query, gravity, collision shape queries, character up/support policy, persistence transactions, spatial publication and projections.

The Gate 0 test/evidence patch is committed as `e68c08b1a7c97ad5c04c1fd690bf43573047a971`. It updates the current build identity in the capability map and build contract test, changes the incorrect versionless Workbench fixture to omit `pmlw=1`, and checks that the valid versioned state is accepted. The Owner's earlier 349/352, 218-module check and successful build results remain pre-patch evidence. **No fresh native run on the Gate 0 commit has yet been reported.**

Do not start the next source implementation until the repaired branch has a fresh native test/check/build receipt. Then implement the smallest World Query adapter for analytic truth and stored-field reference data, preserving their different semantics and explicitly marking both as specimen/reference backends rather than persistent matter authority.


## 14. Owner correction — Gate 0 complete and game-first world delivery

**Owner clarification and latest execution receipt — 2026-12-06 evening.** This section supersedes the older immediate-next-action wording in Sections 5 and 7, and the still-open Gate 0 statements in Sections 11 and 13.

### Gate 0 — closed on the delivered source snapshot

The Owner ran the exact ZIP named for commit `84a7f023ab752701f0177c81c77bd92fd59a718f` in Windows PowerShell 5.1 using Node `v24.16.0`:

- `npm test`: **352/352 PASS**, 0 failures, 0 skipped, 0 cancelled.
- `npm run check`: **218 JavaScript modules syntax-checked**.
- `npm run build`: **PASS**; output confirms the research laboratory, existing instruments and standalone Planet Specimen 001 were built.

This closes the native test/check/build gate for that delivered source snapshot. It supersedes the earlier 349/352 PASS, 3 FAIL pre-fix receipt and the previous statements that a fresh Gate 0 run was still missing. The two later PML documentation-only commits do not alter the tested product source. This receipt does not prove browser QA for a new build, Owner acceptance of Presence v0, or game quality.

### Product correction — game-first, research-supporting

The destination remains one continuous, globally curved, genuinely volumetric world, but the normal experience must become a place to inhabit and play in. The Workbench, viewer and diagnostics are tools, not the product's main loop.

**Play and Inspect must be two views of the same world state.** They must not become separate worlds or authorities. Play exposes movement, exploration and interaction; Inspect exposes world queries, field semantics, gravity, contacts, revisions and evidence without changing the state merely by observing it.

The first deliverable is one coherent place, not a feature-complete game and not another standalone laboratory. The proposed scene is **CAVE-001**: a natural off-centre chamber and entrance passage in the crust, connected to a curved exterior. This deliberately replaces the central through-bore as the first grounded locomotion test. The centre bore remains a geometry/traversal benchmark.

CAVE-001 must test the actual relationship among the exterior, cave floor, character, gravity and collision support. The current uniform-sphere gravity ignores removed mass; it may be used only as a declared reference/gameplay approximation whose error is measured, not as the physical truth of a carved planet. Contact normal, character up and gravity direction remain separate.

### Revised next sequence

1. Define and test CAVE-001 analytic truth: exterior, chamber, entrance, material/air sign, topology, supported floor and known approximation limits. Keep the fixture representation replaceable.
2. Implement only the minimum World Query consumed by CAVE-001, Play and Inspect. Preserve field value semantics (`signed implicit`, not exact distance), sign convention, derivative continuity, validity/domain and revision. Do not build a universal kernel API.
3. Replace Presence v0 with a bounded Presence v1 behind those contracts. Separate gravity-up, contact normals, support classification, locomotion/braking and simulation-time policy. A more representative character body may be selected for this specific gate without prematurely selecting the final physics engine.
4. Deliver one exact versioned build and request a narrow Owner observation of the exterior → cave → exterior experience.
5. Only after the place works, add one persistent excavation that transfers removed matter into an owned batch with quantity, composition and provenance; save/load and recover the same world.
6. Use recovered material in one simple physical construction. Broader crafting, residents, active matter, adaptive publication and planetary scale follow only when demanded by the running world.

Full working scope and acceptance detail: [First Playable World Slice](FIRST_PLAYABLE_WORLD_SLICE_2026-12-06.md). The full Vision Contract and Ontology remain authoritative.

### Stop condition

Do not extend C0-S, add another isolated viewer, or expand the World Kernel merely because a technical path is available. Each new unit must remove a named obstacle to CAVE-001 or the first persistent world interaction. Presence v0 is retained as a tested/failable comparator, not polished into the final motor.

## 15. CAVE-001 truth and minimum Planet World Query — integration boundary

This section supersedes the older next-action lists above where they still say CAVE truth or World Query are unimplemented. It does not change the full Vision Contract.

### Gate 0 is complete

Owner ran ZIP/source snapshot `84a7f023ab752701f0177c81c77bd92fd59a718f` in PowerShell with Node v24.16.0: `npm test` 352/352 PASS, 0 skipped; `npm run check` syntax-checked 218 modules; `npm run build` succeeded. This closes Gate 0 for that exact delivered source. It is not a full-repository verification of the newer CAVE/WorldQuery source commits.

### Implemented bounded foundations

- `caveWorldTruth.js`: off-centre chamber and finite entrance passage inside spherical host; positive-air/negative-solid; signed implicit (not exact distance); analytic gradient on smooth active boundaries and explicit unresolved at CSG union seams.
- `PlanetWorldQuery.js`: minimum point-query adapter that carries world identity/revision and field semantics; distinguishes air/solid/boundary/outside/unresolved; returns gradient status without fabricating a normal; explicitly reports unavailable material/feature identity; gravity is an independent optional query carrying source, quality and limitations.
- Focused local test receipts on exact GitHub source/test blobs: CAVE tests 5/5; combined CAVE + World Query tests 11/11; WorldQuery source/test `node --check` passes.

References: [First Playable World Slice](FIRST_PLAYABLE_WORLD_SLICE_2026-12-06.md), `src/core/geometry/caveWorldTruth.js`, `src/core/world/PlanetWorldQuery.js`.

### What these results do not prove

CAVE-001 is still only an analytic truth fixture. The entrance is a straight radial capsule/shaft, not yet a natural sloped walkable corridor or rendered level. The floor normal test compares to an approximate radial reference vector; it does not solve the gravity field after removing cave mass. World Query currently has only the analytic reference backend: no sampled/trilinear field adapter, no finite-shape sweep, no character motor, no material composition/spatial ownership, no persistent edits and no save/load.

### Next work unit — make the cave data-backed

Create one bounded Float64 sampled-field specimen from the same CAVE-001 analytic truth. Add a second World Query backend for its trilinear interpolant. Derive a disposable surface/render projection from the same sample snapshot. Keep the analytic and sampled values/gradients explicitly distinct; test floor clearance, cell-boundary gradient behavior, CSG unresolved seams, and where sampling shifts or removes thin geometry. Do not treat mesh projection as matter authority.

This creates the real common source for future Play and Inspect. Only after both views query the same data-backed CAVE-001 world should Presence v1 be implemented against that contract. No new UI route is needed yet; no separate lab page; no generic World Kernel expansion.

### Owner/delivery gate

The new modules pass focused isolated tests only. Before a new package or Owner observation, run full `npm test`, `npm run check` and `npm run build` on one exact current commit, prepare a version-labelled ZIP and exact launch command, and then request a narrow browser/Owner observation. Do not ask the Owner to repeat Gate 0 on the old ZIP.

## 16. CAVE-001 Inspect integrated — recovery and next full-package gate

**Latest code-bearing source checkpoint verified 2026-12-07:** `028ce4d31081361d619dcb044a747183ee13058d` on `revival/boot-to-planet-v0`. At that checkpoint the repository had 21 branch refs and compared to `main` as **791 commits ahead / 21 behind**, merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`. `main` remains read-only. Later branch commits may update documentation only; resolve the live branch ref at the start of each session.

### Implemented and committed

- CAVE-001 analytic truth, minimum analytic World Query, data-backed Float64 sample specimen, trilinear World Query and separate six-tetrahedron PL projection.
- Data-backed specimen: 56 cells per axis / 57³ stored Float64 vertices, 0.5-wu radial passage. The 40-cell / 0.34-wu control remains an observed sampling-loss case, not a global resolution decision.
- CAVE-001 Inspect is integrated into the existing Planet Viewer at `planet-viewer.html?world=CAVE-001`. It reuses `PlanetVolumeViewport`, the same stored specimen/query and a separate non-authoritative mesh projection. CAVE exposes field/mesh modes and query evidence; it hides bore-specific cut/presence controls. No second viewer or renderer was created.
- Stable PLANET-001 build identity remains unchanged; CAVE uses runtime build ID `PML-CAVE-001-INSPECT-V0`. The capability map advertises the route while leaving browser execution/effect and Owner acceptance unverified.

### Recovery and write status

The previous recovery checkpoint was `e613733fa24c96e02459718367032ec769e805e0`. Three commits followed it (`189e38c`, `6de3a832`, `028ce4d`), then two further documentation corrections were committed as `7d7df657` and `df04bbe7`. GitHub's exact compare confirms that the three commits after `e613733` modify only `AI_HANDOFF.md` and this active-direction document; product source and tests are unchanged. The exact source tree to gate is therefore the code-bearing checkpoint `028ce4d`, not an older Owner ZIP.

The campaign record says all implementation writes were committed directly through GitHub Contents API and the clone attempt failed before checkout due DNS resolution. No separate unpushed worktree changes were recorded. The Owner's local filesystem is not observable from GitHub.

### Verification boundary

- Focused exact-blob CAVE/WorldQuery/specimen/projection/viewer-adapter/Presence regression tests: **32/32 PASS** in the recorded isolated project-layout run.
- The route-contract test `tests/cave-planet-inspect-contract.test.js` and latest capability-map self-validation were added after that 32-test run; their execution is not evidenced.
- Owner Gate 0 remains valid only for ZIP/source `84a7f023ab752701f0177c81c77bd92fd59a718f`: 352/352 tests, 218 modules syntax-checked, build PASS.
- Full `npm test`, `npm run check` and `npm run build` have not been run on the CAVE Inspect source tree at `e613733` / current HEAD `028ce4d`.
- No CI statuses are reported for `028ce4d`; no manual Actions run was dispatched.
- No real browser has opened the CAVE route; no WebGL render or Owner review exists. CAVE Inspect is not Play and not a playable cave.
- CAVE still has no character motor, physically modelled gravity deficit, excavation, material ownership, edited-world save/load or construction.

### Next operation

Do not extend the feature set yet. Obtain one exact checkout/archive of source checkpoint `028ce4d31081361d619dcb044a747183ee13058d` (the latest code-bearing tree; later commits are documentation-only) and run `npm test`, `npm run check`, and `npm run build` on that exact tree. Diagnose failures before preparing a ZIP or asking the Owner to launch anything. Do not dispatch manual GitHub Actions.

After a successful exact-commit package gate, prepare a labelled ZIP, one PowerShell launch command and a narrow browser-only Inspect observation request. Only after that observation should we decide whether to design CAVE Presence v1 or first correct discrepancies. Keep gravity-up, contact normal and support classification distinct. Persistent excavation follows only after the Owner can inhabit the cave.


## 19. Owner package gate and repository branch consolidation — 2026-12-07

This section supersedes earlier pending-package-gate and 21-branch cleanup planning where they conflict. The full inventory and exact branch ancestry checkpoints are in [Current Recovery, Evidence and Branch Consolidation](CURRENT_STATE_AND_BRANCH_CONSOLIDATION_2026-12-07.md).

### Owner gate

Owner ran the exact delivered ZIP from commit `224a1c8d761266ae5fc346a4a86d8a4673290981` in Windows PowerShell:
- `npm test`: **374/374 PASS**, 0 failures, 0 skipped;
- `npm run check`: **231 JavaScript modules** syntax-checked;
- `npm run build`: **PASS**.

The four commits from source checkpoint `028ce4d31081361d619dcb044a747183ee13058d` to `224a1c8` were documentation-only, confirmed by GitHub compare. The full package gate is now closed for the delivered `224a1c8` archive.

This does not prove browser/WebGL execution or Owner acceptance. The next step is the narrow CAVE-001 Inspect browser observation on that exact archive using `npm run serve`, then opening `planet-viewer.html?world=CAVE-001`. Do not repeat the package gate without a source change. Do not call CAVE playable.

### Branch policy and verified ancestry

The repository has 21 refs. Pairwise comparisons show:
- 17 historical refs are ancestors of `revival/boot-to-planet-v0`;
- `research/tournament-0-foundation` is an ancestor of `main`;
- `research/track-c-c0` is divergent and carries four commits ahead / two behind `main`.

The Owner's repository-wide target is no more than three branches. Temporary target: `main`, `revival/boot-to-planet-v0`, `research/track-c-c0`. Revival remains the only writable branch. After Track C's unique contributions are deliberately reconciled, the target can reduce to `main` plus revival.

No branch has been deleted. Before pruning redundant ancestor refs, recheck live heads, open PRs, external links, automation references and uncommitted agent work. Do not force-push, rewrite history, or merge the divergent lineages wholesale.


## 20. CAVE-001 browser observation and corrected immediate sequence — 2026-12-07

The Owner did not need to upload a screenshot. A screenshot and accessibility tree were captured from the Owner-connected local Opera tab at `http://127.0.0.1:8123/planet-viewer.html?world=CAVE-001`.

Observed:
- Page loaded; status `WEBGL2 READY`; runtime ID `PML-CAVE-001-INSPECT-V0`.
- CAVE query card populated: exterior AIR +0.3334; entrance AIR +0.3033; chamber AIR +1.1305; floor-side AIR +0.1971; below-floor SOLID −0.2412.
- Mesh reports one component, Euler characteristic 2 and zero boundary edges.
- Main viewport was dominated by a close brown surface; entrance and chamber were not visually legible as a coherent place. The capture did not exercise the field/mesh toggle, the Exterior button or return navigation.
- The local page does not expose an exact source commit SHA; its build ID is not a cryptographic source identity.

### Camera root cause

The chamber centre is at radius 7.8 wu; the adapter's initial distance is 3.2 wu. The viewport places the camera at target + radial × distance, so the camera begins at radius 11.0 wu. The passage endpoint is at radius 10.7 wu with 0.5-wu radius, while the chamber radius is 1.4 wu. The camera is therefore in the passage end-cap region and outside the chamber. The “Cave chamber” button invokes the same `caveView()` state as boot, so it repeats the same framing.

Fix the camera presentation before changing the cave geometry: introduce deterministic Exterior, Entrance and Chamber poses; place the Chamber camera inside the chamber volume and away from the narrow passage wall. Add a few visible query-point markers and correct the residual metric units. The displayed `wu` label is not justified: projection diagnostics evaluate the analytic signed-implicit function at mesh vertices, and the declared field is not an exact signed-distance field. Rename these as scalar implicit-function residuals, not geometric distances.

Full observation and follow-up plan: [CAVE-001 Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md).

### Immediate order

A. Correct Inspect camera presets and metric semantics; add exact source-commit identity to builds and a browser smoke path.  
B. Re-capture the page and verify all three camera presets, field/mesh toggle, query markers and return navigation.  
C. Only then judge whether to revise geometry. Preserve the current radial capsule as a deterministic diagnostic control; a curved/sloped cave entrance is a later world-delivery requirement, not a reason to discard the baseline.  
D. Qualify player-sized clearance, stored-field support/collision, and gravity separately. The uniform-sphere reference ignores removed cave mass. Only after these contracts are measured should Presence v1 be implemented.  
E. After the Owner can inhabit the cave, implement one bounded persistent excavation with spatial ownership, material balance/provenance, journal recovery and save/load.

Do not start Presence v1, excavation, construction, or a new general kernel while the current Inspect view cannot communicate the place.

### Track-C branch-count correction

The statement “4 ahead / 2 behind” describes `research/track-c-c0` relative to `main` only. A direct compare against `revival/boot-to-planet-v0` reports **23 commits on the Track-C side not contained in revival**. The donor delta must therefore be inventoried against both histories; do not assume there are only four commits to reconcile with revival.


## 21. Integrated campaigns, corrected CAVE interpretation and agent verification — 2026-12-07

The Owner clarified the CAVE observation: the entrance looked small and was not a tunnel through the whole planet. This is consistent with the CAVE-001 truth composition: one blind chamber, one short radial entrance and solid matter on the opposite inner shell. The previous description of the screenshot as evidence that the cave geometry itself was not legible was too strong. A single screenshot from one camera pose does not establish a geometry failure.

### CAVE camera delivery

The source now contains three named camera presets:
- `exterior` — planet overview;
- `entrance` — outside approach aligned to the one small opening;
- `chamber` — camera begins inside the chamber and looks toward its entrance.

`view=...` and `mode=field|mesh` are directly addressable. This deliberately separates camera/presentation changes from world geometry changes. The small entrance must not be enlarged merely to make screenshots more dramatic, and the blind chamber must not become a through-planet tunnel.

The new source/test changes are committed but **await a fresh full package gate**. The Owner's 374/374 result belongs to exact ZIP commit `224a1c8d761266ae5fc346a4a86d8a4673290981`; it cannot be transferred to later source commits. After the new exact package gate passes, the Owner should start the local server once and the assistant should capture all six direct view/representation URLs from the connected browser. The Owner should not have to upload screenshots.

### Environment is part of the product

Our prior workflow had a real gap: it could prove source wiring and capture one browser screenshot, but it could not reliably compare named camera states without manual user interaction. Direct, reproducible camera/mode URLs plus a read-only camera diagnostic API are the immediate correction. A repository-owned cross-platform browser smoke and exact build/source manifest remain part of Campaign B, not optional polish.

### Research convergence and branch policy

Track C remains a distinct scientific donor. It compares as 4 ahead / 2 behind `main`, but 23 commits and 57 changed files on the Track-C side are not contained in revival. Its R0/R1/R2/S0a reference gates complement revival's S0b work. Do not merge the donor branch wholesale and do not delete it before a fixture/provenance crosswalk and selective import.

Keep at most three refs during convergence: `main`, `revival/boot-to-planet-v0`, `research/track-c-c0`. Revival remains the only writable branch. After all unique donor evidence has been deliberately preserved and verified, reduce to two.

### Execution plan

The dependency-ordered product, science, environment and branch campaigns are defined in [Execution Campaigns and Roadmap](EXECUTION_CAMPAIGNS_AND_ROADMAP_2026-12-07.md). The Track C evidence and import plan are in [Track C Donor Reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md). The screenshot correction and camera verification matrix are in [CAVE Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md).

Immediate order: finish source/capability/handoff updates; run one exact native package gate; capture six browser views without Owner uploads; only then evaluate whether the geometry itself needs a new revision. Do not start Presence v1, persistent excavation, construction, or a new general kernel before the CAVE view and finite-body support contracts justify them.

### Additional implementation guardrail — shared Planet/CAVE viewer

The shared `planet-viewer.html` must not leak CAVE-specific controls into PLANET-001. PLANET-001 keeps its original Outside/Inside tunnel controls; CAVE-001 reveals a distinct, hidden-by-default Exterior/Entrance/Chamber group only after the CAVE route is selected. This separation is a required regression contract.

The `pml-build.json` manifest now identifies executable source and test-source checkpoints independently and is copied into `dist`. CAVE Inspect displays the shortened identifiers and exposes the full manifest. The manifest is provenance, not proof of execution or product acceptance.

### Track C crosswalk outcome — 2026-12-07

The first fixture-level R0/R1/R2/S0a → S0b comparison is complete and embedded in section 9 of [Track C Donor Reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md). Revival already contains most R1/R2 values and boundary-loop coverage; the missing contract is independent 3D interior component grouping, especially the distinct 13.5.2 orientations.

A donor provenance discrepancy must be repaired before import: R2 kill-008 source fixture/tests show one direct component versus two refined components, while the canonical JSON shows two in both. Preserve the donor; do not rely on that JSON row until regenerated. Next scientific work is an independent numeric grouping oracle and then an event-adjacency graph candidate, not another renderer or whole-cell table.


## 22. Owner test evidence and link-driven CAVE camera restoration — 2026-12-07

The Owner's archive `2e58e9aef4bb520db1e6ed0508c2f0d57f4e79ae` produced 380/381 tests, 233-module syntax check PASS and build PASS. The single test failure was a stale expected residual-unit string; the test also carried an invalid comparison between a scalar implicit-field residual and `cellSize`. Both have been corrected. Further CAVE camera/link changes followed; they still need a fresh full native package gate.

CAVE now exposes custom orbit state as a validated, versioned direct link (`cameraVersion=1`) and restores it on load. Exterior framing follows the cave radial direction; direct Field/Mesh routes label the active renderer correctly on first load. The current share link is visible in the CAVE evidence card.

This implements the intended link-driven Medium capability: the agent should use self-describing routes to navigate and inspect states through the connected local browser, rather than treating missing manual click/evaluate access as a hard blocker. Browser-runner work remains a separate enhancement for batch capture and interaction/console testing.


### Link-driven camera discovery is part of the Medium contract

The agent capability map now lists `cameraVersion` and `camera` as first-class CAVE route parameters. This allows an agent to discover custom camera state alongside named views and Field/Mesh representation. The capability snapshot is committed; runtime verification remains separate.

### Off-axis chamber framing
The Chamber preset now uses an off-axis viewpoint inside the chamber, keeping the opening visible without looking straight down the passage. The exact camera pose and direct custom-camera URLs remain shareable; this is a visual framing correction only.

### Camera framing regression scope
The off-axis Chamber camera is checked across six representative radial placements, including the world-up poles. Custom camera state remains versioned and linkable. This is still source-level and focused helper evidence until the latest full package and browser matrices run.

### Provenance alignment is now executable
The agent-capability test reads pml-build.json and asserts that its repository, branch and source/test checkpoints match the capability map. A stale SHA can no longer remain a documentation-only inconsistency once the native suite is run.
