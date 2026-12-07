# Track C C0 → revival S0b — fixture-level scientific crosswalk

**Date:** 2026-12-07 (Europe/Warsaw)  
**Donor:** `research/track-c-c0`  
**Integration line:** `revival/boot-to-planet-v0`  
**Scope:** R0/R1/R2/S0a reference evidence versus revival's existing scalar/trilinear work. This is a fixture and contract map, not an algorithm port.

## 1. First finding: most input fixtures already exist in revival

The donor and revival tests use the same explicit MC33/JCGT eight-corner order:

`[F000,F010,F110,F100,F001,F011,F111,F101]`

Revival's `tests/trilinear-sweep-slab-signatures.test.js` declares these coordinates in exactly that order. The existing `tests/trilinear-cell-boundary.test.js` and slab-signature test already contain the six R1 fixture values and all eight R2 Lewiner-kill value arrays. Therefore, a blind import of those scalar arrays would mostly duplicate current fixtures.

The missing value is not the corner data. It is the **independent, provenance-bearing expected interior grouping**, with its uncertainty and scope kept explicit.

## 2. R1 single-cell connectivity fixture crosswalk

| Donor fixture | Donor reference contract | Revival coverage today | Remaining distinction |
|---|---|---|---|
| Figure 7a | Exact Vega 10.1.1 subdivision; two surface patches; six-face cycles `13BA`, `5789` | `tests/trilinear-cell-boundary.test.js` checks both cycles; slab test carries the values through X/Y/Z sweep signatures | Revival does not claim exact MC33 triangle subdivision |
| Figure 7b | Second 10.1.1 pathology; same expected patch topology, but requires the full face-test context | Same boundary-cycle coverage as 7a | Preserve the full published selector provenance; sign mask alone is insufficient |
| Figure 8 | Exact bilinear saddle; Vega permits case 3.1 **or** 3.2 as an allowed triangulation outcome | `tests/bilinear-face-topology.test.js` preserves an exact singular cross; cell-boundary test preserves the singular face branch | These are not interchangeable contracts: revival must keep the actual four-branch singular stratum, not force either allowed MC33 pairing |
| Figure 9 | MC33 case 10.2 uses interior vertex `C`; one patch with an explicit interior identity | Revival preserves the boundary loop `138957BA` and slice events | No equivalent semantic interior vertex `C` or exact triangle-subdivision contract; do not infer one from the boundary loop |
| Case 13.5.2 orientation 1 | Vega special result 1; one topology signature | Same three boundary loops are present; sweep event/slab tests include the values | The expected 3D grouping is not yet asserted by the revival tests |
| Case 13.5.2 orientation 2 | Vega special result 2; different topology signature from orientation 1 | Same three boundary loops are present; sweep event/slab tests include the values | This is a critical discriminating pair: equal face loops must not imply equal interior connectivity |

**Interpretation:** revival has meaningful independent face and event evidence for the R1 fixtures. It has not yet closed the R1 claim that both 13.5.2 orientations produce distinct 3D interior component groupings. The existing MC33 topology signatures remain reference evidence, not the truth oracle.

## 3. R2 eight Lewiner pressure fixtures

The donor defines eight cells with explicit MC33-order values. Revival already includes those values in its six-face boundary and sweep-slab tests. All eight preserve the same boundary loops between the direct Lewiner output and the refinement comparison; the pressure is specifically about **interior component grouping**, not face connectivity.

The source fixture module `src/trackC/r2LewinerKillFixtures.js` currently defines the following grouping deltas:

| Fixture | Sign mask | Direct Lewiner components | 17³/33³/65³ refined components | Donor classification |
|---|---:|---:|---:|---|
| kill-001 | `0x3d` | 2 | 1 | false split |
| kill-002 | `0xc1` | 2 | 1 | false split |
| kill-003 | `0x35` | 2 | 1 | false split |
| kill-004 | `0xeb` | 1 | 2 | false join |
| kill-005 | `0x45` | 2 | 1 | false split |
| kill-006 | `0xc2` | 2 | 1 | false split |
| kill-007 | `0xeb` | 1 | 2 | false join |
| kill-008 | `0x7d` | 1 | 2 | false join |

The same sign mask `0xeb` occurs in kill-004 and kill-007 with different scalar magnitudes and opposite expected interior groupings. This is important: a sign-mask-only classifier cannot represent the donor's full pressure contract.

### Report/source inconsistency found — kill-008

The donor's source fixture module and `tests/track-c-c0.test.js` agree that kill-008 is a **false join**:
- source: direct has one component containing loops `019` and `67B`;
- source: refinement has two components, `019` and `67B`;
- source test asserts every fixture has `direct !== refined` and the full inventory contains exactly five false splits and three false joins.

However, `results/track-c-c0-r2-lewiner-kills-v1.canonical.json` reports kill-008 as two direct components and two refined components. That row does not match the source fixture or test contract, despite the report-level summary saying eight direct mismatches.

**Reconciliation rule:** do not import the current canonical R2 Lewiner-kills JSON as a trusted outcome and do not cite its kill-008 row. The donor report needs regeneration and a hash update on the donor branch. Revival remains read-only against that donor. Until the donor artifact is repaired, preserve the source fixture/test discrepancy explicitly and do not use the report's `pass` field as proof of the topology delta.

The numeric 17³/33³/65³ refinement groups remain **pressure evidence**, not a symbolic proof. Any revival import must retain that limitation.

## 4. What revival already proves about these inputs

Current source/test evidence already covers:

- six-face boundary cycles for the six R1 fixture rows;
- the exact Figure 8 face saddle as a singular branch, rather than a fabricated tie pairing;
- all eight R2 cells' boundary-edge partition;
- sign complement and all 48 cube symmetries for bounded boundary topology;
- exact determinant event ordering and rational/algebraic event handling;
- certified bilinear contour signatures within open sweep slabs, with explicit unresolved strata;
- R1/R2 fixture covariance across axes and cube symmetries in the sweep descriptor.

Relevant revival files:
- `src/core/surface/bilinearFaceTopology.js`;
- `src/core/surface/trilinearCellBoundary.js`;
- `src/core/surface/trilinearSweepEventOrder.js`;
- `src/core/surface/trilinearSliceSweep.js`;
- `src/core/surface/trilinearSurfaceCriticalPoints.js`;
- `tests/bilinear-face-topology.test.js`;
- `tests/trilinear-cell-boundary.test.js`;
- `tests/trilinear-sweep-event-order.test.js`;
- `tests/trilinear-sweep-slab-signatures.test.js`;
- `tests/trilinear-surface-critical-points.test.js`.

Those tests do **not** make a whole-cell interior-component resolver. The candidate-review record explicitly leaves an event-adjacency graph between cross-sectional contours and singular event strata as an open step. The current sweep signatures describe slice contours over intervals; they do not yet prove which boundary loops belong to the same 3D connected surface component.

## 5. R0 and S0a information/projection crosswalk

### R0 — sampling and information contract

Donor R0 separates analytic scalar truth, finite lattice samples and the trilinear interpolant before extraction. It records 56 rows across seven scenes, two resolutions and four transforms, with 1,233 sign disagreements. It also explicitly prevents the extractor from reading analytic truth, exact normals, feature IDs or hidden topology hints.

Revival currently separates CAVE analytic truth, stored Float64 samples, trilinear World Query and the six-tetrahedron projection. However, the donor's full 56-row sampling audit is not reproduced in the CAVE path. Candidate import: a small measurement-contract/fixture adapter, not the donor's scene/app shell.

### S0a — projection is not cube-trilinear truth

Donor S0a deliberately separates:
1. residual against the P1/tetrahedral source field;
2. divergence from the cube-trilinear interpolant;
3. residual against analytic truth.

Revival CAVE currently reports only the analytic signed-implicit residual at mesh vertices. Its corrected label no longer calls that a geometric distance, which is good, but it does not yet expose the three-way decomposition.

Candidate import: after camera/browser verification, add separate, accurately named diagnostics for the P1 projection and stored trilinear interpolant. Do not compare the two as if they were the same field and do not relabel an implicit residual as a world-space distance.

## 6. Integration sequence and decisions

1. **Keep the donor branch.** No branch merge, force-push or deletion.
2. **Preserve current revival coverage.** Do not duplicate R1/R2 arrays in another file unless a canonical fixture registry removes actual duplication and records original provenance.
3. **Repair donor R2 report provenance first.** K008 JSON is inconsistent with donor source/test. Regenerate on the donor branch; update report hash and explain the correction.
4. **Create a normalized fixture registry in revival only when it has a clear consumer.** Keep MC33 corner order, revival order, edge-token mapping, exact tie sets and scalar values explicit.
5. **Add an independent 3D grouping oracle for the hard R1/R2 fixtures.** Its measurement code must not reuse the candidate's interior resolver. It may reproduce the donor's bounded refinement pressure method, but must label it numeric rather than exact.
6. **Make a deliberately broken grouping policy fail.** At minimum, kill both false-split and false-join directions, preserve the two 13.5.2 orientations, and ensure the two `0xeb` cases remain distinct.
7. **Build the event-adjacency graph candidate.** Connect interval contour components through exact event strata; test whether the graph reproduces the R1/R2 interior groupings. Treat exact singular faces/edges/corners as their own strata.
8. **Only then select a whole-cell triangulation or volumetric representation.** MC33/TPMC/reference tables, surface triangles, and cut-cell decompositions remain separate candidates.
9. **Later compare S0a's P1, cube-trilinear and analytic residuals** as separate measurements in the CAVE/Planet Inspect path.

No donor implementation code has been imported into revival by this crosswalk. The only changes here are research documentation and evidence reconciliation.
