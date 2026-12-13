# Session — PLANET-001 bilateral tunnel-exit section matrix

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Exact-source regression test:** `tests/planet-001-bilateral-tunnel-exit-section-matrix.test.js`, blob `45103a68774c6e875d3282b4f35b3ceb67c8a81d`  
**Test commit:** `6b75204ac3c8762968cdd76a20c6fb54899a4047`  
**Scope:** run exact field and mesh section extraction at both `+xMax` and `-xMax` tunnel exits for the same fixed-world-scale wall thicknesses, resolutions and 15 predeclared XYZ phases.

## Why this gate follows the 3D probe

The preceding 3D probe found material-classification loss at the two tunnel exits while bore and exterior probes remained air. This gate checks the actual extracted 2D contours at both exits, separately for:
- the stored trilinear scalar field;
- the derived Marching Tetrahedra mesh;
- the same analytic two-circle section truth.

The X coordinate is chosen from the physical wall thickness:
`xMax = sqrt(R² - (tunnelRadius + wallThickness)²)`.
Both signed coordinates are tested. The phase subset is the same 15-point design used by the 56³/80³ section matrix: eight phase-cube corners, centre and six single-axis extremes.

## Matrix size and exact-source method

| Dimension | Values |
|---|---|
| Resolutions | 40³, 56³, 80³ |
| Independent XYZ phases | 15 |
| Physical walls | 1, 1/3, 1/15 wu |
| Axial exits | -xMax, +xMax |
| Representations | stored trilinear field, Marching Tetrahedra mesh |
| Projections measured | 3 × 15 × 3 × 2 × 2 = **540** |

Each run uses the production modules for specimen generation, trilinear plane extraction, triangle-plane intersection, topology analysis and sampled bidirectional circle-contour distance.

## Bilateral result

The aggregated result for `-xMax` and `+xMax` is identical for every resolution, physical wall and representation in this symmetric phase set. The following table therefore reports one row per combination; it applies independently to both exits.

| Resolution | Wall | Representation | Empty cuts /15 | Exactly two clean loops /15 | Observed loop counts | Mean sampled max distance* | Worst sampled max distance* | Mean perimeter error** |
|---:|---:|---|---:|---:|---|---:|---:|---:|
| 40³ | 1 wu | Field | 0 | 15 | 2 | 0.2335 wu | 0.3171 wu | +3.40% |
| 40³ | 1 wu | Mesh | 0 | 10 | 2, 3, 6 | 0.4976 wu | 0.5971 wu | +16.72% |
| 40³ | 1/3 wu | Field | 6 | 4 | 0, 2, 3, 8 | 2.0480 wu | 2.8756 wu | -86.78% |
| 40³ | 1/3 wu | Mesh | 1 | 3 | 0, 2, 3, 4, 5, 6 | 1.7849 wu | 2.9030 wu | -66.18% |
| 40³ | 1/15 wu | Field | 15 | 0 | 0 | — | — | -100.00% |
| 40³ | 1/15 wu | Mesh | 11 | 3 | 0, 2, 4 | 2.4742 wu | 2.6420 wu | -99.37% |
| 56³ | 1 wu | Field | 0 | 15 | 2 | 0.0845 wu | 0.1016 wu | +1.21% |
| 56³ | 1 wu | Mesh | 0 | 9 | 2, 3, 4 | 0.3482 wu | 0.4793 wu | +6.93% |
| 56³ | 1/3 wu | Field | 1 | 4 | 0, 2, 8 | 1.2508 wu | 3.2430 wu | -55.40% |
| 56³ | 1/3 wu | Mesh | 0 | 0 | 4, 6, 7, 8, 9 | 0.8181 wu | 1.8401 wu | -22.81% |
| 56³ | 1/15 wu | Field | 15 | 0 | 0 | — | — | -100.00% |
| 56³ | 1/15 wu | Mesh | 13 | 0 | 0, 1 | 2.7548 wu | 2.7548 wu | -99.93% |
| 80³ | 1 wu | Field | 0 | 15 | 2 | 0.0311 wu | 0.0405 wu | +0.23% |
| 80³ | 1 wu | Mesh | 0 | 15 | 2 | 0.1374 wu | 0.1933 wu | +3.06% |
| 80³ | 1/3 wu | Field | 0 | 10 | 2, 12 | 0.2117 wu | 0.2865 wu | -0.77% |
| 80³ | 1/3 wu | Mesh | 0 | 5 | 2, 4, 6, 10, 14 | 0.2514 wu | 0.3346 wu | +14.76% |
| 80³ | 1/15 wu | Field | 11 | 0 | 0, 5 | 1.3385 wu | 1.3385 wu | -98.92% |
| 80³ | 1/15 wu | Mesh | 1 | 1 | 0, 1, 2, 3, 4, 5, 12 | 2.0638 wu | 2.7594 wu | -94.71% |

* Distance mean/worst excludes empty candidate cuts; empties remain separately counted and have infinite truth-to-candidate distance.  
** Perimeter error averages all 15 phases, including empty cuts at -100%.

Across all 540 projections, open-component count and branch-point count are zero. Again, that does not make the sections correct: empty sections, extra closed loops and large geometric distances remain.

## Interpretation

1. **Both exits have the same aggregate failure envelope.** There is no one-sided tunnel termination that can be fixed by moving only the clipping plane or by treating one end as a special-case defect.
2. **1 wu wall:** the field and mesh both reach 15/15 exact two-loop results at 80³ at each exit. At 40³ and 56³ the field preserves the two loops in 15/15, but the mesh introduces extra loops in 5/15 and 6/15 phases respectively.
3. **1/3 wu wall:** the field remains phase-sensitive at all three resolutions. The mesh is worse topologically at 56³ (0/15 exact two-loop sections) and remains fragmented at 80³ (5/15 exact two-loop sections, up to 14 closed components).
4. **1/15 wu wall:** the field has zero exact two-loop results at all resolutions. At 80³ it is empty in 11/15 phases and produces five loops in the other four. The mesh is empty in 1/15 at 80³ and only 1/15 has exactly two loops; its mean perimeter remains about 94.7% too short.
5. The previous 3D point-probe result is not merely a local sample artefact: the exact section extractors independently show the missing or fragmented contours at both tunnel exits.

This remains a bounded 15-phase result, not a full 125-phase section/mesh tensor product. It does not choose a final representation.

## Exact-source provenance and test

The local modules used in this run were verified against the product-baseline Git blobs:
- `src/core/planetSpecimen.js` — `b6a392e96d763b295c354262efda040dde8e21c5`
- `src/core/surface/ScalarVertexGrid.js` — `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `src/core/surface/marchingTetrahedra.js` — `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `src/core/geometry/topologyTruth.js` — `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`
- `src/core/surface/trilinearPlaneSection.js` — `16153360968eed44ff3a7c1c6a2f1f471545b354`
- `src/core/surface/topologySection.js` — `e823ba947f3e83abed72c8a3bad2e60472de1379`
- `src/core/surface/sectionCircleMetrics.js` — `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`

Command: `node --test tests/planet-001-bilateral-tunnel-exit-section-matrix.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 20.3 s.

**Not run:** full repository `npm test`, `npm run check`, `npm run build`; actual WebGL/browser interaction; full 125-phase section matrix at both exits; Owner acceptance. No Actions workflow was triggered.

## Next campaign gate

The current evidence identifies the spherical tunnel exits as the first sharply bounded target for representation work. Compare a small, explicit feature-preserving candidate against the same bilateral truth:
- exact analytic feature identity and location;
- local refinement that preserves the wall and bore;
- current uniform trilinear field + Marching Tetrahedra control.

Any candidate must preserve the bore air and exterior air while restoring the wall at both exits, over independent grid phases. Keep the 40³/56³/80³ negative controls. Do not select the architecture from a render or one favourable phase.
