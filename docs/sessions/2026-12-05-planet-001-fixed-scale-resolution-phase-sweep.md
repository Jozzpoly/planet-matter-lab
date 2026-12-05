# Session — PLANET-001 fixed-scale phase/resolution campaign

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Campaign test commit:** `2c8b18681b9b343ef7b0d5a7bb1bfce6935ed73f`  
**Scope:** isolate fixed-world-scale wall retention in the stored trilinear scalar field, across independent grid phases and four resolutions.

## Why this campaign exists

The original five-phase PLANET-001 negative control shifted X/Y/Z together. That was a useful initial warning, but it did not cover independent phase combinations and it did not hold physical wall thickness constant while resolution changed.

The follow-up campaign corrects both weaknesses:

- X, Y and Z grid offsets vary independently;
- physical sphere radius, physical tunnel radius and physical wall thickness remain fixed across resolutions;
- each wall is sampled at 31 interior radial positions, not only at its midpoint;
- field evidence is separated from Marching Tetrahedra mesh evidence.

This is a scalar-field retention test. It does not claim that a closed mesh, browser render or persistent matter operation has passed.

## Fixed physical specimen and matrix

| Parameter | Value |
|---|---:|
| Sphere radius | 10 wu |
| Physical tunnel radius | 1.333333 wu |
| Padding | 5 cells per side |
| Physical wall A | 1.000000 wu |
| Physical wall B | 0.333333 wu |
| Physical wall C | 0.066667 wu |
| Grid phase values per axis | -0.4, -0.2, 0, +0.2, +0.4 |
| Independent XYZ phase combinations | 125 per resolution |
| Resolutions | 32³, 40³, 56³, 80³ |
| Total stored grids constructed | 500 |
| Interior radial samples per wall/phase | 31 |
| Total field profile samples | 46,500 |

Cell size is recalculated from the fixed radius and padding at each resolution. Tunnel radius is held at 4/3 wu; its cell-equivalent radius therefore changes with resolution. The low 32³ case has a 1.467-cell tunnel radius and is retained as a coarse challenge case, not as the primary comparison. At 40³ and above, the tunnel radius is 2.0, 3.067 and 4.667 cells respectively.

At each phase, the test chooses an X-plane whose analytic outer section radius equals tunnel radius plus the physical wall thickness. It samples 31 evenly spaced points strictly inside the analytic material interval from tunnel wall to host boundary. Every probe is first required to be analytic solid, then classified using the stored Float64 samples and the same trilinear interpolation order used in the PLANET-001 viewer field lookup.

## Results

The table reports:
- **midpoint solid phases:** how many of the 125 phase combinations classify the wall midpoint as solid;
- **any solid phases:** how many combinations retain at least one of the 31 interior profile samples as solid;
- **solid profile samples:** number of solid classifications among all 125 × 31 = 3,875 interior samples.

| Resolution | Cell size (wu) | Tunnel radius (cells) | Wall (wu) | Wall (cells) | Midpoint solid phases | Any solid phases | Solid profile samples |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 32³ | 0.909091 | 1.467 | 1.000000 | 1.100 | 80/125 | 108/125 | 1,756/3,875 |
| 32³ | 0.909091 | 1.467 | 0.333333 | 0.367 | 5/125 | 7/125 | 90/3,875 |
| 32³ | 0.909091 | 1.467 | 0.066667 | 0.073 | 0/125 | 0/125 | 0/3,875 |
| 40³ | 0.666667 | 2.000 | 1.000000 | 1.500 | 125/125 | 125/125 | 3,171/3,875 |
| 40³ | 0.666667 | 2.000 | 0.333333 | 0.500 | 12/125 | 29/125 | 265/3,875 |
| 40³ | 0.666667 | 2.000 | 0.066667 | 0.100 | 0/125 | 0/125 | 0/3,875 |
| 56³ | 0.434783 | 3.067 | 1.000000 | 2.300 | 125/125 | 125/125 | 3,711/3,875 |
| 56³ | 0.434783 | 3.067 | 0.333333 | 0.767 | 15/125 | 42/125 | 494/3,875 |
| 56³ | 0.434783 | 3.067 | 0.066667 | 0.153 | 0/125 | 0/125 | 0/3,875 |
| 80³ | 0.285714 | 4.667 | 1.000000 | 3.500 | 125/125 | 125/125 | 3,862/3,875 |
| 80³ | 0.285714 | 4.667 | 0.333333 | 1.167 | 80/125 | 115/125 | 1,808/3,875 |
| 80³ | 0.285714 | 4.667 | 0.066667 | 0.233 | 0/125 | 5/125 | 60/3,875 |

The 40³ baseline and the 27-phase first expansion are subsumed by this larger independent-axis result; this is the more useful comparison for future work.

## Interpretation

1. **1.0 wu wall:** robustly retains its midpoint at all 125 phases from 40³ upward. At 32³, where the tunnel radius is only 1.467 cells, both the wall and bore are near the coarse-resolution limit.
2. **0.333333 wu wall:** remains strongly phase-sensitive through 56³. At 80³ its midpoint is solid in 80/125 phases, and some material is found in 115/125 phases, but that is not phase-robust preservation. Only 1,808 of 3,875 interior profile samples are classified as material.
3. **0.066667 wu wall:** has no midpoint classified as solid at any tested resolution. At 80³, only five phase combinations retain any of the 31 profile samples, totalling 60/3,875 samples. This is a rare thin residue, not reliable wall preservation.

There is no single universal minimum-feature-size threshold established here. The data shows a phase/resolution envelope for this one analytic sphere-plus-cylinder specimen and this sampling scheme. A feature that is nominally more than one cell thick can still be phase-sensitive (the 0.333333 wu wall at 80³ is 1.167 cells thick but does not pass all 125 midpoint phases).

## Float32 display-copy cross-check

A separate numeric check compared the CPU Float64 trilinear result with an emulation of the viewer's Float32 R32F upload and high-precision shader interpolation order at the same 46,500 wall-profile points.

- sign mismatches between the Float64 and Float32-emulated classifications: **0** at each of the four resolutions;
- maximum absolute numeric difference: approximately 2.58e-6 wu.

This is not a real WebGL driver test and does not replace browser compilation/rendering evidence. It does indicate that Float64-to-Float32 display conversion is not the cause of the large sign-loss observed in these profiles.

## Exact-source and test provenance

The committed test is `tests/planet-001-fixed-scale-phase-resolution.test.js`. It imports:
- `src/core/surface/ScalarVertexGrid.js`, Git blob `06d100a5540e5e9bc00680a669565c6aac1f18c5`;
- `src/core/geometry/topologyTruth.js`, Git blob `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`.

Both source copies were hash-checked against the exact repository blobs at product baseline `b4b82ed`. The test file's Git blob is `82913f8a89aa18dc86fb7a2622059014918a6bc5`.

Command: `node --test tests/planet-001-fixed-scale-phase-resolution.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 6.4 seconds.

The earlier `tests/planet-001-stress-slice-phase-baseline.test.js` was also rerun using exact-hash-matched `ScalarVertexGrid.js`, `marchingTetrahedra.js`, `topologyTruth.js`, `planetSpecimen.js` and the test itself: **1/1 passed**.

**Not run:** full repository `npm test`, `npm run check`, `npm run build`; actual browser WebGL/interaction QA; full independent-phase mesh-section matrix; Owner acceptance. The local environment still cannot resolve `github.com`, so this does not represent an exact full checkout or native whole-repository test run. No GitHub Actions workflow was triggered.

## Next campaign gates

1. **Exact projection separation:** on a bounded subset of the matrix, run the exact repository section extractors for stored trilinear field and Marching Tetrahedra mesh, then report topology and geometric error separately against the same analytic circles. The 500-grid study above is field-only.
2. **3D feature retention:** test points and small cross-sections around the tunnel wall away from the single selected X-plane; check whether this field-only result generalizes around the full curved host.
3. **Representation alternatives:** compare feature certificates, bounded local refinement and uniform resolution against the same fixed-world-scale truth/probe suite. Do not select architecture until they are compared on common evidence.
4. **Delivery gate, in parallel:** restore an exact full source checkout in a controlled runtime, run native `npm test`, `npm run check`, `npm run build`, then browser-verify the visible stress-slice build. A focused negative-control PASS does not close this gate.
