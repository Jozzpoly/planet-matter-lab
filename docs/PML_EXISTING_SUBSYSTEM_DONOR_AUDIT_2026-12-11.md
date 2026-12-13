# PML — Existing Subsystem Donor Audit


> ## Current correction — 2026-12-13
> This dated audit retains the original negative-control findings as historical evidence. Three bounded repair commits have since landed on `main`:
> - `880bfb6`: `ChunkSemanticAuthority.commit()` validates the complete affected-origin set before mutating revisions, accepted snapshots or work tickets.
> - `92951d6`: full publication rejects out-of-domain origins and mismatched integer grid dimensions, including same-origin foreign grids.
> - `2368fd5`: snapshots carry explicit world-space grid identity (global/chunk dimensions, cell size, offset fractions, coordinate drift); full, partial and revision-aware publication compare against an explicit expected identity.
>
> The earlier 4/4 exact-blob isolated harness covered the first two repairs only. The scale/phase/drift regression added by `2368fd5` is not yet executed, and the full native package gate has not run on the repaired tree. Do not read the original sections below as statements that those two earlier defects remain unchanged; read them as the original failure evidence. Concurrent OwnershipLedger recovery, spatially local composition, binary material identity and FNV-1a collision risk remain open.


**Date:** 2026-12-11  
**Working line:** `revival/boot-to-planet-v0`  
**Scope:** source-grounded reuse audit; not a new architecture selection.

This audit asks a narrow question: which existing PML mechanisms are useful donors for a persistent, materially coherent planet, and which of their present semantics must not be promoted into world authority without correction?

It is intentionally not a proposal to merge all existing systems into one framework. A donor can contribute a useful contract, algorithm or optimization without becoming the canonical owner of world truth.

## 1. Findings at a glance

PML already has meaningful work in several distinct layers:

- analytic and sampled geometry;
- feature identity and geometric evidence;
- deterministic spatial chunking;
- revision-aware asynchronous work;
- chunk-boundary publication;
- scalar ownership and transfer journaling;
- mesh extraction as a visual projection.

The problem is not an absence of engineering. The problem is that these layers do not yet meet at a persistent spatial-material authority.

The current implementations also have specific limits that matter if we reuse them. Three further negative controls now reproduce defects in revision atomicity, full-domain publication and recovery of concurrent ownership transactions. A fourth demonstrates an actual collision in the current 32-bit content hash.

**Decision:** retain these systems as bounded donors. Do not treat any single one as the material or world authority, and do not compose them mechanically without re-establishing their invariants.

## 2. Donor map

| Existing subsystem | What it genuinely contributes | What it does not establish |
|---|---|---|
| `FeatureCertificate` | Stable feature/surface IDs, operation ownership reference, host relationship, plane/crease semantics, query support bounds, cell evidence that can be derived at different scales. | Material volume, density, mass, spatial material custody, arbitrary feature topology or persistent geometry storage. |
| `CurvedFeatureCertificate` | A useful analytic curved-feature contract for a sphere host with one coaxial infinite-cylinder exclusion and two analytic rim identities. | General curved CSG. Its bore is constrained to pass through the sphere centre; the family is deliberately narrow and experimental. |
| `CurvedFeaturePatchProjection` | Deterministic axial patches for the sphere/cylinder host and bore surfaces, explicit patch intervals, shared boundary IDs, copied patch buffers and triangle orientation correction. | Material-domain topology or authoritative feature measure. It produces Float32 mesh projection patches; its own FNV-1a signatures are explicitly diagnostic-only. |
| `trilinearScalarSampler` | Deterministic sampling of stored Float64 vertex values, analytic within-cell gradient, explicit interpolation and derivative-continuity semantics. | A guaranteed signed-distance field, globally smooth normals, material fractions or local material identity. Its gradient may jump at cell boundaries. |
| `truncatedSignedDistance` | A bounded narrow-band representation and a cell-size-related reference band. | Exact distance outside the band or an authority for the quantity and identity of matter. |
| `orientedBoxSdf`, `chunkTruth`, `topologyTruth` | Small analytic geometric primitives and compositional signed-distance expressions. Useful as cutters, fixtures and reference truth. | General robust Boolean geometry, material measure, arbitrary curved intersections or durable edit history. |
| `IndependentScalarChunk` | Global integer-lattice coordinates, half-open owned cell bounds, inclusive vertex storage and independent Float64 scalar samples. A useful spatial partition and sampling donor. | Material IDs, per-material fractions, partial-cell measure, porosity or a canonical matter body. |
| `extractIndependentChunks` and marching-tetrahedra extraction | A way to produce a triangle-soup projection from independently sampled scalar chunks. | Matter authority. The mesh remains a derived projection, not the source of material truth. |
| `deriveChangedChunkOrigins` | A slow full-sampling comparison that can act as a correctness oracle for chunk invalidation in the current scalar representation. | A scalable operation-support invalidation algorithm. It recomputes both representations throughout the chunk domain. |
| `ChunkSemanticAuthority` | Revision identity, operation-set identity, work tickets, superseding stale jobs and accepting only results matching the current ticket state. | Atomic multi-chunk commits in its current implementation, material semantics or durable transaction storage. |
| `ChunkPublicationCoordinator` | Whole-domain completeness checks, revision/operation-set checks and neighboring face-signature comparison. | Strict domain membership in its current implementation, collision-resistant content identity or matter authority. |
| `RevisionAwarePartialChunkPublicationCoordinator` | A stronger partial-publication donor: validates target origins against the declared domain, derives face-neighbor dependencies, requires semantic revision/operation-set state, checks local/global chunk resolution, compares target/dependency faces, and quarantines extra snapshots separately. | A complete world transaction or a material-aware spatial representation. It still relies on the current scalar chunk and 32-bit snapshot signatures. |
| `ChunkSnapshot` / `ContentSignedChunkSnapshot` | Deterministic scalar-value serialization, face diagnostics and an expanded content fingerprint that includes interior samples. | Cryptographic integrity. The current signatures are FNV-1a 32-bit. |
| `OwnershipLedger` | A small scalar ownership API, provenance list, version precondition, transaction intent and an in-memory export/recovery experiment. | Local composition of a spatial cut, geometry, material support or safe concurrent recovery in its present form. |

## 3. Feature identity is valuable, but it is not matter identity

`src/core/features/FeatureCertificate.js` separates a feature's semantic identity from the cells that happen to sample it. It records an owner operation, host field/surface, one plane or a two-plane crease, derived host boundaries and bounded query support. Cell evidence can be derived at coarse or fine scales without redefining the feature itself.

That is a real and useful distinction for the future planet: **a cave rim, fault, cut surface or authored feature should not acquire a new identity merely because its LOD or storage partition changes.**

However, this certificate describes surfaces and feature semantics. It does not declare the exact material domain on either side, the mass enclosed by that domain, or the authority that changes when matter is removed.

`CurvedFeatureCertificate.js` advances the same idea for a narrow analytic case: a sphere with a coaxial cylindrical void and two circular rims. Its own code documents the restriction. It is an excellent analytic fixture and a possible feature-identity donor, not a general curved-matter representation.

Both certificate families use the shared `hashJson` signature. That signature is only eight hexadecimal digits; it must not be treated as collision-resistant world identity. The plane/crease certificate is a Float64, tolerance-governed contract (`EPSILON` and a near-parallel sine threshold), restricted to one plane or a two-plane crease with intersection composition. It should retain semantic identity and bounded feature evidence, not silently become an exact Boolean kernel.

## 4. Scalar geometry and chunking are useful projections and spatial supports

`IndependentScalarChunk` is worth preserving as a spatial-addressing experiment. It derives positions from global integer lattice coordinates rather than accumulating local origins. Its half-open cell ownership and inclusive vertex samples are good foundations for deterministic partition boundaries.

But it stores a scalar sample at each vertex. It does not encode which material occupies a partial cell, two materials sharing one cell, density variation, porosity, fluids or the amount of a material crossing a cell face. The trilinear sampler faithfully samples the stored interpolant; it does not transform that interpolant into a material ontology.

The current `UniformCartesianField` is even narrower: one occupancy bit per cell, assigned from a cell-centre scalar sample. It cannot represent local material identity or mixed composition.

Marching tetrahedra and the triangle-soup extraction pipeline are derived projections. They may help visualize, inspect or collide with a surface after their limits are declared. They must not be allowed to become the source of material ownership.

The analytic SDF primitives and feature certificates may form a useful description language for tools and authored features. They do not prove that an arbitrary sequence of cuts, lifts, placements and reloads preserves every material domain.

## 5. Revision and publication mechanisms: useful contracts, current integrity defects

The existing code has the right concerns: stale work must not publish, a changed operation set must invalidate prior snapshots, a partial update has neighbor dependencies, and chunk boundaries must agree.

Three exact negative controls show that those concerns are not yet sufficient for a high-authority world state.

### 5.1 Non-atomic multi-origin revision commit

`ChunkSemanticAuthority.commit()` increments the global commit ID and mutates origins as it iterates. It validates each origin inside the mutating loop.

A request containing one valid origin followed by an unknown origin throws, but the valid origin has already received the new revision and operation-set hash. The caller sees a failed commit even though part of the authority state changed.

The committed test `tests/current-spatial-publication-negative-controls.test.js` reproduces this behavior.

**Required invariant before reuse:** validate the complete affected-origin set and every precondition before changing any revision. A rejected world edit must have no observable partial commit.

### 5.2 Full publication accepts a foreign chunk

`ChunkPublicationCoordinator` checks that all expected origins are present, that submitted snapshots have the required revision and operation-set hash, and that adjacent signatures match. It does not reject a submitted snapshot whose origin and grid dimensions lie outside the coordinator's declared domain.

The negative-control fixture supplies the one expected chunk plus a valid snapshot from a different, larger grid. The coordinator returns `status: pass` and counts two accepted chunks although its declared domain contains one. This finding is specific to the full `ChunkPublicationCoordinator`; the separate `RevisionAwarePartialChunkPublicationCoordinator` does explicitly validate target membership and structural resolution, and stores unrelated snapshots in a separate extraneous collection.

The committed test `tests/current-spatial-publication-negative-controls.test.js` reproduces this behavior using snapshots built by the current official chunk/snapshot constructors.

**Required invariant before reuse:** accepted publication membership must equal the declared expected set, not merely contain it. Structural metadata must be checked against the exact target domain.

### 5.3 FNV-1a 32-bit is not an integrity-grade world identity

`src/core/reports/stableHash.js` implements `fnv1a32`; `hashJson` is that hash over a stable serialization. Chunk face signatures, content signatures, snapshots and feature-certificate signatures use this family.

The committed negative-control test includes two distinct strings that the exact implementation maps to the same value:

- `0mZ3dORjWxypreOd`
- `IeMq4KvaR98QEEry`
- shared FNV-1a 32-bit result: `b496a6f8`

This is not a cryptographic attack demonstration; it is a direct collision in the current function. A 32-bit fingerprint may be adequate for inexpensive diagnostics or non-authoritative cache hints, but it cannot prove durable content identity.

**Required invariant before reuse:** distinguish fast local fingerprints from authoritative content identity. The persistent world needs a deliberate hash/version contract with collision resistance appropriate to the integrity guarantee being claimed.

## 6. Ownership and recovery: two independent reasons not to use the current ledger as custody authority

The current `OwnershipLedger` has no spatial support for a partial transfer. Its material composition is a batch-wide ratio, copied into the detached batch. MCC-001's measured baseline negative control shows the resulting local composition error while global mass remains conserved.

A separate negative control exposes a recovery defect. `commitPrepared()` stores `afterBatches` as a full-ledger snapshot for each transaction. If two independent prepared transfers each reach the simulated durable-intent failpoint before either state is applied, the snapshots are based on the same earlier committed state. `recover()` then replaces the entire ledger with each stored snapshot in turn.

The exact committed test `tests/ownership-recovery-concurrency-negative-control.test.js` demonstrates the result:

- both journal entries become `committed`;
- total mass remains 30;
- only the second detached fragment exists;
- the first committed intent has been overwritten.

This is a more dangerous failure than a visible mass mismatch: scalar total mass still looks correct and the journal says both transactions committed.

The current `MAT-002` failpoints simulate in-memory state export/import. They do not establish durable filesystem/database commit, process death, write ordering or recovery under concurrent intents.

**Decision:** the existing ledger is a useful scalar API/history experiment, not an authoritative material-custody or durable transaction foundation. A future matter transaction design must bind an edit to spatial support, exact material quantities, lineage, preconditions and one atomic world revision. Recovery must replay or reconcile a deterministic transaction history without replacing newer state with an older full snapshot.

## 7. Exact negative-control receipts

These tests intentionally pass when the named current limitation is reproduced. Their PASS status means the negative control is active; it does not mean the underlying subsystem is accepted.

| Test file | Cases | Execution receipt | What it proves |
|---|---:|---|---|
| `tests/mcc-001-reference-oracle.test.js` | 12 | V8 tool-isolate harness, 12/12 PASS; not native Node package execution | Exact fixture, moment integration, non-simple polyhedron, affine transforms including a 64-case rational stress sweep, material composition, topology, partitioning and half-space edge behavior. |
| `tests/mcc-001-current-baseline-negative-control.test.js` | 2 | Initial receipt: isolated Node.js v22.16.0, 2/2 with exact blob matching; follow-up occupancy-path correction: focused scratch reconstruction 2/2, not blob-matched or full-repo gate | Aggregate ledger loses local composition; corrected second case now reads stored binary occupancy and still finds no material identity. |
| `tests/ownership-recovery-concurrency-negative-control.test.js` | 1 | V8 tool-isolate harness against exact fetched test and production source | Two recovered intents can be marked committed while one detached body is lost. |
| `tests/current-spatial-publication-negative-controls.test.js` | 3 | V8 tool-isolate harness against exact fetched test and production source | Partial revision mutation, foreign full-publication acceptance and an actual FNV-1a collision. |

No full `npm test`, `npm run check` or `npm run build` has been run on the current branch in this environment. No independent external agent review has been completed.

## 8. Reuse policy for the next design stage

### Preserve as candidate donors

- stable semantic feature/surface IDs with explicit owner-operation links;
- analytic primitive descriptions for controlled fixtures and cutter tools;
- global integer-lattice addressing and deterministic Float64 scalar sampling where that representation is useful;
- explicit separation between field queries, feature evidence and gravity sampling;
- bounded invalidation oracles to verify faster dirty-region algorithms;
- revision/ticket and neighbor-dependency concepts;
- deterministic serialization and detailed publication diagnostics;
- scalar ownership/provenance as a user-facing concept, after its authority and recovery model is redesigned.

### Do not promote unchanged

- binary occupancy as the material catalogue or mixed-material authority;
- a scalar field or extracted mesh as proof of material quantity and custody;
- batch-average composition as the composition of a spatial fragment;
- current ledger recovery snapshots as a concurrent transaction log;
- current revision commits as atomic multi-chunk world edits;
- current full publication as proof that the accepted set exactly matches the target domain;
- FNV-1a 32-bit signatures as durable world or matter identity.

## 9. Architectural consequence — no global representation selected

The future design should keep at least these responsibilities distinct until a candidate proves how they join:

1. **World revision and operation history:** a deterministic, recoverable sequence of accepted world edits.
2. **Material identity and lineage:** what this matter is, where it came from and which fragment/aggregate relations remain true.
3. **Spatial support and topology:** which region of space the material occupies and how connected pieces/interfaces are related.
4. **Material measure:** volume, density, mass, constituents, porosity and other state quantities, each with explicit units and tolerances.
5. **Geometry/evaluation representation:** one or several representations that can answer queries and perform edits inside a declared validity domain.
6. **Physical state:** rigid-body or deformable motion, contact, energy and interactions, coupled to material measure without silently changing identity.
7. **Projection and publication:** chunks, meshes, LODs, collider proxies and Inspect views derived from the same authoritative revision.

This separation does not prescribe one storage backend. An analytic operation history, explicit polyhedral subdomains, adaptive spatial partitions or a hybrid may still be candidates. MCC-001 is one important falsifier, not sufficient evidence to select a planetary architecture.

## 10. Next gate

1. Obtain the exact native package gate for the current branch and record HEAD plus Node version.
2. Obtain an independent adversarial review of the MCC-001 oracle and the three subsystem negative controls. The review must see exact source commits and be allowed to reject assumptions.
3. Correct the oracle/test findings and any donor-layer atomicity/integrity defects that survive review.
4. Only then implement bounded test candidates for Cut/Lift/Place. Compare at least an analytic-operation candidate and an explicit material-domain candidate against the same oracle and negative controls.
5. Do not claim MCC-001 product acceptance until extraction, placement, persistence/reload and Play/Inspect convergence are separately demonstrated.


## 11. Follow-up correction — occupancy negative control now reads stored cells

A review of `tests/mcc-001-current-baseline-negative-control.test.js` found that its original second case constructed a `UniformCartesianField` but then passed `field.sample(point)` to `PlanetWorldQuery`. `UniformCartesianField.sample` is the analytic callback retained after the binary occupancy array is populated. The test therefore proved that the query adapter did not expose material identity, but it did **not** prove that the query was reading the stored occupancy.

The second case has been corrected in test checkpoint `661150f02497b0b5aa26926688ddfce47cb652a7`:

- it disables the construction-time analytic sampler after field population;
- maps query points to stored cell indices and reads only `field.get(...)` over the `Uint8Array` occupancy;
- checks a solid cell, an air cell and the outside-domain boundary;
- declares the returned ±1 value to be a dimensionless binary sign proxy, not a signed-distance measurement;
- still verifies that material and feature identity are unavailable.

A focused local scratch reconstruction ran 2/2 cases on Node.js v22.16.0. The follow-up execution was not Git-blob-identity matched and is not a native full-repository package gate. This correction strengthens the negative control only; it does not add material identity, mixed-cell measure or persistent matter authority to production code.
