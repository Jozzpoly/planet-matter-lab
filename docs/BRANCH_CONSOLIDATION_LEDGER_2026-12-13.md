> **Historical / superseded — 2026-12-13.** This ledger described a proposed three-branch topology and a user-run rename script. That plan was abandoned. `main` is now the canonical development line; `revival/boot-to-planet-v0` is retained only as a historical snapshot; Track C history is preserved in main's ancestry. Do not execute the script or use this ledger as current branch instructions.

# Branch consolidation ledger — 2026-12-13

**Purpose:** reduce visible branch refs without losing any unique project history.
**Target topology:** exactly three branches, after the cleanup is executed:
- `main` — preserved, read-only by Owner instruction.
- `revival/boot-to-planet-v0` — sole writable synthesis and delivery line.
- `research/track-c-c0` — preserved read-only scientific donor.

This ledger is based on live GitHub branch heads and pairwise commit-ancestry comparisons performed on 2026-12-13. Recheck exact SHAs immediately before deleting any ref. Branch deletion removes a convenient named pointer; it does not delete commits still reachable from another retained ref.

## Retained branches

| Branch | Head at audit | Decision |
|---|---|---|
| `main` | `0d19a54f80af3a8e7212fc4246cd767fa5ec4820` | Retain unchanged. It contains unique Tournament 0 / Research Reset source relative to revival. |
| `revival/boot-to-planet-v0` | `2267d28af9156f737c390de7104cd670a3d23cd8` | Retain as the only writable synthesis line. |
| `research/track-c-c0` | `bd413f90079f0ff274f9d47164aa819a73025b81` | Retain as read-only donor. It has 9 unique commits relative to the Tournament 0 branch and 4 unique commits relative to main; preserve all source, fixtures, canonical results and reports until a separate claim-by-claim reconciliation is complete. |

## Safe-to-remove branch refs

Each listed branch had zero commits not already reachable from the indicated retained branch at the time of comparison. The exact branch head is preserved below for auditability.

| Branch | Head SHA | Reachable from | Rename target |
|---|---|---|
| `archive/first-research-run-2026-08-03` | `3fae5b4a46189e5d36e42f5bcda6e07de20208d3` | revival | `DELETE/archive/first-research-run-2026-08-03` |
| `feature/plane-crease-certificate-v0` | `3fae5b4a46189e5d36e42f5bcda6e07de20208d3` | revival; exact duplicate head of archive branch above | `DELETE/feature/plane-crease-certificate-v0` |
| `foundation/grounding-v0` | `f029b330b09a593356740d914fc769829dba40a2` | revival | `DELETE/foundation/grounding-v0` |
| `lab/cartesian-baseline-v0` | `dede6ac254e380216c9ba58658d9aada6d64a499` | revival | `DELETE/lab/cartesian-baseline-v0` |
| `lab/chunk-publication-v0` | `d4b89f61546ee97820e6a80a70c8eb8c7194400d` | revival | `DELETE/lab/chunk-publication-v0` |
| `lab/chunk-revision-race-v0` | `f421c7ff51ad62b1c5bce50aaf2a97c287723ba1` | revival | `DELETE/lab/chunk-revision-race-v0` |
| `lab/coarse-fine-baseline-v0` | `b6a9f38885cf43d72c64158199fd596dbe665811` | revival | `DELETE/lab/coarse-fine-baseline-v0` |
| `lab/coarse-fine-strategies-v0` | `e4fbbac7c693b447c805761243cb0839d782bda6` | revival | `DELETE/lab/coarse-fine-strategies-v0` |
| `lab/independent-chunks-v0` | `f5fd677e506dba0cb9bc8bd1069c62a621b45905` | revival | `DELETE/lab/independent-chunks-v0` |
| `lab/partial-publication-v0` | `be25c3f490c0346f579e37c72e9077b98b627461` | revival | `DELETE/lab/partial-publication-v0` |
| `lab/scaffold-v0` | `ab89c2aae7b8c5df8c010a1565bfe9365c6abd7d` | revival | `DELETE/lab/scaffold-v0` |
| `lab/sdf-locality-v0` | `6ac327561f19f4fb4b01ff8a69d5025d74f700e3` | revival | `DELETE/lab/sdf-locality-v0` |
| `lab/surface-reconstruction-v0` | `a514bd43bebae7a31a029127b012062be76798db` | revival | `DELETE/lab/surface-reconstruction-v0` |
| `lab/topology-boundaries-v0` | `33b5d63b2e84d0212268dcb760140212cdb899fe` | revival | `DELETE/lab/topology-boundaries-v0` |
| `lab/transition-slab-v0` | `c40fc18eaac9dd133e24bdd74fa6cc6421ecb330` | revival | `DELETE/lab/transition-slab-v0` |
| `lab/transition-stress-v0` | `f47fbad32a8474d11e21d32d9c7ae893b05842da` | revival | `DELETE/lab/transition-stress-v0` |
| `research/foundation-v0` | `df4ad586fbb1c9b4f3beb548620254770ecd160f` | revival | `DELETE/research/foundation-v0` |
| `research/tournament-0-foundation` | `53001c19e55575f21f90e2a97c351185614414dc` | main; zero unique commits relative to main | `DELETE/research/tournament-0-foundation` |

The first 17 branches are ancestors of revival (zero branch-only commits). The Tournament 0 branch is an ancestor of main (zero branch-only commits). This yields 18 redundant refs, 3 retained refs, and a target of 3 total branches.

## Rename-to-delete procedure

The 18 redundant branches are **not yet renamed**. The guarded PowerShell helper is committed at [`scripts/prepare-branch-delete.ps1`](../scripts/prepare-branch-delete.ps1).

This helper implements a rename using GitHub's refs API: it creates `DELETE/<old-name>` at the exact old SHA, verifies all 18 replacement refs and all three retained refs, then removes the original names. It aborts on a moved SHA, failed live ancestry comparison, protected branch, existing conflicting destination, missing retained branch, unexpected branch ref, or open PR using a candidate branch. It is designed to be safely re-run after a partial failure.

**Owner procedure (Windows):**

1. Download [`prepare-branch-delete.ps1`](https://raw.githubusercontent.com/Jozzpoly/planet-matter-lab/revival/boot-to-planet-v0/scripts/prepare-branch-delete.ps1) to Downloads.
2. In PowerShell, check that GitHub CLI is authenticated:
   ```powershell
   gh auth status
   ```
3. Run:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File "$HOME\Downloads\prepare-branch-delete.ps1"
   ```
4. Only when the script prints `SUCCESS`, open the repository's [Branches page](https://github.com/Jozzpoly/planet-matter-lab/branches). Delete the 18 branches beginning with `DELETE/`.
5. Verify the page contains only `main`, `revival/boot-to-planet-v0` and `research/track-c-c0`.

The helper requires GitHub CLI and write access to this repository. It does not change commits, default branch, branch protection, rulesets, Actions, tags or files. If `gh auth status` fails, stop; do not paste a token into chat.

## Why Track C and Tournament 0 must not be deleted

- `research/track-c-c0` has unique commits and unique material including Track C C0 R0/R1/R2/S0a reports, canonical JSON results, MC33 reference utilities, trilinear fixtures/oracles, scripts and tests. It is not contained in revival or main.
- `main` contains the Tournament 0 foundation and Research Reset source. The `research/tournament-0-foundation` ref itself is redundant because its head is an ancestor of main.
- Do not merge either donor wholesale into revival. Preserve source lineage and reconcile claims and evidence by responsibility and exact fixture.

## Execution safety

1. Re-fetch the live branch list and compare every candidate head against the three retained refs.
2. Confirm every candidate has zero unique commits relative to at least one retained ref.
3. Confirm the three retained heads have not moved unexpectedly.
4. Only then delete the 18 redundant branch refs. Do not delete commits, tags, releases, Actions artifacts or repository files as part of this operation.
5. Verify the resulting branch list contains exactly the three retained names and verify all three heads remain unchanged.
6. If repository permissions or policy prevent branch deletion, stop and report the blocker. Never replace deletion with force-updating refs or rewriting history.

**Current execution status:** the 18-to-`DELETE/` mapping and guarded helper are prepared; no branch has yet been renamed or deleted. Before running, the helper rechecks the exact source SHAs, retained branch heads, protection flags and open PR list. At the audit, all 21 refs reported `protected=false`, so the read-only policy is process-enforced rather than enforced by GitHub branch protection. No branch protection, ruleset or Actions setting was changed.
