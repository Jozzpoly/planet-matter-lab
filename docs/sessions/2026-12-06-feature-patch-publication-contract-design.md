# Design gate — feature patch artifacts and revision-safe publication

**Date:** 2026-12-06 (Europe/Warsaw)  
**Branch:** `revival/boot-to-planet-v0`  
**Design input HEAD:** `78fce4e29993ef1be77723423f0f02d34999d48f`  
**Scope:** define the next narrow systems campaign for reusing locally rebuilt curved-feature patches without stale replacement, false invalidation of neighbours, or geometric seams.

## 1. Decision: do not build a second generic chunk system

The existing research already contains bounded contracts for:
- deterministic chunk publication and shared-boundary validation (`docs/15_CHUNK_PUBLICATION_NOTE.md`);
- target-scoped dependency closure and unrelated-failure isolation (`docs/16_PARTIAL_PUBLICATION_NOTE.md`);
- local revisions, work tickets, receive-time stale-result rejection, mixed local revisions and content-signed snapshots (`docs/18_CHUNK_REVISION_RACE_NOTE.md`).

These are useful design donors. A new generic streaming framework would duplicate them and obscure the actual missing property: a curved-feature patch currently mixes its local geometry with mutable assembly-wide allocation metadata.

The next campaign should implement a **feature-patch-specific artifact and publication contract**, borrowing the proven invariants but not pretending the existing chunk classes already handle curved feature geometry.

## 2. Current defect that determines the design

The current `CurvedFeaturePatchProjection` can reallocate axial segments between patches. Under a one-sided change from `[16,16,16,16]` to `[49,16,16,16]`, later patches retain byte-identical Float32 geometry buffers and the common 0.25 boundary ring remains geometrically unchanged.

Yet the complete records for later patches change because each embeds:
- cumulative `axialStartIndex` and `axialEndIndex`;
- cumulative `axialIndex` in boundary records;
- the assembly-wide total `axialSegments`;
- the whole `patchAxialSegments` array.

This couples local artifact identity to the placement plan. It prevents a clean claim that untouched patch records are reusable and makes cache invalidation wider than the geometry change requires.

## 3. Separate three layers

### A. Local patch artifact

An artifact should contain only information required to identify, validate and render one local geometric interval:

- feature ID and certificate revision/signature;
- projection algorithm/version;
- canonical geometric interval (start/end fractions);
- local axial segment count, angular segment count and axial distribution;
- host and bore geometry buffers;
- per-triangle host/bore surface IDs;
- exact start/end boundary records: stable boundary ID, fraction, host/bore positions and host/bore normals;
- a local geometry content signature/checksum.

The artifact must not contain cumulative assembly indices or the complete allocation array.

Typed arrays are mutable even when their containing object is frozen. The implementation must therefore state buffer ownership explicitly and must not describe a shallow-frozen object as deeply immutable. Publication should own a copied buffer or otherwise enforce a clear no-mutation boundary.

### B. Assembly layout

The assembly object alone owns:
- ordered patch artifact references;
- patch count and canonical partition fractions;
- per-patch axial segment allocation;
- prefix sums / global axial sample offsets;
- total axial segments and triangle count;
- layout revision and assembly manifest identity.

A layout change can therefore update offsets or the allocation plan without changing the identity of unaffected local geometry artifacts.

### C. Stable boundary identity

Boundary identity must be derived from the feature identity and a canonical geometric partition fraction, not from a cumulative sample index.

Use a reduced rational representation for partition fractions, so geometrically identical boundaries such as `1/4` and `2/8` canonicalize to the same identity. The two terminal boundaries continue to use the certificate's exact negative/positive rim IDs.

Boundary agreement is not merely matching IDs. It must compare both semantic surfaces:
- host ring positions and normals;
- bore ring positions and normals;
- certificate/feature revision;
- canonical boundary fraction.

The existing 32-bit FNV-1a checksum remains a short diagnostic identifier only, not cryptographic provenance or collision-resistant authority. A future content-addressed cache must choose a stronger digest or retain exact-buffer comparison as the final equality check.

## 4. Local identity and revision model

A patch work ticket should bind at least:
- ticket ID and feature ID;
- certificate revision/signature;
- canonical patch interval ID;
- local projection configuration/key;
- local patch geometry revision;
- required neighbour boundary identities/signatures;
- expected semantic state of the feature/host.

Two revision dimensions must remain distinct:
1. **semantic revision** — whether the actual feature/host meaning changed;
2. **projection revision** — whether the local approximation/configuration was rebuilt.

Increasing local tessellation density must not pretend that the semantic matter was edited. Conversely, a newer semantic certificate must invalidate any patch generated from an older certificate even if its triangle coordinates happen to match.

The receive-time validator should borrow the existing chunk race contract:
1. ticket exists and is still active;
2. result identifies the expected feature and patch interval;
3. result's certificate revision/signature matches the ticket and current authority;
4. result's local projection key/revision matches the current local requirement;
5. required host and bore boundaries agree with the currently published neighbours (or exact terminal rim certificate);
6. an already accepted result cannot be replaced by conflicting content at the same revision.

Cancellation may save work, but correctness must come from receive-time validation. A late old result must never overwrite a newer accepted artifact.

## 5. Patch dependency closure

For this current one-dimensional axial partition, the initial dependency closure is deliberately narrow:
- target patch itself;
- immediate axial neighbour on the start side, if present;
- immediate axial neighbour on the end side, if present;
- exact certificate rim on a terminal side.

For multiple adjacent target patches, compute the **set union** of their closures so shared dependencies are not counted twice. A distant patch outside the closure must not block publication merely because it is stale.

This is not a universal spatial-neighbour rule. It is valid only for the current analytic axial patch contract. If later projection methods use wider stencils, diagonal dependencies, angular partitions or cross-patch feature constraints, their declared support must expand the closure.

## 6. Publication semantics

A completed local calculation is not publication authority.

The first publication coordinator should validate the target artifact and its complete boundary dependency closure before making the change visible. It should then atomically replace the target artifact reference in a new assembly manifest. Unchanged patch artifacts are reused by reference/content identity.

Required rejection cases:
- missing immediate neighbour;
- wrong boundary ID;
- host-ring mismatch;
- bore-ring mismatch;
- normal mismatch;
- stale semantic certificate;
- stale local projection ticket;
- conflicting duplicate result;
- old result arriving after the newer result has already been accepted.

Required acceptance cases:
- same result submitted twice;
- one target patch rebuilt while both immediate neighbours remain unchanged;
- distant unrelated patch failure outside the dependency closure;
- two adjacent target patches published with a deduplicated dependency union;
- one-sided terminal patch update validated against the exact analytic rim.

The previous valid assembly remains visible until validation succeeds. No partially validated patch becomes visible.

## 7. Campaign gates and evidence matrix

### Gate P0 — separate artifacts from layout

Implement explicit local artifact records and assembly placement records. Remove mutable global allocation metadata from patch-local identity. Add canonical rational boundary IDs. Preserve the existing geometry exactly.

**Pass condition:** changing one patch's segment budget leaves all untouched local artifact keys, buffers, boundary IDs, positions and normals identical. The assembly layout changes where appropriate, but its global offsets do not leak into those artifacts.

### Gate P1 — exact-source geometry regression

Use the repository's actual JavaScript functions, not a separately reimplemented geometry model.

Matrix:
- baseline `[16,16,16,16]`;
- known non-monotonic one-sided case `[24,16,16,16]`;
- improved one-sided case `[49,16,16,16]`;
- symmetric two-ended case `[32,16,16,32]`;
- walls 1, 1/3 and 1/15 wu;
- X, Y, oblique `[2,3,4]` and oblique `[-3,5,-2]` axes;
- both signed exits, section topology and sampled geometric error.

The committed regression must retain the `N=24` non-monotonic failure as a falsification case rather than silently selecting only the successful budget.

### Gate P2 — patch-local publication

Implement the narrow dependency closure and atomic manifest replacement. Test missing/mismatched dependencies and isolation of unrelated patches. Verify full assembled topology after a successful replacement.

### Gate P3 — out-of-order build race

Issue an old patch ticket, advance the local projection revision, issue a replacement ticket, and deliver completions in both orders. The older result must be rejected at receive time and must never replace the accepted new artifact. Unchanged neighbours must retain their accepted identities.

### Gate P4 — field-derived local work

Only after P0–P3, test whether the same artifact/publication boundary can be produced from stored field values rather than an analytic sphere-cylinder parameterization. Keep analytic truth as the reference, not as the production input.

## 8. Falsification rules

The campaign must stop or revise its design if:
- local artifact identity still changes when only an unrelated patch budget changes;
- boundary ID equality hides a position/normal mismatch;
- a late result can overwrite a newer accepted patch;
- an unrelated patch outside declared dependencies blocks the target;
- target publication can expose a temporary seam;
- the exact-source Node result disagrees with the independent numerical reproduction;
- the error budget improves only by exceeding the stated face/work budget;
- any report claims field-derived or adaptive behaviour from the analytic prototype.

## 9. Boundaries that remain outside this campaign

This work does not decide the final planet representation and does not establish:
- general CSG or arbitrary curved feature semantics;
- arbitrary volume/field edits;
- adaptive LOD or general 2:1 coarse-fine transitions;
- material quantity, composition, excavation ownership or conservation;
- durable persistence/crash recovery;
- worker transport, cancellation or distributed execution;
- browser/WebGL correctness or Owner acceptance.

Those remain separate gates. The analytic sphere-minus-centred-infinite-cylinder certificate is a restricted geometric donor only.

## 10. Starting evidence and current verification limits

Numerical findings are recorded in [the local patch reallocation analysis](2026-12-06-curved-feature-local-patch-reallocation-analysis.md). The measured one-sided sweep covered 34 allocations and all three wall thicknesses; symmetric end refinement was checked across X/Y/oblique axes. The independent Python reproduction matched the existing 64×64 baseline metrics, but it is not an exact-source Node run.

The current patch module blob is `90a6f4b3c9761e3538de86d6a09e87f93fc6cfae`. The old patch-continuity PASS belongs to the preceding implementation blob and must not be copied forward. Exact-source Node regression of the latest module remains open. Full repository tests/check/build, browser QA, Actions and Owner acceptance remain open.

**Next execution target:** P0, followed immediately by P1 using the actual repository source and runtime. Do not start a parallel generic publication framework or call this adaptive LOD.
