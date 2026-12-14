# Planet Matter Lab — Project Operating System

**Status:** active operating contract  
**Updated:** 2026-12-14 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`  
**Canonical line:** `main`

This file defines how work is chosen, carried out, challenged and handed forward. It is not a second roadmap or a world architecture. Product direction lives in [Product Roadmap](ROADMAP.md); live execution state lives in [Active Run](ACTIVE_RUN.md).

## 1. Product direction and authority

PML is moving from a research laboratory toward a **game-first, research-supporting planetary world**. The target is one persistent, globally curved 3D planet whose exterior and interior can be inhabited and whose volumetric matter can be spatially altered, moved, reused and preserved. Play and Inspect must observe the same committed world identity and revision.

The [Product Roadmap](ROADMAP.md) defines the proposed capability path toward WORLD-001. It is a strategy, not an Owner-approved fixed implementation specification. New direct Owner instructions or corrections override it.

### Authority order

1. **Latest direct Owner instruction:** highest authority for current intent, permission and requested outcome.
2. **Owner-observed behaviour and explicit acceptance:** authoritative for product experience. If the Owner reports that something fails in actual use, product status remains failed until a later Owner test accepts the correction.
3. **Exact repository source and artifact:** authority for what code, tests, routes and data actually exist at a given commit.
4. **Exact execution receipts:** authority only for the command, source, test set, runtime and environment recorded in that receipt.
5. **Independent references and reviews:** authority only for the assumptions and properties they actually examine.
6. **Browser/runtime observations:** authority only for the exact build, URL, browser and interaction observed.
7. **Roadmaps, status maps, handoffs and summaries:** navigation and claims to verify, never proof of implementation or execution.

When sources disagree, compare their dates, commit identities and scope. Preserve historical evidence; do not silently transfer an old PASS to newer code.

Always distinguish **fact**, **Owner observation**, **measured result**, **inference**, **hypothesis** and **unknown**. Do not claim to have read, downloaded, executed, inspected or verified something unless that actually happened.

## 2. Reading order

For every fresh or resumed run:

1. Latest direct Owner instruction.
2. [Agent Entry](../AGENT_ENTRY.md) — compact project orientation and authority boundaries.
3. This file — stable operating rules and evidence model.
4. [Product Roadmap](ROADMAP.md) — destination, workstreams and capability gates.
5. [Active Run](ACTIVE_RUN.md) — current live state, blockers and next decision.
6. [Owner Intent](OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md) — long-horizon intent and deliberate exploration runway.
7. [Campaign Atlas](CAMPAIGN_ATLAS_2026-12-14.md) — cross-campaign execution sequence; use it for direction, not as the live queue.
8. Only the focused design, source, tests and reports relevant to the selected decision.
10. [Campaign Wave 001](CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md), the Vision Contract and Matter Ontology when needed for deeper constraints.
11. `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` only for targeted historical recovery; never as the live task queue.

Do not read the entire research archive on every continuation. Resolve the specific question, then inspect the smallest complete source/evidence set that can answer it.

## 3. Current technical baseline — resolve live HEAD each run

The canonical branch is `main`; it is the only live branch ref. Do not treat any remembered SHA as current without querying GitHub. Documentation HEAD and executable source/test checkpoint are different concepts.

| Item | Current known fact |
|---|---|
| Repository package | `planet-matter-lab@0.0.16` |
| Required Node | `>=22.12.0` |
| Live docs HEAD | Resolve live `main` on every resume. Documentation-only commits can move HEAD without changing executable source/test checkpoints. |
| Executable source checkpoint | `f4fa47ad7f114931b8a52242f8d17a2817ba44a7` |
| Contract-test checkpoint | `6555c015362b88ac9dd8c233c028eaa0e391593d`; `agent-capabilities.json` and `pml-build.json` identify these distinct source/test checkpoints. |
| Viewer adapter | `GravityAlignedPawnAdapter.js` remains standalone. Its focused test was independently rerun against exact GitHub contents under Node `v22.16.0`: 6/6 PASS plus a scratch 2,000-case frame/camera mapping check. This is not Viewer integration or browser Play. |
| Viewer wiring | `planetViewer.js` still uses legacy `CaveWalkingMotor` for `walkable-room-v1`; `GravityAlignedCapsuleMotor` is not imported. The ramp-v2 profile remains Inspect-only. |
| Static query on canonical `main` | `createTrilinearStaticShapeQuery.js` still defaults to `maxDepth=9` and capsule cover span `radius*0.2`. |
| Muse d14 candidate | Muse reports 17/17 poses in six orientation/phase sets, worst 3,325/50,000 visited sub-boxes and no budget exhaustion; the d14 candidate package is reported as 530/534 tests, 272 check modules PASS and build PASS. This is not independently reproduced. Base commit, exact source/test blobs and raw matrix are unavailable on GitHub (the cited blob SHAs return 404); d14 is not promoted. |
| Spatial query certificate | Full world-space `CLEAR` proof remains under review: outward shape-AABB bounds and world-to-cell/local-fraction coverage remain open; `rangeBoundReview` is still `author-derived-unreviewed`. |
| Surface support | Muse reports clean exterior 97.6% grounded, reconstructed ramp 63.6%, post-exit surface 91.7%; p95 diagnostic gravity-foot ray gaps approach the 0.1 wu probe, with 30/384/90 support transitions. These are not true capsule-normal gaps or independently reproduced measurements; reachability is not stable contact. |
| Latest reported native gate | Muse's d14 candidate: `npm test` 530/534, `npm run check` 272 modules PASS, `npm run build` PASS. Four test failures reportedly remain; the report omits its base SHA, so inclusion of the corrected current-main test contracts is unknown. |
| Current GPT execution | Remote GitHub reads/writes only in this work unit. No local PML checkout/.git; no current native package run, current-build browser Play, deployment or Actions run. |
| Product state | No accepted playable planet, full current-build browser traversal, Owner product acceptance, spatial material edit or durable material save/reload. |
| Material reference/custody baseline | MCC-001 has a 12-case exact rational test oracle (historical 12/12 V8 tool-isolate, not native package validation); its second integration path shares geometric reconstruction. The current ledger misassigns heterogeneous local composition and has a concurrent recovery lost-update negative control. Track [MAT-001 / Issue #22](https://github.com/Jozzpoly/planet-matter-lab/issues/22); no production spatial edit exists. |
| Branch safety | `main` is the sole branch and is reported unprotected; use expected-SHA writes, never force-update or rewrite history. |
| Automation | GitHub Actions are manual-only; do not dispatch or change triggers without explicit Owner permission. |

The previous Owner 443/443 + 249-module receipt applies only to source/test checkpoint `980628d`. Historical focused results at `880bfb6`, `92951d6` and `2368fd5` remain bound to their exact source/test identities. None substitutes for the current package gate. The 12-step ramp motor test in the existing source is not a full route test and uses non-default support/query options; it must not be presented as evidence for the 819-step local report.

## 4. Meaning of “kontynuuj”

A short **“kontynuuj”** is an instruction to resume responsibility for the project, not a receipt and not a command to repeat the previous plan.

On each continuation:

1. Re-read the latest Owner message. Resolve the live GitHub HEAD, parent, changed files, source/test checkpoint and relevant manifest/receipts.
2. Read this operating contract, [Product Roadmap](ROADMAP.md) and [Active Run](ACTIVE_RUN.md). Re-discover the actual checkout, runtime, browser tabs and connector capabilities; session-specific access is never assumed to persist.
3. Re-evaluate what is now most important. The previous “next operation” is a hypothesis, not a command. It may be continued, replaced, narrowed or rejected when new evidence or the Owner's direction makes another operation more valuable.
4. Choose the next operation by this priority:
   - direct Owner request or correction;
   - a blocker that prevents safe progress on a critical product capability;
   - the highest-consequence unresolved uncertainty on the P/M/W path;
   - a small implementation or test that produces a real capability or changes a decision;
   - process/documentation work only when it protects evidence or unblocks the above.
5. Execute the work, including a reasonable alternative path when the first tool or environment path fails. Do not stop at another plan if a safe concrete action is available.
6. Challenge the result, update only the necessary durable records and leave one precise next decision in the baton.

Do not mechanically pursue a stale queue, overfit to the previous assistant message, restart context discovery from zero when the required records are already present, or ask the Owner to repeat known intent. Do not invent extra work merely to keep momentum.

Ask the Owner only for a decision, permission or value trade-off that genuinely belongs to them. Routine technical choices, source inspection, test design, failure analysis and work sequencing are the agent's responsibility.

A response is a synchronous work unit: execution does not continue after it ends. Do not imply background work. Before ending, leave the current state and the next decision in [Active Run](ACTIVE_RUN.md).

## 5. Work-unit design

Every substantial unit must be anchored to a real capability in the roadmap.

Before implementation, record or establish:

- **Capability:** what will become possible in the world, or what consequential false assumption will be removed?
- **Current truth:** exact source, fixture, commit and observations.
- **Unknown:** the decision that cannot yet be made.
- **Candidates:** at least one credible alternative where architecture is at stake.
- **Falsifier:** what result would reject the preferred candidate?
- **Reference:** an independent analytic, exact or separately implemented check.
- **Scope:** explicit non-goals and known approximation.
- **Consumer:** which world operation, runtime path or later decision uses the result.

Prefer a narrow, difficult falsifier over a large suite testing the wrong thing. Build the reference before trusting the candidate. Keep a negative control that demonstrates the failure the work is meant to prevent.

A work unit may end in rejection. A rejected candidate with reproducible evidence is useful progress. A new abstraction, document, test count or commit is not progress by itself.

## 6. Adversarial review and verification

Before promotion, attempt to reject the result.

Relevant attack dimensions include orientation, translation, scale, grid phase/resolution, cell/chunk/feature boundaries, degeneracy, local/global coordinate transforms, thin geometry, stale revisions, retries, interruption, concurrency, persistence and recovery. Select the dimensions that can actually falsify the current operation.

For important numerical or semantic claims:
- do not let the candidate calculate its own expected answer;
- do not call two code paths independent when they share the same critical kernel or assumptions;
- compare against analytic or exact truth where available;
- preserve failing fixtures and regression cases;
- state the limits of each oracle and the scope where it is valid.

A reviewer who did not author the candidate should be able to reject the approach. If no independent agent/tool is actually available, perform a separately reasoned hostile review and label it as self-review, not independent review.

Verification levels are distinct. None implies another:
- source inspection;
- focused test on exact files/blobs;
- complete native test suite;
- static/syntax check;
- production build;
- browser rendering under software or hardware GPU;
- controlled interaction and state restoration;
- Owner observation;
- Owner acceptance.

Do not ask for Owner testing until the exact artifact has passed the available agent-side gates and the adversarial pass. Do not use Owner time to debug an artifact the agent can still verify.

## 7. Evidence vocabulary

| Label | Meaning |
|---|---|
| `SOURCE_PRESENT` | Exact code or route exists at a named commit. |
| `SOURCE_INSPECTED` | Relevant source path and dependencies were read at exact blobs/commit. |
| `FOCUSED_PASS` | Named tests passed on an exact subset and runtime. |
| `NEGATIVE_CONTROL_REPRODUCED` | The known defect was reproduced; this does not accept the subsystem. |
| `FULL_NATIVE_PASS` | Full tests, check and build passed on an exact package. |
| `BROWSER_SOFTWARE_PASS` | Exact build rendered under software rendering. |
| `BROWSER_GPU_PASS` | Exact build rendered on a named hardware renderer. |
| `WORLD_STATE_RELOAD_PASS` | A committed world mutation survived save/reload with the named invariants intact. |
| `OWNER_OBSERVED` | The Owner observed the scoped behaviour. |
| `OWNER_ACCEPTED` | The Owner explicitly accepted the scoped behaviour. |
| `INDEPENDENT_REVIEWED` | A reviewer other than the author challenged the scoped result. |
| `UNRESOLVED` | Evidence is insufficient to classify the result safely. |

Every receipt names the source/test SHA, build/package, command or URL, runtime/browser/environment, result and limitations. A result can have multiple labels only when each has its own evidence.

## 8. Repository, source and automation safety

- `main` is the sole canonical development line. Do not create routine branches or recreate deleted refs.
- Never force-push, rewrite history or delete commits/evidence.
- The branch is currently unprotected. For GitHub data-API writes, re-read live HEAD, construct a reviewable change and update the ref with an expected-SHA lease. If the expected SHA changed, stop and reconcile; never overwrite blindly.
- Group related source, tests and evidence into one reviewable change. Avoid one-file micro-commits and duplicate status documents.
- Do not dispatch GitHub Actions or alter workflow triggers without explicit Owner permission.
- Do not treat a GitHub connector's ability to read/write repository contents as proof that a local checkout, native Node runtime or browser runtime is available. Verify the actual execution path.
- Source code must not be promoted on the strength of prose or an isolated tool harness alone. Run the exact native gate when available. If unavailable, keep the result explicitly unverified rather than claiming success.
- A blocker must be investigated through other legitimate paths before asking the Owner for help. If a capability boundary genuinely remains, state the exact limitation and the smallest external action that would remove it.

## 9. Documentation architecture

Keep a small, non-competing control plane:

| File | Sole responsibility |
|---|---|
| `README.md` | Project landing page, key links and local start instructions. |
| `AGENT_ENTRY.md` | Compact onboarding, destination, safety and reading order. |
| `docs/PROJECT_OPERATING_SYSTEM.md` | Stable collaboration, authority, continuation, evidence and repository rules. |
| `docs/ROADMAP.md` | Product capabilities, workstreams, gates and strategic non-decisions. |
| `docs/ACTIVE_RUN.md` | The one mutable live baton: exact state, current blocker, work in progress and next decisive operation. |
| Focused design/evidence reports | One technical question, its assumptions, fixtures, exact evidence, failures and limitations. |
| `AI_HANDOFF.md`, `AI_PROJECT_MEMORY.md`, dated sessions | Historical recovery sources; not live authority or task queues. |

Update documentation only when it records a durable decision, reproducible result, meaningful correction, changed live state or an actual handoff requirement. Keep raw negative evidence. Do not copy the same status into README, Agent Entry, Operating System, Roadmap and Active Run.

The repository should become easier to continue after every meaningful run: fewer contradictory claims, exact evidence provenance, clearer product capability and less dependence on inaccessible conversation history.
