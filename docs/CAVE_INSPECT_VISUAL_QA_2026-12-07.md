# CAVE-001 Inspect — first local browser observation

**Date:** 2026-12-07 (Europe/Warsaw)  
**Route observed:** `http://127.0.0.1:8123/planet-viewer.html?world=CAVE-001`  
**Runtime build identifier:** `PML-CAVE-001-INSPECT-V0`  
**Evidence type:** screenshot + accessibility tree from the Owner-connected local Opera tab  
**Source commit:** not embedded in this runtime view; the page identifies the build/branch family, not a cryptographically verifiable commit SHA.

## 1. Observed result

The local page loaded and drew a WebGL surface. The UI reported `WEBGL2 READY` and displayed the CAVE-001 data/query panels. The screenshot's main viewport, however, was dominated by a very close, nearly featureless brown surface. The cave entrance/chamber relationship was not visually legible as a place. This is a **visual-delivery failure for the current default framing**, not evidence that the underlying sampled cave field is absent.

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
