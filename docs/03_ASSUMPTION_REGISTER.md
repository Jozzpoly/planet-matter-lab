# Assumption Register

Status: foundation v0.1

Every assumption is provisional unless marked as a confirmed requirement or mathematical fact. The register exists to expose decisions that would otherwise become invisible architectural commitments.

## Status vocabulary

- **confirmed** — directly established by the owner or by the project charter;
- **working** — currently used to make progress but still challengeable;
- **contested** — plausible but carrying substantial unresolved risk;
- **rejected** — explicitly removed from the active model;
- **deferred** — not required to resolve the current research stage.

## A-001 — The planet exists in one global 3D space

- Classification: confirmed hard requirement
- Status: confirmed
- Statement: the authoritative world is not a flat map wrapped visually around a sphere.
- Consequence: local tangent frames may be used for numerics and controls, but may not define separate worlds or teleport boundaries.
- Falsification: owner revises the vision.

## A-002 — A perfect sphere is only a control case

- Classification: architectural assumption
- Status: working
- Statement: initial experiments use spheres because their curvature and distance behavior are analytically clear; the future architecture must not depend on exact spherical symmetry.
- Risk: algorithms may accidentally bake in radial assumptions.
- Test: replace the sphere with an ellipsoid and a perturbed implicit body without changing ownership or chunk semantics.

## A-003 — Global space may be Euclidean even when the surface is curved

- Classification: mathematical model choice
- Status: working
- Statement: early worlds are embedded material bodies in ordinary 3D Euclidean space. Surface curvature arises from the boundary geometry.
- Risk: this does not model general relativity or intrinsically curved ambient space.
- Decision: those are non-goals for the foundation phase.

## A-004 — Radial gravity is the initial baseline

- Classification: architectural assumption
- Status: working
- Statement: initial gravity points toward a defined planetary center or derives from a simple potential field.
- Risk: irregular bodies and rotating planets require more general gravity fields.
- Test: ensure exact structures and local frames consume gravity as a field query rather than hard-coded normalized position.

## A-005 — Untouched matter is primarily procedural or aggregated

- Classification: architectural hypothesis
- Status: working
- Statement: untouched planetary volume cannot be stored at uniform gameplay resolution.
- Evidence: planetary scale makes uniform volumetric storage infeasible.
- Risk: procedural regeneration may conflict with persistent edits or generator version changes.
- Required mitigation: versioning, provenance, local baking, and delta ownership.

## A-006 — One perfect cell type is unlikely to solve every matter state

- Classification: architectural hypothesis
- Status: working with high confidence
- Statement: static terrain, exact structures, coherent fragments, granular matter, fluids, and rendering have different natural representations.
- Risk: a hybrid system may become incoherent or lose conservation during transitions.
- Test: explicit ownership-transfer ledger and cross-representation invariant tests.

## A-007 — Matter identity exists above numerical representation

- Classification: central architectural hypothesis
- Status: working
- Statement: matter retains semantic quantity, composition, state, and provenance even when its computational representation changes.
- Risk: identity tracking could become prohibitively granular or expensive.
- Mitigation: hierarchical aggregation and provenance summaries rather than microscopic identities.

## A-008 — Exactly one authoritative owner exists per matter portion

- Classification: provisional invariant
- Status: working with high confidence
- Statement: terrain, fragments, particles, and exact structures may not independently own the same material quantity.
- Risk: asynchronous transitions and rendering overlap can make ownership ambiguous.
- Test: transaction-state assertions and balance ledgers around every transfer.

## A-009 — Render meshes are rebuildable projections

- Classification: confirmed hard requirement
- Status: confirmed
- Statement: visible triangles do not define the canonical world.
- Consequence: render remeshing cannot create or remove matter.

## A-010 — Collision data are also projections

- Classification: architectural hypothesis
- Status: working
- Statement: collision meshes and broad-phase proxies derive from authoritative geometry and can be regenerated.
- Risk: physics engines may accumulate state on collision shapes.
- Required separation: physical body state must not be lost when a collision projection rebuilds.

## A-011 — Exact constructions need a separate representation

- Classification: confirmed design requirement plus architectural hypothesis
- Status: confirmed at the responsibility level, implementation open
- Statement: terrain cells must not force the geometry of wheels, axles, beams, houses, or mechanisms.
- Risk: interface physics between terrain and structures becomes a first-class hard problem.
- Test: foundation contact, undercutting, embedment, anchoring, load transfer, and detachment.

## A-012 — Natural irregularity is acceptable; implementation irregularity is not

- Classification: aesthetic preference
- Status: confirmed
- Statement: irregular forms may improve natural terrain, but visibly privileged seams, poles, axes, or chunk boundaries are unacceptable.
- Test: raw-cell views and rotated-equivalence suites.

## A-013 — Local edits must have bounded computational influence

- Classification: confirmed hard requirement
- Status: confirmed
- Statement: a local tunnel or cut may affect a physically connected neighborhood, but may not require rebuilding the entire planet merely because of representation topology.
- Risk: unstructured global tessellations can have unpredictable retriangulation regions.

## A-014 — Important topology must survive LOD

- Classification: confirmed hard requirement
- Status: confirmed
- Statement: tunnels, cracks, openings, thin connections, and cavities marked as significant cannot disappear during ordinary coarsening.
- Risk: scalar averaging commonly closes narrow voids and removes thin solids.
- Hypothesis: topology summaries or persistent feature constraints are required.

## A-015 — Sharp and thin features may require explicit metadata

- Classification: architectural hypothesis
- Status: contested but promising
- Statement: a coarse scalar field alone may be insufficient to reconstruct every exact cut, thin layer, and narrow crack.
- Risk: a feature system can grow into an unmanageable second geometry database.
- Falsification: a candidate field representation preserves all required features under realistic LOD without explicit constraints.

## A-016 — Conservation priorities differ by quantity

- Classification: architectural assumption
- Status: working
- Statement: mass and material composition should be conservative; energy may use controlled numerical damping and approximation when explicitly measured.
- Risk: visual plausibility may hide nonphysical sources or sinks.
- Test: quantity-specific tolerances in every experiment report.

## A-017 — Small planets and realistic planets answer different questions

- Classification: confirmed methodology
- Status: confirmed
- Statement: small planets amplify topology and curvature; realistic radii evaluate local use and construction behavior.
- Risk: conclusions may be transferred between scales incorrectly.
- Mitigation: every experiment declares its scale class.

## A-018 — Browser-only is a real implementation constraint

- Classification: owner decision
- Status: confirmed
- Statement: Planet Matter Lab is developed and tested as a web application.
- Consequences: memory budgets, worker isolation, WebGL/WebGPU portability, deterministic typed-array data, and frame responsiveness are first-class.
- Non-consequence: the research model must not be weakened merely to fit a first browser prototype.

## A-019 — CPU-first reference paths are necessary

- Classification: engineering hypothesis
- Status: working
- Statement: small deterministic CPU implementations should establish correctness before GPU acceleration.
- Risk: CPU-oriented architecture can become a performance trap.
- Mitigation: separate algorithms, data contracts, and execution backends.

## A-020 — WebGPU is not the first dependency

- Classification: provisional decision
- Status: working
- Statement: initial rendering and experiments use broadly available web technology; WebGPU becomes a candidate after reference behavior exists.
- Falsification: a named foundational experiment cannot be meaningfully executed without compute-shader capability.

## A-021 — Backward compatibility is not required during early research

- Classification: owner preference from broader project practice
- Status: working
- Statement: early experimental formats may be discarded or migrated manually.
- Constraint: research evidence, seeds, decisions, and result schemas should still be versioned.

## A-022 — Deterministic experiment replay is more valuable than manual impressions alone

- Classification: methodology hypothesis
- Status: working with high confidence
- Statement: every serious test needs seed, parameters, version, metrics, and a replayable scenario.
- Risk: browser and GPU floating-point differences can prevent bitwise identity.
- Target: tolerance-based reproducibility rather than mandatory bitwise equality across all devices.

## A-023 — Fibonacci sphere is a control and inspiration, not a volume solution

- Classification: provisional decision
- Status: working
- Statement: spherical Fibonacci sampling is useful for surface distribution, directions, and perceptual comparison, but does not by itself define volumetric matter or exact construction topology.
- Falsification: a demonstrated volumetric extension meets the same locality, topology, feature, ownership, and scale criteria as other candidates.

## A-024 — Surface grids are not required for planetary continuity

- Classification: architectural hypothesis
- Status: working with high confidence
- Statement: a planet may be represented as volumetric matter in global space, with its surface derived as a material boundary.
- Importance: this removes the need to solve a globally regular tangent grid before representing the planet.

## A-025 — The first laboratory is an instrument, not a game

- Classification: confirmed methodology
- Status: confirmed
- Statement: early UI prioritizes evidence, reproducibility, slicing, raw cells, errors, and reports over art direction and gameplay polish.
- Risk: a permanently poor interface can slow research.
- Mitigation: build a clear, coherent research UI without disguising the substrate.

## Rejected assumptions

### R-A-001 — A voxel must be a visible cube

Rejected. Voxel is not used as the foundational ontology.

### R-A-002 — The whole planet needs one surface grid

Rejected. Surface sampling may exist, but volumetric world state does not require a global tangent grid.

### R-A-003 — Local tangent patches are separate authoritative worlds

Rejected. Local frames are computational tools only.

### R-A-004 — Terrain, structures, fragments, fluids, and render geometry must share one discretization

Rejected. They must share semantic contracts and audited transitions, not necessarily cell topology.

## Highest-risk assumptions for the next research loop

1. A-007: semantic matter identity can remain tractable at scale.
2. A-008: single ownership can be enforced through asynchronous representation transitions.
3. A-014/A-015: significant topology and features can survive adaptive coarsening without storing everything at maximum detail.
4. A-011: exact structures can interact honestly with separately represented terrain.
5. A-005: procedural dormant matter can be refined without contradicting persistent edits and versioned generation.
