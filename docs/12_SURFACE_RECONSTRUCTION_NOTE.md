# Non-authoritative Surface Reconstruction v0

Status: second volumetric candidate phase

## 1. Research question

The Cartesian baseline proved that visible exposed cube faces converge to an anisotropic `L1` surface functional rather than Euclidean geometry. This phase asks a narrower question:

> Can the same Cartesian scalar substrate remain hidden while a rebuildable surface projection recovers smooth and sharp Euclidean geometry without becoming authoritative world state?

The reference extractor is marching tetrahedra. It is selected because it is compact, deterministic, dependency-free, and easy to falsify—not because it is assumed to be the final mesher.

## 2. Representation boundary

The scalar grid contains signed-distance samples at Cartesian vertices. The triangle mesh is generated from those samples and may be discarded at any time.

The mesh owns none of the following:

- matter quantity;
- material composition;
- persistent edits;
- topology semantics;
- feature identity;
- construction ownership.

All reported geometry is therefore evidence about a projection, not a redefinition of matter.

## 3. Extractor integrity

Each cube is split into six tetrahedra around one globally consistent body diagonal. Iso intersections are linearly interpolated. Triangles are oriented toward increasing signed distance using a finite-difference gradient.

Exact-zero scalar vertices receive a deterministic infinitesimal outside bias. Degenerate triangles are rejected. This was necessary because analytic spheres can pass exactly through Pythagorean grid vertices, creating duplicate zero-area triangle edges without symbolic tie handling.

The resulting sweep contains:

- zero boundary edges;
- zero non-manifold edges;
- positive outward signed volume;
- deterministic triangle soups and manifest hashes.

This validates the reference extractor’s internal closure contract. It does not validate topology under adaptive or chunked extraction.

## 4. SUR-001 — smooth sphere

The smooth sphere sweep uses 16–48 cells per axis.

Observed convergence:

| Cells/axis | Volume error | Surface-area error | Mean normal error |
|---:|---:|---:|---:|
| 16 | 1.396% | 0.719% | 2.702° |
| 24 | 0.615% | 0.317% | 1.777° |
| 32 | 0.347% | 0.178% | 1.367° |
| 48 | 0.155% | 0.080% | 0.895° |

Grid-phase surface-area spread is tiny in the tested sphere cases. The approximately 50% exposed-face error disappears because Euclidean triangle area is measured on an interpolated iso surface rather than on axis-aligned block faces.

### Decision

A Cartesian scalar field remains viable as a **hidden source for smooth, rebuildable geometry**.

This is not evidence that a uniform Cartesian field is viable at planetary scale. Sparse storage, editing, LOD, chunk independence, and feature persistence remain separate problems.

## 5. SUR-002 — sharp rotated cube

The sharp cube sweep rotates one exact solid through four orientations at each resolution.

Global metrics improve strongly:

- maximum volume error falls to about 0.69% at 48 cells/axis;
- maximum surface-area error falls to about 2.58%;
- surface-area orientation spread remains below 1% in the finer tested cases;
- every mesh remains closed and two-manifold.

But global area and volume hide a local failure. Triangles are compared with the three exact cube face-normal axes. The fraction of reconstructed area whose normal differs by more than 10° from every exact face normal is:

| Cells/axis | Deviating area |
|---:|---:|
| 16 | 32.004% |
| 24 | 19.786% |
| 32 | 15.216% |
| 40 | 12.023% |
| 48 | 10.107% |

The error shrinks with resolution, but ordinary smooth reconstruction turns sharp edges and corners into transition triangles. High global accuracy does not imply feature fidelity.

### Decision

Marching tetrahedra is retained as the smooth reference baseline and rejected as a complete answer for exact sharp or thin geometry.

A feature-preserving candidate must explicitly use or reconstruct persistent planes, edges, corners, Hermite information, or equivalent constraints. Merely increasing resolution is not an acceptable primary strategy.

## 6. Failure-atlas implications

- `F-002 — Global axis leakage`: greatly reduced for smooth reconstructed geometry, not yet eliminated for all shapes.
- `F-003 — Topology loss`: no closure failure in simple solids; tunnels, thin bridges, and chunked extraction remain untested.
- `F-004 — Feature erosion`: confirmed for sharp geometry despite good area and volume metrics.
- `F-024 — Metrics reward the wrong thing`: confirmed again—global area/volume would have hidden the sharp-feature failure.
- `F-017 — Browser main-thread starvation`: remains open; extraction and sweeps are synchronous reference paths.

## 7. Next falsification gate

The next phase must attack topology and persistent features rather than adding visual polish:

1. thin wall and thin shell;
2. narrow tunnel and disconnected cavities;
3. sharp wedge and planar cut;
4. extraction split into independent chunks;
5. identical extraction under shifted chunk boundaries;
6. feature-aware reconstruction baseline;
7. worker execution and explicit budgets before larger browser runs.

Only after shared topology and feature metrics exist should BCC be compared fairly.
