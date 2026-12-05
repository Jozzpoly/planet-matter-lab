# Session — PLANET-001 live browser QA and shader precision correction

**Date:** 2026-12-05 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Source HEAD after changes:** `223b06b8ee188dc69437d5bf95c946b379f6bb3b`  
**Local browser target:** `http://127.0.0.1:8123`

## 1. Live browser observations

The Owner started the local server and opened PLANET-001. The connected Opera session and Chrome browser session both exposed the same page at:

`http://127.0.0.1:8123/planet-viewer.html`

### Opera

- The page HTML, controls, evidence panels and canvas are present in the accessibility tree.
- The renderer status reads `WEBGL2 INITIALIZATION FAILED`.
- The fallback reports: `ERROR: 0:6: 'sampler3D' : No precision specified`.
- The frame status remains `BUILDING STORED FIELD…`.
- Mesh triangle and derived section counters remain blank.

### Chrome

- The same route and page structure load.
- The same `WEBGL2 INITIALIZATION FAILED` status and exact GLSL error are exposed.
- Mesh/section counters and read-only probe values remain uninitialized.

This is a renderer initialization failure, not a local-server or route-loading failure. The browser did reach WebGL shader compilation; the error is in the fragment shader source.

No pointer, camera, clipping, selector or probe interaction is recorded as passed. `planetViewer.js` catches the constructor error and rethrows it; statements that populate statistics and register the UI event handlers occur after that rethrow and are therefore not executed. The visible controls are static HTML in this failing state, not working controls.

To distinguish a stale browser response from an old local source tree, the renderer file was also opened directly from the server with a unique cache-busting query parameter: `http://127.0.0.1:8123/src/render/PlanetVolumeViewport.js?cacheBust=20261205-planet-shader-audit`. The response still contained `uniform sampler3D uField;` and did not contain `precision highp sampler3D;`. This confirms that the files currently served from the Owner's local server are the pre-fix source, rather than only the already-open viewer tab showing a cached response.

### Workbench

The root route `http://127.0.0.1:8123/` was opened in Opera. It renders and exposes 15 registered experiment descriptors. The active GEO-001 initial state shows `RUN INTEGRITY: Pass`, `CANDIDATE SIGNAL: Neutral` and three completed scenario steps.

This is initial-render evidence only. No Workbench control interactions or fresh GEO-001 rerun were performed. The root route was not separately opened in Chrome during this check.

## 2. Source diagnosis

Exact source inspected on `revival/boot-to-planet-v0`:

- `src/render/PlanetVolumeViewport.js`
- `src/planetViewer.js`

Both fragment shaders that read the 3D field declared `uniform sampler3D uField;` without a default precision declaration:

- `RAY_FRAGMENT` — the first program compiled during renderer construction; its compile failure is the observed error.
- `CAP_FRAGMENT` — had the same missing sampler precision and would have been a second latent shader compile failure after the first was corrected.

The ordinary `precision highp float;` and `precision highp int;` declarations do not supply a precision default for `sampler3D` in GLSL ES. The Khronos GLSL ES 3.00 specification explicitly lists `sampler3D` among types with no default precision, and ANGLE has a dedicated `NoPrecisionSampler3D` validation test that expects this exact compiler error. The targeted correction adds `precision highp sampler3D;` to both fragment shaders. References: [Khronos GLSL ES 3.00, §4.5.4](https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf) · [ANGLE GLSLValidationTest.cpp — NoPrecisionSampler3D](https://chromium.googlesource.com/angle/angle/+/2cfdd6153dcf195b37af12e639c5f197462b6fdb/src/tests/gl_tests/GLSLValidationTest.cpp).

**Verification-method finding:** the earlier Mesa 25.0.7 / llvmpipe harness used native OpenGL 4.5 Compatibility Profile. It was useful software-rendering evidence, but it was not a browser WebGL2/GLSL ES compile gate. Its successful shader run therefore could not establish WebGL2 shader compatibility. Keep native OpenGL rendering evidence and actual WebGL2 compilation as separate verification classes.

## 3. Source changes committed

1. **Renderer correction** — commit `fcbf8d28116d3ccafa0b6e7c4f54e161e8dbe59a`  
   File: `src/render/PlanetVolumeViewport.js`  
   Added explicit high precision for the 3D sampler in both affected fragment shaders.

2. **Regression guard** — final test commit `223b06b8ee188dc69437d5bf95c946b379f6bb3b`  
   File: `tests/planet-volume-shader-contract.test.js`  
   Checks that every fragment shader sampling `sampler3D` declares sampler precision and retains the expected `uField` binding.

Both writes targeted `revival/boot-to-planet-v0`. `main` was not modified.

## 4. Verification ledger

| Evidence | Result | Scope |
|---|---|---|
| Opera, current Owner-local files | **FAIL** | WebGL2 shader compilation; exact sampler precision error |
| Chrome, current Owner-local files | **FAIL** | Same page and same shader error |
| Cache-busted local renderer source response | **FAIL / stale source confirmed** | Server still returns sampler declaration without its precision default |
| Opera, Workbench root | **Loaded** | Initial rendering and 15-entry registry only |
| Post-fix GitHub source inspection | **PASS** | Both sampler-using fragments contain the precision declaration |
| Regression-test source pattern inspection | **PASS** | The test patterns are correctly escaped and identify the intended shader blocks |
| Native Node test suite | **Not run** | No claim of `npm test` pass |
| `npm run check` / `npm run build` | **Not run** | No claim of repository check/build pass |
| Opera/Chrome after the source fix | **Not run** | The currently running local server still serves the Owner's pre-fix local files; a GitHub commit does not update that folder |
| Owner acceptance | **Pending** | No post-fix Owner retest |

The post-fix source check was performed against fetched branch contents in an isolated JavaScript inspection. It is not a native Node test run and does not compile the GLSL in the Owner's browser.

## 5. Next gate

Do not mark PLANET-001 fixed or browser-verified yet. The required next evidence is a synchronized copy of the exact branch revision above, followed by:

1. native focused test plus full `npm test`, `npm run check` and `npm run build`;
2. fresh Opera and Chrome loads of the resulting files;
3. confirmation that renderer status becomes `WEBGL2 READY` (or an explicitly identified software-backend status), mesh triangles and section counters populate, and no fallback error remains;
4. only then test Outside/Inside tunnel, orbit, pan, zoom, clipping, both half-spaces, surface source selection, sample overlay and click probe.

Do not infer that the old browser failure persists in the patched source, but equally do not call the correction successful until it is compiled and exercised in a browser.

## 6. Deeper specimen limits from source inspection

These are not new failures in the analytic specimen. They define what PLANET-001 currently does and does not establish.

- The viewer creates one `40³` cell grid, one `offsetFractions: [0, 0, 0]` phase and one fixed axis-aligned sphere/tunnel scenario. The core factory permits other offsets/resolutions, but the current page does not expose a phase or resolution sweep.
- With radius 10 wu and five padding cells, `cellSize = 20 / 30 ≈ 0.6667 wu`. The tunnel radius is two cell widths, so its diameter is four cells. This is an inspectable demonstration, not a feature-size robustness guarantee. Existing TOP phase/resolution studies remain the stronger source of topology pressure evidence.
- The CPU probe computes the trilinear value from the original Float64 corner samples. The GPU viewer creates a Float32 copy, uploads it as an R32F 3D texture and evaluates that copy in the raymarch shader. The probe reports per-corner and nearest-vertex Float32 conversion deltas, but not the trilinearly interpolated value of the Float32 copy at the picked point. Consequently the displayed F64 probe value and the GPU's rendered field are closely related but are not numerically identical by contract.
- The three surface modes are analytic truth, GPU Float32 trilinear field, and a Float32 triangle projection. The clipping cap and CPU section traces are still derived from the stored CPU field/mesh; changing surface mode does not change the cap's source.
- The X clipping plane changes the view and draws a cap. It does not subtract matter, create a persistent edit, transfer ownership, or conserve/extract material.
- There is no adaptive LOD, chunk streaming, global precision/rebasing test, material composition, physical response or save/load lifecycle in this specimen.

Follow-up evidence should therefore add a visible GPU-copy interpolation delta at a picked point, then phase/resolution and rotated-equivalence sweeps on identical world-space tunnel/feature sizes. Keep these separate from the current shader-initialization repair.



## 7. Owner-local hotfix package prepared and independently exercised

A small Windows-friendly overlay package is prepared outside the repository as a conversation attachment:

- ZIP: `PML_PLANET001_HOTFIX_2026-12-05.zip`
- SHA-256: `d375daf316bfa6e527b20a88fa40f8f63ffd31cdf282eac0bc816e202dc024d1`
- It contains `Apply-Hotfix.bat`, `Apply-Hotfix.mjs`, and `README.txt`.
- The script expects to be extracted as a subfolder directly inside the Owner's Planet Matter Lab project root.
- It verifies `package.json` identifies `planet-matter-lab`, checks that the renderer contains exactly the expected RAY/CAP sampler fragments, backs up the old renderer, inserts only the two precision declarations, installs the regression test and runs that focused test.
- It requires Node >=22.12.0. It is idempotent and refuses unexpected/mixed source states. It does not change server code, package.json, main, or GitHub.
- The project's static server accepts GET/HEAD only and reads current files from disk. No server restart is required after patching; a hard page refresh is sufficient.

**Package self-test:** on a synthetic, isolated project fixture under Node v22.16.0, first apply passed the focused regression 1/1; second apply detected the already-patched state and passed 1/1; a negative control with the RAY precision declaration removed failed as expected. This verifies the overlay logic and its focused contract test against representative shader blocks. It does not run the script against the Owner's checkout, does not compile WebGL GLSL, and does not replace full repository tests/check/build or browser QA.

**Owner-local state remains old:** the earlier cache-busted Opera request confirmed the running server's source file did not yet contain the fix. No local files were modified from this session. The package is a prepared delivery so the Owner can apply it without manually editing source or restarting the server.


## 8. Post-hotfix live browser verification — renderer now initializes

**Date/time:** 2026-12-05, approximately 20:30 Europe/Warsaw  
**Local route:** `http://127.0.0.1:8123/planet-viewer.html`

### Opera

Opened a fresh route with a cache-busting query. The visible page and screenshot show a rendered sphere-plus-through-tunnel specimen; the header reads `WEBGL2 READY` with the green status indicator. The accessibility tree reports:

- `41³ FLOAT64 SAMPLES`;
- `25,072 TRIANGLES`;
- `269 KiB GPU COPY`;
- `2 contours` for analytic truth;
- `128 segments` for the stored trilinear section;
- `449 segments` for the mesh-plane intersection;
- `viewerState` is implied ready by the populated status/statistics path; no initialization fallback is exposed in the Opera tree.

A direct, cache-busted read of `src/render/PlanetVolumeViewport.js` from the same local server confirms exactly two `precision highp sampler3D;` declarations.

### Chrome

The already-open Chrome route was read after the Owner's update. It reports `WEBGL2 READY` and contains the same populated specimen counts and section metrics: 25,072 triangles, 269 KiB GPU copy, 2 analytic contours, 128 field segments and 449 mesh segments.

The text-only Chrome context extractor also surfaced the static fallback message `WebGL2 is unavailable`; the HTML keeps that block hidden unless the constructor catch path sets `hidden=false`. The simultaneous `WEBGL2 READY` status and populated statistics indicate that this is the hidden fallback text, not the visible state. No Chrome screenshot was available through the read-only browser surface.

### What this pass establishes

- The Owner-local source folder now contains the sampler-precision hotfix.
- Both Opera and Chrome successfully construct the WebGL2 renderer and initialize specimen data.
- The previous shader compile failure is resolved in these two current browser sessions.
- Opera visibly renders the 3D specimen; this is the first live-browser renderer pass after the hotfix.

### What remains unverified

No interaction has been exercised through the connected read-only browser surface. Camera orbit/pan/zoom, Outside/Inside tunnel buttons, representation selector, clipping enable/side/slider, sample overlay and click-plane probe remain **open**, not PASS. Full native `npm test`, `npm run check` and `npm run build` on the exact Owner-local checkout remain unverified. Owner acceptance remains a separate gate.

### Visual observation

The default outside camera frame places the sphere slightly beyond the viewport's top/bottom edges. Source inspection shows the starting distance is `2.5 × radius` with a 45° vertical field of view. A distance near `2.9 × radius` would provide roughly 10% angular margin for a centered sphere. Record this as a small framing correction, not a Phase 3 scientific blocker; do not let cosmetic work pre-empt interaction QA and numerical measurement.

## 9. Research decision after the first live render

Do not interpret the displayed segment counts as a geometric comparison. The current plane at approximately `x=+0.117 wu` reports 2 analytic contours, 128 trilinear segments and 449 mesh-intersection segments. These counts describe different segmentations; they do not reveal contour loop counts, open/branch components, radial deviation, perimeter error or bidirectional geometric distance.

The strongest existing donor is TOP-006, not a new experiment invented from this screen:

- TOP-006 compared analytic truth, stored trilinear section and extracted mesh on the same samples and 18 axial cuts.
- Its default sweep found field/truth topology mismatches in 12/18 cuts, mesh/truth mismatches in 13/18 and mesh/field topology differences in 4/18.
- The follow-up independently cross-checked all 18 triangle-plane segment sets and reconstructed the fixed-tetrahedron PL field; the emitted mesh agreed with that PL field within the documented sampled tolerance.
- TOP-006 explicitly did **not** measure contour coordinates, radii, perimeters, enclosed areas or bidirectional distances between trilinear and tetrahedral representations. Those remain the meaningful next measurements.

The PLANET-001 one-slice display is a different specimen configuration (40³ cells, phase [0,0,0], tunnel radius two cells) and must not be mixed numerically with TOP-006's 24³ / three-phase / wall-thickness sweep.

**Recommended next research gate:**

1. Close the browser interaction and current-source test/build gate for PLANET-001.
2. Upgrade the current slice view from segment counts to component-aware topology and geometric error metrics against exact analytic circles, reusing TOP-006's section contracts rather than inventing a second truth definition.
3. Build a resolution/phase sweep that holds physical tunnel radius and wall thickness fixed in world units; report sampling→trilinear, trilinear→tetrahedral, and analytic→final-projection errors separately.
4. After the current viewer and evidence envelope are trustworthy, move to C0-S0b: a uniform web-native trilinear topology resolver. Preserve R0/R1/R2 fixtures and the eight R2 Lewiner kill cases; do not relabel Marching Tetrahedra or a rendering-successful MC33 port as a corrected trilinear extractor.
5. Ground numeric Hermite C0-HN and component-aware uniform projection separately. Keep adaptive LOD, persistent matter edits and ownership/conservation behind those gates.

This follows the campaign's conservative order. The Track C branch remains read-only donor material; no branch merge or architecture choice is made here.
