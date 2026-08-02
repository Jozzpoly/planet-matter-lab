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
- `lab/partial-publication-v0` — target-scoped dependency closure and failure isolation.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary reconstruction erodes sharp features;
- manifold meshes may still have incorrect semantic topology;
- thin topology requires explicit feature-size guarantees;
- independently sampled chunks can exactly reproduce a monolithic field under one integer global lattice and operation set;
- local completion does not grant publication authority;
- target publication requires a complete, current, face-compatible dependency closure;
- failures outside that closure do not block an unrelated target.

## Experiment families

- `GEO-*` — global geometry and local frames;
- `MAT-*` — authoritative matter ownership and recovery;
- `CAR-*` — raw volumetric baselines;
- `SUR-*` — rebuildable surface projections;
- `TOP-*` — semantic topology;
- `CHN-001..006` — independent chunks and all-domain publication;
- `CHN-007..012` — target-scoped partial publication.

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
npm run build
```

The current reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
