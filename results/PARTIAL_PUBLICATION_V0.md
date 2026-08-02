# Partial Chunk Publication v0

Generated deterministically by `npm run results:partial-publication`.

## CHN-007 — target-scoped order independence

- Arrival orders: 3
- Publication hash: `61a88751`
- Accepted targets: 1
- Dependency closure: 7
- Ignored extraneous snapshots: 57

## CHN-008 — missing dependency

- Dependency closure: 7
- Submitted dependencies: 6
- Missing dependency: `16,8,8`
- Accepted targets: 0

## CHN-009 — stale dependency

- Stale dependencies: 1
- Operation mismatches: 1
- Face mismatches: 1
- Accepted targets: 0

## CHN-010 — unrelated failure isolation

- Injected stale extraneous snapshots: 1
- Dependency closure: 7
- Extraneous snapshots: 57
- Accepted targets: 1
- Publication hash: `61a88751`

## CHN-011 — adjacent targets

- Targets: 2
- Accepted targets: 2
- Deduplicated dependency closure: 12
- Publication hash: `967aea67`

## CHN-012 — corrupted scoped boundary

- Face mismatches: 1
- Semantic stale mismatches: 0
- Accepted targets: 0

## Decision

- Integrity: **pass**.
- Candidate assessment: **pass-with-bounded-scope**.

Target-scoped publication can validate a bounded face-neighbor dependency closure, reject missing, stale, or corrupted dependencies, deduplicate overlap between adjacent targets, and isolate failures outside the closure.

## Explicit limitations

- one-hop face dependencies only
- no diagonal or semantic feature dependencies
- no asynchronous revision transition
- no coarse-fine neighbors
- no persistent feature certificates
- no worker transport or cancellation
