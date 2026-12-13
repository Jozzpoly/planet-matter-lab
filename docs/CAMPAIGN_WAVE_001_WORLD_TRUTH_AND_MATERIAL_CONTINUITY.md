# Planet Matter Lab — Campaign Wave 001: World Truth and Material Continuity

**Date:** 2026-12-10 (Europe/Warsaw)  
**Working line at charter creation:** `revival/boot-to-planet-v0` (branch ref subsequently deleted; relevant commit history is reachable from `main`).  
**Implementation baseline before this charter:** `32aeaea13c942a7e7db247666b640830f601882f`  
**Status:** strategic campaign charter; hypotheses are deliberately not implementation decisions.

> **Recovery correction — 2026-12-13:** this document preserves the strategic model and research questions, not live branch state or an executable task queue. The sole live branch is `main`. Old instructions that describe `main` as read-only, `revival` as writable, or a previous source checkpoint as current are historical. Resolve all live state, evidence and sequencing through [AGENT_ENTRY.md](../AGENT_ENTRY.md), [Project Operating System](PROJECT_OPERATING_SYSTEM.md) and [Recovery Baseline](RECOVERY_BASELINE_2026-12-13.md) before acting.

This campaign remains useful for the product destination and its separation of World Truth and Material Continuity. It does not override newer direct Owner instructions or the live Project Operating System.

---

## 1. Destination: a planet that can be inhabited and physically changed

The target is not a renderer, a voxel engine, a topology catalogue or a collection of local physics demonstrations.

The target is one persistent, globally curved, three-dimensional planetary world in which the Owner can:

- experience the planet as a body in space, with meaningful scale, curvature, horizon, light and environment;
- enter and move through its exterior and interior without scene changes masquerading as continuity;
- encounter volumetric natural matter with different materials and physical states;
- remove a portion of that matter, move it, reshape it, fracture it or deposit it elsewhere;
- use recovered matter in a structure whose geometry is not dictated by terrain discretization;
- leave, reload and continue in a world that remembers the same material changes.

Play and Inspect must be two ways of accessing the same world state. Inspect exposes the truth, uncertainty and evidence behind what Play presents. It must not be a second world with a second authority.

A visually convincing scene without persistent material consequences is insufficient. A mathematically correct matter substrate that never becomes an inhabitable place is also insufficient. These two fronts must converge into one vertical slice.

## 2. What “tenfold quality” means in practice

Tenfold does **not** mean ten times as many files, tests, abstractions, agents or lines of code. It means a much higher standard for each decision and each iteration.

Every substantial iteration must:

1. **Start from observed state.** Resolve the live branch HEAD, exact source and test checkpoints, relevant commits, package reality where accessible, and the actual evidence boundary.
2. **State the question precisely.** Identify the world capability at stake, the property being tested, and the failure that would make the candidate unacceptable.
3. **Expose assumptions.** Separate Owner requirements, observed facts, mathematical facts, implementation hypotheses and unverified guesses.
4. **Compare real alternatives.** Describe at least one credible alternative, including why it might be better and what would falsify it.
5. **Use an independent reference.** Numerical tests must not merely call the same implementation routine that produces the candidate result.
6. **Attack the happy path.** Rotate, translate, alter grid phase, cross artificial region boundaries, change resolution, repeat operations, introduce stale revisions and interrupt transactions where relevant.
7. **Implement only the smallest useful slice.** Do not create a universal framework to solve a problem that one bounded scenario can falsify.
8. **Review against the original intent.** An adversarial review must try to reject the result before it is promoted.
9. **Verify the exact artifact.** Native tests, static checks, build, browser execution, observed effect and Owner acceptance are distinct evidence levels.
10. **Leave durable continuity.** Record the exact result, limitations, negative evidence, changed files, current ref and next falsifiable question in the repository.

An iteration is successful even when its hypothesis fails, provided it produces reproducible negative evidence and narrows the solution space. It is unsuccessful when it adds code or documentation without increasing product capability or reliable knowledge.

## 3. Current reality and constraints

### Repository facts at campaign start (2026-12-10; historical, superseded by the Recovery Baseline)

- Repository: Jozzpoly/planet-matter-lab.
- Writable campaign line: revival/boot-to-planet-v0.
- Implementation baseline: 32aeaea13c942a7e7db247666b640830f601882f.
- main is read-only. Do not merge into it, write to it, force-push it or use it as a scratchpad.
- Do not create routine branches. Keep the existing branch topology within the Owner's one-to-three-branch limit.
- Do not dispatch GitHub Actions without explicit Owner consent.
- This bootstrap corrects the test-source provenance pointer: the prior manifest value was the blob SHA of tests/agent-capabilities.test.js, not a Git commit.

### Current product and evidence boundary

PML contains valuable analytic geometry, sampled-field, projection, topology, global-coordinate, link-restoration and research infrastructure. It is not yet an inhabitable editable planet.

The CAVE-001 radial profile remains a reference fixture. The explicit walkable-room-v1 profile is an Inspect candidate, not an accepted Play environment, collision authority or editable matter system. Its isolated geometry smoke battery is not a full package gate. The earlier six-state Opera evidence belongs to the older radial profile and must not be transferred to walkable-room-v1.

The latest recorded Owner native attempt before the self-check refactor was on b80b554: 390/391 tests were reported passing, npm run check passed for 235 modules, and the supplied excerpt did not contain the build result. The exact current baseline has not received a fresh complete Owner package gate. No current Owner acceptance exists for walkable-room-v1.

Never promote an older PASS to a later source snapshot. Never infer test execution from a test file, manifest field, commit message or capability map.

## 4. Correct the model before choosing the implementation

The following is a conceptual contract, not a final class hierarchy or storage format.

### 4.1 Separate the different kinds of truth

At minimum, distinguish:

- **World space:** where a region or body currently exists in the global planetary coordinate system.
- **Material reference and lineage:** what material a portion descends from, how it was partitioned or mixed, and which reference coordinates are meaningful for its physical model.
- **Spatial support and geometry:** which region of space is occupied, the shape of its boundaries, and which geometrical features persist.
- **Material measure:** mass, density, composition, phase fractions and porosity.
- **Physical state:** velocity, stress, damage, temperature, deformation and other quantities required by the active constitutive model.
- **Topology:** connectivity, openings, cavities, material bridges, separations and interfaces.
- **Authority and custody:** which state is authoritative for each property and which subsystem currently has custody of a material domain.
- **Representation:** how the current state is stored or computed: analytic procedure, sparse field, lattice, mesh, particles, rigid body, graph or hybrid.
- **Projection:** disposable render, collision, navigation, debug and GPU data derived from authoritative state.

These are not interchangeable. A mesh is not matter, a cell is not automatically a material identity, and a material batch with a mass number is not yet spatially defined matter.

### 4.2 One authority per fact, not one universal owner for every fact

The earlier “one authoritative owner per matter portion” invariant needs precision.

A material domain must not be duplicated across two independent custodians. But a world can have different authoritative sources for different properties. One subsystem may own current material mass and composition, another the constitutive state of an active fragment, and another the exact geometry of an engineered part.

The rule is:
- every authoritative property has one declared source of truth for a given domain and revision;
- other representations are derived, cached, sampled or approximate, and say so explicitly;
- custody transfer must not leave the same material quantity independently active in both source and destination;
- no subsystem may claim authority over a property it only approximates.

This is different from forcing geometry, mass, topology, dynamics and rendering into one universal Matter object.

### 4.3 Material coordinates are useful, but not universal

The continuum map from a reference configuration to a current configuration is valuable for deformable material. It is not a universal model for every future state.

A smooth, invertible material map cannot by itself represent every fracture, split, merge, granular transition, mixing event or phase change. A fracture may partition one reference domain into several child domains. A mixture may have many parents and aggregated lineage. Fine-grained identity is not always worth preserving.

Preserve identity at the level required by the operation:
- lineage and material quantities for aggregated matter;
- reference coordinates where deformation requires them;
- explicit child/parent relations where matter is split;
- mixture ancestry and composition where portions combine;
- grain or particle identities only where the active model needs them.

Do not require every cubic centimetre of a dormant planet to carry permanent microscopic identity.

### 4.4 Volume is not mass; bulk material is not a binary solid flag

The model must distinguish occupied volume, solid volume, void fraction, intrinsic material density, bulk density, composition basis and phase.

For a mixture, mass can be expressed as a spatial integral of the relevant bulk mass-density field. The composition basis must be declared: mass fractions and volume fractions are not interchangeable. Porosity and fluids/gases cannot be inferred from a single solid/air sign field.

The current binary field remains useful for geometric fixtures. It must not silently become the complete geology or material model.

### 4.5 Topology is an operation-level truth, not a mesh side effect

A tunnel opening, a thin bridge, a fracture, a detached body and an enclosed cavity have semantic consequences. Their preservation or destruction must be part of the operation's declared intent.

A manifold mesh does not prove that the correct material topology exists. A field value at sampled points does not prove continuous finite-body clearance. A changed projection must not create or remove matter.

## 5. The common contract for a material transformation

Every consequential material operation should eventually declare:

- a stable operation identity and operation type;
- the source material domains and their exact revisions;
- the spatial selection or geometric operand;
- the declared physical and material model versions;
- the intended topology change;
- expected material inputs and outputs;
- quantity-specific conservation rules and tolerances;
- external exchanges such as tool work, impulses, heat or authored gameplay effects;
- candidate output domains and representation bindings;
- commit/recovery state and a reproducible report.

A transformation should follow this logical sequence:

1. Resolve the source state and freeze its revision.
2. Construct a candidate result without publishing it as authoritative.
3. Measure the result with independent oracles where possible.
4. Check material balance, spatial overlap, topology intent and physical side effects.
5. Prepare a durable operation record.
6. Commit source depletion and destination creation as one recoverable state transition.
7. Rebuild disposable projections from the committed state.
8. Record a report bound to the exact source, operation, result and implementation revisions.

The world must not expose a state where the source has lost material but the destination does not yet own it, or where both source and destination independently contain the same quantity.

Recovery must be idempotent. Replaying a committed operation must not create a second fragment. Repeating an old request with a stale source revision must not silently apply it to a new world state.

Conservation rules are property-specific:
- mass and material composition should be conserved within declared numerical tolerances unless the operation explicitly adds or removes a source;
- spatial supports must partition or overlap according to declared operation intent, not by accident;
- significant topology must change only as intended;
- momentum and energy accounting must include external tool work, impulses, gravity and gameplay policies;
- geometric approximation needs a declared scale and error bound;
- persistence must reproduce semantic state, not merely a mesh or arbitrary byte-for-byte representation.

## 6. First falsification crucible: MCC-001 — Cut, Lift, Place

This is the first major experiment of Wave 001. It is not a commitment to a production representation. Its job is to make a candidate architecture prove that it can manipulate matter without faking the result.

### 6.1 Specimen

Begin with one bounded three-dimensional planetary material specimen embedded in the same global world coordinate system used by the viewer.

The first reference fixture should contain:
- a known outer material boundary;
- at least two distinct material regions with declared density and composition;
- an interface that crosses an artificial storage/region boundary;
- an asymmetric extraction shape not aligned to principal axes;
- a destination surface or receiving region for placement.

Start with analytic/polyhedral geometry whose material intersections can be measured independently and robustly. Only after that baseline works should the specimen gain curved irregular boundaries, thin strata or difficult CSG composition. The reference oracle must not reuse the production extractor or the same mass-integration routine.

### 6.2 Scenario

1. Instantiate the specimen and record its semantic baseline.
2. Define a finite extraction operand that crosses both a material interface and an artificial region boundary.
3. Create the candidate detached portion and corresponding source void.
4. Validate that the source remainder plus detached portion account for the original material by species, within declared tolerances.
5. Verify the detached portion has a spatially meaningful shape, mass properties and lineage.
6. Move and rotate it in the same global world. For the first bounded pass, a rigid-body model is sufficient; this does not prove granular or deformable matter.
7. Place it in another region and rebuild render/collision projections from the committed world state.
8. Save, unload and reload the world. Compare semantic state, not only visual similarity.
9. Re-run the operation from its recorded identity and verify that it cannot duplicate material.

The player does not need to be the first actuator in the numerical reference test. However, the eventual product path must expose the same operation on the same world state through Play, not through a parallel demo-only world.

### 6.3 Adversarial matrix

The first crucible must be tested against:
- rigid rotations of the complete specimen and extraction operand;
- translations and local-frame changes;
- different grid phases and storage-region partitions;
- extraction across one and then multiple artificial region boundaries;
- material interfaces crossing the extracted portion;
- thin features and disconnected selected components;
- different projection resolutions and projection rebuild order;
- stale source revisions and duplicate operation requests;
- interruption at every durable transaction phase;
- save/reload after extraction, while moving, and after placement.

A candidate that passes only an aligned, single-region happy path is a fixture, not a foundation.

### 6.4 Exit evidence

MCC-001 passes only for its declared bounded scope when:
- source remainder plus outputs account for the original per-material mass/composition;
- no duplicated authoritative custody or unintended spatial overlap exists;
- expected geometric and topological changes match an independent reference;
- rigid-body mass properties agree with the reference within declared tolerances;
- external work/impulse is accounted for in the physical model;
- representation changes and region repartition do not alter semantic matter state;
- crash recovery and duplicate requests are idempotent;
- save/reload preserves the same semantic world state;
- Play/Inspect projections derive from the same committed state.

The final report must state what the experiment did **not** prove. Passing MCC-001 does not prove deformable rock, fracture, granular flow, fluid behavior, planetary-scale streaming or a complete game.

### 6.5 Current representation negative control — completed 2026-12-11

The first production-baseline negative control is committed at `tests/mcc-001-current-baseline-negative-control.test.js`.

- `UniformCartesianField` stores binary occupancy only; `PlanetWorldQuery` returns material and feature identity as unavailable; `OwnershipLedger` stores aggregate batch composition and copies it on a partial transfer.
- The current ledger preserves the source's global mass and constituent totals but assigns the wrong composition to the detached MCC-001 mass: +3.293910456976 silicate and -3.293910456976 iron mass units relative to the spatial oracle.
- The exact committed test and three exact production modules were verified by Git blob hash and run with Node.js v22.16.0 in an isolated scratch project: 2/2 PASS. This is not the full repository package gate.
- The test's PASS means the negative control successfully reproduces the known limitation. It is not an MCC-001 product pass and does not claim a production geometry cut occurred.
- Conclusion: the current binary occupancy + aggregate ledger is rejected as authoritative material-custody truth for MCC-001. Keep useful parts only as bounded donors; no global matter representation is selected yet.

## 7. Two connected product workstreams

Do not make the user wait for a complete matter theory before the planet becomes a place. Equally, do not build a pleasant movement demo whose world can never support material operations.

### Workstream A — Inhabiting a planet in space

The latest source re-entry and focused execution receipt are recorded in [Presence v0 Source Review](PRESENCE_V0_SOURCE_REVIEW_2026-12-11.md). The earlier 22/22 normal-only candidate remains a research comparison, not a global 2° rule: edge/vertex sampling showed resolution-dependent exceedances even on the spherical host. The branch now exposes an additive evidence API through `createTrilinearWorldQuery().sampleBoundaryNormalEvidence(point)`. It returns all 2/4/8 incident-cell one-sided derivatives/normals, gradient-magnitude spread and a non-minimal cap scoped only to the stored trilinear interpolant. The existing `samplePoint()` unresolved status and Presence movement policy are unchanged. Its focused isolated Node.js 22.16.0 suite passes 11/11 on exact Git-blob-matched files. This is a geometric evidence capability, not a contact/character controller or a Play-readiness claim.

The first inhabitable slice must eventually demonstrate:
- a meaningful exterior position and a continuous path into a cave or other interior space;
- a finite player body, reliable contact/support, controllable movement and braking;
- a declared gravity model and clear separation between gravity, contact normal and character orientation;
- curvature, scale, horizon, lighting and environmental cues that make the planet feel like a body in space;
- one stable world identity between Play and Inspect;
- direct links that reconstruct relevant views for agents and reviewers.

The visual/environmental identity is a first-class product requirement, not an indefinitely deferred polish phase. Atmosphere, stars, sound and lighting may never substitute for a coherent world-space and physical foundation.

CAVE-001 and walkable-room-v1 remain replaceable fixtures. Presence v0 remains a rough historical comparator, not a motor to harden.

### Workstream B — Matter continuity

In parallel, prove the smallest material transformation contract through MCC-001:
- extraction changes authoritative world state;
- removed matter has spatial support, quantity, composition and lineage;
- it becomes a movable physical body;
- it can be placed elsewhere without duplication or loss;
- the world can recover the same state after interruption and reload.

Do not begin with a universal material catalogue, general crafting economy, all-phase solver or full planetary simulation.

### Convergence milestone

The first compelling product slice is not merely “a character in a cave” or “a rock moving in a test window.”

It is one continuous place on one planet where the Owner can stand, move, reach a real material region, detach a finite portion, move it, place it, inspect the exact same change, leave, reload and find the result still there.

## 8. Campaign phases and exit gates

**Scheduling clarification:** the phase labels below are evidence gates, not a strict serial queue. W0 is a shared repository/evidence baseline. After it, Workstream A (planetary presence) can begin bounded source review, design and falsification in parallel with Workstream B's W1 (MCC-001 contract and reference review). Workstream B still depends on W1 before its W2 production candidate; Workstream A does not need to wait for W1 or W2 to complete. W4 is where the two tracks must converge on one world identity and revision. The Owner intentionally gave the preceding iteration time to build breadth and momentum before narrowing; preserve that runway without allowing unbounded speculation. Each substantial iteration must leave a falsifier, measured result, correction, decision or capability another agent can use.

### W0 — Re-establish an exact evidence baseline

- Resolve the live branch HEAD and inspect the complete diff since the previous verified package.
- Run exact native test, check and build gates on one exact package.
- Resolve provenance metadata mismatches.
- Revisit the CAVE walkable-room candidate through direct browser routes only after the package gate is clean.
- Keep old Owner and browser receipts scoped to the exact historical artifacts they tested.

**Exit:** one exact source/package identity with native evidence and an accurate browser/Owner evidence boundary. No new product feature is required in W0.

### W1 — Close the semantic contract and independent reference fixture

- Convert the conceptual distinctions in sections 4–5 into a small operation contract.
- Choose the simplest independent analytic/polyhedral specimen for which geometry and per-material quantities can be calculated without production code.
- Define quantity-specific tolerances and topology expectations.
- Have an independent reviewer try to falsify the fixture and proposed authority model before implementation.

**Exit:** a written, reviewable test specification, reference oracle design, explicit alternatives and failure conditions. No production architecture is selected merely by writing the contract.

### W2 — Execute MCC-001 in a bounded core path

- Implement only the minimum source-domain, extraction, detached-body, placement and recovery path needed for the specimen.
- Add adversarial tests before generalizing the API.
- Preserve the reference fixture as a permanent control and keep failing candidates as negative controls.
- Bind every report to exact source/test commits, parameters and oracle version.

**Exit:** MCC-001 passes its declared scope, or produces a documented, reproducible failure that invalidates the candidate design.

### W3 — Develop planetary presence in parallel with the MCC path

- Re-establish the actual visual and physical limitations of the current CAVE profile.
- Design Presence v1 around finite-shape queries and declared gravity/support policy rather than copying Presence v0.
- Make the planetary exterior and local environment legible at use-scale.
- Keep Play and Inspect on the same world identity and revision.

**Exit:** Owner can travel through one continuous exterior/interior place and understand the same world in Inspect. This is a product gate, not a unit-test claim.

### W4 — Converge presence, material interaction and persistence

- Expose MCC-001's material operation through the same world state the player inhabits.
- Integrate the movable material with the world physics/contact path.
- Persist the material operation and destination state.
- Verify reload, duplicate-operation handling, stale revisions and local edit boundaries.

**Exit:** the first inhabitable material slice is Owner-observed and accepted.

### W5 — Construct and expand only from demonstrated needs

After W4:
- use recovered matter in one simple exact construction;
- test support and interface with natural matter;
- activate fracture/deformation only where the product exposes a real requirement;
- extend to granular, fluid and settling states when a transition is required;
- expand sparse storage, adaptive LOD and planetary streaming against measured failures;
- broaden geology and atmosphere without promoting any single local fixture to planet-wide truth.

**Exit:** each added regime has a real consumer, a transition contract and evidence that it preserves the properties it claims to preserve.

## 9. How architecture candidates will be judged

Do not rank candidates by fashion or by how impressive their demo looks. Evaluate them on the same bounded consumer scenarios:
- material balance and composition;
- geometry and topology preservation;
- orientation and partition invariance;
- local edit footprint;
- transitions between dormant, edited, active and settled states;
- persistence and recovery;
- exact-structure interfaces;
- browser runtime cost and memory;
- implementation complexity and debugging cost;
- ability to expose uncertainty rather than invent a result.

Every candidate must have its declared role (authoritative, supporting, control or projection), strongest argument in its favor, strongest known failure mode, smallest useful falsifier and measured trade-offs against at least one alternative.

Sparse Eulerian fields, adaptive Cartesian grids, BCC-like sampling, feature certificates, tetrahedral active regions, particles and MPM remain candidate families. None is promoted to the global foundation by this charter.

## 10. Repository and agent continuity protocol

The repository is the shared memory of the project, not a transcript dump.

For every substantial iteration:

1. Resolve the live branch and commit; never trust a remembered HEAD.
2. Read this charter and the current AI_HANDOFF override before following older roadmaps.
3. Record what was actually inspected, executed and observed. Separate source facts, mathematical inference, tool output and Owner observation.
4. Preserve a minimal reproducible fixture, raw result and exact parameters for every consequential numerical claim.
5. Keep negative controls and failed experiments; do not delete them because a candidate was rejected.
6. Update the campaign evidence and next action in the same iteration as the relevant code/test change.
7. Keep README, AI_HANDOFF, pml-build.json and agent-capabilities.json consistent. Build metadata identifies source; it does not certify execution.
8. Maintain direct URLs and machine-readable capability descriptions where they let agents inspect exact runtime state without Owner-operated clicking.
9. Before asking the Owner to run anything, provide the exact branch/commit, one-step command, expected output and one narrow product question. Do not ask for Owner testing before an independent review rejects obvious defects.
10. Keep each commit coherent. Prefer one meaningful commit over unrelated micro-patches.
11. Do not create branches, dispatch Actions, merge or rewrite history without required authorization.
12. If context is lost, reconstruct current repository truth and challenge this charter's assumptions instead of treating it as unquestionable authority.

A future agent should immediately be able to answer: current HEAD; current campaign and first falsifier; Owner-confirmed requirements; implementation hypotheses; exact execution environment and source; failed/preserved evidence; and the single next operation.

## 11. Immediate next operation

The next technical iteration should close W0 while keeping both tracks alive:

1. Re-resolve the exact branch HEAD and inspect the complete diff from the current source/test checkpoints.
2. Prepare and execute the full exact-package native gate before any Owner-facing package or new runtime implementation.
3. In parallel, continue MCC-001's independent reference review and a separate Presence study of finite-body clearance, support, gravity/up policy and an exterior-to-interior route.
4. Verify walkable-room through direct URLs only when the exact running build is available; preserve source, browser and Owner evidence as separate claims.
5. Do not choose a global matter representation. Compare bounded candidates only after the reference and current implementation baseline have been challenged.
6. Converge only when each path has a measured contract that can operate on the same world identity and revision.

Do not start a universal rewrite. Do not promote CAVE-001, Presence v0, the current grid, the mesh, the ledger or any candidate storage format into a permanent foundation. The campaign earns its architecture through falsifiable material transitions and an inhabited product slice.

---

## 12. Campaign log

### 2026-12-10 — Wave bootstrap

- Recovered the 568-message text export of the current Planet Matter continuation conversation. It is a derived view of the current branch; other raw ZIP branches were not included.
- Rechecked the live working ref: baseline HEAD 32aeaea13c942a7e7db247666b640830f601882f.
- Re-read the current handoff override, Vision Contract, Ontology, Assumption Register, Hypothesis Map, First Playable World Slice and execution roadmap.
- Confirmed walkable-room remains Inspect-only and not browser/Owner accepted.
- Corrected build provenance: the prior test checkpoint was the test-file blob SHA, not a Git commit. The current test-source commit is 32aeaea13c942a7e7db247666b640830f601882f.
- No product source, simulation algorithm or runtime behavior was changed in this bootstrap commit.
- First technical target: W0 + independent MCC-001 reference-design review.

This is a campaign bootstrap, not a product milestone or a claim that the current package passes.


## 13. MCC-001 reference-design checkpoint — 2026-12-10

Design record: [MCC-001 Reference Design v1](MCC_001_REFERENCE_DESIGN_2026-12-10.md).

### New source-level findings

Direct inspection of the exact implementation and tests confirms that the current MAT line is an aggregate ledger experiment, not spatial extraction:

- `OwnershipLedger` stores scalar mass, one aggregate composition map, owner, provenance and a revision counter. A partial transfer subtracts scalar mass and copies the source's aggregate composition to the child. It cannot derive the local composition of a spatially selected fragment.
- `MAT-001` transfers synthetic masses between synthetic batches. It does not bind mass to any geometric region.
- `MAT-002` injects failpoints around in-memory journal/after-state handling and reconstructs from `exportState()`. It does not test a real process crash or durable browser storage.
- `UniformCartesianField` is binary centre-sampled occupancy; it carries no per-material or partial-volume state.
- `PlanetWorldQuery` explicitly returns material identity as unavailable and requires a specimen-reference field, not persistent matter authority.

These are scoped implementations, not necessarily defects in their original experiments. They do prove that MCC-001 cannot be built by simply calling the current ledger after changing a mesh.

### Reference fixture decisions

- Source body: `[-4,4] × [-3,3] × [-2,2]`.
- Two bonded material regions separated by `x + 2y - z = 15/4`.
- Exposed source face at `y=3`.
- Asymmetric rationally rotated parallelepiped cutter, intersecting both the material interface and artificial partition `x=0`.
- Cutter and source intersection produce one composite detached body and an exterior-connected notch.
- Exact rational half-space oracle computes volume, per-material mass/composition, centre of mass and inertia independently.
- Candidate representation remains open; current occupancy+ledger path is a required negative control.

### Review status

This is a source-grounded reference design with an internal adversarial review. It has **not** yet received an independent agent review, and its oracle has not been implemented or executed. No production architecture has been selected.

### Next operation

Fresh exact native baseline gate when the local runtime is reachable; independent review of the MCC-001 fixture and oracle; then test-only oracle implementation before any production candidate.



## 14. MCC-001 executable oracle status — 2026-12-11

This section supersedes the earlier next-operation wording in the 2026-12-10 checkpoint where it says the oracle is not yet implemented. It does not supersede the requirement for independent review or native package verification.

### Test-only reference implementation

- Committed file: `tests/mcc-001-reference-oracle.test.js`.
- Current oracle and complete test-set checkpoint: `a8b32bc3e8df30af67123e99cff2ad10a163f7ff`.
- `pml-build.json` and `agent-capabilities.json` point `sourceTestCheckpoint` at the complete test-set checkpoint `a8b32bc3e8df30af67123e99cff2ad10a163f7ff`; the twelve-case MCC-001 oracle is included in that commit.
- No product/runtime source was modified. The source-code checkpoint remains `50d3c05a08c01d7c1f0086fe359e43b643c15bb6`.
- The oracle uses reduced `BigInt` rationals, oriented half-space constraints, exact Fourier–Motzkin feasibility elimination, exact triple-plane intersections, exact face hulls and tetrahedral moment integration. It is separate from the current field, ownership ledger and production geometry.
- Zero-normal pseudo-planes are rejected. Opposing half-spaces remain distinct. Feasibility is decided before boundedness; the recession cone distinguishes unbounded regions whether or not they have vertices. Lower-dimensional bounded regions have zero volume, while infeasible systems return empty zero-measure regions.
- The rotated cutter is separately checked as bounded and feasible. Extracted plus remaining silicate/iron mass is checked against the source totals.
- The cutter basis is asserted orthonormal with positive determinant; the cut intersects only the exposed `y=3` source face; all six remainder pieces for both materials have positive volume.

### Executed reference cases

The exact committed test file was fetched from the branch and executed in a V8 tool-isolate harness. Only the Node test registration and assert imports were adapted; oracle algorithms and assertions were unchanged.

- Exact source/extracted per-material volumes and masses: PASS.
- Extracted constituent masses and aggregate-ledger negative control: PASS.
- Source-remainder volume, first and second moment conservation: PASS.
- Artificial partition invariance at `x=0`, `x=1/4`, `x=-1/2`, and `x=1`: PASS.
- Fixture-specific remainder connectivity and bonded A/B interface: PASS.
- Rigid destination transform, centre of mass and inertia: PASS.
- Analytic unit-cube and standard-tetrahedron volume/moments: PASS.
- Affine-sheared and translated tetrahedron against analytically transformed moments: PASS.
- Non-simple octahedron with redundant supporting constraints: PASS.
- Non-uniform affine scale/shear/translation: PASS.
- Orientation-reversing affine transformation: PASS.
- Deterministic 64-case rational affine shear/reflection sweep; both integrators matched analytic moments in all 128 comparisons: PASS.
- Surface-flux versus tetrahedral-fan integration across source, extract and all remainder material regions: PASS.
- Positive plane rescaling/order invariance and oriented half-space degeneracy/boundedness: PASS.

**Result: 12/12 harness cases passed.** The added analytic cube/tetrahedron case checks exact volume, first/second moments, centre of mass and inertia against closed-form rational values. A second surface-flux integrator matches the interior tetrahedral-fan integrator exactly across both source materials, both extracted materials and all twelve remainder pieces. It also matches the analytic cube and tetrahedron and preserves moments under artificial x partitions at 0, 1/4, -1/2 and 1. The paths share exact vertex and face reconstruction, so this independently checks integration rather than providing a second geometry kernel. Positive nonuniform constraint scaling and reversed half-space ordering also leave both exact integration paths unchanged. The adversarial extension also checks a non-simple octahedron with four active facets per axial vertex and redundant constraints, non-uniform affine scale/shear/translation (det=6), and an orientation-reversing affine transform (det=-2); both integration paths match exact analytic moments. A further deterministic sweep checks 64 exact rational affine shears/reflections with varied rational translations; both integration paths match analytically transformed moments in all 128 comparisons. The extracted mass is approximately 7.119470831811 for A and 10.878663867872 for B. Assigning the extract the whole-source average composition conserves scalar mass but misattributes approximately 3.293910456976 mass units of silicate and the same amount of iron in the opposite direction.

### Evidence boundary and review debt

This execution is **not** native `node --test`, `npm test`, `npm run check` or `npm run build`. The current repository archive could not be retrieved into the execution container; direct GitHub network access was unavailable. No independent external design review has been completed.

The implementation is therefore an executable reference prototype, not an accepted oracle or production architecture. Its feasibility/boundedness logic has received an internal adversarial correction, but not an independent external review. The exact fixture's connectivity result must not be generalized into a topology guarantee for candidate representations. The perfect-bond assumption remains part of the fixture, not a physical law for all materials.

### Current next operation

1. Obtain the exact current branch checkout and run native `npm test`, `npm run check` and `npm run build` with HEAD and Node version recorded.
2. Have an independent reviewer attempt to falsify the fixture and oracle, especially boundedness, degeneracies, hull construction, moment formulas, adjacency and material assumptions.
3. Apply corrections and repeat the native Node test.
4. Treat the current binary occupancy + aggregate ledger as the measured negative control documented in section 6.5. After the native package gate and independent review, compare at least two bounded candidate representations against the oracle and negative control.

Do not use the 8/8 V8 harness result as a substitute for any of these gates.

## 15. Existing subsystem donor audit and authority negative controls — 2026-12-11

The source-grounded reuse audit is recorded in **[PML Existing Subsystem Donor Audit](PML_EXISTING_SUBSYSTEM_DONOR_AUDIT_2026-12-11.md)**.

It confirms useful donors already exist for semantic feature identity, analytic primitive geometry, global-lattice scalar sampling, chunk boundaries, revision tickets and partial publication. None currently supplies spatial material authority.

Three more current implementation defects are now executable negative controls:

- The ownership recovery path can overwrite one of two concurrent transfer intents while marking both committed.
- A rejected multi-origin revision commit can still mutate earlier valid chunk revisions.
- Full chunk publication can report pass while accepting a valid snapshot from a different, larger grid; its eight-hex-digit FNV-1a fingerprints also have actual collisions.

The committed tests are `tests/ownership-recovery-concurrency-negative-control.test.js` (1/1 V8 harness case) and `tests/current-spatial-publication-negative-controls.test.js` (3/3 V8 harness cases). The cases intentionally pass by reproducing the current behavior, not by accepting it. Exact source blobs and receipts are recorded in `agent-capabilities.json`.

**Decision:** these modules are bounded donors only until their invariants are redesigned and independently verified. Do not select or compose them as authoritative world transaction, publication or material identity services unchanged.

