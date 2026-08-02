# Planet Matter Lab

A web-first research laboratory for globally curved, adaptive, editable planetary matter.

The project is not a spherical Minecraft clone. It investigates one real three-dimensional planet whose matter may change geometry and computational representation without exposing seams or implementation partitions.

## Current research chain

PRs #1–#10 establish the formal method, analytic controls, Cartesian field baseline, reconstruction limits, topology evidence, independent chunks, bounded publication, narrow-band locality, and per-chunk revision correctness.

- PR #11 — naive 2:1 coarse–fine failure baseline;
- PR #12 — planar zipper and refinement-retreat negative controls;
- PR #13 — finite tetrahedral transition slab and first hands-on playground;
- PR #14 — movable transition stress lab, sharp-feature evidence, and browser-verified interaction delivery.

## Current result

The finite 2:1 transition volume replaces one coarse-cell layer rather than covering its crack.

Its first smooth/topological battery reports:

- expected topology: `32/32`;
- exact fine-side exit: `32/32`;
- exact coarse-side exit: `32/32`;
- duplicate-free output: `32/32`;
- order-independent canonical identity: `32/32`.

The sharp-feature stress battery moves the LOD plane and intersects it with exact plane and wedge cuts:

- exact fine and coarse exits: `36/36`;
- duplicate-free output: `36/36`;
- visible sharp-feature loss: `36/36`;
- expected topology: `35/36`;
- maximum feature area beyond the 7.5-degree normal contract: about `32.7652%`;
- maximum local feature-normal error: about `94.1100°`.

The isolated topology failure is reproduced unchanged by the full-fine control. It is therefore a shared scalar-only extraction failure at an exact sharp intersection, not a transition-exit failure.

The transition slab remains the leading bounded smooth adaptive candidate. Scalar-only Marching Tetrahedra is formally insufficient for persistent walls, planes, creases, corners, and technical cuts.

## Hands-on laboratory

Serve the repository through a local static server:

```bash
python -m http.server 8000
```

Open either:

```text
http://localhost:8000/transition-slab.html
http://localhost:8000/transition-stress.html
```

`transition-slab.html` is now the familiar canonical route and redirects to the current Transition Stress Lab. The current page visibly identifies itself as `CURRENT`.

The archived PR #13 smooth positive control remains available as:

```text
http://localhost:8000/transition-slab-control.html
```

The current stress lab provides:

- automatic recomputation after parameter changes — no `Run` button;
- exact plane-cut and rotated-wedge scenes;
- integer coarse-cell movement of the LOD boundary;
- separate topological and sharp-feature failure overlays;
- live component, Euler, exit, truth-distance, and feature-normal metrics;
- `1/2/3` comparison keys;
- `[` and `]` LOD movement;
- `R` reset of scene, mode, parameters, LOD boundary, and camera, including while a field owns focus;
- JSON export.

Evidence-layer visibility is intentionally preserved by the experiment reset.

The main research instrument remains available through `index.html`.

## Browser verification

PR #14 uses a dependency-free Chrome DevTools Protocol smoke test. It opens the familiar route in a real headless Chrome instance, verifies the redirect and current build identity, changes LOD without clicking a button, requires a new completed result, presses `R` while a numeric field owns focus, requires restored defaults and a third result, audits browser errors/warnings, and captures a 1600×900 screenshot plus JSON report.

The verified UI revision is:

```text
pr14-ui-review-2
```

Current interaction status:

- implemented: yes;
- core-verified: yes;
- browser-verified: yes;
- user-verified in the user's Windows environment: pending.

The full failure analysis and delivery rules are in `docs/23_INTERACTION_DELIVERY_REVIEW.md`.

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
- a finite transition volume can reconcile the tested fine/coarse exits without a skirt;
- moving that transition does not remove the need for persistent sharp-feature information;
- full-fine and adaptive scalar-only extraction can fail identically at an exact plane/crease intersection;
- the next fundamental candidate is a persistent feature certificate or equivalent Hermite constraint.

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
- `TRANSITION-SLAB-*` / `LOD-001` — finite 3D adaptive transition candidate;
- `TRANSITION-STRESS-*` — movable LOD and persistent-feature falsification battery.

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
npm run results:transition-stress
npm run build
npm run browser:transition
```

CI runs the complete numerical evidence and rendered browser interaction as separate parallel gates. The reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
