# C0-S0b — sweep domain correction and next certification campaign

**Date:** 2026-12-06 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Working branch:** revival/boot-to-planet-v0  
**Parent source baseline:** bacc2662aa209e66c05dfe7c3bc36bc2a9efe242  
**Scope:** source correction, regression, and scientific sequencing. No renderer, mesh publication, whole-grid extractor, or matter authority was changed.

## 1. Why this work is on the critical path

The project vision requires one continuous, globally curved, genuinely volumetric world. The surface layer is only one projection of that world. In particular, C0-S is a neutral scalar-only reference for the continuous cube-trilinear source field; it must not receive Hermite normals or semantic feature data. C0-H and C0-E are later, distinct information contracts, not merely alternative meshing implementations.

The current scientific blocker is therefore not “make a mesh” or “draw a Reeb graph”. It is prove enough about the topology of one trilinear cell to know which boundary loops represent the same continuous zero-surface component. The event sweep is promising because each fixed-coordinate slice is bilinear and its saddle determinant is quadratic in the sweep coordinate. But an event graph built on invalid event intervals would only formalize a wrong partition.

## 2. Source-grounded defect

The previous implementation added every degenerate-slice candidate directly to eventLevels, even when its sweep coordinate lay outside the cell interval [0,1].

Two exactly related witnesses were replayed against the current GitHub source:
- [1,2,1,0.5,3,4,2,1.5], X sweep: q(w) = -2(1 - 0.5w)^2, exact repeated root at w=2;
- [0.5,1,2,1,1.5,2,4,3], X-reflected cell, exact repeated root at w=-1.

At each root, the four bilinear slice corner values are exactly zero, so the determinant root is accompanied by a coincident zero slice. It is not an event inside this cell. Before correction, the first witness returned eventLevels=[2] and interval [0,2]; the reflected witness returned eventLevels=[-1] and interval [-1,1]. Both violate the cell domain.

This is a deterministic source-level defect, not a performance issue or an uncertain floating-point corner case.

## 3. Correction

The sweep now:
- classifies degenerate determinant candidates into in-cell and out-of-cell lists;
- excludes out-of-cell candidates from the cell's event partition and from the in-cell stratified result kind;
- preserves out-of-cell candidates in outOfCellDegenerateSlices for diagnostic visibility;
- retains the existing rule that only strict interior event levels split the interval, while 0 and 1 remain the cell boundary endpoints.

The existing degenerateSlices diagnostic list remains available so the new classification is additive.

## 4. Verification

The source and test modules were fetched from the exact pre-change GitHub blobs, transformed only to remove ES module import/export syntax, and executed in an isolated V8 harness with a minimal node:test / node:assert/strict compatibility adapter.

| Check | Result | Evidence class |
|---|---:|---|
| Existing sweep suite | 10/10 | Isolated V8 source-blob harness |
| New outside-domain regression | 1 test across all 48 cube symmetries | Isolated V8 source-blob harness |
| Combined sweep suite | 11/11 | Isolated V8 source-blob harness |
| Native Node node --test | Not run | Open |
| Full npm test, npm run check, npm run build | Not run | Campaign 0 open |
| Browser / renderer | Not changed or tested | Not in scope |

The regression enumerates all 48 cube symmetries of one exact coincident-slice witness. The transformed sweep axis is selected from the axis permutation; the outside root is w=2 or w=-1 according to whether that axis is reflected. Every variant is retained as an outside-cell diagnostic, contributes no event levels, and leaves the only in-cell interval equal to [0,1].

## 5. What this does not solve

- Root coordinates are still located numerically after exact dyadic coefficient and discriminant predicates.
- root.error is an estimate, not a certified isolating interval.
- Event levels still use epsilon merging.
- The three probes per interval still do not prove topology constancy.
- Exact signs of the mixed coefficient and saddle-coordinate inclusion at algebraic roots are not fully certified.
- No event/Reeb adjacency graph, six-face attachment, interior component grouping, or full trilinear resolver exists.

The 11/11 result verifies this correction against the focused test harness; it does not upgrade the sweep into a certified topology algorithm.

## 6. Next campaigns — dependency order

### C0-S0b.1 — Event-domain and stratum contract
Define one authoritative event record with axis, event polynomial/root identity, certified domain class (outside, endpoint, interior), event kind, and stratum classification. Keep outside roots for diagnostics but never let them partition the cell. Treat endpoint events as boundary strata. Make identically-zero q(w), zero edges, zero corners, coincident faces, and repeated roots explicit non-ordinary cases.

### C0-S0b.2 — Exact event ordering and root isolation
The event set per axis contains:
- roots of the exact dyadic quadratic q(w);
- rational roots of the four affine sweep-parallel edge functions;
- exact cell endpoints 0 and 1.

Convert dyadic coefficients to an integer polynomial after removing common powers of two. Use exact degree, discriminant, and square-free/GCD handling. Isolate simple roots in disjoint rational/dyadic intervals with exact root counts; resolve rational edge events by exact evaluation of q(r), not coordinate epsilon. A quadratic-specific Sturm or equivalent exact sign-count method is enough here; do not add a general algebra dependency without evidence that it is needed. A repeated root is one event, not two nearby numerical roots. If exact equality/order is unresolved, return unresolved rather than merging.

Reference for the mathematical method: [FLINT — counting and isolating real roots over the integers](https://flintlib.org/doc/algorithms/polynomials/real-roots-integers.html). This is algorithmic lineage, not a proposed runtime dependency.

### C0-S0b.3 — Certified topology of open intervals
For each open interval between the complete ordered event set:
- prove that no slice-corner affine function has a zero in the interval;
- prove that q(w) has no root in the interval;
- evaluate exact signs at one rational witness strictly inside the certified interval;
- derive the bilinear contour signature from the invariant corner signs and determinant sign.

This replaces the three-probe heuristic as the evidence for topology constancy. If a sign predicate, face classification, or endpoint relation cannot be certified, mark the interval unresolved. Do not equate constant slice signature with global 3D surface connectivity; it only certifies the slice arrangement inside that sweep slab.

### C0-S0b.4 — Event transition and boundary attachment graph
Only after S0b.1–.3 pass: represent each regular contour component in a certified slab as a graph edge. Represent interior saddle events, sweep-parallel edge crossings, boundary events, repeated roots, and singular/coincident strata as explicitly typed nodes. Attach the first and last slab boundaries to the six-face boundary graph using canonical cube-edge identities. Define transition templates rather than inferring connectivity from proximity.

### C0-S0b.5 — Reconcile projections and validate physical components
Build X/Y/Z descriptors independently. Reconcile physical points and connected components using algebraic/geometric identity, not epsilon-based coordinate deduplication. Retain all R1 fixtures and eight R2 kill cases; add exact scale/sign transforms, all 48 cube symmetries, shared-cell adversarial tests, MCPro MC13/tunnel and exact-isovalue fixtures, anchor-line and non-manifold cases, plus an independent trilinear reference. Component counts are not accepted from projection-landmark counts.

**C0-S0b exit:** a topology-only, value-only descriptor that classifies regular components and boundary loops and explicitly distinguishes singular, coincident, non-manifold, and unresolved cases. Triangulation remains a separate projection stage.

### Parallel campaign lanes
- **Campaign 0 / EVD:** full exact-checkout native tests/check/build, package-to-commit binding, and additive provenance for source/build, truth, candidate, input information, interpolation/extraction, measurement implementation, config/seed, units/tolerances, and report digest. No Actions run without Owner approval.
- **Lane L:** keep the existing Workbench and Planet specimen operable. Improve only when a specific experiment needs a view or the current instrument blocks inspection. The local browser build ID does not attest package source SHA.
- **Tracks B and E:** after a shared provenance envelope is available, run bounded storage and global-geometry tests (memory/locality/phase/orientation for B; geodesics, transport/holonomy, precision/rebasing and sphere-to-ellipsoid for E). These studies do not need to wait for the full C0-S resolver, but they must not be used as evidence for C0-S.
- **C0-H, C0-E, matter transaction, Track D, and dynamic matter:** retain their dependency order from Campaign Plan V2. Do not accelerate them by allowing normals/features/ownership or adaptive data into the scalar-only reference.

## 7. Operating boundary

Only revival/boot-to-planet-v0 is writable. main and research/track-c-c0 remain read-only. No renderer, adaptive integration, field-derived edits, ownership transaction, or user launch action is authorized by this correction.
