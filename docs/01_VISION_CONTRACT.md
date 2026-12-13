# Vision Contract — Planet Matter Lab

Status: confirmed foundation v0.1

This document separates the owner's confirmed vision from technical hypotheses. A technical solution may change. The project identity below may not be silently weakened to make implementation easier.

## 1. Core identity

Planet Matter Lab investigates one real, globally curved, three-dimensional planetary world whose matter can be inspected, removed, added, reshaped, fractured, transported, settled, and represented at multiple scales without exposing implementation seams.

The project is not:

- Minecraft mapped onto a sphere;
- a heightmap wrapped around a globe;
- six flat worlds connected as cube faces;
- a collection of local planar worlds joined by teleports or coordinate tricks;
- a fixed visible lattice of cubes, hexagons, Voronoi cells, or any other permanent cell shape;
- a render mesh treated as the world state.

## 2. Confirmed hard requirements

### V-REQ-001 — One continuous world

The planet exists as one spatial object. A path, tunnel, structure, force, or material process can cross any internal data boundary without changing meaning or rules.

### V-REQ-002 — Real volumetric matter

The world must support caves, tunnels, overhangs, disconnected cavities, vertical cuts, thin layers, and multiple material regions. A surface-only representation is insufficient as the authoritative world model.

### V-REQ-003 — True curvature

Planetary curvature must arise from the actual geometry of the world. It must not be a visual deformation applied to an otherwise flat authoritative simulation.

### V-REQ-004 — No detectable implementation seams

Chunk, sector, LOD, solver, cache, or streaming boundaries may exist internally, but must not alter geometry, physical behavior, editing, topology, orientation, material quantity, or construction stability.

### V-REQ-005 — Smooth and sharp forms

The same world must support smooth meadows and hills, sharp cliffs and rock edges, exact cuts, narrow cracks, thin strata, and angular human-made surfaces.

### V-REQ-006 — Exact engineered structures

Buildings, vehicles, wheels, axles, beams, mechanisms, and other precise constructions must not inherit irregularity from terrain discretization. They require their own exact representation and a physically meaningful interface with natural matter.

### V-REQ-007 — Planetary-scale path

The architecture must have a credible path from local experiments to very large regions and eventually whole planets. Untouched volume cannot require uniform high-resolution storage.

### V-REQ-008 — Authoritative state independent of rendering

Render meshes, collision meshes, particles, debug cells, and local simulation grids are projections. They can be regenerated without changing the world.

### V-REQ-009 — Matter continuity across representation changes

Matter may change computational representation, but its amount, composition, important topology, persistent features, and ownership must not change merely because the representation changed.

### V-REQ-010 — Local editing must remain local

An edit in one bounded region must not require rebuilding the whole planet or an unbounded fraction of its topology.

## 3. Confirmed aesthetic and experiential preferences

These preferences are strong but may be balanced against technical evidence.

- Organic irregularity in natural terrain can add beauty and life.
- Regular global axes visibly leaking into erosion, fracture, tunnels, or terrain are undesirable.
- The world should not look like a rectangular sheet stretched around a ball.
- Mathematical imperfection is acceptable when it appears natural rather than as an implementation artifact.
- Debug views must reveal the ugly substrate rather than protect a visually attractive illusion.
- The project should preserve the possibility of becoming a new kind of matter sandbox rather than only a better voxel engine.

## 4. Explicitly forbidden regressions

A proposal is rejected or demoted if it silently introduces any of the following:

1. a privileged pole, seam, face corner, or patch boundary with different rules;
2. teleportation or coordinate discontinuity presented as continuous travel;
3. terrain cells forcing the shape or orientation of exact constructions;
4. global reconstruction after ordinary local edits;
5. ordinary LOD changes deleting tunnels, cracks, openings, thin strata, or exact cuts;
6. the same matter being simultaneously owned by terrain, a fragment, particles, and a structure;
7. attractive output that works only when cells, boundaries, or error maps are hidden;
8. full-resolution storage of untouched planetary volume;
9. a local tangent plane being promoted from a computational tool into the true world;
10. choosing one cell type before defining what information matter must preserve.

## 5. Allowed design freedom

The following are deliberately not fixed:

- cell shape or whether persistent cells exist at all;
- field, CSG, lattice, mesh, particle, or hybrid storage;
- exact gravity model beyond early radial baselines;
- planet shape beyond the initial sphere or ellipsoid control cases;
- whether static matter stores history as operations, baked fields, features, or a hybrid;
- whether active fracture uses tetrahedra, Voronoi regions, particles, graphs, or another local model;
- how fine persistent detail can become;
- final art direction and game mechanics.

## 6. Scale doctrine

The project distinguishes two different experiment classes.

### Topology-amplifying tests

Use deliberately small planets to expose global closure, orientation transport, geodesic behavior, hidden seams, special regions, and coordinate discontinuities.

### Use-scale tests

Use realistic effective radii to judge houses, roads, vehicles, foundations, mines, mountains, and local editing without exaggerating curvature.

A failure caused only by an intentionally tiny radius must not be mistaken for a failure at realistic scale. A global topological failure hidden by a huge radius must not be ignored.

## 7. Meaning of full editability

Full editability does not mean that every cubic centimetre of the planet is always explicitly stored and simulated.

It means:

- every region belongs to the same world model;
- any region can be refined and edited under the same rules;
- untouched regions may remain procedural or coarsely represented;
- no arbitrary depth marks the end of the real world;
- refining a region must preserve its prior material meaning and large-scale structure.

## 8. Evaluation principle

A representation is not judged by a single image. It is judged by:

- raw discretization;
- orientation invariance;
- topology preservation;
- mass and composition balance;
- local edit locality;
- LOD transitions;
- chunk-boundary behavior;
- repeatability;
- memory and timing;
- interaction with exact structures;
- representation-transfer loss.

## 9. Revision rule

This contract may be changed only when one of the following occurs:

1. the owner explicitly revises the vision;
2. a demonstrated mathematical contradiction requires reframing a requirement;
3. experiments show that two requirements cannot coexist and the trade-off is documented;
4. a clearer formulation preserves the same intent.

Implementation convenience alone is not a valid reason to weaken the contract.
