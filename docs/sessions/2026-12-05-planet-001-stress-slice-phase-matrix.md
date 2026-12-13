# Session — PLANET-001 stress-slice phase baseline

**Date:** 2026-12-05 (Europe/Warsaw)  
**Baseline source:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Follow-up test commit:** `7777207d1b112104607374cdd2c2c2525dedc5a9`  
**Scope:** fixed-world-scale radial-wall stress points and a five-phase diagonal grid-offset diagnostic for PLANET-001@1.

## Result

The stress presets expose a real representational limit in the current 40³ stored scalar specimen. This is not just a contour-quality issue: for the 0.5-cell and 0.1-cell wall cases, a point analytically inside the material is classified as air by trilinear interpolation of the stored samples in all five tested grid phases.

The current state is therefore useful as a **negative-control research specimen**, not as evidence that sub-cell walls are preserved.

## Specimen and protocol

The diagnostic holds these physical parameters fixed:

- sphere radius: 10 wu;
- cell resolution: 40³, with 41³ = 68,921 stored vertices;
- cell size: 2/3 wu;
- tunnel radius: 4/3 wu;
- derived Marching Tetrahedra mesh at zero phase: 25,072 triangles;
- analytic X-plane truth: two concentric circular contours (outer host boundary and inner tunnel bore).

The three wall thicknesses are fixed in world units, not recomputed as a proportion of resolution:

| Preset | Physical wall thickness | Cell-equivalent at 40³ | X-plane |
|---|---:|---:|---:|
| 1.5 cells | 1.000000 wu | 1.5 | +9.723968097 wu |
| 0.5 cells | 0.333333 wu | 0.5 | +9.860132972 wu |
| 0.1 cells | 0.066667 wu | 0.1 | +9.901515036 wu |

Five grid phases were sampled: `[-0.4, -0.2, 0, +0.2, +0.4]`, applied diagonally as `[p,p,p]` to X/Y/Z. This is a five-point diagonal phase sweep, **not** a full independent three-axis phase tensor product.

At each phase, the probe was placed at the radial midpoint of the wall on the corresponding analytic section. The stored-field value was evaluated by trilinear interpolation from the CPU Float64 grid samples, using the same nested linear interpolation order as the WebGL raymarch field lookup.

## Sign classification

For every tested phase, analytic truth classified the midpoint as solid.

| Wall | Analytic truth at midpoint | Trilinear field across five phases | Classification |
|---|---:|---:|---|
| 1.0 wu | -0.104715 | -0.094298 to -0.023799 | solid in all 5 |
| 0.333333 wu | -0.026424 | +0.047107 to +0.103265 | **air in all 5** |
| 0.066667 wu | -0.004612 | +0.076733 to +0.179294 | **air in all 5** |

Thus, at these selected phases, the failure of the 0.5-cell and 0.1-cell walls is not confined to the mesh projection. The stored trilinear field itself has lost the tested material midpoint.

## Plane-section matrix

The following counts compare the extracted field and mesh plane sections with the two analytic truth contours. A contour component is counted as closed when all vertices in its segment graph have degree two. Closed topology alone does not establish geometric agreement; the bidirectional distance and perimeter metrics are reported separately.

| Phase [p,p,p] | Wall | Field segments / closed components | Field symmetric max | Field perimeter error | Mesh segments / closed components | Mesh symmetric max | Mesh perimeter error |
|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.4 | 1.5 cells | 44 / 2 | 0.21126 wu | +2.42% | 158 / 2 | 0.49678 wu | +11.00% |
| -0.4 | 0.5 cells | 16 / 3 | 1.57950 wu | -78.55% | 57 / 3 | 1.39722 wu | -65.85% |
| -0.4 | 0.1 cells | 0 / 0 | ∞ | -100% | 0 / 0 | ∞ | -100% |
| -0.2 | 1.5 cells | 44 / 2 | 0.27653 wu | +3.12% | 167 / 2 | 0.54466 wu | +23.17% |
| -0.2 | 0.5 cells | 20 / 4 | 1.85291 wu | -59.14% | 68 / 2 | 1.72942 wu | -41.05% |
| -0.2 | 0.1 cells | 0 / 0 | ∞ | -100% | 0 / 0 | ∞ | -100% |
| 0.0 | 1.5 cells | 48 / 2 | 0.27853 wu | +4.38% | 189 / 6 | 0.49440 wu | +34.98% |
| 0.0 | 0.5 cells | 0 / 0 | ∞ | -100% | 66 / 6 | 1.96416 wu | -61.17% |
| 0.0 | 0.1 cells | 0 / 0 | ∞ | -100% | 0 / 0 | ∞ | -100% |
| +0.2 | 1.5 cells | 48 / 2 | 0.31212 wu | +5.66% | 182 / 4 | 0.49953 wu | +28.65% |
| +0.2 | 0.5 cells | 0 / 0 | ∞ | -100% | 48 / 4 | 2.70980 wu | -64.93% |
| +0.2 | 0.1 cells | 0 / 0 | ∞ | -100% | 0 / 0 | ∞ | -100% |
| +0.4 | 1.5 cells | 44 / 2 | 0.22354 wu | +3.23% | 170 / 2 | 0.49297 wu | +14.07% |
| +0.4 | 0.5 cells | 12 / 2 | 2.87562 wu | -82.41% | 66 / 4 | 0.89269 wu | -55.69% |
| +0.4 | 0.1 cells | 0 / 0 | ∞ | -100% | 0 / 0 | ∞ | -100% |

Distance values are sampled bidirectional point-to-contour maxima from the section metric helper, not formal continuous Hausdorff bounds. A value of ∞ means the candidate section is empty while analytic truth contains two contours.

## Interpretation

1. **0.1-cell wall:** both the stored-field and triangle-mesh sections are empty at all five tested phases. The midpoint sign test independently confirms that the stored field classifies analytic material as air at all five phases.
2. **0.5-cell wall:** the field and mesh results are strongly phase-sensitive and never provide stable agreement with the two analytic contours in this matrix. Some phases produce no field section; others produce extra closed components or large geometric gaps. The midpoint sign is wrong in all five phases.
3. **1.5-cell wall:** the trilinear field consistently returns two closed components, although its sampled geometric error is still about 0.21–0.31 wu. The triangle projection returns between two and six closed components depending on phase, with materially larger error. This separates a field-reconstruction limit from a further mesh-projection/topology issue.

This establishes neither a universal minimum feature size nor a final representation decision. It does establish that the current aligned 40³ specimen is not robust evidence for persistent sub-cell walls, and that topology counts must not be used without geometric agreement metrics.

## Source and verification provenance

The following local source/test files were checked using Git's blob hash algorithm against the exact repository blobs at `b4b82ed`:

- `src/core/planetSpecimen.js` — `b6a392e96d763b295c354262efda040dde8e21c5`
- `src/core/surface/ScalarVertexGrid.js` — `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `src/core/surface/marchingTetrahedra.js` — `ca47a403494f6b4f2cb9abb5eaa7d92a1b689348`
- `src/core/geometry/topologyTruth.js` — `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`
- `src/core/surface/sectionCircleMetrics.js` — `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`
- `tests/planet-specimen.test.js` — `1ae1167d26728fd49808483a4b17f058b7609b9c`
- `tests/section-circle-metrics.test.js` — `4b25ffb944131113f0c2c21198453a5f0105e62c`

The plane-section matrix was produced by a local source-derived diagnostic harness. The trilinear plane slicer and the triangle-plane intersection routine were retrieved/read from the exact branch source and reconstructed as isolated helpers for this run; their local helper files were not verified byte-identical to the complete upstream modules. Treat the section matrix as a reproducible diagnostic observation, not as a native repository-suite result.

The new negative-control test `tests/planet-001-stress-slice-phase-baseline.test.js` imports the exact-hash-verified specimen and its exact-hash-verified core dependencies. It passed **1/1** under Node v22.16.0 in the isolated fixture. The existing specimen and section-metric tests also passed **6/6** together in that fixture.

**Not run:** full `npm test`, `npm run check`, `npm run build`; current-commit Opera/Chrome interaction QA; Owner acceptance. No GitHub Actions workflow was triggered.

## Next research gate

Keep this result as a negative control. Extend the matrix next with independent X/Y/Z phase combinations and multiple resolutions while holding the physical tunnel radius and physical wall thickness constant. Only after the phase/resolution envelope is measured should a feature-preserving alternative (for example, explicit feature evidence or bounded local refinement) be evaluated against the same analytic probes and section metrics. Do not mask the current result by changing display thresholds or relabelling a missing contour as a pass.
