# Planet Matter Lab

A web-first research laboratory for globally curved, adaptive, editable planetary matter.

The project is not a spherical Minecraft clone. It investigates one real three-dimensional planet whose matter may change geometry and computational representation without exposing seams or implementation partitions.

## Current research chain

PRs #1–#10 establish the formal method, analytic controls, Cartesian field baseline, reconstruction limits, topology evidence, independent chunks, bounded publication, narrow-band locality, and per-chunk revision correctness.

- PR #11 — naive 2:1 coarse–fine failure baseline;
- PR #12 — planar zipper and refinement-retreat negative controls;
- PR #13 — finite tetrahedral transition slab and first hands-on playground;
- PR #14 — movable transition stress lab, sharp-feature evidence, and browser-verified interaction delivery;
- PR #15 — Foundation Grounding v0: explicit draft/applied state, committed run identity, canonical controls, and full browser matrix.

## Current representation result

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

## Foundation Grounding v0

Before the first persistent feature certificate, laboratory semantics are being grounded.

The new instrument separates:

- **draft configuration** — what the controls currently contain;
- **validation state** — hard errors and non-blocking research warnings;
- **committed run** — the immutable configuration and result actually represented by the viewport and metrics;
- **view state** — camera and evidence-layer visibility.

A visible result always has:

- run sequence;
- deterministic applied-configuration hash;
- explicit subject role;
- independent topology, interface-exit, and feature-fidelity status.

Invalid input never silently relabels an older mesh. The last correct result may remain visible only as:

```text
FROZEN LAST VALID RUN — CURRENT DRAFT WAS NOT APPLIED
```

Three comparison modes have explicit roles:

- `1` / full-fine — reference control;
- `2` / naive split — negative control;
- `3` / transition slab — candidate.

Controls and evidence layers that do not apply to the selected mode are disabled or reported as `N/A`.

The full design review and outcome are recorded in:

- `docs/24_FOUNDATION_GROUNDING_REVIEW.md`;
- `docs/25_FOUNDATION_GROUNDING_OUTCOME.md`.

## Hands-on laboratories

Serve the repository through a local static server:

```bash
python -m http.server 8000
```

Current grounded instrument:

```text
http://localhost:8000/foundation-grounding.html
```

Previous instruments remain available for regression and comparison:

```text
http://localhost:8000/transition-slab.html
http://localhost:8000/transition-stress.html
http://localhost:8000/transition-slab-control.html
http://localhost:8000/index.html
```

The Foundation Grounding Lab provides:

- automatic validation and recomputation without a `Run` button;
- explicit session states: boot, invalid draft, queued, computing, committed, and runtime error;
- draft hash and applied hash;
- frozen-evidence overlay for invalid drafts;
- dynamic LOD split bounds derived from resolution;
- hard-invalid versus out-of-contract research warnings;
- separate role, topology, interface-exit, and feature-fidelity cards;
- `1/2/3` comparison modes;
- `[` and `]` LOD movement;
- `R` experiment and camera reset, including while a numeric field owns focus;
- view-only evidence toggles that do not create scientific runs;
- pointer orbit and wheel zoom tracked separately from scientific runs;
- export bound to the committed applied hash.

## Browser verification

CI runs two browser layers:

1. the previous Transition Stress Lab smoke;
2. the Foundation Grounding interaction matrix.

The grounding matrix verifies:

- invalid phase `5` and radius `55` freeze rather than replace the committed result;
- recovery creates exactly one new committed run;
- resolution `48` derives LOD bounds `[-11, 10]`;
- all three subject roles and applicability rules;
- synchronized tabs and mode selector;
- layer toggles, native orbit, and wheel zoom do not increment run count;
- keyboard reset belongs to production code, not test instrumentation;
- export uses the committed hash;
- clean runtime and browser console;
- rendered screenshot at `1720×980`.

Grounding status:

- implemented: yes;
- core-verified: yes;
- browser-verified: yes;
- user-verified in the user's Windows environment: pending.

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
- draft state, applied state, scientific evidence, and view state must remain explicit and separate;
- the next fundamental representation candidate remains a persistent feature certificate or equivalent Hermite constraint, blocked until grounding is user-verified.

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
- `TRANSITION-STRESS-*` — movable LOD and persistent-feature falsification battery;
- `FOUNDATION-GROUNDING-*` — laboratory state ownership, input contract, and rendered interaction matrix.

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
npm run browser:grounding
```

CI runs complete numerical evidence and rendered interaction as independent gates. The reference laboratory has no external runtime dependencies. Read `AI_PROJECT_MEMORY.md` and `docs/` before significant changes.
