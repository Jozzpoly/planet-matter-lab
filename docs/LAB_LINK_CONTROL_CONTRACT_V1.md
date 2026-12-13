# Lab Link-Control Contract v1

**Date:** 2026-12-06  
**Branch:** `revival/boot-to-planet-v0`  
**Scope:** browser navigation, deterministic experiment selection and read-only Planet Specimen 001 state restoration  
**Status:** both new link contracts executed and observed in Opera on the Owner-local server on 2026-12-06; native repository test/check/build and Owner acceptance remain open; second connected browser context reported WebGL2 unavailable.

## 0.1 Live browser verification — 2026-12-06

The Owner started the GitHub working-branch package locally. The following observations were made against `http://127.0.0.1:8123/` in Opera.

**Planet Viewer `pml=1`:**
- Loaded build `PML-PLANET-001-LINK-CONTROL-V1`; WebGL2 reported ready.
- A direct URL restored mesh mode, tunnel view, X clipping enabled on the positive half-space, 0.1-cell wall preset, sample overlay and a read-only probe at Y=1.5, Z=0.
- The page displayed `RESTORED FROM LINK`.
- The probe displayed stored trilinear F64 `0.08196758`, analytic truth `0.01448950`, difference `0.06747808`, at approximately world point `(9.9015, 1.5, 0)`.
- This verifies the tested restoration and sample inspection path, not editable matter.

**Workbench `pmlw=1`:**
- A full valid `TOP-004@2` manifest restored radius 11 instead of the registered default 10, plus the selected evidence layers, X=1.5 section and camera tuple `2.4,-0.65,1.25`.
- UI generated report `top-004-3d435d19` and showed both `RUN INTEGRITY: Pass` and `CANDIDATE SIGNAL: Pass`.
- A deliberately malformed manifest was rejected atomically. The registered default manifest and default view state remained in use, and the UI reported a schema warning. No partial payload was applied.

**Renderer boundary:** a second connected browser context loaded the same Planet build identifier but reported `WebGL2 is unavailable`. It is not counted as a second-browser render pass. Opera remains the only verified WebGL2 execution context in this check.

**Scientific boundary:** the TOP-004 link test concerns whole/aligned/shifted extraction over one shared scalar grid. It does not establish independent chunk ownership, separately sampled chunks, or multi-owner synchronization.

**Still open:** native execution of the Workbench unit/wiring tests, Agent Capability Map tests, Planet build-contract test, full `npm test`, `npm run check`, `npm run build`, cross-browser WebGL2 verification and Owner product acceptance. The Workbench URL does not yet bind source/build SHA or measurement-code version.

## 1. Why this exists

The research laboratory must be operable by an agent that can open and inspect pages but may not have a browser action for every button, selector, slider or canvas interaction.

A URL is therefore part of the laboratory's control surface, not merely a navigation address. It should let an agent:

- select a known experiment;
- restore a declared, bounded specimen state;
- reproduce an important cross-section and representation;
- restore a camera pose after orbit/pan/zoom;
- request a read-only sample probe;
- share a reproducible view with the Owner or another agent.

The link contract does not replace the ordinary UI. Every state that can be represented by a link should also remain inspectable and changeable through the UI.

## 2. Existing Workbench deep link

The Workbench already accepts:

```text
/?experiment=<registry-key>
```

Examples:

- `/?experiment=GEO-003%401`
- `/?experiment=MAT-001%401`
- `/?experiment=TOP-006%401`

On page initialization, the Workbench validates the key against the experiment registry and creates the default run/report for that experiment. This is a useful existing agent path: selecting and running the registered default experiment does not require opening the selector and clicking Run.

The key is the only supported Workbench state in this first deep-link path. It does **not** encode arbitrary draft controls, manifests, report edits, view layers, or a request to export. The fact that the page loaded and generated a report is not a browser interaction PASS for every other control.

On the Owner's currently running local server, all 15 registered default experiment links were exercised in Opera. All 15 reported `RUN INTEGRITY: Pass`. Candidate signals remained distinct:
- Pass for bounded candidates meeting their declared criteria;
- Neutral where the experiment measures shared controls rather than ranking a candidate;
- Warning or Fail where the measured candidate genuinely has a problem.

Examples:
- `TOP-005@1`: run integrity Pass; candidate signal Fail; 13/18 axial sections differ from analytic topology.
- `TOP-006@1`: run integrity Pass; candidate signal Fail; source-field and mesh-section differences remain visible.
- `CAR-002@1`: run integrity Pass; candidate signal Fail due to orientation sensitivity.
- `SUR-002@1`: run integrity Pass; candidate signal Warning due to reconstructed area not aligned to cube-face normals.

This is the correct separation between execution integrity and scientific candidate quality.

### 2.1 Workbench full-manifest contract — `pmlw=1`

The branch now extends the legacy default-experiment deep link into a complete, validated run declaration:

| Parameter | Meaning |
|---|---|
| `pmlw=1` | Required Workbench link-contract version |
| `experiment=<registry-key>` | Registered experiment identity, e.g. `TOP-006@1` |
| `manifest=<URL-encoded JSON>` | Complete experiment manifest, including seed, scale class, parameters and tolerances |
| `layers=id,id` | Explicit selected evidence-layer IDs belonging to that experiment |
| `section=<number>` | Optional world-space section coordinate, applied only where the experiment exposes a movable section |
| `camera=yaw,pitch,zoom` | Optional EvidenceViewport camera pose |

The manifest is checked against the exact shape and primitive types of the selected experiment's registered default manifest, then validated by that experiment's own validator. The URL cannot add unknown object keys, prototype keys, non-finite numbers, oversized or deeply nested payloads, duplicate query keys, unknown layer IDs, or an unknown experiment. The registered identity fields (`schemaVersion`, experiment ID/version/title and candidate ID/version) are immutable; only the declared manifest data may vary. The parser also accepts a bounded `camera=yaw,pitch,zoom` tuple for the EvidenceViewport; invalid, duplicate or unversioned camera parameters are rejected.

The current parser limits the manifest payload to 8,192 characters, bounds nesting, node count, arrays, object keys and string lengths, and accepts only `pmlw=1`. The current camera contract allows finite yaw, pitch and zoom inside the viewport's own limits. Section coordinates receive a generic finite bound in the parser and are then checked against the selected experiment's actual section extent before the slider is set.

**State semantics:** opening a `pmlw=1` URL validates the manifest and runs a new report from that manifest during Workbench initialization. In an already-open Workbench, editing valid draft controls updates the shareable link but does not silently rewrite the currently committed report. The visible “Open this manifest as a direct link” anchor holds the URL for the current valid draft, selected layers, section and camera. Invalid drafts leave the last valid direct link intact and show an explicit status warning.

The evidence viewport camera is a separate view state. Manual orbit/pan and zoom update the URL; camera restoration does not change the report manifest or report identity. The viewport camera consists of yaw, pitch and zoom; this is sufficient for its current renderer, which has no pan target. Legacy `?experiment=<registry-key>` URLs remain supported and still run the registered default manifest.

**Known limitation:** the Workbench URL currently does not bind the run to an exact repository commit/build SHA or measurement-code version. A future evidence-state contract must add that source provenance explicitly; do not present `pmlw=1` alone as sufficient cross-commit reproducibility. Export is also still a UI action, not a URL-triggered operation.

## 3. Planet Specimen 001 URL contract

The first stateful instrument is `planet-viewer.html`. Its query schema is versioned by `pml=1`.

### Supported parameters

| Parameter | Values | Meaning |
|---|---|---|
| `pml` | `1` | Required link-contract version |
| `mode` | `truth`, `field`, `mesh` | Visible surface source |
| `view` | `outside`, `tunnel`, `custom` | Named camera preset or explicit camera pose |
| `camera` | six finite comma-separated numbers | `yaw,pitch,distance,targetX,targetY,targetZ`; required for `view=custom` |
| `clip` | `on`, `off` | Visibility of the world-space clipping half-space |
| `wall` | `1.5`, `0.5`, `0.1` | Remaining radial wall thickness in cells; derives the analytic X section coordinate |
| `end` | `positive`, `negative` | Selects the signed tunnel exit for a wall preset |
| `x` | finite world-space number | Explicit section coordinate when a preset is not used |
| `side` | `negative`, `positive` | Which X half-space the clipping plane retains |
| `samples` | `on`, `off` | Stored scalar-boundary sample overlay |
| `probe` | `Y,Z` | Read-only probe on the selected X plane; requires `clip=on` |

`wall` and `x` are mutually exclusive. `end` requires `wall`. A custom camera must use `view=custom`. Duplicate control parameters, invalid numbers, unsupported enum values and out-of-range values are rejected atomically; the parser does not silently choose one of two contradictory values.

### The section plane is not the clipping toggle

The section coordinate and clipping visibility are deliberately separate.

For example, `wall=0.1&clip=off` keeps the 0.1-cell wall diagnostic section selected but does not hide half the rendered specimen. `clip=on` displays the corresponding cut. This avoids conflating a measurement with a visual operation.

The read-only probe is stricter: it requires the clipping plane to be enabled because the current tool locates the probe by clicking the visible cut plane. The link can then restore the selected Y/Z point on the already selected X plane.

### Camera restoration

Named `outside` and `tunnel` links restore their established camera presets. A user orbit, pan, zoom or keyboard fly action switches the link to `view=custom` and adds the explicit camera tuple. The viewport exposes `getCameraState()` and `setCameraState()`; camera input emits `pml:viewchange`, which updates the canonical URL.

This preserves the target point as well as orientation and distance. It is not a screenshot replay and does not encode transient pointer state.

## 4. Example links

These are relative to the local server root:

```text
/planet-viewer.html?pml=1&mode=field&view=outside&wall=1.5&side=negative&samples=off

/planet-viewer.html?pml=1&mode=field&view=outside&clip=on&wall=0.5&side=negative&samples=on

/planet-viewer.html?pml=1&mode=mesh&view=outside&clip=on&wall=0.1&side=negative&samples=on

/planet-viewer.html?pml=1&mode=field&view=outside&clip=on&wall=0.5&side=negative&samples=on&probe=1.5%2C0

/planet-viewer.html?pml=1&mode=mesh&view=outside&clip=on&wall=0.1&end=negative&side=positive&samples=on

/planet-viewer.html?pml=1&mode=mesh&view=custom&camera=2.4%2C-0.65%2C7.25%2C3.1%2C0.4%2C-2.2&clip=off&side=positive&samples=on&wall=1.5&end=negative
```

The viewer's Direct Link Control card exposes these ready-made profiles. Every control change updates the address with `history.replaceState`, and the card's “Open the current view as a direct link” anchor holds the shareable path.

## 5. Safety and authority boundary

The URL is a **read-only presentation and inspection contract**.

Allowed:
- select one registered/known presentation mode;
- choose a bounded section coordinate or preset;
- change a clipping side;
- show/hide sample overlays;
- restore a bounded camera pose;
- run the read-only sample probe at a validated point.

Not allowed:
- arbitrary JavaScript, module paths or executable expressions;
- arbitrary serialized objects;
- source edits or material mutations;
- an ownership transfer, extraction, save, commit or destructive action;
- a claim that the specimen is now authoritative matter.

The parser accepts a small allow-list, checks finite values and explicit bounds, rejects duplicate control keys and returns either a complete valid state or defaults plus errors. It never evaluates link text as code.

## 6. Implementation map

- `src/core/planetViewerLinkState.js` — parse/validate and canonical serialization.
- `src/planetViewer.js` — restore URL state, update it after control changes, and expose `window.__planetViewer.getLinkState()` / `getShareUrl()` for local diagnostics.
- `src/render/PlanetVolumeViewport.js` — camera getter/setter and `pml:viewchange` events from pointer, wheel and keyboard camera changes.
- `planet-viewer.html` — Direct Link Control card and named example profiles.
- `src/styles/planet-viewer.css` — profile link/status presentation.
- `tests/planet-viewer-link-state.test.js` — parser/serializer bounds, duplicate rejection, wall/probe semantics and camera round-trip.
- `tests/planet-viewer-build-contract.test.js` — build ID, URL contract and UI wiring assertions.
- `src/core/workbenchLinkState.js` — `pmlw=1` parser/serializer for complete validated manifests, registered layers, section coordinates and camera view state.
- `src/app/LabApp.js` — Workbench URL restoration and share-link synchronization after valid draft and view changes.
- `src/render/EvidenceViewport.js` — Workbench yaw/pitch/zoom camera getter/setter and change events.
- `tests/workbench-link-state.test.js` and `tests/workbench-link-wiring.test.js` — focused Workbench parser and integration tests.
- `agent-capabilities.json` — machine-readable entry map, link-contract boundaries and evidence/reachability status.
- `tests/agent-capabilities.test.js` — checks map/source consistency and that the map is served through the local static server as JSON.

### Machine-readable agent entry

`agent-capabilities.json` is the laboratory's compact proprioception surface: instrument entrypoints, direct-link schemas, verification evidence and known gaps in one machine-readable object. The primary instrument pages advertise it through an HTML `rel="alternate"` JSON link, and `npm run serve` prints its exact local URL at startup.

The map is a **committed evidence snapshot**, not an execution-time health probe. It does not claim that a link works merely because its parser exists. Its local `127.0.0.1` address is only reachable from the machine hosting the server and browser contexts attached to that machine; remote/cloud agents do not inherit that loopback route automatically. Its stages follow the reachability distinction `DOCUMENTED → EXPOSED → PERMITTED → PATH_COMPLETE → EXECUTION_PASS → EFFECT_PASS → OWNER_PRODUCT_PASS`. The test checks referenced files and authored test counts against the repository and exercises the same local static-server route used by the instruments. The map still needs native `npm test` execution as part of Campaign 0.

## 7. Verification state

### Live Owner-local browser evidence — old build

Before this link-control code was added, the Owner's local server was inspected in both Opera and Chrome. It was running `PML-PLANET-001-STRESS-SLICES-V1` and reported `WEBGL2 READY`. Opera's screenshot showed the populated sphere/tunnel specimen; Chrome's DOM exposed the same build and section evidence.

I deliberately tested URL parameters against this old live build. Both an unversioned query resembling mode/view/clip/wall/samples/probe and a `pml=1` query loaded the default specimen state. Thus the absence of URL state restoration in that build is an observed fact, not an assumption.

### Exact focused Node verification — new link helper

The following two committed Git blobs were materialized into a temporary isolated test fixture:
- helper blob `d77e12c5a882327bb37a9e163810cc10d28abb7e`;
- test blob `0f3c4679560914412fc216d99ea01aece3228983`.

The fixture's Git blob SHA-1 values were checked against those exact blobs. Node v22.16.0 executed the focused test file: **10 tests passed, 0 failed**.

This verifies the URL parser/serializer module and its ten focused tests. Separately, **18/18 static source-wiring assertions** passed against the current committed HTML, viewer, viewport, link-state helper, CSS and build-contract test blobs. Those assertions check build identity, control-card hooks, URL parsing/serialization, history updates, camera get/set and events, duplicate-parameter rejection, probe link and styling. They do not execute the full browser application. This is **not** the complete repository `npm test`, `npm run check`, `npm run build`, browser rendering of the new link-control build, or Owner acceptance.

### Workbench source verification boundary

The branch also implements the Workbench `pmlw=1` manifest/layer/section/camera link described above. **24/24 static source-contract assertions** passed against the current Workbench parser, LabApp, EvidenceViewport, styles, tests, Planet Specimen link implementation and README. The assertions cover initial URL parsing, manifest validation, immutable experiment/candidate identity, layer/section/camera restoration, camera events, URL updates, UI hooks and safety bounds.

The Workbench focused test file contains **12 authored test cases**; the separate wiring test is also committed. Neither test file has been executed by the native Node runner. The new Workbench link integration has not been loaded in Opera/Chrome. These are source-inspection results only, not a runtime or browser PASS.

### Current release boundary

The branch source now declares `PML-PLANET-001-LINK-CONTROL-V1`. The Owner-local Opera/Chrome pages inspected in this session were still on `PML-PLANET-001-STRESS-SLICES-V1`; the new build has therefore **not** been live-browser verified. A full checkout/native test/check/build and a version-labelled delivery of the new exact commit remain release gates. No GitHub Actions workflow was triggered.

## 8. Next capability steps

Do not jump directly to a generic command bus. Grow the link contract through small, typed and auditable capabilities:

1. **Validate this viewer contract end-to-end:** exact native build, link load in both browsers, camera restore, presets, clipping toggle, overlay and sample probe; inspect URL after manual orbit/pan/zoom.
2. **Add capture/export of evidence state:** report/run identity, source build, experiment configuration, camera and selected layers. Export must not mutate scientific run identity.
3. **Generalize to Workbench view state:** experiment key plus named validated manifest presets, layer selection and view/camera state. Keep scientific manifest/run state separate from camera/UI view state.
4. **Add evidence identity to Workbench links:** include exact repository/source/build SHA and measurement implementation version, without changing old report IDs. Keep this additive and explicit.
5. **Add evidence-state capture/export as a separate capability:** include the current run/report identity, source build, experiment configuration, camera and selected layers. Export must not mutate scientific run identity and should not be auto-triggered by opening a URL.
6. **Only then consider bounded operations:** explicitly named actions with typed arguments, preconditions, idempotency, confirmation policy and audit record. Never use arbitrary URL strings as a command interpreter.

The goal is not to make every button clickable by pretending a URL is a button. It is to make the experiment state declarative, reproducible and navigable so that an agent can use the browser as a reliable research instrument despite restricted pointer interaction.
