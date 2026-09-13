# Track C C0-R0 — Sampling + MC33 Reference Gate Outcome

Date: 2026-09-13
Status: **core-verified reference foundation; no mesher implemented**

## Purpose

C0-R0 establishes two things before any whole-scene surface extractor is allowed to claim evidence:

1. an explicit scalar/trilinear information contract and measurement of information loss before extraction;
2. an independent reference gate for the most failure-prone MC33 ambiguity decisions.

This phase does **not** implement MC33, Marching Tetrahedra, Dual Contouring, adaptive LOD, or a browser-delivered Track C playground.

## Verification

- full local test suite: **25/25 pass**;
- syntax gate: **18 JS/MJS files pass**;
- legacy Tournament 0 regeneration remains exactly **`fec92d0d`**;
- C0 sampling report: **`25682d57`**;
- C0 reference report: **`4e617e3f`**.

## Scalar truth extension

The seven existing `TRUTH-*` scenes now expose a scalar query in addition to membership. Existing scene versions remain unchanged because their accepted membership semantics are unchanged; scalar capability is versioned separately as `scalarContractVersion: 1`.

The scalar constructions are explicit CSG-style implicit functions. They are not silently claimed to be globally exact signed-distance fields after Boolean composition.

The scalar-only information contract explicitly denies extractor access to exact truth normals, exact edge intersections, feature IDs, feature primitives, topology hints, or hidden analytic truth.

## Pre-extractor sampling evidence

A regular scalar lattice was sampled at resolutions 16 and 32 over all seven truth scenes and four rigid transforms. Each row uses 8192 deterministic probe points and compares the analytic scalar sign with the sign of the trilinear interpolant implied by the sampled lattice.

Across 56 rows there are **1233 sign disagreements**.

The important result is not a global score but attribution: these disagreements exist before surface extraction. A later extractor cannot be blamed for topology or occupancy information already absent from its scalar input.

Thin shell `TRUTH-003` is the strongest bounded example:

- resolution 16 (`h = 1`): 632 disagreements over four transforms; mean disagreement rate inside the `|f| <= h` band ≈ **16.73%**;
- resolution 32 (`h = 0.5`): 45 disagreements; mean `|f| <= h` disagreement rate ≈ **1.97%**.

The shell thickness is 0.65 world units. This is bounded evidence of a sampling regime change, not a universal Nyquist theorem or production resolution rule.

## MC33 source hierarchy correction

The project must not use “Custodio 2013 corrected MC33” as shorthand for an infallible golden implementation.

Vega, Abache, and Coll (JCGT 2019) explicitly report two remaining defects in C-MC33:

- an incorrect triangle pattern for one orientation of case `13.5.2`;
- an incorrect interior decision that can classify case `10.1.1` as `10.1.2`.

Therefore the current reference hierarchy is:

1. published trilinear/interior-test equations and explicitly published fixtures;
2. independently transcribed current Vega MC33 control flow as a second oracle;
3. Custodio 2013 datasets/pathologies as valuable adversarial evidence, **not** as the sole golden implementation;
4. future project extractor code as the system under test.

Primary references:

- David Vega, Javier Abache, David Coll, *A Fast and Memory-Saving Marching Cubes 33 Implementation with the Correct Interior Test*, JCGT 8(3), 2019.
- Lis Custodio et al., *Practical considerations on Marching Cubes 33 topological correctness*, Computers & Graphics 37(7), 2013.

## Vertex-order contract

The project has an explicit adapter for the MC33/JCGT cube convention:

`[F000, F010, F110, F100, F001, F011, F111, F101]`.

This is intentionally separate from the laboratory's ordinary lexicographic corner order. Vertex-order conversion is testable infrastructure, not an implicit permutation hidden in an extractor.

## Independent interior-test evidence

Two separately encoded oracles are compared:

- equation oracle derived from the published trilinear equations and diagonal-specific conditions;
- control-flow oracle transcribed from the current Vega `MC33_interiorTest` implementation.

General deterministic random battery:

- decisions: **16,384**;
- mismatches: **0**.

Case-13 alternating-sign battery with the special `13.5` return semantics:

- decisions: **16,384**;
- mismatches: **0**;
- result `1` orientations exercised: **1,842**;
- result `2` orientations exercised: **1,898**.

A deliberate mutation that collapses both `13.5.2` orientations into one answer is detected by the battery.

The two published JCGT Figure 7 case-10 examples are frozen as negative-interior fixtures:

- `{-7,-6,2,3,2,3,-7,-6}`;
- `{-12,-10,2,3,4,6,-6,-5}`.

## What this proves

C0-R0 supports the following bounded claims:

- the current truth scenes can expose scalar data without changing accepted T0 membership identity;
- sampling/interpolation loss can be measured independently from extraction loss;
- our MC33 vertex convention is explicit and testable;
- two independently encoded interior-test paths agree over the deterministic batteries used here;
- the test battery detects selected deliberately broken ambiguity policies.

## What this does not prove

C0-R0 does **not** prove:

- a complete MC33 lookup table or triangulation implementation;
- correct whole-grid topology;
- manifold/watertight extraction;
- exact handling of every degenerate/equality case;
- production suitability of MC33;
- sharp-feature preservation;
- C0-H Hermite/DC behavior;
- browser UI correctness;
- adaptivity.

In particular, correct interior decisions do not imply correct triangle patterns. The 2019 case `13.5.2` defect is explicit evidence of that separation.

## Next gate

C0-R1 must add **case-family / triangle-connectivity reference fixtures** before the project implementation may be labelled a corrected MC33 scalar control.

The preferred strategy is to freeze a bounded set of single-cell oracle outputs covering ordinary, face-ambiguous, interior-ambiguous, case-10, and both case-13.5.2 orientations, with deliberate triangle-pattern mutations that the fixture set must reject.

Only after R1 passes should whole-scene C0-S meshing begin.
