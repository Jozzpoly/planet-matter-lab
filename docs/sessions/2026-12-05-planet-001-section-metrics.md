# Session — PLANET-001 quantitative section evidence

**Date:** 2026-12-05 (Europe/Warsaw)  
**Branch:** `revival/boot-to-planet-v0`  
**Scope:** turn the existing X-plane section from segment counters into a first quantitative comparison against analytic truth.

## Why this step

The live PLANET-001 render is now visible in Opera and Chrome after the WebGL2 sampler-precision correction. The section panel previously displayed only segment counts. Those counts describe segmentation density and are not geometric error metrics.

TOP-006 already established why we need a three-layer comparison: analytic truth, stored trilinear field and the six-tetrahedron PL projection can disagree even when whole-mesh topology is closed. The new viewer measurement therefore reuses the exact analytic sphere/tunnel cross-section rather than comparing one candidate to another and silently selecting a winner.

## Implemented on the working branch

1. **Section topology:** `PlanetVolumeViewport.updateSection()` now calls the existing `analyzeSectionTopology()` on both stored-trilinear and mesh-plane segments. The UI displays closed loops, open components and branch points separately.
2. **Bidirectional contour distance:** new `src/core/surface/sectionCircleMetrics.js` measures:
   - candidate segment samples → nearest exact analytic circle;
   - analytic circle samples → nearest candidate segment;
   - the maximum of both sampled directions and a combined RMS;
   - sample counts and method identity.
3. **Perimeter error:** candidate segment lengths are summed and compared with the exact total circumference of the outer spherical slice and inner tunnel bore.
4. **UI:** `planet-viewer.html` and `src/planetViewer.js` expose field/mesh topology, symmetric sampled maximum distance and relative perimeter error.

Default distance sampling is 192 points per analytic circle and five points per candidate segment (four subdivisions). The displayed distance is explicitly labelled sampled; it is **not** a formal continuous Hausdorff bound.

## Regression tests

Added `tests/section-circle-metrics.test.js` covering:

- finely segmented two-circle agreement within chord-sampling error;
- a displaced candidate contour measured in both directions;
- detection of a missing analytic component by the truth→candidate direction;
- an empty candidate cannot silently pass;
- invalid input rejection.

The same helper logic and five test cases were run in an isolated Node v22.16.0 fixture: **5/5 pass**. This was not a byte-identical checkout test or the repository's full `npm test`; no full `npm run check` or `npm run build` is claimed.

## Boundaries and cautions

- Metrics apply to the current axis-aligned X-plane and its exact concentric-circle truth. They are not yet a general arbitrary-plane/primitive comparison API.
- Distances are sampled bidirectionally. They can miss a very small unsampled deviation; increasing sampling density is a controlled accuracy/cost parameter, not a proof.
- Perimeter is a sum of the emitted segments. A missing loop can reduce perimeter, but topology and symmetric distance are separately shown so perimeter cannot conceal component loss.
- No enclosed-area metric is added yet.
- The metric does not decide which representation is authoritative. It reports differences from analytic truth.
- The local Owner browser still serves the pre-metrics viewer until this branch revision is synchronized. The already confirmed WebGL2 render pass applies to the prior hotfix build, not this new metrics UI.

## Next gate

1. Deliver the updated four-file viewer overlay plus the new metric helper and test into the Owner's local checkout.
2. Confirm the new metrics appear for the real PLANET-001 default cut in Opera and Chrome; inspect any open/branch topology rather than assuming it is correct.
3. Exercise the plane slider and verify that topology and distance metrics change deterministically with the plane position.
4. Run the exact local `npm test`, `npm run check`, and `npm run build`.
5. Only then proceed to orientation/phase/resolution sweeps with fixed world-space tunnel radius and wall thickness. Keep the 40³ PLANET-001 specimen numerically separate from TOP-006's 24³, three-phase canonical sweep.

No change to `main`, no Actions run, no final representation decision.


## Owner-local delivery overlay prepared

A Windows-friendly update package was prepared outside the repository:

- ZIP: `PML_SECTION_METRICS_2026-12-05.zip`
- SHA-256: `021176bb44a273e2c20a6d51eee695da53ed3be7f32d29e4d46f2a5874a363d6`
- Extract as a subfolder directly inside the Owner's Planet Matter Lab project root, then run `Apply-Section-Metrics.bat`.
- Requires Node >=22.12.0 and the previous sampler-precision hotfix already applied.
- It updates the renderer, viewer entry and HTML; adds the metric helper and focused test. It does not modify `package.json`, server code, Git settings, `main` or Actions.
- It creates timestamped backups, checks exact expected source anchors, runs syntax checks and the focused 5-test regression, and is idempotent.

### Overlay self-test

The local server source was inspected through cache-busted Opera URLs. It contains both sampler-precision declarations and the exact pre-metrics update anchors in renderer, viewer entry and HTML. The metric UI markers are absent, as expected.

The package was tested against a synthetic project fixture under Node v22.16.0:
- first application: **5/5 tests pass**;
- idempotent second application: **5/5 tests pass**;
- a deliberately partial-updated state is rejected without applying another patch;
- all expected renderer/viewer/HTML markers are present;
- three original source files are backed up.

This tests the package logic and metric helper against a synthetic fixture. It does not patch the Owner's actual folder, measure the real PLANET-001 slice, run the full project suite/build, or browser-verify the new metrics UI. The Owner-local files remain at the already-rendering hotfix build until the overlay is applied.
