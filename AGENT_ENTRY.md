# PML — Agent Entry

**This is the first document to read when entering or resuming work.** It is the compact entry point, not a replacement for the Owner's direction, source code, tests or focused evidence.

## Identity and destination

Build one persistent, globally curved, three-dimensional planet with real volumetric matter. The Owner must eventually be able to inhabit its exterior and interior, experience scale, curvature, gravity, light and environment, remove and move actual portions of matter, reshape or reuse them in exact constructions, inspect the same committed changes, leave and return after reload. Play and Inspect are two views of one world identity and revision.

This is not a spherical Minecraft clone, a heightmap planet, a mesh-as-world, or a collection of local scenes connected by coordinate tricks. The implementation is free to evolve; the destination must not be quietly weakened to fit a convenient representation.

## Live repository state — 2026-12-14

- Repository: `Jozzpoly/planet-matter-lab`; canonical branch: `main`; it is still the only branch ref.
- Documentation-only commits move `main` without changing the executable source/test checkpoints. Resolve the live HEAD on every resume; never hard-code a remembered docs HEAD.
- Current executable source checkpoint: `f4fa47ad7f114931b8a52242f8d17a2817ba44a7`; current test checkpoint: `202fd49e0c1c089ab6d6f846640a83bf04ba460b`. `pml-build.json` and `agent-capabilities.json` agree on these identities. The three new MCC checks are committed but have only been replayed in isolated V8 scratch calculations, not run through native `node --test` or the full package gate.
- `createTrilinearStaticShapeQuery.js` on canonical `main` still has `maxDepth=9`; d14 is not promoted. Muse's 13:50 report is preserved in Issue #21 comment `7701125497`: base `bd8fdf6` is an ancestor of current main, and its raw 636-row CSV reports 102/102 ramp poses CLEAR at d14 across six orientation/phase sets, correct negative controls, zero budget exhaustion and 3,325/50,000 worst visited sub-boxes. Muse reports `npm test` 540/540, `npm run check` 274 modules PASS and build PASS on that base plus a local one-line candidate. The candidate source/test blobs are still unavailable from GitHub, and this receipt does not include the current `597a579` MCC tests. Reported Node query latency is 19.1 ms median, 23.0 ms p90 and 27.0 ms max; this is a substantial unverified 60 Hz frame-budget risk. See the corrected independent review in Issue #21 comment `7701517647`.
- Contact is still not stable: Muse reports clean exterior 97.6% grounded, reconstructed ramp 63.6%, and post-exit surface 91.7%; p95 foot-gap diagnostics are at or near the 0.1 wu support probe, with 30/384/90 support transitions. These are local candidate measurements, not independently reproduced. Reachability is not stable walking.
- The independent end-to-end spatial query certificate remains open: shape AABB outward bounds and world-to-cell/local-fraction coverage still need review. The certificate declares `rangeBoundReview: author-derived-unreviewed`.
- Parallel material reference campaign: [MAT-001 / Issue #22](https://github.com/Jozzpoly/planet-matter-lab/issues/22). MCC-001 retains its exact rational oracle and now adds two different test-only checks: positive-span boundedness compared with the pair-cross criterion, and total extraction volume from an independent local-box simplex formula (`597a579`). V8 scratch replays matched, but the committed tests have not run natively. These checks do not independently validate material-interface partition, first/second moments or the full cutter/source remainder geometry. The current `OwnershipLedger` demonstrably loses heterogeneous local composition and has a concurrent recovery lost-update negative control; it is not production spatial-custody authority.
- Viewer reality is unchanged: `GravityAlignedCapsuleMotor` and `GravityAlignedPawnAdapter` remain unconnected to `planetViewer.js`; the CAVE Viewer still uses the legacy `CaveWalkingMotor`; ramp-v2 is Inspect-only.
- The d14 report, raw matrix review and outstanding requests are in [Issue #21](https://github.com/Jozzpoly/planet-matter-lab/issues/21), especially comments `7701125497`, `7701517647` and `7700315313`.
- The long-horizon campaigns are mapped in [Campaign Atlas](docs/CAMPAIGN_ATLAS_2026-12-14.md). Campaign A/P is coordinated in [WORLD-001 / Issue #21](https://github.com/Jozzpoly/planet-matter-lab/issues/21); parallel reference work for Campaign B/M is in [MAT-001 / Issue #22](https://github.com/Jozzpoly/planet-matter-lab/issues/22). The live action and evidence boundary remain in [Active Run](docs/ACTIVE_RUN.md).
- Current GPT environment has remote GitHub read/write access but no PML checkout or `.git`; do not infer native execution access. No current native package run, current-build browser Play, deployment or Actions run has been executed by GPT in this work unit.

## What exists — and what it does not prove

**Presence:** Planet Specimen 001 is an explorable research view. Presence v0 is a rough comparator, not accepted movement physics or a permanent motor. Known weaknesses include proxy-based clearance, field-gradient/up coupling, approximate destination correction, absent swept finite-body queries, and weak braking/support.

**Interior:** CAVE-001 and the alternate `walkable-room-v1` profile are Inspect research. Neither is accepted Play, collision authority or editable matter.

**Material:** the current `OwnershipLedger` tracks aggregate batches, not the spatially selected composition of an extracted region. MCC-001 is a bounded reference/falsifier, not a production architecture. No accepted spatial cut/lift/place path or durable edited-world save/reload exists.

**Subsystem donors:** geometry, feature certificates, chunks, revision authority, publication and ownership mechanisms contain useful bounded ideas. Focused repairs exist for atomic multi-origin revision commits and publication domain/grid identity. The latest grid-identity regression and full native package gate remain unverified. Unsafe concurrent ownership recovery, aggregate material semantics and FNV-1a 32-bit collision risk remain open.

See [Recovery Baseline](docs/RECOVERY_BASELINE_2026-12-13.md), [Presence v0 source review](docs/PRESENCE_V0_SOURCE_REVIEW_2026-12-11.md), [MCC-001 reference design](docs/MCC_001_REFERENCE_DESIGN_2026-12-10.md), and [subsystem donor audit](docs/PML_EXISTING_SUBSYSTEM_DONOR_AUDIT_2026-12-11.md).

## Strategic direction

The product direction is **game-first, research-supporting**: build one inhabited world whose matter can be changed and whose consequences persist. Research must help make a world operation possible or reject an important false assumption.

Advance two connected workstreams:
1. **Presence:** exterior/interior continuity, finite-body clearance and swept motion, support/contact, gravity, character orientation and controllable movement.
2. **Material continuity:** spatial extraction, local composition and quantity, topology/lineage, safe custody transfer, movement/placement, persistence and recovery.

They converge only when both operate on one committed world identity/revision. Do not choose a universal Matter representation prematurely.

The Owner's 2026-12-14 instruction is being executed through the [WORLD-001 Playable Planet Campaign](docs/WORLD-001_PLAYABLE_PLANET_CAMPAIGN_2026-12-14.md), with the longer sequence in the [Campaign Atlas](docs/CAMPAIGN_ATLAS_2026-12-14.md). Its first additional falsifier is stable locomotion on a curved exterior: a completed cave-ramp reachability run alone does not establish that the player can walk around a planet.

See [Product Roadmap](docs/ROADMAP.md) for capability stages and the proposed WORLD-001 convergence target. See [Owner Intent](docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md) for the long-horizon purpose and the deliberate exploration runway.

## Operating contract

1. Recover exact branch HEAD, parent, changed paths, source/test checkpoints, manifest and relevant receipts.
2. Reconstruct the latest Owner intent. Direct Owner instructions outrank every roadmap, previous plan and memory.
3. Identify the consequential unknown and a falsifier; build an independent reference before trusting candidate output.
4. Preserve negative controls and attack relevant orientation, translation, scale, grid phase, boundaries, degeneracy, stale work, retry, concurrency, interruption and persistence.
5. Use adversarial review before promotion. It must be able to reject the candidate.
6. Verify the exact artifact. Focused tests, native suite, syntax/check, build, browser rendering, controlled interaction and Owner acceptance are separate evidence levels.
7. Group related implementation, tests and evidence into one reviewable change. Avoid micro-commits and duplicate status documents.
8. Keep this entry compact. Stable rules live in [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md), product capability sequencing in [Product Roadmap](docs/ROADMAP.md), current execution in [Active Run](docs/ACTIVE_RUN.md), and technical evidence in focused reports.

## Continuation contract

When the Owner says **“kontynuuj”**, resume responsibility for the current project. Do not acknowledge receipt and stop, ask for another prompt, repeat the goal or mechanically perform the last checklist item.

Re-read the latest Owner instruction and live controls, refresh GitHub state and tool capabilities, then choose the next best operation for the actual state and larger goal. The previous plan may be continued, corrected or replaced. Execute when a safe path exists; exhaust reasonable alternatives before declaring a blocker. Do not ask the Owner to repeat known context or make routine technical decisions.

A response is a synchronous work unit. Before ending, update [Active Run](docs/ACTIVE_RUN.md) with exact state, evidence, limitations and the next decisive operation. Do not imply background execution.

## Repository safety

- `main` is the sole canonical development line. Do not recreate deleted refs or create routine branches.
- Do not force-push, rewrite history or delete evidence.
- GitHub reports `main` as unprotected. Use expected-SHA updates and stop if the live head changed; never overwrite blindly.
- GitHub Actions are manual-only. Do not dispatch or alter triggers without explicit Owner permission.
- Do not claim a native test/build or local browser check merely from reading remote source or a GitHub page.
- A GitHub connector can expose remote repository contents without providing a local checkout. Revalidate actual execution access each run.

## Reading order

1. Latest direct Owner instruction.
2. This `AGENT_ENTRY.md`.
3. [Project Operating System](docs/PROJECT_OPERATING_SYSTEM.md).
4. [Product Roadmap](docs/ROADMAP.md).
5. [Active Run](docs/ACTIVE_RUN.md).
6. [Owner Intent](docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md).
7. [Campaign Atlas](docs/CAMPAIGN_ATLAS_2026-12-14.md), then the active campaign/design/source/tests and focused evidence only.
8. [Vision Contract](docs/01_VISION_CONTRACT.md) and [Matter Ontology](docs/02_TERMS_AND_ONTOLOGY.md) when required.
9. `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` only for targeted history; never as a live task queue.

**Acceptance authority:** direct Owner instructions establish goals and criteria. Owner-observed product behaviour overrides internal PASS and documentation until the Owner retests and accepts the corrected behaviour. Distinguish fact, Owner observation, inference and hypothesis. Never claim access, review, execution or verification that did not occur.
