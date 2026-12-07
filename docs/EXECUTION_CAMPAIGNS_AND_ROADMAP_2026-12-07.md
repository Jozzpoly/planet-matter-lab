# Planet Matter Lab — execution campaigns and convergence roadmap

**Date:** 2026-12-07 (Europe/Warsaw)  
**Writable line:** `revival/boot-to-planet-v0`  
**Scope:** product delivery, scientific convergence, agent verification environment and repository simplification  
**Status:** working execution plan; preserves the Vision Contract, Ontology, Geometry Model, First Playable World Slice and Campaign V2 research strategy.

## 1. The project we are actually trying to build

Planet Matter Lab is not intended to become a permanent catalogue of meshing experiments. It is the research and construction environment for a planet that can become a coherent game world: globally curved, genuinely volumetric, persistent, explorable and changeable.

The player-facing world and the research/Inspect environment must remain two views of the **same world state**. A debug mesh, collision proxy, sampled field, GPU texture or local chunk is never silently promoted into matter authority.

The research apparatus is justified by the capability it unlocks or protects in the world. The product path and the scientific path therefore advance together, but they do not have to finish in lockstep.

### Non-negotiable direction

- One global 3D planet, not separate local scenes pretending to be one world.
- Caves, overhangs, tunnels, thin walls and disconnected volumes are real volumetric configurations.
- Projections and caches are replaceable; matter meaning, ownership, composition and provenance must survive.
- Sampling loss, interpolation loss, extractor defects and missing semantic information must be measured separately.
- A prototype may be rough and disposable. It must not become a permanent architectural constraint merely because it was first.
- Every agent must be able to recover the current state from repository evidence, not from one chat history.

## 2. Current baseline — evidence ledger

### Confirmed

- Owner's exact archive at `224a1c8d761266ae5fc346a4a86d8a4673290981`: `npm test` **374/374 PASS**, `npm run check` **231 JavaScript modules**, `npm run build` **PASS**.
- A local Opera screenshot of CAVE-001 was captured without asking the Owner to upload it. The page reported `WEBGL2 READY` and populated the five query classifications.
- The Owner observed a small cave entrance, not a tunnel through the planet. That interpretation is consistent with the analytic truth: one blind chamber joined to the outside by one small radial passage; the opposite shell remains solid.
- The old camera preset targeted the chamber from a point at radial distance 11.0 wu, near the passage end-cap. This makes camera composition a plausible cause of the confusing screenshot; it does not prove a geometry defect.
- The displayed projection residual was labelled as `wu` even though it measures a signed-implicit function value. The label needed correction.
- Track C is a significant independent donor, not a trivial four-commit feature branch.

### New source work — committed but not yet package-tested

After the 374/374 archive, revival received new code and test commits:
- named CAVE camera presets: Exterior, Entrance, Chamber;
- default camera now approaches the cave mouth rather than targeting the chamber centre from the old pose;
- direct route parameters `view=exterior|entrance|chamber` and `mode=field|mesh`;
- camera diagnostics exposed through `window.__planetViewer`;
- CAVE UI names the one blind chamber and small opening;
- projection residual is labelled as an implicit-field residual, not geometric distance;
- tests cover camera-pose geometry, a single small opening, adapter defaults and route contract.

These are **not yet validated by a new native package gate or by browser screenshots**. The 374/374 receipt belongs to the older 224a1c8 source snapshot. It must not be copied forward.

## 3. Campaign A — CAVE Inspect becomes reliably inspectable

**Goal:** an agent or Owner can open a known view, understand the entrance/chamber relationship and reproduce the same view without manually orbiting the camera.

### A1. Named, direct-link camera views

Implemented in source; awaiting native and browser gates:
- Planet overview: whole specimen and its global placement.
- Entrance: a deliberate approach aligned with the single radial mouth.
- Chamber: camera begins inside the chamber and looks toward its only entrance.
- Field/Mesh: both representations are directly selectable from the URL.
- Manual camera orbit is distinguished from the named presets.

Acceptance:
- all six combinations (3 views × 2 representations) open deterministically;
- no blank WebGL view, camera inversion or misleading label;
- each screenshot is bound to the exact URL, runtime build ID and browser result;
- return navigation to PLANET-001 works.

Direct route shape:
`planet-viewer.html?world=CAVE-001&view=<preset>&mode=<field|mesh>`.

### A2. Visual evidence, not decorative polish

After A1:
- add only the few reference markers that materially help connect visible geometry to the query panel;
- show world-space camera position/target, active preset and representation in the diagnostic API;
- distinguish the opening diameter and scale relative to the planet;
- show the analytic implicit residual with correct semantics;
- record whether the opening, shaft, chamber and floor are actually visible in each view.

Do not enlarge the entrance just to improve the screenshot. Camera composition must not change world geometry.

### A3. Geometry decision gate

The current specimen is a **primitive single-entry chamber fixture**, not a natural authored cave. It is useful because its truth and dimensions are deterministic.

Preserve it as a negative/control baseline. After the views are understandable, determine what the next cave needs:
- non-radial or curved passage;
- sloped/irregular floor and meaningful support surface;
- transitions in passage width;
- chamber shape that is not forced to be spherical;
- clearance for a finite player body;
- enough stored-field resolution to retain the opening and walls under rotation, translation and grid-phase changes.

Do not replace CAVE-001 before the camera evidence is collected. A later geometry variant may receive its own revision/fixture identity; do not silently mutate the baseline.

## 4. Campaign B — trustworthy local verification and agent reachability

**Goal:** authorized agents can inspect and test the same running project without consuming the Owner's limited image uploads or relying on a particular model's browser access.

### B1. Native release identity

For every Owner-facing ZIP:
- exact archive URL and commit;
- exact source-code checkpoint;
- Node requirement and test/check/build outputs;
- explicit distinction between source, package, browser and Owner evidence.

The runtime currently has a stable build ID but not an exact source commit. Add a small machine-readable build/source manifest and expose it in the page and server. Define clearly whether it identifies the code checkpoint or the archive commit; do not use a self-referential or guessed SHA.

### B2. Browser observation path

Use the connected Opera browser when available:
- open direct camera/mode URLs;
- capture screenshots without requiring the Owner to upload them;
- read the accessibility tree and runtime labels;
- verify the route, camera preset, WebGL state and visible output;
- retain screenshots and observed URLs as evidence records.

The current Opera connector can navigate, read accessibility state and capture screenshots, but it does not provide direct click or JavaScript execution in this chat surface. Direct links and a small read-only camera diagnostic API are therefore the immediate bridge.

### B3. Repository-owned browser smoke test

Add a focused `npm run browser:cave-inspect` only after deciding the supported runner contract:
- discover Chrome/Chromium on Windows and Linux, or accept an explicit executable path;
- do not unconditionally disable GPU when testing WebGL;
- report software-renderer vs hardware-renderer honestly;
- verify all three camera presets, both representations, runtime errors and the return route;
- save screenshots and a structured JSON report with URL/build/source identity.

Keep rendered-browser verification independent from the native test suite. A static source-string test is not a browser pass.

### B4. Evidence ladder

Use separate statuses:
1. DOCUMENTED
2. EXPOSED
3. PERMITTED
4. PATH_COMPLETE
5. EXECUTION_PASS
6. EFFECT_PASS
7. OWNER_PRODUCT_PASS

Never upgrade one layer because a lower-cost test passed. The Owner's actual product observation remains the final experience gate.

## 5. Campaign C — converge C0 research without losing either line

**Goal:** preserve Track C's high-value references while completing revival's independent trilinear topology work. No whole-branch merge.

### C1. Preserve and map the donor

Current branch facts:
- `research/track-c-c0` vs `main`: 4 ahead / 2 behind;
- `research/track-c-c0` vs revival: 23 ahead / 815 behind, 57 changed files;
- donor head: `bd413f90079f0ff274f9d47164aa819a73025b81`;
- common ancestor with revival: `3150013aa9def4dd6be966bdca4c1f5752e07b6a`.

The exact evidence and reconciliation sequence is in [Track C Donor Reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md).

### C2. Build the fixture crosswalk first

Map R0/R1/R2/S0a to revival S0b:
- same eight-corner inputs, with explicit corner-order conversion;
- exact sign complement and cube symmetries;
- exact ties as allowed sets, not fabricated deterministic answers;
- six-face boundary loops separate from interior component grouping;
- candidate triangles separate from topology signatures;
- refinement oracle results treated as numeric pressure evidence, not symbolic proof;
- preserve report hashes and original donor source identities.

Import hard fixtures and measurement contracts before importing candidate algorithms. The candidate must be falsifiable by deliberately broken policies.

### C3. Finish the uniform topology question

Revival S0b already has:
- exact/scale-aware face topology;
- six-face boundary graph;
- event ordering;
- slab witnesses and certified interval signatures;
- explicit unresolved/degenerate states.

The open scientific dependency remains reliable **interior component grouping** for the continuous trilinear zero set.

The next meaningful deliverable is a topology descriptor for one cell, not a renderer mesher. It must distinguish regular components, singular/non-manifold strata, coincident edge/face strata and unresolved cases.

### C4. Subsequent information lanes

After C0-S scalar topology is grounded:
- C0-HN: numeric Hermite evidence from sampled fields;
- C0-HO: stronger oracle Hermite evidence, explicitly not a fair scalar-only comparison;
- component-aware uniform Dual Contouring candidate, multiple components per cell allowed;
- C0-E: explicit feature primitives only when the need for persistent plane/crease identity is demonstrated.

Only after uniform information contracts and topology are understood should adaptive LOD/Track D proceed. Do not use Transvoxel, octrees or transition meshes to hide unresolved uniform cell semantics.

## 6. Campaign D — field, contact, support and gravity

**Goal:** establish a cave in which a finite body could stand and move before implementing a player controller.

Keep these as separate questions:
- field classification and value semantics;
- contact normal from the local field;
- character-up policy;
- gravity vector/model;
- support classification;
- finite-shape collision and swept displacement.

Important constraints:
- the current CAVE implicit field is not an exact signed-distance field;
- trilinear gradients are cell-local and may be unresolved at cell boundaries or CSG seams;
- a point sample is not a capsule sweep;
- the mesh is not collision authority;
- uniform-sphere gravity ignores removed cave mass.

First compare the analytic uniform-sphere reference with a mass-deficit-aware gravity model in this bounded cave region. An authored gameplay gravity policy is allowed, but must be labelled as a game rule and not Newtonian truth.

Define a small clearance/contact battery for one candidate body shape. Reject the design if the route can be traversed only by exploiting the mesh or by silently snapping across unresolved gradients.

## 7. Campaign E — first inhabitable vertical slice (Presence v1)

Only after Inspect and the field/contact contracts are credible:
- one deterministic finite-shape character;
- enter at a known exterior spawn;
- orient and move without fighting camera/input focus;
- traverse the single small entrance;
- stand, turn, stop and move on the interior floor;
- leave through the same entrance;
- maintain the same world identity between Play and Inspect;
- replay the same fixed-step input sequence deterministically.

Presence v0 remains a rough historical comparator, not the base to polish. Keep it available for explicit A/B comparison, but do not inherit its accepted defects.

The first Owner acceptance should be the complete exterior → entrance → chamber → exterior experience, not a test of one movement function.

## 8. Campaign F — first persistent matter operation

Only after the Owner can inhabit the cave:
1. one bounded excavation operation changes authoritative world state;
2. removed matter is transferred into one uniquely owned batch;
3. quantity, composition and provenance are conserved;
4. the edit is scoped to a spatial region and its revision;
5. journal recovery is idempotent under interruption;
6. save/load reproduces the same edited world;
7. untouched regions and material totals remain unchanged.

The existing `OwnershipLedger` is a useful transactional donor, not a complete spatial matter-edit authority.

## 9. Campaign G — first construction and later world regimes

Build one small construction using recovered material and persist it. Prove its support/interface with the surrounding planet and maintain distinct engineered-feature identity.

Broader crafting, residents, vehicles, granular/fluid matter, dynamic fracture, planetary streaming and large-scale economy remain deferred until a world slice actually requires them.

## 10. Repository and agent-environment governance

The Owner's cap is **one to three branches maximum**.

Temporary three-ref topology:
- `main` — preserved read-only default/history;
- `revival/boot-to-planet-v0` — only writable product/synthesis line;
- `research/track-c-c0` — temporary read-only donor.

Seventeen historical refs are ancestors of revival; `research/tournament-0-foundation` is an ancestor of main. They are cleanup candidates, not an instruction to delete before checking PRs, external links, automation references and named bookmarks.

After the Track C donor's unique material is deliberately preserved and verified in revival, reduce to two refs. No routine work needs a new branch. No merge, force-push or branch deletion is authorized by this roadmap.

The repository is shared infrastructure for the Owner and all authorized agents. README, AI_HANDOFF, Active Direction, capability map and campaign records must describe one consistent current state. Agent-specific discoveries belong in durable documents with exact provenance, not in private chat-only memory.

## 11. Execution order and stop conditions

| Order | Work | Exit evidence | Do not proceed when |
|---:|---|---|---|
| 1 | Finish CAVE camera/direct-link implementation | Exact source commit; focused tests | Native package gate fails |
| 2 | Run native package gate on exact ZIP | Full test/check/build outputs | Any unresolved failure |
| 3 | Connected-browser six-view matrix | URL-bound screenshots + runtime state | Entrance/chamber remain visually ambiguous or WebGL errors occur |
| 4 | C0 donor crosswalk | R0/R1/R2/S0a fixtures mapped to S0b | Corner order/provenance unclear |
| 5 | CAVE geometry evaluation | Rotated/phase/clearance evidence | Camera issue still confounds geometry judgment |
| 6 | Field/contact/gravity qualification | Finite-body and support evidence | Only point queries or mesh collision support the claim |
| 7 | Presence v1 | Complete deterministic outside–inside–outside route | Unresolved support or gravity policy |
| 8 | Persistent excavation | Conservation, revision, crash and save/load evidence | Ownership or recovery is not idempotent |
| 9 | One construction | Persistent placement and material provenance | Terrain/structure interface is not defined |

The sequence is dependency-driven, not a promise that every later feature must be implemented exactly as written. Each gate may alter the route if new evidence disproves the current hypothesis.

## 12. Immediate next action

Finish the current camera/direct-link source changes and the matching capability-map/handoff updates. Then deliver one exact ZIP and ask for only the native PowerShell package gate. Once it passes, the Owner starts the local server once; the assistant performs the six-view screenshots and route checks through the connected browser. No screenshot upload is required.

In parallel, preserve Track C and begin the fixture crosswalk. Do not change cave geometry, implement Presence v1 or begin persistent excavation until the first browser matrix has established what the current single-entry specimen actually looks like from its named views.

### A4. Preserve PLANET-001 while extending Inspect

CAVE-specific camera controls must be isolated from the existing Planet Specimen controls. The normal PLANET-001 route retains its original two controls. The CAVE route reveals its own three named presets only after selecting `world=CAVE-001`. Add a regression test for this separation whenever the shared HTML changes.

### B5. Build provenance is not validation

`pml-build.json` now records executable source and test-source checkpoints, is copied into `dist`, and is displayed in CAVE Inspect. This improves the agent's ability to identify what it is looking at. It does not claim native tests or browser verification; those remain separate release gates.

## 13. First Track C → S0b fixture crosswalk result

The first fixture-level map is complete and embedded in section 9 of [Track C Donor Reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md).

Most R1/R2 input values and six-face boundary contracts are already present in revival. The unsolved piece is the independent 3D interior component grouping. The two 13.5.2 orientations are the key pair: same boundary-loop set, different interior topology signatures. The eight Lewiner cases additionally exercise both false-split and false-join directions while holding boundary loops fixed.

A donor integrity defect was found before import: the R2 canonical JSON for kill-008 conflicts with its source fixture and test (JSON says direct/refined both split into two; source/test says direct is one joined component and refined is two). Regenerate on the donor branch before using the canonical report. Do not mutate the read-only donor from revival.

**Next scientific deliverable:** a deliberately independent numeric 3D interior-grouping oracle for R1/R2 hard fixtures, then an event-adjacency candidate that connects revival's exact sweep intervals and singular event strata. No whole-cell extractor or renderer is justified before this contract closes.


### A5. Linkable custom camera and first-load representation contract

CAVE camera state is part of the shareable link, not a local-only UI detail:
- named camera presets use `view=exterior|entrance|chamber`;
- renderer representation uses `mode=field|mesh`;
- manual orbit/pan/zoom state uses a validated versioned `cameraVersion=1` payload;
- the visible CAVE evidence card links to the current complete state;
- switching representation preserves the custom camera pose;
- the first-load representation label must match the renderer selected by the URL.

This allows an agent to open and compare states through links alone. It avoids turning the connected browser's limited click/evaluate surface into a blocker and avoids asking the Owner to upload screenshots.

### A6. Corrected residual contract

The analytic residual is `abs(F_truth(vertex))`, a scalar implicit-field value. It is not a geometric distance and must not be bounded by a length such as `cellSize`. The current fixed specimen has explicit scalar-value acceptance limits; any later change to the implicit function scale or geometry requires deliberate re-baselining, not an automatic cell-size-derived threshold.


### A7. Capability metadata is the discovery path

The official `agent-capabilities.json` CAVE contract lists `world`, `view`, `mode`, `cameraVersion`, and `camera`. The named route is the default entry; a custom camera URL is versioned and validated. The capability test checks that discovery metadata matches the actual route implementation. An agent should read this map before assuming that missing browser click automation blocks useful inspection.

### A8. Chamber must read as a room, not merely a shaft continuation

The Chamber view must be inside the chamber and offset from the entrance axis. The current preset offsets the camera laterally by 0.65 wu and axially by 0.35 wu from the chamber centre, while looking toward a target 0.90 wu toward the entrance. Test both positions remain within the chamber and that lateral offset is material. If screenshots still fail to show the room/entrance relationship, adjust camera composition before changing analytic truth or passage radius.

### A9. Chamber-frame rotation battery

The off-axis Chamber camera must be invariant as a design intent across radial placement. Six representative directions, including both vertical poles, are covered. Both camera and target remain inside the chamber; the camera has a material lateral offset and faces the entrance. This protects the composition from depending on one hand-picked orientation.

### A10. Make provenance drift fail native tests

The existing agent-capability self-test now loads pml-build.json and asserts exact equality of source/test checkpoint values, repository identity and branch identity with the capability map. If either entrypoint is updated without the other, the next full npm test fails. Latest test checkpoint: 256959740344c247e7c787b17c25747236e9ed90.


### A11. Renderer data packing is part of the scientific evidence chain

The Owner-tested `8f3352023b87a87e8fe59f52119de4516a6c98fa` package passed 384/384 tests, 233-module syntax validation and build. Direct Opera inspection of Chamber + Mesh showed that the browser's camera matrix, GL state, attributes, draw count and buffer byte length were all consistent, yet the framebuffer remained at the clear colour. Chamber + Field rendered in the same camera pose.

The root cause was not the sampled world or surface extractor: `buildMeshData()` incremented its interleaved output cursor both inside the vertex loop and again in the outer loop update. The GPU buffer had the expected length but not the expected content. The repair now has a direct sequence-preservation regression test.

This adds a verification boundary to the release ladder: source mesh topology → CPU render-buffer packing → GPU upload/attribute binding → draw output/readback. A correct upstream mesh and an expected byte count do not prove the downstream render buffer contains that mesh.

The new patch still requires its own exact-package native gate and a browser readback. Keep the last proven 8f335 gate separate from the patched source. Do not modify the cave specimen or promote Presence/edits until the renderer path passes.


### A12. Renderer correction browser-confirmed; separate metadata gate from visual gate

The e418 package's new buffer-order regression passed and Opera confirmed that Chamber Mesh now renders. The 3×3 framebuffer readback changed from uniform clear colour to the mesh surface colour, with no GL errors. All six CAVE camera/representation routes were captured through direct URL navigation.

The package's overall native gate nevertheless remains failed 1/385: `tests/agent-capabilities.test.js:113` caught a changed stable `buildProvenance.validation` literal. Restore the exact invariant rather than changing the test. Keep these axes separate:
- renderer defect: fixed and browser-effect-confirmed on e418;
- native package gate: one metadata contract failure remains;
- visual composition: Entrance Mesh and Chamber Field remain partial;
- Owner product acceptance: not assessed.

No camera/geometry redesign is justified until the new exact package passes the native gate and the presentation shortcomings are deliberately treated as separate work.


### A13. Restore the capability-map validation invariant before the next native gate

The e418 package's sole native test failure was caused by changing the stable `agent-capabilities.json` `buildProvenance.validation` literal. Commit `3dd6f018de12b0225bf73baa6a824df70c83b90d` restores the exact expected text; the test remains unchanged. This is a metadata correction, not a renderer change.

The e418 GPU packing correction is already visible in Opera and its new direct buffer-order regression passed. The current exact HEAD still needs a fresh full native gate. Keep the e418 partial result, the previous 8f335 full PASS, and the next current-HEAD result as distinct evidence.


## 14. Current campaign checkpoint — dd72 accepted, oblique Entrance patch pending

### Confirmed Owner evidence
Exact archive `dd72e624c305bd091523bdd3a4ff9e7c0b6aa93e` passed 385/385 tests, the 233-module syntax check and build. The Owner started its local server. Opera opened and visually inspected all six CAVE-001 named view/representation states. Chamber Mesh produced visible framebuffer output and clean GL diagnostics. Detailed evidence is in [CAVE Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md), section 23.

### Narrow source change after that gate
A custom oblique Entrance camera URL showed more useful shell context around the mouth than the straight-on preset. The named preset now applies a 1.25 wu tangent offset (source commit `bb94f9a4fe49cdc9e49b7347abf65c720d93e6c7`); the test commit `d07b6790980835707cf7441f5e80741f2c5627f5` checks six radial orientations and proves that the camera-to-target segment still crosses the shell inside the small entrance aperture.

This is a camera-only presentation change. It does not change CAVE truth, sampling, passage radius or surface extraction. It is not yet validated by the Owner's native package gate or a browser run on the new exact package.

### Immediate sequence
1. Resolve the exact live branch HEAD and package it.
2. Obtain Owner `npm test`, `npm run check`, and `npm run build` on that exact package.
3. Keep the dd72 server until all three pass; only then replace it.
4. Verify the oblique Entrance preset in Field and Mesh through direct Opera URLs; then re-run the six-state matrix.
5. Investigate Chamber spatial legibility separately. A custom pose experiment did not improve it; do not promote it or change the analytic specimen to fix a camera issue.
6. Do not begin Presence v1 or persistent excavation until Inspect can communicate the specimen and its limitations reliably.

### Agent autonomy workstream
The dd72 run demonstrated a complete link-driven inspection loop without Owner clicks or screenshot uploads: direct URL state, accessibility-tree diagnostics, screenshot, and provenance comparison. Preserve this as a core product capability. Next reusable improvement is a repository-owned browser smoke runner that can reproduce the named-state matrix and emit URL/build/source-bound screenshots and JSON evidence. It is a later automation layer, not a prerequisite for the current connected-Opera workflow.
