# Decision Log

Status: active

Every decision is provisional unless marked confirmed. A decision remains revisable when its falsification condition is met.

## D-001 — Treat the project as planetary matter research, not a spherical voxel game

- Date: 2026-08-02
- Status: confirmed
- Decision: the project investigates global volumetric matter and representation transitions rather than arranging permanent visible cubes on a sphere.
- Rationale: the owner's actual goal includes smooth and sharp natural forms, exact constructions, full 3D editing, planetary curvature, and avoidance of stretched surface grids.
- Rejected alternative: begin from a latitude–longitude, cube-sphere, or other surface grid and force all world systems into it.
- Reopen when: the owner explicitly changes the project identity.

## D-002 — Use a real 3D embedded planet as the geometric baseline

- Date: 2026-08-02
- Status: provisional foundation decision
- Decision: begin with an analytic sphere in global 3D space; derive the surface from volumetric material boundaries.
- Rationale: it avoids making a global tangent grid authoritative and gives analytic truth for distance, normals, volume, and geodesics.
- Rejected alternative: authoritative flat map with visual wrapping.
- Falsifier: a required foundational behavior cannot be represented in embedded 3D without violating the confirmed vision.

## D-003 — Do not choose a universal voxel shape

- Date: 2026-08-02
- Status: provisional with high confidence
- Decision: cubic, BCC, Voronoi, tetrahedral, particle, and exact-solid representations remain candidates for bounded roles rather than definitions of matter itself.
- Rationale: different matter states and exact structures have incompatible natural requirements.
- Reopen when: one representation demonstrates the complete lifecycle, scale, precision, topology, and structure interface with lower complexity than a hybrid.

## D-004 — Define a semantic matter contract above representations

- Date: 2026-08-02
- Status: leading hypothesis
- Decision: track matter quantity, composition, state, ownership, important topology, persistent features, and provenance independently of runtime projections.
- Rationale: representation changes must not change world meaning.
- Main risk: semantic tracking becomes too abstract or expensive.
- Falsifier: toy lifecycle experiments cannot maintain consistency without promoting one numerical representation to universal authority.

## D-005 — Enforce one authoritative owner per matter portion

- Date: 2026-08-02
- Status: provisional invariant
- Decision: terrain, fragment, particles, fluid, and exact structure cannot independently own the same material quantity.
- Rationale: prevents duplication, loss, and ambiguous save state.
- Implementation implication: transitions are transactions; projections may overlap visually but not authoritatively.
- Falsifier: a necessary physical process fundamentally requires durable multi-owner authority and cannot be expressed through shared constraints or temporary transaction states.

## D-006 — Keep exact engineered structures separate from terrain discretization

- Date: 2026-08-02
- Status: confirmed responsibility split
- Decision: structures use exact parts/solids/joints or another precision representation and interact with terrain through an explicit physical interface.
- Rationale: irregular natural matter should not deform wheels, axles, beams, buildings, and mechanisms.
- Main risk: terrain–structure coupling may become the hardest subsystem.
- Reopen when: a terrain representation proves it can encode exact engineering without sacrificing natural matter or scale.

## D-007 — Use an adaptive Cartesian field as the first static baseline

- Date: 2026-08-02
- Status: provisional implementation-order decision
- Decision: the first volumetric candidate is a simple CPU-reference Cartesian scalar/material field before BCC or unstructured alternatives.
- Rationale: easiest analytic comparison, indexing, slicing, typed-array storage, and error measurement.
- Important limitation: baseline does not imply winner.
- Falsifier: even a minimal correct baseline cannot be implemented without architectural commitments that would corrupt comparisons.

## D-008 — Test BCC as the first regular non-cubic alternative

- Date: 2026-08-02
- Status: planned
- Decision: after the Cartesian baseline and orientation suite exist, implement a comparable BCC sampling experiment.
- Rationale: evaluate whether improved neighbor-direction symmetry materially reduces axis leakage at equal cost/error.
- Falsifier: no meaningful advantage in orientation metrics or practical reconstruction.

## D-009 — Demote global CVT/Voronoi storage; retain it for local active research

- Date: 2026-08-02
- Status: provisional
- Decision: do not begin with a globally persistent dynamic Voronoi/CVT planet.
- Rationale: local edits, stable identifiers, adaptive refinement, and streaming may cause uncontrolled topology changes.
- Retained role: bounded active fracture, material neighborhoods, or comparison experiments.
- Reopen when: a concrete local-update and persistence scheme demonstrates bounded topology changes.

## D-010 — Treat persistent features as sparse semantic constraints, not a second full mesh

- Date: 2026-08-02
- Status: research hypothesis
- Decision: exact cuts, thin layers, narrow cracks, anchors, and important topology may require explicit preservation data.
- Constraint: feature count must remain sparse and purposeful.
- Falsifier: feature metadata scales like complete surface geometry or creates conflicting dual authority.

## D-011 — Browser application is the required laboratory platform

- Date: 2026-08-02
- Status: confirmed owner decision
- Decision: implementation and validation are browser-first.
- Initial technical direction: TypeScript, Vite, React for research UI, Three.js/WebGL for visualization, pure TypeScript computational core, and workers for heavy tasks after reference correctness.
- Deferred: WebGPU as a later execution backend.
- Reopen when: owner explicitly changes platform scope.

## D-012 — Build self-testing scenarios into the application

- Date: 2026-08-02
- Status: confirmed methodology
- Decision: experiments must be replayable from manifests, seeds, parameters, and scenario steps; the UI exports reports and exposes raw evidence views.
- Rationale: external manual testing alone is insufficient and current browser-control tooling may vary between sessions.
- Falsifier: critical evidence cannot be captured or reproduced through the in-app scenario system.

## D-013 — Separate topology-amplifying and local-use scales

- Date: 2026-08-02
- Status: confirmed methodology
- Decision: small planets expose global defects; realistic radii evaluate ordinary construction and terrain use.
- Rationale: otherwise small planets create false negatives and large planets create false confidence.

## D-014 — No backward-compatibility burden during early research

- Date: 2026-08-02
- Status: provisional owner-aligned decision
- Decision: experiment schemas are versioned, but early world formats and implementations may be discarded rather than preserved through compatibility layers.
- Constraint: decision history and reproducible reports remain preserved.

## D-015 — GitHub is the authoritative repository interface

- Date: 2026-08-02
- Status: confirmed
- Decision: repository work is performed through the connected GitHub repository `Jozzpoly/planet-matter-lab`.
- Explicit prohibition: Git Diff Patcher Bridge / GDP must not be used, recommended, or described as a valid workflow for this project.

## D-016 — Foundation documentation precedes candidate code, but the scaffold may begin once the readiness questions are answered

- Date: 2026-08-02
- Status: active
- Decision: formalize vision, ontology, assumptions, hypotheses, failure modes, geometry, and experiment protocol before candidate implementation.
- Current assessment: the minimum readiness questions are now answered at the abstraction required for a laboratory scaffold.
- Limitation: candidate promotion remains blocked until evidence exists.

## Pending decisions

### P-D-001 — Static delta representation

Choose the first persistent-edit model to compare:

- ordered local CSG operations;
- adaptive residual field;
- baked local blocks;
- hybrid operation log plus compaction.

### P-D-002 — Hierarchical global position format

Compare:

- double-precision global CPU coordinates plus camera-relative GPU floats;
- integer sector key plus local double/float;
- fixed-point world units plus fractional local coordinates.

### P-D-003 — First extracted surface method

Likely candidates:

- marching cubes as a simple smooth baseline;
- surface nets;
- dual contouring for feature-preserving research.

The first method must not become authoritative geometry.

### P-D-004 — Persistent topology certificate

Determine whether narrow tunnels and thin solids are preserved through:

- minimum-resolution constraints;
- feature graph;
- signed connectivity summary;
- exact local operations;
- hybrid approach.

### P-D-005 — First structure–terrain interface experiment

Define the minimum exact-solid and support model sufficient to test slab contact, embedment, undercutting, and matter ownership without prematurely building a full engineering system.
