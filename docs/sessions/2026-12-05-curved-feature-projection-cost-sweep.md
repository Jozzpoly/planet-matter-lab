# Session — curved-feature projection accuracy versus triangle budget

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Exact-source regression test:** `tests/curved-feature-projection-cost-sweep.test.js`, blob `6a2acb246944d693162e11c61673b53a8399cf7a`  
**Scope:** measure exit-section fidelity and topology across six analytic projection tessellation budgets.

## Protocol

The same sphere-minus-cylinder certificate and physical specimen are used:
- sphere radius 10 wu;
- tunnel radius 4/3 wu;
- walls 1, 1/3 and 1/15 wu;
- both signed tunnel exits;
- the existing exact triangle-plane section extractor, topology graph and sampled contour metric.

Only the reference mesh tessellation changes. Triangle count is `4 × axialSegments × angularSegments`. Every tested budget returns two clean closed loops at both exits for all three physical walls (36 measured sections total).

## Cost/fidelity curve

| Axial × angular segments | Triangles | Wall 1 wu max error | Wall 1/3 wu max error | Wall 1/15 wu max error | Worst perimeter error |
|---:|---:|---:|---:|---:|---:|
| 32 × 32 | 4,096 | 0.2971 wu | 0.1476 wu | 0.0382 wu | 7.98% |
| 64 × 64 | 16,384 | 0.1203 wu | 0.0963 wu | 0.0249 wu | 3.25% |
| 64 × 128 | 32,768 | 0.1184 wu | 0.0948 wu | 0.0236 wu | 3.22% |
| 128 × 128 | 65,536 | 0.0142 wu | 0.0520 wu | 0.0158 wu | 1.73% |
| 256 × 128 | 131,072 | 0.0063 wu | 0.0170 wu | 0.0095 wu | 0.56% |
| 512 × 256 | 524,288 | 0.0011 wu | 0.0034 wu | 0.0046 wu | 0.17% |

All values are the maximum of the two exit-section measurements for that wall and budget. The project metric is sampled bidirectional point-to-contour distance, not a continuous Hausdorff certificate.

## Important comparison to the current specimen

The default 40³ PLANET-001 Marching Tetrahedra mesh contains **25,072 triangles**.

The 64×64 curved-feature reference uses **16,384 triangles**, about 34.6% fewer than that baseline, yet all six exit sections (three walls × two ends) have two clean closed loops. Its geometric error is not negligible: for the 1/15 wu wall, the sampled maximum is about 0.0249 wu, approximately 37% of the physical wall thickness. This is a useful low-budget topology-preserving reference, not yet a high-fidelity result.

The 512×256 reference uses **524,288 triangles**, about 20.9× the default MT triangle count. It is the high-fidelity control, not a practical integration target.

## Directional resolution finding

At 64 axial segments, doubling angular segments from 64 to 128 roughly doubles triangle count but improves the worst sampled section error only slightly:
- 1 wu: 0.1203 → 0.1184 wu;
- 1/3 wu: 0.0963 → 0.0948 wu;
- 1/15 wu: 0.0249 → 0.0236 wu.

Increasing axial segmentation produces the larger gains. This indicates that the current uniform axial parameter spacing is the more important limitation for these sections; angular over-tessellation is a poor first use of the triangle budget.

This is consistent with the sphere's rapid radial change as the axial coordinate approaches the bore/sphere intersection. It is a hypothesis about parameter allocation, not yet proof that cosine/adaptive axial spacing will be superior.

## Test and evidence boundary

Command: `node --test tests/curved-feature-projection-cost-sweep.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 1.9 s.

The test verifies all six triangle counts, topology and exact recorded section metrics on both exits for all three physical walls. It uses the project source modules for certificate evaluation, projection, MT baseline, triangle-plane section, topology and geometric measurements.

**Not run:** a full 3D surface Hausdorff comparison, an equal-quality local-refinement benchmark, a browser or WebGL driver test, full repository `npm test`/check/build, or Owner acceptance. No Actions workflow was triggered.

## Next gate

Test nonuniform axial sampling with the same triangle budgets, concentrating samples near both sphere/cylinder rims while keeping angular density unchanged. Compare uniform and rim-refined variants with this exact cost/exit-section protocol. Only if the refinement improves the wall-sensitive cases at the same face budget should it become the next projection candidate.
