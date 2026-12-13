# Planet Matter Lab — Revival Campaign

> **Historical campaign brief — 2026-12-04/06.** The broad mission and phase descriptions remain useful, but its status, test claims and immediate sequencing are superseded by [AGENT_ENTRY.md](../AGENT_ENTRY.md) and [Project Operating System](PROJECT_OPERATING_SYSTEM.md). Do not use this document as the live task queue.

**Status (at creation):** active; TOP-001..004 v2 plus TOP-005/006 and three-way section evidence are source-implemented; isolated V8 checks pass, but full npm test/check/build, browser rendering, and Owner review remain pending; an editable volumetric planet remains open  
**Campaign branch:** `revival/boot-to-planet-v0`  
**Tracker:** https://github.com/Jozzpoly/planet-matter-lab/issues/18  
**Created:** 2026-12-04  
**Base:** `archive/first-research-run-2026-08-03` at `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`  
**Authority:** GitHub source and frozen evidence; Owner-observed product behavior remains the final delivery authority.

**Live sequencing note (2026-12-06):** the broad mission and phase responsibilities in this document remain valid. For the current exact gate order after the later TOP-005..009 work and P0 patch-artifact completion, use [REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md](docs/REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md) together with [AI_HANDOFF.md](../AI_HANDOFF.md). This newer plan supersedes only older immediate sequencing recommendations where they conflict; it does not select a final representation.

## Mission

Recover and advance the full Planet Matter Lab vision: one genuinely continuous, globally curved, three-dimensional planet whose volumetric matter can be inspected, edited, removed, added, reshaped, extracted, fractured, transported, settled, and represented at different scales without exposing implementation seams or changing the meaning of matter.

This is not a plan to build a spherical voxel game or a visually attractive sphere demo. It is a staged research-and-product campaign. The laboratory must become reliably usable so that its experiments can be seen, manipulated, falsified, and eventually composed into one coherent world.

The campaign is deliberately incremental. No phase may silently claim the capabilities of a later phase.

## Non-negotiable meaning

The campaign preserves the existing Vision Contract and Research Charter. In practical terms:

1. One planet exists in continuous global 3D space. Local frames, chunks, sectors, LOD regions, workers, caches, and render tiles are computational tools, never separate worlds.
2. The authoritative matter model is volumetric. Heightmaps and surface meshes are insufficient as the world authority.
3. Smooth natural matter and exact sharp/thin features must coexist.
4. Buildings, machines, vehicles, foundations, beams, joints, and mechanisms must not inherit terrain discretization.
5. Rendering and collision geometry are rebuildable projections, not the source of truth.
6. Matter amount, composition, ownership, relevant topology, persistent features, and provenance must survive representation changes.
7. Only one authoritative owner may account for a given matter portion at a time. Transfers are explicit, versioned, recoverable transactions.
8. Untouched planetary volume must remain sparse/procedural/coarse; local edits must remain local.
9. Small-planet tests amplify global topology and orientation defects. Realistic-scale tests judge local construction and ordinary use. Neither scale substitutes for the other.
10. A visible result is not accepted merely because a unit test, build, document, or CI job says PASS.

## Evidence language

Every claim is labelled at the correct level:

- **implemented** — source exists;
- **core-verified** — deterministic tests or numerical evidence passed within an explicit scope;
- **browser-verified** — the intended real browser interaction was executed and inspected;
- **Owner-verified** — the Owner observed and accepted the relevant behavior in the target environment.

A higher level is never inferred from a lower one. Historic reports are valuable evidence, but they are not automatically fresh verification of a new branch or a new runtime.

## Why this campaign exists

The repository has several valuable but divergent lines:

- a broad first research/application line with a user-verified grounding contract, adaptive-transition experiments, and the later Feature Certificate / Feature Projection work;
- a newer Research Reset v2 line with a cleaner neutral evidence kernel and further Track C topology research;
- multiple narrow experiment branches that contain useful controls and failure cases.

The default branch `main` is not a complete representation of all this work. Neither is any one historical branch. The campaign therefore uses a controlled convergence branch rather than force-merging divergent histories or discarding a line.

The branch lineage and exact findings are recorded in [REVIVAL_LINEAGE_AUDIT.md](./REVIVAL_LINEAGE_AUDIT.md).

## Campaign phases

### Phase 0 — Recover the project's actual state

**Status: discovery checkpoint recorded; synthesis still in progress.**

- Enumerate all repository branches and identify duplicate refs, divergent lines, and newer heads.
- Read the original Research Charter, Vision Contract, Geometry Model, Experiment Protocol, Failure Atlas, Decision Log, AI Project Memory, and later outcome reports.
- Separate user-confirmed requirements from hypotheses and experimental results.
- Identify which results are core-only, browser-verified, or Owner-verified.
- Preserve all historical lines; do not delete, rename, or force-move branches during archaeology.

**Exit condition:** the campaign can explain what each important line contributes and what is still unproven.

### Phase 1 — Make the laboratory reliably start

**Status: complete for the documented local boot path; Owner-verified on Windows.**

The first practical blocker is that the Owner could not reliably open the project. This is a product defect until the intended application can be started and observed in the target environment.

The revival branch adds `npm run serve` via a dependency-free Node HTTP server, binds it to loopback, and serves the research index plus instrument routes. On 2026-12-04 the Owner confirmed a successful Windows launch and supplied the complete local verification output: `npm test` passed **178/178** with zero failures; `npm run check` syntax-checked **160 JavaScript modules**; and `npm run build` successfully generated `dist/`. The Owner then restarted `npm run serve` and confirmed the local listener at `127.0.0.1:8123`. In Opera I independently opened the root Workbench, the three existing stand-alone instruments, and all 13 Workbench experiment keys. The four newly registered topology experiments each produced a report with `RUN INTEGRITY: Pass` and `CANDIDATE SIGNAL: Pass`. This verifies the documented boot path, build, tests, and initial browser rendering. It does not claim that every control or pointer interaction has passed.

- Provide one dependency-light local start command using the Node runtime already required by the repository.
- Keep a Python static-server fallback.
- Publish exact browser URLs for the actual instruments; avoid ambiguous look-alike pages.
- Make the selected instrument, build identity, and run status visible.
- Keep the existing experiments reachable: Foundation Grounding, Transition Stress, Feature Projection, and the reference index.
- Make server errors, missing modules, and runtime exceptions observable rather than leaving a blank or stale page.
- Do not require GitHub Actions to run. The historic workflow is manual-only because repeated Actions runs previously consumed the Owner's included allowance.

**Exit condition: achieved for the documented local boot path.** The Owner-confirmed Windows start, full test suite, syntax check, build, and the initial rendering of the research workspace are all verified. Interaction QA and browser console review remain Phase 2 work.

### Phase 2 — Establish one trustworthy front door and viewport

**Status: the 13-entry / four-page historical baseline was initially rendered in Opera; the current 15-entry, post-section revision is not browser-verified. Control-level interaction matrix remains open.**

- The main Workbench and the Grounding, Transition Stress, and Feature Projection pages now contain reciprocal workspace links with an active-page marker.
- The four pages were opened from the Owner's local server in Opera; rendered screenshots and accessibility trees confirmed their initial layouts, titles, navigation, controls, and visible result panels. This verifies initial route loading and rendering, not click-through or state-changing interactions.
- **Historical baseline only:** the Workbench registry exposed 13 experiments. Each of the four TOP v1 entries opened in Opera and produced an initial report with run integrity and candidate signal passing. These 13-entry snapshots are not evidence for the later 15-entry revision or TOP section code.
- Browser report snapshots: TOP-001 `top-001-5eff79e4` — 2 boundary components, Euler χ=4, zero boundary/non-manifold edges, shell-volume error 0.00273432; TOP-002 `top-002-3527576a` — one component, χ=0, genus 1, zero boundary/non-manifold edges; TOP-003 `top-003-a61a3684` — three boundary components, χ=6, zero boundary/non-manifold edges; TOP-004 `top-004-e2e0b343` — zero triangle-count delta, zero canonical-hash mismatches, zero boundary/non-manifold edges, 125 aligned and 216 shifted regions.
- **Historical baseline only:** the Owner's Windows environment reported 178/178 tests, 160 syntax-checked modules and a successful build before the TOP section/TOP-005/TOP-006 additions. Those results must not be copied forward to the current source.
- Static navigation contract tests were added; five tests passed in the local fixture smoke test, and the actual branch files were checked for all routes and active-page markers.
- This is navigation convergence only. The instruments remain separate runtime/evidence contexts.
- Turn the repository root into an unambiguous entry point to the current research workspace.
- Unify navigation and build identity across experiments without forcing one page or one UI component to own scientific state.
- Preserve Foundation Grounding: draft, validation, queued/computing work, committed run, immutable evidence, and view state remain distinct.
- Preserve raw evidence views next to final visualizations.
- Retain the existing custom Canvas-based 3D diagnostic view as a donor, not as the assumed final renderer.
- Evaluate a real WebGL/WebGPU-capable viewport only after confirming the data contracts it must display. The renderer must consume immutable evidence snapshots and never become matter authority.

**Current boundary:** the historical route/render checks remain valid only for the earlier 13-entry baseline. The current source has 15 descriptors, TOP-001..004 v2 sections, TOP-005 and TOP-006, but its latest full test/check/build and browser rendering have not been verified. In the connected Opera at this review, `http://127.0.0.1:8123/` returned `ERR_CONNECTION_REFUSED`, meaning no listener was available at that moment; this is not evidence of an application defect and is not attributed to the Owner. No one-click current-build release has been delivered.

**Exit condition:** one obvious entry route opens the exact current revision; orbit, zoom, layers, reset, invalid drafts, export and committed-run identity are exercised; the current build label and source commit are visible; and the Owner receives a versioned, easy-to-open specimen. Only initial states of the older baseline are verified.

### Phase 3 — Build the first real planet experience

**Status: TOP-001..004 v2 and TOP-005/006 are integrated. PLANET-001@1 now has two distinct milestones: (1) the Owner's local SECTION METRICS build is confirmed in Chrome, with 2 closed loops / 0 open / 0 branch for both field and mesh at X=+2.561 wu, sampled symmetric max 5.45e-2 wu, field perimeter error -0.26% and mesh -0.21%; (2) the working branch adds a not-yet-installed `PML-PLANET-001-STRESS-SLICES-V1` build with visible version identity, radial-wall context and exact 1.5/0.5/0.1-cell tunnel-end presets. The confirmed slice has a 12.50-cell radial wall and is not a TOP-006 thin-wall stress case. The new stress-build installer and contract test passed in a synthetic Node v22.16.0 fixture; Owner-local install/browser verification, full native suite/build, interaction QA and Owner acceptance remain open. No persistent/editable/materially authoritative planet is claimed.

This is the first point where the Owner should see an actual planet, not only isolated analytic test patches.

The older application line already contained four useful topology specimens that were missing from the nine-entry Workbench registry. They have now been registered as `TOP-001` through `TOP-004` on this campaign branch:

- `TOP-001`: a thin spherical shell, testing two closed boundary components and shell-volume error;
- `TOP-002`: a spherical host with a through-tunnel, testing one connected genus-one boundary surface;
- `TOP-003`: one solid spherical host with two separate enclosed cavities; three boundary components do **not** mean three disconnected solid volumes;
- `TOP-004`: whole-grid versus aligned/shifted-region extraction hashes on one shared scalar grid.

Their parameter validators were hardened, including explicit checks against impossible shells, tunnels that consume the host radius, overlapping or host-breaking cavities, and invalid shifted partitions. Regression tests were extended for these cases and for registry serialization.

**Scope boundary:** these experiments sample analytic implicit truth functions onto a Cartesian scalar-vertex grid and extract non-authoritative triangle meshes. CSG combinations such as the tunnel/cavity fields are sign-correct implicit constructions, not a claim that the combined field is an exact Euclidean signed-distance function at every intersection. TOP-004 partitions extraction over shared global samples; it does not prove independently sampled chunk ownership, LOD continuity, or cross-region publication. The Workbench's Canvas 2D painter remains a projected diagnostic viewport. The separate PLANET-001@1 page now provides a bounded WebGL2 volume-display specimen, but it does not provide persistent editing or matter authority.

### PLANET-001@1 — first explorable scalar-volume specimen

The separate route `planet-viewer.html` reuses the TOP-002 sphere-plus-through-tunnel truth and `ScalarVertexGrid` source. It is intentionally not registered as another Workbench experiment.

The viewer exposes three distinct representations in shared world space:
- analytic truth;
- stored Float64 trilinear scalar samples (uploaded as a Float32 R32F display copy);
- the six-tetrahedron piecewise-linear Marching Tetrahedra mesh.

It adds exterior orbit, an interior tunnel camera preset, pan/zoom/fly input, a movable X clipping plane, a filled section cap from the stored field, independent analytic/field/mesh contour traces, optional boundary sample points and a read-only click probe on the current cut plane. The probe reports the world point, cell address/fraction, all eight stored Float64 corner values, the trilinear field value, analytic truth and delta, plus nearest-vertex Float32 upload conversion. It does not edit the grid. The route is included in `scripts/build.mjs`, printed by `scripts/serve.mjs` and linked from the Workbench. See [the first specimen record](./sessions/2026-12-05-planet-001-first-explorable-specimen.md) and [the sample-probe record](./sessions/2026-12-05-planet-001-address-probe.md).

The default specimen stores **68,921 Float64 samples** on a 41³ vertex lattice, derives **25,072 triangles**, and uploads a 275,684-byte Float32 display copy. The focused `tests/planet-specimen.test.js` test passed 1/1 in its earlier exact-source harness. The new `tests/planet-field-probe.test.js` passed **5/5** under Node v22.16.0 in an isolated local harness, including a full `createPlanetSpecimen()` integration test. The six direct probe-test/dependency files were checked against exact branch Git blob hashes; the current viewer entry was also matched to its blob and passed `node --check`.

**Verification boundary:** the earlier graphics harness was native OpenGL 4.5 Compatibility Profile, not browser WebGL2/GLSL ES. That gap was exposed by the live Opera/Chrome shader failure and corrected with an explicit sampler precision declaration. After the Owner applied the hotfix, both browser sessions reported `WEBGL2 READY`; Opera visibly rendered the sphere/tunnel. After SECTION METRICS was applied, the current Chrome page confirms the quantitative UI and a real slice result. The branch's next stress-slice build (`PML-PLANET-001-STRESS-SLICES-V1`) has not yet been applied or browser-verified. Its contract test passed 1/1 and its installer passed first-run, idempotence and partial-state refusal checks in a synthetic fixture only. Full `npm test`, `npm run check`, `npm run build`, interaction tests and Owner acceptance remain open.

PLANET-001 does not establish a persistent editable matter volume, conservation/ownership, adaptive continuity or the final planet representation. The triangle mesh remains a projection; the GPU texture is a render copy. F-027 and F-030 remain open.

The earlier TOP registry integration and 178/178 Owner test run plus Opera initialization sweep belong to the **pre-section / TOP-001..004 v1** baseline. The experiments were versioned to `TOP-001@2` through `TOP-004@2` when their section evidence and criteria changed.

The TOP-001..004 section panels compare analytic contours with intersections from the same run's full-resolution triangle soup. A view-only axial slider recomputes the mesh section without changing the saved manifest or report hash; TOP-004's partition comparison remains attached only to its original reference coordinate. The moving slider and new renderer have not been browser-verified.

**TOP-005@1** separates global tunnel topology from local axial-section fidelity. Its default report `top-005-15cce0e3` has 13/18 truth-versus-mesh section mismatches while all three whole meshes remain closed, connected, and genus one. Failure Atlas F-026 records the result.

**TOP-006@1** compares analytic truth, the stored trilinear field restriction, and the triangle mesh from the same scalar grid. Its default report `top-006-3ecd1e85` has 12/18 field-versus-truth mismatches, 13/18 mesh-versus-truth mismatches, and 4/18 field-versus-mesh differences; all three global phase meshes retain genus one. F-027 records the field-to-mesh discrepancy. The Workbench now has a third, blue field contour overlay alongside green truth and amber mesh; its selected diagnostic section is fixed so the three views cannot drift out of alignment.

Source-level isolated V8 checks cover the TOP regression bodies and the three-way report path. The current native repository `npm test`, `npm run check` and `npm run build` remain unverified. PLANET-001 now supplies the first bounded, browser-visible scalar-volume specimen, but Phase 3's exit condition remains open. The viewer selects one 3D surface source at a time (analytic truth, trilinear field, or tetrahedral mesh); it does not display all three 3D surfaces simultaneously or expose arbitrary-oriented clipping. The sample probe remains read-only and restricted to a point on the current X plane. The X-section panel has browser-confirmed topology and sampled geometric metrics against the exact analytic circles. Its live Chrome example at X=+2.561 wu is a 12.50-cell radial wall, so it is a benign starting slice rather than a thin-wall stress case. The working branch's next build adds a visible ID, per-slice radial-wall context, directed distances and 1.5/0.5/0.1-cell stress presets, but this build is not yet installed in the Owner's browser. The cap remains a projection, not an editable material operation; no persistent, materially authoritative planet exists yet. See [the quantitative metrics and stress-slice session](./sessions/2026-12-05-planet-001-section-metrics.md).

- Start with a genuinely spherical/ellipsoidal bounded body embedded in global 3D coordinates.
- Browser-verify orbit, pan, zoom, fly controls, X clipping, cross-section comparison and the new click-to-probe flow; then extend the instrument to arbitrary-oriented sections and broader volume/sample-address inspection.
- Show a material volume and its derived surface together with raw addressing/sampling evidence.
- Support a through-tunnel, internal cavity, overhang, thin shell, exact cut, and a sharp wedge as explicit truth scenes.
- Include both topology-amplifying small radii and realistic effective radii.
- Make the planet continuous across coordinate, storage, and rendering regions; do not hide poles or seams behind a texture.

**Exit condition:** a browser-visible spherical volumetric specimen can be explored from outside and inside, sliced, and compared against its analytic truth with reproducible evidence.

### Phase 4 — Reconcile matter authority and representations

Do not choose a universal cell or mesh. Maintain a semantic matter contract above bounded representations.

Investigate the roles of:

- procedural base matter plus sparse persistent operations;
- hidden Cartesian scalar/material fields for smooth natural matter;
- exact analytic solids and persistent feature certificates;
- adaptive Cartesian, BCC, tetrahedral, and other bounded candidates;
- sparse blocks, chunk addressing, versioned snapshots, and local invalidation;
- particles, fragments, granular matter, fluids, and settling states for active matter.

Every candidate must declare capabilities and limitations. The shared harness must not force a candidate to invent voxels, chunks, meshes, SDF values, or LOD data it does not own.

**Exit condition:** authoritative ownership, local edit scope, persistence, topology, composition, and derived projection contracts are explicit and tested for at least one bounded end-to-end edit.

### Phase 5 — Reconcile exact features with topology-preserving projection

This phase joins two important research lines without treating either as complete:

- Track C C0-R0/R1/R2: scalar information loss, trilinear boundary topology, interior connectivity, and adversarial topology fixtures;
- Feature Certificate v0 and Feature-Constrained Full-Fine Projection v0: persistent plane/crease identity, exact analytic half-spaces, labelled projection, and a bounded full-fine comparison.

The next tests must combine these results, not merely copy one implementation:

- preserve the R0/R1/R2 reference and kill fixtures;
- preserve stable certificate/surface/crease IDs independently of sampling;
- arbitrate finite feature patches against curved host geometry;
- compare scalar-only and feature-constrained projections using the same committed truth and run identity;
- test paired neighboring cells and whole-grid topology;
- preserve thin tunnels, cavities, material regions, and exact authored cuts;
- distinguish numeric refinement pressure evidence from exact proof.

**Exit condition:** a project-owned projection survives the adversarial cell and whole-scene tests, with explicit limitations and no claim of general correctness beyond tested cases.

### Phase 6 — Make regions, edits, and LOD truly continuous

Use the existing chunk and transition experiments as bounded foundations, not as a global solution.

- preserve integer global addressing and half-open ownership;
- preserve dependency-scoped invalidation and per-region revisions;
- reject stale, duplicate, or out-of-order published work;
- make save/load and interrupted publication recoverable;
- preserve fine/coarse interface contracts;
- extend beyond the tested planar transition to orientations, edges, corners, and multiple meeting regions;
- test that edits near a boundary do not require global reconstruction.

**Exit condition:** local editing and refinement remain semantically invariant while regions stream, unload, reload, and change resolution.

### Phase 7 — Bring matter to life

Only after static ownership and projections are reliable:

- define transitions from static matter to stressed/coherent fragments;
- test fragmentation, granularization, fluidization, settling, and reintegration;
- conserve mass and composition across every transfer;
- separate transient projections from persistent ownership;
- add material constitutive behavior, collision, contact, and load transfer;
- connect exact structures to natural terrain through explicit support/contact semantics.

**Exit condition:** one bounded scenario completes an edit or physical-state transition and can be saved, unloaded, reloaded, replayed, and checked for conservation and ownership integrity.

### Phase 8 — Scale, harden, and promote

- measure memory, compute time, publication latency, and edit footprint as scene complexity grows;
- test increasingly large regions and realistic planet radii;
- test precision and coordinate stability at global distances;
- add worker/GPU backends only behind a deterministic reference contract;
- repeat browser and Owner verification after delivery-relevant changes;
- promote only independently verified work into the canonical line.

**Exit condition:** the candidate has reproducible scale evidence and survives all earlier semantic, topological, interface, and ownership gates.

## Research sequencing correction — 2026-12-05

The campaign now has a cross-line synthesis, but the technical gate order needs one explicit correction.

### Why the old immediate transition gate is not the next implementation

Three source documents describe different sequences:
- `TRACK_C_C0_EXPERIMENT.md` on the read-only v2 line requires uniform C0-S/C0-H causes to be independently measured before adaptive LOD.
- `TOP_008_CURVED_FEATURE_AUTHORITY_RESEARCH_GATE.md` says the adaptive boundary stage follows a credible full-fine curved-feature projection.
- `TOP_009_FEATURE_CONSTRAINED_TRANSITION_INTEGRATION_RECONNAISSANCE.md` proposes a plane/rotated-wedge 2:1 transition experiment before curved-feature expansion.

TOP-009's lattice/provenance observation is valuable: the current dyadic fixture's transition vertices map to fine-grid samples. But no shared stored-value clipping kernel or integrated transition candidate has been implemented. Its proposed adaptive test is earlier than the stricter C0 and TOP-008 gates. The 2:1 kernel is therefore **deferred, not rejected**. Keep the report, fixture and source as a future Track D donor; do not start implementation merely because the geometric reuse looks convenient.

### Working order from this checkpoint

This is a reversible sequencing recommendation, not an Owner-approved architecture choice:

1. **Re-establish a trustworthy current delivery.** The current 15-descriptor post-section source has no fresh native `npm test`, `npm run check`, `npm run build` or browser interaction pass recorded. The prior 178/178 + 160-module + build result belongs to the earlier pre-section baseline. A current one-click Owner release must not be declared until the exact source has passed the available checks.
2. **Close Phase 2 for the current revision.** Re-open the exact 15-entry Workbench, inspect the new sections and exercise the controls (orbit/zoom, layer changes, slider, reset, invalid draft, report/export and committed-run identity). Give the Owner the resulting named build and minimal Windows launch/stop instructions. Do not ask the Owner to reconstruct a checkout or run unverified commands.
3. **Complete Phase 3's first real planet experience.** The target is a browser-visible bounded spherical/ellipsoidal volume that can be explored from outside and inside, sliced/clipped, and compared to analytic truth while exposing the derived surface and raw sampling/address evidence. The mesh remains a projection, not matter authority.
4. **Ground uniform projection first.** Give every comparison an additive source/build-bound evidence envelope. Complete the Track C C0-S reference gate and a real project-owned scalar candidate; then separately ground C0-H, including multiple contour components per cell. Do not call reference fixtures a completed MC33 extractor.
5. **Re-qualify exact features as C0-E** under the same truth, stored input, provenance and metrics. Keep feature identity, projected triangles and material ownership separate.
6. **Only after uniform gates are credible, revisit curved full-fine feature authority and then adaptive integration.** Re-open TOP-008/TOP-009 at that point. TOP-009's shared six-tet/22-tet kernel remains a strong candidate, not the current immediate gate.
7. **Defer an end-to-end matter edit** until source ownership, material meaning (void / excavation / displacement / destructive removal), quantity, feature revision, host revision and persistence can be checked together.

### Current environment observation

The connected Opera tab for `127.0.0.1:8123/planet-viewer.html?audit=20261205-planet-001` returned `ERR_CONNECTION_REFUSED`; no local server was listening at that moment. This is not evidence of a product defect. The container also could not resolve `github.com`, preventing a full checkout and native repository test/build. The probe's isolated Node v22.16.0 suite did pass 5/5 against exact local copies of its direct source/test inputs; this does not replace the full repository suite, native build or browser QA. No GitHub Actions workflow was triggered.

## Immediate execution order

1. Re-establish the exact current source baseline with native tests, syntax check and build; do not inherit old PASS results.
2. Deliver a version-labelled current Workbench with explicit one-step Windows launch/stop instructions.
3. Close Phase 2 interaction/browser QA for the current 15-entry revision.
4. Validate and deliver the first explorable spherical volumetric specimen for Phase 3, including browser verification of the new sample-address probe.
5. Ground C0-S and C0-H uniform projection, then C0-E feature projection with source/build-bound evidence.
6. Revisit curved full-fine features and only then the TOP-009 adaptive transition candidate.
7. Continue to matter ownership and dynamic/planetary-scale lifecycle only as earlier gates are evidenced.

## Operating guardrails

- The Owner's observed failure overrides internal PASS. A product remains FAIL for the relevant behavior until the Owner retests and accepts it.
- Never claim to have run a test, browser, build, or screenshot review unless it was actually executed in the relevant environment.
- Do not trigger GitHub Actions, restore automatic push/PR workflows, or spend included CI allowance without explicit Owner approval.
- Do not modify `main`, force-push, or erase historical branches as part of this campaign.
- Do not choose Three.js, WebGPU, a grid, or a mesher as world truth. Renderer/backend decisions remain replaceable.
- Keep research experiments reproducible and preserve raw evidence, seeds, versions, tolerances, and failure cases.
- Preserve the original project vocabulary and intent; improve the architecture rather than shrinking the vision to fit a demo.
- Work in reviewable slices. Each slice must leave the repository in a more understandable and recoverable state.

## Session resume

This file is the durable campaign checkpoint. At the start of a future work session:

1. read this file and [REVIVAL_LINEAGE_AUDIT.md](./REVIVAL_LINEAGE_AUDIT.md);
2. inspect the current head of `revival/boot-to-planet-v0`;
3. inspect the latest user-visible/Owner-verified state before treating any phase as complete;
4. continue from the first open exit condition, not from a generic project summary.

## Current honest status

- Branch created: yes.
- Lineage discovery: partial but materially established.
- Campaign record: this file.
- Boot repair and local verification: Owner-confirmed Windows launch; `npm test` 178/178 pass, `npm run check` 160 modules, `npm run build` succeeds, and `npm run serve` reports `127.0.0.1:8123`.
- Browser inspection (historical baseline): Opera loaded the root Workbench and the Grounding, Transition Stress, and Feature Projection instruments. All 13 pre-v2 registry entries initialized and rendered; TOP-001..004 v1 default reports showed integrity/candidate Pass. Chrome also loaded the root Workbench and exposed all 13 entries. This sweep predates TOP-001..004 v2 and TOP-005/006.
- Interaction boundary: no Run/Reset/Export clicks, field edits, invalid-draft transitions, viewport drag/zoom, or layer toggles were executed through the available browser connector; no browser console inspection was available.
- Cross-workspace navigation: links and active markers are source-checked; all target pages load directly and render, but link click-through is not yet verified.
- Owner Windows checks (178/178 tests, 160 syntax-checked modules, build) apply only to the pre-section baseline. The current branch's latest additions have not been run through `npm test`, `npm run check`, or `npm run build`.
- Current Workbench registry: 15 descriptors (original GEO/MAT/CAR/SUR entries plus TOP-001..006). TOP-001..004 are now v2; TOP-005/006 are new. Their source and tests are committed, but only isolated V8 checks—not a fresh browser sweep—have been performed.
- The earlier `ERR_CONNECTION_REFUSED` was the Owner intentionally stopping the server before restarting it; it was not evidence of an application defect. That server/route checkpoint predates the current section changes; current local availability has not been rechecked.
- The historical Main Workbench opened the GEO-001 analytic sphere by default (Canvas 2D 3D-projection view with orbit, samples and analytic reference). The current source registry has 15 descriptors, but the latest 15-entry selector/runtime has not been browser-initialized.
- TOP now has two diagnostic section modes: the v2 shell/tunnel/cavity mesh sections and TOP-006's three-way truth/field/mesh comparison. TOP-006's selected cut is fixed for the report. These remain views of derived data, not a movable material-volume slice, true 3D clipping, or authoritative matter section; the current UI source is not browser-verified.
- Candidate Warning/Fail states (for example SUR-002's sharp-feature fidelity warning) are research outcomes, not run-integrity failures.
- A general sliceable, editable, materially authoritative volumetric planet viewer is not yet implemented; current TOP sections are fixed diagnostic planes over derived triangle meshes.
- Section verification (isolated V8 only): TOP-001..004 test bodies 17/17; TOP-005 test bodies 3/3; trilinear-field helper tests 6/6; TOP-006 test bodies 3/3. TOP-005 and TOP-006 reports were executed with source dependencies. Their RunRecord/JSON paths preserve evidence and distinguish integrity Pass from candidate Fail. Full repository test/check/build, browser rendering and Owner review remain pending.
- **2026-12-05 — TOP-006 interpolation isolation:** an independent strict edge-crossing method reproduced the existing mesh-plane segments exactly on all 18 canonical cuts (0 differing segment keys; minimum mesh-vertex clearance 151.97× section tolerance). A separate tetrahedral-field slicer, which clips the fixed six-tetrahedron scalar interpolant without using mesh triangles, agrees with the emitted mesh on all 18 cuts: maximum sampled bidirectional contour distance 0.000008687 wu against 0.000014286 wu tolerance; maximum absolute total-length difference 0.000058877 wu; no loop/open/branch topology disagreements. These are isolated V8 source-algorithm results; the two new Node regressions are committed but not yet run under native `npm test`.
- TOP-006's remaining field/mesh topology changes are now best explained by the difference between the trilinear grid interpolant and the tetrahedral piecewise-linear interpolant, not by an observed error in the triangle-plane routine or mesh-vs-tetrahedral-field geometry in those 18 cuts. This is limited to the tested axial planes; arbitrary/oblique/coplanar cases remain open. The mesher still uses `grid.sampler` for triangle-winding gradient direction.
- The TOP-006 counts 12/18, 13/18 and 4/18 are **topology-only** (loop/open/branch counts), not geometric-fidelity scores. F-028 now records this measurement gap; registry labels explicitly say topology mismatches. F-027 now flows into `report.failures` when mesh-vs-field topology tolerance is exceeded, and its test expects both F-026 and F-027.
- Current branch comparison: `revival/boot-to-planet-v0` remains diverged from `main`. The exact ahead/behind count is intentionally not frozen in this document because every campaign checkpoint changes the branch; refresh the comparison immediately before any promotion. The merge base remains `3150013aa9def4dd6be966bdca4c1f5752e07b6a`. Do not merge or promote as part of this campaign.
- **2026-12-05 — TOP-007 fixed-world-scale reconnaissance:** 162 isolated-V8 section cases were checked across resolutions 24–160, three fractional grid phases, two axial ends, and three fixed physical wall thicknesses (2.142857, 0.714286, and 0.142857 wu). For the medium wall, trilinear topology passed 6/6 by resolution 48 while tetrahedral PL passed only 1/6; both reached 6/6 by 96. For the thin 0.142857-wu wall, at resolution 160 (1.071 cells thick) trilinear passed 2/6 and tetrahedral PL 0/6. Phase/resolution behavior was non-monotonic; this is preliminary topology-only evidence, not a universal cells-per-feature threshold. Durable note: `docs/TOP_007_FIXED_WORLD_SCALE_REFINEMENT_RECONNAISSANCE.md`.
- **2026-12-05 — TOP-009 transition-feature integration reconnaissance:** existing 2:1 transition cells use 22 tetrahedra, while the feature-constrained full-fine projection clips six-tet Cartesian cells. In the current dyadic fixture, all 14 unique transition-cell vertices (9 fine-face points, 4 coarse-face corners, centre) map to existing fine-grid samples. At fine resolution 32, 3 phases × 3 fields × 256 cells gave 3,584 vertex occurrences per phase, 0 unmappable points and 0 coordinate error; coarse exit values exactly matched every-second fine samples. This supports a shared stored-value tetrahedron clipping kernel, but does not prove transition-interior geometry, normal continuity or feature exit traces. Research note: `docs/TOP_009_FEATURE_CONSTRAINED_TRANSITION_INTEGRATION_RECONNAISSANCE.md`; regression source: `tests/transition-feature-sample-provenance.test.js` (native Node execution pending).
- **2026-12-05 — F-030 transition sample provenance:** `extractTetrahedraSurface` currently obtains both scalar values and winding gradients from a live callback rather than explicit stored transition-vertex values. This bypass is avoidable in the tested 2:1 layout. F-030 records a provenance risk, not an observed seam. Details: `docs/TRANSITION_FEATURE_SAMPLE_PROVENANCE.md`.
- **2026-12-05 — F-029 orientation provenance:** source inspection and an isolated representative-tetra reproduction show that Marching Tetrahedra computes vertex positions from stored grid values but chooses triangle winding using finite-difference gradients from the live `grid.sampler`. Negating only the sampler leaves unordered triangle geometry unchanged but reverses winding. This does not explain TOP-006's contour-position mismatch; it means oriented mesh reconstruction is not solely a function of stored samples. Diagnostic regression and note: `tests/marching-tetrahedra-orientation.test.js`, `docs/MARCHING_TETRAHEDRA_ORIENTATION_PROVENANCE.md`. Native Node execution remains pending.
- **Deferred gate — TOP-009:** the shared stored-value tetrahedron clipping kernel for six-tet Cartesian and 22-tet transition cells remains a useful future Track D candidate. Its current lattice mapping is established only for the bounded dyadic fixture. Do not integrate it yet: Track C C0 requires uniform projection causes to be grounded first, and TOP-008 places adaptive transition after credible full-fine curved-feature authority. Keep exact exits, feature traces, topology, duplicate-face and host continuity as future acceptance dimensions.
- Research-lineage and knowledge synthesis: documented in `docs/REVIVAL_LINEAGE_AUDIT.md` and `docs/RESEARCH_CONVERGENCE_MAP.md`. Technical compatibility and architecture convergence remain open.
- `main` incident: one accidental add/remove pair touched only `src/core/experiments/top005.js`—add commit `f88b3114a84c7500c60defb5278bdc8243ac4371`, restore commit `351f7005555b65e63d1f1fee501c6246c7ef9531`. A current direct read of that path on `main` returns 404, so the current source tree is restored for that path. The two commits remain in main history; no history rewrite or force-push was used. The current branch comparison must be refreshed before promotion.


## Owner operating contract correction — 2026-12-05

This correction supersedes any older sentence in this campaign that implies `main` is the canonical integration destination or that completed work should be promoted there.

- `main` is read-only by explicit Owner instruction. Do not write, merge, fast-forward, rebase, cherry-pick, reset, delete or clean up against it. This includes documentation and workflows.
- Preserve all historical refs. A closed PR or absent file in the main tree does not mean its work is gone.
- Do not treat revival as automatically correct just because it has the richest application, and do not treat v2 as automatically correct just because its reset documents say the first line was retired. Reconcile claims and evidence by responsibility layer.
- The [Research Convergence Map](./RESEARCH_CONVERGENCE_MAP.md) records what each lineage contributes, what its experiments do not prove, and how to compare them without a whole-branch merge.
- The Owner is not responsible for inferring commands or preparing a new local checkout. Lab delivery, version identity, build verification and explicit Windows launch instructions belong to the agent.
