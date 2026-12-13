# Session — PLANET-001 first explorable volume specimen

**Date:** 2026-12-05 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Code revision at start of verification:** `09d355f4000ea7c0467ff3a3c366d5b81f97e454`  
**Purpose:** advance Phase 3 from Canvas 2D reference views to a bounded, genuinely explorable volumetric specimen without promoting a final planet architecture.

## What was implemented

A separate route, `planet-viewer.html`, hosts **PLANET-001@1**. It is not registered as another Workbench experiment; it is a separate research surface so the existing experiment/run-record contract stays untouched.

The specimen is a spherical host with an X-axis through-tunnel. Three representations are exposed in one world-space coordinate system:

1. **Analytic truth** — the existing `tunneledSphereSignedDistance` definition.
2. **Stored scalar field** — a populated `ScalarVertexGrid` whose authoritative CPU-side sample buffer is `Float64Array`.
3. **Triangle projection** — the existing six-tetrahedron Marching Tetrahedra mesh, whose orientation now derives from stored samples after F-029.

The page includes an outside orbit view, an inside-tunnel camera preset, pointer orbit/pan/zoom, WASD/QE camera movement, a movable world-space X clipping plane, a filled section cap sampled from the stored field, independent analytic/field/mesh contour traces, and an optional overlay of actual boundary-adjacent sample points.

The GPU receives a `Float32Array` display copy in an R32F 3D texture. This is a rendering conversion only; it does not replace the Float64 source samples in the specimen.

## Relevant implementation commits

- `planet-viewer.html`: `2cff7c022768d3a9b8d0c1a0747f2627028950bc`
- `src/core/planetSpecimen.js`: `b79e475a1818ff62b830e5b10b9849d09a81be32`
- `src/render/PlanetVolumeViewport.js`: `f55a528dcf289f325d053d5cca6f4bd5a576036b`
- `src/planetViewer.js`: `fee714ae111e647d5ce7ed44135cd2b8fe6ce614`
- `src/styles/planet-viewer.css`: `50d8e6edaadab1f2882cf9d982e4b91f10394d55`
- `tests/planet-specimen.test.js`: initially `35ceb81d0f6b83688c41f85613d94334e72d3b55`, then narrowed to the exact specimen contract in `2087efa62bab743969b274d76a38ffb094e0e46c`
- `scripts/build.mjs`: `0128f4425e1f8a9ae896553a261153e00d5d03ea`
- `scripts/serve.mjs`: `30f1bf5fdf6b6e0d73939a41523fc3099810a25f`
- `src/app/LabApp.js` navigation: `07cf43733cc769cf408c1d0c22f9d24843e95416`
- section-cap depth compositing correction: `09d355f4000ea7c0467ff3a3c366d5b81f97e454`

## Bounded specimen data

Default parameters:
- host radius: 10 world units;
- cell resolution: 40 cells per axis;
- vertex resolution: 41 per axis;
- cell size: 0.6666666666666666 world units;
- tunnel radius: 1.3333333333333333 world units;
- stored scalar samples: 68,921 Float64 values;
- derived mesh: 25,072 triangles;
- Float32 GPU upload copy: 275,684 bytes.

The specimen deletes the callable sampler from the populated grid object. Its stored samples and mesh therefore do not need to query that callback during later display/section work. The analytic truth function remains an explicit, separate specimen reference.

## Verification actually performed

### Exact-source Node test

`node --test tests/planet-specimen.test.js` passed **1/1** under Node v22.16.0.

The local copies of the test's direct source dependencies were checked against Git blob SHA-1 values fetched from this branch:
- `ScalarVertexGrid.js`: `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `marchingTetrahedra.js`: `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `topologyTruth.js`: `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`
- `planetSpecimen.js`: `b6a392e96d763b295c354262efda040dde8e21c5`
- `planet-specimen.test.js`: `1ae1167d26728fd49808483a4b17f058b7609b9c`

All five local files matched their fetched Git blob hashes. `node --check` also passed on the local specimen, viewer entry module, renderer copy and focused test. This is a focused module test, not the native repository test suite.

### Mesa / llvmpipe graphics validation

A headless native OpenGL harness using Mesa 25.0.7 / llvmpipe (OpenGL 4.5 Compatibility Profile) compiled and linked the four WebGL shader pairs represented by the local renderer source:
- raymarch vertex + fragment;
- surface geometry vertex + fragment;
- overlay vertex + fragment;
- section-cap vertex + fragment.

The raymarch and section-cap passes were rendered using the Float32 GPU-copy file produced from the exact branch specimen data. Three outputs were inspected:
- exterior sphere with the tunnel opening visible;
- camera inside the through-tunnel looking toward its exit;
- world-space X cut with a filled annular material cap and the tunnel bore left open.

This verifies a real 3D texture lookup and the bounded rendering/compositing path under Mesa software OpenGL. The renderer source in the local graphics harness was a local copy of the committed implementation, not a byte-for-byte Git-blob test of the entire renderer file. Therefore treat this as **local graphics-harness evidence**, not a source-bound browser pass.

### Static route check

A reduced local fixture served the page, viewer module, specimen module, renderer module and CSS over HTTP; each requested route returned HTTP 200. This was not a run of the project's own `npm run serve` or full `npm run build`.

## What remains unverified

- Full native `npm test`, `npm run check` and `npm run build` on this branch.
- Browser WebGL2 initialization and pointer/keyboard interaction in Opera/Chrome.
- Exact browser rendering at the intended Windows/Owner environment.
- The full Workbench and new route after a native build.
- Owner observation and acceptance.

Headless Chromium in the current container could not initialize its ANGLE/EGL WebGL backend, including the attempted software backend. Do not treat this as proof of a product failure; it is an environment limitation. No GitHub Actions run was started.

## Research boundaries

PLANET-001 is a bounded scalar-volume specimen, not a persistent editable matter volume and not a selected final planet architecture.

- The mesh remains a derived projection, not matter authority.
- The GPU Float32 texture is a render copy, not the authoritative stored sample buffer.
- The clip cap is a view/projection of the stored scalar field, not a material excavation transaction.
- F-027 (trilinear-field versus tetrahedral-mesh section differences) remains open; this specimen exposes both sources rather than hiding that distinction.
- F-030 (transition 2:1 extraction provenance) remains open.
- No adaptive LOD, persistent edits, material ownership, or end-to-end conservation is claimed.
- Phase 3's exit condition remains open until current-build browser QA and Owner review.

`main` was not changed. No branch protection, Actions, or history settings were modified.
