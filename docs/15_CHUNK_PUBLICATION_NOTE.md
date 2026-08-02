# Chunk Publication Contracts v0

Status: fifth volumetric systems phase

## 1. Problem

The independent-chunk phase proved that chunks can independently sample and extract the same uniform scalar world when they share one global lattice and semantic operation set. It did not define when independently produced chunk results are safe to publish.

A chunk may be internally valid while still being incompatible with its neighbors because it was built from:

- an older edit revision;
- a different operation set;
- incomplete neighbor data;
- corrupted shared samples;
- duplicate but conflicting worker output;
- arrival-order-dependent aggregation.

Publishing such a chunk would turn a temporary scheduling inconsistency into visible world geometry.

## 2. Snapshot contract

Each candidate chunk snapshot records:

- integer chunk cell origin;
- local and global cell resolution;
- semantic world revision;
- hash of the ordered/versioned operation set;
- signatures for all six inclusive boundary-vertex faces;
- a stable snapshot identity hash.

The publication coordinator knows the complete expected chunk set for the reference domain. It rejects publication when any snapshot is missing, stale, semantically mismatched, face-incompatible, or conflicts with another snapshot for the same origin.

The current reference uses all-or-nothing publication. This is deliberately stricter than a future streaming system because it gives an unambiguous correctness baseline.

## 3. CHN-004 — arrival-order independence

The same 64 valid snapshots are submitted in three deterministic orders:

1. spatial enumeration order;
2. reverse order;
3. snapshot-hash order.

Every order accepts all 64 chunks and produces publication hash `06237ba1`.

**Decision:** worker completion order must not alter world identity. Publication identity is derived from canonical snapshot order, not message arrival order.

## 4. CHN-005 — stale semantic state

One chunk at origin `[16,16,16]` is generated from revision 6 and the pre-edit operation set while the publication target requires revision 7.

The coordinator detects:

- one stale revision;
- one operation-set mismatch;
- three incompatible shared faces;
- zero accepted chunks.

The experiment passes because the invalid neighborhood is rejected before publication.

**Decision:** revision and operation-set identity are separate mandatory checks. Matching geometry by accident would not make stale semantic state valid.

## 5. CHN-006 — corrupted shared sample

One boundary sample in the same target chunk is modified while its revision and operation-set hash remain current.

The coordinator detects exactly one shared-face mismatch, no stale revision, no operation mismatch, and accepts zero chunks.

**Decision:** semantic version agreement is necessary but insufficient. Shared numeric boundary evidence must also agree.

## 6. Central rule

> Local completion is not publication authority.

A chunk becomes publishable only as part of a validated snapshot neighborhood. Rendering and collision generation must consume committed publication sets, never arbitrary worker completion events.

## 7. Bounded conclusion

The phase supports:

- canonical publication independent of arrival order;
- explicit semantic revision and operation-set validation;
- exact shared-face scalar signatures;
- duplicate-conflict detection;
- rejection before geometry becomes visible.

It does not yet support:

- partial neighborhood activation;
- independently persisted disk snapshots;
- worker transport and cancellation;
- coarse–fine neighbors;
- asynchronous edit commits during publication;
- higher-order Hermite, gradient, or feature constraints;
- production streaming.

## 8. Next falsification gate

1. partial publication neighborhoods with dependency closure;
2. persisted snapshots and halo version stamps;
3. edit commit racing against chunk generation;
4. deterministic worker cancellation and replacement;
5. first coarse–fine transition baseline;
6. thin topology-critical features across that transition;
7. shared persistent-feature certificates in addition to scalar faces.
