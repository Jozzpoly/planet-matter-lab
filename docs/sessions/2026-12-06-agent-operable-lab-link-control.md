# Session — agent-operable laboratory links and live browser exploration

**Date:** 2026-12-06 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Scope:** inspect the Owner-local browser build, exercise existing Workbench deep links, implement PLANET-001 read-only URL state, and preserve the release/test boundary.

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

- \`src/core/workbenchLinkState.js\` — \`pmlw=1\` parser/serializer for complete registered manifests, evidence layers, section coordinates and camera state;
- \`src/app/LabApp.js\` — initial run from validated linked manifest; shareable link generated from valid draft and presentation state;
- \`src/render/EvidenceViewport.js\` — camera getter/setter and \`pml:viewchange\` events after orbit/pan and zoom;
- \`src/styles/global.css\` — visible link/status styling;
- \`tests/workbench-link-state.test.js\` — 12 authored unit cases;
- \`tests/workbench-link-wiring.test.js\` — static application wiring checks.

The \`pmlw=1\` link can restore:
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

The current branch source was inspected in full. **21/21 static source-contract assertions** passed for parser integration, manifest/layer/section/camera restoration, URL updates, identity/prototype validation, camera events, UI links, CSS and test coverage. The focused \`workbench-link-state.test.js\` now contains 12 tests, and \`workbench-link-wiring.test.js\` was added. **Neither Workbench test file has been executed** in the native Node runner yet. The current live Owner-local server still serves the pre-link-control source and therefore does not contain this Workbench integration.

This is committed implementation plus static source inspection—not a runtime PASS, not a browser PASS, and not Owner acceptance.

## 5. Next work

1. Obtain a complete checkout of the exact current branch HEAD and run native tests/check/build.
2. Only after those pass, prepare one complete version-labelled Windows delivery of `PML-PLANET-001-LINK-CONTROL-V1`.
3. Reopen that exact build in Opera and Chrome. Test the five ready-made profiles, each mode, clip toggle and side, sample overlay, read-only probe, camera presets, and manual orbit/pan/zoom followed by link restoration.
4. Preserve legacy Workbench `?experiment=` compatibility and validate the new `pmlw=1` full-manifest/layers/section/camera restoration on the exact new build. Add source/build and measurement identity to links only as a separate additive provenance step; do not conflate camera view state with the scientific run.
5. Do not turn the URL parser into an arbitrary command bus. Any future operation beyond read-only view restoration needs typed arguments, explicit preconditions, idempotency, confirmation policy and an audit record.

**Durable contract:** [LAB_LINK_CONTROL_CONTRACT_V1.md](../LAB_LINK_CONTROL_CONTRACT_V1.md)  
**Strategic plan:** [REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md](../REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md)
