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

This is the central current conclusion: the adaptive transition volume survived better than the scalar-only visible-surface model.

## Interaction and delivery review

The first PR #14 delivery incorrectly claimed auto-recompute and `R` reset as working based on source inspection, unit tests, and a green static build. The user opened the familiar `transition-slab.html`, which was still the old manual-Run control. The current stress page also ignored keyboard shortcuts while a form field retained focus, and its `R` behavior did not match the visible reset label.

The full root-cause and falsification history are frozen in `docs/23_INTERACTION_DELIVERY_REVIEW.md`.

Corrected contract:

- `transition-slab.html` is the familiar canonical route and redirects to `transition-stress.html`;
- `transition-slab-control.html` explicitly preserves the archived PR #13 manual-Run control;
- the current page visibly identifies itself as `CURRENT`;
- verified UI revision: `pr14-ui-review-2`;
- no `Run` button exists on the current page;
- parameter changes recompute automatically;
- `R` resets scene, mode, parameters, LOD position, and camera even while an input owns focus;
- evidence-layer visibility is preserved;
- favicon, versioned assets, page identity, reset scope, completed-run count, last action, result signature, and runtime errors are observable;
- CI has separate parallel `core-evidence` and `rendered-interaction` jobs.

Browser evidence for `pr14-ui-review-2`:

- familiar route resolved to the current page;
- initial run completed with run count 1;
- LOD offset changed from 0 to 2 without a Run button and completed run 2 with a changed signature;
- `R` from a focused numeric input restored split 0, phase X 0, scene `plane-cut`, mode `transition-slab`, and completed run 3;
- browser runtime errors: 0;
- browser warnings/errors: 0;
- rendered screenshot: 1600×900 and manually inspected for overlay collisions.

Status vocabulary is mandatory:

- `implemented` — source exists;
- `core-verified` — deterministic/unit evidence passes;
- `browser-verified` — rendered browser completed the interaction flow;
- `user-verified` — the user confirmed it in their own environment.

Current PR #14 interaction status is `browser-verified`, not yet `user-verified`. Never present implemented/core-verified work as browser-verified or user-verified.

## Candidate ranking

- semantic matter contract: leading;
- procedural base plus sparse versioned operations: leading static-world direction;
- hidden Cartesian narrow-band field: serious bounded natural-surface candidate;
- finite tetrahedral 2:1 transition slab: leading smooth adaptive-transition candidate;
- persistent sharp-feature certificate / Hermite constraint: next fundamental representation candidate;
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

- `transition-slab.html` and `transition-stress.html` open the current movable-LOD stress lab.
- `transition-slab-control.html` is the archived smooth positive control.
- `index.html` is the main research instrument.

Future phases must preserve this experimental visibility. Parameters should recompute automatically when feasible. Diagnostic colors must correspond to measured evidence rather than decoration. User-observable behavior requires rendered-browser evidence before delivery claims.

## Current limitations

- one planar x-oriented 2:1 transition family only;
- no octree edge or corner meetings;
- no persistent sharp-feature or Hermite constraints;
- no material-composition, mass, physics, or collision transition contract;
- no narrow-band reinitialization after long edit histories;
- no dynamic refinement transaction or persisted transition snapshot;
- sharp features are diagnosed but not repaired;
- heavy formal suites remain synchronous;
- browser automation currently covers one 1600×900 desktop Chrome viewport;
- pointer orbit, wheel zoom, mobile layout, and independent pixel-diff camera restoration are not yet automated;
- the user's Windows browser remains a distinct environment until user verification.

## Immediate order

1. retain both PR #14 gates and obtain user verification of `pr14-ui-review-2` without overstating it beforehand;
2. define the smallest persistent feature certificate for one plane and one two-plane crease;
3. compare a scalar-only control against Hermite/feature-constrained reconstruction in full-fine and transition regions;
4. require exact feature identity, topology, deterministic ownership, chunk/LOD publication, and explicit destruction/degradation rules;
5. only after that rotate the transition orientation and test LOD edge/corner meetings;
6. extend materials, collision, and dynamic refinement only when these representation gates survive.

## Agent mode

Lead autonomously and prioritize representation knowledge plus user-observable experiments over infrastructure growth. Raw fields, cells, transition volumes, feature constraints, topology, ownership, local tangent error, interaction evidence, and failure cases remain visible.
