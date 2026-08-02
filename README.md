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
- `lab/chunk-revision-race-v0` — local revisions, late-result rejection, and content-signed snapshots.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary reconstruction erodes sharp features;
- manifold meshes may still have incorrect semantic topology;
- thin topology requires explicit feature-size guarantees;
- independently sampled chunks can exactly reproduce a monolithic field under one integer global lattice and operation set;
- target publication requires a complete, compatible dependency closure;
- a local zero-set edit may have a non-local exact-SDF footprint;
- a conservative narrow band restores scalar locality while preserving the current reference mesh;
- global commit order does not require one global chunk revision;
- late affected work is rejected while unrelated in-flight work remains valid;
- face-only snapshot identity is insufficient; subsequent phases use content-signed snapshot schema v2.

## Experiment families

- `GEO-*` — global geometry and local frames;
- `MAT-*` — authoritative matter ownership and recovery;
- `CAR-*` — raw volumetric baselines;
- `SUR-*` — rebuildable surface projections;
- `TOP-*` — semantic topology;
- `CHN-001..012` — independent chunks and bounded publication;
- `SDF-LOCALITY-*` — scalar edit footprint and narrow-band preservation;
- `CHUNK-REVISION-RACE-*` — per-chunk requirements and in-flight result ordering.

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
npm run build
```

The current reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
