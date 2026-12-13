# Current recovery, evidence and branch-consolidation state

> **Historical snapshot — 2026-12-07.** The package receipts, branch counts and next actions below apply to their recorded dates. The current native receipt is in `evidence/native/2026-12-13-owner-partial-gate.json`; the current branch inventory is in [Branch Consolidation Ledger](BRANCH_CONSOLIDATION_LEDGER_2026-12-13.md). Start at [AGENT_ENTRY.md](../AGENT_ENTRY.md), not at this historical snapshot.

**Date:** 2026-12-07 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Writable campaign:** `revival/boot-to-planet-v0`  
**Owner-tested archive:** commit `224a1c8d761266ae5fc346a4a86d8a4673290981`

This document is the current state overlay. Older handoff snapshots below it may contain earlier test counts, branch counts, and next actions. When they conflict with this record, this record wins.

## 1. Owner package gate — passed

The Owner supplied the complete Windows PowerShell output for the ZIP generated from commit `224a1c8d761266ae5fc346a4a86d8a4673290981`.

- `npm test`: **374/374 passed**, 0 failed, 0 skipped.
- `npm run check`: **231 JavaScript modules syntax-checked**.
- `npm run build`: **passed**; output: research laboratory, existing instruments, and standalone Planet Specimen 001 built.

This is a full native package gate for that exact delivered archive. It supersedes earlier statements that the CAVE Inspect source had not received a full package gate. The source-bearing implementation is at `028ce4d31081361d619dcb044a747183ee13058d`; `224a1c8` is a later documentation-only commit on top of it. GitHub compare confirms the four commits from `028ce4d` to `224a1c8` change only `AI_HANDOFF.md` and `docs/ACTIVE_DIRECTION_AND_CONTINUATION_PROTOCOL_2026-12-06.md`.

**What the gate does not prove:** real browser/WebGL execution of `planet-viewer.html?world=CAVE-001`, correct visual camera framing, working field/mesh switching, query panel usability, return navigation, or Owner acceptance of the experience. Do not call CAVE playable. The build output names the research lab/instruments/Planet Specimen 001; it does not itself establish that the CAVE route was visually exercised.

## 2. Immediate next delivery

The package gate has passed, so the next action is now a narrow local browser observation, not another full test cycle and not more feature development.

Exact archive:
`https://github.com/Jozzpoly/planet-matter-lab/archive/224a1c8d761266ae5fc346a4a86d8a4673290981.zip`

After extracting it, from the project root:

```powershell
npm run serve
```

Open the exact local address printed by the server, then navigate to:

```text
http://127.0.0.1:8123/planet-viewer.html?world=CAVE-001
```

If the server prints a different port/address, use that printed address and append `/planet-viewer.html?world=CAVE-001`.

Observe only:
1. Does the page load and render without a blank/failed WebGL view?
2. Is the off-centre chamber framed and visible?
3. Can the view switch between the stored field and disposable mesh?
4. Do exterior, entrance, chamber, floor and below-floor evidence probes return sensible classifications?
5. Does return navigation restore PLANET-001?

Do not assess player movement: CAVE-001 is Inspect-only. Capture visible failures and report them before any next implementation. Do not build Presence v1, excavation, save/load, or construction until this narrow observation is understood.

## 3. Branch consolidation — verified genealogy

GitHub currently exposes **21 branch refs**. Pairwise commit comparisons establish:

- **17 historical refs are ancestors of `revival/boot-to-planet-v0`** (the revival branch is ahead of each with zero commits behind). Their histories are already reachable through revival.
- `research/tournament-0-foundation` is an ancestor of `main` (zero unique commits ahead of main; seven behind).
- `research/track-c-c0` is a genuinely divergent donor: four commits ahead and two behind `main`; it is not contained in revival.
- `main` and `revival/boot-to-planet-v0` are the two major divergent lines, with merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`.

The 17 historical refs that are ancestors of revival:

| Branch | Ancestor checkpoint |
|---|---|
| `archive/first-research-run-2026-08-03` | `3fae5b4a46189e5d36e42f5bcda6e07de20208d3` |
| `feature/plane-crease-certificate-v0` | `3fae5b4a46189e5d36e42f5bcda6e07de20208d3` |
| `foundation/grounding-v0` | `f029b330b09a593356740d914fc769829dba40a2` |
| `lab/cartesian-baseline-v0` | `dede6ac254e380216c9ba58658d9aada6d64a499` |
| `lab/chunk-publication-v0` | `d4b89f61546ee97820e6a80a70c8eb8c7194400d` |
| `lab/chunk-revision-race-v0` | `f421c7ff51ad62b1c5bce50af2a97c287723ba1` |
| `lab/coarse-fine-baseline-v0` | `b6a9f38885cf43d72c64158199fd596dbe665811` |
| `lab/coarse-fine-strategies-v0` | `e4fbbac7c693b447c805761243cb0839d782bda6` |
| `lab/independent-chunks-v0` | `f5fd677e506dba0cb9bc8bd1069c62a621b45905` |
| `lab/partial-publication-v0` | `be25c3f490c0346f579e37c72e9077b98b627461` |
| `lab/scaffold-v0` | `ab89c2aae7b8c5df8c010a1565bfe9365c6abd7d` |
| `lab/sdf-locality-v0` | `6ac327561f19f4fb4b01ff8a69d5025d74f700e3` |
| `lab/surface-reconstruction-v0` | `a514bd43bebae7a31a029127b012062be76798db` |
| `lab/topology-boundaries-v0` | `33b5d63b2e84d0212268dcb760140212cdb899fe` |
| `lab/transition-slab-v0` | `c40fc18eaac9dd133e24bdd74fa6cc6421ecb330` |
| `lab/transition-stress-v0` | `f47fbad32a8474d11e21d32d9c7ae893b05842da` |
| `research/foundation-v0` | `df4ad586fbb1c9b4f3beb548620254770ecd160f` |

These are branch-head checkpoints inferred from the compare merge bases where revival is ahead and zero commits behind. The two refs with the same SHA are duplicate pointers. Deleting these refs later would not delete the commits from revival's ancestry, but would remove convenient named bookmarks.

## 4. Target branch topology

The Owner's repository-wide target is **one to three branches maximum**.

Recommended temporary three-ref topology:

1. `main` — preserved default line; do not merge revival wholesale into it.
2. `revival/boot-to-planet-v0` — sole writable product/campaign line.
3. `research/track-c-c0` — temporary donor branch until its unique four commits and relevant evidence are deliberately reconciled.

After Track C's unique contribution is either ported with provenance or explicitly rejected with reasons, reduce to two refs: `main` and `revival/boot-to-planet-v0`.

The 17 ancestor refs plus `research/tournament-0-foundation` are cleanup candidates. No branch deletion has been performed. Before deletion, verify live heads again, ensure the inventory above is committed, check for open PRs, external links, automation references, and any unmerged agent work. Then delete only the verified redundant refs in a controlled batch. Never force-push or rewrite history as part of this cleanup.

## 5. Agent handoff rules

- Every new session must read this document, `AI_HANDOFF.md`, the Active Direction document, and the Vision Contract.
- Treat `main` and Track C as read-only donor/reference lines; only revival is writable.
- Do not interpret the 374-test PASS as browser or Owner product acceptance.
- Do not create another branch for routine work.
- Preserve exact source/build SHA, test scope, browser evidence and Owner observations separately.
- The full repository is shared project infrastructure for the Owner and all authorized agents, not an exclusive workspace for one model or provider.

## 6. Latest browser QA record

The first Owner-connected local browser screenshot is recorded in [CAVE-001 Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md). Runtime loaded with `WEBGL2 READY` and populated the query evidence, but the default camera showed a close brown surface rather than a legible chamber. Source inspection identifies a camera-placement issue: the initial camera sits at radial distance 11.0 wu, at the passage endpoint region, outside the chamber. The “Cave chamber” button repeats the same camera pose.

The max/RMS residual display also labels a signed-implicit scalar residual as `wu`; it must not be interpreted as geometric distance. Next work is camera presets, metric correction, query markers and source-commit identification, followed by browser re-verification. No Presence v1 or persistent edit is authorized by the current evidence.


## 7. Corrected CAVE interpretation and active camera campaign — 2026-12-07

The Owner clarified that the visible entrance was small and did not resemble a tunnel through the entire planet. This is consistent with the analytic CAVE-001 truth: **one blind chamber connected to the outside by one radial capsule passage**. The opposite planetary shell remains solid. My previous assessment that the cave itself was not legible was too categorical; the one screenshot showed only one camera pose and did not establish a geometry failure.

The 374/374 Owner package gate remains valid only for archive `224a1c8d761266ae5fc346a4a86d8a4673290981`. After that archive, source and test commits added:
- camera preset geometry helper and focused tests;
- distinct Exterior, Entrance and Chamber poses;
- direct `view=` and `mode=` restoration;
- camera-state diagnostics;
- explicit small-entry/single-blind-chamber text and scale;
- corrected implicit residual semantics;
- capability map/test updates.

**These new source changes have not yet passed a full `npm test`, `npm run check` and `npm run build` on one exact archive.** Do not reuse the older PASS as if it covered them. The next Owner-facing package gate must target the final current source commit.

After that gate passes, the Owner should start the local server once. The assistant will use the connected Opera browser to open the six direct camera/representation combinations and capture its own screenshots. No Owner screenshot upload is required. The exact route contract and evidence plan are in [CAVE Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md).

The integrated campaign sequence, dependencies and exit conditions are in [Execution Campaigns and Roadmap](EXECUTION_CAMPAIGNS_AND_ROADMAP_2026-12-07.md). Track C's 23-commit / 57-file donor is mapped separately in [Track C Donor Reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md). Preserve its research branch; do not merge it wholesale or delete it.

### Corrected branch delta

The donor has **23 commits on its side not contained in revival and 57 changed files** relative to revival. The **4 ahead / 2 behind** figure describes only comparison against `main`. Do not use the latter as the full donor delta.

## 8. PLANET/CAVE control isolation and build provenance — 2026-12-07

A further code review found and corrected a shared-control regression risk. PLANET-001 retains only its original `Outside` / `Inside tunnel` controls; the CAVE-only Exterior / Entrance / Chamber controls are in a separate hidden-by-default group shown only on the CAVE route. The focused Inspect test checks this isolation and the old Planet handler remains connected to the original controls.

A new `pml-build.json` manifest now identifies:
- executable source checkpoint: `9451d6a743ad15a7a0ce3071af94c1bebfedf643`;
- test-source checkpoint: `9da97ae6909c5793c3505209bb6863fc34f9a4bd`.

The build copies it to `dist`; the CAVE query panel displays the shortened identifiers and the runtime exposes the full manifest for authorized diagnostics. The manifest is not a test result. It explicitly does not claim that either checkpoint has been executed.

The current branch package still needs a fresh full `npm test`, `npm run check`, and `npm run build` on its exact ZIP. Only after that package gate passes should the Owner start the local server and the assistant capture the six named camera/representation views from Opera.


## 9. Crosswalk availability and main-branch write incident — 2026-12-07

The full R1/R2 fixture-level crosswalk is embedded as section 9A in [Track C Donor Reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md). A separate crosswalk file is **not** present on either branch.

A GitHub create-file operation intended for revival unexpectedly created that new crosswalk file on `main`, parented to the original `main` SHA `351f7005555b65e63d1f1fee501c6246c7ef9531`. The file was immediately deleted in commit `0d19a54f80af3a8e7212fc4246cd767fa5ec4820`. The exact comparison from original main to its current HEAD `0d19a54f...` reports **2 commits ahead, 0 behind, and 0 net file differences**. The current main tree therefore matches its pre-incident file tree, but its commit history includes the temporary add and revert. No product source, tests, build scripts or Actions workflows were changed on main.

**Process correction:** new durable material from this campaign has been embedded by updating existing files on the explicitly named revival branch. Until create-file branch routing is independently verified, do not use create-file for new repo documents. For every GitHub write, verify the resulting commit's parent, target branch HEAD and affected tree before continuing. Do not describe main's history as untouched.


## 10. Owner gate on archive 2e58e9a and subsequent repair — 2026-12-07

The Owner executed the exact ZIP `2e58e9aef4bb520db1e6ed0508c2f0d57f4e79ae` on Windows PowerShell 5.1.

- `npm test`: **380/381 passed**, one failed.
- `npm run check`: **233 JavaScript modules**, PASS.
- `npm run build`: PASS.

The single failure was not a runtime/renderer failure. In `tests/cave-planet-projection.test.js`, the assertion still expected `world-unit-of-analytic-implicit-function`; the source already returned `implicit-field-unit-not-geometric-distance`. The terminal excerpt showed the two strings visually interleaved, but the exact source blobs establish the two separate values. The test also compared a scalar implicit-function residual to `cellSize * 0.5`, which is dimensionally invalid because this CSG function is not an exact signed-distance field.

### Repair committed after 2e58e9a

- Projection diagnostics now expose an explicit `residualMetric` name and continue to state the residual unit is not a geometric distance.
- The test now compares this fixed specimen's scalar residual to fixture-specific implicit-field bounds (`max < 0.18`, `RMS < 0.02`) independent of cell size.
- Exterior camera framing now follows the specimen's radial direction, including rotated cave placements.
- Custom camera state is shareable/restorable through a validated, versioned `cameraVersion=1` URL payload.
- The visible CAVE query card now exposes the current camera/representation share link.
- The Field/Mesh selector now initializes both renderer mode and visible label from the direct URL on first load.
- Contract tests were updated to cover these behaviours.

**Current provenance manifest:**
- source code checkpoint: `1e9c158bb80f12c8230899cb86c39e54d04ff311`;
- test checkpoint: `743945c47119b3c96daaeb6ef4dff1fe2f485904`.

These repairs have **not** yet received a new full `npm test`, `npm run check` and `npm run build` on one exact archive. The next Owner package must target the final current HEAD. Do not start the server until that full gate passes.

### Camera and Medium link contract

A camera is no longer limited to three fixed presets. The page now exposes direct state through:
- named preset + representation: `view=exterior|entrance|chamber`, `mode=field|mesh`;
- exact custom orbit state: `cameraVersion=1` and six bounded camera values;
- visible share link inside the CAVE evidence card;
- `window.__planetViewer.getCameraDiagnostics()`, including current orbit state.

This is the intended agent capability route: use linkable page states to navigate, inspect and compare without relying on manual Owner clicks or screenshot uploads. Browser runner work remains useful for batch evidence/automation, but it is not a prerequisite for opening each named state through the connected browser.


## 11. Capability map and test checkpoint alignment — 2026-12-07

The CAVE link contract now advertises all supported URL parameters: `world`, `view`, `mode`, `cameraVersion`, and `camera`. It also distinguishes named presets from custom camera payloads. The default route remains `?world=CAVE-001&view=entrance&mode=mesh`.

The custom camera link schema is versioned (`cameraVersion=1`) and stores six bounded orbit values without decimal rounding. The map and its regression test were updated together. The latest source/test manifest values are source `1e9c158bb80f12c8230899cb86c39e54d04ff311` and test `743945c47119b3c96daaeb6ef4dff1fe2f485904`.

The exact camera helper was also replayed in an isolated Node check: six radial orientations, exact URL round-trip, seven malformed/out-of-range payloads rejected, and invalid metadata rejected. This is limited helper evidence, **not** a substitute for the full repository test suite. No current full native gate or browser matrix has passed.


## 11. Off-axis chamber camera and latest test checkpoint — 2026-12-07

The `chamber` preset is now deliberately off-axis: camera position is offset 0.35 wu against the entrance axis and 0.65 wu laterally; the target is 0.90 wu toward the entrance. Both lie inside the 1.4-wu chamber. The new focused test requires a lateral camera component above 0.5 wu. Six radial placements also verify exterior framing remains oriented toward the entrance.

The capability-discovery map and its regression test now include `cameraVersion` and `camera` as supported route parameters. The map's own evidence assertions have been aligned to the Owner's real 380/381 result on archive `2e58e9a`, the prior 233-module syntax PASS and build PASS, and the still-pending full gate on later source.

Current exact content checkpoints: source `93b076f4445246717ff7c7e3aa6db830a6067ab9`; tests `256959740344c247e7c787b17c25747236e9ed90`. These identify content only; no new native run or browser matrix has passed.


## 12. Six-orientation chamber framing and capability-evidence alignment — 2026-12-07

The chamber preset is now tested across six radial orientations, including both vertical poles. It must keep camera and target inside the chamber, preserve a material lateral offset, and face toward the entrance. The capability map now exposes the five CAVE URL parameters and its evidence descriptions match the regression assertions.

Current provenance manifest: source 93b076f4445246717ff7c7e3aa6db830a6067ab9; test source 256959740344c247e7c787b17c25747236e9ed90. They identify content only. The latest full package gate remains outstanding.


## 13. Capability-to-build provenance self-check — 2026-12-07

The agent-capability regression now loads pml-build.json and asserts exact equality of source/test checkpoints, repository identity and branch identity. A mismatch between the runtime manifest and the agent's discovery map will therefore fail the next full npm test instead of silently drifting.

Current provenance: source 93b076f4445246717ff7c7e3aa6db830a6067ab9; test 256959740344c247e7c787b17c25747236e9ed90. Both identify committed content, not successful execution.

## 14. Owner native gate on archive 1ebceb5 and capability-test correction — 2026-12-07

The Owner ran the exact ZIP `1ebceb5ea4c26efd395ddc28fc6db7012e4d78eb` in Windows PowerShell 5.1:

- `npm test`: **383/384 passed**; one failure in `tests/agent-capabilities.test.js:110`.
- `npm run check`: **233 JavaScript modules**, PASS.
- `npm run build`: PASS.

### Exact failure and repair

The sole failing assertion searched for lowercase text with a case-sensitive regular expression:

```js
/initial view observed/
```

The capability-map evidence value is a normal sentence beginning with uppercase `Initial view observed`. This was a test wording/capitalization mismatch, not a CAVE geometry, camera, rendering, syntax or build regression.

The assertion now uses a case-insensitive regular expression. The correction is committed in `794b7ab5db274a9621f8fe21c8c336a4e55e5b40`. The capability test's release-gate assertions were updated to require the latest 383/384 evidence and to keep the post-fix package run explicitly pending; that test-source revision is `5897729431415707b05807888b3f5110bdd96713`.

### Provenance and exact scope

- Executable source checkpoint remains `93b076f4445246717ff7c7e3aa6db830a6067ab9`.
- Test-source checkpoint is now `5897729431415707b05807888b3f5110bdd96713`.
- No executable source or CAVE test logic changed after the Owner's `1ebceb5...` ZIP. The post-run commits change the capability test assertions, build provenance and evidence documentation.
- `pml-build.json` and `agent-capabilities.json` were aligned to the same test checkpoint. Their checkpoint values identify content; they do not assert execution.

**Current gate status:** the post-fix exact package still requires a fresh `npm test`, `npm run check` and `npm run build`. The six-state browser matrix remains blocked until all three pass. The earlier 380/381 residual-unit failure on archive `2e58e9a` is a separate, already-corrected incident and must not be conflated with this latest capitalization-only assertion.

## 15. Owner pass on e381b and browser-discovered CAVE regressions — 2026-12-07

### Owner native gate

The Owner ran exact archive `e381b808e870ca3c965cb86356537762fcf8c88b` in Windows PowerShell 5.1:

- `npm test`: **384/384 passed**, 0 failed.
- `npm run check`: **233 JavaScript modules**, PASS.
- `npm run build`: PASS.
- `npm run serve`: started at `http://127.0.0.1:8123/`.

This is a full native package PASS for e381b only. It does not cover the source/test corrections committed after that archive.

### Opera browser findings on e381b

Connected local Opera inspected all six `view × mode` direct URLs with WebGL2 reported ready:

- Exterior + Field: planet and small entrance rendered.
- Entrance + Field: passage mouth visible.
- Chamber + Field: cavity/wall rendered, but the interior is not yet spatially clear.
- Exterior + Mesh: planet rendered; entrance poorly legible at the silhouette.
- Entrance + Mesh: close-up surface dominates; opening is near the canvas edge.
- Chamber + Mesh: fully black canvas in repeated screenshots.

The ordinary PLANET-001 route was reopened and restored its two legacy camera controls and Presence. No CAVE controls leaked into it. These are screenshot/accessibility observations only; console/network logs were not collected and Owner product acceptance is not implied.

### Corrections committed after e381b

1. **Custom camera restoration.** Opera showed that `cameraVersion=1&camera=...` was overwritten during boot. `src/planetViewer.js` restored the custom pose, but a later duplicate `setCaveView(requestedView)` call replaced it and rewrote the URL. The duplicate initialization was removed in `e30720b4b0a4e588f13700e71b09ba902e92727a`. The Inspect contract now asserts that no later named-preset call overwrites the custom restoration.
2. **Chamber framing.** The previous Chamber target lay on the radial passage axis. The new target is offset laterally while remaining inside the chamber, so the centre sight line clears the passage and intersects the chamber wall. Final source commit: `04873017dc66fefcdaff441faa86163c1795efc8`. The camera and target share a 0.65-wu lateral offset, with the target 0.65 wu toward the entrance; both remain inside the chamber. The sight line runs parallel to the passage axis with 0.65 wu clearance, i.e. 0.15 wu outside the passage radius.
3. **Camera tests.** Across six radial orientations, the Chamber test now requires camera and target inside the chamber, clearance from the radial passage greater than its radius plus 0.10 wu, and a forward ray/sphere intersection with the chamber wall beyond the target. Latest test checkpoint: `73ee571328d90ec68373f82736cb700b767443c8`.

These are presentation/integration changes. They do not change analytic truth, stored samples, passage radius, planet geometry or the disposable mesh authority boundary.

### Current provenance and gate status

- `pml-build.json` source checkpoint: `04873017dc66fefcdaff441faa86163c1795efc8`.
- `pml-build.json` test checkpoint: `73ee571328d90ec68373f82736cb700b767443c8`.
- `agent-capabilities.json` has the same two identities and records the e381b browser observations.
- These SHAs identify source/test content, not successful execution.

**Next gate:** package the resolved current revival HEAD and rerun `npm test`, `npm run check`, and `npm run build` on that exact archive. Do not treat e381b's 384/384 PASS as execution evidence for later changes and do not start a replacement browser session until the new package passes. Afterward repeat all six views plus custom camera restoration, then reassess Entrance Mesh framing separately.

```
npm test
npm run check
npm run build
npm run serve
```

No source changes have been made on `main`; no merge, branch deletion, force-push or GitHub Actions dispatch was performed.

## 16. Owner gate d590cc passed; visual gate remains open — 2026-12-07

### Exact native result

The Owner ran the exact ZIP `d590cc02f6d20922dfd6366f363b862299c90281`:

| Command | Result |
|---|---|
| `npm test` | **384/384 PASS**, no failures or skipped tests |
| `npm run check` | **233 JavaScript modules**, PASS |
| `npm run build` | PASS |
| `npm run serve` | Server started at `127.0.0.1:8123` |

The running page confirms source checkpoint `04873017dc66fefcdaff441faa86163c1795efc8` and test checkpoint `73ee571328d90ec68373f82736cb700b767443c8`.

### Latest browser results

On that package, Opera observed:
- Exterior + Field: rendered, entrance visible.
- Entrance + Field: rendered, opening visible.
- Chamber + Field: rendered a cavity-like region but did not yet communicate a clear interior space.
- Exterior + Mesh: planet rendered; entrance remains a poorly legible notch near the silhouette.
- Entrance + Mesh: surface close-up dominates; the opening is near the canvas edge.
- Chamber + Mesh: black canvas, repeated. A custom URL reproducing the current Chamber camera pose did not fix it.

The custom `cameraVersion=1` path is now browser-verified: the custom-camera label appears, the share link identifies the custom pose and all six camera parameters remain in the URL. The ordinary Planet Viewer route also still restores PLANET-001 controls and Presence with no CAVE control leakage.

### Independent geometry check

A separate Python reconstruction of the default Float64 grid and the fixed six-tetrahedron projection produced exactly **74,168 triangles**, matching the runtime count. Two-sided ray/triangle tests found the Chamber preset's central ray intersecting the reconstructed mesh at about **1.693 wu**; a CPU replay of the current view/projection matrix maps that point to the centre of the clip volume (`NDC≈(0,0,0.965)`).

This is not a GPU draw test. It does show that a global absence of triangles and the nominal camera geometry alone do not explain the all-black Opera image. The browser's actual matrix/uniforms, GL state and draw result remain uninspected because the available connected-browser interface did not expose console or WebGL error logs.

### Decision

The previous camera-offset hypothesis was insufficient: Chamber was moved off the passage axis, tests pass, and the actual browser still renders black Mesh. Stop changing camera offsets and do not alter analytic cave geometry. The next technical campaign must inspect the runtime camera position/forward/up and view-projection matrix, uploaded mesh vertex count, clip state, VAO/attribute bindings, depth/culling state and `gl.getError()` around `drawMesh`. Compare the actual runtime centre ray against the CPU ray/mesh intersection.

The CAVE Inspect acceptance state is therefore:

- Native suite/check/build: **PASS on d590cc**.
- Custom camera URL restoration: **browser-verified**.
- PLANET-001 return and control isolation: **browser-verified**.
- Exterior/Entrance Field: **rendered**.
- Chamber Field: **partial**.
- Exterior Mesh: **partial**.
- Entrance Mesh: **visual fail**.
- Chamber Mesh: **render fail**.
- Owner product acceptance: **not assessed**.

No Play, Presence v1, excavation, persistence or construction work should be promoted from this checkpoint. The current task is to isolate the renderer discrepancy and make the Inspect specimen legible without distorting its analytic truth.

## 17. Runtime WebGL diagnostic instrumentation — committed, native gate pending

### Context carried forward

The Owner's exact d590cc package passed:
- `npm test`: 384/384;
- `npm run check`: 233 JavaScript modules;
- `npm run build`: PASS.

On the same package, Opera confirmed custom camera URL restoration and PLANET-001 return/control isolation. The six-state visual matrix still has three non-accepted Mesh/Field presentation outcomes and a critical Chamber Mesh black-canvas failure.

An independent CPU replay reconstructed **74,168 triangles**, matching the runtime count. The Chamber preset centre ray hit the reconstructed mesh within the nominal clip volume. This does not prove the GPU draw was valid, but it means “there are no mesh triangles where the camera looks” is not a sufficient explanation.

### New diagnostic implementation

A small, opt-in browser readout was committed without changing world geometry or meshing:
- Activate with `renderDebug=1` on a CAVE-001 URL.
- Default UI is unchanged; the diagnostic panel remains hidden otherwise. GL state queries, error drains and framebuffer readback are also disabled in the default rendering path; only the explicit flag enables them.
- The panel records actual camera basis and orbit parameters, CPU view-projection matrix, shader-uniform matrix readback and equality comparison.
- It records uploaded mesh buffer length/expected length, triangle and vertex counts, attribute locations and bindings, current program and VAO state.
- It records depth, culling, front-face, scissor, blend, color mask, viewport, framebuffer and clip-uniform state.
- It drains and reports GL errors at separate frame/setup/draw/cleanup boundaries, including after the remaining frame work; it also records a debug-only 3×3 centre framebuffer RGBA patch readback with a separate `readPixels` error stage.

The primary readout appears directly in the CAVE evidence card so the connected Opera accessibility tree can read it. The same snapshot is also returned through `window.__planetViewer.getCameraDiagnostics().renderDiagnostics`.

### Provenance

- Final source checkpoint: `d57ab3e7b859a66b8536f6f7de7f8dd340f03aa0`.
- Final test checkpoint: `f2345738ff2c461e442cde3168d96ee689d49852` (the final assertion-name correction).
- `pml-build.json` and `agent-capabilities.json` are synchronized to these IDs.
- The latest Owner native execution remains the prior d590cc package: **384/384, 233 modules, build PASS**. The diagnostic source/test change has **not** yet received its own native gate.
- No browser observation exists for the new diagnostic panel yet.

### Latest Owner attempt and self-inflicted failure

The Owner ran exact archive `c72ec70ac4235239e6268e9ceba74ff0a2421143`:
- `npm test`: **383/384**, one failure in `tests/cave-planet-inspect-contract.test.js`;
- `npm run check`: **233 modules, PASS**;
- `npm run build`: **PASS**.

The failing assertion searched for `renderDebugEnabled`, while the actual source variable is `renderDiagnosticsEnabled`. This was a false-negative static contract assertion introduced by the diagnostic implementation, not evidence of a WebGL runtime failure. The assertion is corrected in test commit `f2345738ff2c461e442cde3168d96ee689d49852`. A 74-assertion cross-file static consistency audit then found no other literal `.includes()` mismatches. **The corrected package has not yet been rerun.** The previous full native PASS remains d590cc (384/384).

### Next gate and decision

Package the current revival HEAD and run `npm test`, `npm run check`, `npm run build` on that exact ZIP. After a clean gate, stop the old d590cc server with Ctrl+C, start the new package server, and open:

```text
http://127.0.0.1:8123/planet-viewer.html?world=CAVE-001&view=chamber&mode=mesh&renderDebug=1
```

Read the actual runtime panel and identify the first mismatch/error. Do not change cave truth, sampling resolution, mesh algorithm, material semantics or camera offsets until these measurements isolate the failure. Entrance Mesh framing remains a separate visual issue and should not be mixed into the Chamber Mesh root-cause investigation.

The instrumentation is temporary and opt-in. Keep it hidden by default; remove it only after the actual discrepancy is explained and a stronger regression test replaces the exploratory readout.


## 18. Owner native gate and live Opera diagnostics on 8f335 — 2026-12-07

The Owner supplied the complete Windows PowerShell 5.1 log for exact archive `8f3352023b87a87e8fe59f52119de4516a6c98fa`:
- `npm test`: **384/384 PASS**, 0 failures, 0 skipped;
- `npm run check`: **233 JavaScript modules**, PASS;
- `npm run build`: PASS;
- `npm run serve`: started at `http://127.0.0.1:8123/`.

The connected Opera opened the same local package and confirmed runtime build `PML-CAVE-001-INSPECT-V0`, source `d57ab3e7b859a66b8536f6f7de7f8dd340f03aa0`, tests `f2345738ff2c461e442cde3168d96ee689d49852`, and `WEBGL2 READY`.

For Chamber + Mesh, the live diagnostic readout recorded:
- CPU and shader-uniform view-projection matrices match;
- 74,168 triangles and 222,504 expected/drawn vertices;
- actual and expected mesh buffer size both 5,340,096 bytes;
- active position/normal attributes bound to the mesh buffer with the expected stride/offsets;
- default framebuffer, correct viewport, depth and colour writes enabled; clipping/culling/scissor/blending disabled;
- no GL errors at any recorded stage;
- all nine centre readback pixels equal `[3,5,7,255]`, the clear colour.

The same Chamber camera in Field mode rendered the stored trilinear field and its dark cavity region. Mesh mode remained black. Only these two Chamber representations were rechecked in this session; this is not a six-view pass and not Owner product acceptance.

## 19. Source-level GPU mesh packing defect and regression repair

Inspection of `src/render/PlanetVolumeViewport.js` found that `buildMeshData()` advanced its output cursor `j` twice per source triangle: 18 floats in the inner vertex-writing loop and another 18 in the outer loop update. The result was a buffer with the correct allocated byte length but zero-filled triangle-sized gaps; only the first half of source triangles fit, while later writes exceeded the typed array. The renderer still issued the full vertex count, so alternating submitted triangles were degenerate.

This is consistent with the live readback and black Chamber Mesh. The helper implementation was already present in the earlier d590cc Owner-tested package; it was not caused by the new diagnostic panel.

The current working branch corrects the loop to advance `j` only through the actual vertex writes. A regression test directly unpacks the interleaved buffer and asserts that every input vertex is preserved in order, the packed triangle count is exact, and each triangle retains one finite unit face normal. The source/test identities are recorded in `pml-build.json`.

**Verification boundary:** the 384/384 PASS belongs to exact archive `8f3352023b87a87e8fe59f52119de4516a6c98fa`, before this correction. The repair is committed but still requires a new exact-HEAD native test/check/build gate and a repeated Chamber Mesh browser observation. Do not promote the repair to PASS until both are observed.


## 20. e418 native attempt, corrected renderer effect and six-state Opera matrix — 2026-12-07

### Owner native result on the exact e418 archive

The Owner ran exact archive `e418f586a98121789b7f8ef5a902a9b581c410d4`:
- `npm test`: **384 passed, 1 failed, 385 total**;
- the new GPU mesh buffer packing regression passed;
- the only failure was `tests/agent-capabilities.test.js:113`, because `agent-capabilities.json` changed the stable `buildProvenance.validation` literal expected by the test;
- `npm run check`: **233 JavaScript modules**, PASS;
- `npm run build`: PASS;
- `npm run serve`: started at `127.0.0.1:8123`.

This is a partial native result, not a full PASS. Restore the exact stable metadata literal; do not weaken the test. The e418 source correction is independently supported by its passing buffer regression and the browser observations below.

### Post-fix WebGL evidence

The running e418 package was opened in the Owner-connected Opera. Runtime provenance matched source `de1626b6880064451cd46f6c1763708d74e0c5b3` and tests `2c04c6c19225b8db0416f585605a9910e91f13e8`; WebGL2 was READY on NVIDIA GeForce GTX 1080 via ANGLE/Direct3D11.

The Chamber + Mesh `renderDebug=1` panel showed:
- CPU view-projection matrix equals the active shader-uniform matrix;
- 74,168 triangles and 222,504 vertices;
- actual/expected buffer size: 5,340,096 bytes;
- active correctly bound position and normal attributes;
- expected depth, colour, viewport and framebuffer state;
- clipping, culling, scissor and blending disabled;
- no GL errors;
- all nine centre readback pixels are now `[85,63,40,255]`, i.e. actual surface colour rather than the previous clear colour `[3,5,7,255]`.

The same image path previously produced a completely black Chamber Mesh canvas. The renderer packing correction therefore has an observed browser effect on the exact e418 package.

### Six-state browser matrix

The agent navigated directly by URL and captured screenshots for all six states:
- Exterior + Mesh: rendered; entrance remains a small faceted patch at overview scale.
- Entrance + Mesh: rendered; close framing and strong facets remain a visual limitation.
- Chamber + Mesh: rendered; chamber surface/opening visible, but composition is not yet accepted as a readable room.
- Exterior + Field: rendered; the single small entrance is visible.
- Entrance + Field: rendered; radial passage mouth visible.
- Chamber + Field: rendered; dark chamber region visible but still not spatially legible enough.

No Owner clicking or screenshot upload was required. This is connected-browser observation, not Owner product acceptance.

### Metadata contract correction

The sole e418 test failure came from changing `agent-capabilities.json` `buildProvenance.validation` away from the deliberately stable value `manifest present; native execution status remains separate`. The test's exact assertion is correct: detailed current status belongs in dedicated evidence fields, not by mutating that stable discovery contract. The next documentation correction restores the invariant and keeps the new browser/native evidence separate.

The next exact package must pass all three native commands. The old 8f335 full PASS and the e418 partial result remain separate evidence records.


## 21. Capability-map contract restored after e418 attempt — 2026-12-07

Commit `3dd6f018de12b0225bf73baa6a824df70c83b90d` restores `agent-capabilities.json` `buildProvenance.validation` to the exact stable value required by `tests/agent-capabilities.test.js:113`:

`manifest present; native execution status remains separate`

The previous e418 run remains recorded as **384/385**, with the new GPU mesh-packing regression passing and one metadata assertion failing. Check (233 modules) and build passed. Do not rewrite the e418 result as a PASS and do not weaken the test.

The source/test identities remain `de1626b6880064451cd46f6c1763708d74e0c5b3` and `2c04c6c19225b8db0416f585605a9910e91f13e8`. Metadata correction was committed as `3dd6f018de12b0225bf73baa6a824df70c83b90d`. The current branch tip adds final handoff/evidence synchronization on top of that correction; it has not yet received its own Owner native test/check/build run. Resolve the exact HEAD immediately before packaging. The currently running local server remains the e418 package until the current HEAD passes and is deliberately started.


## 22. Owner dd72 gate, Opera six-state review and next camera patch — 2026-12-07

Owner-confirmed exact archive `dd72e624c305bd091523bdd3a4ff9e7c0b6aa93e`:
- `npm test`: **385/385 PASS**;
- `npm run check`: **233 JavaScript modules**, PASS;
- `npm run build`: PASS;
- local server: `http://127.0.0.1:8123/`.

Opera then opened and visually inspected all six CAVE-001 named states. WebGL2 was READY on NVIDIA GTX 1080. Chamber Mesh diagnostics confirmed 74,168 triangles, 222,504 vertices, 5,340,096 bytes, CPU/shader matrix agreement, centre framebuffer pixel `[85,63,40,255]`, and no GL errors. The full view-by-view observations are in [CAVE Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md), section 23.

The six-state review exposed separate presentation gaps: Entrance Mesh is strongly faceted and the Chamber views do not yet read as a room. A custom oblique Entrance URL improved the shell/mouth context. Source commit `bb94f9a4fe49cdc9e49b7347abf65c720d93e6c7` promotes that 1.25 wu tangent offset into the named preset; test commit `d07b6790980835707cf7441f5e80741f2c5627f5` adds a six-orientation shell-crossing/aperture-clearance regression. This source/test patch is newer than dd72 and **has not yet received an Owner native package gate**.

Keep the current dd72 server running until the next exact package passes `npm test`, `npm run check`, and `npm run build`. Then verify the new Entrance preset through Opera before considering the patch accepted. The separate Chamber presentation issue remains open; a custom pose experiment did not produce a better view and was not promoted. Do not change CAVE truth, sample resolution, passage radius or meshing to compensate for camera composition.
