# Planet Matter Lab — Research Charter v2

Date: 2026-09-13
Status: current research reset; pre-architecture

## Mission

Planet Matter Lab investigates how to represent one real, globally curved, editable three-dimensional planet whose matter can exist across enormous scale differences, support true volumetric topology, precise engineered geometry, local modification, adaptive detail, and multiple physical regimes without exposing technical partitions as world behavior.

The project is not a spherical voxel game and is not committed to any single voxel, mesh, SDF, octree, tetrahedral, CSG, BSP, particle, or surface representation.

## Owner dream retained

The target system must ultimately make room for:

- one continuous three-dimensional planet rather than disconnected surface patches;
- caves, tunnels, overhangs, cuts, cavities, cliffs, smooth natural terrain, and exact angular/engineered forms;
- local editing without global reconstruction;
- sparse planetary-scale storage rather than uniform global high resolution;
- exact structures, machines, vehicles, wheels, axes, foundations, and authored cuts that do not inherit terrain-grid irregularity;
- representation changes that preserve matter identity, composition, important topology, and relevant history;
- later dynamic regimes such as coherent fragments, granular matter, fluids, gases, settling material, and deformable terrain;
- a web-first research implementation and short Owner experimentation loop.

## Reset finding

The first research run was technically useful but methodologically overcommitted.

It developed one lineage deeply:

`Cartesian scalar field -> Marching Tetrahedra -> chunks -> coarse/fine transition -> transition slab -> feature certificates -> feature-constrained tetrahedral clipping`

before sufficiently comparing that lineage against other mature representation families.

Version 2 therefore starts with **comparative falsification**, not continuation of the legacy architecture.

## Central meta-hypothesis

The current strongest meta-hypothesis is a **common semantic matter contract above multiple computational representations**.

This is not an architecture decision. It is a hypothesis to test.

A future system may use different representations for dormant planetary mass, locally resolved static matter, exact authored features, render/collision projections, coherent dynamic bodies, granular matter, and fluids. No representation is entitled to own all stages merely because it is convenient for one of them.

## Mandatory separation of concerns

The research must distinguish at least:

1. **semantic/authoritative matter state** — what matter exists and what owns it;
2. **spatial indexing/storage** — how relevant matter is located sparsely;
3. **geometric boundary representation** — how surfaces/features are encoded;
4. **render projection** — disposable visual geometry;
5. **collision/physics projection** — disposable simulation geometry or fields;
6. **LOD and streaming policy** — what resolution is active where;
7. **global planetary coordinate model** — how a large curved world is addressed;
8. **dynamic-regime representation** — how matter changes representation when behavior changes.

A technique that performs well in one layer must not silently become the ontology of the others.

## Representation Tournament 0

The next implementation phase is a small comparative tournament, not a planet prototype.

### Candidate families

The initial field should include at least the following, with implementations scoped to the smallest useful reference specimen:

#### A. Adaptive Cartesian/octree implicit + Dual Contouring family

Why it deserves testing:
- Dual Contouring was designed to use Hermite intersection/normal data and preserve sharp features.
- Manifold/adaptive variants explicitly target crack-free adaptive octrees and topology preservation.

Primary questions:
- Can we obtain robust topology and exact/near-exact technical features without a separate ad-hoc transition stack?
- What information must be authoritative versus derived?

#### B. Sparse grid / VDB-like narrow-band volume

Why it deserves testing:
- mature sparse hierarchical storage;
- effectively large integer index spaces;
- efficient narrow-band level sets and CSG tooling;
- explicit separation between sparse storage and world-space transform.

Primary questions:
- Is VDB-like sparsity useful as storage/substrate even if it is not the complete matter ontology?
- How local are repeated edits and reinitialization under the operations relevant to the project?

#### C. Octree-embedded BSP / robust iterated CSG

Why it deserves testing:
- exact plane-based geometry;
- persistent iterated Boolean editing;
- octree localization bounds otherwise-growing BSP complexity;
- directly relevant to precise cuts and engineered forms.

Primary questions:
- How well can exact technical geometry coexist with organic matter without pathological complexity?
- Could this be a local exact-feature representation rather than the global terrain representation?

#### D. Feature-aware tetrahedral / cut-cell representation

Why it deserves testing:
- the legacy constrained-clipping specimen produced strong bounded results;
- published feature-preserving marching-tetrahedra work demonstrates that sequential surface cutting/retetrahedralization is an established family, not merely a project-specific trick.

Primary questions:
- Does a local tetrahedral/cut-cell representation offer a better bridge between exact boundaries and later physical simulation?
- What are its refinement, degeneracy, and remeshing costs?

#### E. Editable sparse voxel tree/DAG family

Why it deserves testing:
- excellent large-scale sparse/discrete storage and traversal;
- research demonstrates interactive edits even in compressed sparse voxel DAG representations.

Primary questions:
- Is this useful for dormant/coarse matter, occupancy/material indexing, or far-field representation even if it is insufficient for exact visible geometry?
- How expensive is the transition from compressed dormant state to locally editable high-quality state?

#### F. Hybrid representation

This is not a free pass to combine everything. A hybrid qualifies only if it has explicit ownership and transition rules and demonstrably beats simpler candidates.

Examples worth falsifying include:
- sparse volume + exact local CSG/BSP features;
- sparse implicit field + feature-aware contouring;
- coarse compressed occupancy + locally promoted high-fidelity cells;
- static volumetric representation + separate dynamic particle/grid regime.

## Common tournament scenes

Every serious candidate should face substantially the same bounded scenes before project-specific expansion:

1. smooth sphere;
2. narrow through-tunnel;
3. thin shell;
4. disconnected internal cavity;
5. exact planar cut;
6. exact two-plane crease/wedge;
7. local subtractive edit;
8. repeated overlapping edits;
9. edit crossing a storage/partition boundary;
10. two resolution levels meeting through active matter;
11. rotated equivalent cases;
12. translated cases away from the coordinate origin.

Later gates may add materials, dynamic fracture, granular conversion, collision, planetary curvature, floating/local origins, and persistence.

## Common evidence contract

Each candidate must answer the same questions.

### Semantic correctness

- What is authoritative?
- Is inside/outside/material identity unambiguous?
- Can one portion of matter accidentally have two owners?
- Can important authored features retain stable identity independent of current mesh/sampling?

### Geometry/topology

- connected components;
- Euler characteristic/genus where meaningful;
- boundary and non-manifold defects;
- truth distance;
- surface-normal/feature-orientation error;
- thin-feature survival envelope;
- exact-feature equation error when exact geometry is expected.

### Locality/adaptivity

- changed authoritative state after a local edit;
- rebuild scope;
- dependency closure;
- partition/processing-order sensitivity;
- coarse/fine interface behavior;
- cost of promoting/demoting representation detail.

### Scale/performance

- bytes or nodes per represented volume/feature;
- time per edit/query/extraction at bounded sizes;
- asymptotic or measured growth under repeated edits;
- browser feasibility;
- CPU/WASM/GPU division of labor.

### Research usability

- can the state being measured be inspected directly;
- can raw cells/nodes/features/partitions be visualized;
- can the Owner manipulate meaningful parameters without confusing draft and applied evidence;
- does a rendered specimen make failure modes visible rather than merely reporting a green metric.

## Global planet is a later gate

The first tournament must not conflate local matter representation with planetary surface tiling.

A cubed-sphere, quadtree, clipmap, or other globe-oriented surface partition may be useful for rendering/navigation while being inappropriate as the authoritative volumetric matter partition.

Likewise, a sparse three-dimensional global lattice/tree may avoid surface-pole topology entirely but introduces its own issues such as axis bias, sparsity, and large-coordinate precision.

Global curvature enters only after local candidates are understood well enough to ask what must actually be global.

## Browser constraint

The research implementation remains web-first.

Current WebGPU/WGSL should be treated as a local high-throughput projection/compute layer, not as the source of global numeric authority. WGSL exposes `f16`/`f32` concrete floating-point types and no concrete 64-bit integer type in the current standard, so global addressing/precision should be designed around CPU/WASM integer/f64 or hierarchical local coordinates, then projected into local GPU-friendly coordinates.

No WebGPU dependency is required for Tournament 0 unless it materially improves an experiment. Correctness precedes GPU acceleration.

## Evidence vocabulary

Claims must use bounded status language:

- **implemented** — source exists;
- **core-verified** — deterministic/non-rendered checks pass;
- **browser-verified** — target rendered interaction completed in an actual browser;
- **owner-verified** — Owner has tested the relevant behavior;
- **bounded pass** — candidate passed a precisely stated experiment family;
- **material finding** — evidence changes candidate ranking or project direction;
- **unproven** — not established by current evidence.

No local pass is promoted to architectural truth without a comparison that justifies the promotion.

## Branch and experiment workflow

- `main` contains current accepted research truth and reusable neutral harnesses.
- Experiment branches are short-lived and question-scoped.
- Completed experiments produce compact reproducible evidence committed back to `main`.
- Historical negative results do not require permanent branches.
- The first research run is preserved only in `archive/first-research-run-2026-08-03` plus the retention manifest.
- GitHub-hosted CI remains manual/off by default until cost and cadence are intentionally redesigned.

## External starting references

These sources are starting points, not authorities for the project:

- Ju, Losasso, Schaefer, Warren, **Dual Contouring of Hermite Data**, SIGGRAPH 2002.
  https://www.cs.rice.edu/~jwarren/papers/dualcontour.pdf
- Schaefer, Ju, Warren, **Manifold Dual Contouring**, IEEE TVCG.
  https://people.engr.tamu.edu/schaefer/research/dualsimp_tvcg.pdf
- Lengyel, **Transition Cells for Dynamic Multiresolution Marching Cubes / Transvoxel**.
  https://transvoxel.org/
- OpenVDB documentation, sparse hierarchical volumetric data and narrow-band level sets.
  https://www.openvdb.org/documentation/doxygen/overview.html
- Nehring-Wirxel, Trettner, Kobbelt, **Fast Exact Booleans for Iterated CSG using Octree-Embedded BSPs**, Computer-Aided Design 2021, DOI 10.1016/j.cad.2021.103015.
- Bagley et al., **A Marching-tetrahedra Algorithm for Feature-preserving Meshing of Piecewise-smooth Implicit Surfaces**, Procedia Engineering 2016, DOI 10.1016/j.proeng.2016.11.042.
- Careil, Billeter, Eisemann, **Interactively Modifying Compressed Sparse Voxel Representations**, Computer Graphics Forum 2020, DOI 10.1111/cgf.13916.
- Molenaar, Eisemann, **Editing Compact Voxel Representations on the GPU**, Pacific Graphics 2024, DOI 10.2312/pg.20241310.
- W3C, **WebGPU Shading Language**, current Candidate Recommendation Draft.
  https://www.w3.org/TR/WGSL/

## Immediate next gate

Before implementing a full tournament candidate, define the smallest neutral experiment harness and truth scenes that do not assume Cartesian voxels, a particular mesher, or a particular chunk model.

The harness should make candidate differences visible rather than force all candidates into the legacy architecture.
