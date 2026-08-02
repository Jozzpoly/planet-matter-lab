# AI Project Memory — Planet Matter Lab

## Identity and confirmed vision

Planet Matter Lab researches globally curved, adaptive, editable planetary matter. It is not Minecraft on a sphere. A voxel is not assumed to be a visible cube, fixed-size cell, or permanent authoritative unit.

The confirmed direction requires one real planet in global 3D space, true volumetric editing, smooth and sharp natural forms, exact independent structures, no detectable seams, sparse/adaptive planetary scale, and rebuildable render/collision projections rather than mesh authority.

## Leading architecture

Use a semantic matter contract above bounded numerical representations. Exactly one representation owns each matter portion. Transitions are explicit, versioned, recoverable transactions.

A hidden Cartesian narrow-band scalar field remains a serious bounded candidate for natural surface storage. A finite tetrahedral 2:1 transition slab is the leading smooth adaptive-transition candidate. Scalar samples alone are no longer considered sufficient for persistent technical planes, creases, corners, or construction interfaces.

GitHub is authoritative. Git Diff Patcher Bridge / GDP is permanently prohibited.

## Research chain

PRs #1–#10 establish method, analytic controls, Cartesian truth, reconstruction, topology limits, independent chunks, bounded publication, scalar locality, and revision correctness.

PR #11 freezes naive 2:1 extraction as a negative baseline. PR #12 rejects planar cover and refinement retreat. PR #13 introduces the first finite transition volume and smooth hands-on playground. PR #14 moves the LOD boundary through exact plane and wedge features, separates transition validity from sharp-feature fidelity, and adds the first browser-verified interaction-delivery contract.

PR #15 is Foundation Grounding v0. It pauses representation expansion and establishes explicit ownership of draft configuration, validation, committed run, scientific evidence, and view state.

## Established evidence

### Geometry and topology

Visible cube geometry is rejected. Smooth extraction from a hidden field is accurate but ordinary Marching Tetrahedra erodes sharp features. Closed/manifold validity is not semantic topology; thin matter requires explicit feature-size guarantees.

### Uniform chunk correctness

Integer global addressing, half-open ownership, inclusive boundary values, dependency-scoped publication, narrow-band affected sets, per-chunk revisions, receive-time validation, and content-signed snapshot v2 form the deterministic uniform reference. Generic streaming expansion is paused.

### Failed adaptive controls

Fine `h` and coarse `2h` grids can agree at every shared sample while independent extraction produces two open components and 176–356 boundary edges.

A planar zipper closes visible edges but passes complete topology only 5/8 times and has 88.321–90 degree mean bridge-normal error. Refinement retreat closes only after the coarse side stops representing the surface.

### Finite transition slab

One coarse-cell layer is removed and owned by explicit transition cells. Each transition cell has:

- a fine-compatible 3×3 exit;
- a coarse-compatible four-corner exit;
- four canonical side pentagons;
- a closed 22-triangle boundary;
- 22 positive tetrahedra that partition the cell exactly.

First battery: sphere, through-tunnel, shell, and two disconnected spheres; resolutions 24/32/40/48; aligned and shifted phases.

- expected topology: 32/32;
- exact fine exit: 32/32;
- exact coarse exit: 32/32;
- duplicate-free: 32/32;
- cell-order deterministic: 32/32;
- maximum sphere area error: about 0.8064%;
- maximum sphere volume error: about 1.5496%;
- maximum transition mean normal error: about 2.7581 degrees;
- maximum transition truth distance: about 0.3374 fine cells.

This remains `pass-with-bounded-scope`, not a final representation decision.

### Movable LOD sharp-feature stress

The transition plane is moved by complete coarse-cell increments and intersected with exact plane-cut and rotated-wedge scenes. Formal battery: resolutions 24/32/40, two grid phases, split offsets -2/0/+2; 36 scenarios.

- exact fine and coarse exits: 36/36;
- duplicate-free: 36/36;
- visible sharp-feature loss above a 7.5-degree normal contract: 36/36;
- expected topology: 35/36;
- maximum failing feature-area fraction: about 32.7652%;
- maximum local feature-normal error: about 94.1100 degrees.

The one topology failure has 3 boundary edges and 2 components. The same exact failure appears in the full-fine control, while both transition exits remain exact. It is classified as a shared scalar-only extraction failure at a sharp intersection, not a transition-exit failure.

The adaptive transition volume survived better than the scalar-only visible-surface model.

## Interaction and delivery review

The first PR #14 delivery incorrectly claimed auto-recompute and `R` reset as working based on source inspection, unit tests, and a green static build. The user opened the familiar `transition-slab.html`, which was still the old manual-Run control. The current stress page also ignored keyboard shortcuts while a form field retained focus, and its `R` behavior did not match the visible reset label.

The full root-cause and falsification history are frozen in `docs/23_INTERACTION_DELIVERY_REVIEW.md`.

Corrected PR #14 contract:

- `transition-slab.html` redirects to `transition-stress.html`;
- `transition-slab-control.html` preserves the archived PR #13 control;
- the current page identifies itself as `CURRENT`;
- no `Run` button exists on the current page;
- parameter changes recompute automatically;
- `R` resets scene, mode, parameters, LOD position, and camera even while an input owns focus;
- CI has separate numerical and rendered-interaction jobs.

Status vocabulary is mandatory:

- `implemented` — source exists;
- `core-verified` — deterministic/unit evidence passes;
- `browser-verified` — rendered browser completed the interaction flow;
- `user-verified` — the user confirmed it in their own environment.

Never present implemented/core-verified work as browser-verified or user-verified.

## Foundation Grounding v0

### Trigger

The user tested PR #14 and confirmed that more controls updated, but screenshots showed a deeper problem:

- invalid phase, radius, and cut drafts coexisted with an older visible mesh;
- an error described the current draft while metrics described a previous run;
- one verdict mixed execution, topology, transition exits, and feature fidelity;
- mode-irrelevant controls remained active;
- native HTML validation disagreed with scientific validation.

### Central state contract

Foundation Grounding separates:

1. draft configuration;
2. validation errors and research warnings;
3. queued/computing work;
4. immutable committed run;
5. scientific result/evidence;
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

A committed run owns:

- run sequence;
- deterministic configuration hash;
- canonical applied configuration;
- subject role;
- warnings;
- duration;
- scientific result.

An invalid draft cannot replace it. The viewport may retain the last valid result only with the explicit frozen label.

### Canonical parameter schema

One module owns defaults, domains, units, native steps, applicability, dynamic LOD bounds, mode roles, hard errors, research warnings, applied-config projection, and stable hash.

Applied identity excludes irrelevant values. Examples:

- full-fine does not include LOD split;
- smooth sphere does not include plane/wedge parameters.

Dynamic split bounds:

- resolution 24 → `[-5, 4]`;
- resolution 32 → `[-7, 6]`;
- resolution 40 → `[-9, 8]`;
- resolution 48 → `[-11, 10]`.

### Independent status dimensions

The UI reports separately:

- subject role: reference control / negative control / candidate;
- topology;
- transition-interface exits;
- feature fidelity;
- session integrity.

No single verdict may collapse these meanings.

### View isolation

Layer visibility, orbit, zoom, and camera reset use a monotonic view revision and do not increment scientific run count or change applied hash.

Export is bound to the committed run, never the current draft.

### Passive test instrumentation

`GroundingEvidenceObserver.js` only observes identity and runtime errors. It cannot reset, click, edit, or implement product behavior.

### Browser matrix

The rendered matrix covers:

- initial committed identity;
- invalid phase `5` frozen against prior run;
- phase recovery;
- invalid radius `55` frozen against prior run;
- radius recovery;
- dynamic LOD range at resolution 48;
- modes `1/2/3` and applicability;
- layer toggle isolation;
- native orbit isolation;
- native wheel zoom isolation;
- `R` reset from focused numeric field through production code;
- committed export identity;
- clean console/runtime;
- screenshot at 1720×980.

The successful matrix completed with:

- committed runs: 8;
- final applied hash: `f79cc4dc`;
- view revisions: 4;
- browser errors/warnings: 0.

### Falsification findings

The grounding gate found and caused correction of:

- pointer-only drag assumptions;
- two independent view counters that could publish the same revision;
- transient navigation-context brittleness in the runner;
- valid phase `0` marked native-invalid because `min=-0.49, step=0.05` excluded zero;
- pitch default `13°` marked native-invalid because the old `2.5°` step lattice excluded it.

The final schema uses phase step `0.01` and pitch step `1°`. Unit tests require numeric defaults to lie on their native `min + n·step` lattice.

### Grounding verification

On the code head before outcome-only documentation updates:

- syntax-checked modules: 134;
- tests: 138/138;
- all historical evidence regenerated byte-identically;
- old Transition Stress browser smoke passed;
- new Foundation Grounding browser matrix passed;
- final screenshot was manually reviewed.

Outcome details are in `docs/25_FOUNDATION_GROUNDING_OUTCOME.md`.

Current grounding status remains `browser-verified`, not `user-verified`.

## Candidate ranking

- semantic matter contract: leading;
- procedural base plus sparse versioned operations: leading static-world direction;
- hidden Cartesian narrow-band field: serious bounded natural-surface candidate;
- finite tetrahedral 2:1 transition slab: leading smooth adaptive-transition candidate;
- Foundation Grounding state contract: required research infrastructure;
- persistent sharp-feature certificate / Hermite constraint: next fundamental representation candidate, blocked until grounding is user-verified;
- exact global SDF storage for local editing: demoted;
- visible cube geometry: rejected;
- smooth rebuildable reconstruction: retained;
- independent fine/coarse extraction: rejected;
- planar zipper/skirt: rejected as semantic solution, retained negative control;
- refinement retreat: rejected for active surfaces;
- ordinary scalar-only Marching Tetrahedra for exact sharp/topology features: insufficient;
- BCC: deferred until adaptive Cartesian candidates face the same battery;
- exact engineered structures: required separate representation, potentially sharing persistent feature constraints at terrain contact.

## Hands-on workflow

The user explicitly wants to inspect and experiment with results as soon as they are coherent.

- `foundation-grounding.html` is the current grounding instrument under review;
- `transition-slab.html` and `transition-stress.html` are the prior movable-LOD stress lab;
- `transition-slab-control.html` is the archived smooth positive control;
- `index.html` is the main research instrument.

Future phases must preserve experimental visibility. Diagnostic colors must correspond to measured evidence. User-observable behavior requires rendered-browser evidence before delivery claims.

## Current limitations

- Foundation Grounding is not yet user-verified on Windows;
- one planar x-oriented 2:1 transition family only;
- no octree edge or corner meetings;
- no persistent sharp-feature or Hermite constraints;
- no material-composition, mass, physics, or collision transition contract;
- no narrow-band reinitialization after long edit histories;
- no dynamic refinement transaction or persisted transition snapshot;
- sharp features are diagnosed but not repaired;
- heavy formal suites remain synchronous;
- browser automation covers one desktop Chrome viewport;
- mobile layout and independent pixel-diff camera restoration are not verified.

## Immediate order

1. complete final documentation-head CI for Foundation Grounding v0;
2. deliver the exact branch/head and obtain user verification of draft/committed/frozen semantics, applicability, view isolation, reset, and export;
3. do not begin persistent feature implementation until grounding is user-verified;
4. define the smallest persistent feature certificate for one plane and one two-plane crease;
5. compare scalar-only control against feature-constrained reconstruction in full-fine and transition regions;
6. require exact feature identity, topology, deterministic ownership, chunk/LOD publication, and explicit destruction/degradation rules;
7. only then rotate transition orientation and test LOD edge/corner meetings;
8. extend materials, collision, and dynamic refinement only when representation gates survive.

## Agent mode

Lead autonomously and prioritize representation knowledge plus user-observable experiments over infrastructure growth. Raw fields, cells, transition volumes, feature constraints, topology, ownership, local tangent error, session identity, interaction evidence, and failure cases remain visible.
