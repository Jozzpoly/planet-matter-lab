# MCC-001 — Cut, Lift, Place: Reference Design v1

**Date:** 2026-12-10 (Europe/Warsaw)  
**Campaign:** Wave 001 — World Truth and Material Continuity  
**Design baseline:** `9c7722cf4b4088eb51fb8eb170611dd4a38b7e90`  
**Status:** exact reference fixture plus a test-only rational oracle. The original 12 oracle cases were historically replayed in a V8 tool-isolate. Test checkpoint `202fd49` added three exact-rational checks for positive-span boundedness, independent local-box total extraction volume and cutter-local A/B material volumes. The latest test extension (commit `34ee089`) adds an independent exact box-spline comparison of source/extracted/remainder first and second moments. The new test is committed but has not been run with native `node --test` or the full package gate; its formula prototype was separately checked with Python `Fraction`, not by executing the committed test body. Shared feasibility/vertex/face reconstruction, general topology/interface assumptions and production custody remain unvalidated; no production matter architecture has been selected.

This document makes the first material-continuity experiment concrete enough to implement and attack. It deliberately defines an exact, small local specimen. It does not claim that a polyhedral representation is the future planet representation.

---

## 1. Why this experiment exists

The current repository has two useful but separate capabilities:

- `OwnershipLedger` tracks abstract batches with scalar mass, one aggregate composition map, owner, provenance and transaction versions.
- The geometric path describes occupied/empty space and derives projections, but the current `UniformCartesianField` is a binary centre-sampled occupancy array and the current `PlanetWorldQuery` explicitly reports material identity as unavailable.

MAT-001 and MAT-002 validate aggregate scalar transfer and recovery behavior. They do not select a spatial region, integrate its local composition, produce fragment geometry, or connect a detached body back to a changed source region.

A concrete counterexample exposes the gap. If one source batch is a mixture whose composition varies by position, splitting it by a scalar mass ratio assigns the same global average composition to the extracted portion. That is wrong whenever the extracted region has a different local composition. A ledger cannot infer spatial composition from one aggregate batch.

MCC-001 tests the missing bridge: **a spatially selected part of a non-uniform material body becomes a separate, movable material domain while the source remainder and the extracted domain still account for the original matter.**

## 2. Scope and deliberate non-goals

The first reference fixture tests:

- one bounded 3D source body embedded in global Euclidean coordinates;
- two bonded material regions with different densities and compositions;
- an asymmetric finite extraction volume;
- a cut that crosses both a material interface and an artificial storage boundary;
- an accessible cut that intersects an exterior face of the source;
- a detached composite rigid body with measurable mass properties;
- a rigid transform to a new location in the same world;
- placement as a stationary material body in the destination region;
- source/destination state transition, duplicate request and stale-revision behavior;
- exact semantic serialization requirements and a clearly separated durable-persistence gate.

It does **not** test or prove:

- a complete planet, global planetary curvature or gravity;
- a player tool, locomotion, contact solver or fracture mechanics;
- elastic/plastic deformation, damage, cracking inside the extracted fragment or granular flow;
- porosity, pore fluids, multiple phases, temperature or chemistry;
- arbitrary non-convex extraction, arbitrary CSG, arbitrary topology changes;
- planet-scale storage, streaming, LOD or performance;
- durable browser persistence until a real storage backend has been exercised across an actual unload/reload or process restart.

A passing result is only a bounded proof that this material operation can be represented and recovered without faking spatial identity or material balance.

## 3. Exact reference specimen

All coordinates are in world units (`wu`). The fixture is a deliberately bounded rock outcrop in the same global 3D coordinate convention as PML. It is not a local patch-world or a separate simulation coordinate system.

### 3.1 Source body

The initial solid domain is the closed rectangular parallelepiped:

```text
D = [-4, 4] × [-3, 3] × [-2, 2]
```

Its volume is exactly:

```text
V(D) = 8 × 6 × 4 = 192 wu³
```

The outer face `y = 3` is exposed to the surrounding air. The extraction below intersects this face, creating an open notch rather than an inaccessible enclosed cavity.

### 3.2 Material interface and material laws

The two material domains are separated by the exact plane:

```text
x + 2y - z = 15/4
```

Material A occupies the side `x + 2y - z ≤ 15/4`. Material B occupies the opposite side. The interface itself has zero volume and is not a void or fracture.

| Property | Material A | Material B |
|---|---:|---:|
| Intrinsic density | 5/2 mass·wu⁻³ | 7/2 mass·wu⁻³ |
| Silicate mass fraction | 3/4 | 1/5 |
| Iron mass fraction | 1/4 | 4/5 |
| Initial porosity | 0 | 0 |
| Phase | Solid | Solid |

Composition fractions are explicitly **mass fractions**, not volume fractions. Density is uniform within each material region. The two regions are assumed perfectly bonded for this kinematic extraction experiment: after detachment they form one composite rigid body with an internal material interface. No strength or fracture law is implied.

### 3.3 Artificial storage boundary

The first artificial partition is:

```text
x = 0
```

It has no physical meaning. It is not a material interface, fracture, wall, gravity boundary or ownership boundary. The extraction intersects it.

The same experiment must later be evaluated with alternative partitions, including a shifted plane `x = 1/4` and a multi-region partition. Partition layout may affect data scheduling and invalidation, but may not change extracted material, composition, geometry or mass properties.

### 3.4 Asymmetric extraction operand

The extraction tool is an oriented rectangular prism. Its centre is:

```text
c = (1/4, 9/5, 0)
```

Its orientation is the exact rational rotation:

```text
       1   [-3   4  12]
R  =  ---  [12  -3   4]
      13   [ 4  12  -3]
```

The matrix is orthonormal with determinant +1. Its columns are the three local cutter axes. Its local half-extents are:

```text
h = (6/5, 9/10, 7/10)
```

For a point `p`, define local cutter coordinates:

```text
u = Rᵀ (p - c)
```

The cutter volume is:

```text
C = { p : |u₁| ≤ 6/5, |u₂| ≤ 9/10, |u₃| ≤ 7/10 }
```

The selected material is not all of `C`; it is exactly:

```text
E = D ∩ C
```

This intersection is intentional:

- the cutter crosses `x = 0`, so it crosses the artificial storage partition;
- the cutter crosses `x + 2y - z = 15/4`, so it extracts both material types;
- the cutter extends beyond `y = 3`, so the extracted volume opens onto the exposed source face;
- the remaining source is still one connected body with a notch;
- the extracted domain is one convex polyhedron, containing both bonded material regions.

The cutter is asymmetric in world orientation and is not aligned to the principal axes. All fixture coefficients are rational so the reference oracle can use exact rational arithmetic.

### 3.5 Exact placement and intersection sanity checks

The cutter's world-axis half-widths follow directly from the absolute row sums of `R` weighted by `h`:

```text
halfWidthX = 6/5
halfWidthY = 199/130
halfWidthZ = 177/130
```

Therefore its world-axis bounds are:

```text
x: [-19/20, 29/20]       crosses x=0; remains inside [-4,4]
y: [7/26, 433/130]       crosses y=3; remains inside [-3,3] otherwise
z: [-177/130, 177/130]   remains inside [-2,2]
```

Thus the cutter intersects only the intended exposed source face `y=3`, not the source's side or bottom faces.

For the material interface normal `n=(1,2,-1)`:

```text
Rᵀ n = (17, -14, 23) / 13
n·c = 77/20
range of n·p over C = [19/260, 1983/260]
material interface = 15/4 = 975/260
```

The interface value lies strictly inside the cutter range, so both material regions are intersected with non-zero volume. The cutter centre is on the B side, but the extraction is not compositionally uniform.

The destination 90° Z rotation maps the source cutter's y-span onto world X. With the destination centre of mass at `x=8`, the complete transformed fragment remains beyond the source block's `x=4` face even under the conservative full-span bound:
`8 - (433/130 - 7/26) = 8 - 199/65 = 321/65 > 4`.
This gives a clear non-overlap witness without relying on candidate collision code.

### 3.6 Destination placement

The extracted body's reference mass centroid and inertia tensor are computed from the exact per-material geometry. The body is then moved as one rigid composite:

- desired destination centre of mass: `(8, 0, 0)`;
- destination orientation: a 90° rotation about world Z;
- pose is defined from the source body's own centre-of-mass frame, not by translating its original world-space origin.

The destination is outside the original source block. There is no contact or settling solver in this fixture. “Place” means commit the same material domain at a new world-space transform as a stationary material body. It does not mean that the system has solved impact, friction, support, or terrain consolidation.

---

## 4. Independent exact reference oracle

The oracle is a test/reference implementation. It must not import or call the candidate extractor, candidate mass integrator, candidate mesher, candidate spatial index or candidate transaction code.

### 4.1 Geometry as rational half-spaces

Represent every convex region as a list of inequalities:

```text
aᵢ · x ≤ bᵢ
```

All source, material and cutter planes have rational coefficients. The oracle uses reduced `BigInt` rational values for intersection and integration.

For each convex region:

1. Enumerate every triple of boundary planes.
2. Solve the 3×3 system with exact rational determinants; skip singular triples.
3. Retain only points satisfying every half-space exactly.
4. Deduplicate vertices by canonical rational coordinates.
5. For each active plane, collect its coplanar vertices.
6. Project the face by dropping a non-zero normal coordinate and construct a 2D convex hull using exact rational orientation tests.
7. Orient each face consistently with its outward half-space normal.
8. Triangulate each face and form a tetrahedral fan around an interior point of the convex polyhedron.

The source material regions are:

```text
D_A = D ∩ {x + 2y - z ≤ 15/4}
D_B = D ∩ {x + 2y - z ≥ 15/4}
```

The extracted material domains are:

```text
E_A = E ∩ D_A
E_B = E ∩ D_B
```

The source remainder must also be measured spatially, not inferred only from a ledger total. Let the six cutter inequalities be `H₁ ... H₆`. A disjoint (up to shared zero-volume boundaries) convex decomposition of the remainder is:

```text
D \ C =
  (D ∩ ¬H₁)
  ∪ (D ∩ H₁ ∩ ¬H₂)
  ∪ (D ∩ H₁ ∩ H₂ ∩ ¬H₃)
  ∪ ...
  ∪ (D ∩ H₁ ∩ ... ∩ H₅ ∩ ¬H₆)
```

Intersect each piece with `D_A` and `D_B`. This yields exact source-remainder pieces without assuming the production representation's subtraction algorithm.

### 4.2 Exact mass, composition and rigid-body properties

For each material polyhedron, the oracle integrates volume and spatial moments from tetrahedra.

For a tetrahedron with vertices `v₀ ... v₃` and signed volume `Vₜ`:

```text
∫ x dV = Vₜ / 4 × Σ vᵢ

∫ x xᵀ dV =
  Vₜ / 20 × [ (Σ vᵢ)(Σ vᵢ)ᵀ + Σ(vᵢ vᵢᵀ) ]
```

For material `m` with density `ρₘ`:

```text
massₘ = ρₘ × volumeₘ
massMomentₘ = ρₘ × ∫ x dV
secondMomentₘ = ρₘ × ∫ x xᵀ dV
```

Sum the two materials. From the total mass and first moment derive the centre of mass. Derive inertia about the origin from the second moment and shift it to the centre of mass with the parallel-axis theorem.

For each material, constituent masses are derived from its declared mass fractions. This produces exact expectations for:

- source A/B volume and mass;
- extracted A/B volume and mass;
- remaining A/B volume and mass;
- extracted silicate and iron mass;
- source-remainder silicate and iron mass;
- total centre of mass;
- complete symmetric inertia tensor.

No candidate mesh or sampled field may calculate its own expected values.

### 4.3 Independent membership checks

The reference also exposes exact point-membership predicates for:

- initial source material;
- extraction operand and extracted material;
- remaining source;
- artificial partition labels (diagnostic only);
- translated/rotated destination fragment.

Use deterministic points in cell interiors, near each relevant plane, near cutter edges/vertices, and on both sides of the exposed `y = 3` aperture. Candidate classifications are compared in world coordinates after undoing the test transform.

Point probes are not a substitute for exact volume/moment checks. They catch local misclassification; the exact polyhedral integrals catch aggregate errors.

### 4.4 Independence rule

The oracle and candidate must have separate source modules and no shared geometry/moment implementation. Shared immutable fixture constants are acceptable only if they are loaded as data and independently validated. At least one direct invariant suite must be expressed independently from the oracle output (for example, exact total source volume 192 wu³ and rigid-transform invariance).

---

## 5. Material transformation contract exercised by MCC-001

This is a conceptual operation boundary. It does not prescribe a production class hierarchy.

A cut request must bind:

- stable operation ID;
- world ID and source world revision;
- source material-domain IDs and domain revisions;
- exact extraction operand and coordinate frame;
- material-law and composition-basis version;
- intended topology event: detach selected volume and leave an exterior-connected notch;
- expected material outputs and quantity-specific tolerances;
- reference-oracle and candidate versions.

The operation proceeds through explicit states:

```text
requested
  → source-resolved
  → candidate-prepared
  → candidate-validated
  → commit-intent
  → committed
  → projections-rebuilt
```

A rejection or abort must leave the previous authoritative world state intact.

The candidate result contains:

- the source remainder;
- one detached composite body containing material subdomains A and B;
- spatial support and geometry for each material subdomain;
- aggregate mass, centre of mass and inertia;
- constituent mass totals;
- lineage from the original source domains and operation ID;
- a pose and custody state.

The two material subdomains share one rigid transform but retain their distinct material properties and interface. A single aggregate composition fraction is not enough to reconstruct their spatial arrangement.

### Authority and custody

Do not enforce one universal owner for every property. Instead require one declared source of truth for each authoritative property and domain revision.

During a prepared operation, candidate data are non-authoritative. At commit, source depletion and detached-domain creation become one state transition. The same material quantity may never be independently authoritative in both source and destination.

Rendering, collision and diagnostic data are projections. They may temporarily be stale or absent, but their invalidity must be visible and they may not restore or delete material.

### Idempotency and stale revisions

- Repeating the same operation ID with the same canonical payload returns the same committed result; it must not create another body.
- Repeating an operation ID with a different payload is rejected.
- A second cut prepared against a stale source revision is rejected or explicitly rebased; it is never silently applied to newer geometry.
- Replaying a committed operation after reload cannot duplicate the fragment or the source void.

---

## 6. Adversarial test matrix

### Geometry and material

- Base orientation and exact reference result.
- Rigidly rotate and translate the entire source, material interface and cutter; compare all transformed outputs in a common frame.
- Keep the physical specimen fixed while changing only the artificial partition plane.
- Move partition planes through the cutter and the material interface.
- Evaluate the source/cutter intersection near the exterior `y = 3` boundary.
- Compare exact mass and composition by material, not only total mass.
- Compare centre of mass and every inertia tensor component.
- Probe both sides of every generated cut boundary and the bonded material interface.

### Representation and sampling

Only after a candidate backend is selected for comparison:

- multiple grid resolutions and phases;
- a cutter crossing one and multiple data regions;
- extraction before and after projection rebuild;
- projection resolution changes without changing authoritative material;
- different region-arrival and publication orders;
- source/destination representation conversion without semantic change.

Do not turn this fixture's chosen coordinates or size into a global chunk-size, voxel-size, SDF or LOD decision.

### Transactions

- Duplicate request before prepare, during prepare, and after commit.
- Two competing requests against the same source revision.
- Failure before durable intent.
- Failure after intent but before applying source/destination state.
- Failure after applying candidate state but before commit marker.
- Failure after commit but before projection invalidation/rebuild.
- Recovery followed by repeated recovery.
- Rejection/abort with exact source state unchanged.

The current `OwnershipLedger` failpoints are in-memory state simulations. They are useful unit-test donors but do not prove process-crash durability.

### Persistence

Separate three claims:

1. **Semantic serialization:** a canonical state can be encoded and decoded without changing material meaning.
2. **Process/durable recovery:** the actual selected storage backend survives real unload/reload or process restart and recovers interrupted operations.
3. **Product continuity:** the browser's Play and Inspect views reopen the same committed world state.

JSON stringify/parse, `OwnershipLedger.exportState()`, or an in-memory reconstructed `Map` prove only the first kind of behavior. They must not be reported as durable persistence.

---

## 7. Candidate comparison — no winner selected

The fixture should compare bounded candidates rather than silently extend the current implementation.

### Candidate A — current binary occupancy + aggregate ledger (negative control)

Known source limits:

- `UniformCartesianField` stores a binary `Uint8Array` populated from cell-centre samples; it has no per-cell material composition or partial-volume accounting.
- `OwnershipLedger` splits a batch by scalar mass and copies the source batch's aggregate composition to the child. It has no spatial support, local composition query, geometry or rigid body.
- `PlanetWorldQuery` currently declares material identity unavailable and identifies its field as specimen reference, not persistent matter authority.

This combination cannot pass the two-material spatial extraction contract without a substantial new information source. Keep it as a negative control, not as the assumed foundation.

### Candidate B — analytic/CSG operation log with explicit material subdomains

Potential strengths: exact local cuts, compact base plus sparse edits, explicit material interfaces and reproducible operation history.

Risks: operation-history growth, overlapping edits, expensive evaluation, generator/version dependencies, and difficult compaction into a stable local representation.

Falsifier: after overlapping cuts or region compaction, reconstruction becomes order-dependent, cannot preserve material totals/topology, or requires unbounded replay.

### Candidate C — spatial field plus explicit material/feature data

Potential strengths: spatial queries, natural geometry, local sampling and compatibility with sparse/adaptive storage.

Risks: sampling loss, mixed-material cells, inaccurate cut mass, topology loss, and feature metadata becoming a hidden second geometry authority.

Falsifier: the adversarial matrix shows unacceptable orientation/phase dependence or the required semantic data grows like a second full geometry.

### Candidate D — explicit polyhedral material domains

Potential strengths: exact boundaries and mass integrals for this fixture; direct fragment geometry and material interfaces.

Risks: curved natural surfaces, Boolean complexity, non-convex decomposition, topology changes and large-scale editing.

Falsifier: realistic local edits create excessive fragmentation, unstable complexity or an unusable interface to curved/procedural terrain.

A candidate may combine these approaches. MCC-001 does not choose that combination in advance.

---

## 8. Exit gates

Do not collapse these into one PASS label.

### MCC-001A — spatial extraction correctness

Pass only when the candidate's source remainder and extracted material domains match the independent reference within declared tolerances for geometry, per-material volume/mass, constituent masses, centre of mass and inertia. The exposed notch must intersect only the declared exterior face, the source remainder must remain one connected body, and the detached fragment must be one connected component. Artificial partition and rigid transform changes must not change semantic results.

### MCC-001B — material custody and transactional correctness

Pass only when one source revision is transformed into one source remainder plus one detached domain, with no duplicated or unowned material. Duplicate requests, stale revisions, aborts and all defined in-memory interruption states behave correctly.

This does not prove durable persistence.

### MCC-001C — durable persistence and recovery

Pass only after a real selected storage backend has been exercised across actual unload/reload or process restart. Recovery must converge to either the previous committed state or the fully committed operation, never an externally visible half-state. The test must preserve exact source/build identity and storage-backend version.

### MCC-001D — same-world product convergence

Pass only when the operation is exposed in the existing Planet Viewer/world runtime, Play and Inspect use the same world identity and committed revision, and the Owner can observe the material removed from its source and present at its destination after reload.

The overall MCC-001 experiment is not PASS until A–D have separately passed. A/B can produce valuable bounded results before C/D exist, but their status must remain explicit.

---

## 9. Adversarial review before implementation

The following objections are already visible and must remain part of the review:

1. **The fixture is intentionally simple.** Passing it cannot validate non-convex geology, fractures, deformation, porosity or granular matter. The report must not generalize beyond its declared scope.
2. **The exact oracle may still be wrong.** It needs direct invariant tests, exact rational arithmetic, degenerate-case rejection and a separate independent implementation review.
3. **The cut is a prescribed geometric operation.** It does not prove that a player tool can physically reach or excavate the same region.
4. **Rigid movement is kinematic.** No claim is made about force integration, impact, momentum conservation or contact.
5. **The material interface is bonded by assumption.** This does not model interface strength or fracture.
6. **A polyhedral reference is not a polyhedral architecture mandate.** The point is to create an exact measuring stick against which other representations can be judged.
7. **Durability is a separate problem.** Existing in-memory failpoints cannot be promoted to real crash recovery.
8. **A numerically passing core test is not a planetary product milestone.** It must ultimately converge into the inhabited Play/Inspect world.

An independent agent/reviewer should attempt to reject the fixture, oracle and transformation contract before a production candidate is implemented. Until that review and the native baseline gate are closed, status remains **DESIGN / REVIEW REQUIRED**.

---

## 10. Repository continuation contract

- Preserve this reference fixture even if every candidate fails.
- Keep the exact rational oracle separate from production code.
- Record raw exact rational output, canonical decimal projections, manifest, tolerances, source commit, oracle commit and candidate commit.
- Preserve all failing rotations, partition layouts and crash schedules as named negative controls.
- A change to fixture geometry, material laws, reference algorithm or acceptance criteria requires a version increment.
- Do not silently retune the oracle to make a candidate pass.
- Do not add a generic Matter framework before this operation demonstrates which information and interfaces are actually needed.
- Integrate the eventual product path into the existing world and viewer; do not leave MCC as a disconnected demo application.

## 11. Current verified facts versus design assumptions

**Verified by source inspection at design baseline 9c7722cf4b4088eb51fb8eb170611dd4a38b7e90:**

- `OwnershipLedger` stores scalar mass, aggregate composition, owner, provenance, versions and an in-memory journal.
- Partial ledger transfer copies the source batch's aggregate composition to the child; it does not select composition spatially.
- MAT-001 transfers only aggregate mass between synthetic batches.
- MAT-002 injects failures around an in-memory after-state journal and reconstructs the ledger through exported state.
- `UniformCartesianField` stores binary cell-centre occupancy.
- `PlanetWorldQuery` marks material identity unavailable and requires a specimen-reference field authority.

**Design assumptions, not yet validated by execution:**

- the rational half-space fixture and oracle are sufficiently simple and robust for the first implementation;
- the exact oracle will remain independent from the candidate implementation;
- a convex composite fragment is enough to expose the first missing material-continuity interfaces;
- the proposed cut/partition arrangement is a useful first adversarial case.

**Not executed:** no new unit tests, native package gate, browser run or Owner review was performed for this document. The Opera connector did not return a browser response during this iteration. This document is a design artifact, not a test result.

---

## 12. Preliminary exact arithmetic cross-check — 2026-12-11

**Status: offline mathematical cross-check only.** This section records a separate exact-rational reconstruction of the fixture. The calculation did not call production PML code or a candidate extractor. Its script is not yet committed, has not been run as part of the repository package, and has not received an independent agent review. These values are useful reference data, not an MCC-001A PASS and not an architecture decision.

### 12.1 Calculation method and cross-check

The scratch calculation used reduced rational values throughout:

1. Enumerate every triple of half-space boundary planes and solve each non-singular 3×3 system with exact rational determinants.
2. Keep only vertices satisfying all inequalities exactly and deduplicate them by canonical rational coordinates.
3. Reconstruct each supporting face with an exact 2D monotone-chain hull after dropping a non-zero normal coordinate.
4. Orient each face outward, triangulate it, and integrate tetrahedra formed with the arithmetic mean of the polyhedron vertices.
5. Integrate volume, first spatial moment and second spatial moment using the formulas in §4.2; derive mass, centre of mass and inertia from the two material densities.

A separate floating-point check used SciPy `ConvexHull` triangulations over the same vertex sets. For `D_A`, `D_B`, `E_A` and `E_B`, volume, first-moment and second-moment differences were at most approximately `1.14e-13` in the corresponding units. This is a useful independent triangulation check, but it is not a second exact oracle and not an independent review of the implementation.

### 12.2 Exact spatial and mass results

| Quantity | Material A | Material B | Total |
|---|---:|---:|---:|
| Source volume (wu³) | `38811/256` = 151.605468750000 | `10341/256` = 40.394531250000 | 192 |
| Source mass | `194055/512` = 379.013671875000 | `72387/512` = 141.380859375000 | `133221/256` = 520.394531250000 |
| Extracted volume (wu³) | `2338319/821100` = 2.847788332724 | `1470029497/472953600` = 3.108189676535 | `1029193/172800` = 5.955978009259 |
| Extracted mass | `2338319/328440` = 7.119470831811 | `1470029497/135129600` = 10.878663867872 | `17024565199/945907200` = 17.998134699683 |
| Remaining volume (wu³) | `7817275609/52550400` = 148.757680417276 | `8817354739/236476800` = 37.286341573465 | exact source-minus-extraction |

The extracted constituent masses are:

| Constituent | Exact mass | Decimal mass |
|---|---:|---:|
| Silicate | `35544051679/4729536000` | 7.515335897433 |
| Iron | `12394693579/1182384000` | 10.482798802250 |

The extracted fragment is therefore approximately **41.7561931991% silicate and 58.2438068009% iron by mass**. The whole source body is approximately **60.0575922715% silicate and 39.9424077285% iron by mass**.

### 12.3 Quantified aggregate-ledger negative control

If the whole source were represented as one aggregate batch and the extracted mass were assigned the source's average composition, the result would be:

| Constituent | Aggregate-ratio assignment | Spatial reference | Error |
|---|---:|---:|---:|
| Silicate | 10.809246354409 | 7.515335897433 | +3.293910456976 |
| Iron | 7.188888345274 | 10.482798802250 | −3.293910456976 |

Total mass is conserved in this incorrect assignment, but approximately 3.294 mass units are attributed to the wrong constituent in each direction. This is the numerical reason an aggregate composition ledger cannot, by itself, describe a spatially selected heterogeneous fragment.

### 12.4 Exact remainder and partition invariants

For each material independently, the six first-failed-halfspace remainder pieces sum exactly to the source region minus the extracted region for:

- volume;
- all three first spatial moments;
- all nine second spatial-moment components.

Splitting the source and extracted domains by each of `x=0`, `x=1/4`, `x=-1/2` and `x=1`, then recombining the resulting pieces, preserved exact volume, first moments and second moments for both materials. These are arithmetic invariants of the reference reconstruction; a production candidate must still demonstrate the same partition independence.

### 12.5 Extracted rigid-body mass properties

The extracted body's reference centre of mass in source coordinates is:

`(0.252723653572, 1.857084850422, -0.008194325136)` wu.

The inertia tensor about that centre of mass, in mass·wu², is:

```text
[ 12.575335013562    1.378240349182   -0.126464842308 ]
[  1.378240349182    8.650409115806   -1.369843903365 ]
[ -0.126464842308   -1.369843903365   10.877149354756 ]
```

Its principal moments are approximately `7.70001404`, `11.24630829` and `13.15657116` mass·wu². The tensor is symmetric and positive definite in this calculation.

### 12.6 What this does not establish

This cross-check does **not** establish:

- a committed, reproducible test-only oracle;
- correctness of a production extractor or candidate data representation;
- a reusable topology engine or connectivity guarantees for arbitrary candidate representations; the exact adjacency check in §12.7 applies only to this fixture;
- durable transaction recovery, browser persistence, Play/Inspect convergence or Owner-observed product behavior;
- suitability of polyhedra, voxels, SDFs or CSG as the planet's universal matter representation.

The next exact implementation must preserve these values as reference expectations, add direct topology/connectivity checks, cover degenerate and redundant half-space cases, and be independently reviewed before any production candidate is selected.

### 12.7 Corrected half-space orientation and fixture connectivity

An adversarial check found a defect in the scratch utility's first half-space key: it normalized a supporting plane without preserving inequality orientation. When intersecting two pieces that carried opposite inequalities for the same plane, that key could collapse both constraints into one. The first adjacency attempt was therefore discarded.

The key was corrected to normalize only by a **positive** scale, so opposite half-spaces remain distinct. The exact source regions `D_A`, `D_B`, extracted regions `E_A`, `E_B`, and all six remainder pieces were recalculated. All previously recorded exact volumes and moments remained unchanged.

With the corrected key, the six first-failed-halfspace pieces of the complete source remainder have this positive-area face-adjacency graph:

```text
P0: P2, P3, P4, P5
P1: P2, P3, P4, P5
P2: P0, P1, P4, P5
P3: P0, P1, P4, P5
P4: P0, P1, P2, P3
P5: P0, P1, P2, P3
```

Every listed adjacency has at least three non-collinear exact shared vertices, so it represents a two-dimensional shared face rather than only an edge or point. The graph is connected. Separately, `E_A ∩ E_B` has six exact vertices of affine dimension two: the two material domains share a non-zero-area interface. Since `E = D ∩ C` is convex and non-empty, the detached composite is connected under the fixture's perfect-bond assumption.

This establishes connectedness for **this exact reference fixture and its stated bond assumption**. It is not a reusable topology algorithm and does not prove that a sampled field, mesh, voxel candidate or future production backend preserves the same topology.

The correction also exposes a required oracle rule: canonicalize oriented half-spaces only by positive scaling; explicitly test affine dimension and reject zero-volume regions; distinguish duplicate same-direction constraints from opposing constraints; and verify boundedness rather than assuming that a finite set of enumerated vertices proves it.

## 12.8 Test-only exact oracle implementation — 2026-12-11

The first executable reference implementation is now committed at:

`tests/mcc-001-reference-oracle.test.js`

It is deliberately test-only. It does not import production geometry, field, ownership or meshing code. Its numeric core uses reduced `BigInt` rationals and exact half-space operations. It:

- enumerates feasible vertices from exact triple-plane intersections;
- preserves half-space orientation when deduplicating positively scaled constraints;
- decides exact feasibility with Fourier–Motzkin elimination before classifying a region;
- checks boundedness through the recession cone of the oriented normal set;
- reconstructs planar convex faces with exact 2D orientation predicates;
- integrates volume, first moments and second moments through an exact tetrahedral fan;
- derives material mass, centre of mass and inertia;
- independently cross-checks volume and spatial moments with a surface-flux integration path that does not use the tetrahedral fan around an interior point;
- computes the six-piece first-failed-halfspace source remainder;
- checks that the cutter basis is orthonormal with positive determinant, that only the exposed `y=3` source face is intersected, and that all material remainder pieces have positive volume;
- tests fixture-specific face connectivity, artificial partition invariance and rigid placement;
- verifies analytic unit-cube and standard-tetrahedron measures, plus a sheared and translated tetrahedron against analytically transformed moments.
- verifies a non-simple octahedron with four active facets at each axial vertex, redundant supporting constraints, non-uniform affine scale/shear/translation and an orientation-reversing affine transform;
- sweeps 64 deterministic rational affine shears/reflections with varied rational translations, checking both integrators against analytically transformed moments (128 exact comparisons).

The module currently contains twelve `node:test` cases. The exact committed file was fetched from the branch and its twelve test callbacks were executed in a V8 tool-isolate harness. Only the `node:test` registration and `node:assert/strict` imports were adapted to the harness; the oracle algorithms and assertions were unchanged.

An adversarial pass found that the earlier implementation returned an empty zero-measure region whenever vertex enumeration returned no points, before checking feasibility or boundedness. That conflated an empty intersection with a feasible unbounded half-space. The oracle now performs exact Fourier–Motzkin elimination first, then checks the recession cone, then enumerates vertices. It distinguishes an infeasible empty system, a non-empty unbounded region with no vertices, an unbounded octant that has a vertex, a bounded lower-dimensional zero-volume region, and a full-dimensional bounded region. The rotated cutter's own six half-spaces are also checked as a bounded feasible polyhedron. Constituent mass is now explicitly checked across extracted plus remaining material. A separate exact analytic test verifies unit-cube volume, first/second moments, centre of mass and inertia, plus the corresponding exact moments for the standard tetrahedron. A separate surface-flux test matches the tetrahedral-fan integrator exactly for both source materials, both extracted materials and all twelve material-remainder pieces. Both paths also agree for the analytic unit cube and standard tetrahedron and remain invariant when source, extract and remainder regions are split by artificial x planes at 0, 1/4, -1/2 and 1. The two paths share exact vertex enumeration and planar face-hull reconstruction, so this is an independent integration cross-check rather than a second geometry kernel. Positive, nonuniform rescaling and reversed ordering of all source/material half-spaces preserve the exact results in both paths. The affine extension checks determinants 6 and -2, and the non-simple octahedron checks an eight-face polytope whose six vertices each have four active planes; both integrators match exact analytic expectations.

**Current harness result: 12/12 PASS; native package gate pending.**

**Execution boundary:** this is not a native `node --test` or `npm test` run. Neither `npm run check` nor `npm run build` has been run for this branch in the current environment. The full local repository archive could not be obtained here, and direct network access from the execution container is unavailable.

**Review boundary:** no independent external agent has reviewed this fixture or oracle yet. The code is therefore a first executable reference candidate, not an accepted oracle and not an architecture selection. The design sequence was advanced to make a concrete object available for review; the outstanding review and native package gate remain mandatory before the reference is used to qualify any production candidate.

The exact oracle and complete test-set checkpoint is `a8b32bc3e8df30af67123e99cff2ad10a163f7ff`. The checkpoint includes the current twelve-case oracle plus all material, ownership-recovery, revision, publication and hash negative-control files. The current `sourceCodeCheckpoint` remains unchanged because no product/runtime source was modified.

---

## 12.9 Current implementation negative control — 2026-12-11

The current production baseline was exercised against the exact MCC-001 material masses in:

`tests/mcc-001-current-baseline-negative-control.test.js`

The relevant source boundaries are:

| Production source | Current representation | Consequence for MCC-001 |
|---|---|---|
| `src/core/volume/UniformCartesianField.js` | `Uint8Array` occupancy populated from a scalar sample's sign | No per-cell material identity, constituent fractions or partial-cell material measure. |
| `src/core/world/PlanetWorldQuery.js` | Explicit `specimen-reference` field adapter; query result returns `materialIdentity: unavailable` and `featureIdentity: unavailable` | A point can be classified as air/solid/boundary, but not resolved to authoritative matter or feature identity. |
| `src/core/matter/OwnershipLedger.js` | In-memory batches with scalar mass, aggregate composition fractions, owner, provenance and version | A partial transfer copies the source batch's aggregate composition into the detached batch; it has no spatial support from which to determine the local composition of a cut. |

### Measured scalar-ledger negative control

The reference fixture's whole source contains:

- total mass: 520.39453125;
- silicate mass: 312.53642578125;
- iron mass: 207.85810546875.

The extracted portion has total mass 17.998134699683. The spatial oracle gives the correct extracted constituent masses below. The current ledger instead applies the whole-source average composition to the extracted scalar mass:

| Constituent | Spatial reference | Current ledger assigns | Error |
|---|---:|---:|---:|
| Silicate | 7.515335897433 | 10.809246354409 | +3.293910456976 |
| Iron | 10.482798802250 | 7.188888345274 | -3.293910456976 |

The ledger conserves total mass and its global `massByMaterial()` totals remain unchanged. That aggregate conservation is precisely why scalar mass checks alone are an insufficient material-custody test: the extracted fragment has the wrong local composition even though the global totals still look correct.

### Execution receipt and limits

The initial two-case negative control was run under Node.js v22.16.0 using `node --test` in an isolated scratch project, with exact source/test blob matching recorded at that earlier checkpoint. A later source review found that its field/query case still called the retained analytic sampler rather than reading stored occupancy. That test has now been corrected in test checkpoint `661150f02497b0b5aa26926688ddfce47cb652a7` to disable the sampler after population and query only stored cell occupancy. A focused local scratch reconstruction of the corrected cases passed **2/2** on Node.js v22.16.0; this follow-up run was not blob-identity matched and is not the full repository package gate.

The follow-up correction makes the query test read only the stored binary occupancy after disabling the analytic sampler. Its focused scratch result is not blob-identity matched and is not a full repository package run. It is not `npm test`, `npm run check` or `npm run build` on the repository. The test deliberately passes by reproducing known limitations; it is not a product PASS.

**Scope boundary:** the production baseline has no spatially material-aware cut operation, so this test does not claim that a real production geometry cut was executed. It feeds the oracle's exact extracted mass into the existing scalar transfer API and separately verifies that the field/query path cannot report material identity. It therefore establishes a strong negative control for the current baseline, not a complete MCC-001 implementation.

**Decision:** the current binary-occupancy + aggregate-ledger path is not a viable authoritative material-custody backend for MCC-001. Preserve it as a bounded field/reference donor where useful, but do not harden its current semantics into the planet's material foundation.

---

## 12.10 Existing subsystem donor audit and further transaction/publication negative controls — 2026-12-11

The source-grounded reuse audit is recorded in **[PML Existing Subsystem Donor Audit](PML_EXISTING_SUBSYSTEM_DONOR_AUDIT_2026-12-11.md)**. It distinguishes reusable bounded donors—semantic feature identity, analytic primitives, global-lattice scalar chunking, Float64 sampling, revision tickets and neighbor dependency concepts—from current components that must not be promoted unchanged into authoritative matter or world-state services.

Three additional committed tests make the revision/publication risks executable:

- `tests/ownership-recovery-concurrency-negative-control.test.js`: two concurrent after-journal transfer intents can both be reported committed while the second full-ledger after-state overwrites the first fragment. One test passed in a V8 tool-isolate harness against the exact committed `OwnershipLedger.js`.
- `tests/current-spatial-publication-negative-controls.test.js`: three cases reproduce partial revision mutation after a rejected multi-origin commit, foreign chunk acceptance in full publication, and a real FNV-1a 32-bit collision. All 3/3 passed in a V8 tool-isolate harness against exact current source files.
- These tests pass because they assert the current negative-control behavior. They are not acceptance of that behavior and do not replace the required native full-package gate.

The complete test-source checkpoint containing these controls and the twelve-case MCC-001 oracle is `a8b32bc3e8df30af67123e99cff2ad10a163f7ff`. No `src/` product code changed. The audit is a reuse boundary, not a global architecture choice.

---

## 13. Independent box-spline first/second-moment cross-check — 2026-12-14

A fourth independent formulation is now committed in `tests/mcc-001-reference-oracle.test.js`:

- Test: `MCC-001 source remainder matches independent exact box-spline first and second moments`.
- Source/test commit: `34ee0895dfe0b602259a9c77f72512a6ad8a7a9f`; test blob: `3daa0e508fa3ad6f7a8629401f3b402132e8da35`.
- The test integrates monomials through degree two over clipped boxes by inclusion/exclusion over positive-orthant simplices. It uses source-box coordinates for material A/B and cutter-local coordinates for extraction.
- The oriented cutter intersects the source only at the exposed `y=3` face. The excluded corner cap is parameterized by `12a + 3b + 4c <= 43/10`; an exact lower bound on the material-plane expression proves the cap is wholly material B.
- Extracted A is integrated directly. Extracted B is independently formed as the full oriented cutter minus extracted A and the B-only boundary cap. Each source remainder is independently formed as source material minus its extracted portion.
- The new test compares volume, all first moments and all nine second moments for source A/B, extracted A/B and remainder A/B with the existing vertex/face oracle. Its expectation path does not call plane-triple enumeration, face reconstruction, face triangulation or the first-failed-halfspace `remainderPieces()` decomposition.

Exact scalar identities reproduced by the independent formula:

| Quantity | Exact value |
|---|---:|
| Extracted A volume | `2338319/821100` |
| Extracted B volume | `1470029497/472953600` |
| B-only exterior cap | `79507/864000` |
| Remainder A volume | `7817275609/52550400` |
| Remainder B volume | `8817354739/236476800` |

The density-weighted independent extracted moments reproduce the recorded centre of mass `(0.252723653572, 1.857084850422, -0.008194325136)` and inertia tensor to about 1e-12. A separate `Fraction` prototype also reproduces the analytic unit-simplex moments. This is a strong derivation cross-check, not an execution receipt for the committed JavaScript test.

**Execution boundary:** test committed, not native-executed. There is no current `node --test`, `npm test`, `npm run check` or `npm run build` receipt for this test checkpoint. It also has not received an independent second-agent review. The previous 12-case V8 receipt remains historical and scoped to commit `a8b32bc`.

**Decision:** this strengthens MCC-001 as an independent bounded reference for spatial quantity and mass properties. It does not implement a production cutter, prove arbitrary topology preservation, resolve custody recovery or select the planet's future matter representation.

---

## 14. Next step

1. Resolve the exact current branch HEAD on the Owner's local checkout and run the complete native package gate: `npm test`, `npm run check`, and `npm run build`. Bind every result to that exact HEAD and Node version.
2. Obtain an independent adversarial review of this reference design and `tests/mcc-001-reference-oracle.test.js`. In particular, challenge half-space boundedness, degeneracy handling, face reconstruction, moment integration, the adjacency test and the material-bond assumption.
3. Correct any review findings, then run the oracle under the native Node test runner and preserve exact output and source/build identity.
4. Treat the current binary-occupancy plus aggregate-ledger path as a measured negative control; its local-composition error and missing material identity are now recorded in section 12.9.
5. After the native package gate and independent review, compare at least two bounded candidate representations against this negative control and the exact oracle. Do not select a global matter representation from this one fixture.

