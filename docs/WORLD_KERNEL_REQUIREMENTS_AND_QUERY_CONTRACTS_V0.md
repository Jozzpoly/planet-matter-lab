# Planet Matter Lab — World Kernel requirements and query contracts v0

**Date:** 2026-12-06  
**Branch:** `revival/boot-to-planet-v0`  
**Status:** requirements and responsibility contracts; no final representation, physics engine, storage format or renderer selected  
**Precedence:** Vision Contract, Terms and Matter Ontology, Planet Geometry Model, and the Owner's explicit current intent remain authoritative. This document turns those requirements into implementation boundaries; it does not weaken or replace them.

## 1. Purpose

The World Kernel is not a new monolithic engine and not a universal data structure. It is the small set of stable meanings and query boundaries that allow several replaceable implementations to cooperate as one world.

The central rule is:

> A prototype may be replaced. The world meaning, persistent matter meaning, evidence and long-term requirements may not be silently changed by that replacement.

This contract exists to prevent today's sphere sample grid, pawn shape, radial gravity approximation, collision estimate, mesh or renderer from becoming permanent simply because it is the first working implementation.

The kernel should be introduced incrementally. A subsystem may initially have only one bounded implementation, provided its limits and unsupported cases are explicit.

## 2. Long-horizon requirements that every prototype must preserve

The requirements below are already established by the Vision Contract and Ontology. They remain constraints even when the immediate prototype implements only a small subset.

1. **One global 3D world.** Planetary curvature is real geometry in global space, not a wrapped flat map or a set of tangent-plane worlds.
2. **True volumetric matter.** Caves, tunnels, cavities, overhangs, thin layers, cuts and disconnected regions are part of the world model.
3. **No semantic seams.** Chunks, sectors, LOD levels, local frames, workers, caches and solver partitions must not change physical or material meaning.
4. **Representation independence.** Meshes, collision proxies, GPU textures, navigation data and debug views are projections, not matter authority.
5. **Smooth and exact geometry coexist.** Natural terrain and sharp/thin authored features must not be forced into one inadequate representation.
6. **Exact engineered structures remain distinct.** Buildings, mechanisms, vehicles and structural parts must retain their own geometric identity and meaningful interfaces to terrain.
7. **Planetary-scale sparsity.** Untouched volume may be procedural or aggregated; ordinary local edits must remain local.
8. **Matter keeps its meaning.** Quantity, composition, physical state, significant topology, feature identity, ownership and relevant provenance must survive saving, refinement and representation transitions.
9. **One authoritative owner.** The same matter portion cannot be simultaneously owned by static terrain, fragments, particles or structures. Transfers must be explicit and recoverable.
10. **Several physical regimes are expected.** Dormant/procedural matter, resolved static matter, bound or stressed matter, coherent fragments, granular matter, fluid/gas, settling matter and exact engineered structures are distinct states with explicit transitions.
11. **Global geometry and precision remain real.** Local frames improve numerical work but do not become local worlds. Orientation transport, metric distance and frame changes must preserve global meaning.
12. **Research remains falsifiable.** Every promoted capability has a bounded contract, representative adversarial fixtures, raw evidence and a clear statement of what it does not prove.

These are not all immediate implementation tasks. They are the compatibility envelope for future choices.

## 3. Responsibility boundaries

The kernel should expose the following responsibilities without forcing them into one class, one module or one storage technology.

### 3.1 Global world identity

Owns the meaning of a position, region, persistent feature and operation in the one global 3D world.

- World positions are not camera-relative values.
- Local coordinate frames are derived working views.
- A frame or origin shift must not change persistent identity.
- A future hierarchical position encoding may use sector keys and local coordinates, integer units and fractions, or another design. The exact encoding remains open.
- Renderer and physics origins may be recentered independently if every conversion preserves the same world point and velocity.

### 3.2 Matter authority

Defines what matter exists and its semantic properties at the current revision.

At the level needed by future operations, matter meaning can include:
- spatial support and inside/outside/material classification;
- material composition and constitutive properties;
- physical phase/state;
- significant topology and persistent geometric features;
- quantity and ownership at an appropriate aggregation level;
- procedural source, authored operations and provenance;
- region and operation revisions.

The authority may be procedural base plus sparse edits, locally baked fields, operation history, explicit feature records, or a hybrid. No one of those is selected by this contract.

### 3.3 Field semantics

A scalar field value is not automatically a signed distance.

Every field consumed by geometry or physics must declare:
- what the value means (for example signed distance, signed implicit function, occupancy, density or another quantity);
- sign convention and zero-set meaning;
- units and scale;
- interpolation/evaluation contract;
- valid spatial domain;
- derivative availability and continuity class;
- any known error or approximation bound.

A trilinear interpolant can be continuous while its cell-local gradient jumps at cell boundaries. A gradient is therefore not automatically a globally smooth surface normal. An occupancy value is not a distance. A narrow-band truncated distance is not an unlimited exact SDF.

No subsystem may infer stronger semantics from a convenient numeric type or field name.

### 3.4 World query

A world query is a representation-neutral way to ask what a point or bounded region means in the current world revision. It is not a promise that every backend can answer every question exactly.

A query result should be able to distinguish:

- resolved material/air/unknown classification;
- the source field and its declared value semantics;
- gradient or normal availability, including discontinuity or degeneracy;
- material identity/composition when the queried representation knows it;
- persistent feature references when they affect the result;
- region/world revision and relevant operation identity;
- validity and evidence class: exact, bounded approximation, approximate, unresolved or outside the known domain.

An unsupported query must return an explicit unresolved/unsupported state. It must not invent a normal, distance, material or connection to keep motion running.

The first version need not return every semantic layer for every location. It must, however, state which information the selected backend actually owns.

### 3.5 Gravity field

Gravity is independent of the surface field and independent of the character's local frame.

The long-term contract must permit:
- a reference radial field for analytic tests;
- mass-distribution-derived gravity;
- irregular bodies and non-spherical shapes;
- cavities, tunnels and material removal;
- multiple sources and external fields;
- time-varying or rotating-world effects where needed;
- explicit authored/gameplay gravity policies when the experience intentionally differs from physical gravity.

The query may return acceleration and, where useful, gravitational potential and provenance. It must explicitly represent zero, ambiguous or unavailable directions. Gravity is not a surface normal and does not necessarily define character orientation in every gameplay state.

The current uniform-sphere function is a control model only. It ignores the tunnel's missing mass and must not be treated as the physical gravity model for an edited planet.

### 3.6 Collision world

Collision is a query about a finite shape moving through the world, not merely a point sample at the character centre.

The eventual contract must allow:
- overlap/depenetration queries;
- shape casts or swept-volume movement;
- time of impact or a bounded equivalent;
- contact point, contact normal, penetration/separation and material/feature metadata;
- explicit handling of multiple contacts and corners;
- collision-projection revision and validity;
- unresolved results when the active representation cannot safely answer.

A collision mesh may be a useful acceleration structure or projection. It must remain rebuildable from matter authority and may not become an independently authoritative copy of the world.

The field gradient, geometric surface normal, collision contact normal and character up are related but not interchangeable concepts.

### 3.7 Character motor

The character motor converts player intent into movement under declared world and game rules. It is not the entire rigid-body engine.

Its stable conceptual inputs are:
- current character state and body shape;
- movement intent and input tick;
- gravity query and explicit orientation policy;
- collision-world queries;
- physical/gameplay parameters and fixed simulation step.

It must keep separate:
- gravity vector;
- character up/orientation policy;
- collision contact normal;
- classification of a contact as walkable floor, wall, ceiling, adhesive surface or another gameplay-specific support.

A nonzero gravity vector can guide a default up direction, but zero or ambiguous gravity requires a deliberate fallback. The character must not silently adopt a noisy field gradient as its world-up direction.

The first future prototype may use a capsule proxy. The capsule dimensions, motor equations, slope policy, jump, adhesion and animation coupling remain replaceable. Do not select a production character or rigid-body stack merely to make Presence v1 possible.

### 3.8 Persistence and matter transactions

A persistent edit is a world-state operation, not a mesh update.

A successful edit must connect:
- operation identity and declared semantics;
- affected world regions and their before/after revisions;
- material/feature changes;
- ownership transfers and quantity/composition accounting where applicable;
- derived projection invalidation/rebuild;
- durable journal or equivalent recovery state;
- save/load round-trip and idempotent recovery.

A Boolean cut must declare whether it represents a generated void, destructive removal, displacement, or excavation into recoverable material. These operations have different conservation and ownership semantics.

The first recommended operation is a small excavation whose removed matter is transferred into one explicit owned material batch. A decorative cut with no material consequence is not sufficient to validate persistent matter authority.

### 3.9 Spatial organization and publication

Chunks, sparse trees, local caches, workers and LOD are implementation mechanisms. They must preserve:
- canonical global addressing;
- shared boundary meaning;
- dependency-scoped revisions;
- rejection of stale results;
- consistent publication of all affected regions;
- bounded local recomputation;
- stable features and topology at representation boundaries.

The current chunk and publication work is a valuable donor. It is not yet a spatially authoritative matter transaction or a complete adaptive planet system.

### 3.10 Projections

Rendering, collision acceleration data, navigation, debug geometry and GPU representations should be regenerable from authoritative state plus declared projection parameters.

A projection record must identify the source revision and projection implementation/configuration. It must be possible to detect stale projections rather than silently mixing output from different world revisions.

## 4. Query result quality and provenance

Use explicit result quality, not one overloaded boolean.

A practical vocabulary:

- **exact** — the queried property is defined exactly by the active analytic/semantic authority for the requested domain;
- **bounded** — approximate, but with a declared useful error bound;
- **approximate** — useful estimate with known limitations but no adequate global bound;
- **unresolved** — required information or a safe answer is unavailable;
- **outside-domain** — the requested point/shape lies outside the backend's declared coverage.

These labels describe evidence quality, not probability or confidence.

Every result used for a scientific decision or committed world operation should be traceable to:
- world/scene identity and revision;
- region or feature revision;
- field/material semantics version;
- operation/generator identity where relevant;
- backend implementation version;
- measurement implementation and tolerances for evidence claims.

Do not rewrite historical report IDs. Add verified provenance where exact source identity can be established.

## 5. Presence v1 acceptance contract — bounded, not final

Presence v1 should establish the minimum robust character/world relationship, not solve every future physical regime.

The smallest meaningful test set should include:

1. spawn and rest on the analytic exterior of a sphere;
2. walk, stop and turn while maintaining declared gravity-relative orientation;
3. traverse cell boundaries without contact or orientation jumps;
4. move on slopes with declared walkable/too-steep policy;
5. fall, collide and recover from bounded penetration;
6. traverse a through-bore while reporting whether the character is airborne, supported, wall-adhered or unresolved;
7. handle zero/ambiguous gravity without normalizing a zero vector or arbitrarily flipping orientation;
8. replay identical tick-stamped input and obtain identical authoritative motion state;
9. repeat at topology-amplifying and local-use scales;
10. run selected rotated/translated and grid-phase variants so the controller is not coupled to one axis or one sample phase.

Metrics should include maximum penetration, minimum clearance, contact jitter, grounding gap, contact-normal discontinuity, orientation change, motion error, simulation time policy, and deterministic replay identity.

The first gate does not require final animation, vehicles, rigid-body stacks, fracture, fluids or multiplayer.

### Important interpretation of the current tunnel test

The existing test named `pawn can travel through the analytic tunnel` demonstrates clearance and traversal of the empty bore by the spherical proxy. It does **not** establish natural walking support on the bore wall.

For the current sphere-minus-cylinder field, the bore-side gradient points radially toward the tunnel axis. The current uniform-sphere gravity points toward the planet centre and ignores the removed tunnel mass. At positions near the bore wall these directions do not establish the contact/support behavior that a physically modelled hollow planet would produce. At the exact centre the uniform-sphere reference has zero gravity. The current test therefore must remain a traversal regression, not be promoted to a grounded-tunnel acceptance claim.

A future product decision may choose physical gravity, a gameplay gravity field, adhesion/magnetic boots, or a combination. Keep that choice explicit and do not encode it accidentally in the first controller.

## 6. The first persistent matter vertical slice

After Presence v1 is stable enough to test the same world queries, implement one local excavation:

1. select a bounded region in global world space;
2. evaluate the current matter/material state;
3. apply one explicit excavation operation;
4. generate a persistent feature/void identity if required;
5. transfer removed material into an owned batch with mass/composition/provenance;
6. advance affected region revisions and journal the transaction;
7. rebuild render and collision projections from the new authoritative state;
8. save, reload and recover idempotently;
9. verify that untouched regions remain unchanged and no material is duplicated or lost.

This operation exposes the real integration seams among matter authority, features, ownership, local storage, publication, physics and save/load. It is a better next architectural pressure test than adding broad topology diagnostics in isolation.

## 7. Existing research assets and limits

| Existing asset | Reuse for | Do not claim yet |
|---|---|---|
| `localFrame.js` and GEO experiments | transient tangent frames and geometric controls | complete orientation/precision solution |
| `ScalarVertexGrid`, PLANET-001 | bounded stored-field reference and reproducible specimen | persistent editable matter authority |
| TOP/C0 fixtures | exact limits of tested interpolation and per-cell topology | universal whole-planet topology authority |
| `IndependentScalarChunk` | integer global lattice addressing/shared sample positions | final sparse storage tree |
| revision-aware publication coordinators | bounded dependency closure and stale-result rejection | atomic multi-region matter transaction |
| `FeatureCertificate` and curved-feature experiments | stable authored feature identity and bounded exact geometry | universal feature lifecycle or excavation ownership |
| `OwnershipLedger` | material-batch transfer and journal-recovery semantics | spatially bound material ownership and field mutation |
| `TransitionCell` | a tested 2:1 interface family | general adaptive LOD or sharp-feature continuity |
| `planetaryPresence.js` | historical v0 baseline and test fixtures | final motor, collision or gravity architecture |

## 8. Technology reconnaissance — references, not selections

- **OpenVDB** is a useful reference for sparse volumetric organization: it separates a sparse tree, index/world transform and grid metadata; large uniform regions can be represented as tiles/background values rather than individually materialized samples. This informs a future storage study, but does not mean the browser project should adopt the C++ library or its exact tree. Official overview: https://www.openvdb.org/documentation/doxygen/overview.html
- **Rapier JavaScript** supplies shape-based kinematic character movement and collision-aware translation. Its documented built-in character controller explicitly does not support rotational movement. It may still be useful as a bounded comparison or for later rigid-body work, but it is not an automatically complete rotating planetary character solution. Official guide: https://rapier.rs/docs/user_guides/javascript/character_controller/
- **Godot CharacterBody3D** is a useful reference for separating a configurable up direction from floor/wall/ceiling classification, with floor normals, floor snapping and slide limits. This is a conceptual comparison, not a recommendation to move the project into Godot. Use the stable documentation, not the latest/unstable page: https://docs.godotengine.org/en/stable/classes/class_characterbody3d.html
- **WebGPU** offers compute as well as rendering, but MDN currently labels the API limited availability and requiring a secure context in supporting browsers. Keep it as an optional future acceleration path; do not make world semantics or first playable progress depend on it. https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API

No physics engine, browser renderer, cell family, storage tree, mesher or gravity solver is selected here.

## 9. Deliberately deferred decisions

The following remain open until the relevant vertical slice demands and tests them:

- exact persistent static-matter representation: ordered operations, residual fields, baked local blocks or hybrid;
- global sparse index/tree and stable region key format;
- Cartesian, BCC, Voronoi, tetrahedral or hybrid sampling/storage;
- exact surface projection and multi-component topology solution;
- adaptive LOD and edge/corner transitions;
- physical density/gravity solver versus authored gameplay gravity policy;
- collision backend, character shape and motor algorithm;
- exact structure/terrain support and load transfer;
- dynamic fracture, particles, granular matter and fluid solvers;
- WebGL2/WebGPU/native runtime split.

A decision is not overdue merely because it is named here. It becomes active when a concrete capability depends on it.

## 10. Immediate next sequence

1. Complete Gate 0 by running the repaired branch natively: full tests, syntax check and build.
2. Review/implement the minimal representation-neutral World Query surface and exact result semantics; use analytic and stored-field adapters as reference backends, not as matter authority.
3. Build Presence v1 against those query semantics, with gravity-up, contact support and gameplay support policies kept separate.
4. Prove one persistent excavation/save-load transaction.
5. Promote only the chunking, feature, publication, LOD and dynamic systems required by that result.

Every substantial work unit must be committed with exact evidence and a current handoff. No new unique result may remain only in conversation.
