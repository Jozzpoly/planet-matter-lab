# Planet Matter Lab — continuation readiness and C0-S0b.4 plan

**Date:** 2026-12-06 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Working branch:** revival/boot-to-planet-v0  
**Parent source baseline:** 10fa6223e1c26d68fa570f09ce387f1a0d59c9bc  
**Purpose:** restore the research intent, record current evidence and define the next campaign in dependency order. This is a continuation plan, not a claim that the open gates have passed.

## 1. Executive state

PML remains a scientific instrument for one continuous, globally curved, genuinely volumetric planetary world. The current C0-S work is not a mesher competition and not the whole product architecture. Its job is to establish a neutral scalar-only reference for the topology of the continuous cube-trilinear source field.

The strongest result is now a three-part diagnostic foundation:

1. **Cell boundary:** bilinear face topology plus a six-face boundary graph. This describes what the surface does on the cell boundary; interior grouping is explicitly not classified.
2. **Projection candidates:** X/Y/Z graph-chart stationarity candidates. These are not scalar critical points and do not prove connectivity.
3. **Cross-sectional sweep:** exact event identity/order plus certified open-slab bilinear signatures. This proves the regular contour arrangement of every open slice slab along one chosen axis, but does not yet resolve transition strata or whole-cell connected components.

The exact event-order and slab modules remain independent prototypes. They are **not integrated into** the legacy trilinearSliceSweep.js; its epsilon merge and three-probe diagnostic remain. No Reeb/event adjacency graph or whole-cell component resolver exists.

The next most valuable step is therefore **not** to write the graph immediately. It is to complete the adversarial battery and implement an independent whole-cell analytic comparison based on the opposite-face hyperbola/quadratic construction described by Grosso (2016). Then we can decide whether the event-sweep graph is the best production resolver, a complementary proof path, or both.

## 2. Current evidence ledger

All assistant-run checks in this checkpoint used exact GitHub source/test blobs in an isolated V8 compatibility harness. The harness removed ESM import/export syntax and supplied a minimal test/assert adapter. These results are useful source-level evidence, but they are **not native Node node --test**, not full npm test, not npm run check, and not npm run build.

| Component | Current focused result | What it establishes | What remains open |
|---|---:|---|---|
| Bilinear face topology | 10/10 focused Node v22.16.0 evidence in earlier isolated checkout | Face-local asymptotic connectivity predicate and singular face classifications | Full current native re-run; integration with interior topology |
| Six-face cell boundary | 18/18 focused Node v22.16.0 evidence in earlier isolated checkout | Boundary contours/cycles and explicit singular branches | Interior grouping; full current native re-run |
| Projection critical points | 8/8 focused tests; 26/26 combined three-layer overlay in earlier isolated checkout | Candidate graph-chart stationary points and unresolved anchor-line warnings | Exact anchor-line and critical-event classification |
| Legacy slice sweep | 11/11 | Regression for its current event-domain correction, including 48 cube symmetries | Still uses epsilon merge and three probes |
| Exact event ordering | 12/12 | Exact dyadic q coefficients, rational edge events, quadratic root identity/order, endpoint/outside strata, no epsilon merge | Native Node; broader degeneracy completeness |
| Exact open-slab signatures | 11/11 | Exact rational witness and invariant bilinear slice signature on regular open slabs | Whole-cell connectivity, singular transitions, graph |

Additional independent checks against the current exact prototype:

- **R1/R2 covariance:** 12 fixtures × 3 source sweep axes × 48 cube symmetries = **1,728 descriptor comparisons, zero mismatches**.
- **Independent bilinear face-classifier cross-check:** 500 deterministic random cells × X/Y/Z = **1,500 cell-axis cases**, 5,694 slabs; 4,860 regular and 834 empty; zero pairing/component-count mismatches.
- **Exact event-order stress:** 600 cells × X/Y/Z = **1,800 cases**, 8,894 ordered events, maximum 8 events per sweep, zero isolator overlaps or execution failures.
- **Full-exponent event presentation stress:** 100 cells × X/Y/Z = 300 cases, 615 edge events; all 615 diagnostic Float64 approximations finite.
- **Moderate-scale slab stress:** 120 cells × X/Y/Z = 360 certified cases, 1,419 slabs, zero thrown errors or unresolved cases.
- **Full Float64 exponent-span slab stress:** 24 cells × X/Y/Z = 72 certified cases, 302 slabs, zero thrown errors or unresolved cases.
- **Sub-ulp witness:** distinct exact edge events 1/2 and 4503599627370496/9007199254740993 both round to Float64 0.5; the exact witness is still strictly between them.

These checks are deliberately not collapsed into a single PASS. The focused suites, random differential checks and stress runs are distinct evidence classes.

## 3. Scientific meaning and proof boundary

For a fixed sweep axis, every slice is bilinear. Its four corner functions are affine in the sweep coordinate w, and its asymptotic-decider determinant q(w) is quadratic.

The exact event set therefore consists of:
- roots of the four affine slice-corner functions (sweep-parallel cube-edge crossings);
- roots of q(w);
- the cell endpoints 0 and 1.

When none of these functions has a root inside an open interval, all four corner signs and the determinant sign are invariant throughout that interval. One exact rational witness suffices to classify the bilinear slice signature there: empty, one arc, or two arcs with a specified pairing. That is an exact-sign argument for the **slice arrangement**.

It does **not** establish:
- whether a q-root is an actual in-square saddle of the slice, rather than a noncritical determinant root or a saddle outside the square;
- what happens at repeated, coincident, boundary or non-Morse events;
- how contours reconnect through critical levels;
- which boundary loops belong to one connected surface component inside the 3D cell;
- whether an entire trilinear zero surface is a disk, tunnel/cylinder, or a more singular stratified object.

Three sweep axes are three coordinate charts of the same scalar field. Their covariance is an invariance test, not three independent votes for truth.

## 4. Exactness corrections in this checkpoint

Three API details were tightened before integration:

1. **Rational presentation at extreme Float64 scales.** The exact fraction was correct, but converting its huge numerator and denominator independently to Number could produce Infinity / Infinity = NaN. The presentation conversion now scales BigInt mantissas before division. The exact numerator/denominator remains authoritative; its Float64 approximation may legitimately round to 0 or 1.
2. **Published determinant-root isolators.** orderedEvents had refined irrational root intervals against rational edge events, but the separate determinantRoots diagnostic list had been serialized too early. Both public views now serialize from the same internal root objects after the rational-neighbour comparison loop. A regression checks identical refined bounds and non-overlap with every rational edge event.
3. **Open-slab witness selection.** The previous witness finder used a fixed 8,192 midpoint-bisection loop for rational/irrational neighbours. It is replaced by adaptive dyadic candidates (bit precision doubles up to a conservative 65,536-bit ceiling), each compared to the algebraic root by an exact predicate. If the bound is insufficient, the result remains unresolved rather than inventing a witness.

Current focused source-blob V8 results after these changes: legacy sweep 11/11, exact event ordering 12/12, slab signatures 11/11.

## 5. Next campaign — C0-S0b.4, in dependency order

### 5.1 Freeze the fixture contract before implementing new topology

Create one canonical fixture envelope:
- fixture ID and source URL/repository/commit;
- original source corner order and explicit mapping to PML's canonical order;
- exact binary64 values as the actual input data (do not round in JSON or docs);
- isovalue/subtraction convention;
- expected classification and its source (analytic proof, published dataset, implementation output, or approximate reference);
- symmetry/scale/sign transform lineage;
- degeneracy label and expected unresolved behavior.

Do not copy a fixture array without recording its corner convention.

**Corner mapping is a hard prerequisite.** Grosso's paper uses:
- f0=(0,0,0), f1=(1,0,0), f2=(0,1,0), f3=(1,1,0),
- f4=(0,0,1), f5=(1,0,1), f6=(0,1,1), f7=(1,1,1).

PML's canonical value array is ordered:
- PML0=(0,0,0), PML1=(0,1,0), PML2=(1,1,0), PML3=(1,0,0),
- PML4=(0,0,1), PML5=(0,1,1), PML6=(1,1,1), PML7=(1,0,1).

Therefore the exact map from Grosso paper values to PML indices is:
- f0→PML0, f1→PML3, f2→PML1, f3→PML2,
- f4→PML4, f5→PML7, f6→PML5, f7→PML6.

Test this mapping with coordinate-labelled synthetic fields before importing any published fixture.

### 5.2 Add the independent opposite-face quadratic reference

Use Grosso (2016), “Construction of Topologically Correct and Manifold Isosurfaces”, as a separate analytic pressure/reference path:
- For each of the three pairs of opposite faces, intersect the corresponding bilinear isocontours (hyperbolic arcs).
- The intersection coordinates are governed by a quadratic equation; derive all three equations in PML's canonical corner order.
- Classify real roots, roots in [0,1]², denominator/asymptote cases and whether paired roots lie on the same side of the relevant asymptotes.
- The paper's Proposition 1 characterizes a tunnel/cylinder through two valid intersection points for each opposite-face pair plus the same-side condition; Proposition 2 describes six axial lines and the inner hexagon.
- Treat discriminant-zero, denominator-zero, root-on-boundary, coincident-line and other singular cases as explicit strata/unresolved until separately derived.

For the w=0 / w=1 pair, the paper defines:
- g0(u)=f0(1-u)+f1u
- g1(u)=f2(1-u)+f3u
- g0_tilde(u)=f4(1-u)+f5u
- g1_tilde(u)=f6(1-u)+f7u

The two face hyperbolas satisfy:
- i0=(1-v)g0(u)+v g1(u)
- i0=(1-v)g0_tilde(u)+v g1_tilde(u)

Eliminating v yields a quadratic a u²+b u+c=0. The paper gives:
- a=(f5-f4)(f0+f3-f1-f2) - (f1-f0)(f4+f7-f5-f6)
- b=(i0-f0)(f4+f7-f5-f6) - (f1-f0)(f6-f4) - (i0-f4)(f0+f3-f1-f2) + (f5-f4)(f2-f0)
- c=(i0-f0)(f6-f4) - (i0-f4)(f2-f0)

For each exact root u, recover v using the rational face formula only if its denominator is nonzero; otherwise return an explicit asymptote/degenerate classification rather than dividing. Derive corresponding formulas for the other two opposite-face pairs by coordinate permutation and verify them from first principles.

The paper's tunnel criterion is powerful but its generic proposition is not a complete PML singular/non-manifold contract. Re-derive it, preserve the trilinear truth and audit all assumptions. The analytic method is a differential classification path, not an unquestioned oracle for every degenerate case.

### 5.3 Classify q-roots before building transitions

A root of the slice determinant q(w)=0 is not automatically an in-square saddle. For a bilinear slice:
B(u,v)=a+bu+cv+eta*u*v.

A generic saddle candidate requires eta≠0 and:
u_s=-c/eta, v_s=-b/eta.

At an algebraic q-root, classify exactly:
- eta=0 (non-generic/degenerate; do not divide);
- 0<u_s<1 and 0<v_s<1 (interior saddle);
- equality at a square boundary (boundary saddle/edge stratum);
- saddle outside the square (noncritical determinant root for this cell slice);
- repeated q-root and coincidences with edge/corner events.

These predicates can be reduced to the sign of a linear polynomial at a rational or quadratic-algebraic root. Reuse exact root-vs-rational comparison; do not use rounded root coordinates or a geometric epsilon.

### 5.4 Freeze the adversarial fixtures

Required categories:
- all committed R1 and R2 fixtures, all 48 cube symmetries, X/Y/Z, sign complement and power-of-two scale;
- MCPro MC4/7/10/12/13 tunnel examples and MC13 contour-12-vertex cases;
- MCPro edge tunnel, singular tunnel, rotated/flipped singular tunnel, degenerated tunnel and intersecting-plane cases;
- exact-isovalue corners, diagonal corners, edges, double-singular edges, wedges and coincident faces;
- corrected-MC33 ambiguous configuration 13.5 and its published datasets;
- near-zero discriminants, repeated determinant roots, roots coincident with edge events, persistent zero edges, identically-zero q and anchor-line candidates;
- adjacent-cell shared-face tests under opposite face orientations.

MCPro is a procedural donor, not a gold oracle. Its tests use a finite subdivision-101 trilinear reference for some cases. Keep that as approximate pressure evidence and do not label it exact truth. Import its fixtures only after auditing its original corner mapping and source commit. Preserve its MIT notice if source code is reused; do not copy paper figures/text.

### 5.5 Add independent implementation/data pressure

- **Grosso 2016:** analytic opposite-face quadratic method; a candidate independent whole-cell classification reference.
- **Corrected-MC33:** published corrected implementation and public datasets/random grids; use especially for case 13.5 and adversarial examples.
- **CGAL TMC:** offline differential implementation documented as producing output homeomorphic to the trilinear interpolant inside each cube under its stated conditions. Use as another comparison, not a runtime dependency and not the sole oracle.
- **PML analytic fixtures:** exact polynomial/zero-set cases with a derivation and expected connectivity. These are the strongest oracle cases because their truth is independent of triangulation code.

### 5.6 Build transition templates and the event graph only after comparison

Only after the analytical reference, exact event-stratum classification and adversarial fixture battery agree:
- **Regular slab:** each contour component becomes a typed slab arc with its two square-edge identities and exact witness/signature.
- **Interior saddle:** four local branches reconnect through the bilinear saddle cross; exact before/at/after signatures determine the transition.
- **Sweep-edge/corner event:** classify how an arc endpoint crosses a square corner and transfers between two adjacent side-face traces.
- **Endpoint event:** attach the event to the appropriate cube-face boundary contour; endpoints are boundary strata, not interior split events.
- **Repeated/singular/coincident/anchor-line event:** typed non-ordinary node or explicit unresolved state.

Do not infer adjacency from approximate coordinate proximity. Use canonical edge/face identities and exact event identity.

Then attach the first and last sweep slabs to canonical contours on the two end faces, attach the four in-slice traces to their side-face contour records, build X/Y/Z graphs independently and compare physical component partitions by algebraic identity/boundary-loop identity. X/Y/Z agreement is covariance evidence, not independent truth.

### 5.7 C0-S0b exit criteria

A successful topology-only cell descriptor must return:
- canonical boundary loops/contours;
- connected surface component grouping across the cell interior;
- disk/tunnel or other proven component class where derivable;
- explicit regular, singular, coincident, non-manifold and unresolved strata;
- source fixture, predicate and algorithm version references.

Do not call C0-S0b complete until the full adversarial battery, shared-cell agreement and independent reference checks pass. Triangulation remains a separate projection step.

## 6. Campaign 0 and EVD remain parallel prerequisites

EVD audit is complete; EVD implementation is not. Current RunRecord preserves useful manifest/candidate/metric material but does not bind source commit/tree, built payload digest, browser runtime, truth/information contract or measurement implementation. FNV-1a 32-bit is a short legacy key, not an integrity digest. The build/serve path emits no source/build manifest.

Implement additively:
1. Generate a sorted path-and-bytes SHA-256 source manifest; if .git exists, record commit/tree and clean/dirty state. For ZIPs without .git, commit/tree must be null/unknown.
2. Generate a separate SHA-256 digest for the actual runtime-delivered/build payload (avoid manifest self-reference).
3. Make that manifest available to browser runs; record browser runtime separately from Node build/server toolchain.
4. Add a versioned provenance envelope to new runs. Preserve schema-v1 records, old reportId and legacy manifestHash.
5. Add descriptor-level truth-model, source field, information-contract, extraction/interpolation and measurement-method identifiers incrementally.
6. Verify deterministic reruns, changed source, dirty source, package-without-git, changed manifest and same payload on two browser runtimes.

Campaign 0 remains open until the exact complete checkout passes native npm test, npm run check, npm run build, focused P0/link/build-contract tests and package-to-source provenance. Do not trigger manual-only Actions without explicit Owner approval.

## 7. Other lanes and ordering

- **Lane L:** keep the current Workbench/Planet specimen usable. Avoid UI redesign unless a concrete experiment is blocked by the current instrument. The local browser build ID does not attest source SHA.
- **C0-H:** only after C0-S has a neutral, trustworthy scalar topology descriptor.
- **C0-E:** only after C0-H; semantic features are an additional information contract, not hidden privileges in C0-S.
- **Matter meaning/ownership and local field transactions:** separate prerequisites. A mesh/view update is not a matter edit.
- **Track D:** adaptive publication follows static source/truth and local transaction contracts.
- **Tracks B/E:** bounded storage/locality and global-geometry experiments may proceed once the shared provenance envelope exists; do not use them as evidence for C0-S.
- **Exact structures/dynamic regimes:** after static topology/ownership and persistence foundations.
- **P2/P3 patch publication:** do not prioritize unless a specific experiment requires their verified geometry/section contract.

## 8. Next-session boot sequence

1. Resolve the live ref of revival/boot-to-planet-v0; do not assume the HEAD written in this note remains current.
2. Read AI_HANDOFF.md, this note, the C0-S0b candidate review, the exact event-order note, the slab-signature note and the EVD audit.
3. Re-fetch the source/test blobs from the live branch and rerun the focused isolated harness if native Node remains unavailable. Do not treat blob-harness PASS as repository PASS.
4. First implement the Grosso opposite-face quadratic reference and exact q-root/eta/saddle classification. Start with one opposite-face pair, derive the formula and corner mapping, then add all three pairs and degeneracy contracts.
5. Import MCPro and C-MC33 fixtures only after corner-order mapping and provenance are explicit.
6. Do not integrate the event graph into the legacy sweep until the independent classification and adversarial tests agree.
7. Do not ask the Owner to download a new ZIP or restart the local server. No Owner action, renderer change or Actions dispatch is needed for this research checkpoint.

## 9. Operating boundary

Only revival/boot-to-planet-v0 is writable. main and research/track-c-c0 remain read-only. This note does not authorize renderer/LOD changes, whole-grid extraction, field-derived edits, ownership transactions or an Owner launch/test action.
