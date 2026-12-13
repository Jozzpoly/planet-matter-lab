# Independent Chunk Contracts v0

Generated deterministically by `npm run results:chunks`.

## CHN-001 — independent sampling equivalence

- Chunks: 64
- Whole hash: `d289fae4`
- Chunk hash: `d289fae4`
- Triangle delta: 0
- Boundary edges: 0
- Non-manifold edges: 0

## CHN-002 — cross-boundary edit replay

- Whole hash: `ca1a40a3`
- Chunk hash: `ca1a40a3`
- Triangle delta: 0
- Connected components: 2
- Euler characteristic: 4
- Boundary edges: 0

## CHN-003 — fault injection

| Fault | Triangle delta | Boundary edges | Detected |
|---|---:|---:|---|
| Missing edit | -150 | 30 | yes |
| Coordinate drift | 24 | 156 | yes |

## Decision

- Integrity: **pass**.
- Candidate assessment: **pass-with-bounded-scope**.

Independent chunks can exactly reproduce monolithic extraction when they derive shared vertices from one integer global lattice and replay the same semantic edit set. Missing operations and coordinate drift produce measurable seams and must be rejected before publication.

## Explicit limitations

- all chunks use the same analytic sampler implementation
- uniform resolution only
- no asynchronous write races
- no independently persisted halo data
- no coarse-fine transition
- gradient orientation still queries the analytic sampler directly
