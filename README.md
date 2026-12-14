# Planet Matter Lab

## Start here — Owner and new AI sessions

Read [Agent Entry](AGENT_ENTRY.md) first. It defines project identity, authority boundaries and the reading order.

Then read [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md) for stable work and evidence rules, [Product Roadmap](docs/ROADMAP.md) for the game-world capability path, and [Active Run](docs/ACTIVE_RUN.md) for the current execution state. [AI_HANDOFF.md](AI_HANDOFF.md) remains historical recovery material, not a live task queue. See the [documentation map](docs/README.md) for focused research navigation.

**Current executable checkpoints (2026-12-14):** canonical `main` runtime source checkpoint is `f4fa47a` (Viewer build-branch provenance fix); source/test checkpoint is `6555c01` (refreshed canonical-branch and CAVE Inspect source contracts). These exact checkpoints have not yet passed `npm test`, `npm run check` or `npm run build`. Muse's `maxDepth 14` physics candidate and surface-contact experiments remain local and uncommitted; the candidate is not on `main`. WORLD-001 is not yet a playable product: the gravity-aligned motor is not wired into the Viewer, there is no browser Play route receipt, and Owner acceptance has not occurred. Earlier Owner package receipts apply only to their recorded historical checkpoints. Resolve live HEAD and package identity before using any receipt.

A research-backed game/world project for one persistent, globally curved, editable planet. The laboratory exists to make the world possible and to expose when an implementation is wrong.

The project is not a spherical Minecraft clone. It investigates one real three-dimensional planet whose matter can change geometry and computational representation without exposing seams or implementation partitions. The destination is an inhabitable, materially editable world — not a collection of isolated research instruments.

## Product direction

The product roadmap is [docs/ROADMAP.md](docs/ROADMAP.md). Its proposed first convergence target, WORLD-001, joins a continuous exterior/interior route, finite-body presence, one spatially correct material operation, shared Play/Inspect world revision and durable save/reload. This is a strategic proposal, not an Owner-approved acceptance test or a final architecture decision.

Presence and Material Continuity proceed as connected workstreams. No universal cell, mesh, scalar field or Matter object has been selected as the planet's final authority.

## Canonical development line

`main` is the sole canonical working line. The former `revival/boot-to-planet-v0` and `research/track-c-c0` refs were deleted. Their commit histories remain reachable in `main` ancestry, but this does not mean every historical donor file is present in the current tree. Old campaign and lineage documents remain historical research records, not live branch instructions.

Current playable-planet campaign: https://github.com/Jozzpoly/planet-matter-lab/issues/21 (the earlier issue #18 retains historical package/continuity evidence).

## Repository structure

The live branch policy is one working line: `main`. Do not run old branch-cleanup scripts or recreate deleted refs. Resolve live HEAD and the source/test checkpoint separately; a documentation commit may advance HEAD without changing the executable package.

## Research workspace navigation

The Workbench and the Grounding, Transition Stress and Feature Projection instruments preserve useful, bounded research. They help inspect candidate representations and evidence; they do not themselves constitute an inhabited planet or material authority.

## Agent-operable research links

The Workbench's versioned `pmlw=1` behavior is specified in the historical [Lab Link-Control Contract v1](docs/LAB_LINK_CONTROL_CONTRACT_V1.md); its browser observations are limited to the exact 2026-12-06 build and do not imply current runtime verification.

The Workbench supports two levels of direct links.

Legacy default experiment:
```text
/?experiment=TOP-006%401
```

This selects a registered experiment and runs its default manifest.

Full validated Workbench state uses `pmlw=1`: a URL can carry the registered experiment key, the complete schema-checked manifest, selected evidence layers, a movable section coordinate and the EvidenceViewport yaw/pitch/zoom pose. Editing a valid draft, changing layers, moving the section or rotating/zooming the viewport updates the shareable URL. The manifest identity fields are locked to the selected registry entry; unknown keys, prototype keys, duplicate parameters and invalid values are rejected.

Planet Specimen 001 has a separate, versioned, read-only view contract. Use `pml=1` to restore the visible representation, section preset/coordinate, clipping state, sample overlay, read-only probe and camera pose. The Direct Link Control card on the specimen page exposes example profiles; manual UI changes update the shareable address.

These links reconstruct experiment/inspection state. They do not automatically export reports, edit matter, transfer ownership or commit world mutations. The Workbench link does not yet include an exact source/build SHA or measurement-code version; use the documented provenance boundary when comparing results across revisions.

For agent/tool clients, the machine-readable [agent capability map](agent-capabilities.json) exposes entrypoints, link schemas, evidence boundaries and known gaps. The production build copies this map into `dist/`, and primary instrument pages advertise it with `rel="alternate"`. The map is a committed snapshot, not a live health probe; resolve the live HEAD and use [Agent Entry](AGENT_ENTRY.md), [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md), [Product Roadmap](docs/ROADMAP.md) and [Active Run](docs/ACTIVE_RUN.md) for current state. Historical browser observations are tied to their package, date and browser context; an old open tab is not evidence of present runtime access or product acceptance. The default `127.0.0.1` address is host-local and not automatically reachable by a remote/cloud agent.

## Start locally

Requirements: Node.js `>=22.12.0`. From the repository root:

```bash
npm run serve
```

Then open `http://127.0.0.1:8123/`. No package installation is required for the local static server. To select another port, use `npm run serve -- --port 8000`.

Python's static server remains an alternative:

```bash
python -m http.server 8000
```

Then open `http://127.0.0.1:8000/`.

## Research history and current instruments

The PR history and research-result sections below preserve the scientific background and historical outcomes of the project. They are not a live task queue. Use the documentation map and Product Roadmap to select current work.


## First-run research chain (historical line; read the convergence map before extending it)

PRs #1–#10 establish the formal method, analytic controls, Cartesian field baseline, reconstruction limits, topology evidence, independent chunks, bounded publication, narrow-band locality, and per-chunk revision correctness.

- PR #11 — naive 2:1 coarse–fine failure baseline;
- PR #12 — planar zipper and refinement-retreat negative controls;
- PR #13 — finite tetrahedral transition slab and first hands-on playground;
- PR #14 — movable transition stress lab, sharp-feature evidence, and browser-verified interaction delivery;
- PR #15 — merged Foundation Grounding v0: explicit draft/applied state, committed run identity, canonical controls, and user-verified frozen evidence;
- PR #16 — draft plane/crease feature-certificate foundation.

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

Foundation Grounding separates:

- **draft configuration** — what the controls currently contain;
- **validation state** — hard errors and non-blocking research warnings;
- **committed run** — the immutable configuration and result represented by the viewport and metrics;
- **view state** — camera and evidence-layer visibility.

Invalid input never silently relabels an older mesh. The last correct result may remain visible only as:

```text
FROZEN LAST VALID RUN — CURRENT DRAFT WAS NOT APPLIED
```

The central contract is implemented, core-verified, browser-verified, and user-verified on Windows. PR #15 was merged as commit `f47fbad32a8474d11e21d32d9c7ae893b05842da`.

The full design review and outcome are recorded in:

- `docs/24_FOUNDATION_GROUNDING_REVIEW.md`;
- `docs/25_FOUNDATION_GROUNDING_OUTCOME.md`.

## Feature Certificate Foundation v0

PR #16 defines the smallest current semantic record for one exact plane and one exact two-plane crease before altering the visible extractor.

The certificate owns:

- stable certificate, operation, host-field, and host-surface IDs;
- normalized material half-space equations;
- stable feature-surface IDs;
- stable host-boundary incidence IDs;
- an exact canonical crease line;
- a finite conservative query AABB;
- revision and deterministic content signature.

Hermite point-normal samples, cell evidence, and meshes are derived projections. They do not own the feature.

Foundation battery:

- plane and crease;
- three rigid transforms;
- resolutions `8/16/24`;
- aligned and shifted grid phases;
- monolithic and reversed chunk-arrival derivation;
- `36` scenarios.

Current result:

- complete pass: `36/36`;
- exact primitive equations: `36/36`;
- stable IDs: `36/36`;
- partition-order independence: `36/36`;
- one certificate signature across LOD and phase: pass;
- maximum plane-equation error: about `7.77e-16`;
- maximum crease-equation error: about `2.22e-16`;
- crease-containing cells without a coincident line sample: `320`.

Candidate assessment:

```text
data-contract-pass-extractor-unproven
```

The result proves that feature meaning can survive independently from sampling. It does not yet prove a feature-preserving mesh, exact host clipping, certificate publication transactions, destruction, materials, collision, or LOD edge/corner meetings.

See:

- `docs/26_FEATURE_CERTIFICATE_FOUNDATION.md`;
- `results/FEATURE_CERTIFICATE_FOUNDATION_V0.md`;
- `results/feature-certificate-foundation-v0.canonical.json`.

## Hands-on laboratories

With `npm run serve` running on the default port, the current source tree exposes these instruments:

- `http://127.0.0.1:8123/` — main research index;
- `http://127.0.0.1:8123/foundation-grounding.html` — Foundation Grounding, whose central draft/committed/frozen contract was Owner-verified on Windows in 2026-08;
- `http://127.0.0.1:8123/feature-projection.html` — scalar-only versus feature-constrained full-fine projection;
- `http://127.0.0.1:8123/transition-stress.html` — movable transition stress lab;
- `http://127.0.0.1:8123/transition-slab.html` — canonical transition-slab route;
- `http://127.0.0.1:8123/transition-slab-control.html` — archived smooth positive control.

The Feature Projection instrument and its browser test scripts exist in this branch. Its frozen numerical result is `full-fine-projection-pass-adaptive-unproven`. Do not infer Owner verification or adaptive compatibility from that core result.

## Newly exposed volumetric topology experiments

The revival Workbench registry now includes four pre-existing topology experiments, each with its own reproducible manifest and derived triangle-mesh evidence:

- `TOP-001` — thin spherical shell; tests whether two closed boundary components survive sampling;
- `TOP-002` — a through-tunnel across a spherical host; tests a single connected genus-one surface;
- `TOP-003` — two enclosed cavities; the host remains one connected solid, while its boundary mesh has three connected components;
- `TOP-004` — compares whole-grid extraction with aligned and shifted extraction regions on one shared scalar grid.

These are scalar-field/topology experiments, not an authoritative editable matter volume, independent chunk ownership, LOD continuity, or a full planet viewer. The triangles are explicitly non-authoritative. On the integrated mainline, fixed diagnostic sections are now attached to the four TOP reports: shell, tunnel, cavities, and a whole/aligned/shifted partition comparison. They compare analytic contours with intersections from the same run's full-resolution triangle mesh and check closed-loop topology. See `docs/TOPOLOGY_SECTION_V0.md`. The Owner's 178/178 tests, 160 syntax-checked modules, build, and the four Opera TOP runs verify the preceding registry baseline, not this new section revision. The section changes still need local test/check/build and browser/Owner verification.

Workbench entry points:

- `/?experiment=TOP-001%402` — thin shell;
- `/?experiment=TOP-002%402` — through-tunnel;
- `/?experiment=TOP-003%402` — internal cavities;
- `/?experiment=TOP-004%402` — extraction partition invariance.

## Main conclusions

- exposed cube faces encode a Cartesian `L1` metric, not Euclidean geometry;
- smooth Euclidean surfaces can be rebuilt from a hidden Cartesian field;
- ordinary scalar-only reconstruction erodes sharp features;
- manifold validity is not semantic topology;
- narrow-band storage restores local scalar invalidation for the current extractor;
- per-chunk revisions preserve unrelated work and reject stale results;
- exact shared scalar samples do not create a valid coarse–fine surface;
- planar cover geometry can hide cracks while producing approximately 90-degree normal error;
- refinement retreat only succeeds after the LOD boundary leaves the active surface;
- a finite transition volume can reconcile tested fine/coarse exits without a skirt;
- full-fine and adaptive scalar-only extraction can fail identically at an exact plane/crease intersection;
- draft, applied state, scientific evidence, and view state require explicit ownership;
- Hermite samples alone cannot provide stable feature identity or surface adjacency;
- an owned analytic plane/crease certificate survives the bounded LOD, phase, transform, and partition foundation battery;
- visible feature preservation remains unproven.

## Experiment families

- `GEO-*` — global geometry and local frames;
- `MAT-*` — authoritative matter ownership and recovery;
- `CAR-*` — raw volumetric baselines;
- `SUR-*` — rebuildable surface projections;
- `TOP-*` — thin shells, through-tunnels, enclosed cavities, and extraction-partition topology; results are derived from scalar-field samples and do not establish authoritative matter ownership;
- `CHN-*` — independent chunks and bounded publication;
- `SDF-LOCALITY-*` — scalar edit footprint and narrow-band preservation;
- `CHUNK-REVISION-RACE-*` — per-chunk requirements and in-flight result ordering;
- `NAIVE-COARSE-FINE-*` — frozen adaptive-transition failure baseline;
- `COARSE-FINE-STRATEGY-CONTROLS-*` — rejected planar-cover and retreat responses;
- `TRANSITION-SLAB-*` / `LOD-001` — finite 3D adaptive transition candidate;
- `TRANSITION-STRESS-*` — movable LOD and persistent-feature falsification battery;
- `FOUNDATION-GROUNDING-*` — laboratory state ownership and rendered interaction matrix;
- `FEATURE-CERTIFICATE-*` — persistent plane/crease identity and derived evidence.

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
npm run results:feature-certificate
npm run build
npm run browser:transition
npm run browser:grounding
```

CI runs complete numerical evidence and rendered interaction as independent gates. The reference laboratory has no external runtime dependencies. Start from `AGENT_ENTRY.md`; use [docs/README.md](docs/README.md) to find only the relevant technical record.


The latest CAVE camera, link and provenance findings remain in the focused CAVE and Planet Viewer evidence documents, not duplicated here.
