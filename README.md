# Planet Matter Lab

A web-first research laboratory for a globally curved, adaptive, editable planetary matter system.

The project is not a spherical Minecraft clone and does not assume that a voxel is a visible cube. Its central problem is the representation of a real three-dimensional planet whose matter can change shape and computational representation without exposing seams, patch transitions, or implementation artifacts.

## Current phases

- `research/foundation-v0` — formal research foundation, draft PR #1;
- `lab/scaffold-v0` — analytic geometry and matter-ownership controls, draft PR #2;
- `lab/cartesian-baseline-v0` — general experiment registry, recoverable transactions, and first volumetric Cartesian baseline;
- `lab/surface-reconstruction-v0` — smooth and sharp non-authoritative isosurface reconstruction baseline.

## Implemented experiments

- `GEO-001@1` — deterministic analytic sphere sampling;
- `GEO-002@1` — full great-circle closure;
- `GEO-003@1` — cross-scale local-frame round trips;
- `MAT-001@1` — authoritative matter ownership transfer;
- `MAT-002@1` — crash-recoverable write-ahead ownership transactions;
- `CAR-001@1` — Cartesian sphere occupancy, phase sensitivity, and raw slices;
- `CAR-002@1` — rotated sharp-cube anisotropy;
- `SUR-001@1` — smooth sphere isosurface reconstruction;
- `SUR-002@1` — sharp rotated-cube feature preservation.

The Cartesian sweep rejects exposed cube faces as final Euclidean geometry while retaining Cartesian occupancy as a possible hidden correctness substrate. The surface sweep then shows that a rebuildable smooth surface removes the approximately 50% `L1` bias, while ordinary reconstruction still erodes sharp features. See `docs/11_CARTESIAN_BASELINE_NOTE.md`, `docs/12_SURFACE_RECONSTRUCTION_NOTE.md`, and `results/`.

## Local verification

```bash
npm run check
npm test
npm run build
npm run results:cartesian
npm run results:surface
```

The current laboratory has no external runtime or build dependencies. Read `AI_PROJECT_MEMORY.md` and the numbered files in `docs/` before significant changes.
