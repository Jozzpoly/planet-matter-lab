# Planet Matter Lab — Product Roadmap

**Status:** active strategic proposal; sequencing is revisable  
**Updated:** 2026-12-14 (Europe/Warsaw)  
**Canonical branch:** `main`

This roadmap describes the direction and capability gates, not a calendar promise or a rigid task queue. The Owner's latest direct instruction always outranks it. The current execution state belongs only in [Active Run](ACTIVE_RUN.md); stable collaboration rules belong in the [Project Operating System](PROJECT_OPERATING_SYSTEM.md). Cross-campaign sequencing from WORLD-001 through material continuity, world persistence, planetary growth and later Jaskinia integration lives in the [Campaign Atlas](CAMPAIGN_ATLAS_2026-12-14.md).



**Current A0 falsifiers:** the trilinear static-shape query has two committed negative controls in tests/trilinear-static-shape-coordinate-enclosure-negative-control.test.js (latest commit c8a179c51cb11d135986bbf16b2578bac5258630). One is a generic 2^52 large-coordinate case. The other uses the ordinary CAVE ramp lattice, a tested offset phase and a swept-cover-sized sphere; a synthetic stored trilinear field has a sub-ULP negative cap inside the sphere while the source-mirroring query predicts CLEAR. Neither test is native-executed or fixed. The CAVE-scale example does not prove the authored ramp's actual field contains this configuration, but it shows that ordinary planet coordinates do not eliminate the generic enclosure concern. No global d14 promotion or collision acceptance until native reproduction, a fail-closed fix or safe numeric-domain contract, and an actual-ramp bounded-range audit.

## 1. Destination: a planet that becomes a game world

Build one persistent, globally curved, three-dimensional planet embedded in global space. It must be possible to inhabit its exterior and interior, experience meaningful scale, curvature, gravity, light and environment, encounter volumetric matter with different compositions and physical states, alter actual spatial portions of that matter, and use the results in the same world.

The desired experience is not a research instrument that happens to contain a character. It is a world that can be played. Research instruments, geometry kernels, grids, fields, meshes, particles, solvers, LOD and browser tools exist to help create and understand that world. None of them is the destination or automatically its authority.

The world should produce consequences from geometry, material and physical processes. A scripted demonstration can be useful evidence, but it is not a substitute for an editable world.

### Invariants that must survive implementation changes

1. **One planet, one global space.** Local frames and chunks are computational conveniences, not separate worlds or discontinuities.
2. **Exterior and interior are the same world.** Entering a cave must not secretly switch to a disconnected scene or coordinate system.
3. **Play and Inspect observe the same committed state.** They may expose different controls and projections, but not independent world truth.
4. **Matter is spatially meaningful.** Preserve the geometry/support, quantity, composition, relevant identity and lineage, topology, physical state and custody information required by the operations being performed.
5. **Representation is not meaning.** A mesh, cell, scalar field, particle set, chunk or render buffer does not become the world merely because it is convenient.
6. **One authority per fact and revision, not one universal Matter object.** Geometry, material measure, topology, lineage, dynamics and projections may have distinct authorities with explicit contracts.
7. **Representation changes must not silently change matter.** Sampling, meshing, chunking, LOD, extraction and solver changes must preserve the relevant quantities and features within declared error.
8. **Persistence is part of the world.** A committed material edit must survive leaving, reloading, retrying and interrupted operations without losing or duplicating matter.
9. **Engineered structures remain exact where required.** Terrain discretization must not dictate the geometry of every constructed object or its interface to terrain.
10. **Approximation is allowed; hidden approximation is not.** State the physical regime, scale, tolerance, uncertainty and failure modes.

No universal storage or simulation representation is selected by this roadmap. Cartesian/BCC-like lattices, analytic geometry, implicit fields, tetrahedral or polyhedral partitions, particles, continuum methods and hybrids remain bounded candidates.

## 2. First convergence target: WORLD-001

**WORLD-001 is the proposed first end-to-end product milestone. It is not yet an Owner-approved acceptance specification.**

Its purpose is to prove that Presence and Material Continuity can form one playable, persistent place, rather than two unrelated research demonstrations.

The minimum world slice should allow the Owner to:

1. Start in a legible planetary exterior and move over a genuinely curved world surface.
2. Reach and enter a natural interior through a continuous route in the same global world.
3. Move as a finite body with reliable clearance, contact/support, gravity, orientation and braking. The body must not pass through obstacles between valid endpoints.
4. Inspect a material-bearing region and identify the actual spatial portion being changed.
5. Detach one bounded portion whose local quantity and composition are correct, including when the source region is heterogeneous.
6. Move and place that portion elsewhere. The source and destination must not both retain independent custody of the same matter.
7. Observe the same committed world identity and revision in Play and Inspect.
8. Save, leave and reload. The player/world state and material consequences must remain coherent.
9. Verify no lost or duplicated material, no stale projection presented as current truth, and no split-brain world revision.

A beautiful exterior without material interaction does not complete this target. A precise cut oracle without a continuous playable world does not complete it either.

WORLD-001 does **not** require a full planet-scale climate model, general-purpose fracture mechanics, all material phases, a complete construction system, multiplayer or a final universal storage architecture. Those become later work only when the first slice exposes what is actually needed.

## 3. Workstream P — Presence and inhabitation

**Goal:** make the planet a place the player can physically inhabit, not a camera moving through a specimen.

### P0 — Establish trustworthy query semantics

Use existing specimens as bounded falsification fixtures, not as the final level. Inspect the exact source path and distinguish analytic specimen truth from stored/interpolated field behaviour. The source-grounded next design target is [Presence v1 finite-body query](PRESENCE_V1_FINITE_BODY_QUERY.md): certify a static finite shape against the stored interpolant before designing a controller or swept motion. This query must use the shared world-query boundary rather than bypass it with a raw sampler.

The next finite-body query must not pretend that the sampled trilinear field is an exact signed-distance field. At minimum, its result needs to distinguish:

- `CLEAR`: the queried body volume is certified free of solid matter;
- `PENETRATING`: a solid intersection is actually established;
- `UNRESOLVED`: available bounds or evidence cannot decide safely;
- `OUTSIDE_DOMAIN`: the authoritative query domain does not cover the point/volume. This is not air.

A possible adaptive sub-box enclosure is a candidate, not an accepted algorithm. It must be compared against independent analytic truth, tested at cell faces/edges/vertices, CSG junctions and domain boundaries, and rejected if it is either unsafe or unusably conservative.

### P1 — Prove finite-body and swept movement

A capsule or other declared finite body must be checked as a volume, not by a few point samples. Movement must test the swept volume over a time interval, including rotation when relevant; endpoint-only correction is insufficient.

Preserve falsifiers for thin obstacles, grazing contact, narrow passages, fast movement, curved surfaces, boundary crossings, stale fields, domain exits and discontinuous features. A result of `UNRESOLVED` must not be silently treated as clear.

### P2 — Separate physical roles

Do not collapse these into one gradient or normal:

- planetary gravity / acceleration field;
- geometric contact normal or normal cone;
- support classification and contact persistence;
- character-up/orientation policy;
- motor response, friction, braking and control.

A nearby wall must not turn the character's up direction merely because its field gradient is available. A stable geometric normal does not by itself prove support.

### P3 — Turn the query into a place

The product path must eventually include a readable exterior, meaningful planetary scale and horizon, a connected natural interior, reliable movement and useful environmental cues. K6 has now source-wired a GravityAligned finite-capsule preview into the explicit `walkable-planetary-ramp-v2` Viewer profile, but it has not been run in the target browser or accepted by the Owner; surface bond is OFF and the canonical depth-9 default is unchanged. CAVE-001 and `walkable-room-v1` remain research fixtures, not accepted Play.

**Presence exit gate:** a finite body traverses the actual connected exterior/interior route in a source-bound build; adversarial tests cover continuous motion and boundaries; support, gravity and orientation behave as declared; the result is browser-observed and then Owner-tested before any product acceptance claim.

Execution is now tracked in the [WORLD-001 Playable Planet Campaign](WORLD-001_PLAYABLE_PLANET_CAMPAIGN_2026-12-14.md). The first explicit falsifier is sustained curved-surface locomotion: a cave-ramp route counter alone does not prove that the body can walk around the planet without drifting, hovering or losing support.

## 4. Workstream M — Material continuity

**Goal:** make matter something the world can spatially change and preserve, not only a mass/composition number in an aggregate ledger.

### M0 — Challenge the reference before trusting it

MCC-001 is a bounded rational reference for a kinematic bonded-composite cut. Its current 12/12 V8-isolate result is useful evidence, not native package validation, production architecture, dynamic lifting, fracture, granular behaviour or persistence.

An independent adversarial pass must challenge:
- geometric representation and exactness of the cut;
- volume/measure assumptions and tolerances;
- local versus aggregate composition;
- topology and partition behaviour;
- bonding/interface assumptions;
- oracle independence and blind spots;
- what the fixture says about a real world operation, and what it does not say.

The review must be able to reject the oracle or narrow its claims. Do not expand the oracle merely to increase its case count.

### M1 — Represent a spatially selected fragment

The operation must identify a bounded spatial support and preserve the properties required by its next use: quantity, local composition, geometry, topology, and parent/child or mixture lineage as appropriate.

A batch-average composition cannot stand in for the local composition of a heterogeneous cut. Binary occupancy cannot stand in for a material catalogue. A closed mesh is not, on its own, proof of correct mass or topology.

Compare a small number of bounded candidates against the same independent measures and operations. Keep dormant planetary bulk economical; enrich active regions when an operation requires it. Do not impose microscopic permanent identity on every part of the planet.

### M2 — Make custody transfer safe

Cut, detach, move and place must be transactional at the relevant world revision. Test rejected operations, retries, concurrent intents, interrupted commits and recovery. No valid outcome may leave the source and destination both authoritative for the same quantity, or neither authoritative while a fragment disappears.

The current aggregate `OwnershipLedger` and its recovery path are known insufficient for this contract. Do not extend them as if they were already spatial custody authority.

### M3 — Make material changes durable

A saved world must retain the cut geometry, quantity, composition, topology/lineage and custody consequences required by the active model. Reopening or recovering after interruption must be idempotent and must not replay an edit twice.

**Material exit gate:** a heterogeneous source region yields a spatially correct fragment; transfer and placement conserve declared quantities/composition within explicit tolerances; topology and lineage remain coherent; failure/retry/recovery produce no loss or duplication; the committed result survives save/reload.

## 5. Convergence W — One committed world

Presence and Material work may use different local data structures and solvers. They converge through explicit world identity, revisions and mutation contracts—not by forcing everything into one class.

The shared boundary must establish:

- one persistent world identity and a committed revision;
- a declared authoritative owner for each changed property/domain;
- one atomic commit boundary for the complete world operation;
- projections and query structures derived from a known committed revision;
- Play and Inspect reading the same state;
- deterministic, versioned save/reload and recoverable interrupted mutations.

Do not prematurely design a general distributed world database. First prove the smallest operation joining one character, one region of matter, one committed change and one reload.

## 6. Capability sequence and parallelism

This is a dependency map, not a waterfall:

| Stage | Purpose | Exit condition |
|---|---|---|
| **B0 — Verifiable baseline** | Obtain the exact current source/test package, reconcile stale source/test policy, and establish native tests, checks and build. | Exact source/test checkpoint has a reproducible native receipt; known failures are fixed or explicitly isolated. |
| **P — Presence** | Establish finite-body query, swept movement, support/gravity separation and a continuous usable exterior/interior route. | Presence exit gate above. |
| **M — Material** | Establish spatial fragment semantics, safe custody transfer, placement and durable recovery. | Material exit gate above. |
| **W — WORLD-001** | Converge both streams on one committed world revision and save/reload. | The end-to-end acceptance list is demonstrated in one exact build. |
| **G — World becomes a game** | Expand the lived world: more materials, scale, geology, structures, environmental processes, tools, exploration and emergent gameplay. | Each expansion adds a real world capability and preserves earlier invariants. |

B0 is release integrity, not the product. P and M should advance in parallel once the exact source can be changed and verified safely. Independent research/review can continue while one implementation path is blocked, but it must remain tied to an actual decision in P, M or W.

## 7. How to select research and implementation

Before starting a substantial unit, answer:

1. Which capability in P, M or W does this serve?
2. Which specific uncertainty or failure blocks that capability?
3. What is the strongest competing explanation or candidate?
4. What independent reference or measurement can reject the chosen candidate?
5. What result would change the design decision?
6. What is the smallest source-backed or measured experiment that answers it?
7. Who or what consumes the result in the actual world?

If these questions have no concrete answers, the work is probably background research, not an active work unit. Preserve useful background as a focused note, but do not let it displace the product path.

## 8. Promotion and stop rules

- A passing test that reproduces a known failure is a successful negative control, not a successful subsystem.
- A render, screenshot or attractive demo is not evidence of collision, matter correctness or persistence.
- A test suite is only as independent as its oracle. Shared implementation logic can make two paths fail identically.
- A local fixture does not establish planetary-scale behaviour. State its scope.
- Do not select architecture from a single candidate or benchmark.
- Stop extending an experiment when the next case cannot change the decision; move to the consumer or the next unresolved risk.
- Do not polish Presence v0 into a foundation. Replace or retain it according to measured usefulness.
- Do not bulk-restore Tournament 0 or Track C application trees. Recover donors only against an explicit requirement.
- Do not let browser-runner work, generic LOD, MC33, C0-S0b or another historical queue take priority without a live dependency.
- Do not request Owner testing before an exact source-bound artifact, agent-side adversarial review and the available native gates.
- Do not confuse documentation completeness with product progress.

## 9. What this roadmap deliberately leaves open

It does not choose:
- the planet's final storage or matter representation;
- a universal geometry kernel or field;
- the final meshing/LOD strategy;
- the constitutive model for every material;
- the gravity/physics solver family;
- the persistence engine or distributed transaction architecture;
- the complete game loop, progression or multiplayer model.

Those decisions should be made when a product operation exposes the requirement, by comparing candidates against the same independent falsifiers. This roadmap fixes the destination and capability sequence, not implementation details that the evidence has not earned.
