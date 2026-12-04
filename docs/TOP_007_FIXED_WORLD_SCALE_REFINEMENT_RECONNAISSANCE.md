# TOP-007 — fixed-world-scale refinement reconnaissance

**Branch:** `revival/boot-to-planet-v0`  
**Status:** exploratory isolated-V8 source-algorithm sweep; not a native repository test or product acceptance  
**Purpose:** test whether refinement restores thin tunnel-wall topology when physical feature dimensions remain fixed

## Why this experiment exists

TOP-005 and TOP-006 changed wall thickness in cell units. That is useful for detecting failures at a given discretization ratio, but it does not establish convergence: increasing resolution while retaining (for example) a 0.5-cell wall also changes the wall's physical thickness.

TOP-007 reconnaissance holds the analytic geometry fixed in world units and changes only the sampling resolution and fractional grid phase.

## Frozen geometry

- Analytic host sphere radius: **10 wu**
- Through-tunnel radius: **2.857142857 wu**
- Three remaining annular-wall thicknesses:
  - thick: **2.142857143 wu**
  - medium: **0.714285714 wu**
  - thin: **0.142857143 wu**
- Resolution ladder: **24, 32, 40, 48, 64, 80, 96, 128, 160 cells per axis**
- Grid padding: 5 cells
- Fractional phases: `[0,0,0]`, `[0.25,-0.25,0.1]`, `[-0.49,0.49,-0.3]`
- Both axial ends of each configuration
- Total: **162 section cases** (9 resolutions × 3 wall sizes × 3 phases × 2 ends)

At each resolution, cell size is (20/(N-10)). The wall thicknesses, tunnel radius, host radius, and analytic section coordinates do not change.

## Pass criterion

A section passes the topological gate only when it has exactly two closed components (the outer host boundary and the tunnel bore), zero open components, and zero branch points. The report keeps the two candidate fields distinct:

- **Trilinear:** the stored scalar grid's trilinear interpolant restricted to the axial plane, with bilinear in-plane contour extraction.
- **Tetrahedral PL:** an independent section of the fixed six-tetrahedron piecewise-linear scalar interpolant derived from the same vertex samples. It does not intersect an emitted triangle mesh.

The counts below are successful cuts out of six (three phases × two axial ends).

## Results

| Resolution | Cell size (wu) | Thick: trilinear / PL | Medium: trilinear / PL | Thin: trilinear / PL |
|---:|---:|---:|---:|---:|
| 24 | 1.428571 | 6/6 / 5/6 | 0/6 / 0/6 | 0/6 / 0/6 |
| 32 | 0.909091 | 6/6 / 5/6 | 0/6 / 0/6 | 0/6 / 1/6 |
| 40 | 0.666667 | 6/6 / 6/6 | 4/6 / 0/6 | 0/6 / 1/6 |
| 48 | 0.526316 | 6/6 / 6/6 | 6/6 / 1/6 | 0/6 / 1/6 |
| 64 | 0.370370 | 6/6 / 6/6 | 6/6 / 1/6 | 0/6 / 0/6 |
| 80 | 0.285714 | 6/6 / 6/6 | 6/6 / 3/6 | 0/6 / 0/6 |
| 96 | 0.232558 | 6/6 / 6/6 | 6/6 / 6/6 | 0/6 / 0/6 |
| 128 | 0.169492 | 6/6 / 6/6 | 6/6 / 6/6 | 0/6 / 0/6 |
| 160 | 0.133333 | 6/6 / 6/6 | 6/6 / 6/6 | 2/6 / 0/6 |

The thin wall therefore remains at approximately 1.07 cells even at resolution 160 and is not retained robustly by either sampled-field model. Several thin-wall cases also produce many small closed contours rather than simply losing the feature. At resolution 128, the observed thin-wall field sections reached 37 loops in one case; at resolution 160 the tetrahedral PL sweep reached 42 in one case.

## Interpretation

### 1. Resolution has a real but non-uniform benefit

The thick and medium cases become stable as their physical thickness spans more cells. The medium wall reaches 6/6 for both interpolation models by resolution 96 in this particular setup.

This is evidence that some of the TOP-006 loss is finite-resolution sampling and reconstruction error. It is not evidence that every feature can be recovered by choosing one universal cells-per-feature threshold.

### 2. Phase sensitivity is substantial

The same physical geometry can produce different local contour topology under different fractional grid offsets. The resolution ladder also does not produce a monotonic pass sequence for every candidate: e.g. medium-wall PL passes 1/6 at resolution 48, 1/6 at 64, 3/6 at 80, then 6/6 at 96.

A phase-robust acceptance rule must therefore be based on a phase sweep, not one attractive alignment.

### 3. Thin features are not safely represented just because they are slightly wider than one cell

At resolution 160 the thin wall spans about 1.07 cells, yet the trilinear field passes only 2/6 cuts and tetrahedral PL passes 0/6. The appearance of many small closed loops is more serious than a simple smooth displacement: local topology is unstable.

This does **not** establish a universal two- or three-cell rule. The observed threshold depends on the field, curvature, CSG intersection, interpolation model, tetrahedral split, and grid phase.

### 4. Do not select tetrahedral or trilinear interpolation from these results

Both are candidate interpretations of the same stored samples. Their failure envelopes differ. The data support measuring both separately and retaining feature metadata or local refinement as candidate mechanisms; they do not justify promoting either interpolant to authoritative matter.

## Evidence boundary

This table is from an isolated V8 reproduction of the source algorithms, matching the TOP-006 baseline at resolution 24:
- thick: trilinear 6/6, tetrahedral PL 5/6;
- medium: both 0/6;
- thin: both 0/6.

The full 162-case sweep was not executed under the repository's native Node test runner. It is not browser-verified, and it has no Owner acceptance. Its pass metric is **topology only**. Component geometry, contour Hausdorff distance, radial deviation, perimeter, and area have not yet been accepted as validated metrics for this sweep.

The high-resolution extension beyond 160 was not completed in this reconnaissance. It should be run using a slab-only sample store around the tested plane rather than allocating a full high-resolution 3D grid for every case.

## Next falsification work

1. Extend the thin-wall ladder beyond 160 using a slab-only sample store and additional independent phases.
2. Measure topology and geometry separately: component correspondence, bidirectional contour distance, radial deviation, perimeter, and enclosed area.
3. Rotate the tunnel and section axes relative to the fixed tetrahedral split to test orientation leakage.
4. Separate the mesher's triangle-winding provenance from its stored-field-derived vertex positions.
5. Only after these tests, compare explicit feature constraints or adaptive local refinement against the same frozen world-space fixtures.

Do not turn this reconnaissance into a universal cells-per-feature rule or a decision to use one interpolation family as world truth.
