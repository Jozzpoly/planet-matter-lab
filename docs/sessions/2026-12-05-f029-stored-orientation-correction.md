# Session — F-029 stored-sample orientation correction

**Date:** 2026-12-05 (Europe/Warsaw)  
**Working branch:** `revival/boot-to-planet-v0`  
**Starting HEAD:** `439ea7eb934aac29335d26cfe756ca4dd65aeb58`  
**Resulting HEAD:** `4419ed07fdf1a1058b516b04291dd432a151e230`

## Scope

Continue the agreed conservative sequence without touching `main`, running GitHub Actions, or promoting adaptive TOP-009 work.

## Source finding

The regular `src/core/surface/marchingTetrahedra.js` interpolated triangle positions from the populated `ScalarVertexGrid.values`, but oriented faces through finite-difference queries to the live `grid.sampler`. The existing F-029 regression deliberately demonstrated that negating only the callback reversed winding while leaving stored samples and triangle positions unchanged.

Track C S0a contains a useful bounded donor: orientation from the centroids of the tetrahedron's non-positive and positive vertices. This donor was used only for the orientation witness; the Track C extractor, interpolation model, and architecture were not imported.

## Change

Regular Marching Tetrahedra now:
- classifies each tetrahedron from its four stored scalar samples;
- computes inside and outside vertex centroids;
- orients each triangle from inside toward outside;
- does not query `grid.sampler` after grid population;
- declares the orientation witness in report metadata.

The existing regression was inverted into an acceptance test: sampler inversion and sampler removal must leave every triangle position and winding unchanged; normals must point outward for the bounded sphere fixture.

## Commits

- Extractor: `416486679776682c130a4f0cd9ab6d2945a9e171`
- Focused regression: `1b8e88990e8f3f71f0428d1c7d0dc115a7c20363`
- Failure Atlas status: `b356564d1c418e22691285b2953904f2514ecfd1`
- F-029 provenance note: `4419ed07fdf1a1058b516b04291dd432a151e230`

## Verification evidence

Because the container cannot resolve `github.com`, the complete repository could not be cloned and the native project suite/build could not be invoked. Node v22.16.0 is available.

A minimal local harness was assembled from the three exact files used by the focused regression. The Git blob SHA-1 of each local file was checked against the exact blob returned from the current GitHub branch:
- `src/core/surface/marchingTetrahedra.js`: `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `tests/marching-tetrahedra-orientation.test.js`: `d32deed302a51b593145c64dfb07cdc17fac9d25`
- `src/core/surface/ScalarVertexGrid.js`: `06d100a5540e5e9bc00680a669565c6aac1f18c5`

Results:
- `node --test tests/marching-tetrahedra-orientation.test.js`: **1/1 passed**
- `node --check` on all three files: **passed**

This is a focused exact-source module result, not a full repository result. `npm test`, `npm run check`, `npm run build`, browser rendering, interaction QA and Owner review remain pending. The F-029 correction is not called fixed/core-verified until the native suite runs.

## Boundaries left open

- F-027 remains: the stored trilinear field and six-tetrahedron piecewise-linear projection are different interpolation models and their section geometry can disagree.
- F-030 remains: the separate 2:1 transition extractor still has a live-callback/stored-value provenance gap.
- TOP-009 adaptive transition integration remains deferred.
- No Actions run was started.
- `main` was not changed and remains at `351f7005555b65e63d1f1fee501c6246c7ef9531`.
- No browser or Owner-visible lab release was produced in this session.
