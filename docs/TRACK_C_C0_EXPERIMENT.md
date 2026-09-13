# Track C C0 — Uniform Projection Reference Gates

Date: 2026-09-13
Status: current experiment contract before implementation

## Purpose

C0 is the first bounded surface-projection experiment after the Planet Matter Lab v2 reset.

Its job is **not** to choose the production mesher.

Its job is to separate five causes that the first research run mixed together:

1. information missing from the sampled source;
2. interpolation assumptions between samples;
3. extractor topology decisions;
4. local differential/Hermite evidence quality;
5. explicit semantic feature information.

C0 remains uniform-resolution. Adaptive LOD belongs to Track D and is prohibited until the uniform causes above are independently measurable.

## Scientific question

For the same analytic truth scenes and the same bounded sampling frame:

> What can be reconstructed from scalar samples alone, what additional behavior becomes possible with Hermite evidence, and which failures remain even when the extractor itself is topologically correct for its declared interpolant?

C0 does not ask which candidate is globally “best”.

## Evidence hierarchy

Every result must name three different truths when relevant:

### Analytic truth

The mathematically defined Tournament scene before sampling.

Examples: exact sphere, tunnel, shell, planar cut, wedge.

### Sampled-field truth

The finite lattice values supplied to a scalar candidate plus the explicitly declared interpolation model.

For C0-S the default interpolation model is **trilinear interpolation inside each cube**.

A scalar extractor can be correct relative to the trilinear interpolant while still differing materially from analytic truth because sampling already destroyed information.

### Candidate output

The mesh or evidence produced by the tested extractor.

Therefore report separately:

- analytic → sampled-field loss;
- sampled-field → extraction loss;
- analytic → final-output loss.

Do not collapse these into one error number.

## Information contracts

### C0-S: scalar-only

Allowed:

- scalar lattice values;
- isovalue;
- lattice origin/spacing/orientation;
- declared trilinear interpolation semantics.

Forbidden during extraction:

- analytic truth membership queries away from lattice samples;
- exact truth normals;
- exact edge intersections from the analytic primitive;
- exact plane/crease primitives;
- stable feature IDs;
- topology labels from truth.

### C0-HN: numeric Hermite

Allowed:

- all C0-S information;
- edge intersections estimated only from sampled-field interpolation;
- normals estimated only from sampled data / declared numeric reconstruction.

Forbidden:

- exact analytic normals or intersections;
- semantic feature IDs/primitives.

### C0-HO: oracle Hermite

Allowed:

- all C0-S information;
- exact or high-quality edge intersections supplied by analytic truth;
- exact/high-quality truth normals at those intersections.

Still forbidden:

- persistent feature IDs;
- exact plane/crease ownership/incidence records unless the later C0-E lane is explicitly entered.

C0-HO is a stronger information contract than C0-S/C0-HN and must never be presented as a fair same-input algorithm win.

### C0-E: explicit features — deferred

Not implemented until C0-S/H are grounded.

May later add exact feature primitives, stable IDs and incidence semantics.

## Gate C0-R0 — reference provenance

Before a web-native MC33 control may be called `corrected-mc33-control`, establish its expected behavior independently from the new implementation.

### Primary paper oracle

Custodio et al. 2013:

- identifies remaining algorithmic/implementation failures in Chernyaev/Lewiner MC33;
- specifically addresses ambiguous configuration 13.5;
- publishes corrected C-MC33 material and verification datasets;
- demonstrates that manifoldness alone is weaker than topology correctness relative to the trilinear interpolant.

Reference:
- Lis Custodio, Tiago Etiene, Sinesio Pesco, Claudio T. Silva,
  *Practical considerations on Marching Cubes 33 topological correctness*,
  Computers & Graphics 37(7), 2013.
  DOI `10.1016/j.cag.2013.04.004`.
  Supplemental page: `https://liscustodio.github.io/C_MC33/`.

Known mandatory regression families from the supplemental material include:

- the configuration-13.5 disambiguation pathology;
- the case-10 implementation issue shown by paper Algorithm 2;
- the height-plane issue illustrated by Figure 9;
- the random piecewise-trilinear inconsistency illustrated by Figure 8.

The published supplemental ZIP is binary and cannot currently be decoded through the connected GitHub text interface. This is a tooling limitation, not permission to skip the fixtures. Recover machine-readable cases through available text/web material or an independent implementation lineage before promotion.

### Independent implementation oracle

Vega, Abache, Coll 2019+ MC33 C library:

- explicitly implements the correct interior test;
- current source is available as text;
- MIT licensed;
- current repository separates lookup table and implementation;
- serves as an independent implementation lineage rather than the project testing a port only against itself.

Reference:
- David Vega, Javier Abache, David Coll,
  *A Fast and Memory-Saving Marching Cubes 33 Implementation with the Correct Interior Test*,
  JCGT 8(3), 2019.
  `https://jcgt.org/published/0008/03/01/`
- source lineage: `https://github.com/dvega68/MC33_c_library`

### C0-R0 pass condition

At least:

1. known Custodio pathology classes are represented as explicit project fixtures or reproducible external-oracle tests;
2. the expected topology decision for each fixture is frozen independently of the new JS implementation;
3. a second implementation lineage agrees on those cases or disagreements are understood and documented;
4. the project can deliberately mutate an ambiguity decision and see the fixture suite fail.

Until then the scalar implementation status is `mc33-candidate`, not `corrected-mc33-control`.

## Gate C0-S0 — scalar lattice and trilinear contract

Build representation-neutral scalar sampling over Tournament truth.

Required properties:

- deterministic lattice indexing;
- explicit experiment-space transform;
- exact recording of origin, spacing, resolution and isovalue;
- grid-phase offset is part of run identity;
- lattice samples are immutable input evidence for an extraction run;
- trilinear interpolation can be queried independently of any mesher;
- candidates consume the same scalar array bytes for a same-input comparison.

### Required scalar probes

- exact lattice-node reproduction;
- interpolation invariance under equivalent coordinate transforms;
- face bilinear consistency between adjacent cells;
- deterministic zero/tie convention;
- adversarial near-zero values;
- rotation/phase sensitivity recorded rather than hidden.

## Gate C0-S1 — scalar controls

Only after C0-R0/S0:

### Primary control

A web-native MC33-family candidate that must earn the corrected label through C0-R0.

### Secondary control

Marching Tetrahedra may be retained because:

- it is cheap and already understood in the project;
- it supplies a different interpolation/decomposition cross-check;
- disagreement with MC33 is itself evidence.

But MT is never treated as the exact topology of the cube's trilinear interpolant.

### Required scalar evidence

For every scene/run:

- information contract;
- input scalar hash;
- candidate/version hash;
- manifold defects;
- components;
- Euler characteristic / genus when meaningful;
- topology relative to sampled-field expectation where established;
- geometry relative to analytic truth;
- orientation/grid-phase sensitivity;
- ambiguity-case counts/decisions.

## Gate C0-H0 — Hermite acquisition

Before Dual Contouring, define the evidence source separately from the extractor.

### HN acquisition

Intersections and normals derived only from sampled data.

Record:

- edge root method;
- normal/gradient stencil;
- support radius;
- numerical tolerances;
- failures/degenerate gradients.

### HO acquisition

Intersections/normals obtained from analytic truth.

Record that truth privilege explicitly in run identity/evidence.

The same DC implementation should be able to consume HN or HO so that information quality can be changed without silently changing the extractor.

## Gate C0-H1 — component-aware uniform Dual Contouring

Do **not** begin with adaptive octrees.

The initial candidate is `component-aware-uniform-dc`.

Key requirement:

- a cell may own more than one dual vertex when multiple disconnected contour components occupy the same cell.

Separate responsibilities:

1. sign/edge crossing classification;
2. contour-component classification inside the cell;
3. Hermite sample grouping per component;
4. QEF construction/minimization per component;
5. vertex placement constraints/fallback;
6. inter-cell connectivity;
7. mesh diagnostics.

The component classifier and QEF must be testable independently.

### Mandatory cell-level kill probes

- one simple plane crossing;
- two disconnected sheets inside one cell;
- near-touching sheets;
- tunnel/handle configuration near cell scale;
- wedge/crease with several normals;
- several sharp features inside one cell;
- rank-deficient QEF;
- nearly parallel normals;
- feature exactly near face/edge/vertex alignments.

A one-vertex-per-cell fallback that merges distinct components is a **FAIL**, not an acceptable simplification.

## Whole-scene C0 battery

Only after cell/reference gates pass.

Initial analytic truths:

- `TRUTH-001` sphere;
- `TRUTH-002` through-tunnel;
- `TRUTH-003` thin shell;
- `TRUTH-004` internal/disconnected cavities;
- `TRUTH-005` planar cut;
- `TRUTH-006` wedge/crease;
- `TRUTH-007` repeated-edit final truth snapshot.

Wrappers:

- identity/translated/rotated/compound transforms;
- multiple grid phases;
- thickness/radius sweeps around cell scale;
- feature alignments through cell center/face/edge/vertex neighborhoods.

No universal leaderboard.

Instead produce claim-scoped comparison tables such as:

- scalar topology correctness relative to trilinear input;
- analytic topology survival;
- effect of adding numeric Hermite information;
- effect of replacing numeric Hermite with oracle Hermite;
- multi-component-cell robustness;
- sharp-feature fidelity.

## Mesh evidence kernel

The first reusable mesh metrics should include:

- welded/canonical vertex representation with declared tolerance;
- boundary edge count;
- non-manifold edge and vertex detection;
- connected components;
- Euler characteristic;
- genus only when preconditions are satisfied;
- consistently oriented signed volume when closed/orientable;
- candidate-to-truth distance samples;
- truth-to-candidate coverage probes;
- normal error where analytic truth defines a unique normal;
- deterministic canonical triangle/polygon identity where appropriate.

A metric must expose when its own preconditions are not met rather than emitting a misleading number.

## Browser/delivery status

The merged Tournament 0 core is accepted for non-rendered research.

Browser-rendered verification remains separate open debt in the current execution environment.

C0 may proceed at the core/evidence level without browser-verified status, but:

- no UI may be called browser-verified;
- rendered screenshots are not scientific evidence until executed and inspected in a permitted browser environment;
- Owner should not receive the instrument as a polished hands-on milestone until that delivery gate is closed.

## Branch discipline

Implementation should use one short-lived branch, initially:

`research/track-c-c0`

Do not create one branch per micro-gate.

Keep the branch alive only while the bounded C0 phase is unresolved. Merge compact accepted evidence back into `main`; negative evidence belongs in results/docs, not permanent branch proliferation.

## Immediate execution order

1. finish C0-R0 reference fixture recovery;
2. implement C0-S0 scalar/trilinear input kernel;
3. build cell-level ambiguity harness before whole-scene MC33;
4. implement/validate MC33 candidate against frozen fixtures;
5. add MT secondary control only if it remains cheap;
6. implement HN/HO Hermite acquisition;
7. implement component-aware uniform DC cell logic and QEF separately;
8. only then run whole-scene C0 comparisons;
9. stop and reassess before C0-E or any adaptivity.

## Promotion boundary

C0 is successful if it gives a causal map of **why** projection fails or succeeds under different information contracts.

It is not successful merely because one method produces the prettiest mesh.
