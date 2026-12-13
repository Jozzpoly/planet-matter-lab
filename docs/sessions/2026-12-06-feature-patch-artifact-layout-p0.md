# Session — feature patch artifact/layout split (P0)

**Date:** 2026-12-06 (Europe/Warsaw)  
**Branch:** `revival/boot-to-planet-v0`  
**Starting HEAD:** `0c26d2706800d844dfefc46ebc7e937226b4ed07`  
**P0 implementation commit:** `f38ac9d38ac66bedb5fd492af382ad2e05b068ac`  
**P0 regression-test commit:** `3580b8ecf0aa6fe79f15c9c21ee055390952d0ed`  
**Patch module blob after compatibility correction:** `cd4621a60381cf4f1ea5926a4a61041fda6f1096`  
**Test module blob:** `ecc219c09a8c4e49a8627c9221f012065b9bb6f4`

## 1. Scope and decision

This session implements the first publication-campaign gate: separate the identity and payload of a local curved-feature patch from assembly-wide allocation and placement metadata.

**Decision:** P0 is implemented in the current branch source. The local artifact contract is now structurally distinct from the assembly layout. P0 does not implement a cache, patch replacement coordinator, asynchronous worker path, or stale-result rejection; those belong to later gates.

## 2. Source changes

`src/core/features/CurvedFeaturePatchProjection.js` now returns two distinct data layers.

### Local patch artifact

Each artifact contains:
- feature ID and certificate semantic revision/signature;
- projection algorithm version;
- a canonical start/end interval;
- local axial/angular budget and distribution;
- host+bore Float32 geometry buffers and per-triangle surface IDs;
- exact start/end boundary records, including feature/certificate identity, reduced rational fraction, host/bore positions and normals;
- a local diagnostic content signature.

The artifact no longer contains `patchIndex`, `patchCount`, cumulative `axialStartIndex`/`axialEndIndex`, boundary `axialIndex`, or global `metadata`.

### Assembly layout and placements

The assembly now owns:
- ordered local artifact references;
- `placements` with patch index and cumulative start/end offsets;
- `layout` with allocation vector, canonical boundary fractions, prefix sums, total axial segments and a separate layout revision/signature;
- the concatenated render buffers and assembly-level metadata.

An allocation-only change can therefore alter layout offsets without changing the identity or contents of unaffected local artifacts.

### Boundary identity and buffer ownership

Internal boundary IDs are based on reduced rational fractions. Equivalent fractions such as `1/4` and `2/8` produce the same boundary identity. The two terminal boundaries retain the certificate's exact negative/positive rim IDs.

Typed arrays remain mutable; freezing their containing object does not make them immutable. The new artifact and assembly records explicitly declare their buffers as owned and read-only by convention, and require a publication layer to copy them. The content/layout signatures are FNV-1a 32-bit diagnostics only, not cryptographic or collision-resistant authority.

## 3. Exact-source execution checks

The committed source blobs were fetched from GitHub and evaluated directly in a V8 runtime with their repository helper modules injected. The final patch blob includes a compatibility correction preserving the pre-existing validation error wording expected by the tests. The executed modules were:
- stable hash: `598285e1df6cdaddeedf02b8d1e8ebb344f4fe0e`;
- curved-feature certificate: `1de8a178edcdce0daccf207f6c748baaf69447eb`;
- monolithic curved-feature projection: `6a2b0c226f026094f445153f454d19a69df01d82`;
- mesh topology: `014b2534ba087f5fc5f38627747606b69bf4113b`;
- new patch projection: `cd4621a60381cf4f1ea5926a4a61041fda6f1096`;
- exact committed Node test file: `ecc219c09a8c4e49a8627c9221f012065b9bb6f4`.

Observed checks:
- six assembly/topology cases: X with 2/4/8 patches, Y with 4 patches, and two oblique axes with 4 patches each;
- every assembled triangle set matched the monolithic reference under the order-independent canonical triangle hash;
- each assembled mesh remained one closed genus-one component with zero boundary, non-manifold and degenerate faces;
- one-sided allocation change `[16,16,16,16]` → `[49,16,16,16]` changed patch 0, while patches 1–3 retained identical keys, geometry buffers, triangle surface IDs and both boundary records;
- assembly offsets changed from `[0,16,32,48,64]` to `[0,49,65,81,97]`;
- equivalent `1/4` and `2/8` boundary constructions produced the same ID and exact Float32 boundary rings;
- a certificate semantic-revision change changed artifact identity while leaving geometric content unchanged;
- a layout-revision change changed layout identity while leaving all local artifact keys/content unchanged.

The exact committed seven-test file was then executed against these exact GitHub module blobs in V8 using a minimal compatibility shim for `node:test` and `node:assert/strict`: **7/7 test bodies passed**. This includes the original continuity/topology cases and all four P0 regressions. It is exact-source execution, but it is **not** the native Node test runner; the shim does not establish `node --test` integration or full repository runtime compatibility. A temporary isolated Node harness also reported 7/7 earlier, but its blob hashes did not match the final GitHub files and that result is not used as evidence.

## 4. Still open

- Native Node `node --test` on the exact committed repository files.
- Full `npm test`, `npm run check` and `npm run build`.
- P1 quantitative exact-source regression, including the known non-monotonic `N=24` case, both signed exits, three wall thicknesses and rotated axes.
- P2 target-scoped dependency closure and atomic manifest publication.
- P3 receive-time rejection of stale/out-of-order results.
- P4 field-derived patch production.
- Browser QA and Owner acceptance.

No GitHub Actions workflow was run. No files or refs on `main` were changed.

## 5. Next gate

Proceed to **P1**: run the committed source under the native Node test runtime, then promote the allocation/error matrix to exact-source regressions. Preserve `N=24` as a falsification case; do not assume error improves monotonically with segment count. Do not start a parallel generic chunk framework and do not call this adaptive LOD.
