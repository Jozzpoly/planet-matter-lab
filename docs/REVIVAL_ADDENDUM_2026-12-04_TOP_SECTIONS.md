# Revival addendum — 2026-12-04, TOP sections and local topology

**Branch:** `revival/boot-to-planet-v0`  
**Main:** source tree restored after one transient accidental file addition; the two add/remove commits remain in history  
**Actions:** no GitHub Actions workflow was triggered

## New delivery slice

The TOP-001..004 experiments are now version 2 because section evidence and its acceptance criteria changed. Their Workbench entries are `TOP-001@2` through `TOP-004@2`.

The TOP viewport now supports a view-only axial section-position slider. It re-intersects the same committed triangle soup and rebuilds analytic truth contours from the report's stored sphere/cylinder primitives. The slider does not mutate the experiment manifest or report hash. The full-resolution intersection is recomputed on release rather than on every pointer movement. The partition comparison in TOP-004 remains tied to its saved reference coordinate and is not falsely carried to a moved view plane.

The slider and section rendering are **source-implemented but not yet browser-verified**.

## TOP-005 — controlled local section fidelity

TOP-005 is registered as `TOP-005@1`. Its default bounded sweep uses:
- 24 scalar cells per axis;
- three deterministic grid phases;
- three remaining wall-thickness levels (1.5, 0.5, and 0.1 cells);
- both axial ends of the tunnel, 18 comparisons total.

Current default report: `top-005-15cce0e3`.

| Evidence | Result |
|---|---:|
| Run integrity | Pass |
| Candidate assessment | Fail |
| Section topology mismatches | 13 / 18 (72.22%) |
| Maximum extra loops in one section | 4 |
| Maximum missing loops in one section | 2 |
| Global phase runs with wrong tunnel topology | 0 / 3 |
| Whole-surface connected components | 1 |
| Whole-surface Euler characteristic | 0 |
| Whole-surface genus | 1 |
| Boundary / non-manifold edges | 0 / 0 |

All three global runs preserve the closed genus-one tunnel. The local slices do not. At 1.5 cells, 1/6 cuts mismatch; at 0.5 and 0.1 cells, all 6 cuts per level mismatch. This is now recorded as **F-026 — Local section topology diverges from analytic truth** in the Failure Atlas. The underlying stage responsible is not yet isolated: sampling, tetrahedral reconstruction, plane/triangle intersection, or their interaction remain open hypotheses.

The worst retained cut has 2 analytic contours and 6 candidate loops. The section graph contains small closed loops as well as missing expected contours at the thinnest level.

## Source-level verification only

The exact TOP-005 test bodies passed **3/3** in an isolated V8 harness. The changed TOP and registry modules passed parse checks. A descriptor matching the Workbench registry was executed through the actual `ExperimentRegistry`, `RunRecord`, and `serializeReport` implementations:
- RunRecord validation returned no errors;
- candidate assessment remained `fail` while run integrity stayed `pass`;
- all 17 registered metrics were present;
- all 18 section-sweep rows, all 3 phase rows, and the 3 band summaries survived export;
- the report JSON was about 3.25 MB.

The default TOP-005 run took about 0.76 seconds in the isolated V8 harness. This is not a browser frame-time measurement.

The Owner's earlier Windows `178/178` tests, `160` syntax-checked modules, build, and old Opera TOP page inspections predate the v2 section implementation and TOP-005. They do not verify the current branch. Full `npm test`, `npm run check`, `npm run build`, browser rendering, slider interaction, and Owner acceptance remain pending.

## Main branch incident — transparent record

During an update of the newly created TOP-005 module, a connector write unexpectedly landed on `main` instead of the campaign branch. It added only `src/core/experiments/top005.js` in commit `f88b3114a84c7500c60defb5278bdc8243ac4371`.

I immediately removed that file from `main` in commit `351f7005555b65e63d1f1fee501c6246c7ef9531`. A subsequent direct read of `main/src/core/experiments/top005.js` returned 404, confirming the file is absent from the current main tree. The two commits remain in the branch history; I did not rewrite history or force-push. No other main file was part of either commit.

The current comparison is recorded in the session status, not hidden as a claim that main's commit pointer never moved. Future changes continue on the revival branch only, with explicit branch and tree checks around file operations.

## TOP-006 — isolate stored-field loss from mesh-section divergence

TOP-006 is now registered as `TOP-006@1`. It evaluates the same 18 axial cuts at three levels: analytic truth, the trilinear interpolant restricted from stored scalar-vertex samples, and the triangle mesh extracted from that same grid.

Default report: `top-006-3ecd1e85`.

| Comparison | Mismatches |
|---|---:|
| Stored trilinear field vs analytic truth | 12 / 18 (66.67%) |
| Extracted mesh vs analytic truth | 13 / 18 (72.22%) |
| Extracted mesh vs stored field | 4 / 18 (22.22%) |
| Field matches truth but mesh does not | 1 / 18 |
| Global phase runs with wrong tunnel topology | 0 / 3 |

The thickness split is revealing:
- 1.5 cells: field 0/6 mismatch, mesh 1/6;
- 0.5 cells: field 6/6, mesh 6/6;
- 0.1 cells: field 6/6, mesh 6/6.

This shows two observed failure locations: the stored field can already lose local section topology before meshing, and the mesh section can additionally diverge from the stored field. One cut retains the analytic two-loop topology in the field but gains a third loop in the mesh.

The trilinear section extractor reads only `grid.values`; its tests confirm that the original sampler is not called after grid population. The bilinear asymptotic decider now compares the saddle sign to the sign at the first alternating corner, with regression cases for both signs.

Added **F-027 — Stored trilinear field and derived mesh sections disagree**. Attribution of the second discrepancy remains open between tetrahedral reconstruction and the triangle-plane intersection routine; an independent mesh-section implementation is still required.

Workbench TOP-006 overlays green analytic truth, blue stored trilinear field, and amber mesh section. Its chosen diagnostic cut is fixed for the report. It deliberately does not show a movable slider because only the selected cut carries all three saved section arrays.

The exact TOP-006 test bodies passed 3/3 and the trilinear helper tests 6/6 in isolated V8. The actual RunRecord/serializer kept the evidence arrays and 18 sweep rows. Full repository tests/build, browser rendering, slider/control QA, and Owner verification remain pending.

Full report: [TOP-006 Field-to-Mesh Section Fidelity v1](./TOP_006_FIELD_TO_MESH_SECTION_FIDELITY_V1.md).

## Next research direction

Do not start by adding more decorative section controls. The highest-value falsification is to compare three independently computed views at the same axial coordinates:

1. analytic boundary truth;
2. the raw sampled scalar field intersected by the plane (before meshing);
3. the extracted triangle mesh intersected by the same plane.

Also cross-check the triangle-plane intersection with an independent implementation. This will isolate whether F-026 starts in scalar sampling, mesh reconstruction, or section extraction. Only after that should refinement and feature-constrained extraction be compared against the same frozen fixtures.
