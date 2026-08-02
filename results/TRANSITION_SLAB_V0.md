# Volumetric 2:1 Transition Slab v0

Integrity: **pass**  
Candidate assessment: **pass with bounded scope**

## Construction

- one coarse cell is replaced by a finite transition volume;
- fine exit: four fine squares / eight triangles;
- coarse exit: one coarse square / two triangles;
- four canonical side pentagons;
- closed 22-triangle boundary coned to one interior point;
- 22 positive tetrahedra per transition cell.

| Cell invariant | Result |
|---|---:|
| Boundary triangles | 22 |
| Tetrahedra | 22 |
| Boundary edges | 0 |
| Non-manifold edges | 0 |
| Minimum tetrahedron volume | 2.64660494e-1 |
| Absolute cell-volume error | 1.77635684e-15 |
| Absolute boundary-area error | 7.10542736e-15 |

## Battery summary

| Gate | Passed |
|---|---:|
| Expected topology | 32/32 |
| Exact fine exit | 32/32 |
| Exact coarse exit | 32/32 |
| Duplicate-free | 32/32 |
| Order deterministic | 32/32 |

## Sphere geometry envelope

- maximum surface-area error: **0.8064%**;
- maximum volume error: **1.5496%**;
- maximum whole-mesh mean normal error: **2.6442°**;
- maximum transition-only mean normal error: **2.7581°**;
- maximum transition truth distance: **0.33740 fine cells**.

## Per-scene topology

| Scene | Scenarios | Topology passes | Boundary edge max | Non-manifold max |
|---|---:|---:|---:|---:|
| sphere | 8 | 8 | 0 | 0 |
| tunnel | 8 | 8 | 0 | 0 |
| shell | 8 | 8 | 0 | 0 |
| double-sphere | 8 | 8 | 0 | 0 |

## Decision

A finite 2:1 tetrahedral transition slab replaces one coarse layer and preserves the tested smooth, tunnel, shell, and disconnected-component topology without planar cover geometry. Its scope remains bounded to one planar transition orientation and scalar-only reconstruction.

Retain the transition slab as the first adaptive Cartesian candidate that owns a finite three-dimensional replacement volume rather than hiding a crack with planar cover geometry.

Do not promote it to final architecture. It has not yet survived sharp persistent features, rotated transition orientation, octree edge/corner meetings, material composition, collision, or dynamic refinement history.

## Hands-on instrument

Open `transition-slab.html` through a local static server. Compare full-fine, naive split, and transition slab modes; change the grid phase and reduce shell thickness to inspect both successful and deliberately failing cases.
