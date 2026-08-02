# Foundation Grounding Review v0

## Trigger

The user confirmed that the current Transition Stress Lab is more responsive than the previous delivery, but several controls still do not produce a trustworthy or understandable result. Screenshots show valid runs, negative controls, sharp-feature warnings, and invalid numeric drafts living in the same interface without a sufficiently explicit state contract.

This review is intentionally performed before adding persistent feature certificates or another representation candidate.

## Central finding

The research mathematics is ahead of the laboratory foundation.

The current page combines four different kinds of state:

1. **world/configuration state** — scene, radius, feature orientation, phase, resolution, and LOD split;
2. **algorithm selection** — full-fine control, naive split, or transition slab;
3. **derived scientific evidence** — topology, interface exits, feature-normal error, and truth distance;
4. **view state** — camera, fill, wireframe, issue overlays, and visible representation layers.

The page does not yet make these boundaries strong enough. A control can be edited into an invalid value while the last valid mesh remains visible. The UI then shows an invalid-draft message beside evidence belonging to an earlier committed run. That state is technically recoverable but epistemically ambiguous.

## Root causes

### 1. Three sources of parameter truth

Defaults and constraints are duplicated across:

- HTML attributes and initial values;
- `TransitionStressPlayground.reset()`;
- `TransitionStressPlayground.validate()` and lower-level experiment guards.

These copies already disagree. The radius input advertises `[3, 12.5]`, the UI validator accepts `(2, 13)`, and the core constructor does not enforce the same radius contract. The split slider has a fixed range even though its valid extent depends on resolution.

### 2. Draft and committed experiment are not separate

The current `run()` returns immediately when draft values are invalid. The previous valid `result`, viewport, metrics, and verdict remain on screen. The error block describes the draft, while the rest of the page describes an older committed configuration.

There is no visible run identity, applied configuration hash, stale-result banner, or explicit statement that the mesh is frozen.

### 3. Test instrumentation owns production behavior

`TransitionStressInteractionContract.js` is described as browser evidence instrumentation, but it intercepts `R`, blurs the active control, and clicks the reset button. The production playground's own key handler ignores keys while an input or select owns focus and only resets the camera.

A verification module must observe product behavior, never implement it.

### 4. Modes have hidden and unnecessary dependencies

`buildTransitionStressScenario()` currently constructs fine, coarse, transition cells, and transition surfaces even for `full-fine`. As a result, controls irrelevant to a mode can still trigger expensive work or validation failure.

- full-fine should not depend on LOD split or transition cells;
- naive split should not construct transition cells;
- transition slab alone requires exit matching and transition-cell evidence.

The UI likewise leaves irrelevant controls and evidence layers active without a formal applicability contract.

### 5. One verdict conflates different questions

A single badge attempts to communicate execution validity, topology, interface consistency, and feature fidelity. These are independent dimensions.

A negative control can execute correctly while intentionally demonstrating a topological failure. A transition candidate can preserve topology and exits while failing an exact-plane contract. An invalid draft is neither of those: it has not produced a run at all.

### 6. Browser coverage is a happy-path smoke

The current browser smoke correctly verifies route ownership, one auto-run, one keyboard reset, console cleanliness, and a screenshot. It does not yet prove:

- every scientific control changes the applied configuration;
- invalid drafts never masquerade as fresh evidence;
- recovery from invalid input commits exactly one new run;
- mode tabs and select stay synchronized;
- dynamic LOD bounds follow resolution;
- irrelevant controls are disabled or excluded;
- layer toggles affect only view state;
- pointer orbit and wheel zoom work;
- export describes the committed run rather than the current draft.

## Foundation contract

### A. Canonical parameter schema

One module owns for every parameter:

- identifier;
- type;
- default;
- hard domain;
- unit;
- applicability by scene and mode;
- whether it affects scientific computation or view only;
- dynamic constraints derived from other parameters.

HTML is a shell. Runtime control values and constraints are initialized from the schema.

### B. Session state machine

The laboratory session has explicit states:

```text
boot
  -> editing-valid | editing-invalid
  -> queued
  -> computing
  -> committed
  -> error
```

A committed result contains an immutable applied configuration, run sequence, deterministic configuration hash, duration, and result.

An invalid draft never changes committed evidence. The viewport may retain the last committed result only behind an explicit `FROZEN LAST VALID RUN` state with both draft errors and the applied run identity visible.

### C. Separate status dimensions

The interface reports independently:

- **session integrity** — invalid draft / computing / committed / runtime error;
- **subject role** — reference control / negative control / candidate;
- **topology** — pass/fail/not applicable;
- **interface exits** — pass/fail/not applicable;
- **feature fidelity** — pass/warning/not applicable.

No single green or red word may collapse all five.

### D. Mode-owned computation

- `full-fine`: construct and measure only the full-fine representation;
- `naive-split`: construct fine and coarse regions, but no transition cells;
- `transition-slab`: construct fine, coarse, transition volume, and exit evidence.

Parameters and layers that cannot affect the current mode are visibly disabled and marked not applicable.

### E. Production-owned interaction

Keyboard, reset, auto-run, routing, export, and focus behavior belong to production modules. Browser-evidence instrumentation is passive and may only publish observed state or runtime errors.

### F. Reproducible applied state

Each committed run exposes:

- run number;
- configuration hash;
- applied values;
- code/build identity;
- mode role;
- validation warnings outside the certified range;
- result summary.

Export and future permalinks use the committed configuration, never an uncommitted draft.

## Hard invalidity versus research warnings

Two levels are required.

### Hard invalid

The run is not allowed because the model or numerical domain is undefined or misleading, for example:

- non-finite number;
- phase outside `[-0.49, 0.49]`;
- radius outside the fixed domain;
- split without complete regions;
- cut configuration that makes the intended scene empty;
- unsupported resolution or mode.

### Valid but outside certified range

The run is allowed specifically for destructive research, but the UI must say that the candidate is outside its currently established contract, for example:

- shell thinner than the known robust cell-width threshold;
- exact feature almost tangent to the sphere;
- resolution below the formal sweep;
- unusually large truth-distance budget.

Research warnings are evidence, not validation failures.

## Browser matrix required before the next representation candidate

The foundation branch must automate at least:

1. canonical-route boot and page identity;
2. every scientific input producing a changed committed configuration or an explicit invalid draft;
3. invalid phase and radius preserving the last committed run while visibly marking it frozen;
4. recovery from invalid input;
5. dynamic split range after every resolution change;
6. mode role and control applicability for all three modes;
7. tabs/select synchronization;
8. `1/2/3`, `[`, `]`, and `R` from canvas and focused numeric input;
9. layer toggles not incrementing scientific run count;
10. pointer orbit and wheel zoom changing only view evidence;
11. export matching the committed run hash;
12. clean console and screenshot review at desktop width.

## Scope boundary

Foundation Grounding v0 does not change transition-cell topology, scalar reconstruction, sharp-feature measurement, or the 36-scenario scientific evidence. It makes the laboratory trustworthy enough to continue those investigations.

The next representation work — persistent plane/crease certificates — is blocked until this contract is implemented, core-verified, browser-verified, and user-verified.
