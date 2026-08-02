# Planet Matter Lab

A web-first research laboratory for globally curved, adaptive, editable planetary matter.

The project is not a spherical Minecraft clone. It investigates one real three-dimensional planet whose matter may change geometry and computational representation without exposing seams or implementation partitions.

## Current research chain

PRs #1–#10 establish the formal method, analytic controls, Cartesian field baseline, reconstruction limits, topology evidence, independent chunks, bounded publication, narrow-band locality, and per-chunk revision correctness.

- PR #11 — naive 2:1 coarse–fine failure baseline;
- PR #12 — planar zipper and refinement-retreat negative controls;
- PR #13 — finite tetrahedral transition slab and hands-on playground.

## Current result

The first finite 2:1 transition volume replaces one coarse-cell layer rather than covering its crack.

Across 32 deterministic scenarios — sphere, through-tunnel, spherical shell, and two disconnected bodies at four resolutions and two grid phases — the reference candidate currently reports:

- expected topology: `32/32`;
- exact fine-side exit: `32/32`;
- exact coarse-side exit: `32/32`;
- duplicate-free output: `32/32`;
- order-independent canonical identity: `32/32`.

This is a bounded research pass, not final architecture. Sharp features, rotated transitions, octree edge/corner meetings, materials, physics, collision, and dynamic refinement remain unresolved.

## Hands-on transition playground

Serve the repository through any local static server and open `transition-slab.html`.

```bash
python -m http.server 8000
```

Then open the local server in a browser and select `transition-slab.html`.

The playground lets you:

- switch instantly between full-fine, naive cracked, and volumetric transition results;
- test sphere, tunnel, shell, and disconnected-matter scenes;
- change resolution and grid phase;
- toggle fine, coarse, transition, interface-plane, and raw tetrahedral layers;
- orbit, zoom, inspect topology metrics, and export the current run;
- deliberately reduce shell thickness until semantic topology collapses.

The main research instrument remains available through `index.html`.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary reconstruction erodes sharp features;
- manifold validity is not semantic topology;
- narrow-band storage restores local scalar invalidation for the current extractor;
- per-chunk revisions preserve unrelated work and reject stale results;
- exact shared scalar samples do not create a valid coarse–fine surface;
- planar cover geometry can hide cracks while producing approximately 90-degree normal error;
- refinement retreat only succeeds after the LOD boundary leaves the active surface;
- a finite transition volume can reconcile the tested fine/coarse exits without a skirt.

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
- `COARSE-FINE-STRATEGY-CONTROLS-*` — rejected planar-cover and retreat responses;
- `TRANSITION-SLAB-*` / `LOD-001` — finite 3D adaptive transition candidate.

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
npm run results:transition-slab
npm run build
```

The reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
