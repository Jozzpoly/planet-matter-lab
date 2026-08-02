# SDF Locality Results v0

Generated deterministically by `npm run results:sdf-locality`.

## Exact SDF edit footprint

A spherical cavity whose zero set lies inside one 8³ target chunk changes:

- 1003 of 35937 scalar vertices (2.791%);
- 11 of 64 independently stored chunks;
- 313 vertices on chunk boundary planes.

The geometry edit is local, but the exact signed-distance values are not equally local.

## Truncated-band sweep

| Band (cells) | Changed vertices | Changed chunks | Changed shared vertices | Exact mesh | Max coordinate delta (cells) |
|---:|---:|---:|---:|---|---:|
| 0.500 | 33 | 1 | 0 | no | 0.213547 |
| 1.000 | 81 | 1 | 0 | no | 0.055780 |
| 1.500 | 147 | 1 | 0 | no | 0.004760 |
| 1.732 | 171 | 1 | 0 | yes | 0.000000 |
| 2.000 | 202 | 1 | 0 | yes | 0.000000 |
| 3.000 | 376 | 7 | 84 | yes | 0.000000 |
| 4.000 | 521 | 10 | 150 | yes | 0.000000 |

The exact edited mesh contains 15828 triangles and has byte hash `0d9d26d0`.

## Cross-scene verification

- Scenarios: 12
- Exact matches at sqrt(3) cells: 12/12
- Scenarios changed at 1.5 cells: 4/12

The suite covers spheres, a sphere with an internal cavity, rotated boxes, and two grid phases.

## Decision

- Integrity: **pass**.
- Candidate assessment: **pass-with-bounded-scope**.

Exact SDF edits have a wider scalar footprint than their zero-set geometry. Truncating to at least sqrt(3) cell widths preserves every tested marching-tetrahedra mesh bit-for-bit while substantially reducing invalidation scope.

The laboratory retains a conservative two-cell band for the next edit-invalidation phase. This result does not make a truncated SDF the authoritative matter model and does not yet cover reinitialization, composition fields, coarse-fine transitions, or persistent features.
