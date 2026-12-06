# Planet Matter Lab — active direction and continuation contract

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

**The 2026-12-06 C0-S0b.4 package has been recovered and natively re-tested, but is not yet committed as an archive.** Its archive SHA-256 is `8ea46edf53cd804126a218791bb8f2c11299e05a9e96118e8fc853c628456d08`. The next persistence operation must put the archive into this repository before any new research begins. The package contains three source modules, four focused test files, two dated research notes, a README, and SHA256SUMS.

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

**A. Preserve and integrate the C0-S0b.4 package.**  
No more independent diagnostics until its sources are restored, integrated with the committed event-order code, and their evidence is recorded.

**B. Deliver Planetary Presence v0.**  
Audit the current viewer/camera/field contracts, then add a small player body, radial gravity, tangent movement, field-based collision, and deterministic replay. Keep the existing renderer and specimen as the instrument/world view; do not redesign the UI.

**C. Define authoritative persistent matter edits.**  
Bind spatial regions, scalar/material state, ownership, revision, transactions, and save/load. Reuse the OwnershipLedger where it fits, but do not pretend its current batch ledger already owns geometric field regions.

**D. Close only the C0-S topology gap that blocks reliable projection/collision/publication.**  
Use an explicit cell descriptor and a compact fixture envelope. If a pathological case remains unsupported, label it unresolved and measure whether it blocks the playable slice before spending more time on it.

**E. Add one persistent world-building interaction.**  
The first matter tool should prove a real edit lifecycle, not merely alter a shader or temporary mesh.

**F. Promote scale and complexity only after the small-planet slice works.**  
Then investigate sparse planetary storage, adaptive publication, exact structures, and active matter transitions.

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

1. Commit the recovered archive `research-archives/c0-s0b4-review-2026-12-06.tar.gz` into the repository, preserving its SHA-256 and contents. In the next continuation, extract it into ordinary tracked source/tests/docs.
2. Add the event-order source as the explicit dependency for a true integration test; the current archived bridge test suite is contract-level, not end-to-end.
3. Commit the restored source/test/note files and update `AI_HANDOFF.md`.
4. Then begin Planetary Presence v0 from the current PLANET-001 viewer and field. Do not add a new algorithmic research lane in between.

This direction intentionally shifts the project from accumulating disconnected research toward a durable, playable planetary world. The mathematical work remains important, but it must now earn its place by enabling that world.
