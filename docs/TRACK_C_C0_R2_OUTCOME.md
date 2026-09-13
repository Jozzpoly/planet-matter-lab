# Track C C0-R2 — Trilinear Topology Reference Gate Outcome

Date: 2026-09-13
Status: **core-verified topology reference gate; no S0b whole-grid extractor yet**

## Purpose

R2 strengthens the scalar-control research layer before implementing a project-native trilinear extractor.

It separates two questions that previous work tended to conflate:

1. what contour loops are forced on the six faces of one trilinear cell;
2. how those boundary loops are grouped into connected surface components through the cell interior.

R2 does not define correctness as equality with one historical lookup table. The scientific target is the topology of the continuous trilinear interpolant implied by the eight corner samples.

## Verification

- full local JS test suite: **50/50 pass**;
- syntax gate: **29 JS/MJS files pass**;
- legacy Tournament 0 regeneration: **`fec92d0d`**;
- R0 interior-reference report: **`4e617e3f`**;
- pre-extractor sampling report: **`25682d57`**;
- R1 connectivity report: **`5f721f52`**;
- S0a core report: **`610799e7`**;
- S0a external-pressure report: **`203f9258`**;
- R2 boundary/refinement report: **`737d68c9`**;
- R2 contemporary-Lewiner kill-fixture report: **`53fa0b8d`**.

All previously accepted hashes above remained unchanged while adding R2.

## Table-independent face topology

R2 adds a cell boundary resolver that does not consult the Vega/MC33 triangle LUT.

For each of the six cube faces it:

- detects which cube edges cross the zero level;
- handles ordinary two-crossing faces directly;
- resolves alternating-sign four-crossing faces with the bilinear asymptotic decider;
- assembles the resulting face segments into canonical boundary loops.

An early version incorrectly reused `MC33_faceTests()` as if it were a context-free face decider. A random sign-complement battery falsified that assumption. The implementation was replaced by the direct bilinear decision before R2 was accepted.

Current bounded evidence:

- all R1 hard fixtures have the expected boundary loops;
- the exact-tie Figure 8 fixture resolves to one of its explicitly allowed boundary topologies;
- 2,048 deterministic nondegenerate random cells preserve boundary loops under global sign complement.

## Independent interior pressure oracle

Boundary loops do not determine how surface patches connect through the cell interior.

R2 therefore evaluates the exact trilinear polynomial implied by the original eight corner samples on progressively finer regular lattices, then reconstructs only for connectivity measurement at:

- `17^3`;
- `33^3`;
- `65^3`.

This is deliberately a **numeric pressure oracle**, not a symbolic proof or production algorithm.

For the six R1 fixture families:

- unstable across refinement: **0**;
- hard topology mismatches: **0**;
- report hash: **`737d68c9`**.

The two `13.5.2` orientations remain distinct under refinement. One groups the first two relevant boundary loops while leaving the third separate; the other groups the latter two. This agrees with the topology distinction encoded by the independent R1 fixtures without requiring exact triangle-table equality.

## Contemporary Lewiner falsification

R2 also pressure-tested the currently installed `scikit-image 0.26.0` Lewiner implementation directly on one-cell trilinear data.

Discovery battery:

- deterministic seed: `0x5b0b2026`;
- attempted random cells: **600**;
- stable direct-vs-refined topology mismatches discovered: **8**;
- refinement-unstable candidate excluded from hard evidence: **1**.

The eight hard cells were frozen and re-evaluated at `17^3`, `33^3`, and `65^3`.

Results:

- hard fixtures passing their frozen contract: **8/8**;
- stable refinement failures: **0**;
- direct one-cell Lewiner still disagrees with the refined trilinear topology: **8/8**;
- boundary-loop mismatches: **0**.

The failure is therefore isolated to **interior component grouping**, not face connectivity.

The fixture set contains both directions of failure:

- **5 false splits** — direct Lewiner produces separate surface components where refinement yields one connected component;
- **3 false joins** — direct Lewiner connects boundary loops that refinement keeps on separate components.

Representative sign masks include `0x3d`, `0xc1`, `0x35`, `0xeb`, `0x45`, `0xc2`, and `0x7d`.

This does not establish that refinement is an exact proof. It establishes a reproducible contemporary kill battery that a claimed trilinear-topology-preserving resolver must explain or survive.

## TPMC research correction

The independent TPMC line is now relevant to Track C.

`dune-tpmc` describes its target explicitly as topology-preserving reconstruction of P1/Q1 level sets, exposes connectivity patterns for the reconstructed subdomains, and separates ambiguous-case tests from later decomposition. Its implementation uses face and interior tests routed through generated tables and can reconstruct both the interface and the two cut-cell domains.

Important interpretation for this project:

- TPMC is not evidence that one magic interior formula solves the problem;
- its broader guarantee is associated with the combination of topology tests, case routing, generated decompositions, and connectivity contracts;
- its cut-cell/domain outputs make it relevant beyond rendering, potentially as a future reference for volumetric/collision/physics projections.

TPMC is therefore a **serious independent reference family**, not yet a selected Planet Matter Lab architecture or donor.

Primary references inspected for this gate:

- Christian Engwer and Andreas Nüßing, *Geometric Integration Over Irregular Domains with Topologic Guarantees*;
- `dune-tpmc` / `tpmc/tpmc` implementation and documentation;
- Vega, Abache, Coll, current MC33 implementation and 2019 JCGT paper;
- current `scikit-image 0.26.0` Lewiner implementation as external pressure evidence.

## What R2 proves

Within the bounded fixture and random batteries used here:

- cell-face contour topology can be recovered independently of an MC33 triangle LUT;
- the project can distinguish boundary ambiguity from interior-connectivity ambiguity;
- R1's difficult trilinear fixtures remain stable under three refinement levels;
- exact triangle equality is not required to compare scientific topology;
- current `scikit-image 0.26.0` Lewiner is falsified as a golden topology oracle on eight reproducible one-cell cases;
- the new kill fixtures exercise both false-join and false-split failures while holding boundary loops fixed.

## What R2 does not prove

R2 does **not** prove:

- a symbolic/exact classifier for every trilinear interior ambiguity;
- that `65^3` refinement cannot miss a feature at a smaller scale;
- a complete project-native MC33/TPMC implementation;
- a whole-grid crack-free or topology-preserving surface extractor;
- manifoldness across adjacent cell decisions;
- exact handling of zero/equality/degenerate corner cases;
- production performance;
- sharp-feature preservation;
- adaptive LOD or coarse/fine transitions;
- browser-delivered Track C UI correctness.

## Next gate: S0b

S0b should no longer mean “copy corrected MC33”.

The next candidate should implement a **web-native trilinear topology resolver** with three separable contracts:

1. boundary loops from exact edge crossings + face asymptotic decisions;
2. interior component grouping from a testable trilinear-topology decision layer;
3. triangulation/decomposition as a downstream representation choice.

The first S0b acceptance battery must include:

- all R1 fixtures;
- all eight R2 Lewiner kill fixtures;
- sign-complement checks;
- randomized cells against the refinement pressure oracle, excluding refinement-unstable cells from hard evidence;
- a deliberately broken interior-grouping policy that the battery must kill.

Only after the topology resolver survives those gates should a whole-scene trilinear mesh be built and compared with the S0a Marching Tetrahedra secondary control.
