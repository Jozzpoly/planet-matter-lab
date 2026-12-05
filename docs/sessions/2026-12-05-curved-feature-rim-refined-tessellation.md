# Session — rim-refined curved-feature tessellation at equal triangle budget

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Implementation commit:** `b4ab0688d5440e08cce8a9dad42bd74a440b0a46`  
**Cost/quality test commit:** `d4b95e35abfd837c275c062947c7d4e7bdadb86d`  
**Rotated-axis test commit:** `0ee102ce7c44b33cf10ee3c3903cf8dee5e36432`  
**Scope:** improve the analytic curved-feature reference projection by allocating the same axial triangle budget more densely near the two sphere/cylinder rims, then verify accuracy, element shape and rotated-axis behavior.

## 1. Why axial distribution was the right place to spend the budget

The previous uniform tessellation sweep showed that doubling angular segmentation while keeping 64 axial segments barely improved exit-section accuracy. Increasing axial segmentation did much more.

That points to the host sphere's axial curvature near the tunnel entrance/exit as the main sampled-section error source. A rim-aware axial parameter distribution is therefore a better experiment than simply multiplying angular faces.

A pure cosine distribution clusters points very strongly at both ends, but diagnostic element quality showed that it can create very skinny faces at higher segment counts. It was rejected as the unbounded choice.

The bounded alternative mixes:
- 85% cosine end clustering;
- 15% uniform axial spacing.

The formula is:

`t(u) = 0.15 · (-L + 2Lu) + 0.85 · (-L cos(πu)),  u ∈ [0,1]`

This keeps the exact rim endpoints and preserves a non-zero uniform component between them. The new option is named `cosine-end-refined`. It is explicitly experimental and does **not** change the default: `uniform` remains the default projection mode.

## 2. Equal-budget comparison

The cost sweep now evaluates uniform and rim-refined axial distributions at the same six axial/angular budgets. Each setting is measured at both signed exits for the same three fixed physical walls (36 sections per distribution).

The table reports the worst of the two exit measurements for each wall.

| Axial × angular | Triangles | Distribution | Wall 1 wu error | Wall 1/3 wu error | Wall 1/15 wu error |
|---:|---:|---|---:|---:|---:|
| 32 × 32 | 4,096 | Uniform | 0.29708 wu | 0.14763 wu | 0.03815 wu |
| 32 × 32 | 4,096 | Rim-refined 85/15 | 0.04035 wu | 0.05102 wu | 0.02059 wu |
| 64 × 64 | 16,384 | Uniform | 0.12034 wu | 0.09626 wu | 0.02487 wu |
| 64 × 64 | 16,384 | Rim-refined 85/15 | **0.01220 wu** | **0.00596 wu** | **0.00839 wu** |
| 64 × 128 | 32,768 | Uniform | 0.11838 wu | 0.09484 wu | 0.02363 wu |
| 64 × 128 | 32,768 | Rim-refined 85/15 | 0.01013 wu | 0.00447 wu | 0.00718 wu |
| 128 × 128 | 65,536 | Uniform | 0.01420 wu | 0.05198 wu | 0.01583 wu |
| 128 × 128 | 65,536 | Rim-refined 85/15 | 0.00186 wu | 0.00222 wu | 0.00311 wu |
| 256 × 128 | 131,072 | Uniform | 0.00630 wu | 0.01697 wu | 0.00946 wu |
| 256 × 128 | 131,072 | Rim-refined 85/15 | 0.00120 wu | 0.00116 wu | 0.00094 wu |
| 512 × 256 | 524,288 | Uniform | 0.00107 wu | 0.00341 wu | 0.00464 wu |
| 512 × 256 | 524,288 | Rim-refined 85/15 | 0.00032 wu | 0.00026 wu | 0.00028 wu |

The metric is the sampled bidirectional point-to-contour maximum, using the existing project measurement helper. It is not a continuous Hausdorff certificate.

At 64 × 64, the rim-refined distribution reduces the error by:
- about **9.9×** for the 1 wu wall;
- about **16.1×** for the 1/3 wu wall;
- about **3.0×** for the 1/15 wu wall.

All six budgets, both distributions, all three physical walls and both exits retain exactly two clean closed section loops in the analytic reference.

## 3. Triangle shape quality at the practical low budget

The 64 × 64 setting contains:

`4 × 64 × 64 = 16,384 triangles`

The default 40³ PLANET-001 Marching Tetrahedra specimen contains 25,072 triangles. Thus this analytic reference uses about **34.6% fewer triangles** than that baseline while preserving all six exit sections.

A triangle quality diagnostic uses:
- aspect measure = longest edge squared / twice triangle area (1 for an equilateral triangle);
- minimum internal angle;
- degenerate triangle count.

| 64 × 64 distribution | Max aspect measure | Minimum angle | Degenerate faces |
|---|---:|---:|---:|
| Uniform | 11.627 | 4.973° | 0 |
| Rim-refined 85/15 | **3.799** | **15.885°** | 0 |

The rim-refined distribution is better both geometrically and in the measured element-shape diagnostic at this budget. The pure cosine diagnostic was more aggressive than necessary and produced much worse minimum angles at denser settings; the 85/15 blend was selected to retain useful axial clustering without near-zero axial intervals.

This is still a reference-mesh quality check, not a proof of good conditioning for a finite-element solver or of a future adaptive mesh's transition quality.

## 4. Rotated-axis control at the same 64 × 64 budget

The 64 × 64 rim-refined projection was also tested for:
- a bore along Y;
- an oblique bore along `[2,3,4]`;
- an oblique bore along `[-3,5,-2]`.

Each orientation tests both axial exits and all three wall thicknesses: **18 section projections**.

All 18 retain:
- exactly two closed contours;
- zero open components;
- zero branch points;
- sampled maximum distance below 0.013 wu;
- relative perimeter error below 1%.

The 0.013 wu tolerance is the measured worst-case envelope at this low triangle budget; it is deliberately not represented as a universal precision limit.

Test: `tests/curved-feature-rotated-axis-projection.test.js`, blob `228d5d72b7e7c88d243610b6360ef7a385be19c8`.

The generic oblique plane intersection helper remains test-local because the current production section extractor only supports X/Y/Z-aligned planes. This is not a new general arbitrary-plane API.

## 5. Implementation boundary

The source implementation is:
- `src/core/features/CurvedFeatureProjection.js`

The option is:
- `axialDistribution: 'uniform'` (default; existing behavior);
- `axialDistribution: 'cosine-end-refined'` (85/15 experimental axial distribution).

The rest of the product is unchanged. This source still projects one analytic sphere host plus one infinite coaxial cylindrical bore through the host centre. It does not derive feature geometry from a general material edit, does not support arbitrary intersecting primitives, does not construct local adaptive transitions, and is not integrated into the live PLANET-001 renderer or Workbench.

The curved-feature signature remains the current project 32-bit FNV-1a provisional label, not a cryptographic provenance digest.

## 6. Exact-source tests and verification

- `tests/curved-feature-projection-cost-sweep.test.js` — **1/1 passed**; tests both distributions at all six equal triangle budgets, all three walls, both exits, plus the 64×64 triangle quality checks.
- `tests/curved-feature-rotated-axis-projection.test.js` — **1/1 passed**; 18 projections on three axes, both exits and three wall thicknesses.
- `tests/curved-feature-projection.test.js` — **5/5 passed**; confirms default uniform mode and its existing reference behavior.
- `tests/curved-feature-certificate.test.js` — **13/13 passed**.
- `tests/curved-feature-common-comparison.test.js` — **1/1 passed**; common analytic truth comparison.
- `tests/curved-feature-uniform-field-orientation-baseline.test.js` — **1/1 passed**.

All six files were run individually in separate Node v22.16.0 processes. Together they account for **22 passing test cases**. This is not a full repository suite run. The modified projection module and both updated test files were checked against the Git blob SHA of the committed files.

Not run: full `npm test`, `npm run check`, `npm run build`, browser/WebGL driver QA, actual integration into PLANET-001, Owner acceptance. No GitHub Actions workflow was triggered.

## 7. Next gate

Do not replace the default uniform mode or integrate this analytic reference into the production renderer yet.

Next compare an explicit feature-aware *local patch* against the analytic reference:
- retain the current exact host and bore surface IDs and rim IDs;
- use the rim-refined distribution for the surface geometry;
- verify boundary sharing at both rims when the surface is split into local patches;
- measure seam position, normal continuity and closed topology across partition boundaries;
- measure local triangle count and recomputation region against the global 16,384-face reference;
- keep the uniform field and MT negative controls in the same 3D probe/section comparison.

Only after local patch continuity, phase/orientation independence, persistence semantics and a controlled runtime integration are tested should this candidate be considered for the main volumetric pipeline.
