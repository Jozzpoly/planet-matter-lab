# PML — Active Run Baton

**Status:** process audit prepared; current native verification blocked by missing checkout  
**Updated:** 2026-12-13 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`

This is the single mutable record for the current execution run. Latest direct Owner instructions always outrank this file. Update this baton at meaningful checkpoints; keep detailed technical evidence in focused reports.

## Resume rule

A plain **“kontynuuj”** means:
1. Read the latest Owner instruction and this baton.
2. Refresh the live branch HEAD, source/test checkpoints and changed paths.
3. Rediscover current checkout, runtime, browser and connector access. Do not inherit capabilities from older session reports.
4. Perform the next decisive operation below; do not answer only with acknowledgement, another plan, a repeated project goal or a request for a new prompt.
5. Continue until a meaningful result, genuine external capability boundary, uniquely Owner-owned decision, or response execution limit. Before ending, update this baton.

A response cannot continue executing after it ends. Long runs therefore consist of coherent synchronous work units resumed by the next continuation instruction; no background completion is implied.

## Current run objective

Repair the collaboration mechanics without creating a competing architecture:
- one bootstrap entry point;
- one stable execution policy;
- one mutable active-run baton;
- exact evidence and source identities;
- recovery when context, checkout, runtime or browser access disappears;
- meaningful work units instead of repeated micro-commits and duplicated summaries.

The PML product objective and strategic workstreams remain unchanged. This process layer must shorten the distance to implementation, not become another project.

## Verified repository snapshot

| Item | Exact observation |
|---|---|
| Canonical branch | `main` |
| Live branch inventory | Exactly one ref: `main` |
| GitHub HEAD at audit | `668795846f9de1c041a35a77015a6cddbe40047b` |
| Executable source/test checkpoint | `2368fd55f0fe915f84b8de50ed10bbb10eeba542` |
| Build manifest | `pml-build.json` identifies branch `main` and source/test checkpoint `2368fd5` |
| Main enforcement | `protected=false`; canonical-main rule is written, not enforced by branch protection |
| Current HEAD commit status | Empty; no CI status receipt for this HEAD |
| Actions | `workflow_dispatch` only; no dispatch made |
| Open pull requests | None at audit |
| Package | `planet-matter-lab@0.0.16`; Node requirement `>=22.12.0` |

GitHub HEAD is a documentation/evidence commit after the executable source/test checkpoint. Do not replace the source/test checkpoint with the docs HEAD.

## Tool and execution reality observed in this run

- **GitHub connector:** repository/source/tree/commit reads and repository writes are available; the connection reports admin/push permission. Writes must re-read HEAD and use an expected-SHA lease; never force-update `main`.
- **Container:** Node `v22.16.0` and npm `10.9.2` are installed, but no PML checkout, `.git` directory or repository files are mounted. DNS resolution for `github.com` failed. The native `npm test`, `npm run check` and `npm run build` gates could not be run against the actual tree.
- **Chrome Browser connector:** tab listing and read-only tab context only. No PML local-runtime tab was present in the current tab list.
- **Opera connector:** tab listing, public-page navigation, accessibility-tree inspection and screenshots are available. An actual request to `http://127.0.0.1:8123/...` was refused because this connector blocks IP, device-local and private-network addresses. No Owner-local PML runtime was reachable in this session.
- **GitHub Actions:** current workflow is manual-only; dispatch remains forbidden without explicit Owner approval.
- **V8/code isolate:** useful for bounded pure-JavaScript and exact-blob investigations, but not a substitute for native Node tests, syntax checks, builds or local browser interaction.

These observations are session-specific. On every continuation, re-discover the environment rather than copying this matrix as permanent capability truth.

## Process audit findings

1. **Continuation semantics failed in conversation.** The assistant treated two minimal “.” messages as receipts, then replied to “kontynuuj” with acknowledgement/apology rather than resuming the PML work. That transferred orchestration back to the Owner.
2. **Memory layers had no single active baton.** `AGENT_ENTRY.md`, `PROJECT_OPERATING_SYSTEM.md`, `AI_PROJECT_MEMORY.md`, the 139 kB `AI_HANDOFF.md`, root README and dated reports repeat state. The handoff contains superseded “CURRENT OVERRIDE” blocks; it is not live task authority.
3. **Reading order contradicted itself.** Agent Entry declared itself first but then pointed to the Operating System; the Operating System told new sessions to read itself before Agent Entry. This change establishes one order.
4. **Source and tests have a stale policy contract.** `agent-capabilities.json` and `pml-build.json` identify `main` / `canonical-writable`, while `tests/agent-capabilities.test.js` still requires `revival/boot-to-planet-v0`, `read-only`, and `Never write to main.`. This is a statically verified mismatch, not a native test result. It needs reconciliation before the native gate.
5. **Capability-map current gaps remain stale.** Its historical negative-control record still describes atomic revision and foreign-domain publication defects as current even though repair commits `880bfb6`, `92951d6` and `2368fd5` are present. The map has not been edited in this process-preparation commit because its test contract and packaged metadata need a coordinated correction followed by the native gate. The original negative-control receipt remains valid only for its recorded historical source snapshot.
6. **README contained an old live-tab claim and mixed receipt chronology.** It now points to the control plane and scopes the 442/442 receipt as historical.
7. **The Dec 7 environment report was liable to be mistaken for live capability truth.** Its branch and browser claims are date/session-specific; it is now marked historical.
8. **Recent cleanup split related policy changes into adjacent single-file commits.** Related status and policy changes should be grouped into one reviewable commit.
9. **The only branch is not technically protected.** Written policy alone cannot prevent an unsafe write. Expected-SHA updates reduce accidental overwrites but do not replace branch protection.

## Next decisive operation

**Reconcile the stale capability-map contract in `tests/agent-capabilities.test.js`, then verify the exact resulting package.**

The three conflicting assertions are the expected values for `map.source.workingRef`, `map.source.defaultBranchPolicy` and `map.source.mainWritePolicy`. Preserve the distinction between:
- `main` being the canonical writable development line; and
- `safety.defaultBranchWritesAllowed=false`, meaning an agent must not write by default without explicit Owner authorization.

After correcting the tests, update `pml-build.json` to the exact source/test checkpoint using the existing provenance convention, then run:
1. `npm test`
2. `npm run check`
3. `npm run build`

Do not dispatch GitHub Actions. Do not ask the Owner to test a package before agent-side verification and independent rejection review. If a local checkout is still unavailable, first exhaust valid source/runner access paths; then request only the minimal access needed, with one exact action and a stated success condition.

## Checkpoint fields for subsequent runs

At meaningful milestones, update only fields that changed:
- **Goal / work unit:** capability or decision the operation serves.
- **Repository identity:** branch, HEAD, source checkpoint, test checkpoint, build/package identity.
- **Execution:** exact paths, commands, runtime, browser and environment.
- **Evidence:** result, scope, limitations, and whether it is source, focused, native, browser, Owner-observed or Owner-accepted.
- **Review:** independent rejection pass and unresolved counterexamples.
- **State:** completed, in progress, blocked or rejected.
- **Next operation:** one concrete operation, not a vague “continue”.
