# Coarse–Fine Strategy Controls v0

Generated deterministically by `npm run results:coarse-fine-strategies`.

This phase compares two deliberately simple responses to the frozen PR #11 failure. Both are negative controls, not promoted transition operators.

## Planar angular zipper

The fine and coarse interface vertices are independently deduplicated, sorted by angle around the interface plane, and connected by a coplanar triangle strip.

| Fine resolution | Grid phase | Bridge triangles | Boundary edges | Non-manifold edges | Components | Mean bridge normal error | Max bridge truth distance (fine cells) | Surface error | Topology | Candidate |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 24 | 0, 0, 0 | 168 | 0 | 0 | 1 | 90.000° | 0.069557 | 0.707% | pass | fail |
| 24 | 0.25, -0.25, 0.1 | 176 | 0 | 0 | 1 | 88.321° | 0.103348 | 0.694% | pass | fail |
| 32 | 0, 0, 0 | 224 | 0 | 0 | 1 | 90.000° | 0.076454 | 0.392% | pass | fail |
| 32 | 0.25, -0.25, 0.1 | 232 | 0 | 1 | 1 | 88.743° | 0.063202 | 0.389% | fail | fail |
| 40 | 0, 0, 0 | 288 | 0 | 0 | 1 | 90.000° | 0.069438 | 0.253% | pass | fail |
| 40 | 0.25, -0.25, 0.1 | 296 | 0 | 2 | 1 | 88.996° | 0.058553 | 0.250% | fail | fail |
| 48 | 0, 0, 0 | 344 | 0 | 0 | 1 | 90.000° | 0.045084 | 0.175% | pass | fail |
| 48 | 0.25, -0.25, 0.1 | 350 | 0 | 0 | 3 | 89.163° | 0.045553 | 0.174% | fail | fail |

The zipper removes boundary edges in all eight scenes, but only seven remain one component and only five pass the manifold topology gate. More importantly, every bridge fails the analytic normal contract: mean normal error is between 88.321° and 90.000°. The strip lies in the LOD interface plane, so it is a skirt-like cover rather than a reconstruction of the sphere surface.

Small bridge area and decreasing global area/volume error do not excuse the wrong local tangent geometry.

## Coarse-boundary refinement retreat

Fine extraction is extended by whole coarse-cell layers into the coarse half. The new transition is measured after each extension.

| Fine resolution | Grid phase | Layers until closed | Final plane | Physical refinement width | Refined x fraction | Remaining coarse triangles | Valid active transitions |
|---:|---|---:|---:|---:|---:|---:|---:|
| 24 | 0, 0, 0 | 5 | 11.666667 | 11.666667 | 0.916667 | 0 | 0 |
| 24 | 0.25, -0.25, 0.1 | 5 | 11.958333 | 11.666667 | 0.916667 | 0 | 0 |
| 32 | 0, 0, 0 | 6 | 10.500000 | 10.500000 | 0.875000 | 0 | 0 |
| 32 | 0.25, -0.25, 0.1 | 6 | 10.718750 | 10.500000 | 0.875000 | 0 | 0 |
| 40 | 0, 0, 0 | 8 | 11.200000 | 11.200000 | 0.900000 | 0 | 0 |
| 40 | 0.25, -0.25, 0.1 | 8 | 11.375000 | 11.200000 | 0.900000 | 0 | 0 |
| 48 | 0, 0, 0 | 9 | 10.500000 | 10.500000 | 0.875000 | 0 | 0 |
| 48 | 0.25, -0.25, 0.1 | 9 | 10.645833 | 10.500000 | 0.875000 | 0 | 0 |

Every row with active coarse surface remains two open components. Closure occurs only after the transition plane has moved beyond the sphere and the coarse side contributes zero triangles.

## Summary

- Zipper boundary-closed scenarios: 8/8
- Zipper one-component scenarios: 7/8
- Zipper topology passes: 5/8
- Zipper normal passes: 0/8
- Zipper candidate passes: 0/8
- Zipper non-manifold scenarios: 2
- Valid active-surface refinement transitions: 0
- Closures caused by eliminating coarse surface: 8/8
- Minimum refined x fraction before closure: 0.875
- Minimum physical refinement width before closure: 10.500

## Decision

- Integrity: **pass**.
- Candidate assessment: **fail**.

A planar angular zipper may close boundary loops, but it is a skirt-like cover whose normals are grossly inconsistent with the analytic surface and whose topology also fails under phase variation. Refining coarse boundary layers never repairs an active-surface transition; it only succeeds after the transition plane leaves the surface and the coarse side contributes no triangles.

The next serious candidate must replace a finite three-dimensional transition slab or use explicit transition cells. A coplanar patch can hide a crack without representing the material surface.
