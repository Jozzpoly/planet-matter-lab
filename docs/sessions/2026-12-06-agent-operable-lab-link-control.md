# Session — agent-operable laboratory links and live browser exploration

**Date:** 2026-12-06 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Scope:** inspect the Owner-local browser build, exercise existing Workbench deep links, implement PLANET-001 read-only URL state, research cross-project collaboration principles from authorized sources, and preserve the release/test boundary.

## 1. Owner-local browser inspection

The Owner confirmed that the local server was running and available in Opera and Chrome.

Observed in Opera:
- `/planet-viewer.html` reports `WEBGL2 READY`;
- visible build ID: `PML-PLANET-001-STRESS-SLICES-V1`;
- sphere plus X-axis through-tunnel renders;
- specimen reports 40³ cells, 68,921 stored vertices, 25,072 triangles and a 269 KiB GPU field copy;
- section panel exposes analytic truth, stored trilinear section and mesh-plane intersection as distinct representations.

Chrome exposed the same old build ID and the populated section-evidence DOM. The Opera screenshot was visually inspected.

Two direct URL probes were then opened against that running build:
- a query resembling `mode=mesh&view=tunnel&clip=1&wall=0.1&side=positive&samples=1&probe=1,0`;
- a query with `pml=1` and explicit values for the same state.

Both loaded the default view. This is observed evidence that the old Owner-local build did not implement URL restoration.

**Important boundary:** the Owner-local server still serves `PML-PLANET-001-STRESS-SLICES-V1`. The branch source now declares `PML-PLANET-001-LINK-CONTROL-V1`, but that newer source has not yet been loaded in the Owner's browser. Do not mark the new build browser-verified.

## 2. Existing Workbench URL path tested

The Workbench's supported `?experiment=<registry-key>` path already selected a registered experiment and automatically produced its default report.

I exercised the following 15 keys by navigation in Opera:

- GEO-001, GEO-002, GEO-003;
- MAT-001, MAT-002;
- CAR-001, CAR-002;
- SUR-001, SUR-002;
- TOP-001, TOP-002, TOP-003, TOP-004, TOP-005, TOP-006.

**Observed: 15/15** generated their reports and showed `RUN INTEGRITY: Pass`. Candidate signals remained separate and retained their actual values. In particular:
- TOP-005: candidate Fail (13/18 axial section topology mismatches);
- TOP-006: candidate Fail (sampled-field and mesh-section differences);
- CAR-002: candidate Fail (orientation sensitivity);
- SUR-002: candidate Warning.

This validates deep-linked default experiment initialization, not every UI control, draft mutation, export/reset action, or arbitrary manifest.

## 3. New PLANET-001 link-control implementation

The branch adds:

- `src/core/planetViewerLinkState.js` — `parsePlanetViewerLink()` and `serializePlanetViewerLink()`;
- `src/planetViewer.js` — initial link restoration, canonical URL updates on control changes, visible profile status, and share-link target;
- `src/render/PlanetVolumeViewport.js` — camera getter/setter and a `pml:viewchange` event from orbit, pan, zoom and keyboard camera movement;
- `planet-viewer.html` — Direct Link Control card and named specimen profiles;
- `src/styles/planet-viewer.css` — link/profile presentation;
- `tests/planet-viewer-link-state.test.js` — parser/serializer cases;
- `tests/planet-viewer-build-contract.test.js` — source/build/UI wiring assertions.

### Supported, read-only state

`pml=1` selects the versioned schema. It can restore:
- analytic truth / stored trilinear field / mesh;
- outside / tunnel / custom camera;
- exact bounded custom camera pose (yaw, pitch, distance, target);
- X section by analytic wall preset or explicit coordinate;
- clipping visibility and retained half-space independently from the section coordinate;
- boundary sample overlay;
- read-only Y/Z sample probe on the selected X plane.

Manual control changes update the current URL using `history.replaceState`. The Direct Link Control card exposes ready-made profiles. Invalid or duplicate parameters are rejected. The link parser accepts no executable content, world edit, save/commit or material mutation.

### Important semantic distinction

The section coordinate and clipping visibility are independent. For example `wall=0.1&clip=off` selects the 0.1-cell diagnostic section without hiding half of the specimen. A sample probe is stricter and requires `clip=on`, because the existing probe interaction locates a point from the visible cut plane.

## 4. Verification

### Exact focused Node test

The exact committed helper and test blobs were materialized in a temporary isolated fixture. Their Git blob SHA-1 values matched the GitHub values:
- helper: `d77e12c5a882327bb37a9e163810cc10d28abb7e`;
- test: `0f3c4679560914412fc216d99ea01aece3228983`.

Runtime: Node v22.16.0.

Result: **10 tests passed, 0 failed**.

This covers default-state handling, full viewer state, camera round-trip, camera bounds, manual X sections, clipping-independent wall presets, duplicate/invalid URLs, read-only probe, wall serialization and explicit-X serialization.

### Exact-source integration inspection

Current committed HTML, viewer, viewport, link-state helper, CSS and build-contract test blobs were retrieved from the branch. Eighteen source-wiring assertions passed, covering build identity, direct-link UI elements, URL parse/serialize, history update, camera get/set, camera events, the custom-camera profile, probe profile, duplicate validation and link styling.

This is source-contract inspection in the current V8 tool context. It is not a native repository test suite.

### Still open

- full exact-checkout `npm test`;
- `npm run check`;
- `npm run build`;
- native execution of the expanded build-contract test;
- live Opera/Chrome test of `PML-PLANET-001-LINK-CONTROL-V1`;
- interaction restoration after manual camera orbit/pan/zoom;
- Owner acceptance.

No GitHub Actions workflow was triggered. `main` was not modified.

## 4.1 Workbench full-state links — branch implementation

The second Workbench link layer now exists in source:

- `src/core/workbenchLinkState.js` — `pmlw=1` parser/serializer for complete registered manifests, evidence layers, section coordinates and camera state;
- `src/app/LabApp.js` — initial run from validated linked manifest; shareable link generated from valid draft and presentation state;
- `src/render/EvidenceViewport.js` — camera getter/setter and `pml:viewchange` events after orbit/pan and zoom;
- `src/styles/global.css` — visible link/status styling;
- `tests/workbench-link-state.test.js` — 12 authored unit cases;
- `tests/workbench-link-wiring.test.js` — static application wiring checks.

The `pmlw=1` link can restore:
- registered experiment key;
- complete JSON manifest (seed, scale class, parameters and tolerances);
- registered evidence-layer selection;
- movable section coordinate where supported by that report;
- EvidenceViewport yaw, pitch and zoom.

Security/integrity restrictions:
- complete manifest structure must match the selected experiment's registered default schema;
- the experiment's own validator must accept the manifest;
- registered experiment/candidate identity fields are immutable;
- unknown/prototype keys, wrong primitive types, non-finite numbers, oversized/deep structures, duplicate URL parameters and unknown layer IDs are rejected;
- camera and section values are bounded;
- opening a valid link initializes a new run from its manifest;
- manual draft changes update the shareable link but do not silently rewrite the committed report in the already-open session.

The Workbench camera is view state, not scientific run identity. Workbench links currently **do not yet bind an exact source/build SHA or measurement-code version**; do not treat them as sufficient cross-commit evidence provenance.

### Verification boundary for Workbench pmlw

The current branch source was inspected in full. **24/24 static source-contract assertions** passed for parser integration, manifest/layer/section/camera restoration, URL updates, identity/prototype validation, camera events, UI links, CSS and test coverage. The focused `workbench-link-state.test.js` now contains 12 tests, and `workbench-link-wiring.test.js` was added. **Neither Workbench test file has been executed** in the native Node runner yet. The current live Owner-local server still serves the pre-link-control source and therefore does not contain this Workbench integration.

This is committed implementation plus static source inspection—not a runtime PASS, not a browser PASS, and not Owner acceptance.

## 6. Cross-ecosystem inspiration metabolized into PML capability map

**Date:** 2026-12-06 (Europe/Warsaw)  
**Scope:** inspect public Shared Work Medium and public Jaskinia, plus separately held collaboration context as read-only inspiration; implement only the PML-specific environment improvement. No files or branches in any external source project were changed.

### Current-source check against Medium's old snapshot

The Medium root research ledger itself warns that substantial portions are historical and must not be used as the current PR/state list. I therefore rechecked GitHub's live PR/issue state instead of adopting its old status prose:

- PR #22 (Cloudflare observation boundary) remained open; last updated 2026-10-18. Its own description says the isolated Worker/source-read qualifiers do not establish comparative agent performance, Owner UX value, spontaneous adoption, lower Owner orchestration, or a required long-term infrastructure choice.
- PR #26 (portable authored-world workpiece) remained open; last updated 2026-10-18. It explicitly limits its claim to a recoverable artifact/workpiece, not accepted gameplay, Jaskinia integration, independent spontaneous adoption, or a universal protocol.
- PR #27 (playable authored descendant) remained open; last updated 2026-10-19. Its text calls it an isolated experiment, not accepted gameplay or Medium architecture.
- Issue #7 (capability expedition) remained open; last updated 2026-10-26. Its method explicitly uses native repository/source access as a baseline and asks a later reader to make a grounded decision, including useful non-action.

Those old open states are not evidence of current product acceptance or continuing operational activity. The transferable lesson is methodological: source/project state, artifact exposure, later receiver use, Owner value and architecture approval require different evidence. Do not copy their infrastructure choices into PML by analogy.

### What transferred

1. **Environment-generated capability, not a workflow imposed on the agent.** The Medium North Star describes a legible/actionable environment that lets an agent discover useful paths from a broad goal. PML already has meaningful HTML instruments, registered experiments, stable query contracts, and a dependency-free local server. The missing layer was a small index joining them.
2. **Proprioception and the reachability ladder.** A capability must not be reported as merely “available” because a module exists. The map separates:
   `DOCUMENTED → EXPOSED → PERMITTED → PATH_COMPLETE → EXECUTION_PASS → EFFECT_PASS → OWNER_PRODUCT_PASS`.
   A browser-read report, a server route, a passing parser test, an observed scientific effect, and Owner acceptance are different kinds of evidence.
3. **A door must actually lead somewhere.** Public Jaskinia exposes entrypoints and a living “Do obejrzenia” route. The live private Workbench/Start surfaces requested an access key unavailable to this session; no attempt was made to bypass it. The public “Czeka na Ciebie” panel also disclosed that its empty list had not been refreshed for 17 days, while the visible cards were dated 14 November. This is a useful real-world falsifier: a page being exposed is not proof that its contents are current or that the next action is permitted.
4. **Preserve the domain instrument's own epistemology.** PML's established draft / validation / committed-run / view separation remains intact. The capability map describes the state and boundaries; it does not become an alternative run authority or command API.
5. **Do not create a documentation silo.** The map is one bounded JSON index linked from existing README, link-control contract, and instrument entrypoints. It is not a second handoff, event bus, autonomous scheduler, or universal agent framework.

### Implemented in PML branch source

- `agent-capabilities.json`: versioned machine-readable entry map for five primary instruments, runtime/server contract, two read-only state-link contracts plus the legacy experiment deep-link, reachability stages, evidence status, known gaps and safety boundaries.
- Five root HTML instruments advertise the JSON with `<link rel="alternate" type="application/json" ...>`.
- `scripts/serve.mjs` prints the exact local capability-map URL at startup.
- `tests/agent-capabilities.test.js` adds two native tests:
  1. check map schema/statuses against the real package, linked files, HTML entrypoints, build ID and authored test counts;
  2. start the actual static server on an ephemeral loopback port and verify `GET` and `HEAD` of `/agent-capabilities.json`, including HTTP 200, JSON content type, `no-store`, and body equality with the source file.
- README and [LAB_LINK_CONTROL_CONTRACT_V1.md](../LAB_LINK_CONTROL_CONTRACT_V1.md) now expose the map and its role.

**Reachability boundary:** the server's `127.0.0.1` address is local to the machine hosting the server. A remote/cloud agent does not inherit that route automatically; it needs an explicitly shared browser session or a separately authorized reachable endpoint. Discovering the JSON link is not proof of permission or connectivity.

### Evidence boundary

**Source-level presence and references:** inspected on the current GitHub branch after writing.  
**Native execution of the two new map tests:** not run.  
**Full `npm test`, `npm run check`, `npm run build`:** not run on the exact branch checkout.  
**New link-control browser paths:** still not tested against a complete new build.  
**Owner acceptance:** not claimed.

The current sandbox could not resolve `github.com` for a complete branch checkout, so no honest exact-HEAD native test/build could be performed in this session. This is an environment limitation, not a PML runtime failure. No GitHub Actions workflow was triggered.

### What deliberately remains outside the map

The map is a source-controlled snapshot, not an always-live monitoring service. It must not infer that a browser route is accessible merely from HTML, or that a user interaction works merely from an event handler. New evidence must update its declared state after actual execution. Adding automatic probes, a general command bus, write actions, credentials, or world mutation would be a separate design decision and is not justified by this small improvement.

### Next use

On the exact complete checkout, run the focused `tests/agent-capabilities.test.js` first, then the native repository test/check/build gates. Only after a packaged build passes should the new `pmlw=1` and `pml=1` paths be exercised in Opera and Chrome. Preserve the reachability ladder when updating the map; do not promote source presence to browser PASS.

## 5. Next work

1. Obtain a complete checkout of the exact current branch HEAD and run native tests/check/build.
2. Only after those pass, prepare one complete version-labelled Windows delivery of `PML-PLANET-001-LINK-CONTROL-V1`.
3. Reopen that exact build in Opera and Chrome. Test the five ready-made profiles, each mode, clip toggle and side, sample overlay, read-only probe, camera presets, and manual orbit/pan/zoom followed by link restoration.
4. Preserve legacy Workbench `?experiment=` compatibility and validate the new `pmlw=1` full-manifest/layers/section/camera restoration on the exact new build. Add source/build and measurement identity to links only as a separate additive provenance step; do not conflate camera view state with the scientific run.
5. Do not turn the URL parser into an arbitrary command bus. Any future operation beyond read-only view restoration needs typed arguments, explicit preconditions, idempotency, confirmation policy and an audit record.

**Durable contract:** [LAB_LINK_CONTROL_CONTRACT_V1.md](../LAB_LINK_CONTROL_CONTRACT_V1.md)  
**Strategic plan:** [REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md](../REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md)


## 5. Owner-started package — live verification of new contracts

The Owner downloaded the working-branch package from GitHub and started its local server. The local process was then reachable in the connected Opera browser at `127.0.0.1:8123`.

### 5.1 Capability map

`/agent-capabilities.json` returned the complete `pml.agent-capability-map` JSON document through the Owner-local static server. This proves route reachability and valid JSON delivery in that session. It does not make the snapshot a live process/health probe or provide remote agents with automatic loopback access.

### 5.2 PLANET-001 `pml=1`

Opera loaded `PML-PLANET-001-LINK-CONTROL-V1`, reported `WEBGL2 READY`, and restored:
- mesh representation;
- tunnel camera preset;
- clipping enabled, keeping the positive X half-space;
- 0.1-cell wall preset;
- boundary sample overlay;
- read-only probe at Y=1.5, Z=0.

The UI displayed `RESTORED FROM LINK`. The probe showed world point approximately `(9.9015, 1.5, 0)`, cell `[34,22,20]`, stored trilinear F64 `0.08196758`, analytic truth `0.01448950`, and difference `0.06747808`. The nearest stored vertex was `[35,22,20]`; its GPU upload F32 difference was approximately `3.15e-9`. This was a read-only observation; no matter mutation occurred.

### 5.3 Workbench `pmlw=1`

A valid TOP-004@2 URL restored a full manifest with radius 11 (registered default 10), layers `meshWireframe`, `sectionCandidate`, `sectionPartitions`, section X=1.5 and camera tuple `2.4,-0.65,1.25`. The UI generated report `top-004-3d435d19`, displayed `Validated direct link`, and showed `RUN INTEGRITY: Pass` and `CANDIDATE SIGNAL: Pass`.

A second URL supplied an incomplete manifest with a forged candidate identity. The parser rejected it with `Manifest shape or value types do not match the registered experiment schema.` It retained the registered default manifest (radius 10), default view state and a warning; the partial payload was not applied.

The tested TOP-004 report is still only a shared-grid extraction partition comparison. It is not evidence for independent chunk ownership or multi-owner consistency.

### 5.4 Second connected browser context

A second connected browser context opened the same Planet build identifier but reported `WebGL2 is unavailable`. This is a blocked renderer check in that context, not a confirmed product defect and not a second-browser PASS. Opera was the only context in this round with confirmed WebGL2 readiness and successful direct-link restoration.

### 5.5 Updated gate status

- Capability map endpoint: **observed reachable**.
- Planet `pml=1`: **execution and effect observed in Opera**.
- Workbench `pmlw=1`: **execution and effect observed in Opera**.
- Invalid Workbench manifest: **rejected atomically in Opera**.
- Native unit/wiring/build-contract tests and full test/check/build: **not run**.
- Cross-browser render verification: **partial; second context lacked WebGL2**.
- Owner product acceptance: **not assessed**.

