# Planet Matter Lab — Strategic Research and Delivery Campaign Plan v2

> **Historical sequencing proposal — 2026-12-06.** Retain this document for its research rationale and alternatives, not as today's work queue. Current priorities and evidence are in [AGENT_ENTRY.md](../AGENT_ENTRY.md) and [Project Operating System](PROJECT_OPERATING_SYSTEM.md).

**Date:** 2026-12-06 (Europe/Warsaw)  
**Status:** sequencing proposal; not a final representation decision or an Owner-approved architecture change  
**Working branch:** `revival/boot-to-planet-v0`  
**Snapshot reviewed:** `7a77bb90678ef45b30bbea994cce2b505dffaa48`  
**Read-only lineages:** `main`, `research/track-c-c0`, and the historical donor refs  
**Tracker:** [Issue #18](https://github.com/Jozzpoly/planet-matter-lab/issues/18)

> This document coordinates the existing research and delivery lines. It does not replace the Research Charter, Vision Contract, Ontology, Assumption Register, Failure Atlas, Decision Log, or AI_HANDOFF. If evidence or explicit Owner intent conflicts with this plan, the higher-precedence source wins.

---

## 1. Executive direction

Planet Matter Lab should not be run as one long meshing project. It is a research-and-product program with several coupled but independently falsifiable responsibilities:

1. **World meaning:** what matter exists, what material it contains, what features/topology matter, and who owns it.
2. **Information and representation:** what data a candidate receives, what it can reconstruct, what it loses, and how its result is measured.
3. **Spatial organization:** how planetary-scale information is stored, addressed, refined, and updated locally.
4. **Interfaces and publication:** how independently computed regions meet, how changes become visible, and how late or failed work is rejected safely.
5. **Planetary geometry:** how global identity, local frames, orientation, precision, and curvature remain continuous.
6. **Physical regimes and structures:** how static matter, fragments, granular/fluid matter, and exact engineered objects coexist.
7. **The research instrument:** how the Owner can open, explore, inspect, falsify, and understand the current result.

No one of these responsibilities is the whole project. A mesh can be correct while the stored field is wrong; a feature can have exact geometry without owning the cut material; a chunk can publish deterministically without preserving matter through save/load; a browser page can render while the current source is not fully validated.

**Strategic recommendation:** keep the existing P0 patch-artifact work bounded and finish its immediate P1 gate. In parallel, re-establish the complete native repository baseline and close the evidence-provenance gap. Then resume the broader Track C uniform projection program (C0-S, C0-H, C0-E) before adaptive integration. Matter authority must be made concrete before any operation is called a real world edit. The browser laboratory remains a continuous delivery track throughout.

This preserves the value of the current curved-feature work without allowing one analytic sphere-and-cylinder specimen to determine the planet architecture.

## 2. Snapshot: what exists and what it proves

### 2.1 Repository and delivery reality

At the reviewed snapshot:

- `revival/boot-to-planet-v0` was at `7a77bb90678ef45b30bbea994cce2b505dffaa48`.
- `main` was at `351f7005555b65e63d1f1fee501c6246c7ef9531` and remains read-only by explicit Owner rule.
- The branch inventory contained 21 refs. The API reported `protected=false` for all of them; process discipline, not assumed server protection, must enforce the no-write rule.
- The live comparison was `diverged`: revival 539 commits ahead and 21 behind main, with merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`. These counts are a dated observation, not a permanent branch property.
- No active pull request was found. Issue #18 is the campaign tracker.
- The reviewed HEAD had no reported commit status checks. The repository workflow is manual-only (`workflow_dispatch`); do not run it without explicit Owner approval.

Do not merge the research histories to make the branch graph look tidy. The first application line and the v2/Track C line are different evidence lineages. Reuse their knowledge and bounded implementations; do not make either lineage the default architecture by ancestry.

### 2.2 First application line

The older line provides real and useful donors:

- a browser-based laboratory and Foundation Grounding's draft/committed/evidence/view separation;
- analytic truth scenes, scalar sampling, cross-sections, topology reports and repeatable experiments;
- chunk addressing, local revisions, dependency-scoped publication and late-result rejection contracts;
- a finite 2:1 transition slab with bounded exact-exit and smooth/topology evidence;
- plane/crease certificates and a bounded full-fine feature-constrained projection;
- a later experimental sphere-minus-coaxial-cylinder certificate/projection path.

These are not a completed editable planetary matter system. Their scope and failures remain part of the evidence.

### 2.3 Research Reset v2 and Track C

The read-only v2 line contributes a better comparison method:

- shared truth scenes and candidate-specific information contracts;
- separation of authority (A), storage (B), projection (C), adaptivity/interfaces (D), planetary geometry (E), and dynamic regimes (F);
- Tournament 0 truth/session/evidence pilots;
- Track C R0/R1/R2 single-cell and topology reference fixtures;
- S0a, a bounded whole-grid Marching Tetrahedra control over stored samples.

The line does **not** contain a completed corrected-MC33 whole-grid extractor or a component-aware uniform Dual Contouring implementation. A0 is a wrapper over analytic truth, not a mature editable operation authority. B0 samples a bounded dense lattice and aggregates occupancy counts into blocks; it is not proof of sparse planet-scale material storage.

### 2.4 Current Owner-visible specimen

The historical PLANET-001 page inspected in Opera is explicitly labelled **“RESEARCH SPECIMEN · NOT MATTER AUTHORITY.”** It displays a sphere with a through-tunnel, lets the viewer choose analytic truth / stored trilinear field / Marching Tetrahedra mesh, and exposes clipping, sample-probe and section-evidence panels.

The recorded specimen has a 10 wu sphere, 40³ cells, 68,921 stored vertices, 25,072 mesh triangles and a 269 KiB GPU copy. Its example panel shows 2 analytic contours, 128 stored-field segments and 449 mesh-plane segments. The UI correctly warns that segment counts belong to different representations and are not comparable geometric errors.

This is a valuable explorable instrument, not an editable planet. On 2026-12-06 the Owner downloaded the working-branch GitHub package and started the local server. The running package exposed the capability map and loaded build PML-PLANET-001-LINK-CONTROL-V1 in Opera with WebGL2 ready. Opera restored the new pml=1 viewer state and read-only probe, and exercised the Workbench pmlw=1 manifest/layer/section link. A second connected browser context loaded the same build identifier but reported WebGL2 unavailable; it is not counted as a second-browser render pass. This closes the missing live-link restoration observation for Opera only. Native repository tests/check/build, exact package-to-commit provenance, full cross-browser verification and Owner acceptance remain open.

### 2.5 Most important geometric evidence

The following bounded results should remain visible in every future campaign:

- TOP-005: 13/18 analytic-versus-mesh section topology mismatches, despite every tested full mesh remaining one closed genus-one component.
- TOP-006: stored trilinear field differs from analytic truth in 12/18 sections; mesh differs from truth in 13/18; mesh and stored field differ in 4/18. Independent checks later showed the mesh section agreed with an independently reconstructed six-tetrahedron piecewise-linear field on the tested 18 cuts. The remaining difference is primarily a difference between two continuous interpolation models, not a demonstrated defect in the tested plane/triangle intersection routine.
- TOP-007: keeping physical geometry fixed while changing grid phase/resolution showed non-monotonic recovery. A thin wall about 1.07 cells thick remained unstable at 160³ in the tested setup. This is not a universal cells-per-feature threshold.
- Track C R0: 1,233 sign disagreements were measured across 56 bounded sampling rows before extraction. No extractor can restore information absent from its input.
- Track C S0a: on the tested thin shell, trilinear and six-tetrahedron PL controls produced materially different topology at equal samples/resolution. MT is a useful secondary control, not the canonical trilinear reconstruction.
- Track C R2: eight contemporary Lewiner pressure cases exposed five false splits and three false joins in the tested external implementation. Retain all eight as kill fixtures; do not treat the external implementation as a golden oracle.
- Curved-feature patch research: unequal axial budgets can improve one end without changing the opposite end's local geometry. The error is phase-sensitive: `[24,16,16,16]` worsens the 1/3 wu cut by about 10.6% against the baseline. The independent Python sweep is not an exact-source Node result.

### 2.6 P0 status

P0 is implemented in the current branch source:

- local patch geometry artifacts are separated from assembly placements/layout;
- patch artifacts carry feature/certificate identity, projection version, canonical rational intervals, local configuration, geometry buffers, semantic surface IDs and exact boundary records;
- cumulative indices and the global allocation plan live in assembly data;
- equivalent rational boundaries such as 1/4 and 2/8 share an identity.

The exact committed seven-test file was executed against exact GitHub source blobs in V8 with a minimal `node:test`/`assert` compatibility shim: 7/7 test bodies passed. This is **not** the native Node test runner or full repository validation. Typed arrays remain mutable; the current contract documents ownership and requires publication to copy buffers. FNV-1a 32-bit signatures are diagnostic identifiers, not collision-resistant authority.

P0 proves a cleaner data contract for one analytic sphere/cylinder projection. It does not establish a cache, publication coordinator, sampled-field patch production, adaptive LOD, material ownership, persistence, browser correctness or Owner acceptance.

---

## 3. Program structure: two continuous lanes and six research tracks

### Lane L — laboratory and Owner delivery (continuous)

The laboratory is not a decorative front end to be postponed until the architecture is settled. It is the medium through which the research becomes inspectable and useful.

Maintain one navigable Workbench with distinct instruments and honest scope labels. Every meaningful research delivery should expose:

- exact source commit/build ID and experiment version;
- current committed configuration versus editable draft;
- analytic truth, input samples and candidate output as separate views;
- topology, geometric error, feature fidelity, performance and raw evidence;
- reproducible parameters/seed and a saved report;
- a direct Windows launch route, exact browser URL and stop instruction;
- a versioned URL contract for every important experiment state that must be reproducible without pointer interaction;
- a direct evidence-state link containing the relevant source/build identity, experiment/manifest, selected representation, view/camera, cut, overlays and read-only probes where supported.

**Agent-operability principle:** a research URL should be a typed, validated declaration of a bounded view or experiment state, not a command interpreter. A link may select a registered experiment or restore read-only specimen state. It must not carry arbitrary JavaScript, implicit source edits, destructive operations, or material commits. Manual controls should update a canonical shareable address. If a browser connector cannot click a control, the lab should expose an equivalent state transition through a documented and testable link when that transition is safe and deterministic.

The first implementation now has two complementary link contracts: legacy Workbench `?experiment=<registry-key>` still selects/runs a registered default experiment; Workbench `pmlw=1` restores a complete validated manifest, evidence-layer selection, section coordinate and EvidenceViewport yaw/pitch/zoom; Planet Specimen 001 uses `pml=1` for representation, section, clipping, sample overlay, read-only probe and full orbit/pan/zoom camera restoration. The combined contract is documented in [LAB_LINK_CONTROL_CONTRACT_V1.md](LAB_LINK_CONTROL_CONTRACT_V1.md). Workbench links currently do not yet bind an exact source/build SHA or measurement implementation version. There are still no URL-triggered export actions or world mutations.

The agent entrypoint is [agent-capabilities.json](../agent-capabilities.json): a versioned snapshot of instrument routes, link contracts and evidence/reachability levels. It is not a live health probe; resolve the current branch HEAD and revalidate the referenced source/tests before acting. Its purpose is orientation, not a second workflow engine.

Do not redesign the entire UI during foundational work. Improve it only when a new research gate needs a meaningful view or the current instrument blocks Owner inspection. The goal is a low-friction living laboratory, not visual polish for its own sake.

### Lane EVD — evidence identity and reproducibility (cross-cutting)

Before results from different lineages or implementations are compared, every new run must bind:

- repository, branch and exact source commit/build;
- scene/truth version and scalar/material contract;
- candidate ID and implementation version;
- information contract (scalar, numeric Hermite, oracle Hermite, exact features, truth access);
- interpolation and extraction contracts;
- measurement implementation/version, units and tolerances;
- canonical configuration and random seed;
- canonical report digest using a stronger cryptographic digest, separate from a short UI label.

Keep old report IDs intact. Add a verified provenance wrapper where the original source identity can be established; do not retroactively invent provenance. FNV-1a may remain a fast local diagnostic, but it must not be the authority for cross-line identity or conflict-resistant storage.

### Track A — authoritative matter semantics

Defines matter quantity, composition, physical state, provenance, persistent feature identity and exactly one authoritative owner per matter portion. It must remain independent of mesh, collider, particles and storage-provider identity.

### Track B — storage and indexing

Compares bounded roles for adaptive Cartesian fields, sparse block/tree hierarchies, BCC and other storage candidates. Evidence must measure memory, locality, update footprint, transform sensitivity and persistence—not surface quality that the storage candidate does not own.

### Track C — surface projection

Studies what surface can be reconstructed from declared information:

- **C0-S:** scalar-only projection of an explicitly declared trilinear source field;
- **C0-H:** Hermite-aware projection, distinguishing numeric normals from oracle normals;
- **C0-E:** explicit semantic feature projection.

These are information contracts, not merely competing mesh algorithms. Do not rank candidates that receive materially different information as if they were equivalent.

### Track D — adaptivity and publication interfaces

Tests local revisions, patch/chunk dependency closure, stale-result rejection, atomic publication, coarse/fine transitions, edges/corners and multi-region meetings. Use existing chunk contracts as donors; do not build a parallel generic chunk framework.

### Track E — planetary geometry and coordinates

Tests stable global identity separately from numerical working coordinates; local frames, precision/rebasing, geodesics, parallel transport/holonomy, sectoring and shape generalization from sphere to ellipsoid and perturbed implicit body.

### Track F + exact structures — physical regimes and engineering

Only after static meaning/ownership is credible: coherent fragments, granular matter, fluids, settling, reintegration and exact engineered solids/parts/joints. A tetrahedral surface extractor is not evidence that tetrahedral matter simulation is suitable. Render particles are not a material transfer.

---

## 4. Sequenced campaigns and promotion gates

The sequence below is a dependency order, not a claim that every track must stop while another runs. Lane L and EVD continue throughout; the core scientific gates remain ordered where one depends on another.

### Campaign 0 — re-establish source, runtime and delivery truth

**Entry:** current HEAD and branch identified; main remains read-only.

**Work:**
1. Create/use a complete checkout of the exact current revival commit, with Node >=22.12.0 (prefer the established 22.16.0 or a pinned 22.x runtime).
2. Run the exact focused P0 test under native `node --test`.
3. Run full `npm test`, `npm run check` and `npm run build` on that same checkout; retain command, runtime, commit and exact result.
4. Audit the source/build relationship and ensure the delivery contains the tested commit, not a hand-transported near-copy.
5. Prepare a complete version-labelled Windows package/launcher only after those checks pass. The Owner controls when the local server starts.

**Exit:** one exact SHA has reproducible native test/check/build evidence and a package that opens that same build. Then request a small, specific Owner browser review. Do not ask the Owner to repair the checkout, infer commands, install old overlays or discover which branch is current.

**Reject:** no PASS inherited from the pre-section 178/178 baseline; no synthetic fixture described as full repository validation; no Actions run without explicit approval.

### Campaign 1 — curved-patch P1 geometry gate

**Status: FOCUSED NATIVE GATE PASSED — OWNER RECEIPT (2026-12-06).**

**Owner execution, 2026-12-06:** Windows PowerShell 5.1 ran `node --test tests/curved-feature-patch-allocation.test.js`; 2 tests passed, 0 failed, in 3322.878 ms. The Node version was not included in the transcript. The output is native Node test-runner evidence, not the earlier isolated V8 shim result.

Coverage retained in the two test cases:
- one-sided allocations `[N,16,16,16]`, every integer N=16..49;
- symmetric allocations `[N,16,16,N]`, N=16/18/24/32;
- three physical wall thicknesses (1, 1/3, 1/15 wu), both signed exits, X/Y/two oblique axes;
- topology, bidirectional section error, perimeter error, positive-exit invariance and face counts;
- 300 measured sections total.

The mandatory non-monotonic falsifier remains: at N=24, the one-third-wu negative-exit error is 0.0065899667 wu versus 0.0059606914 wu at N=16 (about +10.56%). All checked sections retained two closed loops, zero open components and zero branch points.

**Bounded conclusion:** the current local patch-allocation mechanism is measured against physical sections for one analytic sphere/centred-cylinder specimen. This is not a universal allocation policy, general curved-feature method, field-derived patch, matter-authority transaction, publication proof or adaptive LOD result.

**Exit:** the focused P1 geometry gate is closed on the Owner-provided native test receipt. Do not repeat this test request. Campaign 0's full repository baseline remains separate and open.

**Decision after P1:** P2/P3 are not automatic architecture milestones. Continue them only as the smallest feature-patch-specific publication experiment required by a concrete local-update use case. Do not expand an analytic patch publisher before uniform field/projection contracts are grounded. P2/P3 remain prerequisites before this patch path is used for field-derived local edits (P4).

### Campaign 2 — establish the C0-S uniform scalar reference

**Entry:** R0/R1/R2 and S0a donors remain read-only. The EVD source audit is complete but the minimum build/run provenance envelope is **not implemented**; early C0-S0b algorithm diagnostics may proceed, but cross-line evidence promotion remains blocked until EVD is in place. A new independent procedural donor, MCPro (2025), has been source-audited; its current code is not accepted as-is.

**Interim six-face boundary result:** the face classifier and six-face cell-boundary assembler now pass 18/18 focused local Node v22.16.0 tests in an isolated project-layout scratch directory. Coverage includes R1 regular boundary cycles, the exact Figure 8 singular cross, all eight R2 Lewiner-kill boundary edge-set partitions, 672 cell symmetry transforms and 6,000 random adjacent-cell shared-face comparisons across X/Y/Z (2,000 per axis) plus one exact saddle tie on each axis. The expanded fixtures found and corrected an earlier q/eta pairing error. The result is a boundary graph only: it does not classify interior trilinear components, triangulate or close S0b. See the [C0-S0b candidate review](sessions/2026-12-06-c0-s0b-topology-candidate-review.md).

**Interim projection-critical-point result:** `trilinearSurfaceCriticalPoints.js` and its eight tests now add a graph-chart diagnostic for X/Y/Z. The isolated local overlay (Node v22.16.0) passes **26/26** tests overall: 10 face, 8 six-face-boundary and 8 projection-critical-point tests. The R2 sweep reports six in-cell projection points for kill-001/002/003/005/006, no real projection critical roots for kill-004/007, and six outside-cell candidates for kill-008. These are graph-chart landmarks, not `grad(F)=0`, not component counts and not a topology PASS. The inner-loop grouping gate remains open. Full provenance and test caveats are in the [C0-S0b candidate review](sessions/2026-12-06-c0-s0b-topology-candidate-review.md).

**Interim cross-sectional event sweep:** trilinearSliceSweep.js independently recovers the R2 projection critical points as roots of the bilinear slice determinant q(w), adds sweep-parallel cube-edge crossings, and partitions each axis into intervals whose contour signature is checked at three probes. Exact dyadic arithmetic determines polynomial coefficient and discriminant signs over the original binary64 corner values. The original 10-test R1/R2 and 48-symmetry suite passed in an isolated V8 harness, not native node --test.

**C0-S0b domain correction (2026-12-06):** source-level replay found that an exact repeated determinant root belonging to a coincident zero slice outside the cell was incorrectly inserted into the event list. The witnesses [1,2,1,0.5,3,4,2,1.5] (root w=2) and its X-reflected cell [0.5,1,2,1,1.5,2,4,3] (root w=-1) produced invalid interval partitions [0,2] and [-1,1]. The correction retains out-of-cell roots as diagnostics but excludes them from the cell's event partition and in-cell stratified status. The expanded source-blob V8 suite passes **11/11**. This is not a native Node or full-repository PASS. Details and limits: [domain-correction session note](sessions/2026-12-06-c0-s0b-sweep-domain-correction.md).

**C0-S0b.2 exact event-order diagnostic (2026-12-06):** the independent trilinearSweepEventOrder.js primitive derives a primitive BigInt q(w) polynomial from exact binary64 dyadics, isolates rational/irrational roots and exact rational sweep-edge events, and orders/merges identities without epsilon. Public determinantRoots and orderedEvents now serialize the same refined isolating bounds after comparison with every rational edge event. Rational display approximation is stable across the finite Float64 exponent range while exact fractions remain authoritative. Focused source-blob V8 suite: **12/12**. Current stress: 1,800 cell-axis cases, 8,894 ordered events and 3,623 finite edge-event display approximations, without isolator overlap/execution failure. Not native Node/full-repository verification.

**C0-S0b.3 exact open-slab signature prototype (2026-12-06):** analyzeTrilinearSweepSlabSignatures constructs exact rational witnesses between ordered algebraic events and evaluates four affine slice-corner signs plus original-orientation q with BigInt arithmetic. Because all corresponding roots are enumerated, nonzero signs are invariant across each open slab and determine empty/single-arc/two-arc signatures. Persistent zero sweep edges and identically-zero q remain unresolved. Focused source-blob V8 suite: **11/11**. R1/R2 covariance: 12 fixtures × 3 source axes × 48 cube symmetries = 1,728 descriptor comparisons, zero mismatches. Independent face-classifier cross-check: 5,694 slabs (4,860 regular, 834 empty), zero pairing/component-count mismatches. Current stress: 360/360 moderate-scale and 72/72 full-Float64-exponent cell-axis cases certified. Rational/irrational witnesses use adaptive dyadic candidates compared against exact roots; the conservative 65,536-bit ceiling returns unresolved if exceeded. Not native Node/full-repository PASS. The prototype remains separate from the legacy sweep; epsilon merge and three-probe diagnostics are not replaced. See the [event-order note](sessions/2026-12-06-c0-s0b-exact-event-order.md) and [slab-signature note](sessions/2026-12-06-c0-s0b-certified-slab-signatures.md).

**Next exact subgate — C0-S0b.4 independent analytic pressure and adversarial classification:** do not build the event/Reeb graph or integrate the prototype into the legacy sweep yet. First freeze a source-provenance fixture envelope (corner order, exact values, isovalue, expected-class source and symmetry lineage). Add MCPro MC13/tunnel/singular/exact-isovalue cases and corrected-MC33 13.5/public datasets. In parallel, re-derive the Grosso 2016 opposite-face hyperbola/quadratic method as an independent whole-cell reference: solve all three opposite-face-pair quadratics, classify roots in the unit square and same-side-of-asymptote conditions, and keep denominator/asymptote/repeated/boundary cases explicitly unresolved until proved. Then add exact q-root classification using eta and in-square saddle coordinates. Only after those agree should the transition templates and event/Reeb graph be designed.

Integrate the graph only in shadow-comparison mode, attach it to canonical six-face boundary-loop identities and reconcile X/Y/Z as coordinate-chart covariance, not independent truth. This does not yet prove whole-cell connected surface components. No C0-S0b PASS is claimed until interior grouping, singular strata and the full reference battery pass. See the [continuation readiness plan](sessions/2026-12-06-continuation-readiness-and-c0-s0b4-plan.md).

**Work:**
1. Preserve R0 sampling and independent MC33 reference decisions, all R1 connectivity fixtures and all eight R2 Lewiner kill cases.
2. Run the bounded candidate-selection gate in [the 2026-12-06 C0-S0b review](sessions/2026-12-06-c0-s0b-topology-candidate-review.md). Compare MCPro's anchor-line/inner-hexagon approach with Track C references and independent trilinear pressure evidence. Do not merge the donor branch or import MCPro as an external runtime dependency.
3. Treat scale invariance, 48 cube symmetries, sign complements, adjacent-cell face agreement, exact isovalue strata and true non-manifold cases as mandatory kill tests. The explicit MCPro face case `[1,-2,-3,4]` must survive positive rescaling by `1e-8`; its current source does not.
4. The first S0b artifact is a **topology-only cell descriptor** for the continuous cube-trilinear interpolant: boundary loops, interior component grouping, and explicit regular/singular/coincident/unresolved classification. Keep triangulation as a separate downstream choice.
5. Only after single-cell topology passes, implement a whole-grid scalar-only candidate and compare it with the same stored samples and analytic truth. Retain S0a MT as a secondary PL control.
6. Distinguish sampling loss, trilinear interpolation, cell topology, triangulation, geometric residual and whole-mesh defects in every report. A vertex position does not inherit correctness merely because its topology was classified correctly.

**Exit:** a project-owned uniform scalar candidate has explicit trilinear semantics and passes the reference/kill battery, including degeneracies and shared-cell consistency. No adaptive or feature-aided information is allowed inside C0-S.

**Reject:** calling R0/R1/R2 a full extractor; treating MCPro's author-reported 20,000 tests as reproduction in this project; using scikit-image/Lewiner as golden truth; silently forcing a truly singular trilinear level set into a manifold; hiding microloops; confusing MT's six-tet PL field with the cube-trilinear field; treating a topology pass as a geometry pass.

### Campaign 3 — ground C0-H numeric Hermite separately

**Entry:** C0-S reference semantics and evidence pipeline are credible.

**Work:**
1. Define two input levels separately: **H-numeric** normals derived from stored samples and **H-oracle** normals from analytic truth.
2. Keep scalar samples identical to C0-S. Record exactly where/when normals are generated and the permitted information.
3. Classify boundary loops and interior components before QEF optimization.
4. Explicitly test multiple disconnected surface components and multiple features inside a single cell; make one-versus-many dual vertices observable.
5. Compare component-aware uniform DC against C0-S and MT using the same truth, samples, transforms, phase, metric and runtime budget.

**Exit:** the experiment demonstrates what numeric Hermite information adds, what oracle normals add beyond it, and which multi-component cases remain unsolved.

**Reject:** claiming full Manifold Dual Contouring from a bounded component-aware specimen; optimizing QEF while hiding component-classification failures.

### Campaign 4 — requalify exact feature identity as C0-E

**Entry:** C0-S and C0-H are grounded enough to provide meaningful scalar/Hermite controls.

**Work:**
1. Requalify the plane/crease Feature Certificate donor under the same evidence contract, truth scenes, transforms, source identity and section/topology metrics.
2. Keep feature identity, output triangles and material ownership as three separate authorities.
3. Then evaluate the sphere/coaxial-cylinder curved certificate as a **restricted analytic donor**. Preserve exact rim identity, host/bore material sides, both exits, arbitrary tested axis orientation, local section error and partition locality.
4. Test feature/host incidence and revision changes. Explicitly state when the feature is exact analytic input rather than information reconstructed from a scalar field.
5. Retain P0/P1 patch artifacts as a local geometry donor. If a concrete local update requires it, implement the narrow P2 dependency closure and atomic manifest publication, then P3 receive-time stale-result rejection using the existing chunk publication/revision contracts.

**Exit:** a bounded feature contract shows why semantic features are needed beyond scalar/Hermite samples, what exact identity it preserves, and what it still does not own.

**Reject:** treating a curved rim as a plane/crease; promoting the sphere-cylinder special case to general CSG; treating its mesh or certificate as ownership of removed matter.

### Campaign 5 — define and prove one real matter transaction

**Entry:** the project can describe its source information, feature identity, local geometry and publication boundaries without conflating them.

**Work:**
1. Specify the physical meaning of the test operation before mutating geometry. Keep separate cases for procedural void creation, excavation with recoverable material, displacement, and destructive removal; do not infer one from a bore mesh.
2. Start with one bounded analytic region and a known material quantity/composition.
3. Connect operation ID, source owner, destination owner, host-region revision, feature revision, transaction ID and spatial support.
4. Validate before commit; prepare destination capacity before source authority is removed; commit atomically; reject duplicate or stale work; roll back or recover interrupted work.
5. Prove single ownership and material balance, including composition, across extraction, fragment representation, settling/integration and save/unload/reload.
6. Audit and repair the source-inspected partial-mutation risk in `ChunkSemanticAuthority.commit()` before relying on it as the transaction authority. Expand OwnershipLedger recovery tests beyond in-memory happy paths to process/disk-crash boundaries and overlapping transactions.

**Exit:** one bounded end-to-end edit can be repeated, interrupted, recovered, saved, unloaded, reloaded and audited without matter loss, duplication or ambiguous ownership.

**Reject:** “edit succeeded” based only on a changed mesh, a certificate or a successful ledger batch.

### Campaign 6 — return to Track D: local publication and adaptive interfaces

**Entry:** uniform C0-S/H and bounded C0-E causes are understood; at least one local matter state has a declared authority/revision model.

**Work:**
1. Derive dependency closure from the actual reconstruction stencil/support. Do not assume one-hop neighbors are sufficient for every future field/feature method.
2. Validate target patch plus required immediate dependencies; unrelated distant failures must not block publication.
3. Replace the target artifact in a new assembly manifest atomically. Keep the previous valid assembly visible until all dependencies pass.
4. Race old/new tickets in both completion orders. Receive-time validation must reject late semantic or projection revisions. Cancellation is only an optimization.
5. Revisit the six-tet/22-tet transition kernel from TOP-009 only after uniform source/interpolation/projection gates. It must use stored values, not a live sampler callback.
6. Expand from the bounded transition face to rotated planes, both exits, edges, corners and multiple meeting regions. Measure feature fidelity separately from exact fine/coarse exit sets.
7. Compare more than one adaptive strategy where justified. The old transition slab is a donor, not the assumed winner.

**Exit:** a field/feature edit remains local and correct across publication, unload/reload and resolution changes without visible seams or stale replacement.

**Reject:** adaptive labels based on the analytic patch prototype, a single 2:1 face, or a mesh-only seam test.

### Campaign 7 — storage, global geometry and exact-structure interfaces

These tracks can run as bounded independent studies in parallel once they have common truth/evidence envelopes; they do not have to wait for the full Track D program.

**Track B / storage:**
- Compare adaptive Cartesian, sparse hierarchical blocks/trees and BCC only under storage-owned measurements: memory, locality, update footprint, addressing stability, phase/orientation leakage and persistence.
- Keep sparse occupancy counts distinct from actual per-cell/material payloads.
- Do not select CVT/SVO/SVDAG merely because they are named candidates; first define the storage question and smallest falsifier.

**Track E / global geometry:**
- Complete GEO-002/003 path-wise transport/holonomy tests, not just pointwise tangent-frame round trips.
- Separate expected geometric rotation from frame-switching artifacts.
- Add origin-rebasing/precision ladders, stable global IDs and sector-translation invariance.
- Progress from sphere (G0) to ellipsoid (G1), then perturbed implicit body (G2). Do not use a sphere-only pass as general planetary proof.

**Exact engineered structures:**
- Keep exact solids/parts/joints authoritative independently of terrain discretization.
- Test foundations, embedment, support, undercutting, contact and load transfer against natural matter without forcing terrain cells to define structural geometry.

**Exit:** each track has a bounded, reproducible contract and a declared interface to the others; no candidate is promoted outside the role it tested.

### Campaign 8 — dynamic regimes, scale and hardening

**Entry:** static authority, material accounting, local publication and persistence are credible.

**Work:**
- test coherent fragments, fracture, granularization, fluids, settling and reintegration as explicit matter-state transitions;
- preserve mass, composition, provenance and relevant topology;
- measure scale, active-region count, edit radius, memory, compute time, publication latency and recovery;
- introduce workers/GPU backends only behind a deterministic CPU/reference contract and source-bound evidence;
- repeat current-build browser and Owner verification for delivery-relevant changes.

**Exit:** at least one realistic local scenario can be edited, physically transformed, persisted, reloaded and explored while the untouched planet remains sparse and continuous.

---

## 5. Campaign dependency map

```text
Exact source/runtime baseline ───────────────┐
                                             ├─> trusted release + EVD envelope
Cross-line EVD / information contracts ─────┘

C0-S reference ──> C0-H numeric/oracle ──> C0-E exact features
                                          │
P0 patch layout ──> P1 exact geometry ─────┘
                         │
                         └─> (when required) P2 atomic publication
                                      └─> P3 stale-result rejection
                                                   │
Matter meaning + owner/revision model ────────────┤
                                                   v
                                       field-derived local edit
                                                   │
Uniform projection + C0-E + stored-value kernel ──┘
                                                   v
                                     Track D adaptive interfaces
                                                   │
Storage B + global geometry E + exact structures
                                                   │
                                                   v
                                   dynamic matter F + scale hardening
```

The laboratory/Owner-delivery lane runs continuously alongside every gate. It does not wait for the final architecture.

## 6. Evidence rules for every campaign

Every campaign card, source change and report must state:

1. **Question:** one uncertainty being resolved.
2. **Truth:** exact analytic/committed reference and version.
3. **Input privilege:** samples, interpolation, normals, exact features and truth access.
4. **Candidate:** source commit, algorithm version and configuration.
5. **Protocol:** transforms, phases, scale ratios, boundaries and seeds.
6. **Metrics:** topology, geometric error, feature error, matter quantities, cost and reproducibility as relevant.
7. **Result class:** confirmed requirement, implemented, source-inspected, isolated check, repository test, build, browser loaded, browser interaction, or Owner verified.
8. **Falsifier:** what result would reject or revise the candidate.
9. **Limit:** what the result explicitly does not prove.
10. **Next decision:** one evidence-dependent decision, not an automatic implementation chain.

Never promote results across source blobs. Keep the following separate:

- whole-mesh watertightness vs local section topology;
- analytic truth vs stored sampled/interpolated field vs extracted mesh;
- trilinear source field vs tetrahedral piecewise-linear source field;
- exact feature geometry vs ownership of material removed by a feature;
- artifact completion vs accepted publication;
- publication correctness vs durable persistence;
- browser initialization vs user interaction;
- automated PASS vs Owner acceptance.

## 7. Immediate execution queue

1. **Campaign 0 — native repository baseline:** P1's focused native test has passed, but the complete exact-checkout gate remains open. On one identified complete checkout, capture `node --version`, run the focused P0 test, full `npm test`, `npm run check` and `npm run build`; bind all results to the same commit and source tree. No old 178/178 result is inherited. No GitHub Actions without explicit Owner approval.
2. **Campaign 1 / P1 — closed focused gate:** the Owner's Windows PowerShell 5.1 receipt records `node --test tests/curved-feature-patch-allocation.test.js`: 2/2 pass, 0 fail, 3322.878 ms. This closes the focused P1 native test gate only; it does not imply full Campaign 0, runtime-version confirmation or Owner product acceptance. Preserve the N=24 non-monotonic regression.
3. **EVD — evidence identity (source audit complete; implementation open):** RunRecord v1 currently records experiment/candidate/config/metrics but no source commit/tree, build digest, browser/runtime, truth/information contract or measurement implementation identity. Its manifestHash/reportId lineage uses FNV-1a 32-bit, useful as a short key but not a cryptographic integrity digest; scripts/build.mjs and scripts/serve.mjs emit no source/build manifest. Design an additive provenance record with SHA-256 manifest and build/source digests, explicit unknowns for ZIPs without .git, and backward-compatible old report IDs. See the [EVD run-identity audit](sessions/2026-12-06-evd-run-identity-audit.md). Preserve historical IDs and never invent missing provenance.
4. **Campaign 2 — C0-S0b:** continue from the committed face classifier, six-face boundary graph, projection-critical-point diagnostic, corrected cross-sectional sweep and exact event-order/slab-signature prototypes. C0-S0b.4 first adds the independent Grosso opposite-face quadratic reference, exact q-root/eta/saddle classification and provenance-qualified MCPro/C-MC33 adversarial fixtures. Only then transition templates, shadow integration, event adjacency and six-face attachment. Preserve R0/R1/R2, eight Lewiner kill cases, MCPro singular/tunnel/exact-isovalue fixtures, C-MC33 13.5 datasets, scale/sign invariance, 48 cube symmetries and shared-cell agreement. No whole-scene mesh, adaptive or feature-aided information inside C0-S.
5. **Lane L / agent-operable lab:** the capability-map endpoint and both link contracts have live Opera evidence. Cross-browser rendering remains open (second connected context reported WebGL2 unavailable). Native map/link and full repository tests/check/build remain open; the URL still lacks exact source/build and measurement-code identity.
6. **Lane L release:** after Campaign 0 passes, prepare a complete version-labelled Windows package/launcher bound to that exact commit. Only then invite a narrow Owner review of current Workbench/Planet Specimen interactions. The Owner controls when the local server starts.
7. **Post-P1 decision:** keep P2/P3 deferred unless a concrete local-update case requires them. They must precede field-derived patch reuse, but must not displace C0-S/C0-H without a concrete reason.

---

## 8. Operating guardrails

- `main` is read-only. Do not merge, reset, rebase, clean up or write there.
- All source/document writes must explicitly target `revival/boot-to-planet-v0`; verify the resulting commit ref.
- `research/track-c-c0` and `main` are read-only research donors.
- GitHub Actions remains manual-only. No run without explicit Owner approval.
- Do not use GDP / Git Diff Patcher Bridge.
- Do not ask the Owner to discover branches, repair Node, install packages, edit files or guess how to launch.
- Never assume a localhost server is active. Deliver the exact tested branch/commit, complete package, extraction/root instruction, exact launch command or double-click launcher, Node requirement, browser URL and `Ctrl+C` stop instruction before requesting Owner testing.
- Do not request Owner acceptance for an old or partially applied overlay. The Owner's observed product failure overrides internal PASS until retested and accepted.
- Keep research instruments independently scoped. Shared navigation is not shared scientific authority.
- Do not design a universal candidate interface that forces A/B/C/D/E/F to expose cells, chunks, meshes, SDFs or LOD data they do not own.

## 9. Deliberately unresolved architecture choices

This campaign does **not** decide:

- one universal field, grid, cell, mesh, solver or matter representation;
- corrected MC33 vs component-aware DC vs feature-constrained projection as the final surface system;
- Cartesian vs BCC vs sparse hierarchy as final storage;
- transition slab vs another adaptive strategy as final LOD;
- whether all edits are excavation, procedural voids, displacement or destructive removal;
- whether semantic matter needs per-portion identities everywhere or hierarchical provenance/aggregate ownership;
- WebGPU/Worker adoption or final browser runtime strategy.

Each remains open until the relevant track has comparable evidence. The target is a coherent, testable system, not an early winner.

## 10. Final campaign principle

Build the smallest experiment that can change an important decision; preserve its raw evidence; make the result explorable; and do not let an implementation earn capabilities that its information contract and tests have not demonstrated.

The laboratory should become more useful with every campaign, while the planet's meaning remains independent of the tools used to inspect and compute it.


**Continuation readiness:** the evidence ledger, current source blob IDs, Grosso-reference strategy, C0-S0b.4 dependency order, EVD/Campaign 0 prerequisites and next-session boot sequence are consolidated in the [continuation readiness plan](sessions/2026-12-06-continuation-readiness-and-c0-s0b4-plan.md). Resolve the live branch HEAD before using any recorded blob ID.
