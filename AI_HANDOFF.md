# Detailed historical technical handoff — preserved 2026-12-13

> **Historical reference only — not the live control plane.** Start with [AGENT_ENTRY.md](AGENT_ENTRY.md), then [docs/PROJECT_OPERATING_SYSTEM.md](docs/PROJECT_OPERATING_SYSTEM.md). This file preserves older technical findings, receipts and failed investigations. Its dated blocks — including headings labelled “CURRENT OVERRIDE” — describe the state at their recorded dates and must not be used as today's task queue. No evidence below is deleted; current facts and priorities live in the two documents above.


Read [docs/PROJECT_OPERATING_SYSTEM.md](docs/PROJECT_OPERATING_SYSTEM.md) first. It is the compact authority for current operating state, reading order, workstreams, evidence labels, branch safety and the next gate.

This file remains the detailed technical recovery record. Resolve the live branch HEAD and read `docs/PROJECT_OPERATING_SYSTEM.md` before continuing; dated blocks below preserve technical history and do not override the current control plane. The latest completed Owner native receipt is `evidence/native/2026-12-13-owner-gate.json`: package `3e838974` passed 442/442 tests, 248-module check and build, bound to source/test checkpoint `13d6d44`. The complete build-artifact correction (capability map plus referenced evidence receipts) and its regression test are at source/test checkpoint `980628d7a0bb54b294ee89f307ec1ed0f4f487b8`. These newer checkpoints still require their own native gate. The previous receipt must not be inherited.

---

## Technical handoff checkpoint — 2026-12-11 · Campaign Wave 001 (historical technical evidence)

**Read this after the Project Operating System.** The technical evidence below remains useful within its stated source/test scope; it is not the current control plane.

**Read this block first.** It is the newest operational direction and supersedes older immediate next-action lists where they conflict. It does not erase the Vision Contract, Owner requirements, historical evidence or negative controls.

### Current destination
Build one persistent globally curved planetary world that can be inhabited and physically changed. Planetary presence and material continuity are connected workstreams and must converge in the same Play/Inspect world state. The goal is not another research instrument or a chosen universal storage format.

The Owner intentionally gave the preceding iteration a broad incubation runway to gather breadth and momentum before narrowing. Do not rush straight into the next checklist item; use independent curiosity to inspect sources, recover failures and challenge assumptions. Do not let exploration become endless speculation: leave a better falsifier, measured result, correction, decision or world capability. Read [Owner Intent and Long-Horizon Agent Continuity](docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md).

### Current campaign
Read **[Campaign Wave 001 — World Truth and Material Continuity](docs/CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md)** before implementing the next feature. The [Presence v0 Source Review](docs/PRESENCE_V0_SOURCE_REVIEW_2026-12-11.md), the CAVE sphere/capsule/flat-floor tests, and `tests/presence-boundary-{gradient,normal}-candidate.test.js` preserve the Presence v0 defects and earlier boundary-query bake-off. A new additive API, `sampleTrilinearBoundaryNormalEvidence()` exposed through `createTrilinearWorldQuery().sampleBoundaryNormalEvidence()`, now returns every incident cell's exact one-sided derivative/normal (2/4/8 at face/edge/vertex), a non-minimal enclosing cap for the interpolant normals, and the gradient-magnitude range. It deliberately does not choose a contact normal or modify `samplePoint()`.

The first major falsifier is MCC-001 — Cut, Lift, Place. Its exact reference design and test-only BigInt-rational oracle are recorded in **[MCC-001 Reference Design v1](docs/MCC_001_REFERENCE_DESIGN_2026-12-10.md)** and `tests/mcc-001-reference-oracle.test.js`. The oracle is separate from production matter architecture. Twelve exact cases passed in a V8 tool-isolate harness against its exact current source, including non-simple polyhedra, affine orientation changes and a deterministic 64-case affine stress sweep. The current material, ownership-recovery, revision and publication limitations are captured by committed negative controls. Read **[PML Existing Subsystem Donor Audit](docs/PML_EXISTING_SUBSYSTEM_DONOR_AUDIT_2026-12-11.md)** before reusing current feature, chunk, ownership or publication mechanisms. An exact Owner native gate now exists for package `3e838974` / source-test checkpoint `13d6d44` (442/442 tests, 248-module check and build PASS). The later build-artifact correction is outside that receipt and requires a fresh native run. Independent review of the MCC-001 reference remains open. Do not start a universal Matter framework or rewrite the world before the reference and its reusable donors have been challenged.

### Exact repository baseline and provenance
- Working ref: revival/boot-to-planet-v0.
- Last verified branch HEAD immediately before this handoff refresh: `13d6d44d7ef3c967bc311bf712310490a8defada`.
- Latest implementation baseline before this design commit: 9c7722cf4b4088eb51fb8eb170611dd4a38b7e90.
- main remains read-only. No branch creation, merge, force-push or manual Actions dispatch.
- Source-code checkpoint: `13d6d44d7ef3c967bc311bf712310490a8defada` (additive boundary-normal evidence module and CAVE query adapter method; Presence `samplePoint()` policy unchanged).
- Current complete source/test checkpoint: `13d6d44d7ef3c967bc311bf712310490a8defada`. It inherits the twelve-case MCC-001 oracle, material/ownership-recovery/revision/publication/hash negative controls, Presence v0/World Query boundary controls, CAVE sphere/capsule/flat-floor probes and the strict/tolerance-bounded normal candidates. It adds `trilinearBoundaryNormalEvidence.js`, `createTrilinearWorldQuery().sampleBoundaryNormalEvidence()`, and two regression files. The focused add-on suite passed 11/11 using exact Git-blob-matched files. `samplePoint()` remains unchanged and still returns its conservative unresolved boundary status.
- The oracle's 12/12 V8 harness receipt, including 64 exact affine transforms checked by both integration paths, and the separate V8 negative-control receipts are recorded in `agent-capabilities.json`. They are not native full-package test receipts.
- The current implementation negative control is committed at `tests/mcc-001-current-baseline-negative-control.test.js`. Its second case now disables the analytic sampler after occupancy population and queries only stored `Uint8Array` cells; it checks solid, air and outside-domain results and labels the ±1 values as a dimensionless sign proxy, not a distance. A focused scratch reconstruction passed 2/2 on Node.js v22.16.0. This follow-up was not Git-blob-identity matched and is not the full repository package gate.
- `tests/ownership-recovery-concurrency-negative-control.test.js` reproduces two journal intents being marked committed while one fragment is lost during recovery (1/1 V8 harness case). `tests/current-spatial-publication-negative-controls.test.js` reproduces non-atomic multi-origin revision mutation, foreign full-publication acceptance and an FNV-1a 32-bit collision (3/3 V8 harness cases). Both are passing tests of deliberately reproduced current defects, not product acceptance.
- The source-grounded donor audit is committed at `docs/PML_EXISTING_SUBSYSTEM_DONOR_AUDIT_2026-12-11.md` (latest content commit `6c59d6f8f19d274266be06e684cc53ffa342b055`). It distinguishes the stronger partial-publication donor from the weaker full-publication coordinator and records exact reuse boundaries for feature, geometry, chunk, ownership, revision and hash modules.

### Verification boundary
The latest focused add-on suite is **11/11 PASS** on Node.js `v22.16.0`, using exact Git-blob-matched source and test files. It checks all incident 2/4/8 one-sided derivatives; kink, opposed and degenerate cases; positive field-scale invariance; magnitude-only derivative jumps; a spherical host field across 135 grid-edge and 2,864 grid-vertex samples at resolutions 40–80; domain/incomplete-neighbourhood distinction; immutability; and the CAVE World Query integration. At N=40, 3/135 edge and 217/2864 vertex enclosing caps exceed 2°; all sampled exceedances occur at the coarsest tested resolution. The API therefore reports the measured set and cap rather than turning 2° into a global pass/fail threshold. **Important limit:** the cap encloses only the normals of adjacent stored-trilinear polynomials, is a normalized-mean-axis cap (not minimal), and does not guarantee it contains the analytic/source surface normal. This is a geometric evidence API, not contact/support, locomotion or character-up policy. The focused run is not the full repository `npm test`, `npm run check` or `npm run build`; all full package gates remain open.

walkable-room-v1 remains an experimental Inspect candidate. It is not Play, collision authority, editable matter or Owner-accepted. Presence v0 remains a rough comparator, not a foundation. Do not inherit any historical PASS or browser observation into the current profile.

### MCC-001 exact reference and executable oracle — 2026-12-11

The reference design includes exact-rational source reconstruction and a second executable BigInt-rational implementation in `tests/mcc-001-reference-oracle.test.js`. The expected fixture values include extracted A/B masses `7.119470831811` and `10.878663867872`, total extracted mass `17.998134699683`, and extracted composition `41.7562%` silicate / `58.2438%` iron by mass. The whole-source composition is approximately `60.0576%` / `39.9424%`.

**Aggregate-ledger negative control:** assigning extracted mass the whole-source average composition conserves total mass but misattributes approximately `3.293910456976` mass units of silicate and the same amount of iron in the opposite direction. The two-case production-baseline test exercises the current `OwnershipLedger`, `UniformCartesianField` and `PlanetWorldQuery` sources. Its occupancy-backed query correction now reads stored cells after disabling the original sampler; the follow-up focused scratch reconstruction passed 2/2 on Node.js v22.16.0, but that run was not Git-blob-identity matched. This is not the full repository package gate.

The first-failed-halfspace remainder decomposition balances volume and first/second spatial moments per material. Artificial partitions at x=0, x=1/4, x=-1/2 and x=1 preserve those measures. The exact six-piece source remainder is connected through positive-area faces; the extracted A/B domains share a non-zero-area material interface under the fixture's perfect-bond assumption. A first adjacency attempt was rejected after detecting sign-insensitive plane normalization; orientation-preserving normalization leaves the exact mass and moment results unchanged.

The committed reference oracle currently has twelve cases covering exact source/extraction values, extracted-plus-remaining constituent conservation, aggregate-ledger composition error, exact spatial moment balance and partition invariance, fixture topology, cutter-frame orthonormality and exposed-face placement, rigid transform/mass properties, analytic unit-cube and standard-tetrahedron moments, an affine-sheared/translated tetrahedron checked against analytically transformed moments, a surface-flux versus tetrahedral-fan integration cross-check, and half-space edge cases. A separate two-case negative-control test captures the current binary field/query material-identity gap and the actual scalar-ledger composition error. Exact Fourier–Motzkin elimination now classifies feasibility before recession-cone boundedness and vertex enumeration. It distinguishes an infeasible empty system, a non-empty unbounded half-space with no vertices, an unbounded octant with a vertex, a bounded lower-dimensional zero-volume region, and a full-dimensional bounded region. It also checks the rotated cutter as a bounded feasible polyhedron. All six remainder material pieces must have positive volume. The exact committed file was re-fetched and executed in a V8 tool-isolate harness: **12/12 PASS**. A zero-normal pseudo-plane is rejected explicitly.

**Evidence boundary:** this is a V8 harness execution, not native `node --test`, `npm test`, `npm run check` or `npm run build`. No independent external design review has been performed. The oracle establishes fixture reference behavior only; it does not prove a candidate backend, durable persistence, browser convergence or Owner-observed product behavior. MCC-001A remains unaccepted.

### Immediate operation
1. Establish one exact native baseline on the live HEAD: `npm test`, `npm run check`, and `npm run build`, recording Node version, command output and commit identity.
2. Continue the MCC path with an independent adversarial review of the oracle and fixture. The review must be allowed to reject the geometry, material or bonding assumptions.
3. The first boundary-evidence capability now exists as an additive API. Use `sampleBoundaryNormalEvidence(point)` to inspect exact one-sided derivatives and normals from all incident cells, gradient-magnitude range and the stored-interpolant normal cap. Do not interpret `available` as smoothness, a selected physical normal, contact or support. The cap is not guaranteed to enclose analytic source geometry. Next adversarial work: CAVE rounded-box/union ties, passage capsule junctions, host/CAVE feature intersections, and whether a consumer can use the evidence without losing source-feature provenance. Keep gravity, contact, support and character-up separate. Then proceed to finite-body movement/sweep/braking; keep the local-field/exterior-authority question open and unknown interior regions unresolved.
4. Keep both evidence tracks separate until each has a bounded contract; then identify the smallest shared Play/Inspect world-state contract that lets them converge. Do not select a global representation yet.

The execution container still cannot clone GitHub directly. A focused local Node.js v22.16.0 scratch project has run 17 tests against Git-blob-matched current production/test files: 11 existing Presence tests, 3 gradient/up-policy controls, 1 sampled sphere route test, 1 sampled capsule/domain comparison and 1 actual CAVE floor-boundary test (27 boundary points). The default field's out-of-domain capsule samples all lie outside the planet in the tested matrix; an expanded grid candidate removes them. The World Query conservatively rejects even the tested smooth floor boundaries. This is not the full package gate or a continuous collision guarantee. Opera exposed the recovery and main PML conversations; the visible Claude analysis tab concerned Jaskinia/Cloudflare, while Claude Code and Muse reads timed out. No independent external MCC/PML review has been observed. Do not fabricate full-package or browser results.

### Agent continuity
At every substantial iteration: resolve HEAD; recover the Owner's destination and deliberate incubation intent; separate facts from hypotheses; preserve failed cases; bind evidence to exact source and environment; update the handoff and relevant evidence record; leave the repository more inspectable than before. Planetary presence and material continuity are parallel workstreams. Owner-observed product behavior outranks machine PASS. Never claim a browser, native run, independent review or Owner acceptance that did not occur.

---

## CURRENT OVERRIDE — 2026-12-08 · WALKABLE ROOM INSPECT CANDIDATE

**This block supersedes older next-step instructions where they conflict.**

### Current product direction
The radial CAVE-001 profile remains the default reference fixture. A separate, explicit `walkable-room-v1` profile has been added to the same Planet Viewer / CAVE Inspect pipeline:
- rounded interior room and a laterally bent two-segment entrance;
- actual bent shell-exit centre/direction used by the entrance and overview camera presets;
- the same stored Float64 sample grid and trilinear World Query path;
- the existing six-tetrahedron mesh remains a disposable projection, not matter authority;
- shareable route: `planet-viewer.html?world=CAVE-001&profile=walkable-room-v1&view=entrance&mode=mesh`;
- profile selection is explicit; switching back returns to the unchanged radial reference profile.

Current source correction checkpoint: **`50d3c05a08c01d7c1f0086fe359e43b643c15bb6`**. Current source/test checkpoint: **`5f461ec8e668aaaffa12570d7553d68e0726b439`** on `revival/boot-to-planet-v0`. The current profile build ID is `PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL`. Read [Walkable Room Inspect Candidate](docs/CAVE_WALKABLE_ROOM_CANDIDATE_2026-12-08.md).

### Owner native package attempts — 2026-12-08

Three distinct runs are preserved in `agent-capabilities.json`; do not collapse them into one result.

**Latest supplied excerpt — pre-self-check-refactor HEAD `b80b554fa138ec4ad2eee24d781a5ab36aa6ac21`, Node v24.16.0**
- `npm test`: the capability-map self-validation test is marked failed; the first reported assertion expected the prose phrase `custom camera restore`. The excerpt contains the full test output around that failure but omits the final aggregate summary.
- `npm run check`: **235 JavaScript modules**, PASS.
- `npm run build`: command was issued, but its result is not present in the supplied excerpt.
- `npm run serve`: not reported in this run.

**Previous attempt — pre-metadata-repair HEAD `b5faa6bdff5b9d14d2b081da426ec262c644e16d`, Node v24.16.0**
- `npm test`: **390/391 PASS; 1 FAIL**. The first failing assertion expected `385/385 passed` while the historical text said `passed 385/385`.
- `npm run check`: **235 JavaScript modules**, PASS.
- `npm run build`: PASS.
- `npm run serve`: started at `http://127.0.0.1:8123/`.

**Earlier regression attempt — HEAD `e2b257f9f9e2c4d9d3ea6b9f0270edea2929439e`, Node v24.16.0**
- `npm test`: **386/391 PASS; 5 FAIL**. These were the missing screenshot-evidence flag, two radial camera-orientation regressions, a brittle route-source assertion, and a radial adapter Float64 target mismatch.
- `npm run check`: **235 JavaScript modules**, PASS.
- `npm run build`: PASS.
- `npm run serve`: started at `http://127.0.0.1:8123/`.

### What changed after the latest supplied run

The capability self-check was hardened in source/test checkpoint **`5f461ec8e668aaaffa12570d7553d68e0726b439`**. It no longer asserts historical QA prose such as `custom camera restore`, `385/385 passed`, or exact descriptive sentences. It verifies structured evidence/status codes, typed Owner receipts, stable file paths, link contracts and HTTP response contracts instead.

The map and `pml-build.json` agree on:
- source checkpoint: `50d3c05a08c01d7c1f0086fe359e43b643c15bb6`;
- test checkpoint: `5f461ec8e668aaaffa12570d7553d68e0726b439`.

This refactor has **not yet been executed by the Owner** on an exact package. No 391/391 result is claimed. The latest supplied excerpt confirms the product regressions are gone from its visible test matrix, but the self-check itself still failed on historical prose before this refactor. The exact corrected package needs one fresh native run.

### Verification boundary
The recovered isolated workbench's local smoke battery passed **5/5** on Node v22.16.0: default-profile preservation, six-orientation analytic geometry, six-orientation entrance-camera targeting, stored-trilinear passage/floor samples, and one closed genus-zero mesh projection.

This is not a full repository `npm test`, `npm run check`, `npm run build`, product-browser or Owner gate. The existing **385/385** Owner receipt applies only to exact archive dd72 and the older radial profile. Do not copy that PASS to the new branch HEAD. The new profile must pass an exact-branch package gate and browser review before it is treated as an observed product result.

### Stop conditions
- Do not change the default radial profile to walkable-room-v1.
- Do not use the isolated adaptive PL/80-40 research query for this product path.
- Do not call the rounded-room signed implicit field an exact SDF.
- Do not promote the mesh to collision or matter authority.
- Do not claim a playable character, gravity, persistent edits, material ownership or save/load.
- Next work should evaluate the actual room/entrance presentation and then identify the smallest real player-presence capability that the world needs. Do not resume numerical optimization unless a visible product failure requires it.

---

## CURRENT OVERRIDE — 2026-12-07

**Read this block first.** Everything below the divider is historical context. Where it conflicts with this override or the linked current records, the current evidence here takes precedence.

### Authoritative current records
- [Current Recovery, Evidence and Branch Consolidation](docs/CURRENT_STATE_AND_BRANCH_CONSOLIDATION_2026-12-07.md)
- [CAVE-001 Inspect Visual QA](docs/CAVE_INSPECT_VISUAL_QA_2026-12-07.md)
- [Execution Campaigns and Roadmap](docs/EXECUTION_CAMPAIGNS_AND_ROADMAP_2026-12-07.md)
- [Agent Verification Environment Gaps](docs/AGENT_VERIFICATION_ENVIRONMENT_GAPS_2026-12-07.md)
- [Track C Donor Reconciliation](docs/TRACK_C_DONOR_RECONCILIATION_2026-12-07.md)
- [CAVE-001 walkable-room and adaptive band research — 2026-12-08](docs/LOCAL_BAND_REFINEMENT_SPIKE_2026-12-08.md)
- [Adaptive PL query and section-inspection evidence — 2026-12-08](docs/LOCAL_ADAPTIVE_PL_QUERY_AND_SECTION_2026-12-08.md)
- [CAVE walkable-room research recovery — 2026-12-08](docs/CAVE_WALKABLE_RESEARCH_RECOVERY_2026-12-08.md)

### Project direction and product boundary
PML is a research path toward one persistent, globally curved, genuinely volumetric planetary world. The lab, meshing, topology, query and rendering systems serve that destination. A passing fixture is not a finished world system; projections and prototypes remain replaceable.

CAVE-001 is one blind chamber connected to the outside by one small radial entrance. It is Inspect-only, not a Play scene or matter authority. Do not change analytic truth, passage radius, sample resolution or meshing to compensate for camera composition. Presence v0 remains a disposable comparison prototype, not a foundation to harden.

### Latest Owner native gate — exact archive dd72
The Owner ran exact archive `dd72e624c305bd091523bdd3a4ff9e7c0b6aa93e` in Windows PowerShell 5.1:
- `npm test`: **385/385 PASS**, zero failures;
- `npm run check`: **233 JavaScript modules**, PASS;
- `npm run build`: PASS;
- `npm run serve`: started at `http://127.0.0.1:8123/`.

This PASS applies to archive dd72 and the source/test checkpoints it contained:
- source: `de1626b6880064451cd46f6c1763708d74e0c5b3`;
- tests: `2c04c6c19225b8db0416f585605a9910e91f13e8`.

### Live Opera verification on exact dd72
The connected local Opera opened all six direct URLs: Exterior, Entrance and Chamber, each in Field and Mesh mode. Screenshots were captured and visually inspected; runtime identity matched `PML-CAVE-001-INSPECT-V0`, source `de1626b…`, tests `2c04c6c…`, and WebGL2 was READY on NVIDIA GeForce GTX 1080 through ANGLE/Direct3D11.

Observed states:
- Exterior + Field: whole planet visible; opening is small but discoverable.
- Exterior + Mesh: planet mesh visible; entrance remains a small faceted patch.
- Entrance + Field: radial mouth and passage interior visible; straight-on framing has limited shell context.
- Entrance + Mesh: mouth visible, but strong faceting and separated local patches reduce legibility.
- Chamber + Field: interior wall and dark passage opening render, but the cavity does not yet read clearly as a room.
- Chamber + Mesh: mesh around the opening renders; composition remains close and does not communicate chamber volume.

The Chamber + Mesh `renderDebug=1` readout recorded 74,168 triangles, 222,504 vertices, 5,340,096 buffer bytes, matching CPU/shader matrix, framebuffer centre `[85,63,40,255]`, and no GL errors. This confirms the GPU packing correction's browser effect. Owner product acceptance remains **not assessed**.

### New camera work after the dd72 gate — pending verification
A direct custom-camera experiment showed that an oblique Entrance approach gives the opening more surrounding shell context than the straight-on preset. The corresponding source change is committed as `bb94f9a4fe49cdc9e49b7347abf65c720d93e6c7`; it offsets the camera 1.25 wu along the stable tangent frame while keeping the view ray through the small aperture. Test commit `d07b6790980835707cf7441f5e80741f2c5627f5` adds six-orientation coverage for the shell crossing and aperture clearance.

This camera patch is **not included** in the dd72 archive and has not yet passed a native package gate or browser review. The previous eight camera tests were in the 385/385 run; the new ninth camera test is pending. The current branch tip must be resolved immediately before packaging.

A separate custom Chamber camera experiment did not improve room legibility; it was not promoted. Do not make a Chamber camera change by intuition alone. The chamber needs a better spatial presentation strategy, not an unverified preset adjustment.

### 2026-12-08 walkable-room and adaptive-band research — isolated only

A separate, replaceable `walkable-room-v1` geometry candidate and 80/40 local-band refinement experiment have been recovered and documented in [CAVE-001 walkable-room and adaptive band research](docs/LOCAL_BAND_REFINEMENT_SPIKE_2026-12-08.md).

Key result: the 15 saved 80/40 scenarios re-aggregate with one closed genus-zero surface, exact four exits, no duplicate triangles, exact fine/coarse sample agreement, and 49.51–51.67% fewer stored samples than full 80-cell sampling. Mesh-buffer savings are 39.95–42.28%; maximum measured exit-normal mismatch is 2.651°. One forward/reverse determinism pair covers only the baseline orientation/phase.

The isolated test suite was de-duplicated and rerun at 37/37 PASS. A corrected 80-cell finite-body battery uses 31 centre positions per passage segment and 143,964 samples per tested body radius, with an extended sample domain to avoid misclassifying outside-domain points as collisions. Its results are discrete static clearance evidence only.

**This work is not integrated.** The default radial CAVE profile, product renderer, production query, build and branch source/test checkpoints remain unchanged. Current HEAD `39db093` still has no Owner native receipt; dd72 remains the last Owner-passed archive. No new Owner package is required for the next research task.

Next: implement a read-only adaptive PL scalar query over the same fine/coarse/transition partition, prove value continuity at all four exits, and make gradient uncertainty explicit. Keep this separate from the current stored-trilinear query until the semantic comparison is complete.

### Adaptive PL query and section evidence — 2026-12-08

The isolated research workspace now has a read-only adaptive piecewise-linear query over the 80/40 fine/coarse/22-tetrahedron transition partition. It preserves stored Float64 sample provenance, reports unresolved gradients rather than inventing a transition normal, and reproduces the saved 94,900-triangle adaptive mesh exactly for the baseline case. All four scalar exits were checked in 15 radial/phase cases; maximum side-to-side value delta was 5.33e-15.

A mesh-plane section extractor was validated across 15 radial-placement / phase combinations and four cuts per case: room, both bent-passage segments and entrance. **60/60 generic sections** contain two closed contours, no open ends or branches, and no duplicate/coplanar/tangent segments; maximum section-midpoint PL residual was 5.1564e-7. The exact Y-axis/zero-phase plane coincidence remains a separate explicit regression: it still yields two closed loops after deduplication but reports 360 coincident duplicate segments and 720 tangent triangle hits.

The isolated test set is **49/49 PASS** across four test files. The 12 adaptive query tests ran in filtered, separate Node processes; the complete heavy adaptive test-file run timed out when matrix and extraction workloads shared one process. Do not call this a repository-wide npm test or product package gate. A four-panel section preview demonstrates the room, both bent-passage cuts and entrance.

The adaptive PL zero-set is not identical to the stored-trilinear zero-set: a sampled ±0.01 wu near-surface comparison had 12/2,980 sign disagreements, while ±0.025 and ±0.05 had none in that finite sample. **Do not replace production trilinear semantics.** The current adaptive query, alternate geometry and section tool remain isolated research only; no production renderer, default CAVE profile, build or source/test checkpoint changed. Full evidence and limits are in [Adaptive PL query and section-inspection evidence](docs/LOCAL_ADAPTIVE_PL_QUERY_AND_SECTION_2026-12-08.md).

Next: build a research-only inspect preview that displays section choices, 2:1 boundaries and unresolved-gradient zones. Keep it outside the product path until visual readability and query semantics are understood.

### Latest continuation checkpoint — finite-body gradient ambiguity (2026-12-08)

After the 60/60 section matrix and the 49/49 isolated test set, the next investigation examined gradients at finite-body surface samples that lie exactly on grid-cell boundaries. A targeted probe reported 49 such points, all classified as air. Eight had neighboring one-sided gradient directions available on both sides; the median angular spread was 1.61°, with several points near the outer bend and entrance reaching 106°.

This is a **normal/gradient ambiguity**, not evidence that those points are solid or that the passage is closed. It may still be a serious obstacle to contact response: a body can be in classified air while the local contact normal is unstable. The aggregate is not yet a durable numerical artifact: the raw coordinates, eight gradient vectors per point, per-point distribution and exact probe source had not yet been committed. Reproduce and save them before treating the finding as fully established.

Do not mask this with camera changes, arbitrary normal averaging/snapping, or changes to analytic truth, passage radius or sampling resolution. Separate ordinary tetrahedron-face jumps from 2:1 interface effects and exact coordinate-tie behavior. Compare PL and stored-trilinear queries at identical points without conflating their semantics.

**Next action:** reconstruct the 49-point probe, commit its source + raw observations + reproducible command, then expand around the outer bend and entrance to determine whether the 106° spread is a measure-zero boundary tie or persists over a finite spatial neighborhood. No product integration and no Owner package until this is understood.

Full detail is appended to [Adaptive PL query and section-inspection evidence](docs/LOCAL_ADAPTIVE_PL_QUERY_AND_SECTION_2026-12-08.md).

### Recovery boundary — 2026-12-08

The original isolated `walkable-room-v1` / adaptive 80/40 research workspace has been recovered locally as a 535,172-byte ZIP with 83 regular files (source, tests, scripts, raw scenario JSON, logs and preview data). SHA-256: `c6b4bdc9299d4a5ff19785923d4c08915daf199709336cb61b049226a7f03438`. Recovery details and the exact boundary are in [CAVE walkable-room research recovery](docs/CAVE_WALKABLE_RESEARCH_RECOVERY_2026-12-08.md).

**Do not overstate recovery:** the archive predates the later 49-point one-sided-gradient investigation. Its exact coordinates, one-sided vectors and sweep script are not present in the recovered ZIP. The saved trilinear query and geometry are present, so the investigation can be reconstructed, but regenerated points must be labeled as reconstructed until count and angular spread are independently matched. The ZIP is currently recovered in the working environment, not yet committed as a binary archive/source tree in this repository. Product code and default CAVE remain unchanged.

### Latest continuation checkpoint — full 15-scenario resolution matrix (2026-12-08)

**Validation:** the isolated walkable-room suite passed **50/50** on Node v22.16.0 (12 adaptive PL query, 8 camera, 9 analytic truth, 21 sampled integration). All **32** JavaScript/ESM source, test and script files pass `node --check`. The test suite was run in documented separate Node processes; this is not the product npm test/check/build gate or Owner/browser acceptance.

**Historical boundary:** the original 49-point one-sided-gradient dataset remains unrecovered. All later probe sets are controlled reconstructions, not that historical point set.

### Mechanism-separated gradient evidence

- Fine-grid coordinate-cell faces: 129,008 exact-plane finite-body points across 15 radial/phase scenarios, radii 0.32 and 0.475 wu. Of 8,488 near-surface air samples, one-sided angle median 7.03°, p95 42.91°, maximum 110.32°. 62/129,003 PL/trilinear classifications disagreed, each PL-solid / trilinear-air at radius 0.475 wu.
- Internal six-tetrahedron faces: 7,085 near-surface samples had median jump 6.77°, p95 33.63°, maximum 109.08°. Exact finite-body / PL-zero / internal-face solver found **1,083 roots** across twelve radial/phase configurations, all at radius 0.475 wu in the tested matrix; none for the 0.32-wu negative control. Exact-contact jump median 4.64°, p95 13.73°, maximum 95.49°. All roots have positive analytic-truth values (+0.02500 to +0.03973).
- 2:1 region exits: 77,760 matched scalar pairs across 60 exits; maximum value delta 5.33e-15. In 1,000 near-surface pairs, maximum one-sided gradient angle was 2.60° near the exit and 3.77° at 0.055 wu.

### Research-only gradient reference correction

The alternate `CaveWalkablePlanetTruth.sampleDetailed()` mixed a rounded-box gradient in cave-local coordinates with capsule gradients already in world coordinates. The rounded-box gradient is now transformed before smooth-union blending. The scalar formula and values are unchanged. A six-orientation finite-difference regression test was added. Across the 1,083 exact contacts, corrected analytic-gradient direction agrees with central finite differences within 1.71e-6° maximum; finite-difference directions at steps 5e-4 and 1e-4 wu agree within 7.78e-6°.

### Full resolution / phase / orientation screen

The screen covers all **15** combinations of five radial placements and three sample-grid phases, using the outer passage segment, 31 centre positions, 256 deterministic Fibonacci-sphere directions and body radii 0.32/0.472/0.475/0.478 wu.

| Fine resolution | Scenarios screened | Paired samples | PL-solid / analytic-air |
|---:|---:|---:|---:|
| 80 | 15 | 476,101 | **1,667** |
| 120 | all 12 affected at 80 | 412,672 | 0 |
| 160 | all 12 affected at 80 | 412,672 | 0 |

At 80, 59 additional points lay outside the adaptive query domain and were excluded; no fine-trilinear samples were outside the domain. All 1,667 false-solid samples were also PL/trilinear sign disagreements; there were zero trilinear-solid / analytic-air samples. Radius breakdown at 80: 0.32 wu = 0; 0.472 wu = 254; 0.475 wu = 515; 0.478 wu = 898. False-solid samples occurred in **12/15** radial/phase combinations: all three phases for vertical entrance [0,1,0], oblique bend [-2,4,1], equatorial [1,0,0] and south pole [0,0,-1]. None occurred in the three phases of base radial [3,2,6]. Counts rose with radius in every affected scenario.

All twelve affected combinations were screened again at 120 and 160. Each higher-resolution matrix covers 52 cases / 412,672 paired samples when combined with the original four-scenario matrix; both have zero PL-solid / analytic-air, zero PL/trilinear disagreement and zero trilinear-solid / analytic-air samples. The three unaffected base-radial phases were not all redundantly rerun at higher resolution.

The trilinear evaluator was independently parity-checked against the existing `createTrilinearWorldQuery` at 7,936 points across the original four scenarios: maximum absolute delta 2.22e-16 and zero mismatches above 1e-13. The later eleven scenarios use the same local stored-sample evaluator but do not have a separate wrapper-parity run.

**Interpretation:** this is a repeatable, radial-placement / phase-sensitive false-solid pattern in the 80-cell six-tetrahedron PL interpolant near the body-clearance limit. The stored trilinear interpolant over the same samples did not produce such classifications in the tested points. The sampled false-solid set is absent in all twelve affected cases at 120/160. This is not a continuous clearance guarantee, general convergence theorem, or production-resolution recommendation. The finite sweep still covers one passage segment only.

**Next task:** increase centre-path and sphere-direction density for the 80-cell affected cases, repeat a smaller matched 120/160 control, and extract exact PL-zero contacts at radii 0.472 and 0.478 in the worst affected orientations. Preserve analytic truth, PL, trilinear and finite samples as separate evidence lanes. Do not select 120 as a product default, smooth/snap normals, or change default CAVE, product query, renderer or Presence.

**Artifact:** the extended local archive `PML-CAVE-ADAPTIVE-RESEARCH-2026-12-08-EXTENDED.zip` has SHA-256 `41b8057bcdb23822178c7b5c68966c94fe1e879b2ad0f0cc87fb5ce7c7b8ccee`. It includes recovered source, tests, scripts, raw JSON reports, logs and reproduction documentation. It is not committed as a GitHub binary archive. Product code and default CAVE remain unchanged.

### Immediate sequence and stop conditions
1. Resolve the exact current branch HEAD and package that commit. Do not use dd72 as the archive for the newer camera patch.
2. Run `npm test`, `npm run check`, and `npm run build` on that exact package.
3. Keep the currently running dd72 server until all three commands pass. Only then stop it with `Ctrl+C` and start the new package with `npm run serve`.
4. Reopen Entrance + Field and Entrance + Mesh through direct URLs. Confirm the oblique preset, source/test provenance, WebGL output and visible shell context. Recheck all six named states after the focused Entrance review.
5. Keep Chamber spatial legibility as a separate investigation. Do not alter CAVE truth, sampling, mesh extraction, material semantics or Presence to improve a screenshot.
6. Only after Inspect is understood should we qualify finite-body contact, gravity policy, Presence v1 and later persistent excavation.

### Link-driven agent verification — a core capability
The connected Opera surface does not provide arbitrary JavaScript evaluation or general click automation in this session. We have nevertheless demonstrated a useful closed loop:
- encode meaningful application states in validated URLs;
- navigate directly to exact states;
- read runtime identity and machine-readable diagnostics from the accessibility tree;
- capture screenshots of actual output;
- compare the observed runtime with source/test provenance and native test receipts.

This removes Owner-operated clicking and screenshot uploads from many repeatable checks. It is not unrestricted browser control, and it does not replace interaction tests that require arbitrary input, console or network inspection. Treat direct-link state design and readable diagnostic surfaces as first-class infrastructure for PML and the wider Jaskinia/Medium environment.

### Repository safety
- `revival/boot-to-planet-v0` is the only writable campaign line.
- Keep `main` read-only and preserve `research/track-c-c0` as a read-only donor until its unique evidence is reconciled.
- Do not merge, force-push, delete refs or dispatch manual Actions without explicit Owner approval.
- Keep source checkpoint, test checkpoint, native execution, browser observation, hypotheses and Owner acceptance as separate evidence fields.
- Write every material finding into durable handoff/QA records before proceeding.

---

# Owner and AI Handoff — Planet Matter Lab

**Last updated:** 2026-12-06, Europe/Warsaw  
**Working branch:** `revival/boot-to-planet-v0`  
**Source baseline for the Owner Presence run:** the delivered revival branch snapshot ending in `9cae85b7c64186eb93c243c966eef58d678d9099`; the Owner's local output did not include a machine-attested package SHA.  
**Read-only reference:** `main` remains `351f7005555b65e63d1f1fee501c6246c7ef9531`; do not write or merge into it.

 
## Current authoritative state — 2026-12-06 evening

This section supersedes earlier session snapshots below whenever they conflict. The branch is a world-building project, not an endless research campaign. The long-term destination remains the full [Vision Contract](docs/01_VISION_CONTRACT.md) and [Matter Ontology](docs/02_TERMS_AND_ONTOLOGY.md).

**Owner observation:** Planetary Presence v0 responds and is a first minimal step. The Owner explicitly reports that its movement, gravity and physics are rough and faulty. It is not accepted as playable mechanics and must not be hardened into the future architecture.

**Owner-provided local checks on the delivered Presence source snapshot:** 352 tests, 349 pass and 3 fail; `npm run check` passed 218 JavaScript modules; `npm run build` succeeded. The three failure causes are recorded in the Owner review. The evidence-repair commit `e68c08b1a7c97ad5c04c1fd690bf43573047a971` updates both stale build-ID contracts and corrects the genuinely versionless Workbench negative fixture; it also adds a positive assertion for the valid versioned URL. The current native result still requires a fresh run on the repaired commit.

**Latest local browser inspection:** Chrome shows build `PML-PLANET-001-PRESENCE-V0` and `WEBGL2 READY`; Opera's current accessibility tree exposes the same build and Presence controls. The browser connector did not execute the Presence input matrix. Do not claim browser interaction QA beyond what was observed. The Owner's own report establishes that the mode responds.

**Do not polish v0 into the final controller.** Retain it and its known defects as a disposable comparison prototype. The new sequence is:
1. Gate 0 — align test and capability evidence, then rerun native suite/check/build.
2. Planet World Query — a representation-neutral query boundary that names field semantics, validity, material/feature data, revisions and uncertainty; gravity remains an independent query.
3. Presence v1 — stronger shape-based character movement with separate gravity-up and contact support, deterministic replay, explicit unresolved results and meaningful collision evidence.
4. One persistent excavation transaction tied to region revisions, material ownership/provenance, journal recovery and save/load.
5. Only then promote chunk/refinement/LOD and dynamic matter into the live world path as demanded by the vertical slice.

**Long-horizon requirements are not deferred or weakened:** true global 3D curvature; volumetric matter; no semantic seams; smooth and exact sharp/thin forms; independent exact structures; sparse planetary-scale storage; persistent edits; quantity/composition/ownership/provenance; topology and feature survival across LOD and representation changes; and future transitions among dormant, resolved, stressed, fragment, granular, fluid, settled and engineered matter. The current Vision Contract, Ontology and Geometry Model remain authoritative; current prototypes may be replaced.

Detailed source review: [Owner review and World Kernel direction](docs/OWNER_REVIEW_AND_WORLD_KERNEL_DIRECTION_2026-12-06.md). Representation-neutral requirements and query boundaries: [World Kernel requirements and query contracts v0](docs/WORLD_KERNEL_REQUIREMENTS_AND_QUERY_CONTRACTS_V0.md). Active sequencing: [Active Direction](docs/ACTIVE_DIRECTION_AND_CONTINUATION_PROTOCOL_2026-12-06.md).


## Current mission

Build toward the first coherent world vertical slice: a globally curved, genuinely volumetric planet that can be explored, edited persistently and later host multiple physical matter regimes. Research, topology, meshing, chunks, rendering and physics are supporting work and must unlock concrete world capabilities. Keep experiments replaceable, while preserving their evidence and the non-negotiable long-term requirements. Do not turn the current Presence v0 or any early field/storage candidate into permanent architecture.

## Historical live verification — LINK-CONTROL-V1 on Owner-local server (earlier 2026-12-06)

The local server at `http://127.0.0.1:8123/` served the new build and capability map on 2026-12-06.

**PLANET-001 `pml=1`: browser execution and effect observed in Opera.**
- Build ID: `PML-PLANET-001-LINK-CONTROL-V1`.
- Restored mesh representation, tunnel camera preset, clipping, positive half-space, 0.1-cell wall, sample overlay and read-only probe.
- The UI displayed `RESTORED FROM LINK`; WebGL2 was ready.
- Probe returned stored trilinear F64 `0.08196758`, analytic truth `0.01448950`, difference `0.06747808` at world point approximately `(9.9015, 1.5, 0)`.
- This is a read-only specimen, not authoritative matter and not an edit operation.

**Workbench `pmlw=1`: browser execution and effect observed in Opera.**
- Opened `TOP-004@2` with radius 11 (registered default 10), selected layers `meshWireframe`, `sectionCandidate`, `sectionPartitions`, section X=1.5 and camera tuple `2.4,-0.65,1.25`.
- UI showed a validated direct link, report `top-004-3d435d19`, `RUN INTEGRITY: Pass`, `CANDIDATE SIGNAL: Pass`.
- A deliberately malformed manifest was rejected atomically; the registered default manifest and view state remained in use, with an explicit schema warning.
- Scope boundary: TOP-004 compares whole/aligned/shifted extraction on one shared scalar grid. It does not prove independent chunk ownership or multi-owner synchronization.

**Second connected browser context:** it loaded the same Planet build ID but reported `WebGL2 is unavailable`. Treat this as a blocked second-context renderer check, not as evidence of a universal product defect and not as a cross-browser pass. Opera is the only browser in this turn with an observed WebGL2 render and successful execution of both new link contracts.

**Capability map:** `/agent-capabilities.json` is served as valid JSON from the running local server. It remains a committed snapshot, not a live health probe. Its status ladder separates documentation, exposure, permission, complete path, execution, observed effect and Owner acceptance.

## Historical verification snapshot — before Presence v0 (superseded)

- Full native `npm test`, `npm run check`, and `npm run build` on the exact checkout.
- EVD source audit: run records retain experiment/candidate/config/metrics but not commit/build/runtime/truth/information/measurement identity. `manifestHash` is FNV-1a 32-bit, not a cryptographic digest; the build/serve path emits no source/build manifest. See `docs/sessions/2026-12-06-evd-run-identity-audit.md`. This is source-inspected, not a test result.
- Native execution of `tests/workbench-link-state.test.js`, `tests/workbench-link-wiring.test.js`, `tests/agent-capabilities.test.js`, and the Planet build-contract test.
- Cross-browser render verification: the second connected browser context reports WebGL2 unavailable.
- Owner product acceptance is not inferred from browser execution; only the Owner can assign it.
- Workbench `pmlw=1` still does not bind source/build SHA or measurement-code version. Do not claim cross-commit scientific reproducibility from the URL alone.
- No GitHub Actions workflow was triggered. CI is manual-only; do not dispatch it without explicit Owner approval.
- The sandbox's earlier Git clone attempt failed because it could not resolve `github.com`; do not claim native checks were run here.

## Historical P1 result — native Owner execution recorded 2026-12-06

The Owner ran the committed regression from the Windows project checkout using Windows PowerShell 5.1:

```text
node --test tests/curved-feature-patch-allocation.test.js
tests 2
pass 2
fail 0
duration_ms 3322.878
```

**Focused P1 native Node gate: PASS, based on the Owner-provided execution output.** The transcript does not include `node --version`; PowerShell 5.1 is the shell version, not the Node version, so the project's Node >=22.12 runtime requirement is not independently confirmed by this receipt.

The regression measures actual Float32 patch geometry and section intersections, not the independent Python reproduction. It covers:
- one-sided allocations `[N,16,16,16]`, every integer N=16..49, three physical wall thicknesses and both signed exits;
- invariance of the positive exit when only the negative-side patch is refined;
- the mandatory N=24 one-third-wu negative-exit regression (0.0065899667 wu versus 0.0059606914 wu baseline, about +10.56%);
- symmetric `[N,16,16,N]`, N=16/18/24/32, on X, Y, [2,3,4] and [-3,5,-2] axes, retaining topology, bidirectional error, perimeter error and face counts.

Across 300 measured sections, the two test cases preserve the expected two closed loops with no open components or branch points. The one-sided positive exit is unchanged within the test tolerance. The result is bounded to this analytic sphere/centred-cylinder specimen; it does not establish a universal allocation heuristic, field-derived edits, runtime cache reuse, matter ownership, publication or adaptive LOD.

**P1's focused geometry gate is closed.** This does not close Campaign 0. Still open:
- native full `npm test`, `npm run check` and `npm run build` on one exact complete checkout;
- focused native P0, Workbench link-state/wiring, capability-map and Planet build-contract tests;
- explicit Node runtime version and exact package-to-commit/source attestation;
- second-browser WebGL2 rendering;
- Owner product acceptance of the overall lab (never inferred from test PASS).

Do not dispatch manual-only GitHub Actions without explicit Owner approval. Keep the N=24 regression permanently visible.

## Historical next scientific gate — C0-S0b candidate selection (superseded by current authoritative state)

The candidate audit is now underway and the first four isolated research layers exist: (1) scale-aware bilinear face topology, (2) a six-face cell-boundary graph, (3) trilinear zero-surface graph-projection critical-point diagnostics for X/Y/Z, and (4) an independent X/Y/Z cross-sectional event sweep. None is a whole-cell topology resolver. Do not start a whole-cell triangulator.

Read `docs/sessions/2026-12-06-c0-s0b-topology-candidate-review.md` before implementation. It records the Track C and MCPro audits, the scale-invariance and geometry-clamp falsifiers in MCPro, the six-face boundary battery, projection-critical-point results across R1/R2 and the current evidence limits.

**Next exact gate — C0-S0b.4:** do not build the event/Reeb graph yet. First complete the adversarial fixture contract and add an independent analytic whole-cell comparison using the opposite-face hyperbola/quadratic construction in Grosso (2016). For each of the three opposite-face pairs, derive the quadratic intersection equation in PML's canonical corner order; classify real roots, roots in the unit square and their side-of-asymptote relation. The paper's Proposition 1 gives a concrete tunnel/cylinder pressure test, while its generic proposition does not replace PML's singular/non-manifold contract. Re-derive it and keep denominator, asymptote, repeated-root and boundary cases explicitly unresolved until proved. See the continuation readiness plan.

In parallel, classify each q(w)=0 candidate exactly: eta/mixed coefficient, saddle coordinates inside/outside/on the slice boundary, repeated roots, and coincidences with sweep-edge events. Only after the analytic reference, exact event strata and MCPro/C-MC33 fixture battery agree should we define transition templates and a slice-event/Reeb graph attached to the six-face boundary graph. The three sweep axes are coordinate charts of one field, not independent truth oracles. Keep triangulation, rendering and adaptive publication downstream.

Candidate A is the MCPro-style anchor-line / inner-hexagon skeleton. It is an important procedural topology donor, not a production dependency and not accepted as correct. Candidate B is the read-only Track C R1/R2/MC33 comparison set; it is evidence, not a completed extractor. Candidate C is the independent trilinear refinement/analytic pressure reference.

The first deliverable is a value-only, topology-only cell descriptor for the continuous cube-trilinear interpolant. It must be scale invariant, handle all 48 cube symmetries and sign complements, preserve shared-face agreement, retain all R1 fixtures and eight R2 Lewiner kill cases, and explicitly classify coincident/singular/non-manifold strata instead of forcing a manifold mesh. Use the MCPro MC13/tunnel and exact-isovalue cases as additional fixtures. Triangulation and geometric residual are separate downstream gates.

The face-local primitive now feeds an isolated six-face boundary-graph assembler:
- `src/core/surface/bilinearFaceTopology.js` (current blob `ec0657c32f6d7810c71918a3124a7f58d1c16053`) uses scale normalization and an exact BigInt sign predicate. The asymptotic connectivity uses sign(q=a*c-b*d) only; eta locates the saddle and must not enter the connectivity predicate. Exact saddles are represented as crosses; ill-conditioned nonzero cases are unresolved.
- `src/core/surface/trilinearCellBoundary.js` (blob `7e757ee7d5b8bd837be67eb7327e4300b0f92de1`) assembles all six face contours into boundary components/cycles and explicit singular branches. It labels interior grouping `not-classified`.
- Focused tests: 18/18 pass locally on Node v22.16.0 in an isolated project-layout scratch directory. Coverage includes R1/R2 fixtures, 672 transformed R1/R2 cells across all 48 cube symmetries, scale/sign invariance, exact-zero strata, one exact singular shared face on each axis (X/Y/Z) and 6,000 adjacent-cell shared-face comparisons (2,000 per axis).

This is a six-face boundary PASS only. It does not solve trilinear cell-interior grouping, exact-zero edge/corner strata, triangulation, mesh geometry, renderer integration or whole-grid extraction. The expanded fixtures found and corrected the earlier q/eta pairing error; the initial face-only 10-test result must not be used as current evidence. Read the dated C0-S0b review for full scope. The existing `trilinearPlaneSection.js` parity tie remains a separate diagnostic path and is not the authoritative singular-face resolver.

A third isolated layer now exists:
- `src/core/surface/trilinearSurfaceCriticalPoints.js` (blob `610fe71c0d4ceffd82aee2318b4bba1eb4d91d76`);
- `tests/trilinear-surface-critical-points.test.js` (blob `4c45ddf8faaa8ad376a2e5304d10884a782d1d21`).

It solves the graph-projection stationarity equations for X/Y/Z, reports up to six critical-point candidates, and marks near-zero numerator/denominator pairs as possible anchor lines requiring exact/interval confirmation. These are stationary points of the zero-surface graph charts, not scalar critical points `grad(F)=0`; they do not prove component connectivity. Local isolated overlay receipt: 26/26 tests on Node v22.16.0 (10 face + 8 boundary + 8 projection diagnostic), 0 failed. The ZIP is not a byte-for-byte source attestation. The R2 diagnostic found six in-cell projection points in kill-001/002/003/005/006, none in kill-004/007, and six outside-cell candidates in kill-008. This is candidate evidence only. Read section 9 of the dated C0-S0b review.

A fourth independent layer now exists:
- `src/core/surface/trilinearSliceSweep.js` (current blob `294138e0d1462875d3f34975492189bfedc5e8de`);
- `tests/trilinear-slice-sweep.test.js` (current blob `e9c9b4ec3189ce1d25c5278d28f671ad2a42b186`).

For each X/Y/Z sweep it constructs the exact dyadic quadratic event polynomial of the bilinear slice determinant `q(w)`, adds sweep-parallel edge crossings, distinguishes noncritical determinant roots and degenerate zero-slice strata, and classifies saddle coordinates with propagated root error. It reproduces the previous R2 projection candidates and passes 10/10 tests in an isolated V8 harness using the actual GitHub source/test blobs with a compatibility adapter. This is not a native Node test-runner or full-repository PASS. The interval field is `sampledTopologyConsistent` at three probes, explicitly not a formal interval-topology proof. Read section 10 of the dated C0-S0b review.

**Follow-up source audit and correction (2026-12-06):** the exact current sweep blobs were replayed in an isolated V8 harness. The original 10 tests passed, then a new exact repeated-root witness exposed a domain bug: a coincident zero-slice at sweep coordinate w=2 (and its X-reflected counterpart at w=-1) was added to eventLevels, creating invalid intervals [0,2] and [-1,1]. The sweep now keeps these roots as explicit outOfCellDegenerateSlices diagnostics but excludes them from the in-cell event partition and from the in-cell stratified result kind. The expanded source-blob V8 suite passes **11/11**; the new outside-domain regression exercises all **48 cube symmetries**. This is an isolated compatibility-harness result, not native Node or full-repository verification.

**C0-S0b.2 exact event-order diagnostic (2026-12-06):** added the independent value-only primitive src/core/surface/trilinearSweepEventOrder.js (current source blob 62d46e8fc7887a1dd5063276caa5725c6dbd4a35), tests/trilinear-sweep-event-order.test.js (current test blob cf8d1b08affc4580e3b0e4d85d5a662f422d2f42), and tests/trilinear-sweep-slab-signatures.test.js (current test blob 3f7bb07d1dbf1e8b4749358c803ff8eaa7a14e3c). It derives a primitive BigInt q(w) polynomial from exact binary64 dyadics, isolates rational and irrational quadratic roots, creates exact rational sweep-edge events and orders/merges identities without coordinate epsilon. Public determinantRoots and orderedEvents now serialize the same refined isolating bounds after comparison against all rational edge events. The diagnostic Float64 fraction conversion is stable across the full finite input exponent range; exact fractions remain authoritative. The focused suite passes 12/12 in an isolated V8 harness. Coverage includes 48 symmetries, scale/sign invariance, repeated/endpoint/outside roots, exact q/edge coincidence, sub-ulp distinct events, original q-sign preservation, extreme rational presentation and root-isolator consistency. Current source stress: 1,800 cell-axis cases, 8,894 ordered events, 3,623 edge events, all 3,623 display approximations finite, no isolator overlap or execution failure.

The module also exports analyzeTrilinearSweepSlabSignatures: it builds exact rational witnesses between adjacent algebraic events and evaluates the four affine corner signs plus the original-orientation q sign using BigInt arithmetic. Rational/irrational neighbours use adaptive dyadic candidates compared against the internal exact root object; no fixed 8,192 midpoint loop remains. A conservative 65,536-bit ceiling returns unresolved if ever exceeded. Persistent zero sweep edges and identically-zero q remain unresolved. The current slab suite passes 11/11 in an isolated V8 harness. It includes a test for exact witness placement between algebraic events, R2 X/Y/Z classifier comparison, all 48 symmetries, power-of-two scaling/sign complement, endpoint/persistent strata, the sub-ulp slab, and all 12 R1/R2 fixtures × 3 source axes × 48 cube symmetries (1,728 descriptor comparisons, zero mismatches). The independent 500-cell classifier cross-check covers 5,694 slabs (4,860 regular, 834 empty), zero mismatches. Current stress: 360/360 moderate-scale cell-axis cases and 72/72 full-Float64-exponent cases certified. These are isolated V8/source-blob checks, not native Node or full-repository verification.

The exact event-order and slab-signature modules remain separate diagnostics: neither is yet wired into `trilinearSliceSweep.js`. The legacy `EVENT_MERGE_TOLERANCE` and three-probe field remain until a broader adversarial and degeneracy battery passes. A sign-orientation bug in the first slab prototype was caught by the independent Y-axis face comparison and fixed by retaining the original q sign multiplier; the added regression now covers that case.

**C0-S0b.3 open-slab signature prototype (2026-12-06):** the separate analyzer certifies bilinear slice signatures throughout regular open slabs using exact rational witnesses and exact signs of the four affine corner functions and q(w). Persistent zero sweep edges and identically-zero q remain unresolved. Its focused source-blob V8 suite passes 11/11. Coverage includes exact witness placement between algebraic events, the full R1/R2 × three source axes × 48 symmetries battery (1,728 comparisons, zero mismatches), 5,694 random slabs cross-checked against the independent face classifier (4,860 regular, 834 empty, zero pairing/component-count mismatches), 360/360 moderate-scale cell-axis stress cases and 72/72 full-Float64-exponent cell-axis stress cases. The original q-sign orientation and root-isolator consistency fixes are included. This remains a slice-arrangement prototype, not a 3D component proof and not native Node/full-repo verification.

**Next exact subgate — C0-S0b.4 adversarial certification and production integration:** expand the slab battery to all R1/R2 and 48 transforms, MCPro MC13/tunnel and exact-isovalue cases, near-singular scaling, coincident strata and shared-cell boundary cases. Verify unresolved outcomes are conservative. Then integrate the exact event order and slab signatures into the legacy sweep, remove epsilon event merging only after parity tests pass, and preserve the legacy diagnostics until the new path is independently compared. Only then construct event transitions/adjacency and attach them to the six-face boundary graph.

The sweep still does not construct an event/Reeb adjacency graph, connect interval contours to the six cell boundary faces, or classify surface-component connectivity.

Do not port MCPro source unchanged: its current `1e-6` absolute face threshold fails positive scalar-rescaling invariance; exact zero tests, iso-face/edge handling, denominator cases and inner-point clamping require independent treatment. Preserve the MIT notice if any code is reused, and do not copy paper figures/text.

The read-only Track C donor remains read-only. Campaign 0's full native baseline and the EVD provenance envelope continue alongside this work. Do not start adaptive LOD or field-derived feature publication ahead of the uniform scalar reference.

## Agent-operable laboratory

Two direct-link contracts are present and have live Opera evidence:
- **PLANET-001 `pml=1`** restores representation, outside/tunnel/custom camera, camera pose, section coordinate/wall preset, clipping visibility/side, sample overlay and a read-only probe.
- **Workbench `pmlw=1`** restores a registered experiment's validated full manifest, evidence-layer selection, section coordinate and EvidenceViewport yaw/pitch/zoom. Manual valid-draft/layer/section/camera changes update a shareable URL. Registered experiment/candidate identity cannot be overridden. Invalid manifests are rejected atomically.

The machine-readable [agent capability map](agent-capabilities.json) lists instruments, runtime/server contract, schemas, evidence levels and gaps. Five primary HTML instruments advertise it with a JSON alternate link; `npm run serve` prints its local address. The map is a committed snapshot, not an always-live monitoring probe. Its `127.0.0.1` address is local to the machine hosting the server; a remote/cloud agent needs an explicitly shared browser session or another authorized endpoint.

The contracts are read-only with respect to world matter. They do not execute arbitrary code, edit material, transfer ownership, export reports or commit a world mutation. The Workbench link still lacks an exact source/build SHA and measurement-code version; this is a known provenance gap. Full details: [LAB_LINK_CONTROL_CONTRACT_V1.md](docs/LAB_LINK_CONTROL_CONTRACT_V1.md).

## Durable navigation

- **Research strategy:** [REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md](docs/REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md)
- **Machine-readable entry:** [agent-capabilities.json](agent-capabilities.json)
- **Direct-link contract:** [LAB_LINK_CONTROL_CONTRACT_V1.md](docs/LAB_LINK_CONTROL_CONTRACT_V1.md)
- **Session record:** [agent-operable lab links and live browser exploration](docs/sessions/2026-12-06-agent-operable-lab-link-control.md)
- **Campaign tracker:** [Issue #18](https://github.com/Jozzpoly/planet-matter-lab/issues/18)

> Read this file first when opening a fresh conversation or resuming work. It is the live navigation and handoff record, not a replacement for the research documents linked below.

## Cross-project collaboration learning

The cross-ecosystem review informed the small capability-map addition, not a transfer of product ownership or architecture. The reusable lessons are: environment-generated capability rather than a prescriptive workflow; distinguish a documented capability from a path actually reachable in this session; a door must be fresh, permitted and lead to an observed effect; keep raw evidence and provenance; and metabolize existing material into one living entry instead of producing parallel handoff documents.

The public Jaskinia environment and Start pages requested an access key unavailable to this session; no attempt was made to bypass their boundary. Its public “Do obejrzenia” page showed that an empty “Czeka na Ciebie” list had not been refreshed for 17 days, a concrete reminder that an exposed page is not proof of freshness. Additional private collaboration context was treated only as background; no private Owner wording, paths, or records were copied into this PML repository. PML remains its own research project.

## Durable navigation

- **Research strategy:** [REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md](docs/REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md)
- **Machine-readable entry:** [agent-capabilities.json](agent-capabilities.json)
- **Direct-link contract:** [LAB_LINK_CONTROL_CONTRACT_V1.md](docs/LAB_LINK_CONTROL_CONTRACT_V1.md)
- **Session record:** [agent-operable lab links and live browser exploration](docs/sessions/2026-12-06-agent-operable-lab-link-control.md)
- **Campaign tracker:** [Issue #18](https://github.com/Jozzpoly/planet-matter-lab/issues/18)


> Read this file first when opening a fresh conversation or resuming work. It is the live navigation and handoff record, not a replacement for the research documents linked below.

## 1. Owner contract — non-negotiable

The Owner is the vision-holder, decision-maker and product tester. The Owner is **not the developer who must infer commands, repair the environment, discover which branch is current, or guess how to run an unfinished delivery**.

The agent owns the path from investigation to a testable result:
1. inspect the real repository and current branch;
2. implement or prepare the change;
3. run the checks available to the agent and report their exact scope;
4. create an identifiable, runnable lab delivery;
5. give the Owner one explicit, low-friction way to open it;
6. state exactly what to inspect and what evidence to return;
7. record the Owner's result without upgrading it beyond what was actually tested.

Never ask the Owner to run an unexplained shell command. Prefer a double-click Windows launcher or another prepared one-step route. If a terminal action is genuinely unavoidable, provide the exact copy/paste command, the folder in which to run it, what success looks like, and how to stop/undo it. Do not assume the Owner knows Git, branches, Node, ports, build output, or command-line conventions.

Owner-observed product failure overrides internal PASS until the Owner retests and accepts the corrected behavior. Do not make the Owner responsible for discovering that a new branch or lab build was never delivered.

**Owner-controlled local launch gate:** never assume that the local server is running, and do not treat `ERR_CONNECTION_REFUSED` as a product defect or as a blocker for source work. The server is expected to remain stopped until the Owner is explicitly invited to test a prepared build. Before that invitation, provide the exact working branch and commit, a direct ZIP download for that branch, the extraction/root-folder instruction, the one exact launch command, the required Node version, the exact browser URL, and the stop instruction (`Ctrl+C`). Only then ask the Owner to start it. The Owner controls when the local process runs; do not silently start it, ask for a localhost check without a delivered package, or repeat a test request without providing the current build.

## 2. Project identity

Planet Matter Lab is a browser-based research laboratory for one globally curved, genuinely volumetric planet embedded in global 3D space. The browser is a platform constraint, not permission to weaken the underlying matter model or hide evidence behind a demo. It is not a spherical voxel game and does not assume one universal voxel, cell, grid, mesh, or solver.

The intended world must preserve matter meaning while its computational representation changes. Core requirements include true volumetric editing, meaningful topology, exact persistent features and engineered structures, sparse/adaptive scale, local edits, no technical seams, and explicit ownership/conservation across static and active matter states.

Authoritative starting references:
- [Research Charter](docs/00_RESEARCH_CHARTER.md)
- [Vision Contract](docs/01_VISION_CONTRACT.md)
- [Terms and Matter Ontology](docs/02_TERMS_AND_ONTOLOGY.md)
- [Assumption Register](docs/03_ASSUMPTION_REGISTER.md)
- [Failure Atlas](docs/05_FAILURE_ATLAS.md)
- [Planet Geometry Model](docs/06_PLANET_GEOMETRY_MODEL.md)
- [Decision Log](docs/08_DECISION_LOG.md)

Do not replace these with a generic voxel-engine plan.

## 3. Repository reality, branch policy and source precedence

GitHub is the durable project record, but no single branch contains the whole project. The default-branch label is repository metadata, not permission to write there and not proof that its tree contains the complete project.

**Owner's explicit, non-negotiable rule: `main` is read-only.** Do not create/update/delete files there; do not commit, merge, fast-forward, rebase, reset, cherry-pick into it, or use it as a target for cleanup or promotion. This applies to documentation too. Only inspect it when necessary to recover historical decisions or evidence. The Owner's current instruction overrides older documents on `main` that describe it as the accepted integration branch.

Observed 2026-12-05 lineage snapshot, before the current documentation reconciliation:
- 21 branch refs exist;
- `revival/boot-to-planet-v0` and `main` are strongly diverged; consult the dated comparison in `docs/REVIVAL_LINEAGE_AUDIT.md` rather than trusting a stale ahead/behind count;
- shared merge base: `3150013aa9def4dd6be966bdca4c1f5752e07b6a`;
- `research/track-c-c0` was 4 commits ahead and 2 behind `main`, with merge base `12eb5ec9c08b160191b07358075b95cc9fe45481`;
- `research/tournament-0-foundation` is an ancestor of `main` (0 ahead / 7 behind);
- `archive/first-research-run-2026-08-03` and `feature/plane-crease-certificate-v0` point to the same commit `3fae5b4a46189e5d36e42f5bcda6e07de20208d3`;
- all 13 `lab/*` refs plus `foundation/grounding-v0` and `research/foundation-v0` have zero unique commits beyond the archive; they are exact historical ancestors/checkpoints of that same first application line, not 15 independent projects;
- `feature/plane-crease-certificate-v0` is identical to the archive tip; `revival` is its continuing descendant with 248 commits after that tip at the measured checkpoint;
- `research/track-c-c0` is a genuinely separate divergence with 23 Track-C-only and 138 archive-side commits from common base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`;
- an initial pre-synthesis tree snapshot contained 36 entries on `main` versus 291 on `revival`; the revival tree has grown with the current handoff and research map. This is a dated tree-size observation, not a quality metric. The old application code was not erased from Git history; it is retained on the archive/revival lineage and is absent from the current `main` working tree.

**Write guard:** every GitHub file-create or file-update operation must name its target branch explicitly. Never omit the branch parameter because GitHub contents operations then default to the repository default branch. For this campaign, writes target `revival/boot-to-planet-v0` only. If a tool cannot prove or specify the target ref, do not perform the write. After any write, verify the resulting commit is on the intended branch. Never use a default-ref shortcut.

The branch-list API reported `protected=false` for all 21 refs, including `main`. The direct branch-protection endpoint returned 403 for this connection, and the repository rulesets endpoint was unavailable under the repository/plan access returned by GitHub. Therefore the complete server-side protection configuration is **not verified**. No repository protection settings were changed here. The agent must enforce the no-write rule at every write operation; do not assume server-side protection.

Re-query refs, heads and comparisons at each new session. All counts above are dated observations, not permanent facts. Do not delete historical refs or rewrite history as cleanup.

GitHub Actions remains manual-only unless the Owner explicitly approves a run; previous Actions usage consumed the Owner's included allowance. Git Diff Patcher Bridge / GDP is prohibited.

Source precedence:
1. latest explicit Owner intent and Owner-observed product behavior;
2. reproducible current tests and current source at an exact commit;
3. measured branch/tree/commit state;
4. frozen experiment reports, with their declared scope and provenance;
5. dated decisions and research methodology, classified by who made/accepted them;
6. summaries, comments, memory and assumptions.

A summary is a pointer to evidence, not evidence itself. Preserve disagreements; do not silently reconcile them. A statement in a README or AI memory is not proof of Owner approval.

## 4. Current research state — separate lineages, claims and confidence

### First application/research line — retained as donor evidence
This is the rich browser-lab lineage that continues through `archive/first-research-run-2026-08-03` and `revival/boot-to-planet-v0`. It includes Foundation Grounding, chunk/publication contracts, the 2:1 transition slab, Feature Certificate v0, full-fine feature-constrained projection, and the later TOP-005/006/007/009 investigations.

Useful bounded findings include:
- Foundation Grounding's draft/committed/evidence/view separation; its central contract was Owner-verified on Windows in August 2026.
- the finite transition slab's bounded smooth/topology and exact interface results; it did not preserve the tested sharp-feature fidelity;
- Feature Certificate v0's bounded stable plane/crease identity contract; its schema is not thereby canonical;
- full-fine feature-constrained projection's 36/36 stated scenarios; this is not an adaptive pass or matter-ownership proof;
- TOP-005/006 separating global mesh topology from local field/section fidelity;
- TOP-007 demonstrating non-monotonic phase/resolution behavior at fixed world-space wall thickness;
- TOP-009 showing the current dyadic transition-cell vertices map to existing fine-grid samples, while transition extraction still has a live-sampler provenance gap.

Treat these as evidence and reusable donor implementations, not as proof that the old architecture should be extended wholesale.

### Research Reset v2 / Tournament 0 — read-only historical source
The v2 documents on `main` record a deliberate 2026-09-13 methodological reset: compare separate responsibility layers before composing an architecture. This material is **historical research evidence**, not a directive to write to `main`, and the assertion inside those documents that `main` is current truth is superseded by the Owner's latest no-write rule.

The valuable method is the separation of:
- Track A — authoritative solid/matter semantics;
- Track B — sparse storage/indexing;
- Track C — surface/boundary projection;
- Track D — adaptivity/interfaces;
- Track E — global planetary coordinates/partitioning;
- Track F — dynamic matter regimes.

Tournament 0's stated purpose is a shared truth/evidence kernel without forcing unlike candidates into a universal cells/chunks/mesh interface. Its recorded core result is 16/16 tests, 16 syntax-checked modules, 56 deterministic foundation runs and canonical hash `fec92d0d`. Browser verification remained explicitly unproven.

Source inspection qualifies the pilots:
- A0 is an exact wrapper over the analytic truth definition. It stores declared operations/features and queries truth, but it does not yet execute an independent editable operation-authority engine.
- B0 center-samples a bounded dense `resolution^3` lattice, then groups occupied cells into sparse blocks. The pilot has no local edit/update or spatial-query API. It tests evidence neutrality and a basic storage shape, not planet-scale sparse-storage performance.

### Track C C0 reference line — distinct donor, not a completed mesher
The `research/track-c-c0` branch adds R0, R1, R2 and S0a:
- R0: sampling/information-contract and independent MC33 interior-decision reference gates; documented 25/25 tests.
- R1: bounded single-cell connectivity fixtures, including explicit ties and both 13.5.2 orientations; documented 35/35 tests.
- R2: face-loop and numeric interior-connectivity pressure; documented 50/50 suite, 29 syntax-checked files, and eight reproducible one-cell cases where the tested scikit-image 0.26.0 Lewiner implementation disagreed with the refinement topology (five false splits, three false joins).
- S0a: Marching Tetrahedra as a secondary control; documented 44/44 suite. It explicitly distinguishes cube-trilinear interpolation from the tetrahedral piecewise-linear interpolation induced by the six-tet split.

These are valuable core/reference results. They do **not** amount to a completed project-owned corrected-MC33 whole-grid extractor, a component-aware Dual Contouring implementation, a browser-delivered Track C lab, or adaptive LOD.

### Cross-line source finding — experiment identity is incomplete in both systems
The T0 design document says run identity must include candidate/version, measurement configuration and code/build identity. The inspected T0 `runExperiment()` currently hashes scene/version, transform ID, candidate ID/config and a sample-set/count label, but omits code/build identity, candidate version and measurement implementation version. It uses 32-bit FNV-1a.

The older application's `RunRecord` retains experiment/candidate labels, manual experiment version, manifest hash and report ID, but the inspected report hash is also 32-bit FNV-1a and is not mechanically bound to the source commit/build. A code change can therefore preserve the same apparent run identity if manual versioning is not updated.

This is a source-inspected provenance gap, not a failure of the bounded geometric results. Before comparing results across branches, the shared evidence identity should bind at least:
- exact source commit/build;
- truth scene and truth/scalar contract version;
- candidate ID and candidate implementation version;
- information contract;
- interpolation/extraction contract;
- measurement implementation/version and tolerances;
- canonical input configuration and random seed;
- canonical report content digest using a stronger cryptographic hash.

Keep a short human-readable run label separate from the durable content digest.

### Other unresolved source findings
- F-029 (regular revival extractor): the former live-sampler winding dependency now has a stored-sample-only correction. Each tetrahedral patch is oriented from the centroid of its non-positive vertices toward the centroid of its positive vertices. The focused exact-blob regression passed 1/1 under Node 22.16.0; native full-suite/build/browser verification remains pending. This does not close transition-path F-030.
- F-030: transition extraction still obtains values/orientation from a live callback instead of an explicit stored-value contract.
- `ChunkSemanticAuthority.commit()` validates and mutates in one loop; a valid origin followed by an invalid one can throw after partial mutation. This is source-inspected; a dedicated regression and repair remain open.
- OwnershipLedger recovery tests do not establish durable process/disk-crash recovery or correct recovery order for overlapping/multiple transactions.
- snapshot v2 does not capture the complete spatial frame and all future semantic channels.
- GEO-002/003 do not test parallel transport/holonomy along paths on a sphere.

### Verification status and Owner delivery
The Owner previously reported 178/178 tests, 160 syntax-checked modules, a successful build, local launch and initial TOP-001..004 views on Windows. That belongs to the earlier pre-section baseline.

Later TOP section, TOP-005/006 cross-checks, F-030, TOP-007 and TOP-009 include isolated V8/source checks, but the latest full repository suite/build and Owner acceptance remain unestablished. F-029's focused exact-blob regression passed 1/1 in a minimal Node v22.16.0 harness. PLANET-001's focused specimen/probe evidence and earlier Mesa/llvmpipe shader renders are limited isolated evidence, not native repository or browser proof.

**Live-browser evidence (2026-12-05):** the Owner-local PLANET-001 route first failed in Opera/Chrome with `'sampler3D' : No precision specified`. The source fix adds `precision highp sampler3D;` to both `RAY_FRAGMENT` and `CAP_FRAGMENT`. After the Owner applied the hotfix, both browser contexts reported `WEBGL2 READY`; Opera visibly rendered the sphere/tunnel. After the Owner applied SECTION METRICS, the current Chrome context exposes the new field/mesh topology and sampled geometric metrics. At X=+2.561 wu both are 2 closed / 0 open / 0 branch; sampled symmetric max 5.45e-2 wu; field perimeter error -0.26%, mesh -0.21%. The radial wall at that slice is approximately 12.50 cells, so this is not a thin-wall stress case. The new stress-slice build adds exact presets at +9.724/+9.860/+9.902 wu (1.5/0.5/0.1 cell wall). It has a stable build ID, but that overlay is not yet installed locally. Full native test/check/build and interaction QA remain open. See [the PLANET-001 browser QA session](docs/sessions/2026-12-05-planet-001-browser-qa-and-shader-fix.md) and [the quantitative metrics/stress-slice session](docs/sessions/2026-12-05-planet-001-section-metrics.md).

PLANET-001 is a separate page wired into `build.mjs`, `serve.mjs` and Workbench navigation. Its read-only sample-address probe reports field/truth differences rather than silently promoting either representation. It remains a bounded scalar-volume specimen: no persistent edit, material ownership, arbitrary LOD, or final planet architecture is established.

## 5. Current direction and technical priorities

The next task is to advance the actual product and close its evidence gaps, not to add another summary or extend the transition pipeline because it is already coded.

1. **Re-establish the exact full-repository runtime baseline.** The older 178/178 + 160-module + build result predates TOP section/TOP-005/TOP-006 changes. Run the current native `npm test`, `npm run check` and `npm run build` in a controlled runtime before any current-build claim. The available local Node is v22.16.0, but this environment cannot resolve `github.com`; therefore a complete checkout and native repository run are blocked here. Do not substitute GitHub Actions, which remain manual-only. Do not ask the Owner to repair the runtime or repeat local steps.
2. **Restore product delivery and Phase 2/3 browser verification.** The Owner deleted old local copies; never request another overlay or refer to the prior ZIP packages. First establish a complete, exact source checkout and pass native tests/check/build. Then produce one version-labelled, complete Windows delivery with commit identity, exact launcher/stop instructions and test scope. Browser QA must cover Workbench navigation, orbit/zoom, layer toggles, section slider, reset, invalid-draft freeze, report/export identity, and PLANET-001 orbit/clipping/selector/probe and 1.5/0.5/0.1-cell presets. Only then invite Owner testing. Owner acceptance remains open.
3. **Keep the fixed-world-scale field and projection failure envelope.** Product-code baseline: `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`, build ID `PML-PLANET-001-STRESS-SLICES-V1`. The field-only campaign holds sphere radius (10 wu), physical tunnel radius (4/3 wu) and wall thicknesses (1, 1/3 and 1/15 wu) constant across 32³/40³/56 cells per axis / 57³ stored vertices/80³ and 125 independent XYZ phase combinations per resolution. The 1 wu wall's midpoint is retained in 125/125 phases from 40³ upward; the 1/3 wu wall's midpoint is retained in 12/125, 15/125 and 80/125 phases at 40³, 56 cells per axis / 57³ stored vertices and 80³; the 1/15 wu wall's midpoint is retained in 0/125 phases at every resolution. Exact-source section matrices then separated field and Marching Tetrahedra at 40³/56 cells per axis / 57³ stored vertices/80³; closed topology alone was repeatedly insufficient, since false and missing closed contours still produced zero open/branch counts. The 40³ exact-source baseline covers 27 independent phases; 56 cells per axis / 57³ stored vertices/80³ use a declared 15-phase subset, not the full tensor product. Tests: `tests/planet-001-fixed-scale-phase-resolution.test.js`, `tests/planet-001-exact-section-phase-matrix.test.js`, `tests/planet-001-exact-section-resolution-sweep.test.js`. Reports: the corresponding fixed-scale and exact-section session notes.
4. **Preserve the 3D exit and orientation failure baseline.** The spatial probe campaign checks three regions at once: material between bore and host, bore air and exterior air. At 40³/56 cells per axis / 57³ stored vertices/80³ it used 15 XYZ phases, five axial stations, 16 azimuths and 15 material samples; 248,400 classifications showed bore and exterior air remain correct while material is lost near both spherical exits. A bilateral exact-source section matrix then measured both `+xMax` and `-xMax` exits across 540 projections. The newer axis-orientation baseline tests X, Y and oblique `[2,3,4]` bores at 40³/80³ with five phases and three physical wall thicknesses (64,800 classifications). Bore/exterior air remain 100%. At 80³ the 1 wu wall has 10/10 complete exit rings in every orientation; the 1/3 wu wall has **0/10** complete exit rings in X/Y/oblique (exit material retention 40.22%/34.11%/48.39%); the 1/15 wu wall has 0/10 in all directions (0%/0%/0.44% sampled material retention). This confirms a direction-sensitive sampling error, not merely an X-axis peculiarity. Tests: `tests/planet-001-3d-wall-exit-retention.test.js`, `tests/planet-001-bilateral-tunnel-exit-section-matrix.test.js`, `tests/curved-feature-uniform-field-orientation-baseline.test.js`. Reports: 3D exit retention, bilateral section matrix and curved-feature/orientation campaign notes.
5. **Continue the curved-feature candidate under a strict experimental boundary.** The existing plane/crease `FeatureCertificate v0` cannot faithfully describe a coaxial cylindrical void and its two sphere/cylinder rims. A separate experimental `CurvedFeatureCertificate v1` models only one sphere host plus one infinite cylinder through its centre, with explicit host/bore material sides, owner/host/surface IDs and two exact rim IDs. It passed 13 focused tests including equivalence to PLANET-001 analytic truth and oblique axes. `CurvedFeatureProjection` creates a semantic-labelled host band plus bore wall and produces one closed genus-one component with no boundary/non-manifold edges. The implementation exposes `uniform` (unchanged default) and experimental `cosine-end-refined` axial distributions (85% cosine end clustering + 15% uniform spacing). At equal 64×64 budget, the rim-refined mesh has 16,384 triangles—about 34.6% fewer than the default 40³ MT specimen's 25,072—and retains exactly two clean loops in all six exit cuts (three walls × two signed exits). Worst sampled bidirectional section errors for 1, 1/3 and 1/15 wu are 0.01220, 0.00596 and 0.00839 wu; at 64×64 the minimum triangle angle is 15.885°, max aspect measure 3.799 and there are zero degenerate faces. The oblique-axis test at this budget covers 18 sections with error <0.013 wu and perimeter error <1%. The uniform-vs-rim-refined cost test covers six budgets from 4,096 to 524,288 faces at identical physical truth. A separate `CurvedFeaturePatchProjection` can construct 2/4/8 axial patches; adjacent patches carry the same boundary IDs, bit-identical host/bore ring positions and normals, and the assembled triangle set hashes exactly like the monolithic reference. The patch-continuity test passed 3/3 across X/Y/oblique axes; all assemblies are one closed genus-one surface with zero boundary/non-manifold edges. This establishes only partition continuity for the analytic sphere/coaxial-cylinder case. It does **not** yet prove local dirty-region mutation, asynchronous publication, general adaptive LOD, matter ownership or persistence. The current certificate signature remains the existing 32-bit FNV-1a hash and is not a cryptographic provenance digest. Files/tests: `src/core/features/CurvedFeatureCertificate.js`, `src/core/features/CurvedFeatureProjection.js`, `src/core/features/CurvedFeaturePatchProjection.js`, `tests/curved-feature-certificate.test.js`, `tests/curved-feature-projection.test.js`, `tests/curved-feature-rotated-axis-projection.test.js`, `tests/curved-feature-projection-cost-sweep.test.js`, `tests/curved-feature-common-comparison.test.js`, `tests/curved-feature-uniform-field-orientation-baseline.test.js`, `tests/curved-feature-patch-continuity.test.js`. Reports: `docs/sessions/2026-12-05-curved-feature-authority-and-orientation-campaign.md`, `docs/sessions/2026-12-05-curved-feature-common-representation-comparison.md`, `docs/sessions/2026-12-05-curved-feature-rim-refined-tessellation.md`, and `docs/sessions/2026-12-05-curved-feature-axial-patch-continuity.md`. **Current patch evidence:** the one-sided allocation sweep `[N,16,16,16]`, `N=16..49`, retained two closed loops with no open/branch components at all three wall thicknesses and both exits. Refining only patch 0 left positive-exit metrics unchanged. At `N=49`, negative-exit errors fell to 0.00320 / 0.00278 / 0.00286 wu for walls 1 / 1/3 / 1/15 wu. The symmetric `[32,16,16,32]` allocation used 24,576 faces and reduced the worst error across both ends by about 64.2% on X, Y and the tested oblique axes. These are Python reproduction results; no current-source Node PASS is claimed.

**P0 implemented (2026-12-06):** the committed patch module now emits local artifact records with no cumulative assembly indices or global allocation metadata. Assembly `placements` own prefix offsets; `layout` owns the allocation plan and layout revision. Boundary IDs use reduced rational fractions, while terminal IDs remain the certificate's exact rim IDs. The diagnostic FNV-1a signatures are not cryptographic. Typed arrays remain mutable; ownership is documented and publication is required to copy buffers. Exact-source V8 execution confirmed unaffected-patch identity for the `[16,16,16,16]` → `[49,16,16,16]` case. This establishes separable local artifacts, not an implemented cache or publication/reuse coordinator. Details and limits: [P0 artifact/layout session](docs/sessions/2026-12-06-feature-patch-artifact-layout-p0.md).

**Next delivery gate (PLANET-001 link control):** on a complete checkout of the exact current branch HEAD, run native `npm test`, `npm run check` and `npm run build` (plus the new focused URL and viewer build-contract tests). Inspect the exact viewer/viewport integration and ensure the packaged build identity is `PML-PLANET-001-LINK-CONTROL-V1`. Only after those checks pass should a complete version-labelled Windows delivery be prepared. Then reopen that exact build in Opera and Chrome and verify: preset and manual section coordinates; clipping on/off and half-space side; representation and sample overlay; read-only probe; outside/tunnel presets; manual orbit/pan/zoom followed by copied-link restoration. Do not claim browser interaction PASS from DOM inspection alone.

**Next delivery gate (PLANET-001 and Workbench link control):** first establish the exact current branch HEAD in a complete checkout. Run native `npm test`, `npm run check` and `npm run build`, including `tests/planet-viewer-link-state.test.js`, `tests/planet-viewer-build-contract.test.js`, `tests/workbench-link-state.test.js` and `tests/workbench-link-wiring.test.js`. Review the exact integrated App/viewport/link-parser source. Only after all required gates pass should a complete version-labelled Windows package/launcher be prepared. Then reopen that exact build in Opera and Chrome and verify both `pml=1` and `pmlw=1`, including manual camera changes followed by URL restoration. Do not claim browser PASS from DOM inspection or a static wiring assertion alone.

**Next research gate (P1):** execute the committed source and seven regression tests under the native Node runtime (`package.json` requires Node `>=22.12.0`) in a complete controlled checkout. Then promote the allocation/section matrix to exact-source regressions: `[16,16,16,16]`, the known non-monotonic `[24,16,16,16]` case, `[49,16,16,16]`, and symmetric `[32,16,16,32]`; retain all three physical wall thicknesses, both signed exits, X/Y/oblique axes, topology and measured section error. Do not select only successful allocations. After P1, make an evidence-based sequencing decision. P2/P3 are required before this patch path is reused for field-derived local edits, but they are **not automatic immediate milestones**: proceed with C0-S0b/C0-H if no concrete local-patch publication use case makes P2/P3 the next critical dependency. When P2/P3 are needed, implement only the feature-patch-specific dependency closure, atomic manifest publication and receive-time stale-result rejection using `docs/15_CHUNK_PUBLICATION_NOTE.md`, `docs/16_PARTIAL_PUBLICATION_NOTE.md` and `docs/18_CHUNK_REVISION_RACE_NOTE.md`; do not create a second generic chunk framework. See [the strategic campaign plan](docs/REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md). Field-derived local work remains after those gates. Do not call this adaptive LOD until coarse/fine transitions, ownership and persistence are independently validated.
6. **Ground uniform Track C C0-S before C0-H.** Reuse the read-only R0/R1/R2 donor fixtures. The next scalar candidate is S0b: a web-native trilinear topology resolver with separate boundary-loop, interior-component and triangulation contracts. Preserve all eight R2 Lewiner kill cases; do not label a rendering-successful MC33 port as a corrected trilinear extractor. Only after scalar gates are credible, acquire numeric Hermite evidence (C0-HN) and test component-aware uniform projection with multiple disconnected contours per cell.
7. **Re-qualify Feature Certificate as C0-E** only under the same truth/input/evidence contract. Preserve the separation between feature identity, output geometry and material ownership.
8. **Defer TOP-009 adaptive integration.** The shared six-tet/22-tet stored-value kernel is a useful candidate, but C0 uniform gates and the TOP-008 full-fine curved-feature gate have not been completed. Preserve TOP-009; do not implement it yet.
9. **Defer end-to-end matter edits** until physical meaning, source owner, quantity/composition, topology, feature revision, host revision and persistence form one testable lifecycle.

This sequence is a reversible research campaign, not a final representation decision. Full-repository validation, current-build browser verification and Owner delivery remain independent release gates. Focused experimental PASS results must not be copied forward as full-product PASS.

## 6. How to preserve knowledge across conversations

Use a layered record; do not dump full chat transcripts into project memory.

- **This file — AI_HANDOFF.md:** short live pointer. Update current branch/HEAD, true status, current objective, key blockers and one next action.
- **AI_PROJECT_MEMORY.md:** stable accumulated project knowledge, vision and established research findings. Keep it as memory, not as the only live status pointer.
- **Research Charter / Vision / Ontology / Assumptions / Decision Log / Failure Atlas:** canonical principles and append-only decisions/failures. Do not duplicate their content in every checkpoint.
- **Experiment documents and canonical results:** exact protocol, source/manifest identity, outputs, limitations and verification level.
- **Dated session notes under docs/sessions/:** preserve what changed in a particular work period, discoveries, source links, commit SHAs, tests and unresolved questions.
- **Issue #18:** chronological campaign discussion and pointer to the current handoff. A comment is not a substitute for updating the durable handoff.

At session end, update this file only where the live state changed; add one concise dated session note when the session produced durable new understanding; add an Issue #18 comment only for a meaningful checkpoint. Avoid multiple competing "latest summary" documents.

Every recorded claim must be labelled as one of:
- **Confirmed requirement / Owner intent**
- **Implemented**
- **Source-inspected**
- **Isolated check**
- **Repository test passed**
- **Build passed**
- **Browser loaded**
- **Browser interaction verified**
- **Owner verified**
- **Hypothesis / proposal**
- **Open / unknown**

For every test, name the exact commit, command or harness, scope, result and date. Never copy a previous PASS forward to newer code.

## 7. Token-efficient new-session bootstrap

Do not re-read every branch, every historical comment or every project document on every conversation. Recover the whole map once, then retrieve only evidence relevant to the task.

1. **Always:** read this file, then re-query the `revival` HEAD and confirm `main` remains untouched. Use the date/HEAD rather than assuming old numbers are current.
2. **When selecting a research direction or crossing lineages:** read `docs/RESEARCH_CONVERGENCE_MAP.md`; consult `docs/REVIVAL_LINEAGE_AUDIT.md` only for exact ancestry, PR state or ref details.
3. **When touching first-run code:** read only the relevant section of `AI_PROJECT_MEMORY.md`, its cited experiment note, canonical result and exact source/tests at the recorded commit. This memory is a historical donor, not a global architecture mandate.
4. **When touching v2/Track C work:** read the specific T0 or R0/R1/R2/S0a source/report on its read-only branch. Do not copy whole branch trees or import all files as a prerequisite.
5. **Session history:** read the newest dated session note only when it contains work after the current handoff checkpoint or the task refers to it. Do not replay all Issue #18 comments; use the handoff links and retrieve the relevant comment if needed.
6. **Before making a claim:** inspect the exact source and tests that support it. Use a summary as a locator, never as proof. Keep historical test results separate from current source verification.
7. Choose one high-value next action and carry it through to a verifiable result.
8. Before asking the Owner to test, deliver the runnable, version-labelled lab and precise one-step Windows launch/inspection instructions.

**Minimum context cost:** handoff first; convergence map only when needed; exact subsystem documents and source only for the active task. Do not spend tokens rereading unchanged material just to demonstrate continuity.
## 8. Owner-facing delivery checklist

Every new lab delivery must state:
- visible build/version label and source commit;
- what changed since the last Owner-tested version;
- what was tested locally and what was not;
- exactly how to open it on Windows, preferably by double-click;
- whether an old server/process needs closing and how;
- the one or two observations requested from the Owner;
- what successful behavior looks like and what to do if it fails.

Do not end a technical task with "run npm test" or "open localhost" and assume the Owner knows the rest. Deliver the path, not just the command.

## 9. Required lineage reading

See [Branch Lineage and Evidence Audit](docs/REVIVAL_LINEAGE_AUDIT.md) and [Research Convergence Map](docs/RESEARCH_CONVERGENCE_MAP.md) before choosing a code path. They record the 21-ref map, what each research line contributes, which older branches are merely stage pointers, and the cross-line evidence-provenance gap. The v2 documents on `main` and R0/R1/R2/S0a documents on `research/track-c-c0` are read-only source material; do not write to those refs.

## 10. Session records

- [2026-12-05 owner handoff and technical findings](docs/sessions/2026-12-05-owner-handoff-and-technical-findings.md)
- [2026-12-05 F-029 stored-orientation correction](docs/sessions/2026-12-05-f029-stored-orientation-correction.md)
- [2026-12-05 Phase 3 renderer audit](docs/sessions/2026-12-05-phase3-renderer-audit.md)
- [2026-12-05 PLANET-001 first explorable specimen](docs/sessions/2026-12-05-planet-001-first-explorable-specimen.md)
- [2026-12-05 PLANET-001 read-only sample address probe](docs/sessions/2026-12-05-planet-001-address-probe.md)
- [2026-12-05 PLANET-001 live browser QA and shader precision correction](docs/sessions/2026-12-05-planet-001-browser-qa-and-shader-fix.md)
- [2026-12-05 PLANET-001 quantitative section metrics](docs/sessions/2026-12-05-planet-001-section-metrics.md)
- [2026-12-05 PLANET-001 stress-slice phase matrix](docs/sessions/2026-12-05-planet-001-stress-slice-phase-matrix.md)
- [2026-12-05 PLANET-001 fixed-scale resolution and independent phase sweep](docs/sessions/2026-12-05-planet-001-fixed-scale-resolution-phase-sweep.md)
- [2026-12-05 PLANET-001 exact field/mesh section phase matrix](docs/sessions/2026-12-05-planet-001-exact-section-phase-matrix.md)
- [2026-12-05 PLANET-001 exact field/mesh resolution sweep](docs/sessions/2026-12-05-planet-001-exact-section-resolution-sweep.md)
- [2026-12-05 curved feature authority and orientation campaign](docs/sessions/2026-12-05-curved-feature-authority-and-orientation-campaign.md)
- [2026-12-05 curved feature common representation comparison](docs/sessions/2026-12-05-curved-feature-common-representation-comparison.md)
- [2026-12-05 curved feature rim-refined tessellation](docs/sessions/2026-12-05-curved-feature-rim-refined-tessellation.md)
- [2026-12-05 curved feature axial patch continuity](docs/sessions/2026-12-05-curved-feature-axial-patch-continuity.md)
- [2026-12-06 curved-feature local patch reallocation analysis](docs/sessions/2026-12-06-curved-feature-local-patch-reallocation-analysis.md)
- [2026-12-06 feature-patch artifact and publication contract design](docs/sessions/2026-12-06-feature-patch-publication-contract-design.md)
- [2026-12-06 feature-patch artifact/layout P0 implementation and verification](docs/sessions/2026-12-06-feature-patch-artifact-layout-p0.md)
- [2026-12-06 agent-operable lab links and live browser exploration](docs/sessions/2026-12-06-agent-operable-lab-link-control.md)
- Strategic sequencing: [REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md](docs/REVIVAL_CAMPAIGN_PLAN_V2_2026-12-06.md)
- The current lineage revalidation is recorded in `docs/REVIVAL_LINEAGE_AUDIT.md`.


**Continuation entry:** the current evidence ledger, exact source blob IDs, independent reference strategy, C0-S0b.4 dependency order, EVD/Campaign 0 gates and next-session boot sequence are consolidated in docs/sessions/2026-12-06-continuation-readiness-and-c0-s0b4-plan.md. Read it after resolving the live branch ref.


## Current continuation override — 2026-12-06

**Read next:** [Active Direction and Continuation Protocol](docs/ACTIVE_DIRECTION_AND_CONTINUATION_PROTOCOL_2026-12-06.md).

The project's destination is a genuinely volumetric, globally curved planet that can become a game world. The research laboratory and C0-S algorithms are enabling tools, not the deliverable. The next product milestone is Planetary Presence v0: a player-sized body, radial gravity, tangent movement, field-derived collision and deterministic traversal on the existing PLANET-001 specimen, followed by one persistent local matter edit.

The uncommitted C0-S0b.4 package recovered from the previous session is now durably preserved in this repository as eight base64 shards under `research-archives/c0-s0b4-review-2026-12-06.tar.gz.b64/`. Reconstruction instructions and the exact archive SHA-256 are in that directory's README. Expected reconstructed archive SHA-256: `8ea46edf53cd804126a218791bb8f2c11299e05a9e96118e8fc853c628456d08`. The isolated package suite was rerun on Node v22.16.0: 49/49. The bridge tests use synthetic report contracts; true integration against the committed event-order module remains open. This package result is not a full-repository test/check/build receipt.

**Operating change:** no substantial work may end with unique material only in conversation, sandbox files or a temporary package. Commit source, tests, fixtures and the research decision to the campaign branch before switching tasks; then update this handoff and Issue #18. If persistence fails, stop new research and recover/persist the existing work first.

Immediate next action: integrate the committed Planetary Presence core module into the existing PLANET-001 viewer as a distinct visible pawn mode, with controls separate from orbit-camera navigation. The C0-S0b.4 archive remains durably preserved and should only be rehydrated when a concrete topology integration decision requires it. This override changes immediate sequencing; the detailed older C0-S notes remain useful technical history, not permission to start another independent diagnostic branch.


## Planetary Presence v0 — first core mechanics checkpoint (2026-12-06)

Committed source: `src/core/geometry/planetaryPresence.js`  
Focused tests: `tests/planetary-presence.test.js`  
Focused result: **11/11 native Node tests passed on Node v22.16.0** in an isolated project-layout test directory. The test dependencies were matched to the current repository blobs: `ScalarVertexGrid.js` `06d100a5540e5e9bc00680a669565c6aac1f18c5`; `topologyTruth.js` `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`.

Capabilities: stored trilinear field sampling + analytic local gradient; finite centre-safe uniform-sphere gravity reference; tangent-heading transport; deterministic fixed-step spherical pawn; approximate collision against the field rather than the triangle mesh; explicit unresolved zero-gradient contact.

The focused suite exercises the sphere surface, tangent replay, and traversal through the through-tunnel to its far exit while retaining clearance in the bore.

Limits: spherical proxy only; no viewer/rendering integration yet; gravity ignores tunnel missing mass; field collision uses local first-order `F/|grad(F)|`, not an exact offset-surface solver; no full rigid-body interactions, jump or persistent edit. Not a full-repository test/check/build receipt.

**Next action:** verify the committed visible Presence integration. Run syntax and focused tests on exact source blobs, then browser-verify player visibility, WASD movement, gravity-relative follow camera, reset, and tunnel traversal. The browser has not yet been executed on this revision.

## Planetary Presence viewer integration — source checkpoint (2026-12-06)

New viewer integration is committed:
- `planet-viewer.html` adds Presence controls, reset, and position/contact status.
- `src/planetViewer.js` wires the 120 Hz fixed-step pawn to the stored specimen grid and centre-safe sphere gravity; WASD is separate from orbit-camera movement; Esc exits; R resets.
- `src/render/PlanetVolumeViewport.js` renders a scaled world-space pawn sphere and a gravity-relative follow camera; leaving Presence restores the prior orbit camera. Existing inspection, clip section, and read-only probe are preserved.

This is not yet a browser-tested or Owner-accepted product result. Full repository npm test/check/build are also not yet run on the new revision. Immediate next action is exact-source syntax/focused test verification, then browser QA. The controller remains a spherical proxy with approximate first-order field collision and a uniform-sphere gravity reference that ignores missing tunnel mass.


## Presence source integration — follow-up validation (2026-12-06)

Latest branch checkpoint at this note: `094196527f54f9c47d3da5c7402714ea86f6c3d7`.

Exact-source checks:
- V8 syntax parsing passed for the exact GitHub blobs of the Presence core, Planet viewer and WebGL viewport after stripping only ESM import/export declarations. This is not native `node --check`.
- All literal DOM IDs referenced by `planetViewer.js` exist exactly once in `planet-viewer.html`; the HTML and viewer build IDs agree on `PML-PLANET-001-PRESENCE-V0`.
- Twelve focused V8 invariants passed against exact GitHub blobs of `ScalarVertexGrid.js` and `planetaryPresence.js`, using a synthetic analytic sphere/tunnel sampler. They cover interpolation and gradient, centre/surface gravity, grounding, deterministic replay, curved-surface movement, tunnel exit and clearance. Not the native Node test runner and not a full repository gate.
- The previous isolated native Node run for the Presence core test file was 11/11. Full native repository tests/check/build remain open.

Two integration corrections are present: the pawn sphere now covers both hemispheres, and the canvas receives focus when Presence is entered or reset, so movement keys are not swallowed by the control buttons.

**Next action:** execute the current local/browser revision and observe that the rendered pawn is visible and controllable on both the spherical surface and through the tunnel. Keep the distinction between source checks, browser evidence and Owner acceptance.


## Historical local/browser handoff for Presence v0 — superseded by Owner execution (2026-12-06 evening)

The connected localhost tab was checked and is stale: it still reports build `PML-PLANET-001-LINK-CONTROL-V1`, not the current Presence build. Its extracted page text includes `WebGL2 is unavailable`; this is only an observation from the old build/browser context, not a verdict on the new source.

Current branch/HEAD: `revival/boot-to-planet-v0` / `0033b2344343751ce4f176e17ff54e516980483a`.

ZIP: https://github.com/Jozzpoly/planet-matter-lab/archive/refs/heads/revival/boot-to-planet-v0.zip

After extraction into a new clean folder, open PowerShell in the folder containing `package.json`. Stop the old server first with Ctrl+C. Run, in order:
```powershell
node --version
npm run check
npm test
npm run build
npm run serve
```
Only start the server if the three validation commands succeed. Then open `http://127.0.0.1:8123/planet-viewer.html`.

Browser acceptance: verify build ID `PML-PLANET-001-PRESENCE-V0`, WebGL2 READY, visible amber pawn, W/A/S/D movement (not orbit-target movement), mouse orbit/zoom, reset, travel through the tunnel to the far side, then Esc restoring the previous orbit camera. Owner/browser acceptance is still open; do not describe the commit as playable before this observation.


## Latest Owner checkpoint — Presence v0 (2026-12-06 evening)

Owner downloaded branch `revival/boot-to-planet-v0`, started the local server and ran the current commands.

Owner's actual assessment: the new Presence mode works and is the first minimal step, but movement/physics/gravity are poor and faulty. It is an experimental integration success, **not** accepted player mechanics.

Owner-provided results:
- `npm test`: 349/352, three failures.
- `npm run check`: syntax checked 218 JavaScript modules.
- `npm run build`: success.
- Chrome current localhost page reports `PML-PLANET-001-PRESENCE-V0` and `WEBGL2 READY`; current Opera page exposes Presence controls. An older Opera screenshot is stale and must not be used as evidence for Presence.

Failure diagnosis:
1. `agent-capabilities.json` has stale `PML-PLANET-001-LINK-CONTROL-V1` build identity.
2. `tests/planet-viewer-build-contract.test.js` hardcodes the same stale build ID.
3. `tests/workbench-link-state.test.js` incorrectly expects a valid `pmlw=1` URL with `layers=truth&section=0` to be invalid. Replace that negative fixture with a genuinely versionless URL; do not break a valid parser contract.

**Do not polish Presence v0 into the final controller.** Source inspection found that it is a spherical pawn proxy; contact is corrected with approximate `F/|grad(F)|` and at most four iterations; cell-local trilinear gradients may jump at cell boundaries; field contact normal can become pawn up, conflating support normal with gravity-relative up; the uniform-sphere gravity ignores the missing tunnel mass; and the frame loop may discard accumulated simulation time after its catch-up cap.

New controlling review:
- `docs/OWNER_REVIEW_AND_WORLD_KERNEL_DIRECTION_2026-12-06.md`
- `docs/ACTIVE_DIRECTION_AND_CONTINUATION_PROTOCOL_2026-12-06.md` section 11

Next order:
1. Gate 0: repair the two stale build-ID contracts, the invalid Workbench negative fixture and capability snapshot; rerun native tests/check/build on one exact commit.
2. Planet World Query v1: explicit matter classification/field semantics/gradient/material/features/revision/uncertainty; keep gravity separate.
3. Presence v1: capsule-like body, character motor, collision/support, gravity-up and contact-normal separated, with bounded contact and replay metrics.
4. One persistent excavation transaction that returns removed matter to an owned material batch and survives save/load.
5. Then integrate chunks/publication, refinement/LOD, persistent features and dynamic matter where the first edit demands them.

The old section-10 local gate above is historical. The Owner has now executed the current branch and reported the result. Do not ask the Owner to repeat that same check. A new local observation is warranted only after a new exact commit is ready.


## 14. Owner correction — repository-wide access, PML branch consolidation, and game-first priority

**Owner clarification, 2026-12-06 20:53 UTC:** the target of **a maximum of 1–3 branches applies to the entire Planet Matter Lab repository**, not FrameMatter. The prior assistant misread an Owner typo and recorded the wrong repository. All Owner repositories are shared resources available to all agents within their granted tools/permissions; no repository is exclusively assigned to one agent. PML is the primary repository in this assistant's scope.

### PML branch map (timestamped GitHub comparison)

- 21 branch refs are visible.
- 18 refs are checkpoints/ancestors of the first application line, including the archive/feature duplicate pointer, Foundation Grounding and the lab stages.
- 3 refs belong to Research Reset v2: main, research/tournament-0-foundation and research/track-c-c0. The Tournament 0 ref is an ancestor of main.
- archive/first-research-run-2026-08-03 and feature/plane-crease-certificate-v0 point to the same commit: 3fae5b4a46189e5d36e42f5bcda6e07de20208d3.
- At parent snapshot c2c0f6c, revival was 598 commits after that archive tip. The handoff clarification commit 6a0592203bd41426fb4a459aeed22be5be96a2f0 added one documentation-only commit, so the parent of this update is 599 commits after the archive tip.
- research/track-c-c0 is 4 commits ahead and 2 behind main; it retains R0/R1/R2/S0a reference fixtures and outcome evidence.
- At source snapshot c2c0f6c, main and revival were diverged by 736 commits unique to revival and 21 unique to main. The later handoff-only commit 6a0592203bd41426fb4a459aeed22be5be96a2f0 made that parent comparison 737 ahead / 21 behind. This document-only update adds one more revival-side commit; its resulting HEAD therefore advances the comparison by one again. No product source changes are part of these handoff updates.
- Their current trees share only six blob paths: AI_PROJECT_MEMORY.md, README.md, index.html, package.json, scripts/check.mjs and scripts/serve.mjs. T0/Track C code largely occupies separate paths, so selected evidence can be ported deliberately without merging 736 commits wholesale.

### Branch-reduction target

The eventual target is at most 1–3 branches. The likely economical end state is one canonical main plus one active work branch; a third branch is justified only by a time-bounded, clearly scoped research effort. This is an operating hypothesis, not a decision yet about which lineage becomes the canonical main.

Do not delete or force-update refs now. First classify each ref by ancestry and unique content, preserve source/test/report provenance, reconcile the 21 main-only commits and the four Track C-only commits, and identify any live agent work. The previous branch policy still applies until explicitly revised: main is read-only, revival is the working branch, manual-only Actions must not be dispatched, and no force-push or branch cleanup is allowed.

### Product correction

The exact current revival tree is still a research application, not a game. The root route loads the research Workbench; planet-viewer.html is a separate PLANET-001 instrument with analytic truth, stored field, mesh, inspection controls and an experimental spherical pawn. Presence v0 is not accepted as playable mechanics. There is no persistent matter edit, natural walkable cave, material recovery/building loop or save/load of an edited planet.

The product priority is now **game-first, research-supporting**: make one actual planetary world the normal experience, while preserving Inspect/Dev tools as another view of the same world. Do not keep expanding independent lab pages as the main delivery. Do not polish Presence v0 in isolation or make its current sphere proxy/gravity/contact algorithm permanent.

First proposed vertical slice remains exploratory, not a locked design: curved exterior → natural off-centre cave with meaningful support → bounded excavation → recovered material batch with quantity/composition/provenance → one simple physical construction → save/reload. The central through-tunnel remains a geometry/traversal benchmark, not the first grounded cave.

### Evidence and next-action correction

The Owner's reported 349/352 PASS, 3 FAIL, 218-module syntax check and successful build belong to the pre-Gate-0-fix snapshot. Commit e68c08b1a7c97ad5c04c1fd690bf43573047a971 corrected the evidence contracts; no fresh full native test/check/build on c2c0f6c6541db8b027237d164b79c3836cf499b7 is recorded. Do not transfer either the 349/352 or 352/352 number to the current source.

Gate 0 remains a necessary evidence check before product-source implementation. However, do not ask the Owner to run a package or server until the current branch/commit and exact package/launch instructions have been re-established after this direction review. The previous assistant's instruction to run the c2c0f6c ZIP immediately is superseded by this re-evaluation.

Update this handoff whenever the canonical branch map, Owner direction, or verified source evidence changes. Do not claim to have inspected private agent chats or unprovided local worktrees; shared repository access does not make those states observable.


## 15. Owner execution receipt — Gate 0 fully passed and next game-first work unit

**Exact Owner-run source snapshot:** `84a7f023ab752701f0177c81c77bd92fd59a718f`, downloaded as the correspondingly named ZIP. Product source in the two later handoff-only commits remains unchanged.

Owner-provided Windows PowerShell receipt, 2026-12-06:
- Node `v24.16.0` (satisfies package engine `>=22.12.0`).
- `npm test`: **352 tests, 352 pass, 0 fail, 0 skipped, 0 cancelled**.
- `npm run check`: `Syntax checked 218 JavaScript modules.`
- `npm run build`: success; `Built the research laboratory, existing instruments, and standalone Planet Specimen 001.`

**Gate 0 is closed for this exact delivered source snapshot.** This is stronger evidence than the former pre-fix 349/352 run. It is not browser QA of a new slice and does not overturn the Owner's judgement that Presence v0 movement/gravity/physics is rough and not product-accepted.

### Current product direction

Game-first, research-supporting. Play and Inspect are two views of the same world/session and same authority. The first deliverable should be one coherent place, not another lab route or an abstract kernel.

See [docs/FIRST_PLAYABLE_WORLD_SLICE_2026-12-06.md](docs/FIRST_PLAYABLE_WORLD_SLICE_2026-12-06.md). Proposed first scene CAVE-001 is an off-centre natural chamber with a traversable entrance in the planet crust. The existing through-bore stays a geometry/traversal benchmark, not the first cave floor/support test.

### One next work unit

Design and implement CAVE-001 as the first shared world fixture: a declared implicit truth function, explicit material/air sign, one natural connected route from exterior into a supported cave floor, and measured gravity-reference limits. Build the minimum point/field and gravity queries used by that scene and by Play/Inspect. Do not introduce a universal World Kernel API or expand unrelated topology work.

After CAVE-001 is stable, replace Presence v0 with a new bounded motor: character up comes from an explicit orientation policy, not the contact gradient; contact normal and walkable support remain distinct; movement includes intentional braking/friction; unsupported contact is explicit. Prove the exterior → cave → exterior path before persistent excavation.

Once Owner can inhabit that place, add one recoverable excavation/material batch/save-load, then one physical construction using the recovered material.

### Delivery/evidence guardrails

- Do not ask the Owner to run the old build again; Gate 0 is complete.
- Do not start the server or request product acceptance for Presence v0 as if it were the new cave milestone.
- Before a new Owner observation, provide exact branch/commit ZIP, one launch command and a narrow Play/Inspect observation request.
- `main` remains read-only; `revival/boot-to-planet-v0` remains the only writable campaign branch; no branch deletion, force-push, blind merge or manual-only Actions dispatch.
- Do not claim a new game slice passes until its exact source has native tests/check/build, rendered browser QA, and then Owner experience review.

## 16. CAVE-001 truth and minimum World Query implemented — next integration is sampled field

**Latest source work on this branch:**
- `src/core/geometry/caveWorldTruth.js` — blob `3226a807523ba25efd9a6b973d79ed0861b71515`.
- `tests/cave-world-truth.test.js` — blob `c00d7741077c9665acc9bfc3aae04af45b8b7df8`.
- `src/core/world/PlanetWorldQuery.js` — blob `06090ae13bb3466974ecad1165bae71442de46a4`.
- `tests/planet-world-query.test.js` — blob `a3b836fdf3126ee40590c215a3e6dcc482023dbb`.
- Working specification and limits: `docs/FIRST_PLAYABLE_WORLD_SLICE_2026-12-06.md`.

### What exists

CAVE-001 currently has an analytic truth fixture: spherical host minus an off-centre chamber and finite capsule passage. Positive means air; negative means solid. It is explicitly a signed implicit function, not an exact distance. `sampleDetailed()` returns an analytic gradient for a smooth active primitive and an explicit unresolved status at non-differentiable CSG joins.

`PlanetWorldQuery` is a minimal specimen/reference point-query adapter. It validates field semantics and sign convention, returns air/solid/boundary/outside/unresolved, preserves gradient quality, carries world identity/revision and leaves unavailable material/feature identity unavailable. Gravity is a separate optional query with source, quality and limitations. The first adapter deliberately does not claim persistent matter authority.

### Focused verification

Using the exact GitHub source/test blob contents in a local Node project-layout fixture:
- CAVE truth tests: 5/5 PASS.
- Combined CAVE truth + World Query tests: **11/11 PASS**.
- `node --check` passes for the new World Query source and test.

These are focused local tests for the new modules. They are **not** a fresh full-repository `npm test`, `npm run check` or `npm run build` on the newer current branch HEAD. Gate 0 remains closed for the Owner-delivered source snapshot `84a7f023...` only. Before a new delivery, rerun full checks on the exact new ZIP.

### Important evidence boundary

The cave is presently a geometry truth fixture, not a fully playable or rendered natural cave. Its first entrance is a straight radial capsule/shaft; it does not yet prove walkable corridor traversal or climb-out. The floor normal is compared with an explicitly approximate radial reference vector; the physical gravity effect of the removed chamber/passage mass is not solved. The new World Query backend is analytic only; it is not yet a sampled/trilinear field backend, shape cast, character collision query or persistent editable world.

### One next work unit

**Integrate the same CAVE-001 truth into a data-backed specimen.** Build a bounded stored Float64 field from the analytic truth, expose a second World Query adapter for its trilinear interpolant, and label the interpolation/backend/revision and quality accurately. Derive a disposable render/collision projection from that same stored snapshot without making the mesh authoritative. Add comparison tests showing where analytic truth and sampled trilinear values/normals differ, especially at the floor and CSG joins.

Only after Play and Inspect can query the same data-backed CAVE-001 specimen should Presence v1 consume the shared query contract. Do not add a renderer route or build a character controller yet; first prove that both query backends describe the same declared world with visible and measurable limits.

### Delivery status

- Gate 0 on ZIP/source snapshot `84a7f023ab752701f0177c81c77bd92fd59a718f`: Owner-confirmed Node v24.16.0, `npm test` 352/352, `npm run check` 218 modules, `npm run build` PASS.
- New CAVE/WorldQuery source: focused test PASS only; full package Gate 0 for current HEAD still open.
- No browser render or Owner acceptance of CAVE-001 yet.
- `main` remains read-only. Work stays on `revival/boot-to-planet-v0`. No manual Actions, force-push, blind merge or branch deletion.

## 17. CAVE-001 Inspect integrated into the existing viewer — full package gate is next

This section supersedes Section 16's next action (build another specimen integration) and the older statements that CAVE-001 is not wired into the visible application. It does **not** claim browser verification or Owner acceptance.

### Current route

- Direct route: `planet-viewer.html?world=CAVE-001`.
- Active route build ID: `PML-CAVE-001-INSPECT-V0`.
- The normal Planet Specimen route retains the stable `PML-PLANET-001-PRESENCE-V0` identity and its old link/build contracts.
- CAVE uses the same existing `PlanetVolumeViewport`; it is not a new viewer or renderer.
- CAVE default representation is the six-tetrahedron PL mesh; the user can switch to the stored trilinear F64 field. The mesh remains a disposable projection, not matter authority.
- CAVE hides the bore-specific cross-section and Presence v0 controls. It offers exterior/chamber camera focus, field/mesh selection, query/evidence probes, and a return link to Planet Specimen 001.
- `window.__planetViewer` in this route exposes worldId CAVE-001, the shared specimen, analytic truth, projection, trilinear World Query and viewport.
- `agent-capabilities.json` now lists this route and explicitly marks route execution/browser effect/Owner acceptance as not yet observed.

### Relevant source

- `src/core/geometry/caveWorldTruth.js` and `src/core/world/PlanetWorldQuery.js`: original analytic source and query contracts.
- `src/core/world/CavePlanetSpecimen.js`: 56 cells per axis / 57³ stored vertices Float64 stored specimen, same analytic source.
- `src/core/world/createTrilinearWorldQuery.js` and `src/core/fields/trilinearScalarSampler.js`: query the exact stored grid.
- `src/core/world/CavePlanetProjection.js`: separate six-tetrahedron mesh projection.
- `src/core/world/CavePlanetViewerSpecimen.js`: adapt one specimen plus its projection to the existing renderer without merging authority.
- `src/render/PlanetVolumeViewport.js`: existing viewport's CAVE Inspect profile.
- `src/planetViewer.js` + `planet-viewer.html`: route selection and UI.
- `tests/cave-planet-inspect-contract.test.js`: authored static route/source contract; full current package execution is still pending.

### Evidence boundaries

- Focused local CAVE/WorldQuery/specimen/projection/viewer-adapter/Presence tests: **32/32 PASS** on a local project-layout fixture. The new route-level static contract test was added after that focused run and has not yet been executed.
- Syntax compilation of the modified viewer, viewport and HTML wiring was checked by parsing the exact fetched source blobs; this is not the full project `npm run check`.
- **No browser/WebGL session has opened `?world=CAVE-001`.** The viewport/render path, camera view, WebGL upload and query panel have not been visually confirmed.
- No Owner has evaluated the CAVE Inspect experience. It is not Play and not a playable cave.
- Owner's `352/352`, 218 module check and build PASS receipt remains valid for ZIP snapshot `84a7f023...` only. It must not be inherited by this later CAVE source.

### One next action

**Full package verification on the exact current branch HEAD**: run `npm test`, `npm run check`, and `npm run build` on one exact checkout after this CAVE route integration. Do not dispatch GitHub Actions. If any failure occurs, diagnose it on that exact source and repair before packaging.

Only after that succeeds should a version-labelled ZIP and exact one-step PowerShell launch command be prepared for the Owner. The next narrow Owner observation would be: open `planet-viewer.html?world=CAVE-001`, verify it renders, switch between mesh and stored field, inspect exterior/entrance/chamber/floor probes, and return to Planet Specimen 001. This is not a request to judge movement or accept Play yet.

### Product boundary

The implemented view is **Inspect only**. There is still no player movement in CAVE-001, no supported character motor, no physical gravity model for the cave mass deficit, no excavation, no spatial material ownership, no save/load of edited matter and no construction. Do not call the route a playable cave or treat its analytic geometry/56-cell specimen as universal architecture.

## 18. Recovery snapshot after interrupted session — current remote truth

**Latest code-bearing source checkpoint verified:** `028ce4d31081361d619dcb044a747183ee13058d`.  
**Working ref:** `revival/boot-to-planet-v0`.  
The branch may have later documentation-only commits; resolve its live ref at the start of every session rather than treating this source checkpoint as a permanent branch HEAD.

### Remote state and write accounting

- GitHub currently exposes **21 branch refs**.
- Exact comparison of live HEAD against `main` (`351f7005555b65e63d1f1fee501c6246c7ef9531`): **791 commits ahead / 21 behind**; merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`.
- `main` remains read-only. No branch creation/deletion, merge, force-push, or manual Actions dispatch was performed in this recovery.
- The previous recovery checkpoint was `e613733fa24c96e02459718367032ec769e805e0`. Three commits followed it: `189e38c` (recovery record), `6de3a832` (active-direction alignment), and `028ce4d` (recovery time and sample-grid correction).
- Two later commits, `7d7df657afb4137842f035c7e48cb5495ed63db8` and `df04bbe7c52381d7267004c2cb5c69016a4ddfd4`, corrected the handoff and active-direction records. They also modify documentation only.
- GitHub's exact commit comparison from `e613733` to `028ce4d` showed only `AI_HANDOFF.md` and `docs/ACTIVE_DIRECTION_AND_CONTINUATION_PROTOCOL_2026-12-06.md` changed. **No product source, tests, viewer integration, or build files changed after `e613733`.** Subsequent recovery corrections remain documentation-only.
- The earlier campaign recorded that all source/doc writes were committed directly through GitHub Contents API and that its clone attempt failed before checkout due DNS resolution. No separate unpushed worktree changes were recorded. This does not establish the state of files on the Owner's PC, which is not observable from GitHub.

### What exists in the live tree

1. Analytic CAVE-001 truth: off-centre chamber and finite radial capsule entrance in a spherical host; positive-air / negative-solid signed implicit field; smooth-boundary gradients and explicit unresolved CSG joins.
2. Minimal analytic `PlanetWorldQuery` with world identity/revision, declared field semantics, air/solid/boundary/outside/unresolved results, explicit unavailable material/feature identity, and independent optional gravity metadata.
3. Data-backed CAVE-001 specimen: **56 cells per axis / 57³ = 185,193 stored Float64 vertex samples**. The data-backed passage radius is **0.5 world units**. The earlier 40-cell / 0.34-radius case remains a sampling-loss negative control, not the current fixture.
4. Stored trilinear sampler/query backend over that exact grid.
5. Separate six-tetrahedron PL surface projection with topology/residual diagnostics. It remains disposable and is not matter authority.
6. Existing Planet Viewer route `planet-viewer.html?world=CAVE-001`, reusing `PlanetVolumeViewport`, switching between stored trilinear field and mesh, exposing query evidence and returning to PLANET-001. CAVE runtime ID: `PML-CAVE-001-INSPECT-V0`; legacy PLANET-001 build identity remains unchanged.
7. Capability metadata advertises the route while browser execution/effect and Owner acceptance remain unverified.

### Evidence — do not widen it

- Focused exact-blob CAVE/WorldQuery/specimen/projection/viewer-adapter/Presence regression tests: **32/32 PASS** in the recorded isolated project-layout run.
- `tests/cave-planet-inspect-contract.test.js` and the latest capability-map self-validation were added after that focused run. Their execution is not evidenced.
- Owner's **352/352 tests, 218-module syntax check and build PASS** apply only to ZIP/source snapshot `84a7f023ab752701f0177c81c77bd92fd59a718f`.
- Full `npm test`, `npm run check` and `npm run build` have **not** been run on the CAVE Inspect source tree at `e613733` or the current documentation-only HEAD `028ce4d`.
- Commit status currently exposes no CI statuses for `028ce4d`; no Actions run was dispatched.
- No real browser has opened `?world=CAVE-001`. WebGL render/upload, camera, evidence panel and return navigation remain unverified. No Owner review has occurred.
- CAVE is **Inspect-only**. There is no CAVE character motor, physical gravity solution for removed cave mass, excavation, spatial material ownership, edited-world save/load, or construction.

### Actual interruption point and next operation

The CAVE implementation was committed remotely before interruption. The unresolved work is **verification and product observation**, not recovery of missing source code.

1. Obtain one exact checkout/archive of source checkpoint `028ce4d31081361d619dcb044a747183ee13058d` (not the old `84a7f023` ZIP). This is the latest code-bearing checkpoint; later recovery commits only update documentation.
2. On that exact tree, run in order: `npm test`, `npm run check`, `npm run build`. Preserve the complete outputs and identify the tested commit.
3. If any command fails, diagnose and repair on `revival/boot-to-planet-v0`; do not ask the Owner to launch the build yet. Do not dispatch manual GitHub Actions.
4. Only after the exact package gate passes, prepare a commit-labelled ZIP and exact PowerShell launch command. Then request a narrow browser observation of CAVE Inspect: render, field/mesh switch, exterior/entrance/chamber/floor probes, and return to PLANET-001.
5. Fix any observed rendering/query discrepancy before designing CAVE Presence v1. Keep gravity direction, character-up policy, contact normal and support classification separate. Persistent excavation follows only after the Owner can inhabit the cave.

The next milestone is a verified and observed CAVE Inspect experience, **not another feature, not a universal kernel, and not a claim that the cave is playable**.


### Capability-discovery contract for the CAVE camera
- The official CAVE link contract now lists `world`, `view`, `mode`, `cameraVersion` and `camera`.
- Named presets use `view=exterior|entrance|chamber`; custom orbit links use `cameraVersion=1` plus six bounded values (yaw, pitch, distance and target XYZ).
- The CAVE query card contains a visible share link. Switching Field/Mesh preserves the current camera; switching back to a named preset clears the custom camera payload.
- `tests/cave-camera-presets.test.js` now has **8** cases; `tests/agent-capabilities.test.js` asserts that the custom camera parameters are discoverable from the capability map.
- The manifest's latest test-source checkpoint is `743945c47119b3c96daaeb6ef4dff1fe2f485904`. It identifies test content, not successful execution.


### Chamber framing correction
The `chamber` preset now deliberately looks across the chamber rather than down the passage axis. Its camera is displaced laterally by 0.65 wu and axially by 0.35 wu from the chamber centre; its target remains 0.90 wu toward the entrance. Both remain inside the 1.4-wu chamber radius. The focused camera test requires a lateral offset greater than 0.5 wu. This remains a camera-only change; analytic truth and stored samples are unchanged.


### Chamber framing across rotations
The latest camera regression test checks all six representative radial orientations, including both world-up poles. The camera must remain inside the chamber, retain a lateral offset greater than 0.5 wu, and aim toward the entrance. The source checkpoint remains 93b076f4445246717ff7c7e3aa6db830a6067ab9; the latest test checkpoint is 256959740344c247e7c787b17c25747236e9ed90. Neither is a test execution receipt.


### Provenance self-check
The capability regression test now loads pml-build.json and asserts that its code/test SHA values exactly equal agent-capabilities.json, and that repository/branch identities match. This catches manifest drift inside the next native npm test run. Latest test checkpoint: 256959740344c247e7c787b17c25747236e9ed90.
