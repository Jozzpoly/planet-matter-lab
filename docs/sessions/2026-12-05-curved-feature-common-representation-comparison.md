# Session — common comparison of uniform field, Marching Tetrahedra and curved-feature reference

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Exact-source regression test:** `tests/curved-feature-common-comparison.test.js`, blob `c87ddac27518d9149e4e5687aaba4bf1aa87ce69`  
**Scope:** compare three representations against one analytic truth using the same exact repository section extractors, topology graph and geometric error metrics.

## Why this comparison matters

The previous experiments used separate test batteries:
- uniform field and Marching Tetrahedra were compared against analytic truth;
- the curved-feature projection was measured in its own test.

This gate puts all three into one protocol so the representation comparison does not depend on different extractors or different definitions of error.

Representations:
1. **Stored trilinear field** — extracted from the populated Float64 sample grid by the repository's `extractTrilinearPlaneSegments`.
2. **Uniform Marching Tetrahedra mesh** — actual specimen triangle soup intersected by the repository's `extractTrianglePlaneSegments`.
3. **Curved-feature analytic reference** — 512 axial × 256 angular parametric mesh, intersected by that same repository `extractTrianglePlaneSegments`.

Each candidate is compared with the same two analytic circles using `measureCircleContourAgreement` and `analyzeSectionTopology`.

## Fixed specimen and comparison matrix

| Parameter | Value |
|---|---:|
| Sphere radius | 10 wu |
| Physical tunnel radius | 4/3 wu |
| Uniform grid | 40³ cells / 41³ vertices |
| Cell size | 2/3 wu |
| Independent XYZ phase values | -0.4, 0, +0.4 cells |
| Independent phase combinations | 27 |
| Physical wall thicknesses | 1, 1/3, 1/15 wu |
| Axial exits | -xMax and +xMax |
| Representations | field, MT mesh, curved analytic reference |
| Measured projections | 27 × 3 × 2 × 3 = **486** |

The test regenerates the uniform specimen for each phase. The curved-feature certificate and high-density analytic reference are independent of grid phase. For each physical wall it measures both signed exit planes at:

`xMax = sqrt(R² - (tunnelRadius + wallThickness)²)`

The two truth contours are the exact outer spherical section and the cylindrical bore section.

## Result

| Physical wall | Representation | Empty cuts /54 | Exactly two clean loops /54 | Distinct loop counts | Mean sampled max distance* | Worst sampled max distance* | Mean perimeter error** |
|---:|---|---:|---:|---|---:|---:|---:|
| 1 wu | Stored field | 0 | 54 | 2 | 0.23734 wu | 0.31707 wu | +3.53% |
| 1 wu | Marching Tetrahedra | 0 | 40 | 1, 2, 3, 6 | 0.49990 wu | 0.59714 wu | +16.10% |
| 1 wu | Curved analytic reference | 0 | 54 | 2 | 0.00107 wu | 0.00107 wu | -0.027% |
| 1/3 wu | Stored field | 20 | 8 | 0, 2, 3, 8 | 2.44109 wu | 2.89303 wu | -89.94% |
| 1/3 wu | Marching Tetrahedra | 2 | 6 | 0, 2, 3, 4, 5, 6, 7 | 1.77343 wu | 2.90297 wu | -70.00% |
| 1/3 wu | Curved analytic reference | 0 | 54 | 2 | 0.00341 wu | 0.00341 wu | -0.112% |
| 1/15 wu | Stored field | 54 | 0 | 0 | — | — | -100.00% |
| 1/15 wu | Marching Tetrahedra | 46 | 6 | 0, 2, 4 | 2.47421 wu | 2.64197 wu | -99.65% |
| 1/15 wu | Curved analytic reference | 0 | 54 | 2 | 0.00464 wu | 0.00464 wu | -0.168% |

* Distance mean/worst excludes empty candidate cuts; empty candidates remain separately counted and have infinite truth-to-candidate distance.  
** Perimeter error averages all 54 cuts, assigning -100% to empty sections.

The exact-two-loop counts are split evenly across exits: for the field, 27/27 positive and negative cuts at 1 wu, 4/27 per exit at 1/3 wu and zero at 1/15 wu; the mesh is 20/27 per exit at 1 wu, 3/27 per exit at 1/3 wu and 3/27 per exit at 1/15 wu; the analytic reference is 27/27 per exit at every wall thickness.

## What this establishes

1. **The comparison is not just a renderer result.** It uses the same repository section extraction, topology and metric functions for all three representations.
2. **At 1 wu**, the field has clean two-loop topology in all 54 cuts but still has a sampled geometric error around 0.24 wu. Marching Tetrahedra has extra closed loops in 14 cuts and roughly doubles the mean sampled maximum error. The curved reference remains within about 0.0011 wu.
3. **At 1/3 wu**, the uniform field and MT mesh are both unstable and geometrically far from truth. MT can emit more contours while still failing to preserve the right two-loop shape. The curved reference returns two clean contours at both exits for all 27 phases.
4. **At 1/15 wu**, the field has no section in any of the 54 cuts. MT is empty in 46 and its six exact-two-loop exceptions are still over 2.4 wu away on average, with about 99.65% mean perimeter loss. The curved reference returns two contours in all cuts with sampled maximum error below 0.005 wu.
5. The curved reference therefore demonstrates a *representation capability* the sampled field/MT control does not currently have for these features. It does not show that the same capability is already available in the production world pipeline.

## Cost and fairness boundary

The high-density reference uses:
- 512 axial segments;
- 256 angular segments;
- 524,288 triangles.

The default 40³ PLANET-001 MT specimen has about 25,072 triangles, so this reference uses roughly **20.9×** as many faces as that uniform specimen. The comparison is geometrically decisive but is not an equal-budget or performance win. This is intentionally a high-fidelity control mesh, not a practical local representation.

A fair follow-up must sweep the reference tessellation budget and compare:
- triangle count;
- exit-section accuracy;
- full surface residual;
- local density near the two rims;
- continuity and seam behavior if the patches are partitioned.

The reference also does not test arbitrary edits, multiple intersecting features, local refinement, material conservation, persistence or browser runtime.

## Exact-source provenance and test

The test imports the exact product-baseline source modules:
- `src/core/planetSpecimen.js` — `b6a392e96d763b295c354262efda040dde8e21c5`
- `src/core/features/CurvedFeatureCertificate.js` — `1de8a178edcdce0daccf207f6c748baaf69447eb`
- `src/core/features/CurvedFeatureProjection.js` — `fd448b3907d93c3132c220d247ae89ba5143cadc`
- `src/core/surface/trilinearPlaneSection.js` — `16153360968eed44ff3a7c1c6a2f1f471545b354`
- `src/core/surface/topologySection.js` — `e823ba947f3e83abed72c8a3bad2e60472de1379`
- `src/core/surface/sectionCircleMetrics.js` — `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`

Command: `node --test tests/curved-feature-common-comparison.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 16 s.

This is an isolated exact-source test for the listed modules, not the full repository suite. It is not a full 3D Hausdorff comparison and does not compare equal triangle budgets. Full `npm test`, `npm run check`, `npm run build`, browser QA and Owner acceptance remain open. No Actions workflow was triggered.

## Next gate

Do not integrate the 524k-triangle reference directly. Run a fixed physical-scale tessellation cost sweep, find the smallest useful parametric budget, then design a feature-aware local projection whose geometry is tied to the certificate's two rims and host/bore surfaces. Compare it with the uniform field/MT control using this exact matrix and the existing 3D bore/material/exterior probes. Preserve the current negative controls and all phase/orientation failures.
