# Transition Stress Lab v0

Status: sharp-feature falsification phase after the first finite 2:1 transition slab

## 1. Purpose

PR #13 showed that one explicit tetrahedral transition volume can reconcile the tested fine and coarse exits for smooth and topology-bearing scenes. That result was necessary but too favorable: the LOD plane was fixed and the surfaces were reconstructed only from scalar values.

This phase makes the candidate easier to break and easier for the user to inspect directly.

The laboratory now:

- moves the LOD boundary by complete coarse-cell increments;
- intersects it with an exact planar cut and a rotated two-plane wedge;
- compares full-fine, naive split, and transition-slab projections;
- highlights actual topological defects separately from sharp-feature loss;
- recomputes automatically while the user changes parameters.

## 2. Evidence semantics

Red evidence has two non-interchangeable meanings.

### Red lines

A red line is an edge whose welded incidence is not exactly two. It is a real boundary or non-manifold defect in the triangle projection.

### Red triangles

A red triangle belongs to a closed projection but its normal differs by more than 7.5 degrees from every analytically valid plane or wedge normal at that point.

This separates:

- mesh closure;
- semantic topology;
- fidelity to a persistent sharp feature.

A green topology result cannot hide a rounded or corrupted engineered face.

## 3. Formal stress battery

The deterministic battery contains:

- exact plane-cut sphere;
- rotated wedge-cut sphere;
- fine resolutions 24, 32, and 40;
- aligned and shifted grid phases;
- LOD split offsets -2, 0, and +2 coarse cells.

Total: 36 scenarios.

Results:

- exact fine and coarse exits: 36/36;
- duplicate-free output: 36/36;
- visible sharp-feature loss: 36/36;
- expected topology: 35/36;
- maximum feature area beyond the 7.5-degree contract: about 32.7652%;
- maximum local feature-normal error: about 94.1100 degrees.

## 4. The isolated topology failure

The only topological failure appears in the aligned plane-cut scene at resolution 40 and split offset +2:

- 3 boundary edges;
- 2 components;
- total Euler characteristic 4;
- exact transition exits still pass.

The same scene reconstructed as full fine produces the same three boundary edges, component count, and Euler characteristic.

Therefore the failure is not classified as a transition-exit defect. It is a shared scalar-only extraction failure at an exact sharp intersection.

## 5. Decision

Retain the finite tetrahedral slab as the leading bounded smooth 2:1 transition candidate.

Do not promote scalar-only Marching Tetrahedra to the representation of persistent planes, walls, creases, corners, foundations, or technical cuts.

Resolution increase reduces average sharp-feature error but does not provide a semantic guarantee. A topology pass also does not provide that guarantee.

## 6. Next representation gate

The next candidate is a persistent sharp-feature certificate or equivalent Hermite constraint.

It must:

1. preserve an exact plane through full-fine and adaptive regions;
2. preserve the intersection of two planes as a crease;
3. distinguish smooth matter from protected technical geometry;
4. survive chunk and LOD publication without duplicate ownership;
5. remain rebuildable rather than making the visible triangle mesh authoritative;
6. degrade explicitly when a feature becomes physically destroyed;
7. expose its constraints and failures in the hands-on laboratory.

The first implementation should remain narrow: one plane, one crease, and one transition slab. Octree edge/corner meetings, materials, collision, and dynamic refinement remain later gates.

## 7. Hands-on instrument

Serve the repository and open `transition-stress.html`.

Controls:

- `1`, `2`, `3` — full fine, naive split, transition slab;
- `[` and `]` — move the LOD boundary by one coarse cell;
- `R` — reset the camera;
- scene, phase, resolution, cut orientation, wedge opening, and shell thickness update automatically;
- failure evidence, transition tetrahedra, component metrics, Euler characteristic, exits, and feature-normal errors remain visible.
