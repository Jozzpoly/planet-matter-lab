> **Branch-policy update — 2026-12-13.** `main` is now the canonical working line. The former revival line was integrated into main with both histories retained; the Track C donor history is also preserved in the ancestry. The old branch inventory and 18-branch cleanup procedure below are historical and must not be executed. No new branches without explicit Owner approval.

# Repository housekeeping and reduction plan — 2026-12-13

**Status:** the navigation/control-plane cleanup is committed; branch rename helper is prepared; branch refs are not yet renamed or deleted.  
**Working line:** `main`  
**Scope:** reduce navigation and maintenance burden without destroying unique research or weakening product verification.

## Decisions already applied

- A single agent entry point exists: [`AGENT_ENTRY.md`](../AGENT_ENTRY.md).
- [Project Operating System](PROJECT_OPERATING_SYSTEM.md) is the one live operational control plane.
- [This documentation map](README.md) explains what to read and what is historical.
- The root [README](../README.md) now leads to the entry point and documentation map; obsolete 7 December checkpoint notes were removed from its live surface.
- `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` are preserved as historical recovery resources, not competing live pointers.
- Dated strategy snapshots are explicitly marked historical rather than deleted.
- A guarded [branch rename helper](../scripts/prepare-branch-delete.ps1) and [branch consolidation ledger](BRANCH_CONSOLIDATION_LEDGER_2026-12-13.md) are ready for Owner execution.

## What is actually redundant

**High-confidence branch redundancy:** 18 refs are ancestors of one of the three retained lines and have zero branch-only commits. Their exact SHAs and `DELETE/` names are enumerated in the ledger. Removing those names does not remove any commit from the retained lines' ancestry.

**High-confidence documentation clutter:** stale entry-point instructions and dated “current/next” language that competes with the current operating system. These have been corrected by banners and a reading hierarchy.

**High-confidence test-harness duplication:** separate browser scripts repeat CDP session, server, Chrome discovery, fixed port, profile and teardown logic. The shared `browser-cdp-harness.mjs` is already used by the Feature Projection contract/stateful checks, but the Transition and Grounding runners still contain substantial copies. This is a genuine consolidation target.

## What must not be deleted merely to reduce counts

- `src/core/experiments/` contains registered experiment implementations and supporting helpers. It is not disposable because it looks old or is numerous.
- The 95 test files encode important negative controls and historical regressions. A test may be non-product code and still preserve an essential invariant.
- `docs/sessions/`, TOP/CHN/GEO/SUR/Transition/Feature notes and canonical results may contain unique evidence. Archive them by provenance and cross-reference, not by age.
- `main` and `research/track-c-c0` retain distinct scientific/implementation lineages. Neither should be merged wholesale or deleted.

## Next cleanup sequence

### H0 — Finish branch namespace cleanup

1. Download and run `scripts/prepare-branch-delete.ps1` with authenticated GitHub CLI.
2. Confirm it produces exactly 18 `DELETE/` refs at the audited SHAs and leaves the three retained heads unchanged.
3. Delete only the 18 `DELETE/` refs in GitHub.
4. Re-fetch the live branch list and record exactly three refs.
5. Separately protect `main` from update, force-push and deletion using a GitHub ruleset. This is not part of the branch script; the 2026-12-13 audit found no branch refs protected.

### H1 — Consolidate browser infrastructure

Build one reusable runner around the existing `scripts/serve.mjs` and CDP client:
- ephemeral server and debugging ports; no fixed-port collisions;
- OS-aware Chrome/Chromium discovery;
- isolated temporary user-data and download directories;
- explicit software and hardware/GPU modes;
- graceful shutdown with Windows process-tree cleanup;
- bounded waits and consistent transient-navigation handling;
- console, page error, failed network request, renderer and WebGL diagnostics;
- screenshots and machine-readable receipts bound to source/build SHA;
- shared lifecycle for Planet Specimen, CAVE and laboratory instruments.

Do not delete an existing runner until its complete assertions, output fields and evidence artifacts have been moved and compared. The first consolidation should preserve behavior, not redesign each browser test.

### H2 — Evidence-led dead-code inventory

Generate a source reachability inventory from all HTML entry points, static/dynamic imports, experiment registry descriptors, package scripts, test imports and browser runner targets. Classify each file as:
- runtime-reachable;
- test/research-tool reachable;
- historical fixture or oracle;
- unreferenced candidate;
- unresolved/dynamic.

Delete only a file proven unreferenced after manual review. Preserve old candidate implementations and negative controls as research evidence when they have unique explanatory value.

### H3 — Documentation archival, not indiscriminate deletion

- Keep the five live control/vision/campaign documents in the documented reading path.
- Keep focused current technical reports linked by the operating system.
- Move completed session logs into a structured archive only after checking inbound links and preserving source/test identifiers.
- Do not collapse distinct scientific claims into one generic summary.
- Remove redundant status copies only when the authoritative receipt and its exact scope remain reachable.

### H4 — Durable repository guardrails

- Add a GitHub ruleset protecting `main` against updates, force-push and deletion.
- Keep `revival/boot-to-planet-v0` as the sole writable integration line.
- Keep `research/track-c-c0` read-only as a donor until claim-by-claim reconciliation is complete.
- Continue requiring exact source/test identities and scope-bound native/browser/Owner receipts.

## Exit condition

Repository simplification is complete when:
1. only the three intended branch refs remain;
2. `main` is actually protected at GitHub level;
3. a fresh agent can resume from `AGENT_ENTRY.md` without resolving competing “current” documents;
4. browser checks share one maintainable runner without losing coverage;
5. every retained experiment, test and report has an identifiable role or a reason for archival;
6. no cleanup operation has discarded unique source, evidence, negative controls or Owner observations.

**Principle:** reduce accidental complexity and duplicate mechanisms; do not reduce scientific coverage or the project's ambition.
