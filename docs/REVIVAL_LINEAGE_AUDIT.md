# Planet Matter Lab — Branch Lineage and Evidence Audit

> **Historical audit — 2026-12-05.** Branch counts and ancestry statements below are snapshots, not live facts. For the verified 2026-12-13 branch topology, use [Branch Consolidation Ledger](BRANCH_CONSOLIDATION_LEDGER_2026-12-13.md). Start new sessions at [AGENT_ENTRY.md](../AGENT_ENTRY.md) and [Project Operating System](PROJECT_OPERATING_SYSTEM.md).

**Audit date:** 2026-12-05  
**Repository:** `Jozzpoly/planet-matter-lab` (private)  
**Branch count observed:** 21  
**Default branch:** `main`  
**Audit purpose:** prevent the revival campaign from mistaking the default branch for the complete project or discarding useful divergent research.

## 1. Executive finding

There is no single branch that contains the complete and latest body of work.

The repository contains two main research/application lineages plus a distinct campaign continuation of the older application line. The refreshed API inventory on 2026-12-05 found 21 branch refs. The new isolated campaign branch, `revival/boot-to-planet-v0`, continues the Feature Certificate / Projection line:

- **Research Reset v2 / Track C:** the newer neutral experiment core and deeper trilinear-topology research. This line is the direct descendant of current `main`.
- **First research/application line:** the richer browser laboratory, user-verified Foundation Grounding, adaptive-transition experiments, and the later Feature Certificate / Feature Projection implementation.

These lines diverged. A refreshed comparison of `archive/first-research-run-2026-08-03` against `research/track-c-c0` reports:
- 138 commits present only on the archive/feature line;
- 23 commits present only on the Research Reset v2 line;
- merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`.

This is not a safe fast-forward and must not be resolved by blindly choosing one head. The revival branch starts from the richer application/feature line while explicitly retaining the newer Track C line as a donor whose knowledge and tests must be ported with controlled compatibility work.

## 2. Important refs and their actual meaning

| Ref | Observed head | Meaning |
|---|---|---|
| `main` | `351f7005` | Default branch; current tree is the v2 reset line and its accepted T0 core, not the complete historical project |
| `research/track-c-c0` | `bd413f90` | Track C R0/R1/R2/S0a donor; 4 commits ahead and 2 behind current `main` |
| `revival/boot-to-planet-v0` | `f1659819` | Current campaign continuation of the first application line; contains the current handoff and cross-line synthesis |
| `archive/first-research-run-2026-08-03` | `3fae5b4a` | Despite its name, contains the long first application line and Feature Projection work |
| `feature/plane-crease-certificate-v0` | `3fae5b4a` | Same head as the preceding ref; duplicate pointer, not a separate newer implementation |
| `lab/transition-stress-v0` | `f47fbad3` | Interactive transition laboratory and Foundation Grounding v0 lineage |
| `foundation/grounding-v0` | `f029b330` | Foundation Grounding implementation head before its merge into the transition line |
| `research/foundation-v0` | `df4ad586` | Original browser-lab research architecture specification |
| `research/tournament-0-foundation` | `53001c19` | Research Reset v2 Tournament 0 foundation predecessor |
| `lab/scaffold-v0` | `ab89c2aa` | Early browser application scaffold |
| `lab/transition-slab-v0` | `c40fc18e` | Bounded smooth 2:1 transition-slab research |
| `lab/coarse-fine-strategies-v0` | `e4fbbac7` | Negative controls for planar cover/refinement retreat |
| `lab/coarse-fine-baseline-v0` | `b6a9f388` | Naive coarse/fine failure baseline |
| `lab/chunk-revision-race-v0` | `f421c7ff` | Chunk revision, stale-result and content-signature contracts |
| `lab/chunk-publication-v0` | `d4b89f61` | Deterministic chunk publication |
| `lab/partial-publication-v0` | `be25c3f4` | Target-scoped partial publication |
| `lab/independent-chunks-v0` | `f5fd677e` | Independent chunk addressing/edit controls |
| `lab/sdf-locality-v0` | `6ac32756` | Narrow-band SDF locality and invalidation |
| `lab/surface-reconstruction-v0` | `a514bd43` | Non-authoritative surface reconstruction baseline |
| `lab/topology-boundaries-v0` | `33b5d63b` | Topology preservation and extraction boundaries |
| `lab/cartesian-baseline-v0` | `dede6ac2` | Cartesian volumetric baseline |

The branch API returned 21 refs. The 18 refs belonging to the first application line (including `revival`) are mostly checkpoints or ancestors in one lineage, not 18 independent projects. The three v2-related refs are `main`, `research/tournament-0-foundation`, and `research/track-c-c0`. In particular, `archive/first-research-run-2026-08-03` and `feature/plane-crease-certificate-v0` are two names for the same commit. Do not equate branch count with independent bodies of work.

## 3. Current revival branch relationship to main

The GitHub comparison on 2026-12-05, before this audit refresh, reported `revival/boot-to-planet-v0` as **361 commits ahead and 21 commits behind** `main` (status: `diverged`). The handoff and audit updates themselves add commits, so this is a dated snapshot, not a live counter. The merge base remains `3150013aa9def4dd6be966bdca4c1f5752e07b6a`. This is not a fast-forward candidate. The Owner has explicitly made `main` read-only; no promotion or merge is permitted.

This confirms that `revival` and `main` are different research histories, not two versions to reconcile by moving one over the other. The 21 commits unique to `main` are a required read-only research donor; the hundreds of commits unique to `revival` retain the older application and experiment line. Their evidence must be metabolized by content and provenance, not merged to make the graph look tidy.

## 4. Why `main` is not the whole project

The repository metadata correctly identifies `main` as the default branch. That only identifies the default integration ref; it does not prove that every later or unmerged experiment is contained there.

- `research/track-c-c0` currently diverges slightly from `main`: 4 commits ahead and 2 behind. The two main-only commits are the later TOP-005 add/remove recovery pair; the Track C branch contains R0/R1/R2/S0a.
- The Feature Certificate / Feature Projection line is not in `main`.
- The first application line and the Track C reset line have diverged substantially.

**Current Owner rule (supersedes older repository policy): `main` is read-only.** No source, test, documentation, workflow, branch operation or cleanup write may target it. Its v2 documents are historical research sources to read and metabolize, not a destination for our work. The repository default-branch setting does not grant it priority over the Owner explicit instruction.

## 5. What the first application line already achieved

### 4.1 Browser laboratory and delivery grounding

The older line contains:
- a dependency-light browser application and computational core;
- analytic truth scenes, transforms, reproducible runs, and evidence reports;
- Foundation Grounding state ownership: draft, validation, queued/computing work, committed run, evidence, and view state;
- explicit frozen-last-valid-result behavior for invalid drafts;
- transition stress and feature-projection instruments;
- browser interaction test harnesses and immutable result reports.

PR #15 records 134 syntax-checked modules, 138/138 tests, regenerated historical evidence, a successful browser grounding matrix, manual screenshot review, and Owner verification of the central frozen-evidence contract in the Owner's Windows environment on 2026-08-03. That Owner verification is scoped to the central contract shown in the supplied screenshot, not every route or device.

### 4.2 Adaptive transition research

The finite tetrahedral 2:1 transition slab remains a bounded candidate:
- first smooth/topology battery: 32/32 expected topology and exact fine/coarse exits;
- movable sharp-feature stress: 36/36 exact exits and duplicate-free output;
- sharp-feature fidelity failed in all 36 stress cases under the stated 7.5-degree contract;
- one topology failure was reproduced by the full-fine control, so it was attributed to scalar-only feature handling, not the transition exit itself.

Interpretation: the finite slab is promising for the tested smooth transition contract. It is not a general adaptive planetary solution and does not repair exact sharp features.

### 4.3 Feature Certificate Foundation v0

The certificate stores semantic identity independently of samples and meshes:
- operation, host-field and host-surface ownership;
- plane half-spaces and material side;
- stable surface IDs and host-boundary incidence IDs;
- exact canonical two-plane crease line and stable crease ID;
- bounded query support, revision, and deterministic signature.

Its foundation battery reports 36/36 across plane/crease, rigid transforms, three resolutions, two phases, and forward/reversed partition derivation.

Assessment: `data-contract-pass-extractor-unproven`. It proves the bounded feature-data contract, not feature-preserving adaptive extraction, exact curved-host clipping, destruction/lifecycle, collision, or structure contact.

### 4.4 Feature-Constrained Full-Fine Projection v0

The same certificate was sent through:
1. scalar-only Marching Tetrahedra control;
2. a feature-constrained full-fine tetrahedral projection.

The frozen report states:
- 36/36 complete candidate scenarios passed;
- 36/36 candidate topology passed;
- 36/36 exact labelled feature checks passed;
- 36/36 processing-order checks passed;
- scalar control exposed feature loss in 36/36;
- candidate maximum feature-equation error: (4.7175\times10^{-7}h);
- candidate failing feature area: 0%;
- scalar maximum failing feature area: 39.3842%;
- candidate maximum truth distance: 0.066235 h versus 0.580023 h for scalar control.

Assessment: `full-fine-projection-pass-adaptive-unproven`. This is a substantial foothold, but it does not demonstrate transition-slab compatibility or planetary-scale behavior.

The `feature-projection.html` page and browser test scripts exist on this line. Their mere existence is not proof that this page was Owner-verified. The root README was not fully updated to reflect that page, which is an example of documentation drift.

## 6. What the newer Research Reset v2 line contributes

The Track C line should not be discarded. It added:
- a representation-neutral Tournament 0 evidence kernel;
- explicit experiment identity, truth scenes, transforms, and draft/committed/view separation;
- scalar information-contract and pre-extractor sampling audits;
- independent MC33 reference decision and connectivity fixtures;
- table-independent face-boundary topology resolution;
- numerical trilinear refinement pressure at 17³, 33³, and 65³;
- eight frozen one-cell cases where the tested contemporary scikit-image Lewiner implementation disagreed with the refinement topology (five false splits and three false joins).

Its R2 report is careful about limitations: refinement is numerical pressure evidence, not symbolic proof; there is no complete project-owned S0b whole-grid extractor, no cross-cell manifold guarantee, no production-performance result, and no browser-delivered Track C playground.

The correct synthesis is not a wholesale port into the old feature-projection line. First map what each R0/R1/R2 fixture measures and what information it consumes; then construct a small compatibility gate that reuses the truth and evidence without granting one candidate hidden input. Only after provenance is explicit should the constrained-feature donor be compared. Do not copy an old algorithm and silently rename it correct.

## 7. Important implementation and launch discrepancy

The Feature Projection viewport is an interactive custom Canvas 2D renderer. It transforms 3D triangle positions into a 2D canvas using camera rotation, depth sorting, drag orbit, and wheel zoom. It is useful for bounded diagnostic geometry, but it is not the Three.js/WebGL viewport described by the original Browser Laboratory Specification and it is not yet a full spherical-planet renderer.

The Track C v2 app is a separate, smaller Canvas-based slice instrument, not the missing full planet viewer.

The first line's README documented Python's static server command. The package has Node >=22.12 as its declared engine and a dependency-light build, but the audited package did not expose a simple `npm run serve` command. The revival branch has now added `scripts/serve.mjs`, the `npm run serve` script, and two focused server tests. The server logic passed an isolated two-test smoke run on Node 22.16.0 using a minimal local fixture. The Owner subsequently confirmed that the local application starts and opens; the root Workbench and all three standalone instrument routes were independently inspected in Opera on 2026-12-04. The complete repository suite and interaction-level browser QA remain unverified.

Opening HTML directly as a `file://` URL is not the supported launch path for ES modules. A local HTTP server is required.

## 8. Automation and verification restriction

The historical CI workflow is explicitly manual-only:
- it was changed after repeated GitHub Actions usage consumed the Owner's included allowance;
- it must not be restored to push/pull-request triggers without explicit approval;
- this campaign must not spend that allowance to create the appearance of progress.

Use local deterministic checks and browser inspection where possible. Any local result is labelled as such. The Owner has confirmed the local boot path; interaction-level browser verification and full-suite checks remain separate gates.

## 9. Convergence recommendation — corrected 2026-12-05

Do not continue the first application line merely because it has the richest current lab. Do not accept the v2 reset documents as an instruction to abandon the older experiments either. The two lines answer different questions and contain complementary evidence.

The next convergence work must be a **claim-by-claim reconstruction**, not a merge:
1. keep `main` read-only and preserve every historical ref;
2. use the first-run archive/revival for the actual application, chunk/publication, transition, feature-certificate and lab-delivery implementations;
3. use Tournament 0 as the v2 design and neutral truth/evidence kernel donor, while recording that A0/B0 are bounded pilots rather than complete authority/storage engines;
4. use Track C R0/R1/R2/S0a as independent scalar/trilinear reference evidence; preserve their test fixtures, allowed ambiguity sets, interpolation distinctions and limits;
5. compare the old RunRecord and new T0 identity models; design one reproducible source/build-bound evidence identity before combining cross-line results;
6. re-qualify legacy candidates only within the information contract they consume: MT as secondary piecewise-linear control, feature-constrained clipping as C0-E donor, and transition slab as a bounded Track D donor/control;
7. understand uniform projection semantics (C0-S and C0-H) before spending effort on adaptive interfaces or a complete planet prototype;
8. keep the Owner-facing lab delivery path as a parallel obligation: a new research result is not delivered until a version-labelled, easy-to-open build and clear Windows steps exist.

Do not choose a winning representation or define a final planet architecture from this audit. No production extractor or whole-planet architecture has been proven by the evidence reviewed here.
## 10. Sources within this repository

- `docs/00_RESEARCH_CHARTER.md`
- `docs/01_VISION_CONTRACT.md`
- `docs/06_PLANET_GEOMETRY_MODEL.md`
- `docs/07_EXPERIMENT_PROTOCOL.md`
- `docs/09_WEB_LAB_SPEC.md`
- `docs/23_INTERACTION_DELIVERY_REVIEW.md`
- `docs/24_FOUNDATION_GROUNDING_REVIEW.md`
- `docs/25_FOUNDATION_GROUNDING_OUTCOME.md`
- `docs/26_FEATURE_CERTIFICATE_FOUNDATION.md`
- `docs/TRACK_C_C0_R0_OUTCOME.md` on `research/track-c-c0`
- `docs/TRACK_C_C0_R1_OUTCOME.md` on `research/track-c-c0`
- `docs/TRACK_C_C0_R2_OUTCOME.md` on `research/track-c-c0`


## 11. Live launch checkpoint — 2026-12-04

The Owner confirmed that the local application starts and opens. Using the connected Opera browser against the Owner's running local server, I opened and visually inspected:

- `/` — Workbench, default `GEO-001 · Analytic sphere sampling`;
- `/foundation-grounding.html` — Foundation Grounding Lab;
- `/transition-stress.html` — Transition Stress Lab;
- `/feature-projection.html` — Feature Projection Lab.

All four routes returned rendered application views rather than a blank/error document. The Workbench showed the analytic sphere, 768 deterministic samples, and its initial metric/result panel. Grounding showed a committed transition-slab run with topology and interface exits passing while feature fidelity was reported as LOSS (18.980% area beyond 7.5°). Transition Stress displayed the corresponding red feature-loss evidence, with topology PASS and the warning that scalar-only sharp-feature handling is not repaired by the transition slab. Feature Projection displayed scalar-control feature loss (27.207% beyond 7.5°) against a constrained candidate with 0.000% failing area in its bounded full-fine case.

This is visual evidence of page boot/rendering and the initial committed result states only. The browser connector used here exposed page navigation, accessibility trees, and screenshots, but not click/keyboard/pointer control. Therefore no Run, Reset, Export, selector, draft-validation, orbit, zoom, or view-layer interaction was executed. No browser console was available through that connector. The full repository test/build suite also remains unrun. These limitations must remain explicit in future status claims.


### Workbench experiment initialization sweep

The Workbench's supported `?experiment=<registry-key>` route was used to open each registered experiment in the connected Opera browser. All nine initializations produced a report and showed `RUN INTEGRITY: Pass`:

| Experiment | Initial report |
|---|---|
| GEO-001 | `geo-001-f038bb19` |
| GEO-002 | `geo-002-035ace18` |
| GEO-003 | `geo-003-52c00b60` |
| MAT-001 | `mat-001-89dfe2a7` |
| MAT-002 | `mat-002-693d7b44` |
| CAR-001 | `car-001-3e5dc8f0` |
| CAR-002 | `car-002-761ea13a` |
| SUR-001 | `sur-001-c3f8e4b3` |
| SUR-002 | `sur-002-f54de6dc` |

A candidate-level `Fail` or `Warning` is distinct from run integrity and may be the intended scientific finding. For example, SUR-002's initial report remains internally valid but flags 15.216% of reconstructed area as not aligned with an exact cube-face normal, exceeding its 8% threshold. This confirms initialization and initial report generation for all registry entries; it does not exercise parameter editing, run/reset/export controls, pointer interactions, or the full test suite.


## 12. Volumetric topology experiments recovered into the Workbench registry — 2026-12-04

The existing TOP-001 through TOP-004 modules and tests were present in the application line but were not registered in `src/core/registry/catalog.js`. They are now added as four separate `triangle-mesh` experiments (orders 100–130) on `revival/boot-to-planet-v0`. The current registry source therefore defines 13 descriptors, not nine. The nine-entry browser initialization sweep recorded above predates this integration and does not verify the new entries.

### Integrated specimens

- **TOP-001 — thin spherical shell:** implicit shell truth sampled on a scalar vertex grid; evaluates two closed boundary components, Euler characteristic, reconstructed volume, and truth distance.
- **TOP-002 — narrow through-tunnel:** spherical host minus an X-axis cylinder; evaluates one connected closed surface with genus one.
- **TOP-003 — enclosed cavities:** one spherical host with two internal spherical cavities; the solid region remains connected, while the extracted boundary has three components.
- **TOP-004 — extraction partition independence:** compares whole-grid extraction against aligned and shifted extraction regions while reading one shared global scalar grid. Exact triangle count/hash equality here is not evidence of independent sample ownership, streaming, or LOD continuity.

Parameter validation was strengthened for finite positive radii, grid resolution and padding, bounded phase offsets, shell thickness, tunnel/host ratios, non-overlapping enclosed cavities, and the shifted partition boundary. TOP-004 now validates both through the registry and when its runner is called directly. Regression tests cover invalid geometry, topology defaults, partition invariance, registry order, run-record schema, and serialization.

### Scope limitations and verification state

These are analytic implicit truth functions sampled into a Cartesian scalar-vertex grid and reconstructed as triangle soups. The mesh remains non-authoritative. CSG combinations are sign-correct implicit constructions; they are not described as exact Euclidean signed-distance functions at every intersection. There is no editable material-cell representation, material-composition slice, mass ownership for these shapes, movable arbitrary cross-section, multi-region independently owned samples, adaptive LOD, curved-host feature clipping, or complete planet navigation. A fixed canonical diagnostic section for TOP-001..004 has since been implemented; see `docs/TOPOLOGY_SECTION_V0.md`. Its validation is pending. The current Canvas 2D painter can display the resulting triangle mesh as a diagnostic projection, but its painter's depth ordering is not a substitute for a depth-buffered 3D renderer.

The Owner subsequently verified the full integration on Windows on 2026-12-04:

- `npm test`: **178 tests, 178 pass, 0 fail**, duration reported 36.749 seconds;
- `npm run check`: **160 JavaScript modules** syntax-checked;
- `npm run build`: successful static laboratory build into `dist/`;
- `npm run serve`: started and reported `http://127.0.0.1:8123/`.

After the server was restarted, the connected Opera browser opened all four Workbench topology routes. Initial report snapshots:

| Experiment | Report | Verified default metrics |
|---|---|---|
| TOP-001 | `top-001-5eff79e4` | 2 components; χ=4; shell-volume error 0.00273432; 41,424 triangles; 0 boundary and non-manifold edges |
| TOP-002 | `top-002-3527576a` | 1 component; χ=0; genus 1; 25,072 triangles; 0 boundary and non-manifold edges |
| TOP-003 | `top-003-a61a3684` | 3 boundary components; χ=6; 24,260 triangles; 0 boundary and non-manifold edges |
| TOP-004 | `top-004-e2e0b343` | triangle delta 0; canonical hash mismatches 0; 0 boundary and non-manifold edges; 125 aligned and 216 shifted regions |

All four pages displayed `RUN INTEGRITY: Pass` and `CANDIDATE SIGNAL: Pass`. Screenshots and accessibility trees were inspected. This verifies default-run initialization, reporting, and initial rendering. The available Opera connector does not expose click/keyboard/pointer control, so Run/Reset/Export, draft edits, invalid draft freeze, layer toggles, orbit/zoom, and browser console were not tested.

**Important visual limitation:** the current Canvas 2D renderer draws a depth-sorted, sampled exterior triangle soup (display stride keeps roughly 7,000 triangles). It does not currently expose a clipping plane or volume cross-section. Therefore the TOP-003 internal cavities are confirmed by topology metrics but cannot yet be seen inside the outer shell. This is a genuine next product gap, not a failed topology run.

No GitHub Actions workflow was triggered.


### TOP fixed-section implementation — verification pending

After the recorded Owner/browser checkpoint, `revival/boot-to-planet-v0` gained `src/core/surface/topologySection.js`, same-run section evidence in TOP-001..004, a split Canvas2D view, contour-graph checks, and TOP-004 partition section-set comparison.

The canonical cuts are:
- TOP-001: (z=s), exposing outer and inner shell boundaries;
- TOP-002: (x=s), perpendicular to the X-axis tunnel;
- TOP-003: (y=s), crossing the two cavity centres;
- TOP-004: (x=s), comparing whole/aligned/shifted extraction sections.

The candidate line segments are extracted from the run's actual triangle soup, not from a second evaluation of the analytic truth field. Analytic circle contours are a reference on the same plane. The section graph checks expected closed-loop counts of 2/2/3/2 and zero open components/branch points. TOP-004 separately requires zero canonical section-segment mismatches across its three extraction modes.

**Verification boundary:** the earlier Owner 178/178 test run and Opera TOP snapshots predate this section implementation and its updated manifests. Those report IDs are historical baseline IDs. The exact branch source functions have since been executed in an isolated V8 runtime: all four default TOP runners returned pass, with 2/2/3/2 closed section loops, zero open components/branches, and TOP-004's 342/342/342 partition section segments with zero mismatch. The exact bodies of both TOP regression files passed 17/17 in an isolated V8 harness; the TOP-001 RunRecord/JSON export separately retained all 3,044 section coordinate values. The repository's full `npm test`, `npm run check`, `npm run build`, browser rendering, and Owner acceptance are still pending. No Actions workflow was triggered.

This remains a fixed diagnostic section over a non-authoritative triangle mesh. It does not supply a movable clipping plane, editable material slice, independent chunk stores, LOD continuity, or a full 3D planet viewer. Full design and limitations are in `docs/TOPOLOGY_SECTION_V0.md`.

### Chrome cross-check — 2026-12-04

The connected Chrome browser's existing `http://127.0.0.1:8123/` Workbench tab was read independently. Its document rendered the root Workbench, a passing initial GEO-001 report, the manifest and evidence controls, and an experiment selector containing all 13 registry keys, including TOP-001 through TOP-004. The Opera browser was used for the dedicated initial runs and screenshots of all four TOP entries. Chrome was not driven through the TOP entries because its connector exposes read-only page context only; therefore this is a cross-browser front-door/registry check, not a second TOP execution sweep.


## TOP-005 / TOP-006 — local section fidelity split — 2026-12-04

The fixed section stage evolved from a viewer feature into a falsification instrument.

- TOP-001..004 were versioned to `@2` because section evidence and criteria changed.
- TOP-005@1 compares analytic truth with axial triangle-mesh sections across three phases and three remaining-wall thicknesses. Default report `top-005-15cce0e3`: run integrity Pass, candidate Fail, 13/18 section mismatches, while all three global phase meshes retain one connected genus-one surface.
- TOP-006@1 adds the stored trilinear scalar-field restriction as a separate middle layer. Default report `top-006-3ecd1e85`: field/truth mismatch 12/18, mesh/truth mismatch 13/18, mesh/field difference 4/18, and 0/3 global topology mismatches.
- The same `ScalarVertexGrid` instance supplies both the raw field section and the mesh extraction in TOP-006. This separates failure already present in stored samples from divergence between the trilinear field restriction and the mesh section.
- The trilinear plane helper's regression tests verify both signs of the alternating-cell asymptotic decider, sub-cell interpolation along the plane normal, and that no analytic sampler is called after the grid is populated.
- The TOP-006 viewport uses green analytic truth, blue stored trilinear field, and amber mesh. The selected section is fixed so all three evidence arrays remain spatially aligned; it deliberately does not expose a slider that would move only two of the three sources.

**Current isolated verification:** trilinear-plane test bodies 6/6; TOP-006 test bodies 3/3; TOP-005 test bodies 3/3; earlier TOP-001..004 bodies 17/17. The source-level RunRecord/JSON path has been exercised for TOP-006 and preserves the 18-row sweep and field/mesh section evidence. These are isolated V8 checks, not the repository's `npm test` or browser QA.

**Interpretation boundary:** TOP-006 supports two distinct observed failure sites: the stored field can already disagree with analytic local topology, and the section cut of the derived triangle mesh can then disagree with the stored field. The latter is not yet isolated between tetrahedral surface reconstruction and the triangle-plane intersection routine. F-026 covers truth divergence; F-027 records the field-to-mesh discrepancy without over-attributing cause.

See `docs/TOP_006_FIELD_TO_MESH_SECTION_FIDELITY_V1.md`, `docs/TOP_005_AXIAL_SECTION_FIDELITY_V1.md`, and the related entries in `docs/05_FAILURE_ATLAS.md`.

## 13. Main tree recovery note — 2026-12-04

A write intended for the revival branch briefly added `src/core/experiments/top005.js` to `main` in commit `f88b3114a84c7500c60defb5278bdc8243ac4371`. The file was removed in `351f7005555b65e63d1f1fee501c6246c7ef9531`. A fresh read of that exact path on `main` returns 404; the current main tree is restored for that path. The add/remove commits remain in history; no history rewrite or force-push was used. Both commits touched only that file. Future campaign writes remain restricted to `revival/boot-to-planet-v0`.

## 14. Revalidation and corrected operating contract — 2026-12-05

### Current branch inventory

The live branch API returned 21 refs. They form two principal lineages plus the continuing campaign:

- **Older application lineage (18 refs, including revival):** the archive/feature pointer, early `research/foundation-v0`, Foundation Grounding and `lab/*` stage pointers, and `revival`. The stage branches are mostly successive checkpoints in a shared ancestry, not 18 independent projects.
- **Research Reset v2 lineage (3 refs):** `main`, `research/tournament-0-foundation`, and `research/track-c-c0`. T0 historical branch is an ancestor of main. Track C contains four commits beyond main and is two commits behind it.

The archive and feature refs both point to `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`. This is a duplicate ref, not two different implementations.

The initial source-tree snapshot for this revalidation (before the new synthesis documents were added) contained 36 entries on main and 291 on revival. The revival tree has grown since then. These counts are only a dated observation, not a measure of project quality or evidence completeness. The older application tree absent from main remains recoverable through archive/revival history.

### Exact ancestry check — 2026-12-05

GitHub compare API checks against the archived first-run tip establish the following, rather than merely inferring it from branch names:

- `lab/scaffold-v0`, `lab/cartesian-baseline-v0`, `lab/surface-reconstruction-v0`, `lab/topology-boundaries-v0`, `lab/independent-chunks-v0`, `lab/chunk-publication-v0`, `lab/partial-publication-v0`, `lab/sdf-locality-v0`, `lab/chunk-revision-race-v0`, `lab/coarse-fine-baseline-v0`, `lab/coarse-fine-strategies-v0`, `lab/transition-slab-v0`, `lab/transition-stress-v0`, `foundation/grounding-v0`, and `research/foundation-v0` all have **zero commits not already in the archive**. They are historical checkpoints/ancestors of the same first-run history.
- The earlier stage refs have different ancestry depths: `lab/scaffold-v0` is 120 commits behind the archive, the sequence runs through `lab/transition-slab-v0` at 109 behind; `lab/transition-stress-v0` is 51 behind; `foundation/grounding-v0` is 52 behind; `research/foundation-v0` is 127 behind. These are historical positions, not independent codebases.
- `feature/plane-crease-certificate-v0` is identical to `archive/first-research-run-2026-08-03` at `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`.
- `revival/boot-to-planet-v0` is a strict descendant of the archive and contains **248 commits after the archive tip** at the measured checkpoint. It is the continuing first-run application/research line, not a new unrelated branch.
- `research/track-c-c0` is genuinely divergent from the archive: 23 commits unique to Track C and 138 archive-side commits absent from Track C, with merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`.
- `research/tournament-0-foundation` is an ancestor of `main`, seven commits behind its tip.

This means the 21 branch refs collapse into a much smaller history map. Do not spend a fresh-session context budget opening 15 separate old stage branches unless the specific task concerns a unique historical commit or artifact. Their commits are already available through the archive/revival ancestry.

### Pull request interpretation

The GitHub API listed 17 historical PRs:
- PR #15 (Foundation Grounding) was merged into `lab/transition-stress-v0`;
- PR #17 (Tournament 0) was merged into `main`;
- PRs #1–#14 and #16 are closed without merge.

A closed/unmerged PR does not mean its work vanished. Its commits and artifacts remain on the corresponding branch or descendants. PR status, branch retention, and project value are three different facts.

### What the v2 line actually contributes

The T0 documents define a neutral truth/evidence harness that does not impose a universal candidate interface. The recorded T0.0 + A0/B0 core has 16/16 tests, 16 syntax-checked modules, 56 deterministic runs and canonical hash `fec92d0d`; browser-rendered verification remained unproven.

Source inspection qualifies what the pilots establish:
- A0 wraps the analytic truth scene membership query and carries operation/feature metadata. It is not yet a separately editable persistent authority engine.
- B0 samples a bounded dense `resolution^3` lattice at cell centres and groups occupied cells into sparse blocks. It has no demonstrated local edit/update lifecycle or planet-scale storage advantage.

Track C R0/R1/R2/S0a on `research/track-c-c0` is a valuable and distinct reference line:
- R0: 25/25 tests; independent sampling/information-contract and MC33 interior-decision reference batteries;
- R1: 35/35 tests; bounded single-cell connectivity fixtures, exact-tie allowed sets and both 13.5.2 orientations;
- R2: 50/50 tests; independent face-loop construction and numeric trilinear-refinement pressure. Eight frozen Lewiner 0.26.0 disagreements (five false splits, three false joins) are reproducible bounded kill fixtures, not a proof that refinement is a symbolic oracle;
- S0a: 44/44 tests; Marching Tetrahedra retained as a secondary control and a measured separation between trilinear interpolation and tetrahedral piecewise-linear interpolation.

These are documented historical test results from the Track C branch, not tests run in this audit. No complete project-owned corrected-MC33 whole-grid extractor, component-aware uniform Dual Contouring candidate, or browser-delivered Track C lab was established by the material reviewed.

### Track C implementation qualification

The code tree contains a bounded S0a whole-grid Marching Tetrahedra extractor. It uses stored lattice samples, a fixed six-tet split around the 000→111 body diagonal and inside/outside centroid orientation. Its declared field is tetrahedral piecewise-linear. This differs from the older revival MT implementation implicated in F-029, where winding depends on the live sampler.

The Track C MC33 files are reference utilities, boundary-loop construction and single-cell connectivity fixtures, not a complete project-owned MC33 triangle extractor. The inspected information-contract module currently constructs C0-S only; C0-H/C0-E remain planned lanes in the research design, not implemented candidate adapters.

### Tournament 0 implementation caveats found by source inspection

Beyond the missing source/build identity, the T0 pilot code has additional scope limits:
- A0 delegates membership directly to the analytic truth scene; operation arrays and feature IDs are metadata, not an independently replayed edit authority.
- B0 scans a dense bounded centre-sampled lattice and stores only occupied counts per coarse block. It has no demonstrated coordinate lookup, local update API, material payload, or measured sparse-memory performance. Its reported byte count is a formula, not a memory measurement.
- C0-H/C0-E are design lanes; the inspected information-contract module only creates C0-S.
- `ExperimentSession.commit()` does not deep-freeze or isolate the committed result. Tests cover draft/commit identity and view revision but not mutation attacks on committed data.
- `getTruthScene()` shallow-copies definitions. Shared feature primitive objects and transform data are not deeply frozen; plane truth closures use the same plane objects exposed to consumers. Mutating them can change the truth or transform without changing scene version.

These are source-inspected and untested risks, not claims that the 16/16 historical tests failed. The T0 kernel is a useful bounded pilot, not yet a hardened evidence platform.

### Cross-line evidence identity gap

Both the v2 T0 implementation and the older application currently use deterministic 32-bit FNV-1a hashes, but their experiment identity does not mechanically bind results to the exact source/build and all relevant method versions.

- T0 design says identity includes code/build, candidate version and measurement configuration. The inspected `src/core/run.js` hash input includes scene/version, transform ID, candidate ID/config and sample-set/count, but not source commit/build, candidate implementation version, or measurement implementation version.
- The older application records experiment/candidate labels, manual experiment version, manifest hash and report ID; inspected `src/core/reports/stableHash.js` is also FNV-1a32 and is not tied to a source commit/build.

This is a provenance weakness, not evidence that the underlying bounded topology measurements are false. Cross-line evidence must not be joined using only display report IDs or unversioned labels.

A future shared identity should bind source commit/build, truth and scalar contract version, candidate implementation version, information contract, interpolation/extraction contract, measurement version/tolerances, full canonical config/seed, and a cryptographic digest of canonical report content. A short display ID may remain, but it is not the durable proof digest.

### Corrected rule for the next agent

Read `AI_HANDOFF.md` first, then this audit and the research convergence map. Treat `main` and `research/track-c-c0` as read-only source material. Do not merge or cherry-pick whole lineages. Map claims and implementations by responsibility layer, retain provenance, and only then choose a bounded compatibility experiment. Every new experiment must carry its own source/build identity and Owner-delivery status.