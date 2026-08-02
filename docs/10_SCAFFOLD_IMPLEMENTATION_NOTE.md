# Scaffold Implementation Note

Status: laboratory scaffold v0.1

## 1. Why this scaffold is dependency-free

The browser-laboratory specification names TypeScript, Vite, React, and Three.js as the intended application stack. During the first implementation session, the available execution environment could not retrieve packages from npm, so that stack could not be installed and validated honestly.

Rather than commit an untested framework scaffold, the first working instrument uses:

- browser-native ES modules;
- Canvas 2D for the reference evidence viewport;
- framework-independent JavaScript core modules;
- Node's built-in test runner;
- dependency-free syntax and static-build scripts.

This is an execution-environment decision, not a reversal of the architectural specification.

## 2. What remains architecturally stable

The scaffold preserves the boundaries required by the research program:

- computational truth and experiment logic live outside the UI;
- the renderer consumes evidence snapshots and is not authoritative;
- completed reports are immutable while draft manifests may change;
- experiment runs are deterministic from an explicit seed;
- raw evidence layers are independently switchable;
- report export is based on serializable data rather than Canvas state;
- no research algorithm uses `Math.random()`;
- the first experiment is an analytic truth control, not a candidate voxel implementation.

The UI and renderer can therefore be replaced later without changing the meaning of `GEO-001` reports.

## 3. Implemented first experiment

`GEO-001@1` samples an analytic sphere with deterministic points displaced inward and outward from the surface. It measures:

- signed-distance error;
- normal-angle error;
- analytic sphere volume;
- analytic sphere surface area;
- deterministic manifest hash;
- invariant violations against visible tolerances.

Evidence layers include:

- truth sphere;
- sampled points;
- normal lines;
- reference axes and great-circle guides.

The Canvas view is explicitly labelled as a reference projection and not authoritative geometry.

## 4. Local validation completed

The implementation was validated with the tools available in the execution environment:

- syntax check across 15 JavaScript modules;
- 13 deterministic unit and experiment tests;
- dependency-free production build into `dist/`.

The tests cover:

- seeded random repeatability and bounds;
- analytic sphere distance, normal, projection, volume, and area;
- stable recursive JSON hashing;
- `GEO-001` pass criteria, deterministic replay, and manifest validation.

## 5. Browser-validation blocker

A browser automation fallback was attempted with the available system Chromium through Playwright. Navigation to both the local HTTP server and local file URL was blocked by the environment with:

```text
net::ERR_BLOCKED_BY_ADMINISTRATOR
```

Therefore this session does **not** claim completed browser screenshot or interaction validation. The code has passed syntax, unit, experiment, and build validation, while rendered browser QA remains an explicit pending gate.

## 6. Migration rule

When package installation and browser validation are available, migration to the intended TypeScript/React/Three.js stack should occur only if it preserves:

- experiment manifest and report schemas;
- deterministic core behavior;
- stable hashing semantics;
- evidence snapshot separation;
- immutable completed reports;
- independent evidence layers;
- all existing tests or equivalent stricter replacements.

Framework migration must not be confused with progress on the planetary-matter hypotheses themselves.

## 7. Next implementation gates

Before adding adaptive fields or surface extraction:

1. complete real-browser QA of `GEO-001`;
2. add `GEO-002` great-circle closure;
3. add `GEO-003` local-frame round-trip tests;
4. add an abstract `MAT-001` ownership transaction ledger;
5. freeze the initial manifest/report schema version;
6. only then implement the Cartesian volumetric baseline.
