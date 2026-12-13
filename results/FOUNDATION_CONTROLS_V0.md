# Foundation Control Results v0

Source implementation commit: `8e39ed1dd0490af275df763029d0188c5c34644d`

Execution backend: Node.js CPU reference path

Validation commands:

```text
npm run check
npm test
npm run build
```

Observed gate state:

- 23 JavaScript modules passed syntax validation;
- 20 of 20 tests passed;
- dependency-free static production build completed;
- rendered browser QA remains blocked by the execution environment and is not claimed.

## GEO-001@1 — Analytic sphere sampling

Manifest hash: `f038bb19`

Status: **pass**

| Metric | Result | Tolerance |
|---|---:|---:|
| Mean signed-distance error | `6.938893903907228e-16` wu | diagnostic |
| Maximum signed-distance error | `3.552713678800501e-15` wu | `1e-12` wu |
| Maximum normal-angle error | `2.9802322387695312e-8` rad | `1e-7` rad |
| Analytic volume | `4188.790204786391` wu³ | analytic reference |
| Analytic surface area | `1256.6370614359173` wu² | analytic reference |
| Sample count | `768` | manifest |

Interpretation:

- deterministic sampling, analytic signed distance, projection, and normal evaluation are mutually consistent within the declared baseline tolerances;
- the nonzero maximum normal angle is dominated by floating-point inverse-trigonometric sensitivity near a dot product of one;
- this experiment does not test any discretized matter representation, extracted mesh, LOD, topology, or chunk boundary.

## GEO-002@1 — Great-circle closure

Manifest hash: `035ace18`

Status: **pass**

| Metric | Result | Tolerance |
|---|---:|---:|
| Full-orbit closure error | `1.0639230106100341e-13` wu | `1e-10` wu |
| Maximum radial drift | `1.0658141036401503e-13` wu | `1e-11` wu |
| Numerical polyline length | `62.83105558829223` wu | diagnostic |
| Analytic circumference | `62.83185307179586` wu | analytic reference |
| Relative length error | `1.269234416373048e-5` | `2e-5` |
| Segments | `360` | manifest |

Interpretation:

- a deterministic full great-circle orbit closes without a patch transition or surface-grid seam in the analytic global-space model;
- radius drift is negligible for this reference path;
- polyline length is shorter than analytic circumference by the expected finite-segment discretization error;
- this does not yet test parallel transport, geodesics on an edited implicit surface, or a path crossing streamed data sectors.

## GEO-003@1 — Local-frame round trip

Manifest hash: `52c00b60`

Status: **pass**

Control scale:

- planet radius: `6,371,000` wu;
- local span: `1,000` wu;
- random frame samples: `512`;
- explicit tests at all six principal axis poles.

| Metric | Result | Tolerance |
|---|---:|---:|
| Maximum local → global → local error | `6.104685789147217e-10` wu | `1e-9` wu |
| Maximum basis orthogonality error | `1.1102230246251565e-16` | `1e-12` |
| Maximum determinant error from +1 | `6.661338147750939e-16` | `1e-12` |

Interpretation:

- the least-aligned-axis tangent-frame construction avoids a singular special case at the six principal poles;
- double-precision CPU transforms preserve a kilometre-scale local frame on an Earth-scale radius within the initial tolerance;
- this supports local frames as computational projections rather than separate patch worlds;
- it does not prove millimetre engineering precision, float32 GPU rendering, rigid-body frame migration, long-structure stress continuity, or worker-to-worker canonicalization.

## MAT-001@1 — Authoritative ownership transfer

Manifest hash: `89dfe2a7`

Status: **pass**

Scenario:

```text
1000 mass units static planet
→ extract 125.5 into a coherent dynamic fragment
→ transfer 25.5 of that fragment into granular active matter
```

| Metric | Result | Tolerance |
|---|---:|---:|
| Initial mass | `1000` | reference |
| Final mass | `1000` | reference |
| Total mass error | `0` | `1e-12` |
| Maximum per-material error | `1.1368683772161603e-13` | `1e-12` |
| Ownership violations | `0` | `0` |
| Final authoritative batches | `3` | diagnostic |

Additional test evidence:

- a full transfer changes owner without duplicating the batch;
- a partial transfer splits an authoritative batch and preserves composition and provenance;
- two concurrent transactions from the same source version cannot both commit; the second stale transaction is rejected;
- failed stale commit does not change total mass.

Interpretation:

- single authoritative ownership is implementable as a concrete transaction contract at toy scale;
- floating-point mixture accounting requires tolerances rather than an assumption of exact decimal arithmetic;
- this does not yet prove crash recovery, persistence, worker failure handling, partial commit rollback, geometric source-domain selection, or asynchronous ownership transfer.

## Current evidence-based decisions

The control results support continuing with:

1. one embedded global 3D world rather than authoritative surface patches;
2. local frames as numerical views, not separate worlds;
3. explicit versioned ownership transactions above matter representations;
4. tolerance-based quantity audits with exact zero required only where the numeric model can guarantee it;
5. analytic reference experiments before introducing the first volumetric candidate.

They do **not** yet justify selecting Cartesian, BCC, CVT, Voronoi, tetrahedral, particle, SDF, CSG, or hybrid storage as the final planetary-matter foundation.
