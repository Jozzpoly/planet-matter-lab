# Tournament 0 — Neutral Truth and Instrumentation Foundation

Date: 2026-09-13
Status: design before implementation

## Purpose

Tournament 0 exists to prevent Planet Matter Lab v2 from rebuilding the first run’s hidden assumptions inside a new test harness.

The harness must support candidates that do **not** share a common internal representation and may not even operate at the same abstraction layer.

It must therefore standardize:

- truth scenes;
- transforms and experiment identity;
- evidence provenance;
- run/session integrity;
- visualization plumbing;
- bounded measurement utilities;

without standardizing candidate internals into a fake universal voxel/chunk/mesh API.

## Non-goals

Tournament 0 is not:

- a planet prototype;
- a generic engine architecture;
- a universal matter interface;
- a performance benchmark suite for production scale;
- a mesh-only comparison;
- a requirement that every candidate answers every metric;
- an excuse to import the entire legacy laboratory.

## Core principle: truth is shared, candidate contracts are track-specific

The shared core owns **what experiment is being asked**.

Each research track owns **what evidence is valid for answering it**.

There is no single `Candidate` interface that requires all methods to expose cells, chunks, triangles, SDF samples, feature certificates, or LOD levels.

A Track A authority candidate may expose semantic queries and operation history without a mesh.

A Track B storage candidate may expose nodes/pages/blocks and locality statistics without claiming any surface geometry.

A Track C projection candidate may consume a truth/authority source and output a disposable mesh without owning matter semantics.

## T0.0 — shared evidence kernel

Implement before serious candidate work.

### Experiment identity

Every committed run has an immutable identity derived from:

- scene id and version;
- transform id/parameters;
- operation sequence id where applicable;
- track id;
- candidate id/version;
- candidate configuration;
- measurement configuration;
- code/build identity.

Draft UI state and committed run state remain separate. The Foundation Grounding lesson survives v2 even though its old implementation does not.

### Determinism

Where an algorithm is deterministic, identical run identity must produce identical canonical evidence independent of:

- UI interaction order;
- traversal order;
- worker/message order where the candidate claims such independence;
- view/camera state.

Nondeterministic algorithms must declare their random seed and statistical evidence contract instead of pretending to be deterministic.

### Transform battery

Every truth scene can be wrapped by rigid transforms without rewriting candidate-specific scene code.

Minimum early transforms:

- identity;
- translated away from origin;
- non-axis-aligned rotation;
- compound rotation + translation.

Rotated-equivalent cases are a mandatory anisotropy/fault probe when the tested claim should be orientation-invariant.

### Coordinate policy

Truth is expressed in a bounded local experiment frame using host-side double precision.

Candidates may use their own local coordinates internally but must disclose their transform from experiment space.

No early experiment depends on planetary-scale coordinates. Large-world addressing is Track E, not hidden infrastructure in Tournament 0.

## Truth-scene model

Truth scenes are analytic or exactly defined experiment oracles, not pre-voxelized data.

A truth scene may provide only the capabilities that are mathematically meaningful for it.

### Shared capabilities

Potential truth capabilities include:

- `contains(point)` / exact inside-outside membership;
- material/composition query where defined;
- exact primitive surfaces and their stable truth IDs;
- exact feature incidences such as plane-plane crease relations;
- analytic or high-quality signed/unsigned distance where valid;
- expected connected-component / genus / cavity information;
- operation history used to construct the scene;
- conservative world bounds for experiment setup.

A candidate must not gain extra credit merely because the truth oracle happens to expose a representation similar to its own.

### Initial scene family

#### TRUTH-001 — sphere

Purpose:
- smooth boundary control;
- orientation-neutral geometry;
- simple analytic membership and distance.

#### TRUTH-002 — sphere with through-tunnel

Purpose:
- genus preservation;
- narrow opening survival;
- edit/Boolean behavior.

#### TRUTH-003 — thin spherical shell

Purpose:
- two nearby boundaries;
- thin-feature survival;
- topology collapse detection.

#### TRUTH-004 — disconnected internal cavity pair

Purpose:
- multiple internal components;
- hidden topology that surface-only visual inspection can miss.

#### TRUTH-005 — exact planar cut

Purpose:
- exact authored plane identity;
- natural/curved host meeting technical geometry.

#### TRUTH-006 — exact two-plane wedge/crease

Purpose:
- exact sharp feature and incidence identity;
- multi-surface interaction.

#### TRUTH-007 — repeated overlapping subtractive operations

Purpose:
- persistent edit-history growth;
- locality;
- repeated CSG robustness.

#### TRUTH-008 — partition-crossing edit wrapper

Not a geometric truth on its own. Applies a local operation at adversarial positions relative to a candidate’s declared storage partition.

Candidates without partitions mark this probe not applicable.

## Measurement architecture

### Shared measurement utilities

Only mathematically representation-neutral utilities belong in the shared kernel.

Examples:

- deterministic/adversarial point generation in experiment space;
- rigid-transform validation;
- canonical hashing/serialization;
- analytic truth membership/material lookup;
- mesh topology analysis when a mesh is supplied;
- point-to-truth distance where the truth scene supports it;
- plane/crease equation residuals for surfaces carrying matching truth IDs.

### Track-owned measurements

Metrics that presuppose a particular layer live with that track.

Examples:

- node/page counts belong to storage research;
- operation-history growth belongs to authority research;
- triangle quality belongs to projection research;
- seam/interface exits belong to adaptivity research;
- floating-origin error belongs to global-coordinate research.

Cross-track score aggregation is prohibited in Tournament 0.

There is no universal numeric leaderboard.

## Evidence records

Every measurement record must identify:

- run identity;
- truth scene/version;
- candidate/track/version;
- measured claim;
- metric method/version;
- units/tolerance;
- raw count/value;
- pass/fail/warning/not-applicable when a threshold exists;
- provenance of any derived artifact;
- limitations that materially bound interpretation.

A green badge without the measured claim and scope is not evidence.

## Visualization foundation

The viewport must not be mesh-centric.

It should support independent evidence layers such as:

- analytic truth primitives;
- candidate surface mesh;
- points/samples;
- sparse blocks/nodes/AABBs;
- tree depth/occupancy projections;
- exact feature planes/creases;
- operation bounds;
- changed-state regions;
- transition/interface regions;
- error vectors and issue markers.

Every visible diagnostic color must map to named evidence, not decoration.

Camera/layer visibility is view state and cannot change scientific run identity.

## Candidate adapters

Adapters are track-specific and intentionally small.

### Track A adapter responsibilities

A local static-matter authority candidate may expose:

- construct/import from a truth operation sequence;
- semantic membership/material query;
- candidate-owned feature/operation identity if claimed;
- apply local operation;
- serialize stable authoritative state or canonical summary;
- report changed authoritative support.

It is not required to produce a mesh.

### Track B adapter responsibilities

A storage/index candidate may expose:

- populate/index candidate state from a declared source;
- query by coordinate/key;
- apply/update a local region;
- enumerate changed nodes/pages/blocks;
- report memory/node statistics;
- expose debug spatial hierarchy.

It does not own geometry unless explicitly being tested for that separate claim.

### Track C adapter responsibilities

A projection candidate may expose:

- consume a declared authority/truth input;
- produce disposable surface geometry plus optional labels;
- expose internal cells/samples/features for debugging;
- declare reconstruction support/halo requirements.

Its output never becomes authoritative merely because it is visible.

### Track D adapter responsibilities

An adaptivity/interface candidate may expose:

- fine/coarse or representation-A/B regions;
- interface ownership/support;
- refine/coarsen or promote/demote operation;
- interface diagnostics and exact/bounded agreements.

## Neutrality falsification tests

The harness itself fails Tournament 0 if any of the following occur:

1. a candidate must fabricate meaningless voxels/chunks/meshes merely to fit the harness;
2. adding a new track requires changing truth-scene semantics;
3. a storage candidate is judged by mesh metrics it does not claim;
4. a projection candidate accidentally becomes matter authority;
5. truth transforms are implemented differently per candidate;
6. candidate state and UI draft state can be confused;
7. view changes alter run identity;
8. a metric’s implementation depends on one candidate’s internal partition;
9. one candidate receives privileged access to truth data unavailable to competitors making the same claim;
10. the test harness cannot visualize a non-mesh internal representation without rewriting its core.

## First two pilots

The first pilots are deliberately selected from different tracks to test neutrality rather than to select architecture.

### Pilot A0 — analytic operation-history authority

Track: A

Purpose:
- establish the smallest exact semantic authority specimen;
- represent truth operations directly rather than sampling them;
- exercise membership, feature identity, local operation history, canonical state, and repeated-edit growth;
- produce no required mesh.

This is not proposed as the final architecture. It is a deliberately unlike candidate that tests whether the harness can study authority without discretization.

### Pilot B0 — simple sparse blocked spatial index

Track: B

Purpose:
- establish storage-only evidence without pretending to solve surface geometry;
- index bounded active regions or sampled occupancy/material payloads in sparse fixed-size blocks;
- measure node/block count, locality, changed support, and rotated/translated access behavior;
- visualize blocks/AABBs rather than requiring a surface.

This is intentionally simpler than OpenVDB/SVDAG. Its job is to validate Track B instrumentation before introducing sophisticated compression/hierarchies.

## Why the first pilots are not Dual Contouring vs legacy MT

A mesher duel would immediately pull the new harness back toward the most developed part of the old project.

First prove that Tournament 0 can represent **non-mesh authority and non-surface storage** cleanly.

After that, Track C begins with a controlled surface-projection comparison where scalar MT/MC is a negative/control baseline and Dual Contouring-family / feature-aware candidates are evaluated against the same truth scenes.

## Stage sequence

### T0.0 — evidence kernel

- truth scene definitions;
- transforms;
- run identity and canonical evidence;
- session draft/applied separation;
- representation-neutral visualization layers;
- host-side measurement utilities.

### T0.1 — neutrality pilots

- Pilot A0 analytic operation authority;
- Pilot B0 sparse blocked index;
- automated core tests;
- rendered browser interaction/evidence verification;
- manual visual audit before Owner delivery.

Gate:

**The harness is accepted only if both unlike pilots fit without candidate-specific concepts leaking into shared truth/session code.**

### T0.2 — first projection duel

Only after T0.1:

- scalar MT/MC control;
- Dual Contouring-family candidate;
- optionally legacy feature-aware tetrahedral donor as a third candidate after the first two are grounded.

### T0.3 — first adaptivity duel

Only after projection semantics are understood:

- compare at least two relevant adaptive/interface approaches under the same claimed substrate;
- include a legacy transition-slab control only if it remains scientifically useful.

## Owner delivery contract

The Owner should not receive a specimen merely because unit tests pass.

Before Owner testing:

- core evidence passes;
- actual browser interaction is exercised;
- console/runtime errors are audited;
- screenshots or equivalent rendered evidence are manually inspected by the agent;
- the exact question the Owner is uniquely being asked to judge is stated.

Owner time is evidence acquisition, not unpaid QA.

## Immediate implementation boundary

The first implementation may create only what T0.0 and the two neutrality pilots require.

Do not add:

- planet rendering;
- streaming workers;
- WebGPU acceleration;
- production persistence;
- generalized plugin frameworks;
- materials beyond what a truth query genuinely needs;
- adaptive LOD;
- physics;
- old feature-certificate/transition infrastructure.

Those are earned by later evidence, not by architectural enthusiasm.
