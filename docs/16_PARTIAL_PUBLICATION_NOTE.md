# Partial Chunk Publication v0

Status: sixth volumetric systems phase

## 1. Problem

The all-or-nothing publication coordinator is a strong correctness reference but cannot stream a planet. Waiting for every chunk in a domain would make local activation scale with unrelated world state.

The next question is therefore:

> What is the smallest explicit dependency closure that permits one target chunk to become visible without allowing unrelated failures to change its result?

## 2. Reference dependency rule

For the current uniform scalar and marching-tetrahedra pair, a target chunk depends on:

- its own snapshot;
- each existing face-neighbor snapshot.

An interior single target therefore has seven dependencies. Shared boundary samples, semantic revision, operation-set identity, structure, and duplicate conflicts are validated only inside this closure.

Snapshots outside the closure are recorded as extraneous evidence but do not affect target publication.

This rule is deliberately minimal. It is not yet sufficient for diagonal stencils, wide filters, feature graphs, stress propagation, navigation, or coarse-fine transitions.

## 3. CHN-007 — scoped arrival-order independence

One interior target at `[8,8,8]` is evaluated while all 64 domain snapshots arrive in spatial, reverse, and hash order.

Every order produces:

- one accepted target;
- seven relevant dependencies;
- 57 extraneous snapshots;
- publication hash `61a88751`.

## 4. CHN-008 — missing dependency

The `+X` neighbor at `[16,8,8]` is omitted.

The coordinator observes six of seven dependencies, identifies the missing origin exactly, and publishes zero targets.

## 5. CHN-009 — stale dependency

The same neighbor is generated from the previous semantic revision and operation set.

The coordinator detects one stale dependency, one operation mismatch, one shared-face mismatch, and publishes zero targets.

## 6. CHN-010 — unrelated failure isolation

A far chunk at `[24,24,24]`, outside the seven-snapshot closure, is stale.

The target still publishes with hash `61a88751`. The stale extraneous snapshot does not enter dependency validation.

This is the first evidence that one broken distant chunk need not stall an unrelated correct region.

## 7. CHN-011 — adjacent targets

Targets `[8,8,8]` and `[16,8,8]` are published together.

Their independent seven-snapshot closures would total fourteen entries, but the union contains twelve unique dependencies. Both targets publish with hash `967aea67`.

Dependency closure is therefore a set union, not a per-target duplication cost.

## 8. CHN-012 — corrupted scoped boundary

One shared boundary value in the `+X` dependency is corrupted while semantic revision remains current.

The coordinator detects exactly one face mismatch, no false semantic-staleness signal, and publishes zero targets.

## 9. Decision

Retain target-scoped dependency closure as the bridge from all-or-nothing validation toward streaming.

A failure blocks a target only when it intersects that target's declared dependency closure. Conversely, every declared dependency is mandatory: absence, staleness, corruption, or conflict prevents publication.

## 10. Explicit limitations

- one-hop face dependencies only;
- no diagonal or semantic feature dependencies;
- no asynchronous revision transition;
- no coarse-fine neighbors;
- no persistent feature certificates;
- no worker transport, cancellation, or replacement;
- no proof that the current closure is sufficient for future reconstruction methods.

## 11. Next falsification gate

1. derive dependency closure from an explicit algorithm stencil instead of hard-coding six faces;
2. race a semantic edit commit against in-flight snapshots;
3. persist snapshots and halo version records;
4. test deterministic cancellation and replacement;
5. build the first coarse-fine transition baseline;
6. place thin topology and persistent features across the transition;
7. expand publication signatures to gradients and feature certificates.
