# Planet Matter Lab — Recovery Baseline

**Recorded:** 2026-12-13 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`  
**Purpose:** establish a verified, compact baseline after branch reduction and mainline integration. This is an evidence ledger, not proof that the product is healthy.

## 1. Live repository state

- Default branch: `main`.
- Live branch inventory at audit: exactly one ref, `main`.
- Pre-repair HEAD inspected for this audit: `edaba841167c699c783f7d67de64eac237f6828b`.
- Repository is public and the connected GitHub integration reports administrative/push permissions.
- `main` reports `protected=false`. The previous repository-ruleset inventory was empty. GitHub does not currently enforce the written canonical-main policy.
- Open pull requests: none at audit.
- GitHub Actions workflow `.github/workflows/ci.yml` is `workflow_dispatch`-only. No Actions run was dispatched during this audit.

## 2. Package and source provenance

Three identities must remain distinct:

| Identity | Exact value | Meaning |
|---|---|---|
| Pre-repair main HEAD | `edaba841167c699c783f7d67de64eac237f6828b` | Live branch tip at start of audit |
| Executable source/test checkpoint | `980628d7a0bb54b294ee89f307ec1ed0f4f487b8` | Source and tests used by the latest partial Owner run |
| Owner archive commit | `cdc17e49e1fd41c43963e69686c7f2c0999375ce` | Exact ZIP tested by Owner; created while the former revival ref existed |

Verified ancestry and source comparison:

- `980628d` is an ancestor of pre-repair `main`.
- `cdc17e49` is an ancestor of pre-repair `main`.
- GitHub compare from `980628d` to pre-repair `main` reported 80 commits and 22 changed files, all outside `src/` and `tests/`.
- GitHub compare from `cdc17e49` to pre-repair `main` reported 78 commits and 19 changed files, all outside `src/` and `tests/`.
- Therefore the Owner's 443/443 test result and 249-module syntax-check result are applicable to the same executable source/test tree now carried by `main`. They were **not** produced by a newly downloaded ZIP from `main`; the test archive was created before the former branch ref was deleted.
- The build-artifact contract test ran `scripts/build.mjs` as part of `npm test` and verified the output resource chain. The separately invoked `npm run build` has no final completion line in the supplied Owner output. Its standalone status remains **unconfirmed**.
- A prior full receipt for package `3e83897425ebe74f80a942d455c6948376fbe1c9` reports 442/442 tests, 248 modules and build PASS at source/test checkpoint `13d6d44d7ef3c967bc311bf712310490a8defada`. It is valid for that earlier checkpoint only.

Receipt locations:
- Latest partial: [`evidence/native/2026-12-13-owner-partial-gate.json`](../evidence/native/2026-12-13-owner-partial-gate.json)
- Previous complete: [`evidence/native/2026-12-13-owner-gate.json`](../evidence/native/2026-12-13-owner-gate.json)
- Owner's exact report: [Issue #18 comment](https://github.com/Jozzpoly/planet-matter-lab/issues/18#issuecomment-7663217592)

## 3. What branch deletion did and did not do

The current `main` ancestry contains the important audited branch tips, including:
- former `revival/boot-to-planet-v0` campaign history and source/test checkpoints;
- Track C donor tip `bd413f90079f0ff274f9d47164aa819a73025b81`;
- the 17 historical branch tips listed in the old branch ledger;
- Tournament 0 / Research Reset's former `main` tip `0d19a54f80af3a8e7212fc4246cd767fa5ec4820`.

The old refs are deleted; their named branches are **not** currently available. A commit reachable in history is not automatically part of the current file tree.

### Mainline integration boundary

The integration commit `6124d91d9172edb0df7087e78b6b4b7cc869533f` has parents:
1. former `main` tip `0d19a54f80af3a8e7212fc4246cd767fa5ec4820`;
2. synthesis line tip `d1d8b6daf14e2969a499dfe8828b4b59ce36078a`.

Its tree is `6da1fbcdf43931fdd7b406f1ca9e3a9584841920`, identical to the second parent's tree. Therefore the merge preserved the former main history in ancestry but made the synthesis tree the active tree.

The former main tip's tree contained 27 files, 21 of which were not in the active synthesis tree. Examples include:
- `src/candidates/analyticAuthority.js` and `src/candidates/sparseBlockedIndex.js`;
- `src/truth/scenes.js` and `src/truth/transforms.js`;
- `src/core/sampling.js`, `src/core/session.js`, and `src/core/stable.js`;
- `tests/core.test.js`;
- `docs/TOURNAMENT_0_FOUNDATION.md`, `docs/TOURNAMENT_0_FOUNDATION_OUTCOME.md`, and `docs/RESEARCH_CHARTER_V2.md`.

Those files are not current-tree files merely because their commits remain reachable. Their original versions are retrievable from former main commit `0d19a54...`. Do not restore them wholesale. First compare their claims and mechanisms against the current Workbench/registry, run-record, transform, evidence and session mechanisms.

The Track C donor history is also reachable, but its original `src/trackC/*`, donor tests and original R0/R1/R2/S0a reports are not all present in the active tree. See [Track C reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md).

## 4. Product and technical reality

The destination remains one persistent, globally curved, genuinely volumetric planet that can be inhabited and physically changed. Presence and material continuity must converge on one world identity/revision. Research instruments are means, not the product.

Current product boundary:
- PLANET-001 Presence v0 is a rough movement/physics comparator, not accepted Play.
- CAVE-001 is an Inspect specimen; `walkable-room-v1` remains experimental and is not accepted collision authority or Play.
- There is no accepted spatially correct extraction → custody transfer → movement/placement → persistence/reload → construction path.
- Render meshes and sampled fields are not automatically authoritative matter.

Known implementation defects are represented by deliberate negative controls:

1. `OwnershipLedger` concurrent recovery can mark two intents committed while a fragment from one is absent.
2. `ChunkSemanticAuthority.commit()` can partially mutate an earlier valid chunk before throwing on a later invalid origin.
3. `ChunkPublicationCoordinator` can accept a snapshot from outside its declared global domain.
4. The legacy 32-bit FNV-1a content signature has demonstrated collisions.
5. The aggregate ownership ledger copies source-average composition to a partial fragment, losing the fragment's spatially local composition.
6. The binary occupancy baseline supplies no spatial material or feature identity.

A passing negative-control test means the defect was reproduced. It does not mean the subsystem is safe for production use.

## 5. Tournament 0 and Track C recovery policy

Tournament 0 should be retained as a **neutral research-methodology donor**, not assumed to be a better application or the product's next architecture.

Its valuable ideas include representation-neutral truth scenes, rigid-transform wrappers, deterministic experiment identity, separate draft/committed/view state, and track-specific evidence contracts. Its bounded outcome reported 16/16 core tests and a 56-run deterministic sweep, with browser verification explicitly unproven.

Recovery should be claim-by-claim:
- identify which current mechanism already supplies the responsibility;
- compare exact semantic scope and failure cases;
- restore only a missing capability with unique explanatory or technical value;
- preserve original commit provenance and test fixtures;
- do not create a second competing Workbench/session system.

Track C must follow the same rule. Commit ancestry is a recovery source, not a certificate that donor code is integrated or currently validated.

## 6. Operating rules after recovery

- `main` is the only live development branch. Do not recreate deleted branch names unless the Owner changes this policy.
- Do not force-push, rewrite history or delete commits, tags, evidence or research artifacts.
- Do not run `scripts/prepare-branch-delete.ps1`; it belongs to a superseded cleanup plan.
- Do not dispatch GitHub Actions or restore automatic CI triggers without explicit Owner authorization.
- Do not claim browser interaction, source identity, build completion or Owner acceptance without a matching receipt.
- Do not use the project as evidence about FrameMatter. The true FrameMatter implementation is not present in this repository; no FrameMatter architecture conclusions are authorized by this audit.
- Owner-observed product behavior outranks tests, internal PASS and documentation.

## 7. Immediate recovery sequence

1. Keep this recovery baseline and the live operating pointers synchronized.
2. Finish the full documentation/capability-map reference audit; old instructions must become explicitly historical without deleting the evidence they contain.
3. Restore a source-backed inventory of former main/Tournament 0 and Track C donor capabilities, comparing them to current mechanisms rather than bulk-importing.
4. Turn the demonstrated negative controls into repair specifications, beginning with atomic multi-origin revision commit and domain-safe publication. Do not change their expected results until a replacement has an independent regression test.
5. Deep-audit ownership recovery and spatial composition. Do not use the aggregate ledger as spatial custody authority.
6. Resolve the standalone build receipt on the exact current main tree, then establish a reliable exact-build browser path.
7. Only then select the next product-facing work unit. Do not let repository housekeeping become the product.


---

## Latest code checkpoint correction — 2026-12-13

**This addendum supersedes the earlier statement in this file that atomic revision mutation and foreign-domain publication are still unfixed.**

- Current main HEAD/source/test checkpoint: `92951d6ac67be9b39a3163f0aa4b5edfa6d0db38`.
- Commit `880bfb6dc08ef544fdbcccfc2530519ef58c312e` validates the complete multi-origin target set before mutating chunk revision state, accepted snapshots, commit ID or work tickets.
- Commit `92951d6ac67be9b39a3163f0aa4b5edfa6d0db38` rejects publication snapshots whose origin is outside the expected domain, and rejects mismatched global/chunk grid dimensions even when origins match.
- The updated regression file passed 4/4 in an isolated Node.js v22.16.0 harness using exact GitHub blob contents for all six imported source/test files. This is focused evidence only.
- The older Owner 443/443 + 249-module report is bound to source/test checkpoint `980628d` and does not include these two repairs. Current main still needs `npm test`, `npm run check` and `npm run build`.
- Still open: concurrent OwnershipLedger recovery, spatially local material composition/identity, FNV-1a 32-bit collision safety, and the absence of spatial identity in binary occupancy.



---

## Latest publication-grid identity extension — 2026-12-13

**Current main HEAD/source/test checkpoint:** `2368fd55f0fe915f84b8de50ed10bbb10eeba542`.

This addendum supersedes any earlier implication that matching integer chunk dimensions and origin fully establish grid identity.

### New contract

- `ChunkSnapshot` now records an immutable `gridIdentity` containing global and chunk cell resolutions, cell size, offset fractions and coordinate drift.
- Full publication, partial publication and revision-aware partial publication now require an explicit expected grid identity and compare it with every relevant snapshot.
- The publication experiment suites pass the declared grid identity explicitly.
- The new regression injects three same-origin/same-dimension foreign-grid variants: different cell size, grid phase and coordinate drift. It checks all three publication coordinators.
- Commit: `2368fd55f0fe915f84b8de50ed10bbb10eeba542`.

### Evidence boundary

The earlier 4/4 exact-blob isolated harness covered the atomic revision and integer-domain fixes before this extension. The added grid-identity regression has not yet been executed. No full `npm test`, `npm run check` or `npm run build` has been run on current `2368fd5`. A full checkout attempt failed because the execution environment could not resolve `github.com`; this is an environment limitation, not a test failure or pass.

### Remaining integrity gaps

- Concurrent `OwnershipLedger` recovery still has the reproduced lost-fragment defect; the safer delta/replay redesign remains an unmerged local candidate only.
- The aggregate ledger still cannot preserve spatially local composition of an extracted region.
- FNV-1a 32-bit still collides and must not serve as durable authoritative identity.
- Binary occupancy still lacks spatial material and feature identity.

