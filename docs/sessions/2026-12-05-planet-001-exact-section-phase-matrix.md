# Session — PLANET-001 exact field/mesh section phase matrix

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Exact-source regression test commit:** `1c4bd35643925a46a39a14fb43481a24a82e2c17`  
**Scope:** compare exact repository field and mesh section pipelines against the same analytic two-circle truth across 27 independent XYZ grid phases.

## Question

The previous fixed-scale study demonstrated field-material loss from stored trilinear samples. This next gate asks where the error sits:

- in the stored field itself;
- in the Marching Tetrahedra mesh derived from that field;
- or in both.

The test uses the production repository's exact section and measurement functions. It does not reconstruct their algorithms in a separate harness.

## Fixed specimen and phase matrix

| Parameter | Value |
|---|---:|
| Host sphere radius | 10 wu |
| Physical tunnel radius | 1.333333 wu |
| Grid resolution | 40³ cells / 41³ vertices |
| Cell size | 0.666667 wu |
| Phase values on each axis | -0.4, 0, +0.4 cells |
| Independent XYZ phase combinations | 27 |
| Physical radial wall thicknesses | 1, 1/3, 1/15 wu |
| Analytic truth per selected section | 2 concentric circles |

For every phase, the test constructs the actual PLANET-001 specimen, extracts the stored-trilinear X-plane section, intersects the actual Float32 Marching Tetrahedra triangle soup with the same plane, analyzes both segment graphs, and compares each candidate with the same analytic outer sphere section and inner tunnel bore.

The measured distance is the production helper's sampled bidirectional point-to-contour maximum (192 truth samples per circle and five subdivisions per candidate segment). It is not a formal continuous Hausdorff bound.

## Results

"Exactly two closed" means two connected components, both closed, with zero open components and zero branch points. All 27 cases in this matrix had zero open components and zero branch points; that does not make all resulting closed loops geometrically correct.

| Physical wall | Representation | Empty cuts | Exactly two closed | Distinct closed-loop counts | Mean sampled max distance* | Worst sampled max distance* | Mean perimeter error** |
|---:|---|---:|---:|---|---:|---:|---:|
| 1.000000 wu | Stored field | 0/27 | 27/27 | 2 | 0.2373 wu | 0.3171 wu | +3.53% |
| 1.000000 wu | Mesh | 0/27 | 20/27 | 1, 2, 3, 6 | 0.4999 wu | 0.5971 wu | +16.10% |
| 0.333333 wu | Stored field | 10/27 | 4/27 | 0, 2, 3, 8 | 2.4411 wu | 2.8930 wu | -89.94% |
| 0.333333 wu | Mesh | 1/27 | 3/27 | 0, 2, 3, 4, 5, 6, 7 | 1.7734 wu | 2.9030 wu | -70.00% |
| 0.066667 wu | Stored field | 27/27 | 0/27 | 0 | — | — | -100.00% |
| 0.066667 wu | Mesh | 23/27 | 3/27 | 0, 2, 4 | 2.4742 wu | 2.6420 wu | -99.65% |

* Distance mean/worst are computed only over non-empty candidate sections; the empty-cut count is shown separately.  
** Perimeter error averages all 27 cases, assigning -100% when the candidate perimeter is zero.

## What this establishes

1. **At 1 wu / 1.5 cells**, the stored trilinear field preserves two closed components in all 27 phases. The mesh does not: it returns 1, 3 or 6 closed components in seven phases, and its geometric error is materially higher. This is direct evidence of additional projection error beyond the stored field.
2. **At 1/3 wu / 0.5 cells**, the field is already unreliable: 10 sections are empty, and only four phases return exactly two closed components. The mesh produces more visible fragments in many cases, but only three phases return exactly two closed components. Extra segments do not mean recovered fidelity.
3. **At 1/15 wu / 0.1 cells**, the field is empty in all 27 phases. The mesh is empty in 23 phases. In three of the four non-empty mesh cases it has exactly two closed loops, yet the sampled max distance is still greater than 2.17 wu and the perimeter remains short by more than 97%. This is a concrete demonstration that a topologically plausible loop count can still describe the wrong geometry.
4. **No open/branch points is not a pass.** All these results have zero open and branch components, including severely wrong or missing sections. Topology, directed geometric distance and perimeter must remain separate measures.
5. The mesh sometimes creates contours when the field section is empty, but those contours are not accurate replacements for the analytic wall. The mesh cannot be credited with preserving matter based only on non-empty geometry.

This result does not select a final representation. It shows, for this fixed specimen and phase set, both a field sampling limit and a further mesh-projection penalty.

## Exact-source provenance

The local files used for this run were verified against the Git blob SHA of the same files at `b4b82ed`:

- `src/core/planetSpecimen.js` — `b6a392e96d763b295c354262efda040dde8e21c5`
- `src/core/surface/ScalarVertexGrid.js` — `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `src/core/surface/marchingTetrahedra.js` — `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `src/core/geometry/topologyTruth.js` — `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`
- `src/core/surface/trilinearPlaneSection.js` — `16153360968eed44ff3a7c1c6a2f1f471545b354`
- `src/core/surface/topologySection.js` — `e823ba947f3e83abed72c8a3bad2e60472de1379`
- `src/core/surface/sectionCircleMetrics.js` — `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`

The committed regression test is `tests/planet-001-exact-section-phase-matrix.test.js`, blob `ad8a20ab98595eb70f167a3742f35c9e716bc28d`.

Command: `node --test tests/planet-001-exact-section-phase-matrix.test.js`  
Runtime: Node v22.16.0  
Result: **1/1 passed**, approximately 3.4 seconds.

This is an isolated exact-source test against the listed project files. It is not the full repository `npm test`, `npm run check` or `npm run build`; it is not browser/driver validation and not Owner acceptance. No GitHub Actions workflow was triggered.

## Next campaign gate

Extend this exact field/mesh separation to the fixed-scale resolution series. Keep the 27-phase 40³ result as the high-confidence section baseline. At 56³ and 80³, use a smaller, predeclared phase subset first, then expand only if the resulting topology and geometric metrics expose phase-dependent cases that need denser sampling. Do not mix those mesh/section results with the field-only 125-phase profile test as though they were the same matrix.

After the section series, test curved 3D wall retention away from the single selected plane, then compare feature-preserving alternatives against the same analytic truth suite. Full native test/build and complete Owner delivery remain independent gates.
