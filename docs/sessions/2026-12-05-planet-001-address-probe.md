# Session — PLANET-001 read-only sample-address probe

**Date:** 2026-12-05 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Probe/test checkpoint:** `58f614c951f20e529db3945452ea669af4aa9679`  
**Latest UI follow-up:** `0cd53a4fe12754d6619a4a3e5f8f7bc42361f8f1` (keeps the probe instruction accurate when the cut position moves while the probe remains enabled)  
**Purpose:** expose the stored scalar field's real lattice addressing and interpolation evidence at an interactively selected point, without turning the viewer or mesh into matter authority.

## What changed

PLANET-001 now has a read-only sample probe for the existing world-space X clipping plane. When clipping is enabled, the user can enable the probe and click in the viewport. The click ray is intersected with the current X plane; the resulting world point is passed to the probe core and marked in the viewport.

The probe reports:
- world-space point;
- containing cell address and local `[x,y,z]` fractions;
- all eight corner lattice addresses and stored `Float64` samples;
- trilinear interpolation from those stored values;
- explicit analytic truth value and `field − truth` delta;
- solid/air/boundary labels and whether field/truth signs agree;
- nearest lattice vertex and its `Float32` upload conversion/delta.

The probe reads `grid.values`. It does not use or restore `grid.sampler`, inspect the triangle mesh as a field source, mutate samples, create an edit transaction, or claim material ownership. The marker is a view aid only.

## Implementation commits

- `src/core/planetFieldProbe.js`: `c4476111cb7b9bb494a1c8a65008e66fe9cdbb84`
- `tests/planet-field-probe.test.js` initial: `f637e7ee384845a0ccc3074cc63cd9410792ad45`
- `src/render/PlanetVolumeViewport.js` click-plane intersection / marker: `0843a702f16453260e099ed9995896372724985e`
- `src/planetViewer.js` probe UI integration: `1e53402735f96b693b84927d84621e7004fa7d07`
- `planet-viewer.html` probe evidence panel: `22fcf5d752605a89f3389a682eabdb2a8088214a`
- `src/styles/planet-viewer.css` probe styling: `676c75e8c3223a2d530e2d034d900eef42f7e877`
- `src/planetViewer.js` corner-sample newline correction: `2086ace37b8b21c2984026fc53331d88994c0040`
- `tests/planet-field-probe.test.js` actual PLANET-001 integration case: `58f614c951f20e529db3945452ea669af4aa9679`

## Verification performed

### Isolated Node test

Command: `node --test tests/planet-field-probe.test.js`  
Runtime: Node v22.16.0  
Result: **5/5 passed**.

Coverage:
1. offset-aware cell addressing and trilinear interpolation from eight Float64 values;
2. maximum-grid-corner indexing without an out-of-range cell;
3. visible field/analytic sign disagreement rather than suppressing it;
4. invalid data and out-of-volume rejection;
5. integration against the actual `createPlanetSpecimen()` PLANET-001 sphere-plus-tunnel specimen.

The local harness inputs were checked against Git blob SHA-1 values fetched from this branch:
- `planetFieldProbe.js`: `1d84c5ba47497df33672357aaf676a7b895d420c`
- `planet-field-probe.test.js`: `fa9cd99d345ab29badaba7adc875798634a6927e`
- `ScalarVertexGrid.js`: `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `planetSpecimen.js`: `b6a392e96d763b295c354262efda040dde8e21c5`
- `marchingTetrahedra.js`: `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `topologyTruth.js`: `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`

The current `src/planetViewer.js` local copy also matched its branch blob `1cee993b44487bebbb3fe3d4a302d345b141b916`. `node --check` passed on the helper, test and viewer entry. This is an isolated test/check, not the repository-wide `npm test`, `npm run check` or `npm run build`.

### Source and browser boundary

The modified renderer, viewer entry, HTML and CSS were re-read from the exact branch after writes. The viewer entry and probe helper/test were source-inspected; there has not yet been a live browser run of the new pointer picking.

Opera was directed to `http://127.0.0.1:8123/planet-viewer.html?audit=20261205-planet-001`. It returned `ERR_CONNECTION_REFUSED`, indicating that no local server was listening at that moment. This is not evidence of a product defect. The container still cannot resolve `github.com`, so a complete checkout and native repository suite/build could not be run. No GitHub Actions workflow was started.

## Interpretation limits

- The probe is restricted to the current axis-aligned X clipping plane; arbitrary plane orientation is not implemented.
- Its trilinear value is computed from stored CPU Float64 samples. Float32 values and deltas show the upload conversion of the sample corners; this is **not** a bit-exact replay of the GPU shader's Float32 interpolation arithmetic.
- Clicking outside the sampled volume is rejected. The readout is observational; it does not edit matter.
- The mesh remains a derived projection. The clip cap is a view of the stored field, not excavation.
- F-027 and F-030 remain open. No adaptive LOD, persistent ownership, conservation, or general planet architecture is claimed.
- Browser WebGL2, pointer interaction, current native build and Owner acceptance remain open.

## Next gate

Do not add another representation or polish layer yet. First restore a complete, exact checkout/runtime; run current `npm test`, `npm run check`, and `npm run build`; then browser-verify orbit, section, click-ray picking, marker alignment, readout accuracy and the existing Workbench routes. Only after that package a version-labelled Windows Owner build.
