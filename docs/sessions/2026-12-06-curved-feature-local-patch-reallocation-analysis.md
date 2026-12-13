# Session — curved-feature local patch reallocation: quantitative gate

**Date:** 2026-12-06 (Europe/Warsaw)  
**Branch:** `revival/boot-to-planet-v0`  
**Starting HEAD:** `f4d27e227bb812a168a6f2171fc92519f8648e83`  
**Product-code baseline:** `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Scope:** investigate the first unequal axial patch allocation, reproduce its failed case, measure a wider allocation sweep, and check whether untouched patch geometry is independently reusable.

## 1. Starting evidence and boundary

The latest code commit adds `patchAxialSegments` to `CurvedFeaturePatchProjection`. The current source blob is `90a6f4b3c9761e3538de86d6a09e87f93fc6cfae`. It allows a four-patch allocation such as `[24,16,16,16]` instead of `[16,16,16,16]`.

The earlier equal-budget rim-refined control is 64×64, 16,384 faces, with three physical host-wall thicknesses (1, 1/3 and 1/15 wu). The established section metric uses the same triangle-plane intersection and bidirectional sampled contour-distance measurement for all candidates.

This session deliberately does **not** call the unequal allocation production-ready. It tests whether the geometry improves locally and whether non-target geometry remains reusable.

## 2. Reproduction method

An independent Python 3.13.5 / NumPy 2.3.5 numerical reproduction was written from the current source formulas. It:
- builds the sphere-host and cylinder-bore triangle surfaces using the same global cosine-end-refined axial parameterization;
- stores mesh vertices as Float32;
- uses the same triangle/plane intersection rules, endpoint quantization, duplicate-segment handling and sampled bidirectional circle-contour distance metric;
- measures both signed exits for all three wall thicknesses.

**Control validation:** the `[16,16,16,16]` patch mesh reproduces the committed 64×64 rim-refined test's three reference errors to floating-point noise:

| Physical wall | Existing expected error | Reproduction |
|---|---:|---:|
| 1 wu | 0.0121982239095195 | 0.0121982239095191 |
| 1/3 wu | 0.0059606913789889 | 0.0059606913789891 |
| 1/15 wu | 0.0083886024587805 | 0.0083886024587805 |

Each control section contains 256 segments. Both signed exits are symmetric in the X-axis specimen.

This baseline match is strong evidence that the reproduction is exercising the intended geometric and metric contract. It is **not** a Node test of the repository module, and it does not replace the required exact-source Node regression.

## 3. The failed 24-segment attempt was real — and informative

For one-sided refinement, the allocation is `[N,16,16,16]`; only the negative-exit patch gains axial segments. The positive exit is intentionally outside the changed patch.

At `N=24`, the negative exit's 1/3 wu wall error becomes **0.006589967**, worse than the baseline **0.005960691** by about **10.6%**. The other two walls improve. Therefore the earlier test failure was not an overly strict threshold: local sample placement is phase-sensitive and error is not monotonic in segment count.

The axial interpolation error oscillates as the section plane moves relative to the newly placed ring samples. A higher segment count is not, by itself, a proof of better accuracy. The allocation must be evaluated against the actual physical section cuts.

## 4. One-sided allocation sweep

All integer values `N=16..49` were tested in `[N,16,16,16]`, with 64 angular segments. That is 34 allocations, 102 wall/exit observations per allocation, plus topology checks.

| First-patch segments | Total axial segments | Faces | Negative exit: 1 wu | 1/3 wu | 1/15 wu |
|---:|---:|---:|---:|---:|---:|
| 16 (control) | 64 | 16,384 | 0.01219822 | 0.00596069 | 0.00838860 |
| 18 | 66 | 16,896 | 0.00574793 | 0.00273111 | 0.00753095 |
| 24 (failed phase) | 72 | 18,432 | 0.00486443 | 0.00658997 | 0.00576608 |
| 32 | 80 | 20,480 | 0.00391860 | 0.00367951 | 0.00436449 |
| 49 | 97 | 24,832 | 0.00320265 | 0.00277859 | 0.00285999 |

For all 34 one-sided allocations:
- all three wall cuts at both signed exits retained two closed loops;
- there were zero open components and zero branch points;
- the positive-exit metric was exactly unchanged from the control;
- the negative-exit errors improved for all three walls at `N=18`, but some intermediate allocations regressed for individual walls.

Within the tested `N=16..49` one-sided range, `N=49` has the lowest worst negative-exit error: 0.00320265. Relative to the control, its wall-specific negative-exit errors fall by approximately 73.7%, 53.4% and 65.9%. This is a geometry-quality result for this analytic specimen, not evidence that such a large allocation is generally optimal.

The `N=49` mesh has 24,832 faces. That is close to the earlier 25,072-face 40³ Marching Tetrahedra specimen, but the representations and their workloads differ; this is only a scale reference, not a fair performance comparison.

## 5. Symmetric two-exit allocation and orientation control

For both exits, the tested allocation is `[N,16,16,N]`. At `N=32` it has 96 total axial segments and 24,576 faces.

The worst measured error across the six sections (three walls × two exits) falls from 0.01219822 in the X control to 0.00436449, a reduction of about 64.2%. The per-wall X-axis errors are:
- 1 wu: 0.00391860;
- 1/3 wu: 0.00367951;
- 1/15 wu: 0.00436449.

The same allocations `N=16,18,24,32` were also evaluated after rotating the bore to Y, oblique `[2,3,4]`, and oblique `[-3,5,-2]` axes. The worst error at `N=32` remained within 0.0043671 across the four tested orientations. Every measured section retained two closed loops, zero open components and zero branch points.

This extends the numerical evidence beyond an X-only coincidence. It still covers one sphere, one centred infinite cylinder, the tested three wall thicknesses and perpendicular analytic section cuts only.

## 6. Locality: geometry buffers versus patch records

The independent geometry reproduction confirms that changing `[16,16,16,16]` to `[49,16,16,16]` changes patch 0's geometry buffers while the Float32 geometry payloads for patches 1, 2 and 3 remain byte-identical. The shared boundary at the 0.25 axial fraction also remains geometrically identical. The positive-exit section remains unchanged.

However, source inspection reveals that the **complete patch result records are not byte-identical** for the untouched neighbours. The current module places assembly-global values inside each patch result:
- cumulative `axialStartIndex` / `axialEndIndex`;
- cumulative `axialIndex` inside its boundary records;
- `metadata.axialSegments` for the whole assembly;
- the complete global `metadata.patchAxialSegments` array.

When an earlier patch gains segments, those fields change on later patches even when their triangle buffers and boundary coordinates do not. This is an API/data-contract issue, not a geometric seam.

The next implementation must separate:
1. **local patch geometry payload** — the data that determines whether a patch can be reused unchanged;
2. **assembly placement/index metadata** — global offsets and allocation-plan details that may legitimately change;
3. **stable boundary identity** — keyed by feature and geometric partition boundary, not by a mutable cumulative sample offset;
4. **content/revision identity** — enough to reject an obsolete patch result without invalidating unrelated patches.

Do not describe the current output objects as byte-identical across unaffected patches until this distinction is implemented and tested.

## 7. Decision and next campaign gates

**Decision:** keep unequal axial budgets as a viable experimental mechanism, but do not widen the API yet. The evidence says local refinement can improve one end without changing the other end's geometry; the `N=24` failure proves that the choice must be metric-driven rather than monotonic or heuristic.

Next sequence:

1. **Repair the patch data contract.** Make local patch geometry and its stable key independent of the total allocation array and cumulative assembly offsets. Keep global allocation metadata at the assembly level.
2. **Add an exact-source Node regression.** Fetch the current committed modules into a controlled Node runtime and run the actual repository functions. Test buffer byte identity for untouched patches, exact shared boundary IDs/positions/normals, positive-exit invariance for one-sided edits, and the known `N=24` non-monotonic failure case.
3. **Promote the numerical sweep to a committed test.** Cover `N=16..49` for one-sided refinement and `N=16..32` for symmetric end refinement; retain all three physical wall thicknesses, both exits, X/Y/oblique axes, topology and face counts.
4. **Add revision/publication tests.** Simulate two builds of the same patch completing out of order. An old result must not replace a newer revision; rejecting a stale result must leave the currently published mesh and its neighbours intact.
5. **Only then cross to field-derived patches.** The current analytic certificate is still a narrow geometry donor. It does not prove sampled-field local edits, adaptive LOD, ownership, persistent matter or crash recovery.

## 8. Verification limits

- Confirmed current branch HEAD before this report: `f4d27e227bb812a168a6f2171fc92519f8648e83`.
- Current patch projection source blob: `90a6f4b3c9761e3538de86d6a09e87f93fc6cfae`.
- Baseline projection blob: `6a2b0c226f026094f445153f454d19a69df01d82`.
- Certificate blob: `1de8a178edcdce0daccf207f6c748baaf69447eb`.
- Section intersection blob: `e823ba947f3e83abed72c8a3bad2e60472de1379`.
- Section metric blob: `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`.

The environment did not contain the previous temporary checkout and could not resolve GitHub from the local shell. No exact-source Node test was run against the new `90a6f4b` patch module in this session. The previous 3/3 patch-continuity result belongs to the earlier patch-module blob and must not be copied forward to the newer blob. No full repository `npm test`, `npm run check`, `npm run build`, browser/WebGL test, Actions workflow or Owner acceptance is claimed. `main` remains read-only and was observed at `351f7005555b65e63d1f1fee501c6246c7ef9531`.


## 9. P1 exact-source JavaScript regression — 2026-12-06

The independent Python study has now been promoted into the committed regression:

`tests/curved-feature-patch-allocation.test.js`

The test measures the actual Float32 geometry returned by the current JavaScript patch generator. It intersects that triangle soup with planes normal to the certified bore axis, measures both directions of sampled contour distance against the analytic circles, and checks section topology and triangle budget.

### Exact-source execution method

The committed module blobs were retrieved from `revival/boot-to-planet-v0` and evaluated in an isolated V8 harness with the test file's Node imports supplied as a minimal compatibility shim. The exact test bodies completed **2/2**. This is stronger than rerunning the independent Python formula, but it is **not** native `node --test`, not full `npm test`, and not a repository build.

Source blobs used:
- `src/core/reports/stableHash.js`: `598285e1df6cdaddeedf02b8d1e8ebb344f4fe0e`;
- `src/core/features/CurvedFeatureCertificate.js`: `1de8a178edcdce0daccf207f6c748baaf69447eb`;
- `src/core/features/CurvedFeaturePatchProjection.js`: `cd4621a60381cf4f1ea5926a4a61041fda6f1096`;
- `src/core/surface/topologySection.js`: `e823ba947f3e83abed72c8a3bad2e60472de1379`;
- `src/core/surface/sectionCircleMetrics.js`: `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`.

### One-sided sweep — X axis

All integer `N=16..49` were tested in `[N,16,16,16]`, with angular budget 64. Each allocation measured three physical walls (1, 1/3, 1/15 wu) at both signed exits: **34 allocations × 6 sections = 204 sections**.

| First-patch N | Faces | Negative exit, wall 1 wu | wall 1/3 wu | wall 1/15 wu | Positive exit |
|---:|---:|---:|---:|---:|---|
| 16 | 16,384 | 0.01219822 | 0.00596069 | 0.00838860 | baseline |
| 18 | 16,896 | 0.00574793 | 0.00273111 | 0.00753095 | unchanged |
| 24 | 18,432 | 0.00486443 | 0.00658997 | 0.00576608 | unchanged |
| 32 | 20,480 | 0.00391860 | 0.00367951 | 0.00436449 | unchanged |
| 49 | 24,832 | 0.00320265 | 0.00277859 | 0.00285999 | unchanged |

Across all 34 allocations, all 204 measured sections retained exactly two closed loops, zero open components and zero branch points. The positive exit metric remained unchanged to the test's 1e-12 tolerance for all three walls.

The mandatory falsifier is reproduced by current JavaScript:
- baseline `N=16`, negative exit, 1/3 wu wall: `0.005960691378988914 wu`;
- `N=24`: `0.006589966728188124 wu`;
- increase: approximately **10.56%**.

At `N=49`, negative-exit errors are `0.003202654149675688`, `0.002778585768069108`, and `0.002859985622225558 wu` for the three walls.

### Symmetric two-exit matrix

Allocations `[N,16,16,N]`, `N=16,18,24,32`, were tested on X, Y, oblique `[2,3,4]` and oblique `[-3,5,-2]) axes. This is **4 axes × 4 allocations × 6 sections = 96 sections**.

All sections retained two closed loops, zero open components and zero branch points. All measured relative perimeter errors remained below 1%.

At `N=32`, every orientation used 24,576 faces and stayed below 0.00437 wu worst bidirectional section error:
- X: `0.004364487557299235 wu`;
- Y: `0.004364487557299235 wu`;
- oblique `[2,3,4]`: `0.0043647547129048725 wu`;
- oblique `[-3,5,-2]`: `0.004364742813396383 wu`.

### Interpretation and gate

This establishes that the local allocation mechanism can be tuned to the physical section error for this one analytic sphere/centred-cylinder specimen, and that refining one end does not disturb the opposite end's measured output. It does **not** establish a universal allocation heuristic, a general curved-feature method, local cache reuse at runtime, field-derived patches, matter ownership, publication, or adaptive LOD.

**P1 is not closed yet.** The next gate is native `node --test tests/curved-feature-patch-allocation.test.js` on the complete exact checkout, followed by Campaign 0's focused P0 regression and full `npm test`, `npm run check`, `npm run build`. Do not replace native test evidence with the V8 shim result. Retain the `N=24` regression even if a future allocation policy chooses not to use it.


## 10. Owner-native P1 execution receipt — 2026-12-06

The Owner supplied the native Windows execution result at 2026-12-06 02:04 UTC (03:04 Europe/Warsaw). In Windows PowerShell 5.1, from the project checkout, the Owner ran:

```text
node --test tests/curved-feature-patch-allocation.test.js
✔ P1: one-sided axial allocation sweep preserves topology and exposes the N=24 non-monotonic failure
✔ P1: symmetric two-exit allocations retain topology and improve across four bore orientations
ℹ tests 2
ℹ pass 2
ℹ fail 0
ℹ duration_ms 3322.878
```

**Receipt: focused P1 native Node test PASS (2/2).** The Node runtime version was not included in the transcript; PowerShell 5.1 is not the Node version. Do not infer the required Node >=22.12 from this output.

This Owner execution supersedes the earlier statement in section 9 that native execution was still pending. It does not claim that the full repository `npm test`, `npm run check`, `npm run build`, other focused tests, source-to-package SHA attestation, cross-browser WebGL2 or overall Owner product acceptance have passed. The result remains bounded to the analytic sphere/centred-cylinder specimen and the 300 sections represented by the two committed test cases.
