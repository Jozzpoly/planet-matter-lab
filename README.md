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
- `lab/sdf-locality-v0` — exact versus truncated signed-distance edit locality.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary reconstruction erodes sharp features;
- manifold meshes may still have incorrect semantic topology;
- thin topology requires explicit feature-size guarantees;
- independently sampled chunks can exactly reproduce a monolithic field under one integer global lattice and operation set;
- local completion does not grant publication authority;
- target publication requires a complete, current, face-compatible dependency closure;
- failures outside that closure do not block an unrelated target;
- a local zero-set edit may have a non-local exact-SDF footprint;
- a bounded narrow band can recover scalar locality while preserving the current reference mesh exactly.

## Experiment families

- `GEO-*` — global geometry and local frames;
- `MAT-*` — authoritative matter ownership and recovery;
- `CAR-*` — raw volumetric baselines;
- `SUR-*` — rebuildable surface projections;
- `TOP-*` — semantic topology;
- `CHN-001..012` — independent chunks and bounded publication;
- `SDF-LOCALITY-*` — scalar edit footprint and narrow-band preservation.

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
npm run build
```

The current reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
