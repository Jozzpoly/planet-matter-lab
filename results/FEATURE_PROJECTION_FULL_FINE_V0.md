# Feature-Constrained Full-Fine Projection v0

Integrity: **pass**  
Candidate assessment: **full-fine-projection-pass-adaptive-unproven**

## Purpose

Compare the same authoritative plane/crease certificate through scalar-only Marching Tetrahedra and an experimental full-fine tetrahedral clipping projection. The host field remains linearly reconstructed per tetrahedron; certificate half-spaces are clipped exactly and emitted with stable surface IDs.

## Summary

| Gate | Result |
|---|---:|
| Scenarios | 36 |
| Complete candidate pass | 36/36 |
| Candidate topology pass | 36/36 |
| Exact labelled feature pass | 36/36 |
| Processing-order pass | 36/36 |
| Scalar control exposes loss | 36/36 |
| Candidate maximum feature equation error | 4.7175e-7 h |
| Candidate maximum feature failing area | 0.0000% |
| Scalar maximum feature failing area | 39.3842% |
| Candidate maximum truth distance | 0.066235 h |
| Scalar maximum truth distance | 0.580023 h |
| Scalar topology failures | 0 |

## Scenario rows

| Kind | Transform | Resolution | Phase | Candidate topology | Candidate feature error | Candidate fail area | Scalar fail area | Candidate truth | Scalar truth | Candidate triangles | Scalar triangles | Labelled hash |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| plane | identity | 16 | 0, 0, 0 | pass | 1.5163e-7 h | 0.0000% | 25.2004% | 0.057815 h | 0.382008 h | 2876 | 2576 | 953b13ff |
| plane | identity | 16 | 0.25, -0.25, 0.1 | pass | 2.0218e-7 h | 0.0000% | 26.9618% | 0.063751 h | 0.381091 h | 2880 | 2596 | cebcf62c |
| plane | identity | 24 | 0, 0, 0 | pass | 3.5381e-7 h | 0.0000% | 16.8333% | 0.039566 h | 0.426918 h | 6028 | 5580 | 5b5c7304 |
| plane | identity | 24 | 0.25, -0.25, 0.1 | pass | 3.0327e-7 h | 0.0000% | 16.4724% | 0.042726 h | 0.356966 h | 6352 | 5920 | 9f12bb7e |
| plane | identity | 32 | 0, 0, 0 | pass | 4.7175e-7 h | 0.0000% | 13.6036% | 0.029796 h | 0.446051 h | 11116 | 10456 | e6d014a6 |
| plane | identity | 32 | 0.25, -0.25, 0.1 | pass | 4.0436e-7 h | 0.0000% | 13.0221% | 0.033096 h | 0.443897 h | 11120 | 10544 | 823c91ef |
| plane | z37-shifted | 16 | 0, 0, 0 | pass | 1.6146e-7 h | 0.0000% | 26.1977% | 0.057815 h | 0.483233 h | 2772 | 2440 | 13ee5197 |
| plane | z37-shifted | 16 | 0.25, -0.25, 0.1 | pass | 1.9153e-7 h | 0.0000% | 24.6425% | 0.063751 h | 0.463094 h | 2800 | 2508 | eeded282 |
| plane | z37-shifted | 24 | 0, 0, 0 | pass | 2.5759e-7 h | 0.0000% | 16.5644% | 0.039566 h | 0.427139 h | 6076 | 5612 | f94942d0 |
| plane | z37-shifted | 24 | 0.25, -0.25, 0.1 | pass | 2.5743e-7 h | 0.0000% | 17.5321% | 0.042726 h | 0.364014 h | 6176 | 5668 | 93914121 |
| plane | z37-shifted | 32 | 0, 0, 0 | pass | 3.4288e-7 h | 0.0000% | 13.3098% | 0.029796 h | 0.417244 h | 10692 | 10028 | de758431 |
| plane | z37-shifted | 32 | 0.25, -0.25, 0.1 | pass | 4.1050e-7 h | 0.0000% | 13.3213% | 0.033096 h | 0.469500 h | 10748 | 10120 | f62fcd8a |
| plane | compound-shifted | 16 | 0, 0, 0 | pass | 1.9104e-7 h | 0.0000% | 24.6021% | 0.057815 h | 0.305499 h | 2764 | 2476 | bc833b6e |
| plane | compound-shifted | 16 | 0.25, -0.25, 0.1 | pass | 2.3394e-7 h | 0.0000% | 26.0699% | 0.063751 h | 0.343050 h | 2780 | 2512 | a6c93131 |
| plane | compound-shifted | 24 | 0, 0, 0 | pass | 2.8790e-7 h | 0.0000% | 17.7195% | 0.039566 h | 0.416441 h | 6140 | 5692 | d18da6dc |
| plane | compound-shifted | 24 | 0.25, -0.25, 0.1 | pass | 3.0991e-7 h | 0.0000% | 17.9179% | 0.042726 h | 0.433706 h | 6172 | 5736 | 0e39634d |
| plane | compound-shifted | 32 | 0, 0, 0 | pass | 3.8895e-7 h | 0.0000% | 12.1865% | 0.029796 h | 0.417744 h | 10796 | 10184 | d7a273fc |
| plane | compound-shifted | 32 | 0.25, -0.25, 0.1 | pass | 3.8587e-7 h | 0.0000% | 13.9146% | 0.033096 h | 0.400434 h | 10848 | 10268 | 8095da91 |
| crease | identity | 16 | 0, 0, 0 | pass | 2.0105e-7 h | 0.0000% | 38.4596% | 0.057815 h | 0.534378 h | 2452 | 1920 | 4d37d96b |
| crease | identity | 16 | 0.25, -0.25, 0.1 | pass | 1.3403e-7 h | 0.0000% | 37.3535% | 0.063751 h | 0.505746 h | 2464 | 1984 | 5a6b2661 |
| crease | identity | 24 | 0, 0, 0 | pass | 3.0158e-7 h | 0.0000% | 28.5412% | 0.039566 h | 0.447282 h | 4966 | 4212 | fe80e08c |
| crease | identity | 24 | 0.25, -0.25, 0.1 | pass | 2.5132e-7 h | 0.0000% | 26.9028% | 0.041915 h | 0.420505 h | 5316 | 4524 | ff385428 |
| crease | identity | 32 | 0, 0, 0 | pass | 4.0210e-7 h | 0.0000% | 21.0738% | 0.029796 h | 0.514185 h | 9206 | 8152 | e5a8d556 |
| crease | identity | 32 | 0.25, -0.25, 0.1 | pass | 4.0210e-7 h | 0.0000% | 21.1987% | 0.031868 h | 0.535580 h | 9190 | 8128 | c5bae89c |
| crease | z37-shifted | 16 | 0, 0, 0 | pass | 2.4600e-7 h | 0.0000% | 39.3842% | 0.057815 h | 0.375789 h | 2150 | 1696 | c3df0a2e |
| crease | z37-shifted | 16 | 0.25, -0.25, 0.1 | pass | 1.8247e-7 h | 0.0000% | 39.2580% | 0.066235 h | 0.374371 h | 2256 | 1744 | b44d3be0 |
| crease | z37-shifted | 24 | 0, 0, 0 | pass | 2.8490e-7 h | 0.0000% | 27.2066% | 0.039566 h | 0.404822 h | 4686 | 4028 | e75eb138 |
| crease | z37-shifted | 24 | 0.25, -0.25, 0.1 | pass | 3.2213e-7 h | 0.0000% | 27.8416% | 0.042726 h | 0.392034 h | 4746 | 4016 | f7f3bbeb |
| crease | z37-shifted | 32 | 0, 0, 0 | pass | 3.7110e-7 h | 0.0000% | 21.5977% | 0.029796 h | 0.454730 h | 8164 | 7248 | 1dd17807 |
| crease | z37-shifted | 32 | 0.25, -0.25, 0.1 | pass | 4.1454e-7 h | 0.0000% | 22.0545% | 0.033096 h | 0.443156 h | 8172 | 7268 | d9483941 |
| crease | compound-shifted | 16 | 0, 0, 0 | pass | 1.9857e-7 h | 0.0000% | 36.5500% | 0.057815 h | 0.431152 h | 2164 | 1684 | 44c7c6d6 |
| crease | compound-shifted | 16 | 0.25, -0.25, 0.1 | pass | 2.0868e-7 h | 0.0000% | 35.5649% | 0.063751 h | 0.440462 h | 2176 | 1704 | 4cc40537 |
| crease | compound-shifted | 24 | 0, 0, 0 | pass | 3.2210e-7 h | 0.0000% | 26.3053% | 0.039566 h | 0.580023 h | 4688 | 3896 | 2e36d46e |
| crease | compound-shifted | 24 | 0.25, -0.25, 0.1 | pass | 3.3517e-7 h | 0.0000% | 26.8511% | 0.042726 h | 0.487274 h | 4698 | 3940 | c02a8f4c |
| crease | compound-shifted | 32 | 0, 0, 0 | pass | 4.3843e-7 h | 0.0000% | 21.0080% | 0.029796 h | 0.435619 h | 8110 | 7152 | 9b76544c |
| crease | compound-shifted | 32 | 0.25, -0.25, 0.1 | pass | 4.4411e-7 h | 0.0000% | 20.0202% | 0.031868 h | 0.466930 h | 8110 | 7148 | a06b317a |

## Interpretation

Exact certificate half-space clipping preserves labelled plane/crease faces and closed genus-zero topology across the bounded full-fine battery while the scalar-only control visibly loses feature fidelity. Adaptive transition compatibility, host-patch ownership, publication, and lifecycle remain unproven.

The candidate is not Dual Contouring and does not move an existing scalar mesh onto a plane. Each tetrahedron is intersected with the linearly reconstructed host half-space and the exact certificate half-spaces. Faces created by certificate clipping carry their authoritative surface IDs.

The scalar control remains useful: it often stays closed, but a topological pass does not preserve the exact plane or crease. In every scenario its feature-relevant triangles exceed the 7.5-degree fidelity contract.

## Explicitly unproven

- adaptive transition-slab compatibility;
- exact fine/coarse exit preservation;
- certificate publication and revision transactions;
- exact finite host-patch ownership beyond analytic intersection;
- destruction, splitting, merging, degradation, and baking;
- material, collision, and structure-contact semantics;
- LOD edge/corner meetings;
- curved feature primitives.

## Next gate

Expose scalar and constrained projections side by side under Foundation Grounding. Then replace the full-fine side of one transition-slab scenario with the constrained projection while retaining the exact transition exit contract.
