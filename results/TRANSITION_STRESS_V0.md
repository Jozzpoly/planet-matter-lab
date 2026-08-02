# Transition Stress Lab v0

Integrity: **pass**  
Candidate assessment: **warning**

## Purpose

Move the finite 2:1 transition slab away from the favorable central split and intersect it with exact planar and wedge features. Topology/exit validity is measured separately from sharp-feature fidelity.

## Summary

| Gate | Result |
|---|---:|
| Scenarios | 36 |
| Expected topology | 35/36 |
| Exact fine and coarse exits | 36/36 |
| Duplicate-free | 36/36 |
| Visible sharp-feature loss | 36/36 |
| Maximum failing feature-area fraction | 32.7652% |
| Maximum feature-normal error | 94.1100° |

## Baseline-control diagnosis

The only topological failure occurs for the aligned plane-cut at resolution 40 and split offset +2.

| Projection | Boundary edges | Components | Euler χ | Exact exits |
|---|---:|---:|---:|---|
| Transition slab | 3 | 2 | 4 | pass |
| Full fine control | 3 | 2 | 4 | n/a |

The three-edge topology failure is reproduced by the full-fine control. It is a shared scalar-only extraction failure at the exact sharp intersection, not a failure of the transition exits.

## Scenario rows

| Scene | Fine resolution | Phase | Split offset | Topology | Exact exits | Boundary | Non-manifold | Sharp failing area | Sharp mean | Sharp max | Truth distance | Hash |
|---|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---|
| plane-cut | 24 | 0, 0, 0 | -2 | pass | pass | 0 | 0 | 31.3492% | 10.8488° | 84.3035° | 0.70773 h | f9508c37 |
| plane-cut | 24 | 0, 0, 0 | 0 | pass | pass | 0 | 0 | 23.3164% | 7.4574° | 84.3035° | 0.70773 h | 1d61fe90 |
| plane-cut | 24 | 0, 0, 0 | 2 | pass | pass | 0 | 0 | 17.6345% | 5.5948° | 85.6168° | 0.47691 h | 39a643cc |
| plane-cut | 24 | 0.25, -0.25, 0.1 | -2 | pass | pass | 0 | 0 | 28.9883% | 10.6544° | 70.2951° | 0.98483 h | fce3557e |
| plane-cut | 24 | 0.25, -0.25, 0.1 | 0 | pass | pass | 0 | 0 | 24.8248% | 7.8615° | 71.0626° | 0.81547 h | 31f220e8 |
| plane-cut | 24 | 0.25, -0.25, 0.1 | 2 | pass | pass | 0 | 0 | 18.4988% | 5.5097° | 63.8044° | 0.46702 h | 4b6ddfaa |
| plane-cut | 32 | 0, 0, 0 | -2 | pass | pass | 0 | 0 | 22.8489% | 7.5283° | 85.2653° | 0.87549 h | 6235c31e |
| plane-cut | 32 | 0, 0, 0 | 0 | pass | pass | 0 | 0 | 18.9801% | 5.8603° | 65.1046° | 0.74105 h | 720b6002 |
| plane-cut | 32 | 0, 0, 0 | 2 | pass | pass | 0 | 0 | 15.6631% | 4.7300° | 65.1046° | 0.60584 h | 1e1dcbe5 |
| plane-cut | 32 | 0.25, -0.25, 0.1 | -2 | pass | pass | 0 | 0 | 24.7807% | 8.2257° | 81.1196° | 1.15545 h | 47ebea10 |
| plane-cut | 32 | 0.25, -0.25, 0.1 | 0 | pass | pass | 0 | 0 | 21.2847% | 6.6207° | 69.9695° | 1.15545 h | 29851a34 |
| plane-cut | 32 | 0.25, -0.25, 0.1 | 2 | pass | pass | 0 | 0 | 16.3143% | 4.7674° | 77.5237° | 0.56936 h | b54ed7b5 |
| plane-cut | 40 | 0, 0, 0 | -2 | pass | pass | 0 | 0 | 17.3103% | 5.4592° | 62.9641° | 0.73377 h | c4e8d453 |
| plane-cut | 40 | 0, 0, 0 | 0 | pass | pass | 0 | 0 | 15.3878% | 4.6321° | 62.9641° | 0.73377 h | 2a9382b8 |
| plane-cut | 40 | 0, 0, 0 | 2 | fail | pass | 3 | 0 | 13.9146% | 4.3316° | 77.0000° | 0.73377 h | 3b35613a |
| plane-cut | 40 | 0.25, -0.25, 0.1 | -2 | pass | pass | 0 | 0 | 17.5061% | 5.4233° | 74.8048° | 0.84575 h | b14bd02b |
| plane-cut | 40 | 0.25, -0.25, 0.1 | 0 | pass | pass | 0 | 0 | 15.6498% | 4.6634° | 74.8048° | 0.81757 h | 7c16fd70 |
| plane-cut | 40 | 0.25, -0.25, 0.1 | 2 | pass | pass | 0 | 0 | 14.7159% | 4.3030° | 86.4727° | 0.81757 h | 68f93ea5 |
| rotated-wedge | 24 | 0, 0, 0 | -2 | pass | pass | 0 | 0 | 32.7652% | 10.2054° | 73.8538° | 0.78979 h | da0e41b4 |
| rotated-wedge | 24 | 0, 0, 0 | 0 | pass | pass | 0 | 0 | 27.3620% | 7.8884° | 63.1223° | 0.67229 h | c1348881 |
| rotated-wedge | 24 | 0, 0, 0 | 2 | pass | pass | 0 | 0 | 22.9974% | 6.4631° | 85.1236° | 0.48449 h | e306c2ec |
| rotated-wedge | 24 | 0.25, -0.25, 0.1 | -2 | pass | pass | 0 | 0 | 31.3102% | 9.9295° | 82.5304° | 1.05246 h | 139a781c |
| rotated-wedge | 24 | 0.25, -0.25, 0.1 | 0 | pass | pass | 0 | 0 | 25.0575% | 7.3183° | 62.7132° | 0.69161 h | 63eefba7 |
| rotated-wedge | 24 | 0.25, -0.25, 0.1 | 2 | pass | pass | 0 | 0 | 21.0237% | 6.3156° | 84.5574° | 0.50303 h | 4c0fcc15 |
| rotated-wedge | 32 | 0, 0, 0 | -2 | pass | pass | 0 | 0 | 25.4098% | 7.0452° | 94.1100° | 0.83561 h | a70ecfb9 |
| rotated-wedge | 32 | 0, 0, 0 | 0 | pass | pass | 0 | 0 | 19.8221% | 5.6300° | 88.2868° | 0.59756 h | 1602e5b3 |
| rotated-wedge | 32 | 0, 0, 0 | 2 | pass | pass | 0 | 0 | 16.4545% | 4.8812° | 88.2868° | 0.50465 h | 1edc458d |
| rotated-wedge | 32 | 0.25, -0.25, 0.1 | -2 | pass | pass | 0 | 0 | 24.4697% | 7.2819° | 91.0286° | 0.75244 h | b8e34d95 |
| rotated-wedge | 32 | 0.25, -0.25, 0.1 | 0 | pass | pass | 0 | 0 | 19.1962% | 5.8003° | 80.5194° | 0.53842 h | b59bb3cc |
| rotated-wedge | 32 | 0.25, -0.25, 0.1 | 2 | pass | pass | 0 | 0 | 15.8368% | 4.9392° | 80.5194° | 0.47801 h | 60b45d92 |
| rotated-wedge | 40 | 0, 0, 0 | -2 | pass | pass | 0 | 0 | 19.7060% | 6.1343° | 89.1885° | 0.80715 h | 7f711aa5 |
| rotated-wedge | 40 | 0, 0, 0 | 0 | pass | pass | 0 | 0 | 16.3379% | 4.9744° | 85.6193° | 0.80715 h | 3eaa5054 |
| rotated-wedge | 40 | 0, 0, 0 | 2 | pass | pass | 0 | 0 | 13.0724% | 3.9733° | 86.3710° | 0.48088 h | c2bf40d0 |
| rotated-wedge | 40 | 0.25, -0.25, 0.1 | -2 | pass | pass | 0 | 0 | 19.7979% | 5.8029° | 94.0921° | 0.67062 h | bb2af4c3 |
| rotated-wedge | 40 | 0.25, -0.25, 0.1 | 0 | pass | pass | 0 | 0 | 16.3748% | 4.7880° | 89.1919° | 0.59235 h | 4770c0e1 |
| rotated-wedge | 40 | 0.25, -0.25, 0.1 | 2 | pass | pass | 0 | 0 | 14.1078% | 3.9928° | 89.1919° | 0.49220 h | 3655194b |

## Interpretation

The finite slab is stress-tested away from the central split and against exact planar and wedge features. Topology and exit validity are measured independently from sharp-feature fidelity; red feature evidence is expected to expose scalar-only reconstruction loss rather than being hidden by a topology pass.

A topological pass does not promote scalar-only reconstruction for engineered or persistent sharp features. Red triangles in `transition-stress.html` are evidence that an exact face or crease has been replaced by interpolated geometry.

The next representation gate is a persistent sharp-feature certificate or equivalent Hermite constraint. It must repair the shared full-fine and adaptive failure without weakening the exact transition-exit contract.
