# AI Project Memory — Planet Matter Lab

> **Session entry point:** read the root [AI_HANDOFF.md](AI_HANDOFF.md) first. This file is accumulated project knowledge, not the live session pointer. The handoff records the current branch/HEAD, active state, Owner-facing delivery requirements and next action.


## Identity and confirmed vision

Planet Matter Lab researches globally curved, adaptive, editable planetary matter. It is not Minecraft on a sphere. A voxel is not assumed to be a visible cube, fixed-size cell, permanent authoritative unit, or world ontology.

The confirmed direction requires:

- one real planet in global 3D space;
- true volumetric editing, including tunnels, caves, overhangs, cuts, and extracted matter;
- smooth natural forms and exact sharp technical forms;
- exact structures represented independently from natural terrain storage;
- no detectable geometric, physical, editing, orientation, LOD, or streaming seams;
- sparse/adaptive planetary scale rather than uniform full-volume storage;
- persistent edits and semantic matter independent from render/collision meshes;
- explicit transitions between static fields, stressed matter, fragments, granular material, fluids, and settled terrain;
- conservation of mass/composition and one authoritative owner for each matter portion.

GitHub is authoritative. Git Diff Patcher Bridge / GDP is permanently prohibited.

## Leading architecture

Use a semantic matter contract above bounded numerical representations. Exactly one representation owns each matter portion. Transitions are explicit, versioned, recoverable transactions.

The leading static-world direction remains:

```text
procedural base
+ semantic material definition
+ sparse persistent edits
+ persistent feature certificates
+ exact structures
+ active material states
```

Render meshes, collision meshes, particles, local grids, fracture graphs, and debug geometry are projections unless an explicit state transition temporarily makes one representation authoritative.

A hidden Cartesian narrow-band scalar field remains a serious bounded candidate for smooth natural surface storage. A finite tetrahedral 2:1 transition slab remains the leading smooth adaptive-transition candidate. Scalar samples alone are insufficient for persistent technical planes, creases, corners, material boundaries, or structure interfaces.

## Research chain

PRs #1–#10 establish the research method, analytic controls, Cartesian truth, reconstruction, topology limits, independent chunks, bounded publication, scalar locality, and revision correctness.

- PR #11 freezes naive 2:1 extraction as a negative baseline.
- PR #12 rejects planar cover and refinement retreat as semantic solutions.
- PR #13 introduces the first finite transition volume and smooth hands-on playground.
- PR #14 moves the LOD boundary through exact plane and wedge features, separates transition validity from feature fidelity, and adds browser-verified interaction delivery.
- PR #15 establishes Foundation Grounding v0, receives Windows user verification, and is merged into `lab/transition-stress-v0` as `f47fbad32a8474d11e21d32d9c7ae893b05842da`.
- PR #16 is the current draft: owned plane/crease feature-certificate foundation.

## Established representation evidence

### Visible Cartesian cubes

Visible exposed cube faces encode a Cartesian `L1` surface metric rather than Euclidean geometry and are rejected as world geometry.

A hidden Cartesian substrate is not rejected merely because its cells are cubic. It remains acceptable only when axis leakage, chunk boundaries, and LOD transitions stay below explicit contracts.

### Smooth surface reconstruction

Marching Tetrahedra reconstructs smooth Euclidean surfaces from a hidden scalar field and converges with resolution. It remains a projection, not world truth.

Ordinary scalar-only extraction erodes or replaces exact planes, creases, corners, and thin technical features. Increasing resolution does not supply stable semantic identity.

### Semantic topology

Closed/manifold validity is not equivalent to semantic topology. Thin shells, cavities, tunnels, disconnected bodies, and authored openings require explicit topology and feature-size guarantees.

### Uniform chunk correctness

Integer global addressing, half-open ownership, inclusive boundary values, dependency-scoped publication, narrow-band affected sets, per-chunk revisions, receive-time validation, and content-signed snapshot v2 form the deterministic uniform reference.

Generic streaming expansion remains paused until adaptive representation gates preserve these contracts.

### Failed adaptive controls

Fine `h` and coarse `2h` grids can agree at every shared scalar sample while independent extraction produces two open components and 176–356 boundary edges.

A planar zipper can hide the visible gap but passes complete topology only 5/8 times and has approximately 88.321–90 degree mean bridge-normal error.

Refinement retreat closes only after the coarse representation stops participating in the active surface. It is not a local active-surface transition mechanism.

### Finite transition slab

One coarse-cell layer is removed and owned by explicit transition cells. Each transition cell has:

- a fine-compatible 3×3 exit;
- a coarse-compatible four-corner exit;
- four canonical side pentagons;
- a closed 22-triangle boundary;
- 22 positive tetrahedra partitioning the cell exactly.

First battery: sphere, through-tunnel, shell, and two disconnected spheres; resolutions 24/32/40/48; aligned and shifted phases.

- expected topology: `32/32`;
- exact fine exit: `32/32`;
- exact coarse exit: `32/32`;
- duplicate-free: `32/32`;
- cell-order deterministic: `32/32`;
- maximum sphere area error: about `0.8064%`;
- maximum sphere volume error: about `1.5496%`;
- maximum transition mean normal error: about `2.7581°`;
- maximum transition truth distance: about `0.3374` fine cells.

This remains `pass-with-bounded-scope`, not a final representation decision.

### Movable LOD sharp-feature stress

The transition plane moves by complete coarse-cell increments and intersects exact plane-cut and rotated-wedge scenes. Formal battery: resolutions 24/32/40, two grid phases, split offsets -2/0/+2; 36 scenarios.

- exact fine and coarse exits: `36/36`;
- duplicate-free: `36/36`;
- visible feature loss above a 7.5-degree normal contract: `36/36`;
- expected topology: `35/36`;
- maximum failing feature-area fraction: about `32.7652%`;
- maximum local feature-normal error: about `94.1100°`.

The only topology failure has 3 boundary edges and 2 components. The same exact failure appears in the full-fine control while transition exits remain exact. It is classified as a shared scalar-only extraction failure at an exact sharp intersection, not a transition-exit failure.

The adaptive transition volume survived better than the scalar-only visible-surface model.

## Foundation Grounding v0

### Trigger

PR #14 screenshots showed that invalid drafts could coexist with an older visible mesh while UI labels and metrics lacked explicit ownership. Test instrumentation also implemented part of production reset behavior.

### Contract

Foundation Grounding separates:

1. draft configuration;
2. hard validation errors and research warnings;
3. queued/computing work;
4. immutable committed run;
5. scientific evidence;
6. view state.

Session state machine:

```text
boot
  -> editing-valid | editing-invalid
  -> queued
  -> computing
  -> committed
  -> error
```

A committed run owns run sequence, deterministic applied hash, canonical configuration, role, warnings, duration, and result.

An invalid draft cannot replace committed evidence. The previous result may remain visible only as an explicitly frozen last valid run.

Layer visibility, orbit, zoom, and camera reset use a separate monotonic view revision and do not increment scientific run count or change applied hash.

Export is bound to the committed run, never the current draft.

Test instrumentation is passive and cannot implement product behavior.

### Verification

Final PR #15 head: `f029b330b09a593356740d914fc769829dba40a2`.

- syntax-checked modules: 134;
- tests: `138/138`;
- all historical evidence regenerated byte-identically;
- previous stress-lab browser smoke passed;
- Foundation Grounding browser matrix passed;
- screenshot manually reviewed;
- central draft/committed/frozen contract user-verified on Windows on 2026-08-03.

The user screenshot directly verified:

- `radius = 55` classified as invalid draft;
- viewport/evidence retained committed run 30;
- draft and applied hashes remained distinct;
- frozen-evidence banner remained visible;
- prior topology and transition metrics were not relabelled as results of the invalid draft.

Scope remains explicit: mobile layout and every possible interaction combination are not covered by that user-verification claim.

PR #15 is merged. Foundation Grounding is mandatory infrastructure for all later hands-on experiments.

## Feature Certificate Foundation v0

### Central distinction

The project now distinguishes four things that must not be collapsed:

1. a Hermite point-normal sample on a sampled edge;
2. a local point-normal bundle or QEF input;
3. an exact analytic plane/half-space;
4. a persistent semantic feature certificate with ownership, IDs, incidence, support, revision, and lifecycle.

Hermite samples can improve a local vertex solve but cannot alone guarantee persistent wall identity, two-surface adjacency, crease existence, LOD continuity, or edit lifecycle.

### Certificate v0 authority

A certificate owns:

- stable certificate ID;
- revision;
- kind: plane or two-plane crease;
- owner operation ID;
- host field ID;
- host surface ID;
- intersection composition;
- finite conservative query AABB;
- one or two normalized negative material half-spaces;
- stable feature-surface IDs;
- stable derived host-boundary incidence IDs;
- for a crease, exact canonical intersection line and stable crease ID;
- deterministic content signature.

For plane `P=(n,d)`, material satisfies:

```text
||n|| = 1
P(x) = n·x - d
P(x) <= 0
```

Plane sign is semantic because it determines material side.

For two non-parallel planes, the crease line is derived analytically. Direction is the canonicalized normalized cross product. Anchor is the point on the line closest to the coordinate origin, not an arbitrary mesh point.

Near-parallel planes are rejected.

### Query support

The query AABB is only a conservative spatial index. Its faces are not authored feature geometry and must never be emitted as clipping surfaces.

Exact finite feature patches still require arbitration with the host field/surface.

### Derived cell evidence

An overlapping cell can derive:

- exact plane-edge point/normal/surface-ID samples;
- exact crease-in-cell evidence containing crease ID, surface IDs, canonical anchor, and direction;
- certificate ID and content signature.

These records are disposable projections. They do not own the feature.

### Foundation battery

- feature kinds: plane and two-plane crease;
- transforms: identity, shifted 37-degree rotation, shifted compound rotation;
- resolutions: 8, 16, 24;
- grid phases: aligned and shifted;
- monolithic and reversed chunk-arrival derivation;
- scenarios: 36.

Current frozen result:

- complete pass: `36/36`;
- exact primitive equations: `36/36`;
- stable IDs: `36/36`;
- partition-order independence: `36/36`;
- explicit adjacency retained: `36/36`;
- one certificate signature across LOD and phase: pass;
- maximum plane-equation error: about `7.77e-16`;
- maximum unit-normal error: about `2.22e-16`;
- maximum crease-equation error: about `2.22e-16`;
- crease-containing cells without any point sample exactly on the crease: `320`.

The last result is central negative evidence: crease identity cannot depend on a lucky sampled-edge intersection. Surface adjacency must exist above sampling.

Candidate assessment:

```text
data-contract-pass-extractor-unproven
```

Reproducible evidence:

- `docs/26_FEATURE_CERTIFICATE_FOUNDATION.md`;
- `results/FEATURE_CERTIFICATE_FOUNDATION_V0.md`;
- `results/feature-certificate-foundation-v0.canonical.json`.

### Explicitly unproven

- feature-preserving visible mesh extraction;
- exact finite patch clipping against the curved host surface;
- QEF or Dual Contouring stability/connectivity;
- preservation of transition-slab fine/coarse exits by a constrained extractor;
- full dependency-scoped certificate publication and revisions;
- crash recovery for certificate lifecycle changes;
- destruction, splitting, merging, degradation, or baking;
- material, collision, load-transfer, and exact-structure contact semantics;
- LOD edge/corner meetings;
- curved persistent feature primitives.

## Candidate ranking

- semantic matter contract: leading;
- procedural base plus sparse versioned operations: leading static-world direction;
- Foundation Grounding state contract: mandatory and merged;
- hidden Cartesian narrow-band field: serious bounded smooth-surface candidate;
- finite tetrahedral 2:1 transition slab: leading smooth adaptive-transition candidate;
- owned plane/crease feature certificate: data-contract pass, visible extractor unproven;
- exact engineered structures: required separate representation, potentially sharing feature constraints at terrain contact;
- exact global SDF storage for local editing: demoted;
- visible cube geometry: rejected;
- independent fine/coarse extraction: rejected;
- planar zipper/skirt: rejected as semantic solution, retained negative control;
- refinement retreat: rejected for active surfaces;
- ordinary scalar-only Marching Tetrahedra for exact sharp features: insufficient;
- Hermite samples without persistent IDs/incidence: insufficient as feature authority;
- BCC: deferred until adaptive Cartesian candidates face the same battery.

## Current branch and PR

- base: `lab/transition-stress-v0` at merged Foundation Grounding state;
- current branch: `feature/plane-crease-certificate-v0`;
- current draft PR: #16, `Feature certificate foundation: owned plane and crease identity v0`.

PR #16 must remain draft until its full repository CI and the next projection gate are honestly classified.

## Immediate order

1. require repository CI to reproduce the feature-certificate canonical evidence exactly;
2. preserve Foundation Grounding and previous browser gates without regression;
3. build one common scene with the same authoritative certificate projected through:
   - scalar-only Marching Tetrahedra control;
   - feature-constrained candidate;
4. make raw certificate surfaces, IDs, incidence, derived samples, crease evidence, and final triangles visible;
5. require exact plane/crease geometry, expected topology, deterministic identity, bounded support, and no hidden AABB clipping;
6. integrate the constrained candidate with full-fine first, then the transition slab;
7. preserve exact fine/coarse exits and repeat rotations, phases, LOD movement, and partition publication;
8. define certificate destruction/degradation only after static projection survives;
9. defer materials, collision, and structure contact until feature lifecycle and ownership are stable.

## Agent mode

Lead autonomously and prioritize representation knowledge plus user-observable experiments over infrastructure growth. Raw fields, cells, transition volumes, feature certificates, IDs, incidence, Hermite samples, topology, ownership, local error, session identity, interaction evidence, and failure cases remain visible.

Never promote a data-contract pass to a mesh, physics, or world-representation pass without the corresponding evidence.
