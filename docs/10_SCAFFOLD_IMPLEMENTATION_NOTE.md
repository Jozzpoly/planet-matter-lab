# Scaffold Implementation Note

Status: laboratory scaffold v0.2

## Why the scaffold is dependency-free

The intended long-term application stack remains TypeScript, Vite, React, and a true 3D web renderer. During the first implementation session, npm packages could not be retrieved and therefore could not be honestly validated.

The working scaffold instead uses browser-native ES modules, Canvas 2D, a framework-independent JavaScript core, Node's built-in test runner, and dependency-free build scripts. This is an environment decision, not an architectural reversal.

## Stable boundaries

- computational truth and experiment logic live outside the UI;
- rendering consumes evidence and is never authoritative;
- completed reports are immutable while draft manifests may change;
- every stochastic path uses an explicit seed;
- no research algorithm uses `Math.random()`;
- report data are serializable independently of Canvas state;
- analytic controls precede candidate voxel implementation.

## Implemented controls

- `GEO-001@1`: analytic sphere distance, normals, volume, area, deterministic samples, and Canvas evidence layers;
- `GEO-002@1`: full great-circle closure, radial drift, polyline length, and analytic circumference;
- `GEO-003@1`: stable tangent frames, pole checks, cross-scale local/global round trips, orthogonality, and handedness;
- `MAT-001@1`: versioned ownership transactions, partial and full transfers, stale-transaction rejection, mass and composition conservation.

Only `GEO-001` is currently exposed in the UI. The other controls are implemented and validated in the framework-independent core and test suite; the next UI step is a general experiment registry.

## Validation completed

- syntax check across 23 JavaScript modules;
- 20 deterministic unit and experiment tests;
- dependency-free production build into `dist/`.

## Browser-validation blocker

Browser automation was attempted with the available system Chromium through Playwright. Both local HTTP and file navigation were blocked by environment policy with:

```text
net::ERR_BLOCKED_BY_ADMINISTRATOR
```

This work does not claim completed screenshot or interaction QA. Syntax, numerical tests, experiment tests, and production build passed; rendered browser QA remains pending.

## Migration rule

A future TypeScript/React/Three.js migration must preserve or strengthen:

- experiment IDs and version semantics;
- manifest and report contracts;
- deterministic CPU behavior;
- stable hashing;
- evidence separation;
- immutable completed reports;
- current tests and tolerances.

Framework migration is infrastructure work, not evidence for any planetary-matter hypothesis.

## Next gates before the Cartesian volume baseline

1. create a common experiment registry and generic report UI;
2. add interrupted and recoverable ownership transactions;
3. freeze schema v1 for current controls;
4. complete real-browser QA;
5. then implement the Cartesian field as the first volumetric candidate.
