# CAVE-001 — walkable-room Inspect candidate

**Date:** 2026-12-08  
**Working branch:** `revival/boot-to-planet-v0`  
**Source checkpoint:** `50d3c05a08c01d7c1f0086fe359e43b643c15bb6`  
**Source/test checkpoint:** `52e71bd05e452b31299cfec9a83c47667963ff2c`  
**Status:** corrective source and test changes committed; exact current-branch package, browser and Owner gates pending

## Purpose

This is the first alternate CAVE geometry intended to read as a place rather than a radial hole with a spherical chamber. It is an explicit profile inside the existing Planet Viewer / CAVE Inspect route, not a separate demo page and not a replacement for the reference specimen.

The route is:

```text
planet-viewer.html?world=CAVE-001&profile=walkable-room-v1&view=entrance&mode=mesh
```

The existing CAVE route without `profile` continues to select `radial-chamber-v0`.

## Geometry

The candidate contains one spherical planetary host, one rounded rectangular interior chamber, and a two-segment capsule passage that bends laterally before intersecting the planetary shell.

Default values:
- host radius: 10 world units;
- chamber centre: 6.6 wu along the selected room radial direction;
- chamber half-extents: 1.75 × 1.50 × 1.35 wu;
- corner radius: 0.28 wu;
- bent passage radius: 0.50 wu;
- smooth-union blend radius: 0.16 wu.

The true shell crossing is calculated from the final passage centreline segment. Its world-space direction is not the chamber radial direction. The camera uses that actual entrance direction; it must not aim at the room's radial axis and pretend the two openings coincide.

The field is a signed implicit composition (positive air, negative solid), not an exact Euclidean signed-distance function. It reports unresolved gradients at feature ties rather than fabricating a normal.

## Data path

The route reuses the established Inspect pipeline:

1. Analytic geometry creates the alternate room and bent passage.
2. A bounded Cartesian grid stores Float64 vertex samples.
3. The displayed Field mode queries the stored trilinear interpolant.
4. Mesh mode extracts the six-tetrahedron piecewise-linear surface from that same stored grid.
5. The mesh remains a disposable projection; it is not matter authority.

The field backend is named `CAVE-001-stored-trilinear-f64-walkable-room-v1` so diagnostic output distinguishes the profile from the radial reference.

## Locally recovered evidence

On the recovered workbench snapshot, Node v22.16.0 ran a focused **5/5** smoke battery:
- default radial profile remains the exact default and explicit radial profile has identical stored samples;
- analytic room, floor, both passage segments and opposite-shell wall across six radial orientations;
- entrance camera sightline crosses the actual bent aperture for six orientations;
- stored-trilinear room/floor/passage classifications plus inner-air / outer-rock samples around the bend;
- the 56-cell disposable surface is one closed genus-zero component with no boundary, non-manifold or degenerate faces.

The isolated source archive also contains a larger research suite (50/50 in its documented separate Node processes). Neither result is the current repository-wide product gate. The five-test smoke result was run against the recovered workbench source snapshot; do not describe it as a pass on the current GitHub branch.

## Latest Owner package attempt — 2026-12-08 evening

The Owner ran the branch package at pre-metadata-repair HEAD `b5faa6bdff5b9d14d2b081da426ec262c644e16d` on Node v24.16.0:
- `npm test`: **390/391 PASS; 1 FAIL**;
- `npm run check`: **235 JavaScript modules**, PASS;
- `npm run build`: PASS;
- local server started at `http://127.0.0.1:8123/`.

All five prior product/regression failures were resolved. The sole remaining failure was the capability-map test comparing human-readable wording against an exact phrase (`385/385 passed` versus `passed 385/385`). The evidence self-check validates structured historical/current Owner receipts rather than brittle prose matching. The source/test correction is committed, with current checkpoints:
- source: `50d3c05a08c01d7c1f0086fe359e43b643c15bb6`;
- tests: `9e3021129a28ecb93e09a1b651feb56606378895`.

The corrected exact branch package has not yet been rerun; this note does not claim 391/391. The previous 386/391 result and the new 390/391 result are both retained as separate diagnostics in `agent-capabilities.json`.

## Explicit non-goals and limits

This candidate does not provide:
- continuous swept-volume clearance or a production collision kernel;
- a player controller or movement mechanics;
- a gravity model;
- persistent matter ownership or composition;
- destructive editing, recovery, save/load or multiplayer;
- general adaptive LOD transitions.

Do not import the adaptive PL / 80-40 experiment into this route. The product reference query remains stored trilinear. Do not change the default profile merely because the candidate looks promising in a local smoke test.

## Next product evaluation

After the exact branch package passes its native tests, syntax check and build, inspect the candidate's Exterior, Entrance and Chamber views in both Field and Mesh modes. Evaluate whether the volume reads as a coherent room, whether the actual bent entrance is obvious, and whether the room is large and legible enough to justify the first finite character.

The next development milestone should be chosen from a visible world capability gap—not from another numerical research question by default.
