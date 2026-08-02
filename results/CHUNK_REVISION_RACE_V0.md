# Chunk Revision Race Results v0

Generated deterministically by `npm run results:revision-race`.

## Derived narrow-band affected set

- Changed independently stored vertices: 202
- Changed chunks: 1
- Changed chunk: `8,8,8`

The commit does not receive a hand-authored target list. The laboratory derives this set by comparing the stored pre-edit and post-edit narrow-band fields chunk by chunk.

## Affected versus unrelated in-flight work

- Old affected target result: **rejected**
- Unrelated neighbor result: **accepted**
- Replacement target result: **accepted**
- Accepted replacement snapshot: `04208b89`

A distant commit advances the global commit order to 1, while all seven snapshots in the unrelated target closure remain at local revision 0 and are accepted.

## Mixed local revisions

- Dependencies: 7
- State mismatches: 0
- Face mismatches: 0
- Publication hash: `1f4c297a`
- Snapshots a uniform global barrier would reject unnecessarily: 6

## Interior content conflict

- Historical boundary-only hashes equal: **true**
- Content-signed hashes differ: **true**
- Conflicting completion: **rejected**
- Accepted snapshot: `1351212d`
- Rejected snapshot: `db1164dc`

The previous face-only snapshot identity cannot distinguish two chunks with identical boundaries and different interior scalar values. Snapshot schema v2 signs every stored scalar value and rejects the second conflicting result.

## Arrival-order equivalence

A result completed before the edit commit and the same old result completed after the commit both converge to accepted current snapshot `04208b89`.

## Decision

- Integrity: **pass**.
- Candidate assessment: **pass-with-bounded-scope**.
- Passing scenarios: 7/7

Per-chunk semantic requirements reject late affected work, preserve unrelated in-flight work, and allow mixed local revisions when narrow-band shared faces agree. Physical cancellation remains an optimization; receive-time validation is the correctness barrier.

## Explicit limitations

- the changed-chunk derivation is a slow correctness oracle, not a production spatial index;
- revision numbers identify local semantic projections, while global commit IDs only order history;
- physical worker transport and cancellation are not implemented;
- no persisted recovery format for accepted snapshots;
- no coarse-fine dependencies;
- content signatures cover scalar values, not gradients, Hermite samples, composition, or persistent-feature certificates.
