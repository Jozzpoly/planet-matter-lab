# Tournament 0 Foundation v0 — Core Outcome

Date: 2026-09-13

## Status

- implementation: **yes, bounded T0.0 + pilots A0/B0**
- syntax gate: **pass**
- core tests: **16/16 pass**
- deterministic foundation sweep: **56 runs**
- canonical report hash: **`fec92d0d`**
- core research status: **accepted for continued research**
- browser verification: **unproven in current execution environment**
- Owner delivery status: **not ready to claim browser-verified**

The browser gate was attempted through both local HTTP and `file://`. Chromium returned an organization-policy block before loading the application in both cases. Firefox/WebKit were not installed and could not be downloaded because the execution environment could not resolve the Playwright download hosts. A final `about:blank`/injected-render probe did not complete reliably and is not accepted as evidence.

This is classified as an execution-environment limitation, not a browser pass and not a demonstrated product failure.

## Evidence-dimension correction

Browser verification measures rendered interaction and delivery quality. It does **not** measure whether the representation-neutral truth/evidence kernel, deterministic run identity, A0 authority pilot, or B0 storage pilot are scientifically correct.

Therefore browser verification remains a hard gate for:

- claiming the UI is browser-verified;
- Owner delivery of the hands-on instrument;
- relying on rendered behavior as scientific evidence.

It is **not** a hard gate for accepting the independently core-verified neutral kernel as research infrastructure or for beginning non-UI Track C core experiments.

This prevents one evidence dimension from blocking unrelated research claims while preserving the browser debt explicitly.

## What exists

- representation-neutral analytic truth scenes `TRUTH-001..007`;
- reusable rigid transform wrappers: identity, translated, rotated, compound;
- deterministic canonical run/evidence identity;
- explicit draft vs committed experiment session;
- view revision isolated from scientific run identity;
- **A0 analytic operation authority** pilot (Track A, no required mesh);
- **B0 sparse blocked spatial index** pilot (Track B, no surface/authority claim);
- non-mesh-centric browser UI capable of truth slices, exact-feature overlays, and sparse block/AABB overlays, but not yet browser-verified in the current environment;
- CDP browser contract prepared for an environment that permits local browser navigation.

## Neutrality evidence

A0 evidence never exposes storage/mesh metrics. B0 evidence never claims topology, feature fidelity, or authoritative matter semantics. Shared truth and session code does not require cells, chunks, meshes, SDFs, or LOD levels.

The first two pilots therefore exercise unlike layers without a fabricated universal candidate interface. This is evidence for harness neutrality, not proof that the harness will remain neutral under later candidates.

## B0 transform sensitivity (expected storage evidence)

| Scene | active blocks over identity/translated/rotated/compound | occupied cells range |
|---|---:|---:|
| TRUTH-001 | 32–36 | 904–918 |
| TRUTH-002 | 32–36 | 845–870 |
| TRUTH-003 | 32–34 | 360–383 |
| TRUTH-004 | 32–36 | 895–907 |
| TRUTH-005 | 24–27 | 507–519 |
| TRUTH-006 | 15–17 | 243–248 |
| TRUTH-007 | 32–36 | 882–890 |

B0 uses fixed axis-aligned blocks and center-sampled occupancy. Differences under transforms are therefore expected and useful as a future storage anisotropy baseline. They are **not** scored as surface error.

## Important falsification found during implementation

The first bounded domain was too small for the translated truth transform, which would have clipped transformed matter and contaminated Track B results. The shared experiment domain was enlarged before accepting the sweep. All transform-wrapper tests pass after the correction.

## Publication integrity

The branch was audited against the exact local snapshot used for the accepted core tests. During that audit, manually transported files that were semantically similar but not byte-identical were detected and corrected. The final published implementation blobs match the locally tested snapshot.

This transport audit is part of the evidence chain: a local PASS is not silently inherited by a different remote snapshot.

## Browser gate contract

The prepared browser test requires:

1. initial committed A0 run;
2. editing a truth scene changes draft state without changing committed run/hash;
3. Apply creates exactly one new run;
4. switching A0 → B0 creates B0 storage evidence;
5. view-layer changes increment only view revision;
6. transform change creates a new committed run;
7. no runtime/console errors;
8. screenshot capture for agent visual inspection.

The contract has **not** completed in this environment.

## Scope boundaries

This phase does not implement or prove:

- Dual Contouring, Dual Marching Cubes, VDB, SVO/SVDAG, BSP, cut-cell, or transition algorithms;
- adaptive LOD;
- topology extraction from candidate meshes;
- materials beyond truth membership;
- planet-scale coordinates;
- persistence/streaming;
- physics/dynamic matter;
- browser UX quality in the Owner environment.

## Next gate

Accept the neutral core into `main` while keeping browser verification explicitly open. Then begin the smallest bounded **uniform Track C core experiment** with explicit information-contract provenance. Do not claim browser-verified Track C delivery until the rendered gate can be executed and manually inspected in a permitted environment.
