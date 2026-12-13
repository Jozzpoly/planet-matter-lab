# Planet Matter Lab — Project Operating System

**Status:** active operating contract  
**Updated:** 2026-12-13 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`  
**Canonical working line:** `main`

This is the compact control plane for orienting, deciding, implementing, verifying and handing work to the next agent. It is not a new world architecture, a universal Matter design or a replacement for technical evidence records.

## 1. Destination

Build one persistent, globally curved planet that can be inhabited and physically changed. Exterior and interior belong to the same world. Play and Inspect are views of the same committed world identity and revision.

The meaningful convergence milestone is one continuous place where the Owner can stand and move, reach a real material region, detach a finite amount, move and place it, inspect the same committed change, leave, reload and find the consequences intact.

Two workstreams advance in parallel:
- **Presence:** planetary exterior, continuous interior access, finite-body clearance, contact/support, honest gravity, controllable movement and braking.
- **Material continuity:** spatial extraction, local composition and quantity, topology/lineage, safe custody transfer, movement/placement, persistence and recovery.

Do not force a false choice between research-first and game-first. Every research unit must unlock a world capability or protect the project from a consequential false assumption. The workstreams converge at a shared world identity/revision; their evidence is not interchangeable.

## 2. Reading order and authority

For a fresh or resumed session:
1. Latest direct Owner instruction.
2. [Agent Entry](../AGENT_ENTRY.md): compact bootstrap, authority boundaries and continuation semantics.
3. This file: stable execution policy, evidence model, strategic workstreams and repository safety.
4. [Active Run](ACTIVE_RUN.md): the one mutable baton for current execution state and next decisive operation.
5. [Owner Intent](OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md): long-horizon intent and exploration principles.
6. [Campaign Wave 001](CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md): workstreams and dependencies.
7. Only the relevant design, source, tests, failure records and donor audit.
8. [AI_HANDOFF.md](../AI_HANDOFF.md) and [AI_PROJECT_MEMORY.md](../AI_PROJECT_MEMORY.md) only as historical recovery material.

Authority is claim-specific: Owner statements establish goals and acceptance criteria; exact source establishes implementation; exact test output establishes only its tested contract on its exact source/runtime; independent oracles establish only what they independently check; browser observation establishes what the exact served build did; Owner observation/acceptance establishes product experience and acceptance. Documents and capability maps are navigation and claims to verify, not execution receipts.

When records conflict, compare dates, exact commit/checkpoint and scope. Preserve older records as history; never transfer their PASS to newer code.

## 3. Live baseline — 2026-12-13

Current canonical branch is `main`. The last Owner package is a historical baseline, not evidence for the three source/test repair commits now present on main.

| Item | Observed state |
|---|---|
| Working ref | `main` (only live branch ref) |
| Current main HEAD | `2368fd55f0fe915f84b8de50ed10bbb10eeba542` |
| Current source/test checkpoint | `2368fd55f0fe915f84b8de50ed10bbb10eeba542` |
| Last Owner-tested source/test checkpoint | `980628d7a0bb54b294ee89f307ec1ed0f4f487b8` |
| Last Owner package | `cdc17e49e1fd41c43963e69686c7f2c0999375ce` (created before the old `revival` ref was deleted) |
| Historical Owner test/check | 443/443 tests PASS; 249 JavaScript modules checked PASS at `980628d` |
| Earlier focused regression evidence | 4/4 PASS on exact Git blobs in isolated Node.js v22.16.0 harness for `880bfb6` and `92951d6` |
| Latest grid-identity regression | Added in `2368fd5`; not yet executed |
| Current full native gate | Not run after source/test commits `880bfb6`, `92951d6` and `2368fd5` |
| Current standalone build | Not run / unconfirmed on current main |
| GitHub Actions | Manual-only (`workflow_dispatch`); no workflow dispatched |
| Product acceptance | No accepted playable planet |

The old Owner receipt does not cover the current source/test checkpoint. The earlier two repairs have a narrow exact-blob test receipt; the newest grid-identity regression remains unexecuted. Do not promote either result to a full native gate.

### Existing evidence and limits

- **Atomic revision commit:** `ChunkSemanticAuthority.commit()` now validates every affected origin before mutating revisions, accepted snapshots or tickets. Regression proves rejected commits leave the entire prior state untouched and a pending work ticket remains current.
- **Publication domain and grid transform:** commit `92951d6` rejects origins outside the declared domain and foreign grid dimensions. Commit `2368fd5` adds `gridIdentity` to `ChunkSnapshot` and requires an explicit expected grid identity in full, partial and revision-aware publication. The identity covers global/chunk dimensions, cell size, offset fractions and coordinate drift.
- **Focused evidence:** the earlier revision/publication fixes passed 4/4 on exact Git blobs in an isolated local harness. The additional scale/phase/drift regressions added by `2368fd5` have not yet been executed. None of this is `npm test`, `npm run check`, `npm run build`, browser validation or Owner acceptance.
- **Remaining negative controls:** concurrent OwnershipLedger recovery can lose a fragment; the aggregate ownership ledger cannot represent spatially local composition; FNV-1a 32-bit has demonstrated collisions; binary occupancy has no spatial material or feature identity.
- **Presence:** the old Chrome accessibility-tree observation was read-only and not source-bound. No Play acceptance is recorded.

## 4. Product and engineering boundaries

The pre-repair tree contains 410 tracked files: 134 under `src/`, 95 under `tests/`, 93 under `docs/`, and 27 under `scripts/`, plus root entrypoints, manifests, evidence and results. These are inventory counts, not a cleanup target. The large corpus preserves useful research; the risk is not file count by itself, but repeated and outdated status summaries. `AI_HANDOFF.md` is about 139 kB, has 95 headings and several dated sections still labelled “CURRENT OVERRIDE”. A short [Agent Entry](../AGENT_ENTRY.md) now defines the live reading order; the old handoff must be treated as historical evidence, not the current task queue.

Current limits:
- Default radial CAVE-001 is a small blind chamber with one entrance, not a natural cave network or through-planet passage. `walkable-room-v1` is experimental Inspect, not Play, collision authority or Owner-accepted.
- Presence v0 is a historical comparator. Its spherical proxy, field-gradient/up coupling, approximate destination correction, absent swept finite-body query and weak braking/support policy must not become the permanent motor.
- `OwnershipLedger` stores aggregate batch composition. A spatially heterogeneous cut cannot inherit the batch-average composition and remain materially correct. Its concurrent recovery semantics also reproduce a lost-fragment defect.
- The current binary occupancy field and `PlanetWorldQuery` do not supply local material identity, composition or spatial custody.
- Earlier negative controls reproduced foreign-domain acceptance and non-atomic multi-origin mutation; focused repairs now exist in `880bfb6`, `92951d6` and `2368fd5`. The newest grid-identity extension still needs regression execution and a full native gate. FNV-1a 32-bit retains a demonstrated collision and is not an integrity-grade content identity.
- There is no accepted end-to-end spatial cut/lift/place path, durable material persistence/reload, construction system or shared persistent Play/Inspect authority.

Do not solve these gaps by inventing one universal `Matter` object. Keep geometry, material measure/composition, topology/features, custody/lineage, physical regime, world revision and derived projections distinct. Assign one authoritative owner per fact and domain, not one class for every fact.

## 5. Iteration protocol

Every substantial work unit follows this loop:
1. **Recover:** resolve branch HEAD, parent, changed files, `pml-build.json`, exact source/test checkpoints and relevant evidence. Inspect local work only when a real checkout is available.
2. **Choose one decision:** name the world capability at stake, blocking unknown, candidate and result that would reject it.
3. **Build the reference first:** define analytic/exact truth or an independent implementation; record assumptions and non-goals. Do not use the candidate as its own oracle.
4. **Preserve a negative control:** reproduce the current failure or information loss before claiming a repair. Label a passing defect detector as a negative control.
5. **Implement the smallest useful slice:** add no general framework until a second real consumer requires it. Keep experiment fixtures and test oracles separate from production authority.
6. **Attack it:** vary orientation, translation, grid phase and resolution; cross chunk/cell/feature boundaries; test degeneracy, stale work, retries, interruption, concurrency, domain edges and persistence where relevant.
7. **Independent rejection pass:** a reviewer who did not author the candidate tries to break assumptions, oracle, test independence and interpretation. Consequential review must be allowed to reject the design.
8. **Verify the exact artifact:** focused tests, full native tests, check, build, browser software rendering, hardware/GPU rendering, Owner observation and Owner acceptance are separate receipts. Bind each to exact source/test SHA, runtime, command, environment and result.
9. **Promote carefully:** no old PASS is inherited by a new commit. Do not request Owner testing before obvious defects, adversarial review and the exact native package gate are addressed.
10. **Leave a clean baton:** update the relevant technical record and this control plane only when live state or next gate changes. Record exact commit, changed paths, command/result, limits and next falsifiable question. Do not paste chat transcripts or duplicate a long status block into several documents.

A meaningful iteration ends with a corrected capability, reproducible falsifier, measured result or decision that reduces uncertainty. More files, tests, abstractions or commits are not success criteria.

## 6. Long-run continuation and checkpoint contract

A continuation instruction resumes the current run. It is not a request to acknowledge receipt, restate the goal or ask the Owner for another prompt. The active baton is `docs/ACTIVE_RUN.md`.

For each substantial run:
1. Re-read the latest Owner instruction, the baton and the live repository HEAD. Re-discover the available tools, checkout, runtime and browser reachability; never inherit these from an old session report.
2. Select the next highest-value operation that serves the current Owner intent. Roadmaps are candidate queues, not automatic commands. Keep the product direction intact while choosing one tractable work unit.
3. Execute rather than stopping at a plan when a safe path exists. A blocked tool call should trigger another valid evidence path, not an automatic stop.
4. Checkpoint after meaningful discovery, before a consequential write, after implementation and verification, and before ending a response. Avoid status chatter for every minor action.
5. Each checkpoint records: repository HEAD and source/test checkpoint; changed paths; exact commands/runtime/environment; results and evidence class; independent review status; known failures; current blocker; and one next decisive operation.
6. Keep every result bound to its exact artifact. Do not transfer a PASS from an earlier commit, browser build, platform or runtime. Source inspection, V8-isolate tests, native Node tests, syntax check, build, browser rendering, controlled interaction and Owner acceptance are separate.
7. Group related work into one reviewable change. Avoid one-line commits and splitting related files merely because an editing tool makes it convenient. For GitHub data-API writes, re-read branch HEAD and use an expected-SHA lease; never force-update the canonical ref.
8. Do not ask the Owner to repeat known intent or make routine technical decisions. Ask only when a real product-value trade-off or permission is uniquely theirs. Before Owner testing, complete agent-side review and the exact native gate where execution is available.

A long run is a sequence of deliberate, synchronous work units across response turns. The assistant cannot keep executing after a response ends or promise background completion. When a response must end, the baton must make the next continuation unambiguous. The active baton is the sole mutable run-state record; technical reports preserve durable evidence, while dated session records are historical. Do not copy the same live status into several documents.

## 7. Evidence labels — separate dimensions

| Label | Proves | Does not prove |
|---|---|---|
| `SOURCE_PRESENT` | Exact code or route exists at a commit | It executes correctly |
| `FOCUSED_PASS` | Named tests passed on an exact subset/runtime | Whole-repository consistency |
| `FULL_NATIVE_PASS` | Full tests + check + build passed on an exact package | Browser rendering or Owner experience |
| `BROWSER_SOFTWARE_PASS` | Exact browser path rendered under software rendering | Hardware GPU correctness |
| `BROWSER_GPU_PASS` | Exact browser path rendered on a named hardware renderer | Product acceptance |
| `OWNER_OBSERVED` | Owner saw the exact behavior | Acceptance of broader product |
| `OWNER_ACCEPTED` | Owner accepted the scoped behavior | Unrelated features or future revisions |
| `INDEPENDENT_REVIEWED` | A non-author challenged scope and evidence | Future implementation correctness |

A result can hold several labels, but each requires its own receipt. A test of a known defect should say `NEGATIVE_CONTROL_REPRODUCED`, not product PASS.

## 8. Workstream-specific next questions

**Presence:** keep geometry evidence, gravity model, contact normal, support classification, character-up policy and finite-body motion separate. The one-sided normal API is an input to boundary analysis, not a motor policy. Next high-information questions are CAVE rounded-box/union ties, passage capsule junctions, host/CAVE feature intersections and source-feature provenance there. Only after query semantics survive should work move to continuous finite-body sweep, stable support, gravity and braking. Do not begin by polishing Presence v0.

**Material continuity:** MCC-001 is the first bounded falsifier for a spatially selected heterogeneous cut. Its reference assumes a kinematic bonded composite; it does not prove fracture mechanics, dynamic lifting, granular behavior, planet-scale storage or persistence. Independently challenge its oracle and geometry/material/bonding assumptions before promoting a production candidate. Then compare a minimal candidate against exact measures, composition, topology, partition invariance and failure/recovery cases. Do not reuse the aggregate ledger as spatial custody authority.

**Convergence:** do not force either workstream to own a speculative universal kernel. Converge only when each can express the same world identity/revision and both can observe one committed operation. A render mesh, collision proxy or Inspect panel must not become a second world.

## 9. Branch, browser and automation safety

The live GitHub branch inventory contains exactly one ref: `main`. The `revival/boot-to-planet-v0` and `research/track-c-c0` refs have been deleted. Their reachable commit histories remain in `main` ancestry; do not recreate them merely to restore old names.

- `main` is the sole canonical development line. New PML changes belong on `main`, unless the Owner explicitly changes this policy.
- The former `revival/boot-to-planet-v0` synthesis line contains the Owner-tested archive commit `cdc17e49e1fd41c43963e69686c7f2c0999375ce` and source/test checkpoint `980628d7a0bb54b294ee89f307ec1ed0f4f487b8`, both reachable from `main`.
- Track C tip `bd413f90079f0ff274f9d47164aa819a73025b81` is an ancestor of `main`. Its separate donor application was not copied wholesale into the active tree.
- The former 18-ref DELETE/rename script and three-branch topology are historical. `scripts/prepare-branch-delete.ps1` must not be run.
- GitHub reports `main` as `protected=false`; the previous live ruleset inventory was empty. The canonical-main policy is therefore **not technically enforced** by branch protection. This audit session has not changed repository settings.
- GitHub Actions remain manual-only (`workflow_dispatch`). Do not dispatch or change triggers without explicit Owner approval.
- The former campaign Issue #18 contains old branch and package state in its body and comments. Treat its dated records as historical wherever they conflict with this live control plane.
- Make important application states addressable through validated URLs and expose runtime identity/diagnostics in accessible text. A cloud browser must not be assumed to reach Owner loopback. Opera can inspect public GitHub pages but rejects the Owner's `127.0.0.1` runtime. The connected Chrome surface can read the existing local Planet Specimen accessibility tree, but it is read-only, does not provide a controlled input matrix, and did not expose a source/package SHA. Treat this as a live observation, not a browser receipt.
- The next reusable tooling improvement is one cross-platform browser runner using the existing Node server, ephemeral ports, isolated profiles, explicit software/GPU modes, safe Windows process cleanup, console/network/runtime diagnostics and a machine-readable report with exact source/build identities. It should enhance the direct-link path, not replace it.

## 10. Current priority queue

**Current native gate:** the Owner's prior 443/443 + 249-module result belongs to source/test checkpoint `980628d`. The current `main` source/test checkpoint is `2368fd5` after three code/test repair commits. The earlier 4/4 exact-blob isolated regression result covers only the first two repairs; the grid-identity regression added in `2368fd5` remains unexecuted. Full native tests, syntax check and standalone build have not been run on this tree.

**Default order, subject to the latest Owner instruction and [Active Run](ACTIVE_RUN.md):**
1. **Reconcile the capability-map test contract.** `tests/agent-capabilities.test.js` still expects the deleted `revival/boot-to-planet-v0` branch, `read-only` policy and `Never write to main.`, while `agent-capabilities.json` and `pml-build.json` identify `main` / `canonical-writable`. This is a statically confirmed source/test mismatch; the native test has not been run in the current environment.
2. **Verify the repaired exact package:** run `npm test`, `npm run check` and `npm run build` on the exact new source/test checkpoint. Do not transfer a prior Owner PASS or the earlier focused harness.
3. **Ownership recovery:** audit the concurrent `OwnershipLedger` lost-fragment failure and define a replay-safe transaction contract.
4. **Spatial material meaning:** audit local composition, quantity, topology and lineage for spatial extraction. Do not extend the aggregate ledger beyond its model.
5. **Donor recovery:** compare Tournament 0 and Track C claim-by-claim against current mechanisms; do not bulk-restore either application.
6. **Browser provenance and product return:** repair exact source/build identity in both Planet and CAVE modes, improve reusable browser verification, then select the smallest inhabited/edited world slice joining Presence and material continuity.

This is a ranked default queue derived from current evidence, not an instruction to ignore a newer Owner priority or blindly execute an old checklist.

## 11. Documentation discipline

- This is the single compact operating pointer. Change it when live branch, source/test checkpoint, active campaign gate, critical risk or operating policy changes.
- [AGENT_ENTRY.md](../AGENT_ENTRY.md) is the default entry point for every fresh/resumed agent session. This file remains the compact live control plane. `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` are historical recovery sources; do not treat their dated next-action blocks as live authority.
- `AI_PROJECT_MEMORY.md` remains accumulated historical orientation. Campaign Wave 001 remains the campaign strategy. Focused reports keep their original scope, assumptions and dates; correct them with dated addenda, never by erasing negative evidence.
- `agent-capabilities.json` is a machine-readable snapshot, not a live health check. Its current override must point to the exact source/test checkpoint; older receipts remain historical.
- Older charter/vision documents retain scientific constraints, but their old sequencing prose must not outrank newer Owner intent and campaign direction.

The repository should become easier to continue after every meaningful change: one current pointer, exact evidence provenance, preserved failures and fewer repeated status blocks.
