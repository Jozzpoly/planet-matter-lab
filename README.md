# Planet Matter Lab

A web-first research laboratory for a globally curved, adaptive, editable planetary matter system.

The project is not a spherical Minecraft clone and does not assume that a voxel is a visible cube. It investigates a real three-dimensional planet whose natural matter may change shape and computational representation without exposing seams, patch transitions, or implementation artifacts.

## Current research chain

- `research/foundation-v0` — formal research foundation, draft PR #1;
- `lab/scaffold-v0` — analytic geometry and matter-ownership controls, draft PR #2;
- `lab/cartesian-baseline-v0` — raw volumetric Cartesian baseline, draft PR #3;
- `lab/surface-reconstruction-v0` — non-authoritative smooth/sharp reconstruction, draft PR #4;
- `lab/topology-boundaries-v0` — thin matter, tunnels, cavities, and extraction partitions, draft PR #5;
- `lab/independent-chunks-v0` — independently sampled chunk-coordinate and edit-replay contracts, draft PR #6;
- `lab/chunk-publication-v0` — snapshot revision, face agreement, and deterministic publication contracts.

## Main conclusions so far

- visible cube faces encode a Cartesian `L1` metric, not Euclidean surface geometry;
- a rebuildable isosurface can recover smooth Euclidean geometry from a hidden Cartesian field;
- ordinary reconstruction still erodes sharp features;
- closed manifold meshes may nevertheless have incorrect semantic topology;
- thin shells become phase-unstable below roughly two cells in the current reference pair;
- independently sampled uniform chunks reproduce monolithic extraction exactly when they derive vertices from one integer global lattice and replay the same edit set;
- missing edits and coordinate drift create measurable seams;
- worker arrival order must not define world identity;
- stale revisions, operation-set disagreement, duplicate conflicts, missing chunks, and shared-face disagreement block publication before geometry becomes visible.

## Implemented experiment families

- `GEO-*` — global geometry and local-frame controls;
- `MAT-*` — authoritative ownership and crash-recoverable transactions;
- `CAR-*` — raw Cartesian volume and anisotropy;
- `SUR-*` — smooth and sharp surface reconstruction;
- `TOP-*` — semantic topology and extraction partitions;
- `CHN-001..003` — independent chunk sampling, edit replay, and fault injection;
- `CHN-004..006` — deterministic snapshot publication and invalid-neighborhood rejection.

## Local verification

```bash
npm run check
npm test
npm run results:cartesian
npm run results:surface
npm run results:topology
npm run results:chunks
npm run results:publication
npm run build
```

The laboratory currently has no external runtime or build dependencies. Read `AI_PROJECT_MEMORY.md` and the numbered files in `docs/` before significant changes.
