# Naive Coarse–Fine Boundary Baseline v0

Status: first direct adaptive-resolution falsification gate

## 1. Purpose

Planetary scale requires adaptive resolution. This phase intentionally avoids transition cells, stitching, skirts, or topology repair. Its purpose is to freeze the simplest 2:1 failure that future transition strategies must actually solve.

## 2. Construction

A sphere of radius 10 is embedded in a cubic domain of half-extent 14. One plane splits the domain:

- the left half uses fine cell size `h`;
- the right half uses coarse cell size `2h`;
- both grids sample the same analytic signed-distance field;
- coarse grid phase is chosen so every coarse interface vertex coincides with every second fine interface vertex;
- the same deterministic marching-tetrahedra extractor is run independently on each half;
- the two triangle soups are concatenated without modification.

Four fine resolutions and two grid phases produce eight scenarios.

## 3. Scalar agreement control

Every shared coarse-lattice sample agrees exactly in every scenario. The maximum shared scalar delta is zero.

Therefore any resulting seam is not caused by stale values, coordinate drift, or semantic disagreement. It is caused by incompatible surface connectivity and independently reconstructed interface curves.

## 4. Topological result

Every full-fine control is one closed component with zero boundary and non-manifold edges.

Every mixed 2:1 result has:

- two connected surface components;
- zero non-manifold edges;
- between 176 and 356 boundary edges.

Boundary-edge count increases with resolution because finer curves contain more unmatched transition segments. Refinement reduces geometric error but does not repair topology.

## 5. Geometric result

The sampled fine/coarse interface gap decreases in world units and reaches roughly 0.05 fine cell at the highest tested resolution. Global area and volume errors also decrease.

These trends are not acceptance evidence. An open two-component surface can approximate global area and volume increasingly well while remaining invalid for collision, material ownership, topology, and watertight rendering.

## 6. Central decision

Reject independent extraction plus concatenation as a coarse-fine transition strategy.

Retain this phase as the mandatory negative baseline. A future strategy must demonstrate all of the following against the same scenes:

1. zero boundary edges at the transition;
2. zero non-manifold edges;
3. one expected connected component;
4. deterministic output across grid phases and processing order;
5. bounded deviation from the analytic surface;
6. no hidden skirts or duplicate overlapping matter;
7. conservation-compatible ownership of transition cells;
8. a path to thin and sharp persistent features.

## 7. What this does not decide

This phase does not select between:

- transition-cell lookup tables;
- coarse-face subdivision constrained by fine crossings;
- dual-contouring or Hermite transition operators;
- common interface remeshing;
- temporary local refinement of coarse cells;
- persistent feature certificates.

It only establishes the failure they must beat.

## 8. Next gate

Compare a minimal common-interface remesh and temporary coarse-boundary refinement. Skirts may be measured as a visual control but cannot qualify as a semantic solution because they add cover geometry without reconciling matter topology.
