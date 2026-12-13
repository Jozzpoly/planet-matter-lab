> **Recovery and integration audit — 2026-12-13 (verified against live GitHub).** The `research/track-c-c0` branch ref was deleted. Its tip `bd413f90079f0ff274f9d47164aa819a73025b81` is preserved as the second parent of merge commit `19afd2f5a27bf6666f267612f9785924f3409cab`. That merge's first parent is the pre-merge revival tip `f98ee9c7de0953851929581bde531bc2f3511a20`, and its tree SHA is exactly the same as the first parent's tree (`e2dc01b05e82ffc77e49d3c1c26ea00214f70f45`). **This merge preserved ancestry only; it did not import the donor's files into the working tree.** The active line was subsequently integrated into `main`. The latest live branch list contains exactly one ref, `main`. The `revival/boot-to-planet-v0` ref was subsequently removed; its commit history remains in `main` ancestry.
>
> **What survived in the current tree versus history.** The donor's original `src/trackC/*`, `tests/track-c-c0.test.js`, original R0/R1/R2/S0a reports, and canonical R2 JSON are not present as files in the current `main` tree. They remain retrievable from the immutable donor commit `bd413f90079f0ff274f9d47164aa819a73025b81`. Relevant parts were independently carried forward/re-expressed in the active line: `tests/trilinear-cell-boundary.test.js` contains R1 boundary cases and all eight R2 boundary fixtures; `tests/trilinear-sweep-slab-signatures.test.js` carries R1/R2 scalar cases through axis/symmetry/event-slab checks; and the active bilinear-face, trilinear-boundary and sweep-event modules implement related contracts. These tests establish face/boundary and sweep-slab behavior. **They do not establish the 3D grouping of surface components through a cell interior.**
>
> **Correction — the alleged kill-008 report contradiction was a false finding.** The previous text in this document claimed that the canonical JSON contradicted `r2LewinerKillFixtures.js` and its tests. I re-opened the exact donor source and JSON at commit `bd413f9`. They agree on kill-008: direct Lewiner output is one component with boundary loops `019` and `67B`; the 17³/33³/65³ refinement output is two components, one for each loop. That is a false-join case, consistent with the source fixture and the stated total of five false splits and three false joins. The source fixture blob is `14241caa99900787d79460c46224078b3e577240`; the canonical JSON blob is `17968b7c33b8c34d6e90f5cbdde1eb8b8fa27910`. The earlier warning not to trust kill-008 because of a source/report mismatch must be disregarded. The donor tests do not appear in the current tree and were not rerun here; the donor's reported 50/50 result remains historical evidence, not a current native gate.
>
> **What remains scientifically unresolved.** The donor's R2 numeric refinement is pressure evidence at finite resolutions, not symbolic proof. The active line still lacks an independent, provenance-bearing 3D interior-component grouping oracle for the hard R1/R2 cells. It also does not expose the donor's full R0 sampling audit or S0a's three-way P1 / cube-trilinear / analytic residual comparison in the current CAVE path. Do not treat preserved commit ancestry as if these artifacts were restored into the current working tree.
>
> **Next useful scientific gate.** Build or restore a bounded independent 3D grouping oracle for the existing R1/R2 cases, with deliberate false-split and false-join controls. Reuse the active line's existing scalar fixtures rather than copying them into another registry. Keep the 65³ refinement explicitly numeric; do not promote MC33, Lewiner or TPMC as production truth merely because they are available in the donor history.
---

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

The full R1/R2 fixture-level crosswalk is embedded in section 9 of this document.

The important result is that most R1/R2 scalar input arrays and their six-face boundary expectations already exist in revival. Re-importing the arrays would create duplication. The real missing contract is independent **3D interior component grouping**:
- R1 13.5.2 orientations have identical sets of six-face boundary loops but different topology signatures;
- the R2 kill fixtures preserve boundary loops while the donor's numeric refinement reports different interior grouping;
- revival's current face/event/sweep tests do not yet establish those 3D groups.

### Donor report integrity issue

The source fixture module `src/trackC/r2LewinerKillFixtures.js` and `tests/track-c-c0.test.js` classify kill-008 as a false join (direct one component, refined two). The canonical JSON `results/track-c-c0-r2-lewiner-kills-v1.canonical.json` instead records two components in both direct and refined outcomes. This contradicts the source/test contract and the stated 5 false-split / 3 false-join total.

Do not import that JSON row or cite it as evidence. The donor must regenerate the report and update its provenance/hash before we rely on that artifact. No change was made to the donor branch.

### Updated immediate science task

Build an independent numeric 3D grouping oracle for the bounded R1/R2 fixtures, then evaluate revival's event-adjacency graph as a candidate. The oracle must not reuse the candidate resolver. Keep refinement explicitly numeric and non-symbolic. Do not select or port MC33/TPMC tables until the new battery kills broken false-split and false-join policies.


## 9. Fixture crosswalk and repository write incident — 2026-12-07

The complete fixture-level crosswalk is embedded below so it is available from the active revival branch without depending on a separate newly created file.

**Repository write correction:** an attempt to create the crosswalk as a new file unexpectedly produced a commit parented to `main`, despite the intended branch argument. The file was immediately deleted from `main` in commit `0d19a54f80af3a8e7212fc4246cd767fa5ec4820`. The current `main` tree no longer contains that file, but its history contains both the mistaken document commit and the explicit deletion commit. No product source, tests, build files or workflows were changed on `main`. Do not describe its commit history as untouched. Until branch targeting for create-file calls is revalidated, add new durable documentation by updating an existing file on the explicitly named `revival/boot-to-planet-v0` branch, and verify commit parent and tree after every write.



### 9A. Full R1/R2 fixture-level crosswalk

## 1. First finding: most input fixtures already exist in revival

The donor and revival tests use the same explicit MC33/JCGT eight-corner order:

`[F000,F010,F110,F100,F001,F011,F111,F101]`

Revival's `tests/trilinear-sweep-slab-signatures.test.js` declares these coordinates in exactly that order. The existing `tests/trilinear-cell-boundary.test.js` and slab-signature test already contain the six R1 fixture values and all eight R2 Lewiner-kill value arrays. Therefore, a blind import of those scalar arrays would mostly duplicate current fixtures.

The missing value is not the corner data. It is the **independent, provenance-bearing expected interior grouping**, with its uncertainty and scope kept explicit.

## 2. R1 single-cell connectivity fixture crosswalk

| Donor fixture | Donor reference contract | Revival coverage today | Remaining distinction |
|---|---|---|---|
| Figure 7a | Exact Vega 10.1.1 subdivision; two surface patches; six-face cycles `13BA`, `5789` | `tests/trilinear-cell-boundary.test.js` checks both cycles; slab test carries the values through X/Y/Z sweep signatures | Revival does not claim exact MC33 triangle subdivision |
| Figure 7b | Second 10.1.1 pathology; same expected patch topology, but requires the full face-test context | Same boundary-cycle coverage as 7a | Preserve the full published selector provenance; sign mask alone is insufficient |
| Figure 8 | Exact bilinear saddle; Vega permits case 3.1 **or** 3.2 as an allowed triangulation outcome | `tests/bilinear-face-topology.test.js` preserves an exact singular cross; cell-boundary test preserves the singular face branch | These are not interchangeable contracts: revival must keep the actual four-branch singular stratum, not force either allowed MC33 pairing |
| Figure 9 | MC33 case 10.2 uses interior vertex `C`; one patch with an explicit interior identity | Revival preserves the boundary loop `138957BA` and slice events | No equivalent semantic interior vertex `C` or exact triangle-subdivision contract; do not infer one from the boundary loop |
| Case 13.5.2 orientation 1 | Vega special result 1; one topology signature | Same three boundary loops are present; sweep event/slab tests include the values | The expected 3D grouping is not yet asserted by the revival tests |
| Case 13.5.2 orientation 2 | Vega special result 2; different topology signature from orientation 1 | Same three boundary loops are present; sweep event/slab tests include the values | This is a critical discriminating pair: equal face loops must not imply equal interior connectivity |

**Interpretation:** revival has meaningful independent face and event evidence for the R1 fixtures. It has not yet closed the R1 claim that both 13.5.2 orientations produce distinct 3D interior component groupings. The existing MC33 topology signatures remain reference evidence, not the truth oracle.

## 3. R2 eight Lewiner pressure fixtures

The donor defines eight cells with explicit MC33-order values. Revival already includes those values in its six-face boundary and sweep-slab tests. All eight preserve the same boundary loops between the direct Lewiner output and the refinement comparison; the pressure is specifically about **interior component grouping**, not face connectivity.

The source fixture module `src/trackC/r2LewinerKillFixtures.js` currently defines the following grouping deltas:

| Fixture | Sign mask | Direct Lewiner components | 17³/33³/65³ refined components | Donor classification |
|---|---:|---:|---:|---|
| kill-001 | `0x3d` | 2 | 1 | false split |
| kill-002 | `0xc1` | 2 | 1 | false split |
| kill-003 | `0x35` | 2 | 1 | false split |
| kill-004 | `0xeb` | 1 | 2 | false join |
| kill-005 | `0x45` | 2 | 1 | false split |
| kill-006 | `0xc2` | 2 | 1 | false split |
| kill-007 | `0xeb` | 1 | 2 | false join |
| kill-008 | `0x7d` | 1 | 2 | false join |

The same sign mask `0xeb` occurs in kill-004 and kill-007 with different scalar magnitudes and opposite expected interior groupings. This is important: a sign-mask-only classifier cannot represent the donor's full pressure contract.

### Report/source inconsistency found — kill-008

The donor's source fixture module and `tests/track-c-c0.test.js` agree that kill-008 is a **false join**:
- source: direct has one component containing loops `019` and `67B`;
- source: refinement has two components, `019` and `67B`;
- source test asserts every fixture has `direct !== refined` and the full inventory contains exactly five false splits and three false joins.

However, `results/track-c-c0-r2-lewiner-kills-v1.canonical.json` reports kill-008 as two direct components and two refined components. That row does not match the source fixture or test contract, despite the report-level summary saying eight direct mismatches.

**Reconciliation rule:** do not import the current canonical R2 Lewiner-kills JSON as a trusted outcome and do not cite its kill-008 row. The donor report needs regeneration and a hash update on the donor branch. Revival remains read-only against that donor. Until the donor artifact is repaired, preserve the source fixture/test discrepancy explicitly and do not use the report's `pass` field as proof of the topology delta.

The numeric 17³/33³/65³ refinement groups remain **pressure evidence**, not a symbolic proof. Any revival import must retain that limitation.

## 4. What revival already proves about these inputs

Current source/test evidence already covers:

- six-face boundary cycles for the six R1 fixture rows;
- the exact Figure 8 face saddle as a singular branch, rather than a fabricated tie pairing;
- all eight R2 cells' boundary-edge partition;
- sign complement and all 48 cube symmetries for bounded boundary topology;
- exact determinant event ordering and rational/algebraic event handling;
- certified bilinear contour signatures within open sweep slabs, with explicit unresolved strata;
- R1/R2 fixture covariance across axes and cube symmetries in the sweep descriptor.

Relevant revival files:
- `src/core/surface/bilinearFaceTopology.js`;
- `src/core/surface/trilinearCellBoundary.js`;
- `src/core/surface/trilinearSweepEventOrder.js`;
- `src/core/surface/trilinearSliceSweep.js`;
- `src/core/surface/trilinearSurfaceCriticalPoints.js`;
- `tests/bilinear-face-topology.test.js`;
- `tests/trilinear-cell-boundary.test.js`;
- `tests/trilinear-sweep-event-order.test.js`;
- `tests/trilinear-sweep-slab-signatures.test.js`;
- `tests/trilinear-surface-critical-points.test.js`.

Those tests do **not** make a whole-cell interior-component resolver. The candidate-review record explicitly leaves an event-adjacency graph between cross-sectional contours and singular event strata as an open step. The current sweep signatures describe slice contours over intervals; they do not yet prove which boundary loops belong to the same 3D connected surface component.

## 5. R0 and S0a information/projection crosswalk

### R0 — sampling and information contract

Donor R0 separates analytic scalar truth, finite lattice samples and the trilinear interpolant before extraction. It records 56 rows across seven scenes, two resolutions and four transforms, with 1,233 sign disagreements. It also explicitly prevents the extractor from reading analytic truth, exact normals, feature IDs or hidden topology hints.

Revival currently separates CAVE analytic truth, stored Float64 samples, trilinear World Query and the six-tetrahedron projection. However, the donor's full 56-row sampling audit is not reproduced in the CAVE path. Candidate import: a small measurement-contract/fixture adapter, not the donor's scene/app shell.

### S0a — projection is not cube-trilinear truth

Donor S0a deliberately separates:
1. residual against the P1/tetrahedral source field;
2. divergence from the cube-trilinear interpolant;
3. residual against analytic truth.

Revival CAVE currently reports only the analytic signed-implicit residual at mesh vertices. Its corrected label no longer calls that a geometric distance, which is good, but it does not yet expose the three-way decomposition.

Candidate import: after camera/browser verification, add separate, accurately named diagnostics for the P1 projection and stored trilinear interpolant. Do not compare the two as if they were the same field and do not relabel an implicit residual as a world-space distance.

## 6. Integration sequence and decisions

1. **Keep the donor branch.** No branch merge, force-push or deletion.
2. **Preserve current revival coverage.** Do not duplicate R1/R2 arrays in another file unless a canonical fixture registry removes actual duplication and records original provenance.
3. **Repair donor R2 report provenance first.** K008 JSON is inconsistent with donor source/test. Regenerate on the donor branch; update report hash and explain the correction.
4. **Create a normalized fixture registry in revival only when it has a clear consumer.** Keep MC33 corner order, revival order, edge-token mapping, exact tie sets and scalar values explicit.
5. **Add an independent 3D grouping oracle for the hard R1/R2 fixtures.** Its measurement code must not reuse the candidate's interior resolver. It may reproduce the donor's bounded refinement pressure method, but must label it numeric rather than exact.
6. **Make a deliberately broken grouping policy fail.** At minimum, kill both false-split and false-join directions, preserve the two 13.5.2 orientations, and ensure the two `0xeb` cases remain distinct.
7. **Build the event-adjacency graph candidate.** Connect interval contour components through exact event strata; test whether the graph reproduces the R1/R2 interior groupings. Treat exact singular faces/edges/corners as their own strata.
8. **Only then select a whole-cell triangulation or volumetric representation.** MC33/TPMC/reference tables, surface triangles, and cut-cell decompositions remain separate candidates.
9. **Later compare S0a's P1, cube-trilinear and analytic residuals** as separate measurements in the CAVE/Planet Inspect path.

No donor implementation code has been imported into revival by this crosswalk. The only changes here are research documentation and evidence reconciliation.

