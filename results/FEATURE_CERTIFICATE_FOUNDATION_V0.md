# Feature Certificate Foundation v0

Integrity: **pass**  
Candidate assessment: **data-contract-pass-extractor-unproven**

## Purpose

Test the smallest owned semantic record that can preserve an exact plane or the exact intersection of two planes independently from a scalar grid, mesh, cell size, grid phase, rigid orientation, and chunk arrival order.

This is a data-contract gate. It does not yet reconstruct a feature-preserving mesh.

## Certificate v0

Each certificate owns:

- stable certificate, operation, host-field, and host-surface IDs;
- one normalized material half-space for a plane, or two for a crease;
- stable surface IDs;
- stable host-boundary incidence IDs;
- an exact canonical line for a two-plane crease;
- a finite conservative query AABB;
- revision and deterministic content signature.

Hermite point-normal samples are derived cell evidence. They are not the authority.

## Summary

| Gate | Result |
|---|---:|
| Scenarios | 36 |
| Complete pass | 36/36 |
| Exact primitive equations | 36/36 |
| Stable feature IDs | 36/36 |
| Partition-order independence | 36/36 |
| Explicit adjacency retained | 36/36 |
| One certificate signature across LOD and phase | pass |
| Maximum plane-equation error | 7.772e-16 |
| Maximum unit-normal error | 2.220e-16 |
| Maximum crease-equation error | 2.220e-16 |
| Crease cells without a coincident line sample | 320 |

## Scenario rows

| Kind | Transform | Resolution | Phase | Cells | Samples | Crease cells | Crease cells without line sample | Surface error | Crease error | Partition | Signature | Evidence hash |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|---|---|---|
| plane | identity | 8 | 0, 0, 0 | 73 | 294 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 479693a1 | 66976e45 |
| plane | identity | 8 | 0.25, -0.25, 0.1 | 50 | 202 | 0 | 0 | 3.331e-16 | 0.000e+0 | pass | 479693a1 | ddfa77d7 |
| plane | identity | 16 | 0, 0, 0 | 205 | 822 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 479693a1 | 19398db3 |
| plane | identity | 16 | 0.25, -0.25, 0.1 | 165 | 662 | 0 | 0 | 3.331e-16 | 0.000e+0 | pass | 479693a1 | 2e4aa1e7 |
| plane | identity | 24 | 0, 0, 0 | 426 | 1498 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 479693a1 | a35df9d1 |
| plane | identity | 24 | 0.25, -0.25, 0.1 | 346 | 1386 | 0 | 0 | 3.331e-16 | 0.000e+0 | pass | 479693a1 | 5c5febfd |
| plane | z37-shifted | 8 | 0, 0, 0 | 77 | 310 | 0 | 0 | 3.331e-16 | 0.000e+0 | pass | 59e8fefc | 7b785907 |
| plane | z37-shifted | 8 | 0.25, -0.25, 0.1 | 66 | 266 | 0 | 0 | 3.331e-16 | 0.000e+0 | pass | 59e8fefc | 757e32f9 |
| plane | z37-shifted | 16 | 0, 0, 0 | 275 | 1102 | 0 | 0 | 4.441e-16 | 0.000e+0 | pass | 59e8fefc | 8ab3c1ea |
| plane | z37-shifted | 16 | 0.25, -0.25, 0.1 | 258 | 1034 | 0 | 0 | 4.441e-16 | 0.000e+0 | pass | 59e8fefc | defbd7ea |
| plane | z37-shifted | 24 | 0, 0, 0 | 580 | 2322 | 0 | 0 | 4.996e-16 | 0.000e+0 | pass | 59e8fefc | 93044a92 |
| plane | z37-shifted | 24 | 0.25, -0.25, 0.1 | 579 | 2318 | 0 | 0 | 7.772e-16 | 0.000e+0 | pass | 59e8fefc | 7dc75ee3 |
| plane | compound-shifted | 8 | 0, 0, 0 | 107 | 428 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 03e8d2aa | 0630d6ad |
| plane | compound-shifted | 8 | 0.25, -0.25, 0.1 | 93 | 372 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 03e8d2aa | c7a1fdd2 |
| plane | compound-shifted | 16 | 0, 0, 0 | 345 | 1380 | 0 | 0 | 7.772e-16 | 0.000e+0 | pass | 03e8d2aa | c0f7dbad |
| plane | compound-shifted | 16 | 0.25, -0.25, 0.1 | 369 | 1476 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 03e8d2aa | 138ee25e |
| plane | compound-shifted | 24 | 0, 0, 0 | 793 | 3173 | 0 | 0 | 5.551e-16 | 0.000e+0 | pass | 03e8d2aa | 0f7e62cf |
| plane | compound-shifted | 24 | 0.25, -0.25, 0.1 | 794 | 3177 | 0 | 0 | 7.772e-16 | 0.000e+0 | pass | 03e8d2aa | 9455aa50 |
| crease | identity | 8 | 0, 0, 0 | 103 | 476 | 13 | 13 | 4.441e-16 | 1.665e-16 | pass | ea28aef0 | 5f2e8018 |
| crease | identity | 8 | 0.25, -0.25, 0.1 | 68 | 329 | 11 | 11 | 4.996e-16 | 1.665e-16 | pass | ea28aef0 | 17fa0739 |
| crease | identity | 16 | 0, 0, 0 | 303 | 1328 | 22 | 18 | 3.331e-16 | 1.665e-16 | pass | ea28aef0 | 7dc8cffd |
| crease | identity | 16 | 0.25, -0.25, 0.1 | 243 | 1069 | 19 | 19 | 4.996e-16 | 1.665e-16 | pass | ea28aef0 | bd84f0fc |
| crease | identity | 24 | 0, 0, 0 | 651 | 2412 | 30 | 30 | 4.441e-16 | 1.665e-16 | pass | ea28aef0 | 8a5fe44f |
| crease | identity | 24 | 0.25, -0.25, 0.1 | 524 | 2236 | 28 | 28 | 3.886e-16 | 1.665e-16 | pass | ea28aef0 | 5aca43d9 |
| crease | z37-shifted | 8 | 0, 0, 0 | 120 | 554 | 9 | 9 | 4.441e-16 | 2.220e-16 | pass | 8c3ae8bb | 85f7e05c |
| crease | z37-shifted | 8 | 0.25, -0.25, 0.1 | 104 | 490 | 10 | 10 | 4.441e-16 | 2.220e-16 | pass | 8c3ae8bb | 4ec1c1f7 |
| crease | z37-shifted | 16 | 0, 0, 0 | 447 | 1918 | 17 | 17 | 5.551e-16 | 2.220e-16 | pass | 8c3ae8bb | 95460856 |
| crease | z37-shifted | 16 | 0.25, -0.25, 0.1 | 414 | 1786 | 17 | 17 | 4.441e-16 | 2.220e-16 | pass | 8c3ae8bb | d6d3dece |
| crease | z37-shifted | 24 | 0, 0, 0 | 938 | 3934 | 24 | 24 | 4.441e-16 | 2.220e-16 | pass | 8c3ae8bb | bd431759 |
| crease | z37-shifted | 24 | 0.25, -0.25, 0.1 | 931 | 3914 | 25 | 25 | 4.441e-16 | 2.220e-16 | pass | 8c3ae8bb | a9a80d9e |
| crease | compound-shifted | 8 | 0, 0, 0 | 179 | 785 | 9 | 9 | 5.551e-16 | 5.551e-17 | pass | 7087368e | 3930a9be |
| crease | compound-shifted | 8 | 0.25, -0.25, 0.1 | 168 | 737 | 8 | 8 | 6.037e-16 | 5.551e-17 | pass | 7087368e | 394facd7 |
| crease | compound-shifted | 16 | 0, 0, 0 | 630 | 2648 | 16 | 16 | 5.621e-16 | 5.551e-17 | pass | 7087368e | 5b0f51f3 |
| crease | compound-shifted | 16 | 0.25, -0.25, 0.1 | 654 | 2744 | 17 | 17 | 7.216e-16 | 5.551e-17 | pass | 7087368e | ea497604 |
| crease | compound-shifted | 24 | 0, 0, 0 | 1427 | 5888 | 24 | 24 | 5.551e-16 | 5.551e-17 | pass | 7087368e | a071531f |
| crease | compound-shifted | 24 | 0.25, -0.25, 0.1 | 1423 | 5872 | 25 | 25 | 5.551e-16 | 5.551e-17 | pass | 7087368e | 699c9ee3 |

## Interpretation

A finite, owned plane/crease certificate can preserve exact primitive equations, stable surface and crease IDs, rigid-transform meaning, LOD-independent identity, and partition-order-independent derived evidence. This does not prove mesh reconstruction, host-field arbitration, active patch clipping, destruction, or adaptive publication.

The nonzero count of crease-containing cells with no grid-edge sample exactly on the crease is important: a stable crease cannot be identified only by waiting for a lucky edge intersection. The adjacency between its two surfaces must exist above derived sampling.

## Explicitly not proven

- no feature-preserving mesh extraction;
- no exact clipping of a feature patch against the host field;
- no proof that a QEF or Dual Contouring connectivity rule preserves the certificate;
- no chunk ownership/publication transaction for certificates;
- no destruction, splitting, merging, degradation, or baking policy;
- no material, collision, or structure-contact semantics;
- no LOD edge/corner meeting.

## Next gate

Project the same certificate into two visible controls: scalar-only Marching Tetrahedra and a feature-constrained reconstruction. The certificate is promoted only if the constrained path preserves exact surface IDs, plane/crease geometry, topology, transition exits, deterministic partition publication, and bounded local support.
