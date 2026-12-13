# Session — Phase 3 renderer and volume audit

**Date:** 2026-12-05 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Inspected source revision:** `06e633cfb6fa7f4e2950a7192f770f3aba7512c7`  
**Purpose:** establish whether the current Workbench already contains a real 3D/volumetric renderer that Phase 3 should reuse.

## Renderer inventory

The inspected source tree contains two files under `src/render/`:

- `src/render/EvidenceViewport.js` — creates a canvas and explicitly requests `getContext('2d')`. Triangle surfaces are transformed and painted as 2D paths, sorted by projected depth. Mesh display uses a stride capped around 7,000 triangles. Its section view is a separate 2D panel; moving the section coordinate changes the view, not the saved run.
- `src/render/SphereViewport.js` — also uses Canvas 2D. It draws a radial-gradient disc, projected great-circle guides, axes, sample points and optional normal segments. Its own label says it is a reference view, not authoritative geometry.

The additional interactive research views are also Canvas 2D:
- `src/playground/FeatureProjectionViewport.js` uses multiple 2D canvases and a software triangle painter with a display stride capped around 18,000 triangles.
- `src/playground/GroundedStressViewport.js` and `src/playground/TransitionStressPlayground.js` use 2D canvases and projected triangle painting, with display strides around 16,000.

The current `package.json` declares no runtime rendering dependencies. The inspected `src` tree contains no dedicated WebGL/WebGPU renderer module or shader pipeline. This statement is scoped to the current branch tree and inspected files; it is not a claim about every historical branch.

## Existing volume data is not one interchangeable thing

- `CAR-001` uses `UniformCartesianField`, which stores cell-centre occupancy in a `Uint8Array`. It is an occupancy/voxel-volume baseline, not a stored scalar field or a material-rich editable volume.
- `ScalarVertexGrid` stores vertex scalar samples in a dense `Float64Array((n+1)^3)`, plus a regular world-space address mapping. It is the strongest current bounded scalar-field source for a diagnostic volume specimen.
- TOP-005/006 already compare analytic truth, the stored trilinear interpolant and the six-tetrahedron piecewise-linear mesh projection on the same sampled grid. Their topology and contour mismatch evidence must remain visible rather than being hidden by a smoothed render.

These are distinct information models. Do not silently promote CAR-001 occupancy into scalar authority, or the TOP mesh into matter authority.

## Phase 3 consequence

The present Workbench can rotate/zoom diagnostic projections, but it does not yet provide an actual explorable internal volume with a 3D clipping plane. The 2D section panel is not equivalent to a camera entering a planet or a section plane cutting the 3D volume in place.

A bounded first specimen should reuse the strongest existing evidence while keeping its responsibilities separate:
1. analytic truth: a sphere with a tunnel, so the view tests both the outer boundary and entry into an internal passage;
2. stored volume candidate: the same `ScalarVertexGrid` with exact vertex addresses and stored scalar values;
3. surface projection: regular Marching Tetrahedra mesh, now with stored-sample-only winding provenance;
4. comparison: a shared world-space movable clipping/section plane, showing analytic truth, stored-field section and mesh section separately, with raw sample/address evidence accessible.

This is a Phase 3 specimen, not a commitment to use a uniform dense grid as the final planet architecture. The rendering API should be selected only after the actual supported browser/device target and precision/display requirements are stated; the source audit does not itself justify choosing WebGL2 or WebGPU.

## Verification boundary

This was a source/tree inspection, not browser QA. No renderer was launched, no frame-time or GPU-memory behavior was measured, and no new volumetric viewer was implemented. The full native suite/build remains pending. The current environment can run Node v22.16.0 but cannot resolve `github.com`; Actions were not started.

`main` was not changed.
