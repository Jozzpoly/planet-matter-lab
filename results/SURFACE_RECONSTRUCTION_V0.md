# Surface Reconstruction Results v0

Generated deterministically by `npm run results:surface`.

## Scope

Retained: **non-authoritative smooth isosurface reconstruction over Cartesian scalar samples**.

Unresolved: **feature-preserving reconstruction for sharp edges, thin structures, and topology-critical matter**.

## SUR-001 smooth sphere sweep

| Cells/axis | Triangles | Volume error | Area error | Max truth distance (cells) | Mean normal error | Boundary/nonmanifold edges | Signal |
|---:|---:|---:|---:|---:|---:|---:|---|
| 16 | 3660 | 1.396% | 0.719% | 0.0563 | 2.702° | 0/0 | pass |
| 20 | 4692 | 1.016% | 0.525% | 0.0485 | 2.272° | 0/0 | pass |
| 24 | 7776 | 0.615% | 0.317% | 0.0379 | 1.777° | 0/0 | pass |
| 32 | 15540 | 0.347% | 0.178% | 0.0297 | 1.367° | 0/0 | pass |
| 40 | 23436 | 0.223% | 0.115% | 0.0241 | 1.081° | 0/0 | pass |
| 48 | 35172 | 0.155% | 0.080% | 0.0200 | 0.895° | 0/0 | pass |

The smooth sphere surface-area error falls from 0.719% to 0.080% without boundary or non-manifold edges. This removes the approximately 50% Cartesian exposed-face bias while retaining the Cartesian samples as non-authoritative input.

## SUR-002 sharp cube sweep

| Cells/axis | Max volume error | Max area error | Volume orientation spread | Area orientation spread | Area deviating from exact face normals | Max truth distance (cells) | Signal |
|---:|---:|---:|---:|---:|---:|---:|---|
| 16 | 6.910% | 11.328% | 2.204% | 2.890% | 32.004% | 0.4120 | warning |
| 24 | 2.059% | 6.306% | 1.901% | 4.397% | 19.786% | 0.5006 | warning |
| 32 | 1.360% | 4.493% | 0.336% | 1.030% | 15.216% | 0.5793 | warning |
| 40 | 0.686% | 3.167% | 0.157% | 0.501% | 12.023% | 0.4778 | warning |
| 48 | 0.693% | 2.575% | 0.545% | 0.790% | 10.107% | 0.5135 | warning |

The area not aligned to any exact cube face normal falls by a factor of 3.17, but remains 10.107% at the finest tested resolution. Smooth reconstruction therefore works, but sharp feature preservation is not yet solved.

## Decision

- Integrity: **pass**.
- Smooth candidate: **pass**.
- Sharp candidate: **warning**.
- Failure atlas: `F-002`, `F-004`.

Smooth Euclidean geometry converges rapidly and removes the exposed-face L1 bias. Sharp-feature error shrinks with resolution but remains material, so a feature-preserving method is still required.

## What this does not prove

The sweep does not test thin tunnels, disconnected topology, chunk-independent extraction, adaptive transitions, exact feature constraints, collision stability, editing locality, or performance in workers. Marching tetrahedra is a reference reconstruction, not authoritative matter and not yet the selected final mesher.
