# Per-Chunk Revision and Late-Result Contract v0

Status: final uniform-chunk synchronization gate before adaptivity

## 1. Strategic scope

The project already has enough uniform-chunk infrastructure to test adaptive matter. This phase closes only the correctness gap between semantic commits and in-flight generation. It is not a general distributed job system.

## 2. Local requirements, global order

A global commit ID orders semantic history. It does not force every chunk to adopt the same local revision.

Each independently stored chunk records the latest commit that actually changed its current numerical projection and a hash of the locally relevant semantic operation set. A distant edit may advance global history without invalidating unrelated local work.

## 3. Affected-set oracle

The reference cavity uses the conservative two-cell narrow band established by PR #9. A slow correctness oracle independently rebuilds every chunk before and after the edit and compares all stored scalar values.

The result is not hand-authored:

- changed stored values: 202;
- changed chunks: one;
- changed chunk: `[8,8,8]`.

A future production spatial index must conservatively contain this oracle result.

## 4. Work tickets and receive-time validation

A work ticket captures one chunk's required local revision and operation-set hash. A commit supersedes active tickets only for affected chunks and removes any previously accepted snapshot for those chunks.

Physical worker cancellation is an optimization. Correctness is enforced when a result arrives:

- ticket state must still be active;
- chunk identity must match;
- result state must match the ticket;
- ticket state must still match the current chunk requirement;
- an already accepted result may not be replaced by different content.

## 5. Content-signed snapshot v2

The historical snapshot schema signs semantic metadata and six shared faces. A fault-injection test changes one interior scalar value without touching any face:

- historical face-only snapshot hashes remain equal;
- content-signed snapshot hashes differ;
- the second result is rejected as `accepted-snapshot-conflict`.

Snapshot schema v2 therefore adds a signature over every independently stored scalar value. Face signatures remain because they localize boundary disagreement; the content signature establishes full chunk identity.

Snapshot v1 remains a historical baseline for PR #7 and PR #8. It is not sufficient for authoritative publication in subsequent phases.

## 6. Mixed local revisions

After the local cavity commit:

- target chunk `[8,8,8]` requires revision 1 and the edited local operation hash;
- its six face neighbors remain at revision 0 and the base hash;
- narrow-band shared faces remain identical;
- the seven-snapshot closure publishes with zero state and face mismatches.

A single global revision barrier would reject six valid neighbors unnecessarily.

## 7. Arrival-order result

Whether the old target work finishes before the commit or after it, the accepted final identity is the same replacement snapshot. A late old result cannot overwrite the current accepted result.

## 8. Retained contract

1. global commit IDs order history;
2. numerical requirements are local to affected stored projections;
3. affected sets derive from representation support, not visual geometry alone;
4. work captures local requirements at issue time;
5. receive-time validation is mandatory even when cancellation exists;
6. unrelated work survives distant commits;
7. mixed local revisions are legal when dependencies satisfy their own requirements and shared data agrees;
8. snapshot v2 signs full stored content.

## 9. Explicit limitations

- the affected-set derivation is a slow oracle;
- no real worker transport or cancellation;
- no persisted recovery format for accepted snapshots;
- operation-set hashes are local semantic projection identities, not complete global history hashes;
- scalar content signatures do not cover gradients, Hermite data, material fractions, or persistent features;
- uniform resolution only.

## 10. Next gate

Do not add another generic streaming layer. Build the first intentionally naive coarse-fine boundary and measure its cracks, topology, metric error, and feature loss. Synchronization will only be extended when that adaptive experiment demonstrates a concrete dependency.
