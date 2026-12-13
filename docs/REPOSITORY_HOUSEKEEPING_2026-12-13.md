# Repository housekeeping — historical record

**Status:** superseded on 2026-12-13. This file is an audit note, not an active cleanup plan. The former three-branch topology and 18-branch rename procedure were abandoned.

## Current repository policy

- `main` is the sole canonical development line.
- The `revival/boot-to-planet-v0` ref was removed after integration; its commits remain in `main` ancestry.
- The deleted `research/track-c-c0` tip is preserved in `main`'s commit ancestry through `19afd2f5a27bf6666f267612f9785924f3409cab`. Its original files were not imported wholesale; see [Track C reconciliation](TRACK_C_DONOR_RECONCILIATION_2026-12-07.md).
- The latest live GitHub branch list was checked after integration and contained exactly one ref: `main`. The former 18 redundant refs and the revival ref were no longer present.
- The assistant did not execute the old rename helper. The Owner removed the redundant refs manually. `scripts/prepare-branch-delete.ps1` is a historical artifact and **must not be run**.
- GitHub returned an empty repository-rulesets list; the sole `main` ref reports `protected=false`. The canonical-main policy is not enforced by a ruleset.

## Findings worth retaining

- Browser checks were fragmented across several CDP runners. A later consolidation may be worthwhile, but only if every existing assertion and evidence field is preserved.
- A source-reachability audit may identify genuinely dead code, but it must include HTML entry points, static and dynamic imports, registries, package scripts, test imports and browser-runner targets.
- Experiments, tests, negative controls, canonical results and session reports must not be deleted based on age or file count alone.

No branch changes, source changes, test changes, browser-runner consolidation or dead-code deletion are authorized or implied by this historical note. Use [Agent Entry](../AGENT_ENTRY.md) and [Project Operating System](PROJECT_OPERATING_SYSTEM.md) for current operating instructions.