# Planet Matter Lab

A web-first research laboratory for a globally curved, adaptive, editable planetary matter system.

The project is not a spherical Minecraft clone. It investigates a real three-dimensional planet whose matter may change geometry and computational representation without exposing seams or implementation partitions.

## Current research chain

- PR #1 — formal research foundation;
- PR #2 — analytic geometry and matter-ownership controls;
- PR #3 — raw Cartesian volumetric baseline;
- PR #4 — non-authoritative surface reconstruction;
- PR #5 — semantic topology and extraction boundaries;
- PR #6 — independent chunk coordinates and edit replay;
- PR #7 — deterministic snapshot publication;
- PR #8 — target-scoped dependency closure and failure isolation;
- PR #9 — exact versus narrow-band signed-distance locality;
- PR #10 — local revisions, late-result rejection, and content-signed snapshots;
- `lab/coarse-fine-baseline-v0` — first direct adaptive-resolution failure baseline.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary reconstruction erodes sharp features;
- manifold meshes may still have incorrect semantic topology;
- thin topology requires explicit feature-size guarantees;
- independently sampled chunks can exactly reproduce a monolithic uniform field;
- narrow-band storage restores local scalar invalidation for the current extractor;
- per-chunk revisions preserve unrelated work and reject stale results;
- content-signed snapshot schema v2 protects interior identity;
- exact agreement of all shared coarse-lattice samples does not produce a watertight coarse-fine surface;
- naive 2:1 extraction remains two open components even as global geometric errors decrease.

## Experiment families

- `GEO-*` — global geometry and local frames;
- `MAT-*` — authoritative matter ownership and recovery;
- `CAR-*` — raw volumetric baselines;
- `SUR-*` — rebuildable surface projections;
- `TOP-*` — semantic topology;
- `CHN-*` — independent chunks and bounded publication;
- `SDF-LOCALITY-*` — scalar edit footprint and narrow-band preservation;
- `CHUNK-REVISION-RACE-*` — per-chunk requirements and in-flight result ordering;
- `NAIVE-COARSE-FINE-*` — frozen adaptive-transition failure baseline.

## Verification

```bash
npm run check
npm test
npm run results:cartesian
npm run results:surface
npm run results:topology
npm run results:chunks
npm run results:publication
npm run results:partial-publication
npm run results:sdf-locality
npm run results:revision-race
npm run results:coarse-fine
npm run build
```

The current reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
