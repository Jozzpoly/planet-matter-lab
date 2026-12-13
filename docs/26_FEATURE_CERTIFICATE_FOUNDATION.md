# Feature Certificate Foundation v0

## Status

Candidate assessment:

```text
data-contract-pass-extractor-unproven
```

This phase defines the smallest currently defensible semantic record for one exact plane and one exact two-plane crease. It does not promote any visible-surface extractor.

## Problem

The Transition Stress battery established that scalar-only Marching Tetrahedra can preserve a closed surface and exact adaptive exits while replacing an exact plane or crease with interpolated triangles. The same isolated sharp-intersection topology failure also appears in the full-fine control.

Increasing scalar resolution reduces some geometric error but does not preserve feature identity. A normal reconstructed from a scalar gradient is not evidence that the system still knows which authored wall, cut, material boundary, or crease produced it.

The next representation therefore needs information that survives independently from:

- the current scalar sampling lattice;
- cell size and grid phase;
- chunk partitioning and arrival order;
- LOD refinement or coarsening;
- the current render mesh;
- the current collision projection.

## Authority hierarchy

### 1. Authoritative feature certificate

The certificate owns semantic meaning and persistent identity.

### 2. Derived cell evidence

A cell may derive point-normal samples, surface IDs, and crease-in-cell incidence from the certificate. These records are disposable and can be regenerated at any LOD.

### 3. Surface projection

Triangles, vertices, QEF solutions, collision faces, and debug lines are projections. They never become the owner of the feature merely because they are visible.

## Plane primitive

A plane surface is represented as:

```text
P = (surfaceId, n, d, materialSide)
```

with:

```text
||n|| = 1
P(x) = n · x - d
material exists on P(x) <= 0
```

The sign is part of the contract. Replacing `(n,d)` with `(-n,-d)` would preserve the geometric plane but reverse the material half-space and is therefore not the same primitive.

## Crease primitive

A crease is represented as the explicit incidence of two non-parallel feature surfaces:

```text
C = (creaseId, surfaceAId, surfaceBId, anchor, direction)
```

The line is the exact set:

```text
P_A(x) = 0
P_B(x) = 0
```

Its direction is:

```text
direction = normalize(n_A × n_B)
```

with deterministic sign canonicalization. Its anchor is the point on the line closest to the coordinate origin, not an arbitrary point inherited from a previous mesh.

This distinction matters under rigid translation. Translating an arbitrary old anchor produces another valid point on the transformed line, but not necessarily the transformed certificate's canonical anchor.

Near-parallel planes are rejected rather than allowed to create an unstable or effectively infinite numerical crease.

## Certificate v0 record

```text
FeatureCertificate = {
  schema,
  id,
  revision,
  kind,
  ownerOperationId,
  hostFieldId,
  hostSurfaceId,
  composition,
  queryBounds,
  surfaces,
  hostBoundaries,
  creases,
  signature
}
```

### Required ownership

- `id` identifies the persistent feature certificate;
- `ownerOperationId` identifies the authored or procedural operation that owns its lifecycle;
- `hostFieldId` identifies the authoritative matter field against which the feature is composed;
- `hostSurfaceId` identifies the host boundary involved in derived feature rims;
- `revision` changes when the certificate's semantic content changes;
- `signature` deterministically identifies the complete certificate content.

A feature certificate without an owner, host field, host surface, finite support envelope, or valid primitive count is rejected.

### Supported composition

Version 0 supports only:

```text
intersection
```

For a plane or wedge cut, material satisfies the host field and all certificate half-space constraints. Other Boolean operations are intentionally outside the current contract.

## Surface and incidence IDs

A plane certificate owns one stable feature-surface ID.

A crease certificate owns:

- two stable feature-surface IDs;
- one stable crease ID connecting those surfaces;
- one derived host-boundary incidence ID for each feature surface.

The host-boundary records state that a feature surface may intersect the host surface. They do not yet provide the exact finite intersection curve. That requires host-field arbitration in a later gate.

## Query support

`queryBounds` is a conservative finite AABB used to locate potentially affected regions.

It is not:

- the exact finite boundary of the authored plane patch;
- a clipping surface;
- a replacement for host-field intersection;
- authoritative geometry.

Using an AABB wall as part of the reconstructed feature would be a contract violation.

## Derived cell evidence

For an overlapping cell, the current projection may derive:

```text
surfaceSamples = (point, normal, surfaceId)
creaseEvidence = (creaseId, surfaceIds, anchor, direction)
```

Surface samples are exact intersections between a feature plane and cell edges. Their normals come from the exact certificate primitive rather than a finite-difference scalar gradient.

Crease evidence is emitted when the exact analytic crease line intersects the cell AABB. It does not require any cell edge to hit the line.

The certificate ID and signature accompany every derived evidence record.

## Why Hermite samples alone are insufficient

A point-normal sample can say:

```text
this grid edge crossed some surface here with this normal
```

It cannot by itself guarantee:

- that two samples belong to the same persistent wall;
- that two walls form one authored crease;
- that the relation survives a different grid phase;
- that coarse and fine cells refer to the same feature;
- that a crease exists when no grid edge intersects it;
- that a later edit should split, preserve, or delete the feature.

The foundation sweep found 320 crease-containing cells in which no derived cell-edge point landed on the exact crease. Explicit surface adjacency still preserved the crease ID in every one of those cells.

## Invariants

### Identity invariance

For unchanged semantic content, certificate, surface, host-boundary, and crease IDs remain stable across:

- grid phase;
- resolution;
- cell partition;
- chunk arrival order.

### Equation invariance

Every derived surface point satisfies its authoritative plane equation within the declared numerical tolerance.

Every crease anchor lies on both planes, and every crease direction is orthogonal to both plane normals.

### Rigid-transform meaning

A rigid transform updates plane equations, support bounds, revision, and content signature while preserving semantic IDs.

### Partition invariance

Grouping cells into chunks and reversing chunk/cell arrival order must reproduce one canonical derived-evidence identity after global addressing and sorting.

This is only a foundation-level partition test. It is not yet the full dependency-scoped publication and revision protocol proven by the existing `CHN-*` experiments.

### Bounded support

Cells outside the conservative query AABB derive no certificate evidence.

### Single semantic owner

The certificate owns feature meaning. Cell evidence and meshes are projections and cannot independently claim ownership of the same feature.

## Foundation battery

The battery contains:

- plane and two-plane crease;
- identity, rotated/translated, and compound-rotated/translated transforms;
- resolutions 8, 16, and 24;
- aligned and shifted grid phases;
- monolithic and reversed chunk-arrival derivation.

Total scenarios: `36`.

Results:

- complete pass: `36/36`;
- exact primitive equations: `36/36`;
- stable IDs: `36/36`;
- partition-order independence: `36/36`;
- explicit adjacency retained: `36/36`;
- one certificate signature across LOD and phase: pass;
- maximum plane-equation error: approximately `7.77e-16`;
- maximum unit-normal error: approximately `2.22e-16`;
- maximum crease-equation error: approximately `2.22e-16`;
- crease cells without a coincident line sample: `320`.

The reproducible evidence is frozen in:

- `results/FEATURE_CERTIFICATE_FOUNDATION_V0.md`;
- `results/feature-certificate-foundation-v0.canonical.json`.

## Kill criteria

The certificate candidate is rejected or redesigned if any later phase requires one of the following:

1. deriving stable feature IDs from triangle or sample position;
2. changing certificate identity merely because LOD or grid phase changed;
3. losing a crease because no grid edge crossed the exact line;
4. accepting numerically parallel planes as a valid crease;
5. treating query AABB faces as authored feature geometry;
6. allowing a render or collision mesh to become a second authority;
7. letting chunk order change canonical derived evidence;
8. changing material side through plane sign canonicalization;
9. requiring a global rebuild after a local certificate revision;
10. duplicating the same feature under the host field and a detached representation.

## Explicitly unproven

This phase does not prove:

- feature-preserving mesh reconstruction;
- exact clipping of a feature patch against a curved host surface;
- QEF stability or Dual Contouring connectivity;
- preservation of transition-slab fine and coarse exits;
- full chunk publication, revision, and crash recovery for certificates;
- certificate destruction, splitting, merging, degradation, or baking;
- material composition beyond one intersection operation;
- collision, load transfer, or exact-structure contact;
- LOD edge and corner meetings;
- curved persistent feature surfaces.

## Next gate

The same authoritative certificate must drive two projections of the same scene:

1. scalar-only Marching Tetrahedra control;
2. feature-constrained candidate.

The candidate is promoted only if it preserves, simultaneously:

- surface and crease IDs;
- plane and crease geometry;
- expected topology;
- exact adaptive transition exits;
- deterministic partition publication;
- bounded local support;
- Foundation Grounding draft/applied/evidence/view ownership.

A visually sharp result without these invariants is not a pass.
