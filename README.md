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
- PR #11 — naive 2:1 coarse-fine failure baseline;
- PR #12 — planar zipper and refinement-retreat negative controls.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary reconstruction erodes sharp features;
- manifold meshes may still have incorrect semantic topology;
- thin topology requires explicit feature-size guarantees;
- independently sampled uniform chunks can exactly reproduce a monolithic field;
- narrow-band storage restores local scalar invalidation for the current extractor;
- per-chunk revisions preserve unrelated work and reject stale results;
- exact shared scalar samples do not produce a valid coarse-fine surface;
- a planar zipper can remove all boundary edges while failing topology and producing 88–90 degree normal error;
- moving the LOD boundary by refinement only succeeds after the coarse side stops representing the surface;
- the next serious adaptive candidate must reconstruct a finite three-dimensional transition volume.

## Experiment families

- `GEO-*` — global geometry and local frames;
- `MAT-*` — authoritative matter ownership and recovery;
- `CAR-*` — raw volumetric baselines;
- `SUR-*` — rebuildable surface projections;
- `TOP-*` — semantic topology;
- `CHN-*` — independent chunks and bounded publication;
- `SDF-LOCALITY-*` — scalar edit footprint and narrow-band preservation;
- `CHUNK-REVISION-RACE-*` — per-chunk requirements and in-flight result ordering;
- `NAIVE-COARSE-FINE-*` — frozen adaptive-transition failure baseline;
- `COARSE-FINE-STRATEGY-CONTROLS-*` — rejected planar-cover and retreat responses.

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
npm run results:coarse-fine-strategies
npm run build
```

The current reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
