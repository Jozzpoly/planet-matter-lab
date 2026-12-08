# Adaptive PL query and section-inspection evidence — 2026-12-08

**Status:** isolated research evidence; no product integration, no product source/test changes, no Owner package.
**Product branch at start:** `revival/boot-to-planet-v0` @ `8357def32219efa93b22bfc6e6fa61701a3bde2f`.
**Research workspace:** `/mnt/data/pml-recovery/research/cave-walkable-band-refinement-v1`.

## Adaptive 80/40 PL query

The isolated `createAdaptivePiecewiseLinearWorldQuery` reads stored Float64 samples and evaluates six-tetrahedron PL interpolation in regular fine/coarse cells and 22-tetrahedron PL interpolation inside the two 2:1 transition slabs. Transition values are read from stored fine-grid vertices; query evaluation and surface extraction do not call the analytic sampler again. The backend is a separate `PlanetWorldQuery` adapter with `authority: specimen-reference`, `quality: approximate` and `units: implicit-field-units`. It is not collision authority and does not replace the current stored-trilinear backend.

Across 15 radial-placement / sampling-phase cases, all four fine/transition/coarse exits were compared at 256 points each. Maximum left/right value delta: **5.33 × 10⁻¹⁵**. Gradients are explicitly unresolved at all four region exits and transition tetrahedron faces.

For the baseline scenario, the adaptive query emits **94,900 triangles** with the exact archived canonical mesh hash `a4642f061190a30857428aa33b1caee469e514977238b78ef7f6b06153fabedf`. Among 2,064 sampled triangle centroids: maximum absolute PL value **4.55 × 10⁻⁷**, no unresolved centroid gradients, maximum mesh-normal/PL-gradient angle **0.0325°**.

**PL is not trilinear.** With the same fine-band Float64 samples, the near-surface comparison found 12/2,980 sign disagreements at ±0.01 wu and none at ±0.025 or ±0.05 wu in that finite sample. Do not silently substitute the PL query for the production trilinear query.

## Section extraction

A read-only `extractSection` helper intersects the emitted adaptive PL mesh with arbitrary planes, builds a deduplicated contour graph, and samples each segment midpoint through the same query. It reports connected components, closed loops, open endpoints, branches, duplicate/coplanar/tangent hits, maximum PL residual, unresolved gradients, outside-domain samples and unresolved samples separately.

The completed matrix covers 15 radial placements × 3 phases and four cuts per case: room, first bent-passage segment, second bent-passage segment and entrance. **60/60 generic sections accepted.** Every section has exactly two connected closed contours (outer host shell and cave void), no open endpoints or branches, no duplicate/coplanar/tangent hits and no unresolved/outside-domain midpoint queries. Maximum absolute PL residual: **5.1564 × 10⁻⁷**.

The generic room cut is offset +0.037 wu from the exact radial midplane to avoid one mesh-edge coincidence. That exact degenerate case is tested separately for radial `[0,1,0]`, phase `[0,0,0]`: after deduplication it still gives two closed loops with no open ends or branches, while explicitly reporting **360 duplicate segments and 720 tangent triangle hits**.

A four-panel static preview shows the rounded-room section, both bent-passage cuts and entrance section. This is a research diagram, not a PML runtime view.

## Isolated test gate

The research suite contains **49 tests, 49 passed, zero failed**:
- adaptive PL query and section tests: 12;
- camera tests: 8;
- analytic truth tests: 8;
- sampled-field / mesh integration tests: 21.

The 12 adaptive tests were run using filtered test groups in separate Node processes (one five-test core group plus seven isolated cases) because the complete heavy test-file run timed out when the 15-case geometry matrix and later surface extractions shared a process. The other three files ran separately. This is **not** a repository-wide `npm test`, `npm run check` or `npm run build` gate.

## Limits and next step

The adaptive layout still has only two parallel 2:1 slabs; there are no 3D band corners, intersecting transitions or general chunk ownership/revision publication. Gradients may jump at tetrahedron faces and region exits. The 60 sections prove discrete mesh/query agreement at these named planes, not continuous topology or collision clearance. There is no gravity, continuous swept collision, motor, material ownership, persistence or excavation. Owner product acceptance is not assessed.

Next: build a **research-only inspect preview** from the tested section contours. Show room, both bent-passage segments and entrance as independent cut states; indicate 2:1 boundaries and unresolved-gradient zones without inventing normals or replacing trilinear semantics. Compare readability before considering any product integration. Keep the default `radial-chamber-v0`, production query, renderer and build unchanged.

## Recovered local evidence

- adaptive query source SHA-256: `92122c73dd84c3dc31645af29cc9d054bbe19673fb4dc5196ae39d821639ee19`;
- adaptive query test SHA-256: `77af0b2e9d522ec35e2b3f2678c79338859f60a2a072bf76e1652ab6ed8b44c2`;
- 60-section report SHA-256: `82d8151eba30fee2a5de13083c1b3b9c46559b316dddce5e2b8d4e5e191194e7`;
- four-panel preview SHA-256: `a1e6e88d788834ddadcff87e8e7ba6e56ec2542807f2b628bf700beed9ffa911`.

The isolated workspace is outside the product tree and its npm scripts. The Owner's 385/385, 233-module check and build PASS still apply only to exact archive dd72. No Owner native/browser gate exists for this research candidate or current product branch HEAD.
