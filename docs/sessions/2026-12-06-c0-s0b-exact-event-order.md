# C0-S0b.2 — exact algebraic event ordering prototype

**Date:** 2026-12-06 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Branch:** revival/boot-to-planet-v0  
**Parent source baseline:** 4980261d3ae15433be0151d8e13cd9e133dcd78c  
**Scope:** independent value-only event analysis. The existing `trilinearSliceSweep.js` remains unchanged by this subgate; no renderer, mesh, matter authority, or event graph was modified.

## 1. Purpose

C0-S0b cannot build a trustworthy adjacency graph while event levels are ordered and merged by floating-point epsilon. The new primitive isolates the exact event set for one axis of one cube-trilinear cell:

- roots of the bilinear slice determinant `q(w)`, an exact polynomial of degree at most two over the represented binary64 corner values;
- roots of the four affine sweep-parallel edge functions, represented as exact rational fractions;
- the two cell endpoints, represented as exact rationals.

This primitive is intentionally independent of the legacy sweep until the next slab-signature gate passes.

## 2. New artifacts

- `src/core/surface/trilinearSweepEventOrder.js` — blob `3aa60b92452a815af22d1a7e24e28155eb5532a4`.
- `tests/trilinear-sweep-event-order.test.js` — blob `f2e4885a0d81fbc57338e041a0f8fa28cc1247cf`.

The module has no external runtime dependency.

## 3. Exact construction

### 3.1 Integer determinant polynomial

Each finite input Float64 is decoded into its exact dyadic significand and exponent. The three dyadic coefficients of `q(w)=q0+q1*w+q2*w²` are formed with BigInt arithmetic. The common power of two is removed, then the integer coefficients are divided by their common gcd. This yields a primitive integer polynomial with the same exact roots as the polynomial represented by the input binary64 values.

Polynomial degree and discriminant are exact. The module separates:
- nonzero constant polynomial — no determinant roots;
- linear polynomial — one exact rational root;
- quadratic with negative discriminant — no real roots;
- repeated quadratic root — one exact rational event with multiplicity two;
- positive perfect-square discriminant — two exact rational roots;
- positive non-square discriminant — two simple irrational roots.

### 3.2 Irrational root isolation

For a quadratic with positive non-square discriminant, the vertex `-B/(2A)` is an exact rational separator between the two roots after normalizing `A>0`. A Cauchy root bound supplies exact rational outer endpoints. The polynomial has opposite exact signs at each pair of endpoints, so each bracket contains exactly one simple root. The implementation then narrows these brackets by exact rational evaluation/sign comparisons.

Each irrational root is compared against every rational edge event and both cell endpoints. Its final isolating interval is tightened against those rational levels, so the published root intervals are disjoint from all rational neighbours. The two roots of one quadratic are separated by the rational vertex. No decimal coordinate or epsilon participates in event identity or ordering.

This is a quadratic-specific isolator, not a generic polynomial solver or a new numerical dependency. General exact root-counting references such as [FLINT's integer polynomial root-isolation notes](https://flintlib.org/doc/algorithms/polynomials/real-roots-integers.html) provide broader algorithmic context; the current degree-two case uses its simpler exact vertex/sign structure.

### 3.3 Sweep-edge events and equality

A strict sign-crossing edge root is computed as the exact rational `lower/(lower-upper)` from the exact dyadic endpoint values. Rational values are reduced by gcd and compared by cross multiplication. A rational determinant root and an edge crossing at exactly the same level are merged into one event with both source identities. Different fractions remain distinct even when both round to the same Float64 approximation.

The unit-cell endpoints are explicit boundary nodes. Determinant roots outside `[0,1]` remain diagnostics and never enter the in-cell event order. Exact-zero sweep corners and coincident sweep-parallel edges are separate boundary strata. An identically-zero `q(w)` is labelled `identically-zero-event-polynomial` with `intervalCount: null`, not silently treated as a collection of ordinary slabs.

## 4. Falsification suite and results

The nine focused tests cover:

1. two irrational determinant roots and their exact ordering relative to rational edge crossings;
2. two rational determinant roots exactly coincident with edge crossings;
3. a repeated determinant root retained as one event with multiple edge attachments;
4. two distinct rational edge crossings separated by less than one Float64 machine epsilon;
5. outside-cell repeated roots at `w=2` and `w=-1`;
6. the full 48 cube symmetries for a generic R2 cell;
7. positive power-of-two scalar rescaling and global sign complement;
8. an identically-zero determinant polynomial;
9. determinant roots at both unit-cell endpoints.

**Sub-ulp witness:** the two edge levels are exactly `1/2` and `4503599627370496/9007199254740993`. Both have the same Float64 approximation `0.5`; the fractions are not equal and the event order preserves both. Their separation is smaller than one binary64 machine epsilon and far below the legacy `EVENT_MERGE_TOLERANCE` used in the existing sweep.

**Focused result:** 9/9 test bodies passed in an isolated V8 harness after re-fetching the exact source/test blobs from GitHub. This is not native Node `node --test`, not full `npm test`, not `npm run check`, and not a build receipt.

**Deterministic stress result:** 600 finite random cells with binary exponents selected from [-900,900] were analyzed on X/Y/Z (1,800 cell-axis cases). The harness checked exact non-overlap/order of every pair of published isolating intervals. It processed 8,894 ordered events, at most eight events per axis, with zero ordering failures and zero execution failures. This is an isolated deterministic V8 stress run, not a committed native test receipt.

## 5. What this does not establish

- The new analyzer is not yet wired into `trilinearSliceSweep.js`; the legacy `EVENT_MERGE_TOLERANCE` remains in use there.
- It does not yet produce a rational witness and exact bilinear contour signature for every open slab.
- It does not certify constant interval topology or any 3D surface connected component.
- It does not build the event/Reeb adjacency graph or attach it to the six-face boundary graph.
- It does not classify every persistent zero-edge, singular, anchor-line or non-manifold stratum into a fully accepted topology contract.
- It has not been run with native Node or against the complete repository test/check/build gate.

The result is a project-owned exact event-identity and ordering prototype, not a C0-S0b topology PASS.

## 6. Next subgate — C0-S0b.3

For every adjacent pair of exact event records, construct a rational witness strictly inside the open slab. Use the event isolating intervals to guarantee strict placement. Evaluate all four affine slice-corner functions and the determinant polynomial exactly at that witness. If no corner function and no determinant root lies in the slab, their signs are invariant throughout it; derive the bilinear slice signature from these signs. Any persistent zero-edge, identically-zero determinant, singular or unsupported stratum must return an explicit non-ordinary/unresolved result.

Only after this slab-signature gate passes should the exact order source the production sweep partition and the event-adjacency graph. Six-face attachment and X/Y/Z component reconciliation remain later gates.

## 7. Operating boundary

Only `revival/boot-to-planet-v0` is writable. `main` and `research/track-c-c0` remain read-only. No Actions workflow or Owner launch/test action was triggered.
