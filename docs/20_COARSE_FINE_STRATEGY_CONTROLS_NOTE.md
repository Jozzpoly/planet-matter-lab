# Coarse–Fine Strategy Controls v0

Status: comparison of two tempting but semantically invalid transition responses

## 1. Purpose

PR #11 froze the simplest adaptive failure: fine and coarse scalar samples agree, yet independent surface extraction leaves two open components. This phase evaluates two obvious responses before investing in a true three-dimensional transition operator.

Neither response is promoted because it looks closed. Both are tested against topology and local surface geometry.

## 2. Candidate A — planar angular zipper

The open fine and coarse interface vertices are deduplicated independently, sorted by angle around the shared plane, and connected by a coplanar triangle strip.

### Topological result

Across eight deterministic sphere scenes:

- boundary edges become zero in 8/8;
- one connected component remains in 7/8;
- full topology checks pass in 5/8;
- two shifted scenes contain non-manifold edges;
- the highest shifted resolution breaks into three components despite zero boundary and non-manifold edges.

This again proves that one mesh-validity metric cannot protect semantic topology.

### Geometric result

Every transition triangle lies in the LOD interface plane. Its normal therefore points approximately along the transition axis rather than along the analytic sphere normal.

Across all scenes:

- mean area-weighted bridge normal error is 88.321–90 degrees;
- normal-contract passes are 0/8;
- final candidate passes are 0/8;
- bridge truth distance remains small and shrinks with resolution, showing that positional proximity alone can hide a fundamentally wrong tangent geometry.

The zipper is a skirt-like cover. It may close a visible crack while inserting an artificial planar scar into the material projection.

### Decision

Reject every coplanar zipper or skirt as a semantic coarse–fine solution. Retain it only as a negative control demonstrating that zero boundary edges and small positional error can coexist with wrong local geometry.

## 3. Candidate B — coarse-boundary refinement retreat

Fine extraction is extended by whole coarse-cell layers into the coarse region, moving the unresolved boundary after every extension.

### Result

No scenario obtains a valid transition while the coarse side still contributes surface triangles. Every active transition remains two open components.

Closure occurs only when:

- the transition plane has moved beyond the sphere;
- coarse triangle count reaches zero;
- 87.5–91.67% of the x domain has become fine;
- refinement width reaches 10.5–11.667 world units.

### Decision

Reject boundary-layer refinement as an active-surface transition operator. Retain only the operational rule that an LOD boundary may be harmless when it lies in provably empty or completely filled material outside the active narrow band.

## 4. Combined finding

The controls fail for complementary reasons:

- planar zipper adds topology without reconstructing the three-dimensional surface;
- refinement retreat preserves the extractor but evades the transition instead of resolving it.

A genuine adaptive solution must own a finite three-dimensional transition volume. It must replace neighboring fine/coarse projection cells transactionally, not paste cover geometry onto their open boundaries.

## 5. Requirements for the next candidate

The next candidate must:

1. reconstruct a finite 3D transition slab or explicit 2:1 transition cells;
2. replace, not overlap, the neighboring surface layers;
3. produce zero boundary and non-manifold edges;
4. produce the expected connected components and topology;
5. preserve bounded truth distance and surface-normal error;
6. define deterministic transition-cell ownership;
7. preserve compatible narrow-band scalar and revision dependencies;
8. later support multiple loops, tunnels, thin shells, material boundaries, and sharp feature certificates.

## 6. Next gate

Build a deliberately small 3D transition slab for the single-loop sphere. Its first control may use a joint high-resolution slab, but it must expose where the slab exits into the coarse region. The goal is to identify the minimal volumetric transition topology before designing a reusable transition-cell table.
