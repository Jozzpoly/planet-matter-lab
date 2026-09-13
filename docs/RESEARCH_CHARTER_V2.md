# Planet Matter Lab — Research Charter v2

Date: 2026-09-13
Status: current research reset; pre-architecture

## Mission

Planet Matter Lab investigates how to represent one real, globally curved, editable three-dimensional planet whose matter can span enormous scale differences, support true volumetric topology, precise engineered geometry, local modification, adaptive detail, and multiple physical regimes without exposing technical partitions as world behavior.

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

before sufficiently comparing that lineage against other mature approaches.

Version 2 therefore starts with **comparative falsification**, not continuation of the legacy architecture.

## Central meta-hypothesis

The current strongest meta-hypothesis is a **common semantic matter contract above multiple computational representations**.

This is not an architecture decision. It is a hypothesis to test.

A future system may use different representations for dormant planetary mass, locally resolved static matter, exact authored features, render/collision projections, coherent dynamic bodies, granular matter, and fluids. No representation is entitled to own all stages merely because it is convenient for one of them.

## Mandatory separation of concerns

The research must distinguish at least:

1. **semantic/authoritative matter state** — what matter exists, its composition, topology, feature identity, and ownership;
2. **spatial indexing/storage** — how relevant state is found and stored sparsely;
3. **geometric boundary representation** — how exact or approximate boundaries/features are encoded;
4. **surface projection / meshing** — disposable visible geometry;
5. **collision/physics projection** — disposable simulation geometry or fields;
6. **LOD and streaming policy** — what representation/resolution is active where;
7. **global planetary coordinate model** — how a huge curved world is addressed;
8. **dynamic-regime representation** — how matter changes representation when behavior changes.

A technique that performs well in one layer must not silently become the ontology of the others.

## Critical correction: no single mixed “representation tournament”

Methods that act at different layers are not valid head-to-head competitors.

For example:

- Dual Contouring and Dual Marching Cubes are principally surface-extraction families;
- OpenVDB is principally a sparse volumetric storage/grid toolkit with level-set and CSG operations;
- SVO/SVDAG structures are principally sparse/compressed spatial representations;
- octree-embedded BSP can be a persistent exact solid representation as well as a spatially localized CSG mechanism;
- tetrahedral/cut-cell methods may represent local volumetric geometry and/or produce simulation-ready discretizations.

Version 2 therefore uses **layer-specific tournaments** followed by composed-stack experiments. This avoids repeating the first run’s category error in a more sophisticated form.

# Tournament 0 — neutral foundations

Tournament 0 does not select a final planetary architecture. It establishes comparable truth scenes, evidence vocabulary, instrumentation, and minimal adapters that do not assume the legacy Cartesian/chunk/mesher stack.

The same analytic scenes may be reused across tracks, but each track has its own valid metrics.

## Track A — authoritative solid / matter semantics

Question: **What can own the meaning of local static matter and edits?**

Initial approaches to investigate:

### A1. Analytic / procedural implicit operation history

A compact operation-based model can preserve authored intent and exact primitive identity while deferring discretization.

Questions:
- how does complexity grow under repeated overlapping edits;
- what topology/material queries are reliable without global resampling;
- when must history be baked or promoted into another representation?

### A2. Exact/local CSG or octree-embedded BSP

Why serious:
- published octree-embedded BSP work provides persistent iterated CSG with exact plane-based geometry and uses the octree to localize operations and bound BSP complexity;
- directly relevant to precise technical cuts and engineered geometry.

Questions:
- behavior under organic/curved boundaries;
- complexity after many edits;
- whether it should own only exact local regions rather than general terrain.

### A3. Sampled implicit field as authority

Legacy SDF work remains a candidate, not a default.

Questions:
- whether semantic feature identity and materials can survive without a parallel exact layer;
- locality/reinitialization under repeated edits;
- topology guarantees versus sampling phase/resolution.

### A4. Explicit feature/solid hybrid authority

Legacy feature certificates are donor evidence for this class, not an accepted schema.

Question:
- can natural volumetric matter and exact authored features have one coherent ownership model without duplicating matter?

## Track B — sparse spatial storage / indexing

Question: **How can planet-scale matter be dormant and sparse without deciding surface geometry for us?**

Initial approaches:

### B1. Blocked sparse tree / VDB-like hierarchy

Why serious:
- OpenVDB explicitly separates sparse tree storage, index space, world-space transform, and grid interpretation;
- mature narrow-band and volumetric tooling.

Questions:
- memory/access characteristics in our workload;
- cost of activation/deactivation around local edits;
- suitability of integer hierarchical addressing for enormous worlds;
- which semantics must live outside the grid.

### B2. Sparse voxel octree

Questions:
- simple dynamic edit behavior;
- locality and traversal cost;
- usefulness as occupancy/material index independent of surface quality.

### B3. Compressed sparse voxel DAG

Why serious:
- modern work demonstrates interactive modification of compressed DAG geometry, including GPU editing.

Questions:
- how destructive local edits are to compression/sharing;
- whether it is useful for dormant/far-field matter rather than active authored regions;
- promotion cost to a more editable representation.

Track B does **not** score visual surface fidelity unless a storage method explicitly claims to own it.

## Track C — surface / boundary projection

Question: **Given authoritative local matter/boundary evidence, how should disposable visible/collision surfaces be reconstructed?**

Controls and candidates:

### C0. Scalar Marching Tetrahedra / Marching Cubes control

Retained as a falsification baseline, not a preferred solution.

### C1. Dual Contouring / Manifold Dual Contouring

Why serious:
- Dual Contouring uses Hermite intersection/normal evidence;
- adaptive/manifold variants target crack-free octrees, topology preservation, and sharp features.

### C2. Dual Marching Cubes / related feature-aligned dual-grid methods

Why serious:
- published work explicitly targets crack-free adaptive polygonization and thin/sharp feature reproduction with less subdivision.

### C3. Feature-preserving tetrahedral / cut-cell extraction

Why serious:
- legacy constrained clipping produced strong bounded full-fine evidence;
- published marching-tetrahedra work preserves piecewise-smooth intersections through sequential surface processing and retetrahedralization.

### C4. Other topology/feature-aware adaptive contouring families

Includes simplicial partitions of multiresolution grids and cubical marching-square descendants where evidence justifies implementation.

Track C must not own semantic feature identity merely because a mesh looks exact.

## Track D — adaptivity and representation interfaces

Question: **How do different resolutions or local representations meet without seams, duplicated matter, or semantic disagreement?**

Candidates are evaluated only after their underlying representation/projection semantics are understood.

Examples:

- Transvoxel-style transition cells for MC-like scalar fields;
- unrestricted adaptive Dual Contouring families;
- simplicial multiresolution partitions;
- explicit promotion regions where a dormant representation hands authority to a locally richer one.

The legacy transition slab is retained as a bounded donor/control, not the default Track D architecture.

## Track E — global planetary coordinates and partitioning

This is deliberately later than local static-matter experiments.

Question: **What actually needs to know that the world is a planet?**

Surface-oriented cubed-sphere/quadtree/clipmap techniques may be excellent rendering/navigation structures while being inappropriate as authoritative volumetric matter partitions.

A sparse global 3D tree/lattice may avoid surface poles entirely but introduces other costs such as axis bias and large-coordinate precision.

Do not force storage, LOD, render tiling, and matter ownership to share one global partition.

## Track F — dynamic matter regimes

Deferred until static authoritative semantics and representation transitions are clearer.

Future candidates may include rigid/coherent fragments, particles, MPM-like grids/particles, granular solvers, and fluids. Their existence is one reason the static representation must not be treated as the permanent identity of matter.

# Shared truth scenes

Where applicable, tracks should reuse the same small analytic scenes:

1. smooth sphere;
2. narrow through-tunnel;
3. thin shell;
4. disconnected internal cavity;
5. exact planar cut;
6. exact two-plane crease/wedge;
7. local subtractive edit;
8. repeated overlapping edits;
9. edit crossing a spatial partition boundary;
10. two local resolutions meeting through active matter;
11. rotated-equivalent cases;
12. translated cases away from the coordinate origin.

Not every track must process every scene. A scene is required only when it tests a claim that the track actually makes.

# Evidence contracts by track

## Authority evidence

- explicit owner of each portion of matter;
- inside/outside/material queries;
- mass/composition accounting when applicable;
- stable authored-feature identity;
- topology under edits;
- edit-history growth and bake/promotion behavior.

## Storage evidence

- bytes/nodes by occupied and empty volume;
- random and sequential query cost;
- changed nodes/pages after local edits;
- locality and fragmentation;
- deterministic identity independent of traversal/worker order;
- promotion/demotion cost.

## Projection evidence

- connected components and topology truth;
- boundary/non-manifold/self-intersection defects;
- truth distance;
- normal/feature-orientation error;
- thin-feature survival envelope;
- exact-feature equation error;
- mesh complexity and stability across phase/orientation.

## Adaptivity/interface evidence

- crack/seam count;
- overlap/duplicate ownership;
- exact or bounded interface agreement;
- topology across the interface;
- feature preservation through the interface;
- refinement/coarsening hysteresis and rebuild scope.

## Research-instrument evidence

Across all tracks:
- raw state being measured must be inspectable;
- partitions/features/cells/nodes should be visualizable where meaningful;
- draft input must never masquerade as committed evidence;
- automated browser checks validate observable interaction before Owner delivery;
- Owner testing is reserved for judgement/experience that automation cannot supply.

# Browser constraint

The implementation remains web-first.

Current WGSL provides concrete `f16` and `f32` floating-point types and no concrete 64-bit integer type. Global authority/addressing should therefore not depend on native GPU 64-bit scalar support. Use CPU/WASM integer/f64 or hierarchical/local coordinate authority as needed, then project bounded local data to GPU-friendly coordinates.

WebGPU is an accelerator candidate, not a research premise. Tournament 0 begins CPU-first where that produces clearer evidence.

# Evidence vocabulary

- **implemented** — source exists;
- **core-verified** — deterministic/non-rendered checks pass;
- **browser-verified** — target rendered interaction completed in an actual browser;
- **owner-verified** — Owner confirmed the relevant behavior/experience;
- **bounded pass** — candidate passed a precisely stated experiment family;
- **material finding** — evidence changes candidate ranking or project direction;
- **unproven** — not established by current evidence.

A local pass never becomes architectural truth merely because it is numerically impressive.

# Branch and experiment workflow

- `main` contains current accepted research truth and reusable neutral harnesses.
- Experiment branches are short-lived and question-scoped.
- Completed experiments contribute compact reproducible evidence back to `main`.
- Negative results do not require permanent branches.
- The first run is preserved in `archive/first-research-run-2026-08-03` plus `docs/LEGACY_RETENTION_MANIFEST.md`.
- GitHub-hosted CI remains manual/off by default until cost and cadence are intentionally redesigned.

# External starting references

Starting points, not project authorities:

- Ju, Losasso, Schaefer, Warren — **Dual Contouring of Hermite Data**, SIGGRAPH 2002.
  https://www.cs.rice.edu/~jwarren/papers/dualcontour.pdf
- Schaefer, Ju, Warren — **Manifold Dual Contouring**.
  https://people.engr.tamu.edu/schaefer/research/dualsimp_tvcg.pdf
- Schaefer, Warren — **Dual Marching Cubes: Primal Contouring of Dual Grids**.
  https://www.cs.rice.edu/~jwarren/papers/dmc.pdf
- Manson, Schaefer — **Isosurfaces Over Simplicial Partitions of Multiresolution Grids**.
  https://people.engr.tamu.edu/schaefer/research/iso_simplicial.pdf
- Lengyel — **Transition Cells for Dynamic Multiresolution Marching Cubes / Transvoxel**.
  https://transvoxel.org/
- OpenVDB documentation — sparse volumetric storage, index/world transforms, level sets.
  https://www.openvdb.org/documentation/doxygen/overview.html
- Nehring-Wirxel, Trettner, Kobbelt — **Fast Exact Booleans for Iterated CSG using Octree-Embedded BSPs**, Computer-Aided Design 2021, DOI 10.1016/j.cad.2021.103015.
- Bagley et al. — **A Marching-tetrahedra Algorithm for Feature-preserving Meshing of Piecewise-smooth Implicit Surfaces**, Procedia Engineering 2016, DOI 10.1016/j.proeng.2016.11.042.
- Careil, Billeter, Eisemann — **Interactively Modifying Compressed Sparse Voxel Representations**, Computer Graphics Forum 2020, DOI 10.1111/cgf.13916.
- Molenaar, Eisemann — **Editing Compact Voxel Representations on the GPU**, Pacific Graphics 2024, DOI 10.2312/pg.20241310.
- W3C — **WebGPU Shading Language**.
  https://www.w3.org/TR/WGSL/

# Immediate next gate

Design **Tournament 0 neutral truth + instrumentation**, not a generic adapter that pretends unlike layers have the same interface.

The first concrete implementation should establish:

1. analytic truth-scene definitions independent of candidate representation;
2. reusable topology/geometry measurement where meaningful;
3. run identity, deterministic evidence records, and draft/applied separation;
4. visualization primitives that can display very different candidate internals without hiding them behind one legacy UI model;
5. one tiny pilot from at least two different tracks, specifically to test whether the harness itself is neutral before expanding the candidate field.
