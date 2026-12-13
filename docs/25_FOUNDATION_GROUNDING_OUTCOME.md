# Foundation Grounding v0 — Outcome

## Status

Foundation Grounding v0 is the first laboratory layer that explicitly separates what the user is editing from what the scientific evidence actually represents.

Current status:

- implemented: yes;
- core-verified: yes;
- browser-verified: yes;
- user-verified in the user's Windows environment: pending.

The branch remains a draft research instrument until user verification.

## Why this phase was required

The previous Transition Stress Lab improved rendered interaction, but screenshots exposed a deeper epistemic failure:

- invalid values could be entered while the previous mesh remained visible;
- the error described the current draft while metrics described an older result;
- one badge mixed execution, topology, interface validity, and sharp-feature fidelity;
- mode-irrelevant controls remained active;
- HTML constraints, reset defaults, UI validation, and core assumptions were separate sources of truth;
- test instrumentation implemented part of the production reset behavior it was supposed to observe.

The issue was therefore not a collection of broken controls. The laboratory lacked a grounded state model.

## Implemented foundation

### Canonical configuration schema

One module now owns:

- defaults;
- hard numeric domains;
- native input step values;
- units;
- dynamic LOD bounds;
- scene and mode applicability;
- subject roles;
- hard errors versus research warnings;
- applied-configuration projection;
- deterministic configuration hash.

The applied hash excludes parameters that cannot affect the selected scene or mode. For example, full-fine identity does not depend on an unused LOD split.

### Explicit session state machine

The laboratory uses:

```text
boot
  -> editing-valid | editing-invalid
  -> queued
  -> computing
  -> committed
  -> error
```

A committed run owns an immutable:

- run sequence;
- configuration hash;
- canonical applied configuration;
- subject role;
- warnings;
- duration;
- scientific result.

An invalid draft cannot replace it. The viewport remains available only behind the explicit label:

```text
FROZEN LAST VALID RUN — CURRENT DRAFT WAS NOT APPLIED
```

### Independent evidence dimensions

The UI no longer attempts to compress all meaning into one verdict. It reports independently:

- subject role: reference control / negative control / candidate;
- topology;
- transition-interface exits;
- sharp-feature fidelity;
- session integrity.

A negative control can therefore execute correctly while demonstrating a topological failure. A candidate can preserve topology and exits while failing feature fidelity. An invalid draft has no new scientific result at all.

### View state isolation

Layer visibility, orbit, zoom, and camera reset use a separate monotonic view revision. They do not increment scientific run count or change applied configuration hash.

Export is bound to the committed run, never to an invalid or queued draft.

### Passive browser instrumentation

`GroundingEvidenceObserver.js` only observes page identity and runtime errors. It cannot reset, click, edit, or implement shortcuts.

Keyboard, reset, auto-run, routing, export, and focus behavior belong to the production controller.

## Browser matrix

A dependency-free Chrome DevTools Protocol matrix executes the laboratory through native DOM, keyboard, pointer, mouse, and wheel paths.

It verifies:

1. page and build identity;
2. passive observer identity;
3. initial committed run and equal draft/applied hashes;
4. invalid phase `5` preserving run 1 and freezing its evidence;
5. recovery to phase `0.25` creating one new committed run;
6. invalid radius `55` preserving the previous applied hash;
7. recovery to radius `10` creating one new committed run;
8. resolution `48` changing the valid split range to `[-11, 10]`;
9. keyboard modes `1/2/3` and synchronized tabs/select;
10. reference-control applicability and `N/A` transition exits;
11. negative-control applicability;
12. layer toggle changing only view revision;
13. native orbit changing only view revision;
14. native wheel zoom changing only view revision;
15. `R` from a focused numeric input resetting the experiment through production code;
16. export hash matching committed applied hash;
17. clean browser console and runtime-error field;
18. rendered screenshot at `1720×980`.

The final matrix completed with:

- committed runs: `8`;
- final applied hash: `f79cc4dc`;
- view revisions: `4`;
- browser errors/warnings: `0`.

## Falsification history

The browser matrix was not written to pass immediately.

### Orbit evidence did not advance

Initial native drag attempts revealed two separate problems:

- Pointer-only input was too narrow for the CDP mouse path;
- the controller and viewport maintained different view counters, allowing an orbit action to publish the same revision number as an earlier layer change.

The renderer now supports pointer and classical mouse drag paths and publishes every view action on one monotonic clock.

### Transient document context

One run evaluated the page during document replacement and encountered a missing `documentElement`. The runner now retries only recognized navigation-context failures. Other CDP failures remain fatal.

### Native input validation contradicted scientific validation

Manual screenshot review found correct phase values `0,0,0` displayed with red browser-invalid borders. The canonical phase domain started at `-0.49` with step `0.05`, whose native step lattice does not contain zero.

The phase step was corrected to `0.01` and a unit test now requires every numeric default to lie on its native `min + n·step` lattice.

That test then exposed a second inconsistency: pitch default `13°` did not lie on the old `2.5°` step lattice. Pitch is a continuous research parameter, so its canonical step was corrected to `1°` without changing the default geometry.

## Verification result

On the code head preceding this outcome-only documentation update:

- syntax-checked JavaScript modules: `134`;
- tests: `138/138` passed;
- all historical evidence families reproduced byte-identically;
- static build passed;
- previous Transition Stress Lab browser smoke passed;
- Foundation Grounding browser matrix passed;
- final screenshot was manually reviewed.

The documentation update must pass the same gates before delivery.

## Research consequence

Persistent plane and crease certificates remain the next representation candidate, but implementation is blocked until Foundation Grounding v0 is user-verified.

Future hands-on experiments inherit these non-negotiable rules:

- draft is not applied state;
- a visible result always has a run number and configuration hash;
- invalid input cannot silently relabel old evidence;
- controls irrelevant to the current subject are not active scientific parameters;
- view operations do not create scientific runs;
- test instrumentation never implements product behavior;
- delivery claims distinguish implemented, core-verified, browser-verified, and user-verified.
