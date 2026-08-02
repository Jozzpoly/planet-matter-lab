# Chunk Publication Contracts v0

Generated deterministically by `npm run results:publication`.

## CHN-004 — publication order independence

- Arrival orders: 3
- Publication hash count: 1
- Publication hash: `06237ba1`
- Accepted chunks: 64

## CHN-005 — stale semantic state

- Stale chunks: 1
- Operation-set mismatches: 1
- Shared-face mismatches: 3
- Accepted chunks: 0

## CHN-006 — corrupted shared face

- Stale chunks: 0
- Operation-set mismatches: 0
- Shared-face mismatches: 1
- Accepted chunks: 0

## Decision

- Integrity: **pass**.
- Candidate assessment: **pass-with-bounded-scope**.

Chunk snapshots may be published deterministically only after revision, operation-set, duplicate-conflict, completeness, and shared-face signatures agree. Invalid neighborhoods are rejected before their geometry becomes authoritative or visible.

## Explicit limitations

- all-or-nothing publication
- no partial neighborhood activation
- no worker messages
- no coarse-fine neighbors
- no persisted disk format
- face signatures validate scalar equality but not all higher-order reconstruction data
