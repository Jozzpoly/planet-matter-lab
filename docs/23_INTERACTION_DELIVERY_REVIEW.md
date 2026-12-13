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

The page exposed no build marker or strong current/archived identity. Static module URLs were unchanged between revisions, making stale browser resources hard to distinguish from current code.

### 4. CI validated the wrong layer

The pipeline verified syntax, numerical unit tests, deterministic evidence regeneration, and static build completion. It never launched a browser, opened the familiar route, changed a control, waited for recomputation, pressed `R` while a field retained focus, audited the console, or captured rendered evidence.

A green build was therefore incorrectly treated as proof of working interaction.

### 5. Delivery language exceeded evidence

The implementation was described as complete before rendered validation. The correct statement at that point was: `implemented and core-verified; rendered interaction not yet verified`.

## Corrections

### Canonical route ownership

- `transition-slab.html` now redirects to the current `transition-stress.html` instrument.
- The PR #13 smooth positive control remains available explicitly as `transition-slab-control.html`.
- The current page visibly identifies itself as `CURRENT`.
- The old and current interaction contracts can no longer be mistaken for the same page.

### One explicit reset contract

- The visible control is named `Reset experiment`.
- The button and `R` reset scene, comparison mode, numerical parameters, LOD position, and camera.
- Diagnostic evidence-layer visibility is intentionally preserved and is not implied by the reset label.
- `R` is handled during event capture and works while an input or select owns focus.
- The interaction source is published as browser-readable evidence.

### Cache and identity evidence

- The verified UI revision is `pr14-ui-review-2`.
- CSS and JavaScript module URLs carry that revision.
- The current HTML carries the same build marker.
- All public pages declare an explicit favicon, and the build publishes it.
- The DOM publishes page identity, interaction-contract version, reset scope, completed-run count, last action, last run signature, and runtime error state.

These values are diagnostic evidence, not authoritative scientific state.

### Fast rendered Chromium gate

CI now has two parallel jobs:

- `core-evidence` — numerical tests, deterministic reports, and build;
- `rendered-interaction` — syntax, build, Chromium interaction flow, screenshot, and JSON evidence.

A UI regression therefore fails quickly rather than waiting for the complete numerical battery.

The dependency-free Chromium smoke must:

1. open `transition-slab.html`;
2. verify redirect to `transition-stress.html`;
3. require build `pr14-ui-review-2` and the current page identity;
4. verify absence of a `Run` button;
5. wait for the initial completed run;
6. change LOD offset from `0` to `2` without clicking a button;
7. require a second completed run and changed result signature;
8. focus a numeric field and press `R`;
9. require defaults to return and a third completed run;
10. reject browser console errors, runtime exceptions, and warning-level log entries;
11. capture a 1600×900 screenshot and JSON interaction report.

## Falsification history of the new gate

The browser gate was not accepted merely because it existed.

### Attempt 1 — correctly failed the product

The full interaction flow completed, but the console audit detected a real `404` for `/favicon.ico`. The test remained red. The product was corrected by adding and publishing an explicit SVG favicon; the console filter was not weakened.

### Attempt 2 — correctly failed the test harness

The old route redirected while CDP was evaluating the previous document. Chrome returned `Inspected target navigated or closed`. The runner was corrected to retry only recognized transient navigation-context failures. Other CDP failures remain fatal, and timeouts remain hard failures.

### Attempt 3 — interaction pass, visual review failure

The browser flow passed and produced evidence, but manual inspection of the screenshot showed the diagnostic message colliding with canvas telemetry and the legend competing with lower debug text. The overlay hierarchy was corrected rather than declaring the page finished.

### Attempt 4 — browser-verified

The final `pr14-ui-review-2` run reports:

- familiar route resolved to the current stress lab;
- initial completed runs: `1`;
- LOD change produced completed run `2` and a different evidence signature;
- keyboard reset from a focused numeric field produced completed run `3`;
- restored values: split `0`, phase X `0`, scene `plane-cut`, mode `transition-slab`;
- keyboard reset source: `reset-keyboard`;
- runtime errors: none;
- browser errors or warnings: `0`;
- screenshot size: `1600×900`.

The final screenshot was inspected after generation. The diagnostic panel, canvas telemetry, legend, side controls, and live evidence are readable without the previously observed overlay collision.

## Status vocabulary

Future work uses four distinct states:

- `implemented` — source code exists;
- `core-verified` — deterministic/unit evidence passes;
- `browser-verified` — a rendered browser completed the target interaction flow;
- `user-verified` — the user confirmed the behavior in their environment.

`Implemented` and `core-verified` must never be presented as equivalent to `browser-verified` or `user-verified`.

Current PR #14 interaction status: **browser-verified, not yet user-verified**.

## Scope decision

The review intentionally did not modify:

- transition-cell topology;
- scalar sampling;
- sharp-feature metrics;
- canonical stress evidence;
- the 36-scenario research sweep.

The defect was in route ownership, interaction semantics, cache identity, browser verification, visual delivery, and delivery discipline. Scientific evidence remains isolated from the UI correction.

## Remaining risks

- only one desktop Chromium viewport is automated;
- pointer orbit and wheel zoom are not yet exercised by the smoke;
- camera return is reached through the verified reset path but not pixel-diffed independently;
- mobile layout is not browser-verified;
- the user's Windows browser and cache remain a distinct environment until user confirmation;
- the current stress computation is synchronous and can temporarily block the UI at high resolution.

These limitations remain explicit. They are not grounds for weakening the verified desktop interaction contract.
