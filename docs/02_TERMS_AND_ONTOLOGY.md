# Terms and Matter Ontology

Status: research foundation v0.1

This document defines project language before algorithms are selected. The purpose is to prevent words such as voxel, cell, mesh, and matter from silently changing meaning between discussions and implementations.

## 1. Spatial terms

### World

The complete authoritative simulated reality addressed by the project.

### Planet

A globally bounded material body embedded in three-dimensional space. The initial control case is a sphere, but the ontology does not require a perfect sphere.

### Global space

The continuous three-dimensional coordinate domain in which the planet and exact structures exist. Global space is not a flat gameplay map wrapped visually around a sphere.

### Surface

A boundary between material regions, typically solid matter and atmosphere or vacuum. A surface is derived from volumetric state and is not automatically authoritative.

### Volume

A three-dimensional spatial region. A volume may be represented analytically, procedurally, by fields, cells, meshes, particles, or combinations.

### Region

A bounded subset of global space selected for storage, refinement, simulation, editing, streaming, or measurement. Region boundaries are technical and must not become world seams.

### Chunk / sector

A technical addressing, storage, scheduling, or streaming unit. A chunk is not a physical object and must not affect world semantics.

### Local frame

A temporary coordinate basis used for stable computation, editing, rendering, or physics near some location. A local frame is a tool, not a separate flat world.

## 2. Matter terms

### Matter

Physical content with quantity, composition, state, and spatial support. Matter exists independently of the current numerical representation used to compute or render it.

### Material

A semantic class or mixture with constitutive properties such as density, cohesion, stiffness, friction, porosity, thermal properties, or phase behavior.

### Matter portion

A logically identifiable quantity of matter for which ownership, mass, composition, and provenance can be tracked at an appropriate aggregation level. It is not necessarily one object or one cell.

### Composition

The proportions and identities of constituent materials within a matter portion or region.

### Phase / physical state

A meaningful behavior class such as coherent solid, fractured solid, granular material, fluid, gas, or mixed state.

### Provenance

The relevant origin and transformation history of matter. Provenance may be aggregated; it does not require recording every microscopic event.

### Porosity

The fraction and structure of unresolved void space within a material volume. Porosity is important when converting granular or settled material into a coarse static representation.

## 3. Representation terms

### Representation

A data model used to encode, compute, or approximate some aspect of world state. Examples include an implicit field, adaptive lattice, tetrahedral mesh, fragment graph, particle set, exact solid, or procedural function.

### Authoritative state

The representation or semantic record whose value is currently treated as the source of truth for a specific portion of matter or property.

### Projection

A rebuildable derivative produced from authoritative state, such as a render mesh, collision proxy, navigation field, debug view, or temporary simulation grid.

### Sample

A value evaluated or stored at a point, basis function, node, integration point, particle, or other sampling location.

### Cell

A bounded domain used by a particular discretization. A cell may be cubic, BCC-derived, tetrahedral, Voronoi, adaptive, or otherwise shaped. Cell boundaries are not assumed to be visible or permanent.

### Lattice

A regular repeating arrangement of sample locations or cells in space.

### Mesh

A connected geometric or computational discretization. The term must always be qualified: render mesh, collision mesh, tetrahedral simulation mesh, surface mesh, and so on.

### Field

A function assigning values to positions, regions, or basis functions in space. Fields may encode signed distance, density, material fractions, stress, temperature, or other quantities.

### Implicit geometry

Geometry defined by the level set or inequality of a field rather than by a permanently authoritative surface mesh.

### CSG operation

A constructive operation such as union, subtraction, intersection, offset, or blend applied to geometric or material domains.

### Feature

A geometric, topological, material, or semantic property that must be preserved beyond what a coarse field alone would reliably reconstruct.

Examples:

- an exact sharp edge;
- a narrow crack;
- a thin material layer;
- a tunnel connection;
- a planar cut;
- an anchor interface;
- a material boundary.

### Persistent feature

A feature explicitly retained across save/load, refinement, coarsening, remeshing, or representation changes because its loss would alter intended geometry, topology, material meaning, or function.

## 4. Ownership terms

### Authoritative owner

The subsystem currently responsible for the canonical state of a matter portion.

Possible owners include:

- procedural dormant world;
- locally resolved static field;
- stressed or fracture model;
- coherent dynamic fragment;
- granular representation;
- fluid representation;
- exact engineered structure;
- settling or reintegration process.

### Ownership transfer

A controlled transaction in which one representation relinquishes authority and another acquires it while invariants are checked.

### Projection overlap

A temporary situation in which several visual or computational projections coexist for one matter portion. Projection overlap is allowed if only one authoritative owner exists.

### Double ownership

An invalid state in which two authoritative representations independently contain the same matter quantity.

## 5. World integrity terms

### Seam

A detectable boundary caused by implementation partitioning rather than by physical world state.

A seam may be geometric, topological, physical, visual, numerical, orientational, material, or editional.

### Physical boundary

A real discontinuity caused by material or object state, such as rock meeting air, soil meeting bedrock, or a crack surface. Physical boundaries are not implementation seams.

### Significant topology

Connectivity properties whose change affects world meaning or use, including tunnels, cavities, openings, enclosed voids, connected material bridges, and paths through matter.

### Orientation invariance

The requirement that equivalent experiments rotated in global space produce equivalent results except where real gravity, material anisotropy, or deliberately directional processes justify differences.

### Locality

The property that an edit or simulation event has computational and topological effects bounded by its physical influence and explicitly managed transition zones rather than by the total size of the planet.

## 6. Matter states

These are semantic states, not final algorithms.

### M0 — Procedural dormant matter

Untouched or inactive planetary matter represented by reproducible global and regional procedures, analytic functions, coarse aggregates, or hierarchical summaries.

### M1 — Locally resolved static matter

Matter materialized at sufficient local detail for editing, rendering, contact, topology, and nearby processes while remaining part of the static planet.

### M2 — Bound or stressed matter

Matter still connected to a larger body but carrying relevant stress, damage, weakened bonds, crack seeds, or support dependencies.

### M3 — Coherent dynamic fragment

A detached solid body with mass, composition, geometry, inertia, and possibly internal damage.

### M4 — Granular matter

A collection or continuum of weakly connected pieces such as rock debris, soil, gravel, sand, or powder.

### M5 — Fluid or gas

Matter able to flow and significantly change shape under its constitutive model.

### M6 — Settling matter

Matter transitioning from active dynamics toward a new persistent static or quasi-static state.

### M7 — Exact engineered structure

Material organized as precise parts, solids, beams, plates, joints, mechanisms, or assemblies whose authoritative geometry and semantics are not inherited from terrain discretization.

## 7. Canonical transition operations

The system should minimize arbitrary pairwise conversions and instead define a small set of audited operations.

### Refine

Increase local representational detail without changing material meaning.

### Coarsen

Reduce detail while preserving declared invariants, persistent features, material totals, and significant topology.

### Activate

Create a simulation-capable local representation from dormant or static state.

### Deactivate

Return a stable region from active simulation to a persistent lower-cost representation.

### Detach

Transfer a connected portion from static or structured ownership to a coherent dynamic fragment.

### Fracture

Split coherent matter into multiple fragments or a granular state while conserving declared quantities.

### Melt / fluidize

Transfer solid or granular matter into a fluid-like representation according to explicit physical rules.

### Settle

Convert active granular or fluid-like matter into a stable persistent state while preserving mass, composition, porosity rules, and important visible structure.

### Integrate

Merge added or settled matter into static planetary matter without duplicating ownership.

### Extract

Remove matter from a region and transfer it to another owner such as inventory, fragment, machine, or transport system.

## 8. Core invariants

At every authoritative transition, the following must be testable.

### I-001 — Single ownership

A matter portion has exactly one authoritative owner.

### I-002 — Material balance

Mass and composition before and after a transition match within explicit tolerances plus documented sources or sinks.

### I-003 — Significant topology preservation

Refinement, coarsening, save/load, and projection rebuilds do not silently alter declared tunnels, openings, cavities, bridges, or separations.

### I-004 — Feature preservation

Persistent sharp, thin, planar, layered, or anchored features remain within declared geometric tolerances.

### I-005 — Partition transparency

Chunk, sector, worker, cache, and LOD partitioning do not alter world results.

### I-006 — Reproducibility

Given the same authoritative state, version, seed, parameters, and numerical tolerance, experiment results are reproducible.

### I-007 — Bounded locality

Local edits do not trigger unbounded global reconstruction.

## 9. Deliberately unresolved questions

- What is the minimum persistent information needed to reconstruct edited static matter?
- Which features deserve explicit persistence rather than field reconstruction?
- How should provenance aggregate when matter mixes?
- Which material quantities must be exact, conservative, or merely perceptually stable?
- When does a fragment become granular matter?
- When may settled matter be safely baked back into a static field?
- Can one static representation serve both natural matter and deposited granular material?
- How are exact structures partially converted into damaged material without losing functional semantics too early?
