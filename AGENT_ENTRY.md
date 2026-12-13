# PML — Agent Entry

**This is the first document to read when entering or resuming work.** It is the compact live entry point, not a replacement for the Owner's direction, source code, tests or focused evidence.

## Identity and destination

Build one persistent, globally curved, three-dimensional planet with real volumetric matter. The Owner must eventually be able to inhabit its exterior and interior, encounter different materials and physical states, remove and move actual portions of matter, reshape or reuse them in exact constructions, inspect the same committed changes, leave and return after reload. Play and Inspect are two views of one world identity and revision.

This is not a spherical Minecraft clone, a heightmap planet, a mesh-as-world, or a collection of local scenes connected by coordinate tricks. The implementation is free to evolve; the destination must not be quietly weakened to fit a convenient representation.

## Live repository state — 2026-12-13

- Repository: `Jozzpoly/planet-matter-lab`
- **Canonical working line: `main`**; GitHub currently exposes exactly this one branch ref.
- Current source/test checkpoint: `2368fd55f0fe915f84b8de50ed10bbb10eeba542`.
- Three focused code commits now follow the last Owner package:
  - `880bfb6`: prevalidates all affected origins before a multi-origin revision commit can mutate state.
  - `92951d6`: rejects publication snapshots from outside the declared domain or a different grid resolution.
  - `2368fd5`: extends snapshot/coordinator identity to physical grid scale, phase and coordinate drift across full, partial and revision-aware publication.
- The exact-blob isolated focused suite passed **4/4** on Node.js `v22.16.0` for the two earlier repairs (`880bfb6` and `92951d6`). The newer grid-identity regression was added in `2368fd5` but has **not yet been executed**.
- The current full native gate (`npm test`, `npm run check`, `npm run build`) has **not** been run on `2368fd5`.
- The earlier Owner-tested archive [`cdc17e49`](https://github.com/Jozzpoly/planet-matter-lab/archive/cdc17e49e1fd41c43963e69686c7f2c0999375ce.zip) was created before the `revival/boot-to-planet-v0` branch ref was deleted. Its 443/443 tests and 249-module syntax-check PASS apply only to source/test checkpoint `980628d`; they do **not** cover the three later code commits.
- The separate `npm run build` completion for that earlier archive was not supplied. Current standalone build status is unconfirmed.
- The exact partial report is preserved at [`evidence/native/2026-12-13-owner-partial-gate.json`](evidence/native/2026-12-13-owner-partial-gate.json). The older complete receipt for package `3e838974` / source-test `13d6d44` applies only to that earlier package.
- No current product Play acceptance is recorded.

Resolve live HEAD and these files before any implementation. Documentation commits may advance HEAD without changing the executable source/test checkpoint. Never infer one checkpoint from another.

## What exists — and what it does not prove

**Presence:** Planet Specimen 001 is an explorable research view. Presence v0 is a rough comparator, not accepted movement physics or the permanent motor. Known weaknesses include proxy-based clearance, field-gradient/up coupling, approximate destination correction, absent swept finite-body queries, and weak braking/support.

**Interior:** CAVE-001 radial chamber and the alternate `walkable-room-v1` profile are Inspect research. The alternate profile is experimental; neither is accepted Play, collision authority or editable matter.

**Material:** the current `OwnershipLedger` tracks aggregate composition, not the spatially selected composition of an extracted region. MCC-001 exposes this as a quantified negative control. No accepted spatial cut/lift/place path or durable edited-world save/reload exists.

**Existing subsystem donors:** geometry, feature certificates, chunks, revision authority, publication and ownership mechanisms contain useful bounded ideas. Focused repairs exist for atomic multi-origin revision commits and publication domain/grid identity. The two earlier repairs passed a 4/4 exact-blob isolated harness; the broader scale/phase/drift regression added in `2368fd5` is not yet executed. Unsafe concurrent ownership recovery and the 32-bit hash collision remain open. Passing a negative-control test means the defect was reproduced, not repaired.

**MCC-001:** the independent rational reference/oracle has 12/12 focused cases in a V8 tool-isolate. It is not a native full-package gate, a production candidate, a persistence result or an independent external review.

See [Recovery Baseline](docs/RECOVERY_BASELINE_2026-12-13.md), [Presence v0 source review](docs/PRESENCE_V0_SOURCE_REVIEW_2026-12-11.md), [MCC-001 reference design](docs/MCC_001_REFERENCE_DESIGN_2026-12-10.md), and [existing subsystem donor audit](docs/PML_EXISTING_SUBSYSTEM_DONOR_AUDIT_2026-12-11.md).

## Current strategic shape

Do not choose a universal Matter representation prematurely. Keep the semantic responsibilities distinct: geometry, material quantity/composition, topology/features, custody/lineage, physical regime, world identity/revision, and disposable projections.

Advance two connected workstreams:

1. **Presence:** establish reliable geometry queries, gravity, contact, support, character-up and swept finite-body movement on the actual curved world.
2. **Material continuity:** establish spatial extraction, local composition and quantity, topology/lineage, atomic custody transfer, movement/placement, persistence and recovery.

They converge only when both can operate on the same committed world identity/revision. Research is justified when it changes an important design decision, supplies a falsifier, or unlocks a real world capability — not merely because another experiment can be run.

## Operating contract for every agent

1. Recover exact branch HEAD, parent, changed files, source/test checkpoints, manifest and relevant receipts. Inspect a local checkout only when it is actually available.
2. Reconstruct the Owner's current intent from the latest direct instructions. Latest Owner instruction outranks any remembered queue.
3. Identify the consequential unknown and a falsifier. Build an independent reference before trusting candidate output.
4. Preserve negative controls. Attack orientation, translation, scale, cell/chunk boundaries, degeneracy, stale work, retry, interruption, concurrency, recovery and persistence where relevant.
5. Obtain independent adversarial review before Owner testing or promotion. A reviewer must be able to reject the design.
6. Verify the exact artifact. Focused tests, native full suite, syntax check, build, browser rendering, controlled interaction, Owner observation and Owner acceptance are separate evidence dimensions.
7. Group related work into one reviewable unit. Commit useful implementation, tests and evidence together; avoid micro-commits and duplicate status documents.
8. Keep this entry as the compact bootstrap. Keep stable policy in [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md), current execution state in [Active Run](docs/ACTIVE_RUN.md), and technical evidence in focused reports.

## Continuation contract

When the Owner says **“kontynuuj”** or gives an equivalent continuation instruction, resume the active run. Do not treat it as a receipt, answer only that a message arrived, ask for another prompt, repeat the destination or stop after writing a plan.

Re-read the latest Owner message and [Active Run](docs/ACTIVE_RUN.md), refresh the live repository and tool state, then perform the next useful operation. Continue through investigation, implementation or falsification, verification, adversarial review and a durable checkpoint until one of these conditions is reached: a meaningful result, a genuine external capability boundary, a required Owner decision, or the response execution limit.

A failed path is not a reason to abandon the task. Try another valid way to inspect, test or verify. If the limitation is real, state exactly what could not be done and record the smallest action needed to unblock it. Do not transfer routine technical decisions or known context back to the Owner.

The baton is one mutable file. Update it at meaningful milestones with exact identities, evidence and limits, current blockers and one next decisive operation. Do not copy the same live status into README, AI_HANDOFF, AI_PROJECT_MEMORY and multiple dated reports.

## Browser and delivery reality

Direct URLs that expose validated state and readable diagnostics are valuable agent-inspection interfaces. Browser reachability is session-specific: re-enumerate available tabs and capabilities on every run, then test the exact route before claiming access.

The connected Chrome Browser surface currently provides tab listing and read-only tab context; it is not a controlled input or arbitrary JavaScript-evaluation channel. The Opera connector provides tab listing, public navigation, accessibility-tree inspection and screenshots, but may reject loopback/private-network addresses. Previous local-browser success or an old environment report is not proof of current access. Record the exact result in [Active Run](docs/ACTIVE_RUN.md). Never claim browser acceptance from an accessibility read alone.

A source-level asymmetry remains: `src/planetViewer.js` defines `attachBuildProvenance()`, and the CAVE boot path invokes it, but the Planet Specimen boot path does not. This needs a tested, source-bound correction in both modes; do not issue a one-line hotfix that forces a separate Owner package run.

The current browser harnesses are fragmented and Linux-centric: they duplicate CDP/browser/server setup, use fixed ports and Python's static server, force software rendering, and have Unix-biased cleanup. The eventual reusable runner should use the existing Node server, ephemeral ports, isolated profiles, explicit software/hardware modes, console/network/runtime diagnostics, screenshots and a machine-readable exact-build receipt. This is a tooling target, not a reason to stop useful direct-link inspection.

## Repository safety

- `main` is the **sole canonical development line**. All new PML work goes directly to `main`.
- The `revival/boot-to-planet-v0` ref was removed after integration. Its history remains in `main` ancestry; do not recreate it.
- The deleted `research/track-c-c0` history is preserved as an ancestor of the active line through commit `bd413f90079f0ff274f9d47164aa819a73025b81`; its application shell was not copied into the current tree.
- The latest GitHub branch list contains exactly one ref: `main`. No routine or experiment branches are to be created.
- GitHub returned no repository rulesets and the sole `main` ref reported `protected=false`; `main` is canonical by policy but is not protected by GitHub enforcement.
- GitHub Actions remain manual-only (`workflow_dispatch`). Do not dispatch or change triggers without explicit approval.
- Do not force-push, rewrite history, or delete evidence. No new branch without explicit Owner approval.

## Repository simplification

Repository branch policy has been simplified: `main` is canonical and receives all new work. The previous branch-consolidation ledger and housekeeping branch inventory are historical records of a cleanup plan that was superseded by the Owner's explicit decision to use `main`. Do not run `prepare-branch-delete.ps1` or recreate deleted research branches.

## Reading order

1. Latest direct Owner instruction.
2. This `AGENT_ENTRY.md` — compact bootstrap and authority boundaries.
3. [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md) — stable execution policy, evidence model and safety rules.
4. [Active Run](docs/ACTIVE_RUN.md) — the one mutable baton for current progress and the next decisive operation.
5. [Owner Intent](docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md) — long-horizon intent and exploration principles.
6. [Campaign Wave 001](docs/CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md) — strategic workstreams and dependencies.
7. Only the focused design, source, tests and reports relevant to the chosen question.
8. [Vision Contract](docs/01_VISION_CONTRACT.md) and [Matter Ontology](docs/02_TERMS_AND_ONTOLOGY.md) for invariant requirements and terminology.
9. `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` are historical recovery/orientation sources. Use them only for targeted historical retrieval, never as the live task queue.

**Authority rule:** direct Owner instructions set intent and acceptance. Owner-observed product behavior overrides internal PASS and documentation until the Owner retests and accepts the corrected behavior. Distinguish fact, Owner observation, inference and hypothesis. Never claim access, review, execution or verification that did not occur.
