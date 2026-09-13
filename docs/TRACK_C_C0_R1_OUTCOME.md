# Track C C0-R1 — Single-Cell Connectivity Reference Outcome

Date: 2026-09-13
Status: **core-verified connectivity reference; no whole-scene mesher implemented**

## Purpose

R1 closes the next causality gap after R0. A correct ambiguity/interior decision is not sufficient evidence that the emitted triangle pattern represents the intended surface topology. R1 therefore defines a single-cell connectivity contract before any project MC33 implementation is allowed to claim correctness.

The contract deliberately separates:

1. exact reference triangle subdivision;
2. topology of the surface patch inside the cube;
3. degenerate/tie cases where more than one topology is explicitly permitted by the reference literature.

## Verification

- full local suite after R1: **35/35 pass**;
- syntax gate: **20 JS/MJS files pass**;
- R1 canonical connectivity report: **`5f721f52`**;
- R0 interior/reference report remains **`4e617e3f`**;
- R0 sampling report remains **`25682d57`**;
- Tournament 0 foundation regeneration remains **`fec92d0d`**.

## Connectivity vocabulary

The reference layer uses the Vega/MC33 edge IDs `0..9,A,B`. Token `C` denotes the explicit interior vertex used by some MC33 patterns such as case 10.2.

A triangle pattern can be compared at two levels:

- **exact subdivision** — canonical set of triangle edge/interior-vertex tokens;
- **topology signature** — connected surface components plus their boundary-edge connectivity after internal triangulation diagonals are eliminated.

This distinction is necessary because two triangulations can represent the same surface patch topology.

## Hard fixture families

### Figure 7 — case 10.1.1

Published values:

- `[-7,-6,2,3,2,3,-7,-6]`;
- `[-12,-10,2,3,4,6,-6,-5]`.

The full Vega selector confirms the positive face-test branch and a negative interior decision. The current Vega v5.5 LUT reference subdivision for the relevant orientation is:

- `795`, `1BA`, `789`, `3B1`.

An earlier R1 draft accidentally selected the other 10.1.1 LUT block from sign index alone. The face-test gate detected and corrected this before publication. This is direct evidence that sign classification alone is insufficient for a reliable fixture oracle.

### Figure 8 — exact face-test tie

Published values:

`[-6,-3,-3,6,4,-2,-2,-4]`.

The paper explicitly states that both MC33 case 3.1 and case 3.2 are acceptable because the bilinear face decider is exactly tied.

R1 therefore stores an **allowed set**, not one forced answer:

- case 3.1 reference subdivision: `B32`, `748`;
- case 3.2 reference subdivision: `834`, `324`, `742`, `B72`.

This prevents the test harness from inventing determinism that the mathematical input itself does not justify.

### Figure 9 — case 10.2

Published values:

`[-4,-9,5,8,8,5,-9,-4]`.

The current Vega reference uses an explicit interior vertex `C`; the eight-triangle reference pattern is frozen in R1. The presence of `C` is part of the information/projection contract and must not be silently represented as a cube-edge intersection.

### Case 13.5.2 — both orientations

Two deterministic nondegenerate cells from the R0 battery are frozen. Both pass the full case-13 selector as `13.5.2`, diagonal selector `k=1`, but one returns special interior result `1` and the other result `2`.

The corresponding current-Vega reference patterns are different, and R1 proves that their **topology signatures remain different even after irrelevant internal diagonals are removed**.

A mutation that collapses both orientations into one result remains a hard failure.

## External pressure test: scikit-image 0.26

`skimage.measure.marching_cubes(..., method='lewiner')` was run locally on the published single-cell values as a third-party observation. It is deliberately **not** treated as a golden oracle.

Observed:

- Figure 7: different internal triangle subdivision from current Vega, but the same topology signature;
- Figure 8: original signs produce the case-3.2 topology with a different internal subdivision; sign complement produces the case-3.1 reference pattern;
- Figure 9: canonical eight-triangle pattern matches the current Vega reference exactly, including the interior vertex structure.

This observation is useful because it falsifies an overly strict rule that scientific correctness requires byte-identical LUT triangulation. R1 instead requires the correct topology contract and separately records exact reference-subdivision compatibility.

## What R1 proves

R1 supports these bounded claims:

- cube-edge/interior-vertex identity is explicit and testable;
- exact triangle subdivision can be separated from surface-patch topology;
- the published Figure-8 equality case is represented as an allowed set rather than a false single answer;
- Figure-7 selection requires face-test provenance in addition to sign index and interior result;
- both special case-13.5.2 orientations are exercised and remain distinguishable at the topology-signature level;
- selected triangle-pattern mutations are detected;
- a popular independent Lewiner implementation can be used as pressure evidence without being promoted to truth.

## What R1 does not prove

R1 does **not** prove:

- complete coverage of all 256 sign configurations / all 33 MC33 case families;
- a complete project lookup table;
- correct interpolation of output vertices;
- consistent shared-face behavior across neighboring cells;
- whole-grid watertightness or topology;
- degenerate zero-valued vertex/edge policy beyond the bounded fixtures;
- production suitability or performance;
- browser rendering;
- C0-H Hermite / Dual Contouring behavior;
- adaptive LOD.

## Next gate

The next stage is **C0-S0: bounded scalar extractor implementation**.

It must not be called `corrected MC33` merely because it renders surfaces. Promotion requires, in order:

1. R0 interior/ambiguity reference gates remain green;
2. R1 single-cell connectivity/topology fixtures remain green;
3. shared-face consistency tests across paired neighboring cells;
4. whole-scene uniform-grid topology and geometry evidence;
5. explicit attribution of sampling loss versus extraction loss.

Implementation strategy remains open. A browser-native port, a carefully isolated WASM reference, or another implementation path may be used, but the test oracle must remain independent from the candidate code.
