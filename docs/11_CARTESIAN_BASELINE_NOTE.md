# Cartesian Volumetric Baseline v0

Status: first volumetric candidate phase

## 1. Purpose

The Cartesian baseline is not a proposed final planet representation. It is the simplest falsifiable three-dimensional reference against which later BCC, implicit reconstruction, adaptive, feature-preserving, and unstructured candidates can be measured.

The phase answers four narrower questions:

1. Can analytic volumetric solids be sampled deterministically into a bounded cubic cell field?
2. How accurately does cell-center occupancy preserve volume?
3. How much do grid phase and object orientation change the result?
4. Does the obvious block boundary converge to the intended Euclidean geometry as resolution increases?

## 2. Implemented instrument changes

The laboratory now has a general experiment registry rather than a UI hard-wired to `GEO-001`. The browser interface can select and execute:

- `GEO-001@1` analytic sphere sampling;
- `GEO-002@1` great-circle closure;
- `GEO-003@1` local-frame round trips;
- `MAT-001@1` authoritative transfer;
- `MAT-002@1` recoverable write-ahead ownership transfer;
- `CAR-001@1` Cartesian sphere occupancy;
- `CAR-002@1` rotated sharp-cube anisotropy.

Completed reports use a common schema that separates:

- **integrity status** — whether the experiment ran correctly and preserved its declared invariants;
- **candidate assessment** — whether the measured representation is acceptable for its proposed role.

A correct experiment is therefore allowed to return a negative result without pretending that the software failed.

## 3. Uniform Cartesian field

The reference field stores one occupancy bit per cubic cell center in a dense `Uint8Array`. It provides:

- deterministic global indexing;
- cell-center coordinates;
- occupied volume;
- six-neighbor boundary classification;
- exposed face count;
- signed-distance statistics for boundary cells;
- raw axis-aligned slices;
- explicit chunk-boundary overlays for later seam tests.

This implementation intentionally exposes the cubic cells. It must not receive smoothing or artistic masking before the failure mechanisms are measured.

## 4. CAR-001 — sphere occupancy and phase

A sphere of radius 10 is sampled at nine resolutions from 16³ to 80³. For each resolution, nine deterministic sub-cell offsets measure phase sensitivity.

Observed behavior:

- relative volume error is usually small, but oscillates instead of decreasing monotonically;
- grid-phase volume spread generally decreases, but also oscillates;
- boundary cell centers remain within approximately one cell of the analytic surface;
- exposed-face surface area remains about 48.5%–55.2% above Euclidean sphere area at every tested resolution.

The first three results make the field useful as a correctness baseline. The fourth result disqualifies the visible cube boundary as final geometry.

## 5. CAR-002 — rotated sharp cube

The same exact cube is sampled at four orientations for seven resolutions from 20³ to 80³.

Observed behavior:

- volume error and volume orientation spread are phase-sensitive and non-monotonic;
- at the finest tested resolution, volume metrics become comparatively small;
- exposed-face Euclidean surface error remains about 41.8%–48.9%;
- surface orientation spread remains about 37.5%–50.0%.

The sharp cube therefore reveals persistent global-axis leakage in the block surface even when the occupied volume becomes acceptable.

## 6. Why the approximately 50% error is fundamental

The area of exposed axis-aligned voxel faces approaches an anisotropic surface functional:

\[
A_{L1}(\Omega)=\int_{\partial\Omega}
\left(|n_x|+|n_y|+|n_z|\right)\,dA
\]

It does not approach the Euclidean area

\[
A_E(\Omega)=\int_{\partial\Omega}1\,dA.
\]

For a sphere, symmetry gives

\[
\mathbb{E}(|n_x|)=\mathbb{E}(|n_y|)=\mathbb{E}(|n_z|)=\frac12,
\]

therefore

\[
A_{L1}(S^2)=\frac32 A_E(S^2).
\]

The experiment now measures error against both targets. Across the sphere sweep:

- Euclidean area error stays near 50%;
- error against the predicted Cartesian `L1` functional falls below 0.1% at some resolutions and is about 0.23% at resolution 80.

For an oriented cube, the analytic Cartesian functional is computed from the `L1` norms of its three rotated face normals. At resolution 80 the worst error against that functional is about 1.44%, while Euclidean error remains about 45.2%.

This is stronger than observing ugly stair steps. It identifies the mathematical geometry that naïve exposed faces are actually measuring.

## 7. Decisions from this phase

### Retained

Uniform Cartesian cell-center occupancy remains:

- the first volumetric correctness baseline;
- a possible hidden static substrate;
- a useful source for analytic sampling, raw slices, phase tests, chunk tests, and later surface reconstruction comparisons.

### Rejected

The following are rejected for the target vision:

- permanent visible cube matter as the natural surface;
- exposed cube faces as Euclidean surface area;
- the assumption that resolution alone removes cubic directional bias;
- using the render/block boundary as authoritative geometry.

### Not yet decided

This phase does not decide whether a Cartesian substrate remains viable behind:

- Marching Cubes;
- Surface Nets;
- Dual Contouring;
- Hermite samples and persistent features;
- adaptive octree storage;
- a different physics discretization.

## 8. Failure-atlas linkage

- `F-002 — Global axis leakage`: confirmed for naïve visible/exposed cubic surfaces.
- `F-024 — Metrics reward the wrong thing`: confirmed when exposed-face count is presented as ordinary surface area.
- `F-017 — Browser main-thread starvation`: still open; the current reference runs synchronously and must move behind workers before large interactive suites.
- `F-001`, `F-003`, `F-004`, and `F-008`: not yet resolved by this baseline.

## 9. Next research gate

The next candidate should not be BCC merely because Cartesian blocks look poor. The correct next question is narrower:

> Can a non-authoritative surface reconstruction recover smooth and sharp Euclidean geometry from the same Cartesian field without exposing grid axes, losing topology, or turning the mesh into world truth?

The planned comparison order is:

1. simple smooth isosurface baseline;
2. feature-preserving reconstruction;
3. orientation and phase sweeps using the same analytic solids;
4. thin-feature and topology tests;
5. chunk-boundary and refinement tests;
6. only then a fair BCC comparison at comparable sampling cost and reconstruction quality.
