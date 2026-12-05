# Session — curved-feature axial patch continuity and exact reassembly

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Patch projection implementation commit:** `5f09eb7554805202ca920bd876eccfb98b64f578`  
**Patch continuity test commit:** `307aee2b433dd8084145ccb1f1f85da68b9793d3`  
**Scope:** split the analytic curved host+bore reference into independently generated axial patches, prove exact shared boundaries, and reassemble the same closed surface without geometric or semantic changes.

## 1. Why this is the next required gate

The high-accuracy rim-refined sphere-minus-cylinder reference mesh shows that the geometry can be represented accurately at a manageable face count. That alone does not establish that it can be partitioned for local recomputation or spatial streaming.

A partitioned representation must preserve more than coincident-looking vertices. It needs:
- stable identity for the shared boundary;
- identical host and bore boundary positions on both sides;
- identical normal records on both sides;
- the correct surface identity for every triangle;
- an assembled mesh with no boundary or non-manifold edges;
- equivalence to the monolithic control, so partitioning does not silently alter geometry.

The new experimental module is `src/core/features/CurvedFeaturePatchProjection.js`.

## 2. Patch model

The reference surface is divided along the cylinder axis. Each patch contains a bounded axial interval and both semantic surfaces:
1. the retained spherical host band;
2. the cylindrical bore wall.

The patch exposes:
- its global axial start/end indices;
- independent `hostPositions` and `borePositions` buffers within the combined position array;
- a per-triangle host/bore surface ID;
- start and end boundary records;
- a boundary ID, exact ring positions and normal arrays for both surfaces.

The first/last boundaries retain the certificate's negative/positive rim IDs. Internal boundaries receive deterministic IDs based on the feature identity and global axial ring index. Adjacent patches independently rebuild the same global ring coordinate and normal values.

Two entry points are available:
- `extractSphereCylinderFeaturePatch(certificate, { patchCount, patchIndex, ... })` rebuilds one patch independently;
- `extractSphereCylinderFeaturePatches(certificate, { patchCount, ... })` builds an assembly.

The current partition direction is axial only. This is not yet a general 3D octree, chunk system or adaptive LOD implementation.

## 3. Exact reassembly matrix

All tests use the same rim-refined reference:
- axial segments: 64;
- angular segments: 64;
- distribution: `cosine-end-refined` (85% cosine end clustering + 15% uniform spacing);
- total faces: 16,384.

Partition counts tested: **2, 4 and 8**. Each patch owns exactly `4 × (64 / patchCount) × 64` triangles, so the individual patch sizes are:
- 2 patches: 8,192 triangles each;
- 4 patches: 4,096 triangles each;
- 8 patches: 2,048 triangles each.

For every partition count:
- assembled triangle count equals the monolithic reference;
- assembled canonical triangle hash equals the monolithic reference;
- host-only canonical triangle hash equals the monolithic host surface;
- bore-only canonical triangle hash equals the monolithic bore surface;
- every individual patch can be rebuilt independently with byte-identical position and surface-ID arrays;
- the end ring of patch (i) is bit-identical to the start ring of patch (i+1), for host positions, bore positions, host normals and bore normals;
- both ends of the full assembly retain the certificate's exact negative/positive rim IDs.

## 4. Topology and orientation result

For all 2-, 4- and 8-patch assemblies:
- connected components: 1;
- Euler characteristic: 0;
- genus: 1;
- boundary edges: 0;
- non-manifold edges: 0;
- degenerate faces: 0.

The assembled patch mesh is therefore the same closed genus-one boundary as the monolithic control, not a set of disconnected surface slabs.

The patch continuity test repeats the four-patch configuration for three cylinder-axis orientations:
- X;
- Y;
- oblique `[2,3,4]`;
- oblique `[-3,5,-2]`.

The latter three non-X controls all retain the exact internal patch boundaries and closed global topology. No separate axis-specific rim construction was introduced.

## 5. Test result and source identity

Test: `tests/curved-feature-patch-continuity.test.js`  
Command: `node --test tests/curved-feature-patch-continuity.test.js`  
Runtime: Node v22.16.0  
Result: **3/3 passed**, approximately 1.2 seconds.

Exact Git blob provenance:
- `src/core/features/CurvedFeaturePatchProjection.js` — `48e5651d706e9bba720ba16944536146bb75424d`
- `tests/curved-feature-patch-continuity.test.js` — `48aaaddfce10f0c072d22b488794c47a6819fe5b`
- `src/core/features/CurvedFeatureCertificate.js` — `1de8a178edcdce0daccf207f6c748baaf69447eb`
- `src/core/features/CurvedFeatureProjection.js` — `d8b... (the current branch blob must be fetched rather than reusing the pre-rim-refinement hash)`
- `src/core/surface/meshTopology.js` — `014b2534ba087f5fc5f38627747606b69bf4113b`

The new module and test were fetched back from the target branch and their local Git blob hashes matched before the isolated test was rerun.

## 6. What this proves — and what it does not

**Established for this restricted analytic case:**
- axial patch partitioning need not create geometric seams;
- internal patch boundary identities and both surface normals can remain stable;
- the combined patch mesh is canonically identical to the monolithic analytic reference;
- an individual axial patch can be rebuilt independently without changing the others' data contract;
- the same result holds for the tested rotated/oblique cylinder axes.

**Still open:**
- this patcher analytically parameterizes one sphere and one infinite coaxial cylinder; it does not partition a general volumetric field;
- no local cell/sample update or bounded dirty-region recompute is implemented;
- no dynamic patch insertion/removal or neighbour handshake is implemented;
- patch boundaries are exact shared records, but this does not yet test asynchronous publication, stale revisions or concurrent replacement;
- no 2D surface patch split around angular sectors has been tested;
- no curved-feature persistence, edit history, material quantity/ownership or recovery transaction is integrated;
- no browser/renderer or WebGL validation has been run;
- no full repository `npm test`, `npm run check` or `npm run build` has been run; no Actions workflow was triggered.

## 7. Next campaign gate

The next experiment must leave the purely analytic reference and test whether a feature-aware local patch can be generated from the same semantic certificate while using the certificate's shared rims as constraints.

The next gate should:
1. build a bounded local patch near one exit while leaving the rest of the host/bore reference unchanged;
2. prove the unchanged region is byte-identical before/after the local rebuild;
3. prove the patch boundary positions, IDs and normals match the untouched neighbour;
4. compare the union with the monolithic analytic truth on both signed exits;
5. report local triangle count, active axial span, generated sample count and recomputation footprint;
6. repeat under rotated axes and the 1, 1/3 and 1/15 wu physical walls.

Do not call this “adaptive LOD” until coarse/fine transitions, ownership, revision publication and persistence are independently validated.
