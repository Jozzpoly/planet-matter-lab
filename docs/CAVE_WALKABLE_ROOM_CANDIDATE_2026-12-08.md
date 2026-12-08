# CAVE-001 — walkable-room Inspect candidate

**Date:** 2026-12-08  
**Working branch:** `revival/boot-to-planet-v0`  
**Source checkpoint:** `50d3c05a08c01d7c1f0086fe359e43b643c15bb6`  
**Source/test checkpoint:** `e7b138bd871f67f196bc9862356c53f40cd12d06`  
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

## Owner package attempts — 2026-12-08

The three package attempts are separate receipts; the newest supplied excerpt is not a full terminal summary.

**Latest supplied attempt:** pre-self-check-refactor HEAD `b80b554fa138ec4ad2eee24d781a5ab36aa6ac21`, Node v24.16.0. The capability-map test failed first on the obsolete `custom camera restore` prose assertion. `npm run check` passed (235 JavaScript modules). The excerpt ends after the `npm run build` command, so the latest build result is unconfirmed and `npm run serve` is not reported.

**Previous attempt:** pre-metadata-repair HEAD `b5faa6bdff5b9d14d2b081da426ec262c644e16d`: `npm test` 390/391 with one obsolete `385/385 passed` prose assertion; check, build and server startup were reported successful.

**Earlier attempt:** HEAD `e2b257f9f9e2c4d9d3ea6b9f0270edea2929439e`: `npm test` 386/391 with five regressions, all subsequently corrected; check, build and server startup were reported successful.

The self-check was refactored in test checkpoint `e7b138bd871f67f196bc9862356c53f40cd12d06` to validate structured evidence/status fields and typed receipts instead of exact historical prose. This refactor has not yet been rerun on an exact package. No 391/391 result is claimed.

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
