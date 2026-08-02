# Independent Chunk Contracts v0

Status: fourth volumetric systems phase

## 1. Question

The topology phase proved that one shared global scalar grid can be partitioned into extraction regions without changing the result. That was not yet chunking: the regions still read one array and one sampler instance.

This phase asks a narrower and harder question:

> Can chunks that allocate and sample their own scalar data reproduce the exact monolithic result without copying neighbor-owned cells or relying on a shared value array?

## 2. Explicit chunk contract

The tested contract is:

1. Global lattice vertices are addressed by integer triples.
2. A chunk owns a half-open cell interval `[min, max)` on each axis.
3. It stores the inclusive vertex interval required by those owned cells.
4. Vertex world positions are derived directly from the global integer coordinate, global cell size, and one global phase.
5. Positions are never produced by repeatedly adding local origins.
6. Every chunk evaluates the same versioned semantic operation set.
7. Each cell is extracted exactly once by its owner.
8. Publication requires boundary and canonical-triangle validation.

The inclusive shared boundary vertices are independently computed, not shared by reference. Exact equality therefore tests the coordinate contract itself.

## 3. CHN-001 — independent sampling equivalence

A 32³ domain is divided into 64 chunks of 8³ owned cells. Each chunk allocates its own vertex array and independently evaluates the analytic sphere field.

The combined chunk mesh and the monolithic mesh both contain 15,540 triangles and canonical hash `d289fae4`. The combined mesh has zero boundary and non-manifold edges, one connected component, and Euler characteristic 2.

This is exact triangle-set equivalence under the current deterministic CPU implementation, not merely visual similarity.

## 4. CHN-002 — edit crossing chunk boundaries

A spherical subtraction centered at the global origin crosses the intersection of eight chunks. Every chunk replays the same operation identifier and parameters.

The monolithic and independent-chunk results both contain 16,404 triangles and canonical hash `ca1a40a3`. The reconstructed body has two components and total Euler characteristic 4, matching an outer sphere plus one internal cavity.

This supports a procedural-base-plus-versioned-local-operations model, provided every affected chunk resolves the same operation set before publication.

## 5. CHN-003 — deliberate contract violations

Two faults are injected into one chunk at origin `[16,16,16]`:

- **missing edit:** the chunk evaluates the pre-edit field;
- **coordinate drift:** the chunk shifts its lattice by 0.05 cell on X.

The missing edit changes triangle count by -150 and creates 30 boundary edges. The coordinate drift changes triangle count by +24 and creates 156 boundary edges. Both canonical hashes differ from the monolithic reference.

The important result is not merely that faults look bad. The current evidence pipeline detects and rejects them numerically.

## 6. Decision

Retain the following as a leading chunk-coordinate contract:

- integer global lattice coordinates;
- half-open cell ownership;
- inclusive independently derived boundary vertices;
- versioned semantic edit replay;
- deterministic cell ownership;
- canonical and topological publication checks.

Do not yet claim production seam freedom. The evidence does not cover independently persisted halos, asynchronous edit races, worker merge order, floating-origin handoff, adaptive resolution, or coarse-fine boundaries.

## 7. Architectural implication

Chunking is not allowed to define geometry. It is a storage, scheduling, and ownership partition over one global matter coordinate contract.

A chunk boundary is acceptable only when deleting or moving the boundary would leave the represented world unchanged.

## 8. Next falsification gate

1. independently persisted halo samples with version stamps;
2. stale and partially updated edit sets;
3. asynchronous chunk publication order;
4. coarse-fine transition surfaces;
5. a topology-critical feature exactly on a coarse-fine boundary;
6. worker execution, progress, cancellation, and deterministic merge;
7. a persistent-feature record that survives coarsening.
