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
1. Latest direct Owner instructions.
2. This file: live operating state, workflow, risks and next gate.
3. [Agent Entry](../AGENT_ENTRY.md): concise live context, evidence boundaries and continuation protocol.
4. [Owner Intent](OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md): destination and deliberate incubation runway.
5. [Campaign Wave 001](CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md): workstreams and dependencies.
6. Only the relevant design, source, tests, failure records and donor audit.
7. [AI_HANDOFF.md](../AI_HANDOFF.md) and [AI_PROJECT_MEMORY.md](../AI_PROJECT_MEMORY.md) only as historical recovery material.


Authority is claim-specific: Owner statements establish goals and acceptance criteria; exact source establishes implementation; exact test output establishes only its tested contract on its exact source/runtime; independent oracles establish only what they independently check; browser observation establishes what the exact served build did; Owner observation/acceptance establishes product experience and acceptance. Documents and capability maps are navigation and claims to verify, not execution receipts.

When records conflict, compare dates, exact commit/checkpoint and scope. Preserve older records as history; never transfer their PASS to newer code.

## 3. Live baseline — 2026-12-13

The latest Owner package receipt and the build-artifact correction are separate checkpoints. The receipt was produced on the former `revival` ref; its executable source/test tree is now an ancestor of the single live `main` branch. Never merge receipt scopes.

| Item | Observed state |
|---|---|
| Working ref | `main` (only live branch ref) |
| Pre-repair `main` HEAD | `edaba841167c699c783f7d67de64eac237f6828b` |
| Executable source checkpoint | `980628d7a0bb54b294ee89f307ec1ed0f4f487b8` |
| Executable test checkpoint | `980628d7a0bb54b294ee89f307ec1ed0f4f487b8` |
| Checkpoint relation | Source/test checkpoint is an ancestor of `main`; no `src/` or `tests/` paths changed after it through pre-repair HEAD |
| Latest Owner-tested archive | `cdc17e49e1fd41c43963e69686c7f2c0999375ce` (created on the now-deleted `revival` ref before integration) |
| Latest Owner partial result | 443/443 tests PASS; `npm run check` reports 249 modules PASS |
| Separate build result | `npm run build` was invoked, but final completion output was not supplied; **unconfirmed** |
| Previous complete Owner receipt | Package `3e838974`; 442/442 tests, 248 modules and build PASS (source/test `13d6d44`) — historical scope only |
| GitHub Actions | Manual-only (`workflow_dispatch`); no workflow dispatched for this repair |
| Product acceptance | No accepted playable planet |

The partial receipt is stored at [`evidence/native/2026-12-13-owner-partial-gate.json`](../evidence/native/2026-12-13-owner-partial-gate.json) and links to the [Owner's exact report](https://github.com/Jozzpoly/planet-matter-lab/issues/18#issuecomment-7663217592). The previous complete receipt is [`evidence/native/2026-12-13-owner-gate.json`](../evidence/native/2026-12-13-owner-gate.json). Each remains bound to its exact package and source/test scope.

### Existing evidence and limits

- **Latest Owner package run:** exact archive `cdc17e49` / source-test checkpoint `980628`; the Owner reported 443/443 tests PASS and `npm run check` PASS for 249 JavaScript modules. The archive was created on the former `revival` branch before integration. `980628` is an ancestor of current `main`, and `src/` plus `tests/` are unchanged between that checkpoint and pre-repair `main` HEAD. The result is applicable to the current executable source/test tree, but it is not a separately executed package on `main`. The immutable partial report is `evidence/native/2026-12-13-owner-partial-gate.json`. The separate `npm run build` completion remains unconfirmed.
- **Build correction exercised inside the suite:** `tests/build-artifact-contract.test.js` invokes `scripts/build.mjs` and verifies `dist/index.html`, the agent capability map, build manifest, Planet Viewer and the receipt referenced by the map. This contract passed as part of 443/443. It is not a substitute for recording the separate build command's completion.
- **Previous complete Owner receipt:** package `3e838974` / source-test `13d6d44`, Node `v24.16.0`, 442/442 tests, 248 modules and standalone build PASS. It is valid only for that earlier package.
- **Boundary-normal evidence:** 11/11 focused tests on Node 22.16.0 in an isolated scratch project using exact Git-blob-matched files. The API returns incident stored-trilinear derivatives/normals (2/4/8 at face/edge/vertex); it does not decide contact, support, character-up or gravity.
- **MCC-001 exact reference:** 12/12 cases in a V8 tool-isolate harness against recorded source. Not native `node --test`, a production candidate, a persistence test or independent external review.
- **Negative controls:** committed tests reproduce defects in aggregate material composition, concurrent ownership recovery, spatial publication atomicity/domain membership and 32-bit signatures. Passing a negative control means the detector reproduced the defect, not product acceptance.
- **Browser:** Chrome's connected read-only tab exposes the Owner-local Planet Specimen page: `PML-PLANET-001-PRESENCE-V0`, WebGL2 READY, pawn status AIRBORNE. The connector did not execute input, did not provide an exact served-package SHA and did not verify CAVE-001 or `walkable-room-v1`. Opera can inspect public GitHub pages but rejected the Owner loopback URL. No current Play acceptance is recorded.

## 4. Product and engineering boundaries

The pre-repair tree contains 410 tracked files: 134 under `src/`, 95 under `tests/`, 93 under `docs/`, and 27 under `scripts/`, plus root entrypoints, manifests, evidence and results. These are inventory counts, not a cleanup target. The large corpus preserves useful research; the risk is not file count by itself, but repeated and outdated status summaries. `AI_HANDOFF.md` is about 139 kB, has 95 headings and several dated sections still labelled “CURRENT OVERRIDE”. A short [Agent Entry](../AGENT_ENTRY.md) now defines the live reading order; the old handoff must be treated as historical evidence, not the current task queue.

Current limits:
- Default radial CAVE-001 is a small blind chamber with one entrance, not a natural cave network or through-planet passage. `walkable-room-v1` is experimental Inspect, not Play, collision authority or Owner-accepted.
- Presence v0 is a historical comparator. Its spherical proxy, field-gradient/up coupling, approximate destination correction, absent swept finite-body query and weak braking/support policy must not become the permanent motor.
- `OwnershipLedger` stores aggregate batch composition. A spatially heterogeneous cut cannot inherit the batch-average composition and remain materially correct. Its concurrent recovery semantics also reproduce a lost-fragment defect.
- The current binary occupancy field and `PlanetWorldQuery` do not supply local material identity, composition or spatial custody.
- The full publication coordinator has reproduced foreign-domain acceptance; multi-origin revision updates have reproduced non-atomic mutation; FNV-1a 32-bit has a demonstrated collision. Do not promote these as integrity or transaction guarantees.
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

## 6. Evidence labels — separate dimensions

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

## 7. Workstream-specific next questions

**Presence:** keep geometry evidence, gravity model, contact normal, support classification, character-up policy and finite-body motion separate. The one-sided normal API is an input to boundary analysis, not a motor policy. Next high-information questions are CAVE rounded-box/union ties, passage capsule junctions, host/CAVE feature intersections and source-feature provenance there. Only after query semantics survive should work move to continuous finite-body sweep, stable support, gravity and braking. Do not begin by polishing Presence v0.

**Material continuity:** MCC-001 is the first bounded falsifier for a spatially selected heterogeneous cut. Its reference assumes a kinematic bonded composite; it does not prove fracture mechanics, dynamic lifting, granular behavior, planet-scale storage or persistence. Independently challenge its oracle and geometry/material/bonding assumptions before promoting a production candidate. Then compare a minimal candidate against exact measures, composition, topology, partition invariance and failure/recovery cases. Do not reuse the aggregate ledger as spatial custody authority.

**Convergence:** do not force either workstream to own a speculative universal kernel. Converge only when each can express the same world identity/revision and both can observe one committed operation. A render mesh, collision proxy or Inspect panel must not become a second world.

## 8. Branch, browser and automation safety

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

## 9. Current priority queue

**Current package evidence:** the Owner has run exact archive `cdc17e49` / source-test checkpoint `980628`: 443/443 tests and 249-module syntax check passed. That source/test checkpoint is an ancestor of current `main`, and no `src/` or `tests/` files changed through pre-repair HEAD. The separate `npm run build` completion is unconfirmed. Do not repeat the full test/check suite just to refresh branch metadata; resolve the missing build receipt or run a new exact package gate when source/tests change.

The next source delivery should be one coherent batch, not a series of hotfix packages:
1. **Agent/browser continuity:** actually invoke the existing build-provenance attachment in Planet Viewer; display and test exact source/test SHA for both Planet and CAVE views; consolidate the fragmented CDP scripts into a cross-platform Chromium runner using the existing Node server, ephemeral ports, isolated profiles, explicit software and hardware modes, diagnostics and exact-build receipts. Then run the six-state CAVE Inspect matrix.
2. **Material continuity:** obtain independent adversarial review of MCC-001's fixture and oracle; then compare at least two bounded spatial-material candidates against the exact reference and the existing negative controls.
3. **Presence:** design a rejecting v1 falsifier on the actual CAVE specimen. Keep geometry, gravity, contact, support, character-up and swept finite-body movement distinct; do not extend Presence v0 into the permanent motor.

Converge only when Presence and material operations can act on the same world identity/revision. Do not select a global representation, build a universal Matter framework or add research lanes merely to show activity.

## 10. Documentation discipline

- This is the single compact operating pointer. Change it when live branch, source/test checkpoint, active campaign gate, critical risk or operating policy changes.
- [AGENT_ENTRY.md](../AGENT_ENTRY.md) is the default entry point for every fresh/resumed agent session. This file remains the compact live control plane. `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` are historical recovery sources; do not treat their dated next-action blocks as live authority.
- `AI_PROJECT_MEMORY.md` remains accumulated historical orientation. Campaign Wave 001 remains the campaign strategy. Focused reports keep their original scope, assumptions and dates; correct them with dated addenda, never by erasing negative evidence.
- `agent-capabilities.json` is a machine-readable snapshot, not a live health check. Its current override must point to the exact source/test checkpoint; older receipts remain historical.
- Older charter/vision documents retain scientific constraints, but their old sequencing prose must not outrank newer Owner intent and campaign direction.

The repository should become easier to continue after every meaningful change: one current pointer, exact evidence provenance, preserved failures and fewer repeated status blocks.
