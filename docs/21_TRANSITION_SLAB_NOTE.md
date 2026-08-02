# Volumetric 2:1 Transition Slab v0

## Purpose

Replace one layer of independently extracted coarse cells with a finite three-dimensional transition volume. The operator must reconcile fine and coarse boundary topology without a planar skirt, duplicate matter, or retreat of the LOD boundary outside the active surface.

## Cell construction

For fine spacing `h`, one transition cell occupies a coarse `2h × 2h × 2h` box.

- fine exit: a `3×3` vertex lattice, four fine squares, eight triangles;
- coarse exit: four coarse corners, one square, two triangles;
- each lateral side: one five-vertex polygon triangulated into three faces;
- complete boundary: 22 triangles;
- one interior point at the box centre;
- each boundary triangle is coned to the centre, producing 22 tetrahedra.

The tetrahedra are oriented positively. Exact construction evidence is measured on double-precision points before conversion to the `Float32` render projection.

## Ownership rule

The transition slab replaces one complete layer of coarse cells.

```text
fine region | transition volume | remaining coarse region
```

It does not overlap the removed coarse layer and it does not append cover geometry to two pre-existing open meshes.

## Exit contract

The fine exit uses the same diagonals as four neighboring fine cells. The coarse exit uses the same diagonal as one neighboring coarse cell. Canonical boundary-segment sets are compared directly in every scenario.

## First battery

Scenes:

- sphere;
- sphere with an x-axis through-tunnel;
- spherical shell kept at four fine cells / two coarse cells in the formal sweep;
- two disconnected spheres.

Resolutions: 24, 32, 40, 48 fine cells per axis.  
Phases: aligned `[0,0,0]` and shifted `[0.25,-0.25,0.1]`.

Results:

- expected topology: 32/32;
- exact fine exit: 32/32;
- exact coarse exit: 32/32;
- duplicate-free: 32/32;
- reverse cell-order identity: 32/32.

Sphere envelope:

- maximum area error about 0.8064%;
- maximum volume error about 1.5496%;
- maximum whole-mesh mean normal error about 2.6442 degrees;
- maximum transition-only mean normal error about 2.7581 degrees;
- maximum transition truth distance about 0.3374 fine cells.

## Hands-on evidence

`transition-slab.html` is a direct browser instrument over the same computational core. It compares:

1. full-fine control;
2. naive fine/coarse split;
3. volumetric transition slab.

The user can alter scene, resolution, grid phase, shell thickness, tunnel radius, and disconnected-body dimensions. Raw transition tetrahedra and ownership layers are individually visible.

The thin-shell control is intentionally unrestricted in the playground. Reducing thickness below the measured feature envelope demonstrates that a mesh may remain closed while semantic topology becomes wrong.

## Decision

Retain the transition slab as the first successful bounded adaptive Cartesian transition candidate.

Do not promote it as final architecture. It has not yet survived:

- exact planes, wedges, edges, or corners;
- rotated transition orientation;
- multiple LOD faces meeting on an edge or corner;
- arbitrary refinement ratios;
- material composition and mass transfer;
- collision and physics projections;
- dynamic refinement/coarsening transactions;
- persistent feature certificates.

## Next falsification gate

Keep the same hands-on instrument and add an exact planar cut plus a rotated wedge. The goal is not to beautify the current result; it is to expose whether scalar-only transition tetrahedra erase or bend persistent sharp features at the adaptive boundary.
