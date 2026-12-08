# CAVE-001 walkable-room and adaptive band research — 2026-12-08

**Status:** isolated research evidence; not integrated into the product, renderer, default specimen, or build.
**Working product branch at experiment start:** `revival/boot-to-planet-v0` @ `39db093fb3fae3ac5420d49a750048bef91fe6fe`.

## 1. Recovery and evidence boundary

The research was recovered from the isolated workspace `/mnt/data/pml-geometry-spike`. The current branch was rechecked: it remained at `39db093fb3fae3ac5420d49a750048bef91fe6`; no product source/test files were changed by this experiment.

The alternate profile is named `walkable-room-v1`. The legacy `radial-chamber-v0` remains the default in the isolated specimen adapter. The Owner's 385/385, 233-module syntax check and build PASS still apply only to exact archive `dd72e624c305bd091523bdd3a4ff9e7c0b6aa93e`. The current branch tip has no Owner native receipt. The Owner's later `e418f586...` package had a 384/385 result; the capability-validation literal is now aligned in `39db093`, but that exact branch tip has not been run by the Owner.

The final isolated Node suite was de-duplicated and rerun: **37/37 PASS** on Node v22.16.0. This is not the repository-wide npm test/check/build gate. The adaptive matrix below is a separate set of 15 saved scenario outputs, re-aggregated during recovery. One forward/reverse ordering comparison exists for the baseline scenario only; determinism was not swept across all 15 cases.

## 2. Alternate geometry

The candidate analytic truth is a spherical host with a rounded rectangular chamber and a two-segment bent capsule passage:

- host radius: 10 wu;
- chamber centre radius: 6.6 wu;
- rounded-box half extents: `[1.75, 1.50, 1.35]` wu;
- corner radius: 0.28 wu;
- passage radius: 0.50 wu;
- smooth-union blend: 0.16 wu.

The exit direction is calculated from the final capsule segment's actual intersection with the host sphere; it is not silently replaced by the chamber radial axis. The profile uses positive-air / negative-solid signed implicit values, **not an exact signed-distance field**. It reports unresolved gradients at active-feature ties. It defines no gravity.

The canonical isolated tests cover six radial placements, camera presets, and 56³ stored trilinear samples across six placements × three grid phases. The mesh remains one closed genus-zero manifold in the sampled 56³ cases. The finite comparison sphere of radius 0.32 wu passes the discrete stored-field surface checks in that matrix. None of this makes the profile playable or authoritative.

## 3. 80/40 local band refinement

A narrow 80-cell fine band encloses the chamber and bent passage. Outside it, the host sphere uses a 40-cell grid. Two parallel 2:1 transition slabs connect the resolutions. The selected slab axis is the coordinate axis with the smallest absolute component of the cave radial direction; only cyclic even axis permutations are used, preserving the existing six-tetrahedron diagonal convention.

The 15 saved cases cover five radial placements:
`[3,2,6]`, `[0,1,0]`, `[-2,4,1]`, `[1,0,0]`, `[0,0,-1]`,
and three phases:
`[0,0,0]`, `[0.45,-0.45,0.25]`, `[-0.35,0.2,0.4]`.

Re-aggregation of the saved case JSON gives:

- 15/15 one closed genus-zero component; zero boundary, non-manifold and degenerate edges;
- 15/15 duplicate-free;
- all four fine/coarse exit triangulations exactly match;
- the candidate triangle subset selected inside the conservative cave-feature bounds matches the full 80-cell reference;
- transition extraction invokes no analytic sampler: values are read from stored fine-grid Float64 samples;
- coarse/fine shared coordinates and values have maximum delta zero;
- all transition triangle centroids classify as host-exterior; none classify as cave-interior or unresolved.

Cost and geometry:

| Metric | Adaptive 80/40 band | Full 80 |
|---|---:|---:|
| Stored samples | 256,857–268,298 | 531,441 |
| Surface triangles | 90,702–94,918 | 157,148–158,244 |
| Interleaved GPU buffer | 6.53–6.83 MB | about 11.31–11.39 MB |

Across the 15 cases, sample savings are 49.51–51.67%; buffer savings are 39.95–42.28%. Relative surface-area difference is 0.0301–0.0319%, signed-volume difference 0.0628–0.0666%. The maximum measured normal-angle mismatch across the four exits is 2.651°; no interface edge is missing or non-unique.

These measurements are promising, not a general adaptive-meshing acceptance. The transition-host test samples triangle centroids and is supported by a conservative feature-bound buffer; it is not a formal continuous proof over every triangle point. Forward/reverse canonical-hash equality was checked only for radial `[3,2,6]`, phase `[0,0,0]`.

## 4. Corrected finite-body clearance test

An earlier 80³ clearance report claimed 31 path centres while its loop actually ran 11. That report was not accepted as evidence. The script was corrected to derive the loop count from the configured value.

A second issue was separated: on half-extent 11, some larger comparison spheres extended outside the bounded sample domain. Those points were `outside-domain`, not demonstrated collisions. The corrected extended-domain run uses half-extent 11.5 wu and 80 cells per axis (cell size 0.2875 wu).

For each of 18 orientation/phase cases, both passage segments are sampled at 31 centre positions. Each centre checks itself and 128 Fibonacci-distributed sphere-surface points: **143,964 query samples per body radius**.

| Comparison sphere radius | Result |
|---:|---|
| 0.42 wu | 18/18 pass; 0 classification failures; 0 unresolved gradients |
| 0.44 wu | 18/18 pass; 0 failures; 0 unresolved gradients |
| 0.46 wu | 18/18 pass; 0 failures; 0 unresolved gradients |
| 0.47 wu | 18/18 pass; 0 failures; 0 unresolved gradients |
| 0.472 wu | 18/18 pass; 0 failures; 0 unresolved gradients |
| 0.475 wu | 18/18 pass; minimum field margin only +0.001765 |
| 0.478 wu | 31 sampled failures |
| 0.48 wu | 310 sampled failures |

This locates a discrete sampled boundary between 0.475 and 0.478 wu for this profile, grid and set of routes. The 0.475 result has too little margin to recommend as a usable body size. This is not a continuous sphere/capsule sweep, a controller, or a collision-authority result.

## 5. Hard limits

1. The adaptive experiment emits a surface mesh and sample store; it does **not** yet provide a hybrid fine/coarse/transition scalar query.
2. Scalar-value continuity and gradient semantics inside the transition volumes have not yet been tested away from the four shared exits. The existing stored-trilinear query must not be silently replaced by a tetrahedral PL interpolant.
3. The adaptive structure is one pair of parallel 2:1 slabs. It does not cover 3D band corners, intersecting planes, general chunk ownership/publication, revisions, or arbitrary LOD.
4. The prototype uses an isolated extraction/transition implementation. It has not been factored into the repository's existing transition/feature kernel.
5. The profile has no gravity, continuous collision, character motor, material ownership, persistence, excavation, or Owner product acceptance.
6. No CAVE browser route renders this candidate. No repository-wide native gate was run on current branch HEAD `39db093`.

## 6. Next research task

Build an isolated, read-only **adaptive piecewise-linear field query** over the same fine, coarse and 22-tetrahedron transition partition. Prove scalar-value continuity on all four exits; identify and report unresolved gradients on tetrahedron and region boundaries; compare its classification and zero set with the existing stored-trilinear query and the emitted PL surface. Keep it explicitly non-authoritative. Only after that should it be considered for an inspect-only section view. Do not change the default CAVE profile or send an Owner build as part of this research step.

## 7. Local source/evidence snapshot

The recovered workspace was kept separately from the product tree at `/mnt/data/pml-geometry-spike`; a working reproduction copy is under `/mnt/data/pml-recovery/research/cave-walkable-band-refinement-v1`. Important source checksums from the recovered workspace:

- `CaveWalkablePlanetTruth.js`: `5ebf0e92edad79f4bba03ff0d9ee1f6db9be7d9a343c51b99636bbedb21619d7`
- `CavePlanetSpecimen.js`: `06b97bab633dc1054562d7b865ebfc93f1d1f922d2bf1e14e180b4ff9311ad2f`
- `CaveCameraPresets.js`: `8977c43fce3c7b13d0fe642123a73c753f423919bc62d821a2bcf22809fb5d3a`
- `band-refinement-axis-experiment.mjs`: `ed2b2d470939c7a18c587d07d3bf088e8660f04aefb83887244c484561b5993f`
- `PML_LOCAL_BAND_REFINEMENT_MATRIX_2026-12-08.json`: `7cff52aedb367204dd4a27de54cbc05a0f089fc05cbf046d52f7f5c09e83556c`
