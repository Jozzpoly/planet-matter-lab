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

1. Recover exact branch HEAD, parent, changed files, source/test checkpoints, manifest and relevant receipts. Inspect the local checkout only when it is actually available.
2. Reconstruct the Owner's current intent from the latest direct instructions and [Owner Intent](docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md). Do not turn “continue” into automatic execution of an old checklist.
3. State one consequential unknown and a test that could reject the candidate. Build an independent reference before trusting candidate output.
4. Preserve negative controls. Attack orientation, translation, scale, cell/chunk boundaries, degeneracy, stale work, retry, interruption, concurrency, recovery and persistence where relevant.
5. Obtain independent adversarial review before Owner testing or promotion. A reviewer must be able to reject the design.
6. Verify the exact artifact. Focused tests, native full suite, syntax check, build, browser rendering, controlled interaction, Owner observation and Owner acceptance are separate evidence dimensions.
7. Commit the useful result, tests, raw evidence and a concise decision before changing workstreams. Never leave unique research only in chat, temporary files or a local package.
8. Update this entry only when a live fact, important risk, decision or next decisive gate changes. Keep detailed methods/results in focused reports; do not duplicate the whole state in several files.

## Browser and delivery reality

Direct URLs already restore meaningful view state and are a valuable agent-inspection interface. The connected Chrome tab can read the Owner-local Planet Specimen accessibility tree, but it is read-only and does not provide controlled interaction or a source/package SHA. Opera can inspect public GitHub content but rejects Owner loopback URLs. Do not claim browser acceptance from a DOM/accessibility read.

A further source-level asymmetry is known: `src/planetViewer.js` defines `attachBuildProvenance()`, and the CAVE boot path invokes it, but the Planet Specimen boot path does not. The connected Chrome tab was on Planet Specimen 001 and therefore exposed no source/test SHA. The next coherent delivery should invoke and test the same provenance path in both modes alongside a reusable cross-platform Chromium runner. Do not issue a one-line hotfix that forces a separate Owner package run.

The current browser harnesses are fragmented and Linux-centric: they duplicate CDP/browser/server setup, use fixed ports and Python's static server, force software rendering, and have Unix-biased cleanup. The useful target is one reusable runner built on the existing Node server, ephemeral ports, isolated profiles, explicit software/hardware modes, console/network/runtime diagnostics, screenshots and a machine-readable exact-build receipt.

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
2. [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md) — current controls, evidence, workstreams and priorities.
3. [Owner Intent](docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md) — the destination and broad exploration runway.
4. [Campaign Wave 001](docs/CAMPAIGN_WAVE_001_WORLD_TRUTH_AND_MATERIAL_CONTINUITY.md) — shared world-truth and material-continuity strategy.
5. Only the focused design, source, tests and reports relevant to the chosen question.
6. [Vision Contract](docs/01_VISION_CONTRACT.md) and [Matter Ontology](docs/02_TERMS_AND_ONTOLOGY.md) for invariant requirements and terminology.
7. `AI_HANDOFF.md` is a large historical recovery record with superseded dated blocks. Use it only to retrieve a specific historical investigation; do not use its old “current override” sections as the live task queue.
8. `AI_PROJECT_MEMORY.md` and older roadmaps are historical orientation, not live authority.

**Authority rule:** direct Owner instructions set intent and acceptance. Owner-observed product behavior overrides internal PASS and documentation until the Owner retests and accepts the corrected behavior. Distinguish fact, Owner observation, inference and hypothesis. Never claim access, review, execution or verification that did not occur.
