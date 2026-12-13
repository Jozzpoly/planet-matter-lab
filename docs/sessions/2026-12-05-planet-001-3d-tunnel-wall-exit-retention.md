# Session — PLANET-001 3D tunnel-wall exit retention

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Exact-source regression test:** `tests/planet-001-3d-wall-exit-retention.test.js`, blob `070b8cb3a474e8681bc9dbc1ef7a1caa4b94b03c`  
**Test commit:** `28ef22c52ac1ebe730584d0f51275e137c8f0f50`  
**Scope:** sample the full azimuthal tunnel-wall band at five axial stations, while checking that the tunnel bore and exterior remain air on both sides of the material.

## Why this test is different

A material-only probe can falsely report a preserved wall if the field also fills the tunnel bore. This test therefore classifies three distinct regions at the same axial/azimuthal stations:

1. **Material band:** 15 radial samples strictly inside the analytic material strip, between tunnel radius and the selected outer sphere section.
2. **Tunnel bore:** five radial samples at 10%, 30%, 50%, 70% and 90% of the bore radius.
3. **Exterior air:** three radial samples beyond the outer sphere section, at 0.25, 0.5 and 1 cell outside the analytic boundary.

A complete cross-section is counted as valid only when all 16 azimuths × 15 material samples are solid, all bore samples are air, and all exterior samples are air.

## Spatial and phase protocol

Fixed geometry:
- sphere radius: 10 wu;
- tunnel radius: 4/3 wu;
- wall thicknesses: 1, 1/3 and 1/15 wu;
- resolutions: 40³, 56³ and 80³;
- 15 predeclared XYZ phases: eight corners of the `[-0.4,+0.4]^3` phase cube, its centre, and six single-axis extremes;
- 16 equally spaced azimuth angles around the X-axis;
- axial stations: `x/xMax = -1, -0.75, 0, +0.75, +1`, where `xMax = sqrt(R² - (tunnelRadius + wallThickness)²)`.

At `x/xMax = ±1`, the analytic local radial wall thickness is exactly the tested physical thickness. The `±0.75` and centre stations are wider interior controls; they show whether any failure is localized near the tunnel's spherical exits rather than extending along the whole tunnel.

Per resolution and wall:
- 15 phases × 5 axial stations × 16 azimuths × 15 material probes = 18,000 material probes;
- 6,000 bore-air probes;
- 3,600 exterior-air probes;
- 27,600 total classifications.

Across 3 resolutions × 3 wall thicknesses: **248,400 probe classifications**.

## Main results

| Resolution | Physical wall | Wall sample retention | Wall midpoint retention | Fully retained rays / 1,200 | Fully valid cross-sections / 75 |
|---:|---:|---:|---:|---:|---:|
| 40³ | 1 wu | 94.53% | 100% | 792 | 45 |
| 40³ | 1/3 wu | 61.24% | 62.00% | 720 | 45 |
| 40³ | 1/15 wu | 60.00% | 60.00% | 720 | 45 |
| 56³ | 1 wu | 98.89% | 100% | 1,000 | 55 |
| 56³ | 1/3 wu | 67.24% | 66.67% | 720 | 45 |
| 56³ | 1/15 wu | 60.00% | 60.00% | 720 | 45 |
| 80³ | 1 wu | 100% | 100% | 1,200 | 75 |
| 80³ | 1/3 wu | 83.78% | 92.67% | 736 | 45 |
| 80³ | 1/15 wu | 60.31% | 60.00% | 720 | 45 |

**Bore-air classification: 100% at all 40/56/80 resolutions and all three wall thicknesses. Exterior-air classification: also 100% in every case.** The field does not fill the tunnel and does not leak into the sampled exterior. The failure is localized to material that should exist between those two air regions.

## Tunnel-exit localization

At the exact tunnel-exit stations `x/xMax = ±1`, the mean material retention across the 15 phases and 16 azimuths is:

| Resolution | 1 wu wall | 1/3 wu wall | 1/15 wu wall |
|---:|---:|---:|---:|
| 40³ | 86.33% | 3.11% | 0% |
| 56³ | 97.22% | 18.11% | 0% |
| 80³ | 100% | 59.44% | 0.78% |

The number of phases (out of 15) with a completely retained material ring at **each** of the two exit stations is:

| Resolution | 1 wu wall | 1/3 wu wall | 1/15 wu wall |
|---:|---:|---:|---:|
| 40³ | 0/15 | 0/15 | 0/15 |
| 56³ | 5/15 | 0/15 | 0/15 |
| 80³ | 15/15 | 0/15 | 0/15 |

For all three wall thicknesses and all three resolutions, the interior control stations at `x/xMax = -0.75, 0, +0.75` retain the entire sampled material band in all 15 phases. That makes the failure spatially specific: the weak point is the thin annular material where the cylindrical tunnel approaches and exits the curved spherical host, not the entire tunnel length.

This is consistent with the earlier exact X-section matrices, while adding the missing azimuthal and axial context.

## Float32 display-copy cross-check

The probe set compares:
- CPU Float64 trilinear interpolation from stored samples;
- an arithmetic emulation of the viewer's Float32 R32F upload and nested shader interpolation order.

There were **0 sign mismatches across all 248,400 classifications**. This does not replace an actual WebGL driver test, but it shows that the observed wall classification is not caused by the CPU Float64 vs emulated Float32 conversion in this probe set.

## Exact-source provenance and test

The test imports the exact product-baseline source modules:
- `src/core/surface/ScalarVertexGrid.js` — `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `src/core/geometry/topologyTruth.js` — `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`

The committed test has Git blob `070b8cb3a474e8681bc9dbc1ef7a1caa4b94b03c`.

Command: `node --test tests/planet-001-3d-wall-exit-retention.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 3.2 s.

**Limits:** probes are finite and sampled (16 azimuth directions, 15 wall radii and five axial stations); they do not prove continuous 3D topology or a watertight connected surface. No mesh was extracted in this test. The Float32 comparison is an arithmetic emulation, not real WebGL/browser evidence. Full repository `npm test`, `npm run check`, `npm run build`, browser verification and Owner acceptance remain open. No Actions workflow was triggered.

## Next campaign gate

The field-only spatial evidence now points to the spherical tunnel exits as the highest-value target. Next:
1. run exact trilinear section topology and analytic-distance checks on both `+xMax` and `-xMax` for the same phase set (the existing section matrices use the positive side);
2. triangulate those exact exit sections separately from the field, preserving the bore and exterior-air controls;
3. only then compare a targeted feature-aware or locally refined representation against this same three-region probe contract.

Do not claim 3D topology is solved from these point samples, and do not infer that a partially retained ring is an adequate persistent wall.
