# CAVE-001 Inspect — first local browser observation

**Date:** 2026-12-07 (Europe/Warsaw)  
**Route observed:** `http://127.0.0.1:8123/planet-viewer.html?world=CAVE-001`  
**Runtime build identifier:** `PML-CAVE-001-INSPECT-V0`  
**Evidence type:** screenshot + accessibility tree from the Owner-connected local Opera tab  
**Source commit:** not embedded in this runtime view; the page identifies the build/branch family, not a cryptographically verifiable commit SHA.

## 1. Observed result

The local page loaded and drew a WebGL surface. The UI reported `WEBGL2 READY` and displayed the CAVE-001 data/query panels. The screenshot's main viewport was dominated by a close brown surface and showed only a small dark opening near the edge. The Owner independently reports seeing a small cave entrance, and explicitly distinguishes it from a hole through the entire planet. My earlier wording that the cave was not legible as a place was too categorical: one oblique/close screenshot is not enough to conclude that the geometry is wrong. The current issue is **insufficiently controlled camera presentation and insufficient visual evidence across independent views**, not an established missing entrance or through-planet tunnel.

Visible runtime data:
- CAVE-001, revision 1; runtime build ID `PML-CAVE-001-INSPECT-V0`.
- 56 cells per axis; 57³ = 185,193 stored Float64 samples.
- 74,168 mesh triangles.
- Query samples: exterior AIR +0.3334; entrance AIR +0.3033; chamber AIR +1.1305; floor-side AIR +0.1971; below-floor SOLID −0.2412.
- Projection topology: one connected component, Euler characteristic 2, zero boundary edges.
- UI residual: max 0.1705 and RMS 0.00314, currently labelled `wu` (see metric correction below).

The screenshot proves that the page reached a rendering state and that its query UI populated. It does **not** prove that the field/mesh switch was exercised, that the exterior preset works, that navigation back to PLANET-001 works, or that WebGL output is correct from every camera pose. Those interactions were not performed in this capture.

## 2. Camera diagnosis from exact source

This result is explained by the current camera preset:

- The specimen's chamber centre is at radial distance 7.8 wu.
- Chamber radius is 1.4 wu.
- Passage endpoint is at radial distance 10.7 wu.
- Passage radius is 0.5 wu.
- The viewer adapter sets `initialDistance = 3.2` and targets the chamber centre.
- `PlanetVolumeViewport.camera()` places the camera at `target + radialDirection * distance`.

Therefore the default camera is at radial distance **11.0 wu** from the planet centre. It is:
- 3.2 wu from the chamber centre — outside the 1.4-wu chamber;
- 0.3 wu from the passage endpoint — inside the 0.5-wu capsule end region.

The viewer is looking inward from the tunnel mouth, rather than starting inside the chamber. The current `caveView()` is called both on initial boot and by the “Cave chamber” button, so the button repeats the same poor camera pose rather than supplying a different composition.

**Conclusion:** fix the camera presets before changing geometry. Add distinct, deterministic presets for (a) exterior overview, (b) entrance/tunnel inspection, and (c) chamber interior. The chamber preset should place the camera inside the chamber volume, away from the narrow passage wall, with a deliberate off-axis view. The entrance preset should intentionally show the passage. Test their world-space camera positions mathematically before browser review.

## 3. Scientific/UI correction: residual units

`createCavePlanetProjection()` evaluates `abs(analyticTruth.sample(meshVertex))` at each mesh vertex. The source contract explicitly says the composite field is a **signed implicit function, not an exact signed-distance field**.

The displayed `max 0.1705 wu · RMS 0.00314 wu` therefore overstates what the metric means. It is a scalar implicit-function residual, not a demonstrated Euclidean vertex displacement or distance-to-surface bound.

Correct the label to something such as:
- `max |F_truth(v)|`
- `RMS |F_truth(v)|`
- unit: `implicit field units` (or omit physical units entirely).

If geometric displacement is needed later, add a separate, explicitly approximate `|F| / |∇F|` measure only on smooth resolved boundaries, and/or an independent bidirectional surface-distance measurement. Do not silently relabel the existing scalar residual as distance.

## 4. What the current evidence does and does not establish

Established by current browser capture and source:
- The CAVE route loads in the existing Planet Viewer and produces a visible mesh.
- The static query points classify as expected at the five selected locations.
- The sampled specimen and PL mesh are connected through the existing adapter and use the same stored grid snapshot.

Not established:
- Readable cave composition in the default view.
- Agreement of the full rendered surface with the intended cave, beyond the bounded tests already present.
- Browser operation of field/mesh switching and view presets.
- A natural, walkable, sloped cave entrance.
- Character-sized collision/support, gravity quality, or movement.
- Persistent edits, spatial material ownership, or save/load.

A closed one-component genus-zero boundary is expected for a spherical host with a cave opening connected to the outside; it does not by itself prove the entrance is visible or the cave is traversable.

## 5. Initial roadmap — product-first and evidence-gated

### Gate A — make Inspect legible

1. Add three camera presets: Exterior, Entrance, Chamber.
2. Place the Chamber camera in the chamber volume; make the Entrance camera intentionally frame the shaft and opening.
3. Add a small number of world-space reference markers for the five query locations, so the right-hand evidence can be connected to visible positions.
4. Correct the implicit-residual units/labels.
5. Give runtime builds a visible exact source commit identifier; a stable build label alone does not identify a specific tested snapshot.
6. Add a focused browser smoke/evidence path for the route, camera presets, field/mesh switch and return navigation. Static source-string tests are not a substitute.

### Gate B — validate the actual cave shape as a place

Keep the current radial capsule specimen as a deterministic diagnostic control. Do not throw it away. Once Inspect is legible, design a more representative CAVE-001 revision with a non-radial, curved/sloped entrance and a floor that provides a meaningful support path. Preserve the current source and its tests as a baseline.

Pressure-test entrance clearance against a player-sized body, cell resolution, rotated placement, grid phase and stored-field interpolation. Do not choose a universal voxel/cell scale from this one fixture.

### Gate C — establish character support before Presence v1

Measure and declare gravity separately from contact normal and character-up. The current uniform-sphere reference ignores missing cave mass and is not physical truth for the carved specimen. Quantify its local error or declare a gameplay gravity policy explicitly.

Use field-based finite-shape collision/support, not display mesh collision. Do not treat `F / |grad(F)|` as an exact distance. Keep unresolved cell-boundary/CSG cases explicit. Only then implement a minimal deterministic character motor and run the complete exterior → entrance → chamber → exterior path.

### Gate D — first persistent matter operation

Only after the Owner can inhabit the place:
1. apply one bounded excavation operation to authoritative world state;
2. transfer the removed quantity/composition into one uniquely owned material batch;
3. bind ownership to the edited spatial region and its revisions;
4. journal/recover the transaction idempotently;
5. save, reload and reproduce the same world;
6. prove untouched regions and material totals remain unchanged.

The existing `OwnershipLedger` is useful, but it is not yet a spatial field-edit authority by itself.

### Gate E — one simple construction

Use the recovered material in one physically placed construction and persist it. Broader crafting, active matter, residents, infinite terrain and planetary streaming remain downstream.

## 6. Branch consolidation caveat

The branch audit still supports the target of no more than three refs. There are no currently open pull requests in the repository. Seventeen historical refs are ancestors of revival; `research/tournament-0-foundation` is an ancestor of main.

However, `research/track-c-c0` should not be described as “only four commits to reconcile with revival.” It is 4 commits ahead / 2 behind `main`, but a direct comparison against revival reports 23 commits on the Track-C side not contained in revival. The exact unique changes and overlap with main must be inventoried before pruning or porting. Keep it as the temporary third ref. Do not delete it based only on the 4-ahead/2-behind comparison against main.

No source changes or branch deletions are made by this observation record.


## 7. Owner clarification and revised interpretation — 2026-12-07

The Owner clarified the visual observation:
- the opening looked small;
- it did **not** look like a hole through the entire planet;
- the view may have been rotated or framed poorly.

This matches the actual analytic composition. CAVE-001 is a single blind chamber joined to the outside by one short radial capsule passage. The opposite planetary shell remains solid. The opening is intentionally small relative to the body: the default specimen uses passage radius 0.5 wu (diameter 1.0 wu) and planet diameter 20 wu, i.e. 5% of the planetary diameter. A separate truth test now checks that the opposite-side interior shell remains solid and that space beyond the opposite planetary surface is exterior air.

**Correction to the previous assessment:** the captured screenshot does not establish a geometry failure. The camera starts outside the chamber and close to the passage end-cap, looking along the passage axis toward the chamber. The image may be visually unhelpful, but that is not proof of a wrong cave topology. Preserve the current geometry as a single-entry diagnostic fixture until independent named camera views have been inspected.

## 8. Named camera presets — implementation status

The following source changes are committed on `revival/boot-to-planet-v0` after the Owner-tested package commit `224a1c8`:

- `src/core/world/CaveCameraPresets.js` defines deterministic `exterior`, `entrance`, and `chamber` camera poses.
- `src/render/PlanetVolumeViewport.js` accepts a pose and applies those named presets.
- `src/core/world/CavePlanetViewerSpecimen.js` now starts from the entrance approach rather than aiming from the chamber-centre target.
- `planet-viewer.html` exposes three named camera controls.
- `src/planetViewer.js` restores `view=exterior|entrance|chamber` and `mode=field|mesh` from the URL; these settings are directly navigable and the current camera/mode state is exposed through `window.__planetViewer`.
- The query card describes a single blind chamber and one small radial entrance, reports the opening diameter/relative scale, and labels projection residuals as implicit-field residuals rather than geometric distance.
- New focused tests cover camera-pose geometry, the single small entrance, and the direct-link contract.

**Verification status:** these changes have not yet received a new full `npm test`, `npm run check`, or `npm run build` on one exact archive. The earlier 374/374 gate belongs to commit `224a1c8`; it does not transfer to these later source commits. No new camera preset has been captured in the connected browser yet.

## 9. Next browser evidence — no Owner image upload

Once the new exact package gate passes and the Owner starts the local server, use direct URLs rather than asking the Owner to click or upload screenshots:

- `planet-viewer.html?world=CAVE-001&view=exterior&mode=mesh`
- `planet-viewer.html?world=CAVE-001&view=entrance&mode=mesh`
- `planet-viewer.html?world=CAVE-001&view=chamber&mode=mesh`
- repeat the same three views with `mode=field`.

Capture screenshots and accessibility/runtime state from the connected Opera tab. Record exactly which URL, runtime build ID, WebGL status and view preset produced each image. Also verify the return route directly by navigating to `planet-viewer.html`. This verifies the route and page state, but it does not replace Owner acceptance of the experience.

**Decision gate:** only after comparing these views should we decide whether to change the passage orientation, field resolution, mesh projection or cave geometry. Do not enlarge the entrance just to make a screenshot dramatic, and do not convert the blind chamber into a diametric through-hole.

## 10. Separate PLANET and CAVE controls; build provenance

A source review identified that the original first implementation placed the three CAVE camera buttons into the shared HTML control group used by PLANET-001. That risked exposing a CAVE-only “Entrance” button in the normal planet view without a corresponding handler. This was corrected before the next package gate:

- PLANET-001 retains its original `Outside` and `Inside tunnel` buttons in `#planet-view-buttons`.
- CAVE-001 has a separate `#cave-view-buttons` group, hidden by default and shown only when the CAVE route boots.
- CAVE handlers and active-state labels refer only to `cave-view-exterior`, `cave-view-entrance` and `cave-view-chamber`.
- The focused Inspect contract now asserts that both control groups exist and remain isolated.

The build provenance contract is also now explicit:
- `pml-build.json` identifies the last executable-source checkpoint and last test-source checkpoint separately.
- `scripts/build.mjs` copies that manifest into `dist/pml-build.json`.
- The CAVE query card displays shortened source/test SHA values; the full values are on the document root datasets and `window.__planetViewer.buildProvenance`.
- The runtime validates that both SHA values are 40-hex and that the manifest build IDs match the active PLANET/CAVE identities. Missing or invalid provenance is visibly marked unavailable rather than guessed.

Current manifest checkpoints:
- source: `9451d6a743ad15a7a0ce3071af94c1bebfedf643`;
- tests: `9da97ae6909c5793c3505209bb6863fc34f9a4bd`.

These are source identities, **not execution receipts**. The full current package has not yet passed native tests/check/build, and the six new CAVE camera/representation views have not been captured in the connected browser. The older 374/374 gate still applies only to ZIP `224a1c8`.


## 11. Owner's 2e58e9a native result and CAVE link corrections — 2026-12-07

The Owner ran archive `2e58e9aef4bb520db1e6ed0508c2f0d57f4e79ae`:
- `npm test`: 380/381 passed; the sole failure was a stale residual-unit assertion;
- `npm run check`: 233 JavaScript modules, PASS;
- `npm run build`: PASS.

The source returned the correct non-distance residual label; one test retained the previous value. The same test compared a scalar implicit residual with `cellSize`, which was dimensionally invalid. It now uses fixed scalar-field bounds for this specific fixture, independent of world-space cell size.

Subsequent code additions:
- Exterior camera position follows the cave radial direction, including rotated placements.
- Custom orbit/pan/zoom state is shareable with a validated `cameraVersion=1` payload.
- The CAVE query card displays a live share URL.
- Direct `mode=field` boot now labels the view as the stored trilinear zero-set immediately, rather than initially displaying the mesh label.
- Tests enforce custom camera round-trip, invalid URL rejection and first-load mode labeling.

Current manifest: source `1e9c158bb80f12c8230899cb86c39e54d04ff311`; tests `743945c47119b3c96daaeb6ef4dff1fe2f485904`.

The repairs are **committed but unverified by a full native package gate**. The next exact archive must pass all three native commands before the server starts. No new named-view screenshot matrix has yet been captured.


## 12. Capability-discoverable CAVE camera states — 2026-12-07

The CAVE agent link contract now advertises `world`, `view`, `mode`, `cameraVersion`, and `camera`. An agent can open one of three named presets or a versioned custom orbit pose from a direct link. The visible share link keeps camera and representation together. The capability map and its self-validation test were updated together.

Current manifest: source `1e9c158bb80f12c8230899cb86c39e54d04ff311`; test source `743945c47119b3c96daaeb6ef4dff1fe2f485904`. These are identities, not execution receipts.


## 13. Off-axis chamber inspection frame

The chamber preset previously looked exactly along the entrance axis. Although it put the camera inside the chamber, that composition could still make the room look like an extension of the shaft. It now uses a deliberate lateral offset of 0.65 wu and an axial offset of 0.35 wu from the chamber centre, looking toward a point 0.90 wu along the entrance direction. Both camera and target remain inside the chamber. A regression test requires this off-axis separation. This is a presentation correction, not a geometry or sampling change.


## 14. Chamber view must remain off-axis under rotation

The Chamber preset is checked against six representative radial directions, including north/south world-up alignment. The camera and target must remain inside the chamber, the camera must be laterally displaced from the shaft axis by more than 0.5 wu, and its forward direction must still point toward the entrance. The test guards against a camera that appears correct only in the default orientation.

The capability map also advertises named and custom camera URL parameters (world, view, mode, cameraVersion, camera). The latest source/test manifest values are 93b076f4445246717ff7c7e3aa6db830a6067ab9 and 256959740344c247e7c787b17c25747236e9ed90. These are identities, not execution evidence.


## 15. Build provenance consistency test

The capability self-test now compares the source/test SHA values in agent-capabilities.json against pml-build.json, and checks that repository and branch identities agree. This converts the previously manual manifest-sync task into a regression assertion. Latest test-source checkpoint: 256959740344c247e7c787b17c25747236e9ed90.

## 16. Owner package pass and six-state Opera audit — 2026-12-07

### Exact native package evidence

The Owner ran ZIP `e381b808e870ca3c965cb86356537762fcf8c88b` in Windows PowerShell 5.1:

- `npm test`: **384/384 PASS**, zero failures.
- `npm run check`: **233 JavaScript modules**, PASS.
- `npm run build`: PASS.
- `npm run serve`: started at `http://127.0.0.1:8123/`.

These results apply only to that exact archive. The source and test corrections below were committed afterward and still require their own full native gate.

### Six direct routes observed in connected local Opera

Runtime build: `PML-CAVE-001-INSPECT-V0`; source checkpoint shown in UI: `93b076f4445246717ff7c7e3aa6db830a6067ab9`; test checkpoint: `5897729431415707b05807888b3f5110bdd96713`. WebGL2 reported ready on the inspected routes.

| View | Representation | Browser observation |
|---|---|---|
| Exterior | Field | Planet rendered; small opening visible |
| Entrance | Field | Passage mouth visible; tight but recognizable |
| Chamber | Field | Cave void/wall rendered, but the spatial composition was difficult to interpret |
| Exterior | Mesh | Planet rendered; entrance was only a small notch near the silhouette and poorly legible |
| Entrance | Mesh | Oversized surface close-up; entrance was near the canvas edge |
| Chamber | Mesh | Fully black canvas on repeated screenshots, despite `WEBGL2 READY` and the correct Chamber label |

The normal return route `/planet-viewer.html` was also opened. PLANET-001 restored its original `Outside` and `Inside tunnel` controls plus Presence; no CAVE camera controls leaked into it.

The Opera connector supplied screenshots and the accessibility tree. It did not supply console/network logs, so no claim is made that the browser console or asset requests were clean. These observations are not Owner product acceptance.

### Confirmed custom-camera boot defect

A valid `cameraVersion=1&camera=...` direct link was loaded in Opera. The page rewrote the URL to a named `view=` preset, and the custom-camera label was absent.

Source inspection found the cause in `src/planetViewer.js`: the CAVE boot path restored the requested custom camera, then a later unconditional `setCaveView(requestedView)` call applied a named preset and serialized it back into the URL.

The duplicate late initialization was removed in commit `e30720b4b0a4e588f13700e71b09ba902e92727a`. The Inspect contract test now asserts that the custom restore flow is not followed by another default-preset call. This fix is committed but not yet natively or visually reverified.

### Chamber camera revision — presentation only

The intermediate target offset of 0.45 wu described in earlier session notes has been superseded. The current final target uses a 0.65-wu lateral offset, matching the camera's lateral track; the current tests require a clearance margin greater than 0.10 wu beyond the passage radius.


The earlier Chamber target lay exactly on the radial passage axis. This made the centre sight line look down the open passage rather than toward a chamber wall, a poor composition for an interior Mesh view.

The preset was revised in `src/core/world/CaveCameraPresets.js`, final camera commit `04873017dc66fefcdaff441faa86163c1795efc8`:

- Camera remains 0.35 wu behind the chamber centre along the radial axis and 0.65 wu laterally offset.
- Target is now 0.65 wu toward the entrance and 0.65 wu laterally offset to the same side, parallel to the camera's lateral track.
- Camera and target both remain inside the 1.4-wu chamber.
- The centre sight line stays 0.65 wu from the passage axis, 0.15 wu outside the passage radius. The extended ray intersects the chamber sphere wall beyond the target.

The eight camera tests still cover six radial orientations, including the vertical poles. Their contract now includes both passage-axis clearance and an actual forward intersection with the chamber boundary. Latest test-source checkpoint: `73ee571328d90ec68373f82736cb700b767443c8`.

This is a camera/presentation change only. It does not alter analytic truth, stored field samples, mesh generation, entrance diameter or topology. **The black Chamber Mesh screenshot remains a historical observed failure until the revised preset is loaded and captured in a fresh browser session.**

### Current next gate

The current manifest and capability map are aligned:
- source: `04873017dc66fefcdaff441faa86163c1795efc8`;
- tests: `73ee571328d90ec68373f82736cb700b767443c8`.

The exact resulting archive must pass `npm test`, `npm run check` and `npm run build`. Only then should its server replace the e381b server and the browser matrix be repeated, including:

1. all six named view/representation routes;
2. custom camera URL load, visible `CUSTOM CAVE CAMERA` label, and preservation of the same encoded pose;
3. return to PLANET-001 with the legacy controls intact;
4. comparison of Mesh and Field at the entrance and chamber.

Do not change CAVE truth geometry to compensate for these view defects. Entrance Mesh framing remains a separate unresolved issue.

## 17. Final native gate on d590cc and second Opera matrix — 2026-12-07

### Exact Owner package gate

The Owner ran the exact archive `d590cc02f6d20922dfd6366f363b862299c90281` in Windows PowerShell 5.1:

- `npm test`: **384/384 PASS**, zero failures, zero skipped.
- `npm run check`: **233 JavaScript modules**, PASS.
- `npm run build`: PASS.
- `npm run serve`: started at `http://127.0.0.1:8123/`.

Runtime and manifest identities shown by the page:
- source: `04873017dc66fefcdaff441faa86163c1795efc8`;
- tests: `73ee571328d90ec68373f82736cb700b767443c8`.

This is a full native package PASS. It is not a browser-rendering or Owner product acceptance.

### Latest six-state Opera matrix

All six direct `view × mode` URLs were reopened from the new package. The browser reported `WEBGL2 READY` and the correct route/mode labels.

| View | Representation | Result |
|---|---|---|
| Exterior | Field | Planet rendered; small entrance visible |
| Entrance | Field | Passage mouth visible |
| Chamber | Field | Cavity-like dark region and surrounding field shading rendered, but the interior is not yet a clearly interpretable space |
| Exterior | Mesh | Planet mesh rendered; entrance remains a small, poorly legible notch near the silhouette |
| Entrance | Mesh | A large close-up of the planetary surface dominates; the opening stays near the canvas edge |
| Chamber | Mesh | **Entire canvas black**, including on repeated captures and on a custom URL reproducing the preset camera pose |

The normal return route was checked again on this package. `/planet-viewer.html` restored PLANET-001, its original `Outside` / `Inside tunnel` controls and Presence. No Chamber CAVE controls leaked into it.

### Custom camera URL restoration — now browser-verified

A valid `cameraVersion=1&camera=...` link was opened on the d590cc runtime. The page displayed `CUSTOM CAVE CAMERA · WORLD SPACE`; the share link named the custom camera; and the address retained `cameraVersion=1` plus all six encoded orbit values. The previous defect that rewrote custom camera state to a named preset is fixed.

This proves the URL state is loaded and retained. It does **not** prove the resulting camera pose is visually useful. Several custom interior Mesh poses still rendered black or only partial wall fragments.

### Independent CPU geometry/render-frustum replay

To avoid attributing the black image to missing geometry without evidence, the default stored grid and fixed six-tetrahedron projection were independently reconstructed in Python from the committed specimen, grid and mesher contracts.

- The reconstruction produced **74,168 triangles**, exactly matching the runtime-reported count.
- A two-sided ray/triangle test found the Chamber preset's central ray intersecting the reconstructed mesh at approximately **1.693 wu** (second intersection at 2.492 wu).
- A CPU replay of the current view/projection matrix maps that first hit to approximately `NDC=(0, 0, 0.965)`: the centre of the image and inside the nominal clip volume.
- Additional centre rays from tested custom interior poses also intersected the reconstructed mesh within the clip volume.

This is strong evidence that the global projection contains triangles where the camera should see a surface, and that the nominal CPU camera geometry places a hit in the frustum. It is **not** a GPU draw-call test, not a readback from Opera, and not proof that the actual runtime uniforms/state equal the CPU replay. The actual browser output remains black. The discrepancy is unresolved.

### Revised diagnosis and next investigation

The earlier hypothesis — Chamber merely looked down the passage because its target was on the passage axis — was insufficient. The final preset moved the sight line off the passage axis, and its tests now require passage clearance plus a forward chamber-wall intersection. Yet the browser still shows black Mesh.

Do not continue changing the camera offset or the cave geometry blindly. The current evidence points to an unresolved mismatch between:
1. the camera state/matrix used at runtime;
2. the mesh buffer and WebGL draw state;
3. the CPU-reconstructed geometry and the pixels actually produced by Opera.

The next diagnostic unit should expose or inspect the **actual runtime** camera position/forward/up, view-projection matrix, mesh vertex count, clip state and `gl.getError()` immediately before/after `drawMesh`. It should also verify that the central ray derived from the runtime matrix intersects the same uploaded mesh and that the draw is not rejected by stale VAO, depth or culling state. Console/network/WebGL error logs were not available through the current Opera connector surface.

**Do not change analytic truth, passage radius, grid resolution, meshing algorithm or material interpretation until that render-path discrepancy is isolated.** The Mesh remains a disposable projection, not matter authority.

### Current acceptance status

- Native test/check/build gate: **PASS on d590cc**.
- Custom camera URL restore: **browser-verified**.
- PLANET-001 return/control isolation: **browser-verified**.
- Exterior/Entrance Field: **rendered**.
- Chamber Field: **partial; spatial interpretation insufficient**.
- Exterior Mesh: **partial; entrance insufficiently legible**.
- Entrance Mesh: **visual fail; poor framing**.
- Chamber Mesh: **render fail; black canvas**.
- Owner product acceptance: **not assessed**.

The CAVE Inspect visual gate remains open. This package is a verified research snapshot, not an accepted cave experience.

## 18. Opt-in WebGL draw diagnostics committed — native gate pending

### Why this instrumentation exists

The d590cc native gate passed, and the Opera camera/route audit still reproduced a fully black Chamber Mesh canvas. An independent CPU reconstruction produced the same 74,168 triangles as the runtime and found centre-ray mesh intersections inside the nominal clip volume. That does not reveal what the GPU actually received or how WebGL processed it.

The camera-only hypothesis is insufficient. The next step is to inspect the real draw call before changing world geometry or meshing.

### Diagnostic route

The current branch now supports an opt-in panel on CAVE-001:

```text
/planet-viewer.html?world=CAVE-001&view=chamber&mode=mesh&renderDebug=1
```

The panel is hidden by default. GL state queries and error drains are also disabled in the default rendering path; only the explicit `renderDebug=1` flag enables them. It does not change analytic truth, stored samples, mesh generation, material semantics or camera presets. The source change is diagnostic-only.

### Captured runtime evidence

The panel reads the snapshot captured immediately around the actual `drawMesh` call:

- Camera position, target, forward/right/up, yaw, pitch and orbit distance.
- CPU view-projection matrix and the matrix read back from the active shader uniform, plus a tolerance comparison.
- Render dimensions, aspect ratio, near/far clipping planes and device pixel ratio.
- A debug-only 3×3 centre framebuffer RGBA patch readback immediately after the draw, including all nine pixel samples and the exact centre sample.
- Runtime triangle/vertex counts, expected vertex count, uploaded mesh-buffer byte size and expected CPU buffer size.
- Position/normal attribute locations, enabled state, size, type, stride, normalization, bound-buffer identity and pointer offset.
- Current program identity; default VAO state; depth test/function/write; culling/front-face; scissor/blend; color mask; viewport and framebuffer binding.
- CPU clipping settings and shader clip-uniform values.
- A debug-only **3×3 centre framebuffer RGBA readback**, including the exact centre sample and all nine pixels, immediately after the draw call.
- Separate `gl.getError()` results before frame setup, before draw, after draw setup/attribute/uniform inspection, after `drawArrays`, after `readPixels`, after attribute cleanup and after the frame's remaining render work.

The diagnostic code records errors at each boundary instead of discarding them silently. The snapshot is also available from `window.__planetViewer.getCameraDiagnostics().renderDiagnostics`, but the visible panel is the primary inspection route because the connected Opera tool cannot execute arbitrary page JavaScript from this chat.

### Exact code/test checkpoints

- `src/render/PlanetVolumeViewport.js` final diagnostic checkpoint: `d57ab3e7b859a66b8536f6f7de7f8dd340f03aa0` (diagnostic polling and framebuffer readback are opt-in).
- `src/planetViewer.js`: `a12b6bfa9c3f3f7e17e9d7e7785ae03041f9a6bf` (diagnostics enabled before camera/mode restore only when requested).
- `planet-viewer.html`: `f42cfda2fdb3b9994b18197d9f80dca57a3cfc76`.
- `src/styles/planet-viewer.css`: `bf59866167208ec76834e7e32bb5459770f0f2e1`.
- `tests/cave-planet-inspect-contract.test.js`: `f2345738ff2c461e442cde3168d96ee689d49852` (corrected variable-name assertion).
- `pml-build.json` source/test checkpoint fields and `agent-capabilities.json` build provenance are synchronized to the final IDs above.

These identities indicate committed content only. **The diagnostic source/test package has not yet passed a new native gate and has not been run in Opera.** The previous 384/384, 233-module check and build PASS belong to exact archive d590cc and do not transfer to this new source/test snapshot.

### Next verification

1. Package the current `revival/boot-to-planet-v0` HEAD as one exact ZIP.
2. On that exact archive run `npm test`, `npm run check`, `npm run build`.
3. If all pass, start that extracted package's server. The currently running d590cc server must be stopped first with Ctrl+C; it occupies port 8123.
4. Open the diagnostic route above in the connected local Opera and inspect the visible JSON-like readout.
5. Compare reported camera/matrix, buffer/attributes, GL state and error stages. Use those observations to identify the first failing boundary. Do not patch based on intuition if the readout identifies a concrete failing stage.
6. Re-test the regular six-state matrix after the specific renderer correction.

The diagnostic panel is temporary research tooling. Keep it hidden by default and remove it only after the actual discrepancy is understood and a regression guard replaces the exploratory readout.

## 19. First Owner native attempt of diagnostic package — one test assertion failed

The Owner ran exact archive `c72ec70ac4235239e6268e9ceba74ff0a2421143`:
- `npm test`: **383 passed, 1 failed, 384 total**;
- `npm run check`: **233 JavaScript modules, PASS**;
- `npm run build`: **PASS**.

The only failure was the CAVE Inspect static contract assertion at `tests/cave-planet-inspect-contract.test.js:48`. It expected the source text `renderDebugEnabled=caveUrlParams.get('renderDebug')==='1'`, but the actual source uses `renderDiagnosticsEnabled`. This was an incorrect test expectation introduced by the diagnostic work; it does not demonstrate a runtime renderer failure.

The test now checks the actual implementation name in commit `f2345738ff2c461e442cde3168d96ee689d49852`. A cross-file static audit replayed all 74 literal `.includes()` assertions in the focused CAVE Inspect contract against the current branch files: **74/74 matched**. The capability self-validation still reports two authored cases, and the camera test count remains eight.

This is static consistency evidence only. It is not a rerun of `npm test`. The corrected package still needs an exact native `npm test`, `npm run check`, `npm run build` gate before server startup or browser inspection. The previous fully passing package is d590cc (384/384).


## 20. Owner gate on 8f335, live draw diagnostics and mesh-packing root cause — 2026-12-07

### Exact Owner native gate

The Owner ran exact archive `8f3352023b87a87e8fe59f52119de4516a6c98fa` in Windows PowerShell 5.1:
- `npm test`: **384/384 PASS**;
- `npm run check`: **233 JavaScript modules**, PASS;
- `npm run build`: PASS;
- `npm run serve`: started at `127.0.0.1:8123`.

This supersedes the earlier statement that the corrected diagnostic package had not received a full native run. It does not validate any subsequent source patch.

### Live Opera observations

The agent navigated directly to:
`/planet-viewer.html?world=CAVE-001&view=chamber&mode=mesh&renderDebug=1`

Runtime identity matched source `d57ab3e7b859a66b8536f6f7de7f8dd340f03aa0` and tests `f2345738ff2c461e442cde3168d96ee689d49852`. WebGL2 was ready on NVIDIA GeForce GTX 1080.

The diagnostic panel showed matching CPU/shader camera matrices, exact expected draw count and buffer byte length, active correctly bound position/normal attributes, valid depth/colour/viewport/framebuffer state, disabled clipping/culling/scissor/blend, and no GL errors. Nevertheless, all nine pixels in the centre readback were `[3,5,7,255]`, equal to the clear colour. The full screenshot remained black.

The same Chamber camera in `mode=field` rendered the stored trilinear field and a dark cavity region. The Field composition is not yet a spatially accepted room, but it proves that the camera pose itself can display the scene through the field renderer.

### Root cause in CPU-side buffer packing

`buildMeshData()` allocated 18 floats per source triangle. Its inner loop wrote 18 floats while incrementing `j`; the outer loop then incremented `j` by a further 18. Each next source triangle therefore began 36 floats after the previous start. The buffer retained its expected total length, but half of its slots were left zero-filled and the latter half of source triangles were written beyond the typed-array boundary. `drawArrays` still submitted all declared vertices, producing alternating valid and degenerate triangles.

This defect predates the diagnostic instrumentation and is present in the previously Owner-tested d590cc implementation. The passing suite did not inspect the actual packed vertex sequence; it verified mesh extraction/topology and buffer size, not the contents after CPU interleaving.

### Narrow repair and acceptance gate

The working branch now advances the output cursor only through the three vertex writes. A focused regression test checks every unpacked source position in order, exact packed triangle count, finite data and consistent unit face normals.

Do not change CAVE analytic truth, passage radius, grid resolution, Marching Tetrahedra, camera offsets or material semantics to compensate. Re-run the exact current branch archive through `npm test`, `npm run check`, `npm run build`. After a clean gate, reopen the same Chamber + Mesh diagnostic URL. The required runtime effect is visible mesh pixels and a centre readback that is no longer uniformly the clear colour. Only then repeat the six-state matrix.


## 21. e418 mesh-packing fix: live render restored; six-state presentation still under review — 2026-12-07

### Native attempt

Exact archive `e418f586a98121789b7f8ef5a902a9b581c410d4` produced:
- `npm test`: 384/385; one failure in `tests/agent-capabilities.test.js:113`;
- the new buffer-order regression itself passed;
- `npm run check`: 233 modules, PASS;
- `npm run build`: PASS;
- local server started.

The sole failure was a stable capability-map metadata assertion. The previous update changed `buildProvenance.validation`; restore its exact value `manifest present; native execution status remains separate`. Do not loosen the test.

### Chamber Mesh post-fix readback

Opera runtime identity: source `de1626b6880064451cd46f6c1763708d74e0c5b3`, tests `2c04c6c19225b8db0416f585605a9910e91f13e8`. WebGL2 READY on NVIDIA GeForce GTX 1080. The debug panel shows a matching CPU/shader camera matrix, 74,168 triangles, 222,504 vertices, 5,340,096 buffer bytes, valid attributes and GL state, and no GL errors. All nine centre framebuffer samples are `[85,63,40,255]` rather than the clear colour. The screenshot shows the mesh around the chamber opening.

**The black-canvas defect is resolved on e418.** Do not confuse this with acceptance of the chamber's visual composition.

### Full six-state visual matrix

| View | Mesh | Field |
|---|---|---|
| Exterior | Rendered; entrance still a small, faceted patch | Rendered; opening visible |
| Entrance | Rendered; close framing and strong faceting remain | Rendered; passage mouth visible |
| Chamber | Rendered; opening/surface visible, room composition still close | Rendered; dark cavity region visible, room not yet clearly legible |

All six routes were loaded directly by URL through Opera; screenshots and the visible runtime tree were read without Owner clicks or image uploads. Owner product acceptance remains not assessed.

### Next decision

First restore the stable capability-map validation literal and obtain a clean native test/check/build gate on the new exact package. After that, continue presentation work as separate bounded problems:
1. Chamber should communicate a room and its relation to the entrance, without altering analytic truth.
2. Entrance should frame the passage mouth and enough surrounding context to understand scale.
3. Exterior should make the one small opening discoverable without exaggerating its size.

Do not change CAVE geometry, sample resolution or meshing algorithm to compensate for camera composition.


## 22. Native-gate metadata invariant restored — 2026-12-07

The e418 native attempt's sole failure was `tests/agent-capabilities.test.js:113`: `buildProvenance.validation` had been changed from its stable contract literal. Commit `3dd6f018de12b0225bf73baa6a824df70c83b90d` restores `manifest present; native execution status remains separate` without modifying or weakening the test.

The e418 renderer fix remains browser-effect-confirmed; its new buffer-order regression passed. The full native gate for current HEAD `3dd6f018de12b0225bf73baa6a824df70c83b90d` is still pending. The next Owner package must be built from this exact commit, then pass `npm test`, `npm run check`, and `npm run build` before it replaces the currently running e418 server.


## 23. Owner gate dd72 and six-state visual review — 2026-12-07

### Exact Owner package gate

The Owner ran archive `dd72e624c305bd091523bdd3a4ff9e7c0b6aa93e` in Windows PowerShell 5.1:
- `npm test`: **385/385 PASS**;
- `npm run check`: **233 JavaScript modules**, PASS;
- `npm run build`: PASS;
- `npm run serve`: started at `127.0.0.1:8123`.

This gate supersedes the earlier statement that the renderer correction still needed its own full native run. It does not cover later camera commits.

### Six-state Opera review

All six direct URL states were opened on exact dd72 and their screenshots inspected:
- Exterior + Field: whole stored-field planet is visible; the single opening is small but discoverable.
- Exterior + Mesh: whole mesh planet is visible; the entrance remains a small faceted patch.
- Entrance + Field: the radial mouth and passage interior are visible, but the straight-on camera gives limited shell context.
- Entrance + Mesh: the mouth is visible, but the straight-on view reads as strongly faceted local patches.
- Chamber + Field: the interior wall and dark passage opening render; the room volume is not yet legible.
- Chamber + Mesh: the mesh around the opening renders; the composition is still too close to communicate the chamber as a room.

Runtime identity matched `PML-CAVE-001-INSPECT-V0`, source `de1626b6880064451cd46f6c1763708d74e0c5b3`, tests `2c04c6c19225b8db0416f585605a9910e91f13e8`. WebGL2 was READY on NVIDIA GeForce GTX 1080 / ANGLE / Direct3D11.

The Chamber + Mesh diagnostic readout recorded 74,168 triangles, 222,504 vertices, 5,340,096 buffer bytes, matching CPU/shader matrix, centre framebuffer pixel `[85,63,40,255]`, and no GL errors. The former black-canvas defect is resolved. This is not Owner product acceptance.

### Oblique Entrance camera experiment and source patch

A custom `cameraVersion=1` URL with camera state
`0.8677719093670234,0.26755362593981413,3.296209944769904,4.178571428571428,2.7857142857142856,8.357142857142856`
was opened in Opera. Its screenshot showed more surrounding shell context and a more readable mouth than the straight-on Entrance Mesh preset. It was promoted into the named Entrance preset as a 1.25 wu tangent camera offset in source commit `bb94f9a4fe49cdc9e49b7347abf65c720d93e6c7`.

Test commit `d07b6790980835707cf7441f5e80741f2c5627f5` adds a six-orientation regression: the approach must remain outside the planet, target inside it, and its segment must cross the shell within one quarter of the passage radius from the radial axis. This new source/test pair is **not** included in Owner archive dd72 and needs a fresh exact-package native gate and browser verification.

A separate custom Chamber pose was tested and did not improve the spatial reading; it was not promoted. Do not force a new Chamber preset without a better presentation hypothesis.

### Next gate

Resolve the live branch HEAD immediately before packaging. Run `npm test`, `npm run check`, `npm run build` on that exact archive. Keep the currently running dd72 server until all three pass. Then replace it and verify Entrance + Field/Mesh first, followed by the six-state matrix. Preserve CAVE truth, grid resolution, passage radius and meshing method.
