# Session — PLANET-001 exact field/mesh section resolution sweep

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Exact-source regression test:** `tests/planet-001-exact-section-resolution-sweep.test.js`, blob `80ad5796a8acf240eee150cc589dff091fdbbd2b`  
**Campaign test commit:** `6f80d0cc82b28a08277d19c1507af37238d33ebd`  
**Scope:** compare exact repository field and mesh section projections at 56³ and 80³ over a predeclared 15-phase XYZ subset, holding all physical dimensions constant.

## Phase design

Each resolution uses the same 15 phases:
- eight corners of the `[-0.4,+0.4]^3` phase cube;
- the centre `[0,0,0]`;
- six single-axis extremes: ±0.4 on X, Y or Z with the other axes zero.

This is a deliberately bounded subset, not the full 125-phase tensor product used in the earlier **field-only** profile campaign.

Fixed physical geometry:
- sphere radius: 10 wu;
- tunnel radius: 4/3 wu;
- wall thicknesses: 1, 1/3 and 1/15 wu;
- padding: five cells per side.

At 56³, cell size is 0.434783 wu and the fixed tunnel radius is 3.067 cells. At 80³, cell size is 0.285714 wu and the tunnel radius is 4.667 cells.

For each phase and wall, the exact production code constructs the PLANET-001 specimen, extracts its trilinear-field plane section, intersects the actual Marching Tetrahedra mesh with the same X plane, measures section topology and compares both representations independently against the two exact analytic circles.

Total: 2 resolutions × 15 phases × 3 wall thicknesses × 2 representations = **180 measured projections**.

## Results

"Exactly two closed" means exactly two connected components, both closed, zero open components and zero branch points. All 180 projections have zero open and branch components; the note therefore keeps geometric metrics and loop count separate.

| Resolution | Wall | Representation | Empty cuts | Exactly 2 closed | Observed loop counts | Mean sampled max distance* | Worst sampled max distance* | Mean perimeter error** |
|---:|---:|---|---:|---:|---|---:|---:|---:|
| 56³ | 1 wu | Field | 0/15 | 15/15 | 2 | 0.0845 wu | 0.1016 wu | +1.21% |
| 56³ | 1 wu | Mesh | 0/15 | 9/15 | 2, 3, 4 | 0.3482 wu | 0.4793 wu | +6.93% |
| 56³ | 1/3 wu | Field | 1/15 | 4/15 | 0, 2, 8 | 1.2508 wu | 3.2430 wu | -55.40% |
| 56³ | 1/3 wu | Mesh | 0/15 | 0/15 | 4, 6, 7, 8, 9 | 0.8181 wu | 1.8401 wu | -22.81% |
| 56³ | 1/15 wu | Field | 15/15 | 0/15 | 0 | — | — | -100.00% |
| 56³ | 1/15 wu | Mesh | 13/15 | 0/15 | 0, 1 | 2.7548 wu | 2.7548 wu | -99.93% |
| 80³ | 1 wu | Field | 0/15 | 15/15 | 2 | 0.0311 wu | 0.0405 wu | +0.23% |
| 80³ | 1 wu | Mesh | 0/15 | 15/15 | 2 | 0.1374 wu | 0.1933 wu | +3.06% |
| 80³ | 1/3 wu | Field | 0/15 | 10/15 | 2, 12 | 0.2117 wu | 0.2865 wu | -0.77% |
| 80³ | 1/3 wu | Mesh | 0/15 | 5/15 | 2, 4, 6, 10, 14 | 0.2514 wu | 0.3346 wu | +14.76% |
| 80³ | 1/15 wu | Field | 11/15 | 0/15 | 0, 5 | 1.3385 wu | 1.3385 wu | -98.92% |
| 80³ | 1/15 wu | Mesh | 1/15 | 1/15 | 0, 1, 2, 3, 4, 5, 12 | 2.0638 wu | 2.7594 wu | -94.71% |

* Mean/worst distance is averaged over non-empty candidates only. Empty candidates are counted separately and retain infinite truth-to-candidate distance.  
** Perimeter error averages all 15 phases, including empty candidate sections at -100%.

## Interpretation

1. **1 wu wall:** both the field and the mesh become topologically stable at 80³ for this 15-phase subset. The field's mean sampled maximum distance falls from 0.0845 wu at 56³ to 0.0311 wu at 80³. The mesh remains less accurate (0.1374 wu mean at 80³), but returns two clean loops in all 15 tested phases.
2. **1/3 wu wall:** increasing resolution improves the field substantially, but not uniformly. At 56³ only 4/15 phases return exactly two loops and one phase is empty. At 80³ that increases to 10/15, but the other five phases produce twelve closed components. The mesh is more problematic: 0/15 exact two-loop results at 56³ and 5/15 at 80³, with up to 14 closed components. It can have a moderate sampled distance while still producing many extra loops; distance and topology must both be retained.
3. **1/15 wu wall:** the field has no correct two-loop result at either resolution. At 56³ it is empty in all 15 phases; at 80³ it is empty in 11 phases and returns five closed components in the other four. The mesh has no exact two-loop result at 56³ and only 1/15 at 80³; the occasional two-loop section is not a robust preservation result because the mean geometric error remains about 2.06 wu and mean perimeter loss about 94.7%.
4. **Resolution is not a single scalar cure.** It improves the thick-wall case and much of the half-cell case, but the intermediate wall still shows phase-dependent topology, while the 0.1-cell wall remains badly under-resolved at 80³.
5. The 15-phase section subset is intentionally smaller than the 125-phase field-profile study. Do not compare their denominators or claim this is the full phase envelope.

## Exact-source provenance and test

The local modules used in the 56³/80³ run have the same Git blob SHA as the exact product baseline:
- `src/core/planetSpecimen.js` — `b6a392e96d763b295c354262efda040dde8e21c5`
- `src/core/surface/ScalarVertexGrid.js` — `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `src/core/surface/marchingTetrahedra.js` — `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `src/core/geometry/topologyTruth.js` — `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`
- `src/core/surface/trilinearPlaneSection.js` — `16153360968eed44ff3a7c1c6a2f1f471545b354`
- `src/core/surface/topologySection.js` — `e823ba947f3e83abed72c8a3bad2e60472de1379`
- `src/core/surface/sectionCircleMetrics.js` — `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`

Command: `node --test tests/planet-001-exact-section-resolution-sweep.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 19.4 s.

The test locks all 12 aggregate representation/resolution/wall results and asserts zero open and branch components for every measured section. It constructs 30 complete specimens and evaluates 180 projections. It does not merely test the reporting table: it runs the exact repository extractors and measurement helper.

**Not run:** full repository `npm test`, `npm run check`, `npm run build`; actual WebGL/browser/driver tests; full 125-phase section/mesh tensor product; Owner acceptance. No GitHub Actions workflow was triggered.

## Next campaign gate

The fixed-scale evidence now has:
- a 125-phase × four-resolution field-profile study;
- an exact-source 27-phase field/mesh section baseline at 40³;
- an exact-source 15-phase field/mesh section comparison at 56³ and 80³.

Next test 3D material retention away from the single selected X-plane and around the curved host/tunnel wall. Then compare a bounded feature-preserving candidate (feature certificate or local refinement) against the same analytic probes. Keep all current failure baselines. Do not promote a topology-only, distance-only or renderer-only improvement as material preservation.

Full repository test/build and complete Owner delivery remain independent release gates.
