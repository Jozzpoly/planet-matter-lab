# Planet Matter Lab — Project Operating System

**Status:** active operating contract  
**Updated:** 2026-12-13 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`  
**Writable line:** `revival/boot-to-planet-v0`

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
3. [AI_HANDOFF.md](../AI_HANDOFF.md): deep technical continuity and source-level recovery.
4. [Owner Intent](OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md): destination and deliberate incubation runway.
5. [Campaign Wave 001](CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md): workstreams and campaign dependencies.
6. Only the relevant design, source, tests, failure records and donor audit.
7. [AI_PROJECT_MEMORY.md](../AI_PROJECT_MEMORY.md) and older roadmaps as historical orientation, not as the active task queue.

Authority is claim-specific: Owner statements establish goals and acceptance criteria; exact source establishes implementation; exact test output establishes only its tested contract on its exact source/runtime; independent oracles establish only what they independently check; browser observation establishes what the exact served build did; Owner observation/acceptance establishes product experience and acceptance. Documents and capability maps are navigation and claims to verify, not execution receipts.

When records conflict, compare dates, exact commit/checkpoint and scope. Preserve older records as history; never transfer their PASS to newer code.

## 3. Live baseline — 2026-12-13

The latest Owner package receipt and the current build correction are separate checkpoints. Never merge their statuses.

| Item | Observed state |
|---|---|
| Working ref | `revival/boot-to-planet-v0` |
| Current source checkpoint | `980628d7a0bb54b294ee89f307ec1ed0f4f487b8` |
| Current test checkpoint | `980628d7a0bb54b294ee89f307ec1ed0f4f487b8` |
| Current manifest | `pml-build.json` identifies both exact checkpoints |
| Latest completed Owner package | `3e83897425ebe74f80a942d455c6948376fbe1c9` |
| Owner receipt scope | Source/test checkpoint `13d6d44d7ef3c967bc311bf712310490a8defada` |
| Previous native result | `npm test` 442/442; `npm run check` 248 modules; `npm run build` PASS |
| Current checkpoint gate | Pending: build artifact fix + regression test postdate the Owner receipt |
| GitHub Actions | Manual-only; no workflow dispatched |
| Product acceptance | No accepted playable planet |

The receipt is stored at [`evidence/native/2026-12-13-owner-gate.json`](../evidence/native/2026-12-13-owner-gate.json) and links to the [Owner's exact report](https://github.com/Jozzpoly/planet-matter-lab/issues/18#issuecomment-7662803027). It is historical evidence for its exact package and source/test scope; it is not a gate on the newer checkpoint.

### Existing evidence and limits

- **Current build correction:** `scripts/build.mjs` copies `agent-capabilities.json` and the `evidence/` receipts it references into `dist/`; `tests/build-artifact-contract.test.js` runs the build and checks the advertised resource chain, capability map and provenance manifest. This patch is source-present, not yet native-verified.
- **Latest Owner native receipt:** 442/442 tests, 248 JavaScript modules checked and build PASS on package `3e838974` / source-test checkpoint `13d6d44`, Node `v24.16.0`. It does not cover the later build correction.
- **Boundary-normal evidence:** 11/11 focused tests on Node 22.16.0 in an isolated scratch project using exact Git-blob-matched files. The API returns incident stored-trilinear derivatives/normals (2/4/8 at face/edge/vertex); it does not decide contact, support, character-up or gravity.
- **MCC-001 exact reference:** 12/12 cases in a V8 tool-isolate harness against recorded source. Not native `node --test`, a production candidate, a persistence test or independent external review.
- **Negative controls:** committed tests reproduce defects in aggregate material composition, concurrent ownership recovery, spatial publication atomicity/domain membership and 32-bit signatures. Passing a negative control means the detector reproduced the defect, not product acceptance.
- **Browser:** Chrome's connected read-only tab exposes the Owner-local Planet Specimen page: `PML-PLANET-001-PRESENCE-V0`, WebGL2 READY, pawn status AIRBORNE. The connector did not execute input, did not provide an exact served-package SHA and did not verify CAVE-001 or `walkable-room-v1`. Opera can inspect public GitHub pages but rejected the Owner loopback URL. No current Play acceptance is recorded.

## 4. Product and engineering boundaries

The audited tree contained 154 source files, 94 test files, 89 Markdown research documents and 48 files under `src/core/experiments`. This preserves useful research, but the cost of navigation and status reconciliation is now a delivery risk.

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

- `main` is Owner-designated read-only. Never write to it, merge into it or use it as a scratchpad.
- `revival/boot-to-planet-v0` is the only writable synthesis line. Do not create routine branches.
- `research/track-c-c0` is a distinct read-only donor. The live comparison showed 23 commits on the Track-C side absent from `revival`; Track C was 4 ahead / 4 behind `main`. Reconcile by source and evidence, not wholesale merge.
- GitHub reported 21 branch refs and `protected=false` for all of them at audit time, including `main` and `revival`. The read-only rule is not GitHub-enforced. This is a material safety gap. Do not change repository protection settings automatically; decide separately whether to add a `main` ruleset.
- `revival` and `main` were divergent at audit time: 1,234 ahead / 23 behind, merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`. These dated counts are not progress metrics or a merge recommendation.
- There was one open campaign issue (#18) and no open pull requests at audit time.
- GitHub Actions remain `workflow_dispatch`-only. Do not dispatch a run or restore automatic triggers without explicit Owner approval.
- Never force-push, rewrite history, delete branches, merge donor histories or modify repository permissions without explicit authorization.
- Make important application states addressable through validated URLs and expose runtime identity/diagnostics in accessible text. A cloud browser must not be assumed to reach Owner loopback. Opera can inspect public GitHub pages but rejects the Owner's `127.0.0.1` runtime. The connected Chrome surface can read the existing local Planet Specimen accessibility tree, but it is read-only, does not provide a controlled input matrix, and did not expose a source/package SHA. Treat that as a live observation, not a browser receipt.
- The next reusable tooling improvement is one cross-platform browser runner using the existing Node server, ephemeral ports, isolated profiles, explicit software/GPU modes, safe Windows process cleanup, console/network/runtime diagnostics and a machine-readable report with exact source/build identities. It should enhance the direct-link path, not replace it.

## 9. Current priority queue

**Immediate gate — verify the build-artifact correction.** Run `npm test`, `npm run check` and `npm run build` on the exact current package. The last Owner receipt (442/442; 248 modules; build PASS) belongs to the preceding package and must not be inherited.

Then advance three bounded tracks without creating a broad framework:
1. **Delivery infrastructure:** finish the cross-platform Chromium runner and six-state CAVE Inspect matrix. Use the existing Node server, isolated browser profiles, explicit software/GPU modes, renderer identity, console/network diagnostics and machine-readable receipts.
2. **Material continuity:** obtain independent adversarial review of MCC-001's fixture and oracle, then compare at least two bounded spatial-material candidates against its exact reference and the current negative controls.
3. **Presence:** design a rejecting v1 falsifier on the actual CAVE specimen. Keep geometry, gravity, contact, support, character-up and swept finite-body movement distinct; do not extend Presence v0 into the permanent motor.

Converge only when both Presence and material operations can act on the same world identity/revision. Do not select a global representation, build a universal Matter framework, consolidate history or add more research lanes merely to show activity.

## 10. Documentation discipline

- This is the single compact operating pointer. Change it when live branch, source/test checkpoint, active campaign gate, critical risk or operating policy changes.
- `AI_HANDOFF.md` holds detailed technical recovery evidence; do not duplicate this file's whole status block there.
- `AI_PROJECT_MEMORY.md` remains accumulated historical orientation. Campaign Wave 001 remains the campaign strategy. Focused reports keep their original scope, assumptions and dates; correct them with dated addenda, never by erasing negative evidence.
- `agent-capabilities.json` is a machine-readable snapshot, not a live health check. Its current override must point to the exact source/test checkpoint; older receipts remain historical.
- Older charter/vision documents retain scientific constraints, but their old sequencing prose must not outrank newer Owner intent and campaign direction.

The repository should become easier to continue after every meaningful change: one current pointer, exact evidence provenance, preserved failures and fewer repeated status blocks.
