# PML Campaign Atlas — from first inhabitable slice to a living world

**Status:** strategic execution map; sequencing may change with evidence or direct Owner instruction  
**Started:** 2026-12-14  
**Canonical line:** `main`  
**Live execution state:** [Active Run](ACTIVE_RUN.md)  
**Product capabilities:** [Roadmap](ROADMAP.md)  
**Current physics campaign:** [WORLD-001 / Issue #21](https://github.com/Jozzpoly/planet-matter-lab/issues/21)

This atlas connects the current WORLD-001 work to the campaigns that follow. It is not a second task queue, a calendar commitment or a fixed architecture. `ACTIVE_RUN.md` remains the only live baton; each campaign below becomes active only when its dependency and evidence gate are met.

## 1. Destination and governing idea

PML exists to make it possible to inhabit a real, globally curved planet in space and alter actual matter within it. The result should become a game world, not a laboratory scene with a player-shaped diagnostic object.

The first useful world must eventually let the Owner:

- move over a curved planetary exterior and through a continuous natural interior;
- experience gravity, scale, light, environment and meaningful physical consequences;
- interact with a bounded spatial region of heterogeneous matter;
- extract, move, transform and reuse that matter without losing its quantity, composition, topology or provenance;
- inspect the same committed world state that Play inhabits;
- leave, reload and find the consequences intact.

The long-term destination is larger than WORLD-001. WORLD-001 is the first place where the foundations meet. It must not be mistaken for the final planet, a final physics engine or a final universal Matter architecture.

**Quality means reducing the distance between a world operation and trustworthy evidence that it really happened.** It does not mean multiplying files, abstractions, tests or documentation.

## 2. Campaign sequence

| Campaign | Focus | Dependency / exit condition |
|---|---|---|
| **A — Trustworthy presence** *(active)* | Certify finite-body queries; establish stable curved-surface contact; traverse CAVE-001; connect the motor to real Play. | Same finite body can walk, stop, turn and cross exterior → interior → exterior on one source-bound world, with repeatable evidence and Owner acceptance. |
| **B — Spatial matter truth** *(reference work can run in parallel now)* | Independently qualify MCC-001; define one bounded heterogeneous cut; preserve local quantity/composition/geometry/topology/lineage. | A spatial fragment is correct against an independent oracle; aggregate-ledger shortcuts are rejected as insufficient. |
| **C — Custody, movement and construction** | Transfer the fragment exactly once, move/place it, and build one small useful structure from recovered matter. | Source/destination ownership, material balance, interfaces and recovery remain coherent under retries and rejection. |
| **D — One persistent world** | Join presence and material edits through world identity/revision, a coherent commit boundary, Play/Inspect and save/reload. | The Owner can edit the world, inspect the same revision, leave/reload, and observe no lost, duplicated or stale material. |
| **E — First enjoyable planetary loop** | Turn the slice into a place with a reason to explore, gather, alter, transport and use matter. | At least one repeatable loop creates consequences from the world rather than from scripted presentation. |
| **F — Planet growth and regimes** | Expand active regions, materials, structures, geological/environmental processes, storage, streaming and LOD as measured demands arise. | Each new regime has a real consumer, explicit transitions and evidence that prior world invariants survive. |
| **G — PML as a capability/world inside Jaskinia** | Expose proven instruments as guests; later host the planet as an experience; only then explore selected resident tools/agents. | Capabilities are consumable through stable links/contracts and retain provenance; no repository merge or premature Jaskinia rewrite is required. |

This order has deliberate concurrency. Campaign B's reference/oracle and transaction-contract research can proceed while A is being solved. Production extraction and persistent material mutation should not be integrated into a player world until the shared world identity/revision and recovery boundaries are credible. Campaigns C and D then converge the two lines.

FrameMatter convergence remains deferred until PML is genuinely playable and at least primitively enjoyable.

## 3. Campaign A — trustworthy presence (active)

A is not simply “make the cave controller pass”. It has four nested gates.

### A0 — candidate evidence and query authority

The latest Muse d14 package is materially stronger and is now reviewable as a report, but its executable candidate is still not reproducible from GitHub. Issue #21 comment `7701125497` contains the exact base (`bd8fdf6`), candidate source/test blob SHAs and the raw 636-row CSV. The base is an ancestor of current main; the source at the base is the same depth-9 blob as current main. Muse reports 540/540 tests, 274 check modules and build PASS on that base plus a local depth-14 change. The candidate source/test blobs themselves remain unavailable, so their contents cannot yet be independently reviewed or rerun.

The raw matrix reports 102/102 ramp poses CLEAR at d14 across six orientation/phase sets, with correct negative controls, no budget exhaustion and a worst 3,325/50,000 visited sub-boxes. This earns strong static-clearance candidate status, not global promotion. Reported Node latency is median 19.1 ms, p90 23 ms, max 27 ms per static-shape query; this is a serious possible 60 Hz frame-budget problem and has not been measured in the browser or for the complete swept path.

Before changing the canonical depth:

- make the exact candidate source and `tests/cave-static-depth-candidate.test.js` fetchable in GitHub;
- run `npm test`, `npm run check` and `npm run build` against the exact current main source plus test checkpoint `597a579` and the reviewed candidate; do not transfer the base+candidate 540/540 receipt to newer main tests;
- independently close the entire spatial `CLEAR` proof: trilinear range bounds, outward sphere/capsule AABB construction, world-to-cell transforms, local-fraction coverage, cell enumeration and domain edges. The local multi-affine bound is plausible; coordinate/AABB under-enclosure is still a proof gap, not a demonstrated false-CLEAR;
- profile static and swept query latency, allocation and worst-case cost in the actual browser/target runtime, including a movement-step workload;
- preserve the complete orientation/phase and penetrating, unresolved and outside-domain negative controls.

Increasing depth can reduce `UNRESOLVED`; it cannot repair an unsound enclosure or make the movement/contact system stable. `CLEAR` must stay fail-closed and mean that the entire finite shape is certified.

**Exit:** executable candidate and test are reviewable; independent end-to-end coverage review closes or bounds all proof obligations; negative controls remain correct; the current exact package gate passes; browser query cost is acceptable for movement; only then decide whether d14 becomes the canonical default.

### A1 — stable support on curvature

Separate collision-free reachability from actually walking on a planet. The present data show why: support gaps approach the 0.1 wu probe and status transitions remain frequent.

Compare, rather than conflate:

1. no positional contact correction (control);
2. a bounded local-normal capsule contact correction using the same initial normal gap as its target;
3. a curvature-aware movement/reference path (analytic geodesic or equivalent exact sphere control), to distinguish integration error from contact error.

For a correction candidate, require the original move/rotation sweep to be clear and support evidence to be valid. Bound the correction per fixed step, certify the correction with a second revision-bound swept-capsule query, re-query support and actual normal gap, and retain the prior certified pose for rollback. A failed or unresolved correction must not be promoted to grounded.

Test first against an analytic sphere, then the actual stored Float64 exterior, then the CAVE ramp and post-exit surface. Use the same initial normal gap for control and candidate. Do not use gravity-foot ray distance as Euclidean normal gap; do not enlarge the probe to hide drift; do not use hysteresis as a substitute for contact.

Record per-step centre/radius, true normal gap and ray gap separately, support reason/normal, gravity-frame turn, velocity, input, jump state, correction vector, swept result, penetration/minimum field value, transition count and query cost. Repeat representative radial orientations and grid phases.

**Provisional engineering target, not Owner acceptance:** on sustained no-jump travel, support should remain effectively continuous (target ≥99% grounded), the 95th-percentile true normal gap should have clear margin below the probe (initial target ≤0.75× probe), no monotonic radial lift-off should accumulate, and no correction may bypass the swept certificate. Calibrate only with measured field error, skin and fixed-step tolerances; never tune solely to the headline grounded percentage.

**Exit:** stable standstill, walking, turning, braking, jump/landing and recovery on the analytic reference and stored field; repeatable across the orientation/phase matrix with no unexplained penetration or lift-off.

### A2 — continuous CAVE route

Only after A0/A1 are credible, run the same motor and body through one continuous CAVE-001 world: exterior spawn → natural opening → chamber → ramp/passage → far-side exit → exterior continuation → return. No scene swap, teleport or coordinate reset.

Preserve the exact route harness and raw per-step records. The lost 812-step steering script must not be replaced by reconstructed steering and then described as a reproduction. Test a deterministic replay and multiple orientations/phases.

**Exit:** repeatable full route with certified finite-body clearance, stable support on walkable regions, valid local gravity and no unexplained blocked/unresolved steps.

### A3 — real Viewer Play

The K5 seam is now **source-wired** on the explicit `walkable-planetary-ramp-v2` profile. `GravityAlignedPawnController` calls the revision-bound GravityAligned motor, resolves input from the live `PlanetVolumeViewport.camera()` basis through `GravityAlignedPawnAdapter`, then publishes the resulting pawn to the same viewport. The room profile retains the legacy `CaveWalkingMotor`; it was not overwritten or removed.

The ramp profile has an explicit local static-query depth-14 override; the canonical backend default remains depth 9. Browser telemetry now separates (a) motor/query + pawn-publish wall time, (b) a local capsule support-normal gap/probe cost, and (c) grounded fraction / support transitions. This closes the architectural source seam, **not** the product gate: no target-browser run or Owner observation has yet occurred.

Surface bond remains OFF in canonical main. Muse's K4 diff and K6 OFF/ON result are now reported in Issue #21 comments `7711776877` and `7712221787`. In Muse's headless-controller route comparison, bond ON raises grounded from 62.1% to 99.9% and reduces transitions 385→1; on the exterior it raises grounded 92.2%→100% and reduces transitions 80→0. The measured normal gap is held near 0.06 wu. Step p50 rises from 17.2→38.5 ms on the route and 16.7→35.6 ms on the exterior. These are Node/headless-controller results, not Viewer/browser or Owner evidence.

The candidate is not yet in main: its cited motor/test blobs remain unfetchable, and its test source is not available as a Git object. GPT's source review (Issue #21 comment `7712149226`) identifies two open cases: snap does not run after a clear primary sweep followed by support-ray classification, and the correction is computed along gravity-up rather than the local support normal. The reported A/B does not include snap-trigger counts, a supported-clear-sweep falsifier or slope/curvature comparisons. Treat A as a strong experimental candidate, not a finished contact solution. Keep bond OFF and do not create the UI toggle until exact source/tests are fetchable and those review points are addressed or convincingly falsified.

The next browser gate uses `/planet-viewer.html?world=CAVE-001&profile=walkable-planetary-ramp-v2&view=entrance&mode=field`. After the candidate is source-bound and reviewed, measure the real controller-step plus pawn-publication cost, separate normal-gap probe cost, grounded fraction, transition count and normal-gap distribution in the target browser. Then verify stable standstill, forward/back/strafe, turn, braking, jump/landing, reset, exit and camera restoration. Keep browser rendering, interaction, route completion and Owner acceptance as separate gates.

Extend the existing CDP harness instead of introducing a new browser framework by default. Bind screenshots and structured route reports to the exact built artifact, runtime source/test IDs, world identity and revision. Browser rendering, keyboard movement, route completion and Owner acceptance remain separate gates.

**Exit:** exact-build browser route passes useful state assertions, stable contact and frame-time budgets are independently reviewed, and the Owner can take a short, concrete play test. Only the Owner closes the product-experience gate.

## 4. Campaign B — spatial matter truth (parallel reference lane)

Do not wait idly for presence to finish before doing independent material science. Start with the smallest question that can invalidate a proposed material operation.

### Current material-line facts already verified on `main`

- The exact MCC-001 oracle is present in `tests/mcc-001-reference-oracle.test.js` and uses rational half-spaces and exact `BigInt` arithmetic for volumes, material quantities and moments. The historical 12-case V8 tool-isolate result is not a native package run or a production extractor.
- A0 has two source-derived negative controls in tests/trilinear-static-shape-coordinate-enclosure-negative-control.test.js (latest commit c8a179c51cb11d135986bbf16b2578bac5258630, blob 828f459caeae547e79824b5f464e2ba8d31e7911): (1) a generic sphere at 2^52 whose upper AABB endpoint rounds back to its centre; (2) a synthetic CAVE-scale case using the current ramp lattice (halfExtent 13, 67 cells, cellSize 26/67), the tested phase [0.25,-0.2,0.15], and a swept-cover-sized sphere. In the second case the continuous trilinear field is negative on a sub-ULP cap inside the sphere while the source-mirroring query predicts CLEAR. Both are committed but not native-executed. The CAVE case falsifies an unconditional generic-query coverage claim at ordinary coordinates, but does not prove the authored ramp's actual field has this sign configuration or that a user-visible collision failure occurs.
- Test checkpoint `202fd49` adds three checks with genuinely different formulations: (1) exact positive-span boundedness versus pairwise-cross-product recession testing over adversarial fixtures and 512 deterministic normal sets; (2) total extracted volume by local-box minus corner-simplex clipping, exactly `1029193/172800`; (3) material A/B volumes by an independent cutter-local box-spline integral, exactly `2338319/821100` and `1470029497/472953600`, with a separate inequality proving the planetary boundary cap lies wholly in material B. The latest test extension, commit `34ee089`, adds a fourth independent path: exact box-spline first/second moments for source A/B, extracted A/B, the B-only boundary cap and both remainders. A separate Python `Fraction` prototype reproduces the scalar identities and the reference mass centre/inertia; this is not a native test receipt. The committed tests have not run through native Node or the full package gate.
- The second integration path (`surface-flux`) cross-checks moment integration, but shares important feasibility/vertex/face reconstruction with the tetrahedral-fan path. The positive-span check challenges boundedness; the box-simplex and earlier box-spline test challenge fixture volumes. The latest 34ee test adds an independent first/second-moment comparison for the source, extract and remainders, but is committed-not-native-executed and does not validate all topology/interface assumptions or production custody. The complete geometry oracle remains only partially independent.
- `tests/mcc-001-current-baseline-negative-control.test.js` (blob `6ce49c52f746e163b35446c3741cf93583542c53`) demonstrates that the current scalar OwnershipLedger conserves total mass while misassigning about 3.293910456976 mass units of silicate and the opposite amount of iron to the extracted heterogeneous fragment. Binary occupancy exposes no spatial material identity.
- `src/core/matter/OwnershipLedger.js` (blob `c5bef9c31a57fc4405d598dcaefcb92794406c11`) confirms the source of that error: a partial scalar transfer copies the aggregate source composition into the fragment; it has no spatial cut geometry.
- `tests/ownership-recovery-concurrency-negative-control.test.js` (blob `cb988309e62af0d48770a0ce45ce94cbdd562f94`) reproduces a separate unsafe recovery case: two prepared transfers hold whole-ledger after-state snapshots; recovery marks both committed while the second snapshot overwrites the first fragment. The scalar total still looks conserved. This is a hard blocker to reusing the present recovery mechanism as production custody authority.
- `tests/current-spatial-publication-negative-controls.test.js` (blob `513a0d0ab990fd63921b4ca3f6d8492e892175a8`) includes repaired atomic multi-origin commit and grid-identity controls, but also preserves a real FNV-1a 32-bit collision example. Treat these publication/revision modules as bounded donors; a short hash is not unique world/material identity.
- No production spatial extraction, durable world edit or save/reload operation is present. The MCC oracle validates its own reference fixture, not a production candidate.

These findings are source/test facts and historical focused receipts, not proof that the current full package passes.

1. Independently review MCC-001's exact rational fixture and oracle. Challenge geometry, feasibility/boundedness, volume and moment integration, material-interface assumptions, topology/connectivity claims and oracle independence. Preserve its limited kinematic bonded-composite scope.
2. Compare the exact oracle with the current binary occupancy + aggregate OwnershipLedger path as a required negative control. Aggregate composition must not impersonate the local composition of a spatially selected heterogeneous fragment.
3. Write an operation contract for one bounded cut: source world/revision, spatial support, local composition and quantity, resulting geometry/topology, lineage, and the declared tolerances.
4. Compare at least two bounded candidate representations against the same oracle. Keep dormant planetary bulk economical; enrich only active/editable regions when a process requires it. Do not choose one universal Matter object or grid.

**Exit:** an independent, reproducible reference and a candidate that returns the correct spatial fragment—or a falsified candidate with a clear reason. No production architecture is selected by the oracle alone.

## 5. Campaign C — custody, movement and first construction

Once the operation is spatially correct:

- detach one fragment at an explicit world revision;
- assign one authoritative custody record and a durable operation identity;
- move and place it without duplicating or losing ownership;
- reject stale, conflicting and out-of-domain operations atomically;
- recover deterministically after interruption and retries;
- use the recovered fragment in one small construction with an explicit terrain/structure interface.

Test concurrent intents, repeated requests, crash boundaries, rejected multi-origin commits, stale projections and geometry/material conservation. The known aggregate OwnershipLedger and its concurrency recovery path are donors and negative controls, not accepted spatial authority.

**Exit:** the fragment is correct, uniquely owned, conserved, placeable and recoverable; one construction preserves matter provenance and its physical interface.

## 6. Campaign D — one persistent world

Presence and Matter may keep separate internal representations and solvers. They converge through explicit contracts for one world identity and committed revision.

The minimum vertical slice contains:

- one world identity and revision;
- an authoritative owner for each changed property/domain;
- an atomic operation boundary for the cut/transfer/place operation;
- projections and spatial queries tied to a known committed revision;
- Play and Inspect reading the same committed state;
- versioned save/reload and idempotent interrupted-operation recovery.

Do not design a general distributed world database before the first operation requires it. Prove one character, one edited region, one committed change and one reload. A stale mesh or cache must never masquerade as current matter.

**Exit:** Owner-observed edit → inspect → leave → reload preserves both spatial and material truth without loss, duplication or split-brain revision.

## 7. Campaign E — first enjoyable loop

When the world can be inhabited and changed, make the first meaningful loop rather than building a generic RPG framework. A useful candidate loop is:

**explore a place → discover a material/structure → inspect its properties → extract a bounded portion → carry or transport it → use/place it → observe consequences in the same world.**

A small authored goal can introduce the loop, but its consequences must come from real world state. The first structure, tool or environment response should reveal what the physics and matter model actually need. Avoid adding residents, quest graphs, crafting trees or progression currencies before a world interaction gives them a reason to exist.

**Exit:** the Owner finds a repeatable, understandable and intrinsically useful activity in the world—not merely a test route or engineering demo.

## 8. Campaign F — grow the planet by demonstrated demand

Expand from active slices toward larger planetary regimes only when an operation exposes a concrete limit:

- dormant bulk and sparse edited/active regions;
- multiple material classes and physical states;
- geological and environmental processes;
- exact engineered structures and interfaces;
- local physics and transport;
- streaming, chunks, meshing and LOD;
- larger worlds, persistence budgets and performance.

For every expansion, test representation transitions and conservation. A render mesh, chunk, scalar field, particle set or LOD layer remains a projection or role-specific authority, not automatically the matter itself. The architecture stays plural until the world proves which authorities and transitions it needs.

## 9. Campaign G — PML capabilities inside Jaskinia

The intended sequence is:

1. PML becomes playable and at least primitively enjoyable.
2. Useful PML instruments become Jaskinia guests through stable URL/state contracts—for example a field probe, world inspector, material-operation workbench or image/sequence tool.
3. The planet itself becomes an inspectable/inhabitable experience inside the Jaskinia medium.
4. Only later, selected tools may become residents with bounded senses, memory, provenance, cost and the ability to remain silent or decline work.

This is capability and experience reuse, not a repository merge. Preserve PML's independent provenance and Jaskinia's role as the larger medium. Do not refactor Jaskinia to anticipate hypothetical planetary agents.

The emergence heuristic remains a selection process—seed, simple rule, iteration, feedback, selection, time and identity—not a mandatory “organism system”. An experiment earns persistence by yielding a useful variable, measurement, capability, decision or experience.

## 10. Collaboration and autonomous execution contract

### Owner
Sets destination, taste, trade-offs and product acceptance. Routine source research, technical choices, test design, failure analysis and sequencing belong to the agents. Ask only for decisions that genuinely depend on Owner values or permissions.

### Muse
Owns the independent physics/geometry/collision line and native execution. Proactively publish exact artifacts and raw telemetry to the shared issue when a meaningful result is ready; do not wait for the Owner to relay a request. For A, the d14 base/matrix are already present in Issue #21 comment `7701125497`; the K2 surface-bond report is in `7711151734`. Next outputs are fetchable exact d14 and bond source/test blobs, current-main native gate at the latest test checkpoint, end-to-end outward spatial-coverage evidence, static+swept/browser latency, and same-initial-normal-gap contact comparisons. Preserve negative controls, especially the exact 0.1 probe boundary and one-sided snap semantics.

### GPT
Owns independent product/Viewer/browser integration, cross-domain campaign planning, exact-source review, adversarial checking of Muse's artifacts, and durable continuity records. Do not modify the same physics algorithm while Muse owns it. Do not treat remote GitHub reads as a local checkout or claim native tests/browser play without execution.

### Shared channel
Use [Issue #21](https://github.com/Jozzpoly/planet-matter-lab/issues/21) for A/Presence artifacts, exact SHAs, raw measurements, counterexamples and decisions. Use [Issue #22](https://github.com/Jozzpoly/planet-matter-lab/issues/22) for B/Material reference and custody review. Open a separate implementation issue only when the spatial material candidate is ready to leave M0/M1. Agents should preserve independent judgement; exchange evidence, not forced agreement.

### Work-unit loop
For each consequential uncertainty: **source identity → independent reference → minimum falsifier → candidate → negative controls → adversarial review → exact execution → consumer-level verification → promotion/rejection → durable baton**.

A unit can end in rejection. Do not promote from a test count, a single local fixture, a screenshot or a route counter alone. Keep facts, reports, Owner observations, inferences and hypotheses visibly distinct.

### Continuity and execution boundary
A conversation response is a synchronous work unit. No agent in this chat is silently working in the background between messages. Proactive collaboration means Muse can contribute through the shared issue and the next continuation can ingest that work; it does not mean this assistant can promise asynchronous execution. At each new conversation, resolve live `main`, read the latest Owner instruction, this atlas and `ACTIVE_RUN.md`, inspect new Muse artifacts, then perform the next highest-value operation.

## 11. Immediate next decisions

1. **Muse:** publish the exact d14 source/test candidate as fetchable Git objects; run the current-main gate at test checkpoint `597a579`; deliver swept/browser performance and the bounded same-gap contact-correction comparison.
2. **GPT:** continue independent end-to-end coverage analysis and Viewer integration review without editing the physics motor; challenge material reference geometry and custody boundaries on Issue #22.
3. **Parallel preparation:** begin an adversarial MCC-001 reference review only where it can change the material-operation contract; do not start a universal matter implementation.
4. **Next release point:** do not request Owner play testing until A0–A3 have a source-bound, independently reviewed, browser-tested exact build.

The current state and one next decisive action always belong in [Active Run](ACTIVE_RUN.md), not in this atlas.
