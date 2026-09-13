# Track C C0-S0a — Secondary Scalar Control Outcome

Date: 2026-09-13
Status: **core-verified secondary scalar control; corrected MC33 still unimplemented**

## Purpose

S0a validates the shared sampled-field → extractor → mesh-evidence pipeline before the project attempts its primary corrected-MC33 scalar control.

The extractor in this phase is a deliberately bounded six-tetrahedra Marching Tetrahedra (MT) implementation. It is a **secondary control**, not a promoted production direction and not the canonical interpretation of a cubic scalar lattice.

An external `scikit-image 0.26.0` Lewiner marching-cubes implementation is used only as pressure evidence on the exact same sampled arrays. It is not the project's golden MC33 oracle and is not a runtime dependency.

## Verification

- full JS test suite: **44/44 pass**;
- previous accepted/research evidence regenerates unchanged:
  - Tournament 0: `fec92d0d`;
  - C0-R0 reference: `4e617e3f`;
  - C0 sampling: `25682d57`;
  - C0-R1 connectivity: `5f721f52`;
- S0a core report: **`610799e7`**;
- external pressure report: **`203f9258`**;
- external control identifies itself as `scikit-image-0.26.0-lewiner`.

## A failed gate corrected the measurement model

The first S0a test incorrectly required every MT vertex to have near-zero residual against the cube's trilinear interpolant. Seven scene tests failed with maximum residuals ranging from roughly 0.027 to 0.164.

That requirement was scientifically wrong. Splitting each cube into tetrahedra changes the interpolation model from one trilinear cube interpolant to six piecewise-linear tetrahedral interpolants.

The gate was therefore split rather than relaxed:

- `sourceFieldResidual` measures the zero-set residual against the extractor's declared source interpolation model;
- `cubeTrilinearDivergence` measures how far MT's piecewise-linear zero set diverges from the cube-trilinear field;
- `analyticResidual` remains a separate comparison against analytic truth.

After this correction, maximum MT `sourceFieldResidual` in the bounded scene battery is at floating-point noise scale (roughly `10^-15`), while cube-trilinear divergence remains deliberately visible.

This is direct evidence that **interpolation-model loss and extraction error are distinct evidence dimensions**.

## Mesh evidence utilities

S0a adds representation-neutral mesh measurements:

- boundary edge count;
- non-manifold edge count;
- connected surface components;
- Euler characteristic and genus for closed manifold components;
- area and enclosed signed-volume magnitude;
- analytic-truth residual;
- declared source-field residual;
- cube-trilinear divergence.

A closed/manifold mesh is not treated as proof of correct semantic topology.

## Thin-shell result — interpolation model matters

`TRUTH-003` is a shell with thickness `0.65` world units.

At resolution `24^3` (`h ≈ 0.667`) both controls are topologically wrong on the identity transform, but differently:

- MT: `1` component, genus `44`;
- Lewiner/trilinear control: `1` component, genus `5`;
- analytic truth: `2` disconnected genus-0 surfaces.

At `32^3` (`h = 0.5`):

- Lewiner/trilinear recovers `2 × genus 0` in all four tested rigid transforms;
- MT still produces `1 × genus 29` in all four transforms.

MT recovers the expected `2 × genus 0` topology at the tested identity configuration only by `48^3` (`h ≈ 0.333`).

This is bounded evidence that the tetrahedral interpolation model can require materially more resolution than the cube-trilinear model for the same sampled corner data.

It is not a universal resolution ratio.

## Phase / transform sensitivity

At shell resolution `24^3`, the external cube-trilinear/Lewiner pressure control changes outcome under phase/translation:

- identity / rotated: one high-genus component;
- translated: three components with mixed topology;
- compound: the expected two genus-0 components.

At `32^3`, that same external control is stable across all four tested transforms.

MT remains wrong across all four shell transforms at `32^3`.

Therefore a single scene at a single grid phase cannot establish a trustworthy resolution threshold.

## Narrow-gap result — information can disappear before triangulation

`TRUTH-007` contains three subtractive cavities. The narrowest analytic solid gap is between the central and positive-x cavities:

`gap = 0.016804152578089204` world units.

A 1001-point probe along the shortest analytic gap segment confirms that the analytic scalar field contains solid material (`f < 0`) throughout the interior of that gap.

For regular cube-trilinear fields sampled at resolutions:

- `16^3` (`h = 1`),
- `24^3` (`h ≈ 0.667`),
- `32^3` (`h = 0.5`),
- `48^3` (`h ≈ 0.333`),
- `64^3` (`h = 0.25`),

the trilinear interpolant remains on the opposite sign over the entire tested segment. The separating solid gap is absent from this bounded sampled-field representation before any triangle pattern is chosen.

At `32^3`, both MT and the external Lewiner control therefore fail to recover the analytic four-component surface topology across every tested transform. Their outputs vary between two and three components depending on phase/orientation.

This is bounded evidence of **pre-extractor information loss**. It does not establish a universal sampling theorem or prove that every possible scalar reconstruction must fail.

## External pressure result

The external pressure subset contains 13 configurations evaluated from the exact same sampled arrays used by the JS laboratory.

Within that subset:

- MT matches analytic surface topology in `7/13` configurations;
- Lewiner/trilinear matches in `9/13`;
- for the seven identity scenes at `24^3`, the Lewiner control has lower mean analytic residual than MT in every case;
- sphere, tunnel, ordinary cavities, planar cut and crease scenes are topologically sane for both controls at the bounded baseline;
- thin shell and narrow-gap repeated edits expose the important failures.

These are descriptive bounded results, not a global extractor ranking.

## What S0a proves

S0a supports these bounded claims:

- the new mesh-evidence layer can distinguish watertight/manifold status from semantic topology;
- MT implementation vertices lie on its own declared piecewise-linear source field to numerical precision;
- MT's source interpolation differs materially from the cube-trilinear interpolant;
- thin features can fail because of sampling and because of interpolation-model choice, separately;
- grid phase can materially alter a near-resolution-limit topology result;
- a sufficiently narrow analytic material gap can be absent from the sampled cube-trilinear field before extraction;
- the external pressure path can consume the same sampled arrays without becoming project architecture.

## What S0a does not prove

S0a does **not** prove:

- corrected MC33 correctness;
- that `scikit-image/Lewiner` is the canonical trilinear topology oracle;
- production suitability of MT or Lewiner;
- adaptive behavior;
- sharp-feature preservation;
- C0-H Hermite / Dual Contouring behavior;
- browser-delivered Track C UI;
- a global planet representation.

## Next gate — S0b

The next scalar-only gate is **C0-S0b: corrected-MC33 control**.

Its acceptance must use the R0/R1 reference layers rather than exact triangle-LUT equality alone. In particular it must distinguish:

1. source scalar/trilinear field semantics;
2. ambiguity/case-selection correctness;
3. topology signature;
4. implementation-specific internal triangulation;
5. final mesh geometry.

S0b should be tested first on single-cell R1 fixtures and only then on the same whole-scene sampled lattices used here.
