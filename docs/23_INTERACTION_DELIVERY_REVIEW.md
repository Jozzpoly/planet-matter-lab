# Critical Interaction and Delivery Review

## Trigger

The first user-observable claims for PR #14 were false in the environment the user actually opened:

- changing controls still required clicking `Run`;
- pressing `R` did not reset the experiment.

The immediate symptom was real. The failure was not classified as user error.

## Root-cause chain

### 1. The current instrument did not own the familiar route

The new auto-recompute implementation lived in `transition-stress.html`, while the previously used `transition-slab.html` remained a visually similar manual-Run page. Nothing in the familiar route forced or strongly guided the user into the new instrument.

The project therefore had two pages with nearly identical visual identity and incompatible interaction contracts.

### 2. The keyboard contract contradicted the delivery claim

In the stress page, the original `keydown` handler returned immediately whenever an input or select retained focus. After editing a parameter, `R`, `[` and `]` could silently do nothing until the canvas or another non-editable element was focused.

Additionally, `R` reset only the camera even though the visible control was named `Reset all`. The shortcut and button did not represent the same operation.

### 3. Cache and page identity were not observable

The page exposed no build marker or strong current/archived identity. Static module URLs were unchanged between revisions, making stale browser resources harder to distinguish from current code.

### 4. CI validated the wrong layer

The CI pipeline verified:

- JavaScript syntax;
- numerical unit tests;
- deterministic evidence regeneration;
- static build completion.

It never:

- launched a browser;
- opened the route the user already knew;
- changed a visible control;
- waited for automatic recomputation;
- pressed `R` while a field retained focus;
- inspected console errors;
- captured rendered evidence.

A green build was therefore incorrectly treated as proof of working interaction.

### 5. Delivery language exceeded evidence

The implementation was described as complete before rendered validation. The correct statement at that point would have been: `implemented and core-tested; rendered interaction not yet verified`.

## Corrections

### Canonical route ownership

- `transition-slab.html` now redirects to the current `transition-stress.html` instrument.
- The PR #13 smooth positive control remains available explicitly as `transition-slab-control.html`.
- The current page visibly identifies itself as `CURRENT`.

### One reset contract

- The visible button and `R` now both reset parameters, mode, scene, split position, and camera.
- `R` is handled during event capture and works even while an input or select owns focus.
- The interaction source is published as browser-readable evidence.

### Cache and identity evidence

- The current HTML carries a build marker.
- CSS and JavaScript module URLs carry a revision query.
- The DOM publishes page identity, interaction-contract version, completed-run count, last action, last run signature, and runtime error state.

These values are diagnostic evidence, not authoritative scientific state.

### Rendered Chromium gate

The dependency-free Chromium smoke must:

1. open `transition-slab.html`;
2. verify redirect to `transition-stress.html`;
3. verify current page identity and absence of a `Run` button;
4. wait for the initial completed run;
5. change LOD offset from `0` to `2` without clicking a button;
6. require a new completed run and changed result signature;
7. focus a numeric field and press `R`;
8. require all default values to return and another completed run;
9. reject browser console errors, runtime exceptions, and warning-level log entries;
10. capture a 1600×900 screenshot and JSON interaction report.

The build is not considered browser-verified unless this gate passes.

## Status vocabulary

Future work uses four distinct states:

- `implemented` — source code exists;
- `core-verified` — deterministic/unit evidence passes;
- `browser-verified` — a rendered browser completed the target interaction flow;
- `user-verified` — the user confirmed the behavior in their environment.

`Implemented` and `core-verified` must never be presented as equivalent to `browser-verified` or `user-verified`.

## Scope decision

The review intentionally does not modify:

- transition-cell topology;
- scalar sampling;
- sharp-feature metrics;
- canonical stress evidence;
- the 36-scenario research sweep.

The defect was in route ownership, interaction semantics, browser verification, and delivery discipline. Scientific evidence remains isolated from the UI correction.

## Remaining risks

Even after the Chromium gate passes:

- only one desktop Chromium viewport is automated;
- pointer orbit and wheel zoom are not yet exercised by the smoke;
- mobile layout is not browser-verified;
- the user environment may still differ from the CI browser;
- the current stress computation is synchronous and can temporarily block the UI at high resolution.

These limitations must remain explicit until separately tested.
