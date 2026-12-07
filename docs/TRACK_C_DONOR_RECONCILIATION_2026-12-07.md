# Track C C0 — donor reconciliation and scientific provenance

**Date:** 2026-12-07 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`  
**Donor ref:** `research/track-c-c0`  
**Writable integration ref:** `revival/boot-to-planet-v0`  
**Donor head observed:** `bd413f90079f0ff274f9d47164aa819a73025b81`  
**Common ancestor with revival:** `3150013aa9def4dd6be966bdca4c1f5752e07b6a`

## 1. Why Track C must remain

Track C is not a stale feature branch and not merely four commits that can be copied into revival. It is an independent research line carrying the Tournament 0 foundation and the C0-R0/R1/R2/S0a reference gates.

Exact GitHub comparisons:
- `research/track-c-c0` vs `main`: **4 ahead / 2 behind** (the four newer donor commits are R0/R1/S0a/R2 research gates).
- `research/track-c-c0` vs `revival/boot-to-planet-v0`: **23 ahead / 815 behind**, merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`.
- The compare against revival reports **57 changed files**. This includes the donor's inherited Tournament 0 / charter lineage plus the newer Track C code, tests, reports and research documents. It is not a 57-file implementation to merge wholesale.

The earlier “four commits” description is valid only relative to `main`. It must not be used as the donor delta against revival.

## 2. Donor contents — grouped by responsibility

The 57-file compare groups into:

### Scientific contracts and provenance
- `docs/RESEARCH_CHARTER_V2.md`
- `docs/LEGACY_RETENTION_MANIFEST.md`
- `docs/TOURNAMENT_0_FOUNDATION.md`
- `docs/TOURNAMENT_0_FOUNDATION_OUTCOME.md`
- `docs/TRACK_C_C0_EXPERIMENT.md`
- `docs/TRACK_C_C0_R0_OUTCOME.md`
- `docs/TRACK_C_C0_R1_OUTCOME.md`
- `docs/TRACK_C_C0_R2_OUTCOME.md`
- `docs/TRACK_C_C0_S0A_OUTCOME.md`
- `docs/TRACK_C_PROJECTION_RESEARCH.md`
- `AI_PROJECT_MEMORY.md` and the donor's `README.md`

### Reference implementation and candidate code
- `src/trackC/informationContract.js`
- `src/trackC/trilinear.js`
- `src/trackC/mc33Reference.js`
- `src/trackC/mc33Connectivity.js`
- `src/trackC/mc33BoundaryTopology.js`
- `src/trackC/r2LewinerKillFixtures.js`
- `src/trackC/marchingTetrahedra.js`
- `src/trackC/meshMetrics.js`
- `src/trackC/samplingAudit.js`
- `src/truth/scenes.js`, `src/truth/transforms.js`
- `src/candidates/analyticAuthority.js`, `src/candidates/sparseBlockedIndex.js`
- Donor `src/core/*` run, session, sampling, stable-hash and math helpers

### Tests, generation and external pressure tools
- `tests/core.test.js`
- `tests/track-c-c0.test.js`
- `tests/track-c-s0a.test.js`
- `scripts/generate-track-c-c0-reference.mjs`
- `scripts/generate-track-c-c0-sampling.mjs`
- `scripts/generate-track-c-c0-r1-connectivity.mjs`
- `scripts/generate-track-c-c0-r2-topology.mjs`
- `scripts/generate-track-c-c0-r2-kills.mjs`
- `scripts/generate-track-c-s0a.mjs`
- `scripts/generate-track-c-s0a-pressure.mjs`
- `scripts/trilinear-cell-refinement-oracle.py`
- `scripts/trilinear-cell-topology-oracle.py`
- `scripts/skimage-lewiner-bridge.py`
- Donor browser/check/serve scripts and canonical JSON reports under `results/`

The donor also changes its own `index.html`, `package.json`, app and stylesheet. Those are not candidates for wholesale replacement of revival's laboratory shell.

## 3. What the donor actually establishes

The following counts and claims are copied from donor outcome records. They are **the donor's reported local verification**, not a new execution by this session.

| Gate | Reported native result | Bounded contribution | Does not establish |
|---|---:|---|---|
| C0-R0 | 25/25 tests; 18 JS/MJS files | Explicit scalar/trilinear information contract, 56 sampling audit rows, 1,233 sign disagreements before extraction, two independent interior-decision oracles with 16,384 + 16,384 decisions and zero mismatches | A whole-cell or whole-grid extractor |
| C0-R1 | 35/35 tests; 20 JS/MJS files | Published Figure 7/8/9 cases, topology signatures distinct from exact triangle subdivision, both case-13.5.2 orientations | All 33 cases, all degeneracies, shared-face or whole-grid correctness |
| C0-R2 | 50/50 tests; 29 JS/MJS files | Six-face boundary topology, independent refinement pressure oracle at 17³/33³/65³, eight frozen contemporary Lewiner mismatches: five false splits and three false joins | Exact symbolic interior resolver, production mesh, adaptive topology |
| C0-S0a | 44/44 tests | Secondary six-tetrahedron MT pipeline and separation of source-field residual, cube-trilinear divergence and analytic residual | Corrected MC33, canonical trilinear projection or a global resolution rule |

### C0-R0 — sampling and reference hierarchy

R0 measures analytic truth → finite samples → trilinear interpolation before any extractor is involved. It records **1,233 sign disagreements across 56 rows** (seven scenes, two resolutions, four transforms). It separately compares an equation-based interior oracle with a transcription of the current Vega MC33 interior test: 16,384 general decisions plus 16,384 case-13 decisions, both with zero mismatches.

This is strong reference and attribution work. It is not a mesh implementation.

### C0-R1 — connectivity is not triangle-table equality

R1 fixes hard single-cell fixtures for JCGT Figures 7, 8 and 9 and both case-13.5.2 orientations. The exact Figure-8 tie has an allowed set of valid outcomes; it must not be arbitrarily frozen to one answer. It distinguishes exact triangle subdivision from the topology signature of a surface patch.

This prevents an implementation from passing a weak sign/case test while emitting the wrong connectivity. It does not cover every case family.

### C0-R2 — six-face boundary does not solve cell interior

R2 constructs six-face boundary loops independently from an MC33 triangle LUT. It then uses a numeric refinement pressure oracle (17³, 33³, 65³) to examine interior grouping.

Eight reproducible current `scikit-image 0.26.0` Lewiner disagreements were frozen while all their six-face boundary loops remained the same: **five false splits and three false joins**. This is a valuable kill battery, not a proof that 65³ refinement is exact or that Lewiner is universally wrong.

The distinction maps directly to revival's active S0b work: boundary classification/event order and interior component grouping must remain separate.

### C0-S0a — Marching Tetrahedra is a secondary control

S0a deliberately treats MT as a piecewise-linear tetrahedral interpolant, not as the cube-trilinear truth. It separates:
- residual against the source model used by the extractor;
- divergence from the cube-trilinear interpolant;
- residual against analytic truth.

Its thin-shell and narrow-gap experiments show that information can disappear before triangulation, and that interpolation choice changes feature survival. This is a useful negative/secondary control for revival's stored-field and mesh comparison.

## 4. Relationship to revival's C0-S0b work

Revival has progressed independently on:
- value-only bilinear face topology, including exact singular crosses and exact-zero strata;
- six-face trilinear boundary graph assembly;
- exact determinant event ordering and rational/algebraic root isolation;
- certified open-slab topology signatures;
- explicit unresolved/degenerate results rather than parity-selected tie answers;
- an MCPro source audit and a bounded decision to treat MCPro as an independent candidate, not an accepted implementation.

The current working S0b direction is not simply “port Track C's MC33.” It is to preserve independent evidence while completing a robust trilinear cell-topology descriptor.

### Crosswalk to create before any port

| Donor evidence | Revival counterpart | Integration decision |
|---|---|---|
| R0 information contract and sampling audit | Current field semantics, sampling provenance and truth/sample separation | Port or reproduce the contract and comparable fixtures; retain original report hashes |
| R0 equation/Vega interior oracles | MCPro review and S0b candidate decisions | Keep as independent decision oracles; never make the candidate test itself |
| R1 published connectivity fixtures | Current face/cell boundary descriptors | Import fixtures with explicit corner-order mapping and allowed tie sets |
| R2 eight Lewiner kill cells | Six-face graph and S0b interior grouping | Import as hard kill fixtures after independent provenance review |
| R2 17³/33³/65³ refinement | Revival event/slab evidence | Retain only as numeric pressure evidence, not symbolic truth |
| S0a MT secondary control | CAVE and Planet Specimen six-tet disposable projection | Compare information contracts; do not promote MT as cube-trilinear authority |
| Tournament truth scenes and canonical reports | Revival truth/scenario evidence | Reconcile scene identities and transforms before reusing data |

## 5. Reconciliation sequence

1. **Preserve donor ref.** No branch deletion, merge or force-push.
2. **Freeze an inventory.** Record the donor head, all 23 commit messages, the 57-file diff, canonical report hashes and source-file licenses.
3. **Build a fixture crosswalk.** For every R1/R2 fixture, record corner ordering, sign complement, symmetries, exact ties, expected boundary graph, expected interior component grouping and provenance.
4. **Reproduce donor reports on the donor branch** only if a future agent has the proper environment and dependencies. A report hash alone is not a fresh run.
5. **Import tests before candidate code.** Add only the minimal, license-compatible fixtures and independent reference checks to revival. The candidate must fail deliberately broken policies.
6. **Import reference helpers selectively.** Keep MC33/Vega/MCPro code under clearly named reference/candidate roles. Never let a donor implementation become the source of truth simply because its tests pass.
7. **Preserve raw JSON and report hashes.** Re-run only when the measurement contract or source identity changes.
8. **Decide which historical documents remain in the final tree.** Keep durable scientific claims and provenance; do not carry a second complete application shell just to preserve a research result.
9. **Only after every unique claim and useful artifact is represented in revival** may `research/track-c-c0` be archived or removed.

## 6. Branch policy

Temporary target:
- `main` — preserved, read-only historical/default line;
- `revival/boot-to-planet-v0` — only writable product and synthesis line;
- `research/track-c-c0` — read-only research donor until reconciled.

No new long-lived branch is needed for routine work. Do not merge the donor wholesale. The final target may be two refs (`main` + revival) after donor contents have been deliberately migrated and verified.

## 7. Immediate scientific next action

Do not start adaptive LOD, a whole new mesher, or an app rewrite. Produce the R0/R1/R2/S0a → S0b fixture crosswalk and compare it with revival's existing C0-S0b.4 evidence. Then choose one missing discriminating fixture at a time. This is the shortest path to preserving both research lines without duplicating them.

## 8. First fixture-level crosswalk completed — 2026-12-07

The first R0/R1/R2/S0a → revival S0b fixture-level crosswalk is now recorded in [Track C C0 → revival S0b Fixture Crosswalk](TRACK_C_S0B_FIXTURE_CROSSWALK_2026-12-07.md).

The important result is that most R1/R2 scalar input arrays and their six-face boundary expectations already exist in revival. Re-importing the arrays would create duplication. The real missing contract is independent **3D interior component grouping**:
- R1 13.5.2 orientations have identical sets of six-face boundary loops but different topology signatures;
- the R2 kill fixtures preserve boundary loops while the donor's numeric refinement reports different interior grouping;
- revival's current face/event/sweep tests do not yet establish those 3D groups.

### Donor report integrity issue

The source fixture module `src/trackC/r2LewinerKillFixtures.js` and `tests/track-c-c0.test.js` classify kill-008 as a false join (direct one component, refined two). The canonical JSON `results/track-c-c0-r2-lewiner-kills-v1.canonical.json` instead records two components in both direct and refined outcomes. This contradicts the source/test contract and the stated 5 false-split / 3 false-join total.

Do not import that JSON row or cite it as evidence. The donor must regenerate the report and update its provenance/hash before we rely on that artifact. No change was made to the donor branch.

### Updated immediate science task

Build an independent numeric 3D grouping oracle for the bounded R1/R2 fixtures, then evaluate revival's event-adjacency graph as a candidate. The oracle must not reuse the candidate resolver. Keep refinement explicitly numeric and non-symbolic. Do not select or port MC33/TPMC tables until the new battery kills broken false-split and false-join policies.
