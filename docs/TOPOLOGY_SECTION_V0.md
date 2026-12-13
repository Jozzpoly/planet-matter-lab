# TOP volumetric section evidence v0

**Status:** implemented on `revival/boot-to-planet-v0`; local tests, build, browser rendering, and Owner acceptance are pending for this revision.  
**Scope:** fixed diagnostic sections through TOP-001..004 triangle-mesh specimens.  
**Authority:** the analytic implicit scene remains the geometric reference; the sectioned triangle soup is a derived candidate, never authoritative matter.

## Why this exists

The previous TOP view painted a depth-sorted sample of the exterior triangle soup. That was sufficient to inspect some surface properties, but it hid the internal cavities of TOP-003 and made a successful topology report difficult to inspect visually.

The section panel adds a second view of the same committed run. It does not construct an unrelated 2D illustration: its candidate contour segments are intersected from the exact `evidence.trianglePositions` produced by that run. Analytic truth contours are displayed beside them on the same world-space plane.

The left panel remains the existing Canvas 2D exterior projection. The right panel shows the fixed cross-section. Neither panel is a matter authority.

## Canonical planes

The normal coordinate is deliberately offset from the regular default lattice phase to reduce avoidable plane/vertex coincidences. The intersection code still handles vertices and edges on the plane within the declared tolerance.

| Experiment | Plane | In-plane axes | Analytic truth contours |
|---|---|---|---|
| TOP-001 | (z=s) | (x,y) | outer sphere circle and inner sphere circle |
| TOP-002 | (x=s) | (y,z) | spherical host boundary and cylindrical tunnel bore |
| TOP-003 | (y=s) | (x,z) | host boundary and both enclosed cavity circles |
| TOP-004 | (x=s) | (y,z) | spherical host boundary and cylindrical tunnel bore |

Here (s=0.17320508075688773,h), where (h) is the run's scalar-grid cell size. Radii are taken from the same manifest and geometry values as the 3D run.

For a sphere with radius (R), a plane at signed offset (s) produces a circle of radius (sqrt{R^2-s^2}). For TOP-001, the outer and inner radii are (R+t/2) and (R-t/2), respectively. TOP-002's tunnel is parallel to the (x)-axis, so its section is a bore circle of radius (r_t). TOP-003's cavity centres lie on the (x)-axis; its (y=s) plane intersects both cavities when the selected plane crosses them.

The green contours are deterministic 192-segment display samples of the corresponding analytic circles. The stored centre and radius retain their analytic parameters. The amber line segments come from plane/triangle intersections on the extracted mesh, not from the analytic truth function.

## Extraction and contour topology

`src/core/surface/topologySection.js` provides:

- axis-to-UV mapping for the three coordinate planes;
- triangle-plane intersection using the original full-resolution triangle soup, not the renderer's display stride;
- tolerance-quantized point and undirected segment de-duplication;
- a canonical segment-set comparison that ignores endpoint direction and segment ordering;
- graph analysis of the resulting 2D segments.

The section graph reports:

- `closedLoopCount`: connected components in which every vertex has degree two;
- `openComponentCount`: components that are not closed loops;
- `endpointCount`: vertices of degree one;
- `branchPointCount`: vertices with degree greater than two.

The TOP default specimens are gated against the expected closed-loop counts: 2 / 2 / 3 / 2. Open components and branch points must both be zero. These are geometric checks on the sampled mesh-plane intersection; they do not prove exact topology at all possible planes or resolutions.

The default section tolerance is (10^{-5}h). Fully coplanar triangles are counted in `coplanarTriangleCount` and skipped as filled facets rather than converted to contour edges. A nonzero coplanar count should be treated as a degeneracy note when interpreting that section, not as evidence that the section is complete.

## TOP-004 partition check

TOP-004 now intersects three candidate meshes with the same plane:

1. whole-grid extraction;
2. aligned extraction regions;
3. shifted extraction regions.

The canonical undirected segment sets are compared. The expected mismatch count is zero. This adds a local section-level consistency check to the existing whole-mesh triangle-count and canonical-hash comparisons.

**It does not prove** independent chunk sample ownership, independent field generation, streaming, LOD continuity, or publication across separate matter owners. All three extractors still read one shared global scalar-vertex grid.

## What this does not deliver

- no authoritative editable material volume or material-composition slice;
- no movable clipping plane, arbitrary user-selected orientation, or slice navigation controls;
- no true 3D clipping/cutaway of the mesh;
- no depth-buffered 3D renderer; the exterior pane remains a Canvas 2D depth-sorted painter;
- no proof of topology for every possible plane, grid phase, resolution, or geometry;
- no independent chunk ownership or adaptive LOD proof;
- no claim that the sign-correct CSG fields are exact Euclidean SDFs at every intersection.

The section is a reproducible diagnostic observation attached to a specific run report. It is not a step towards weakening the underlying planet requirements or replacing the matter contract with triangle geometry.

## Added regression coverage

`tests/topology-section.test.js` covers:
- one triangle crossing a plane;
- a shared coplanar edge without duplicate segment output;
- axis-to-UV mapping;
- canonical segment comparison;
- a closed tetrahedron section versus an open chain;
- a branch-point fixture;
- deterministic analytic circle display contours.

`tests/topology.test.js` additionally asserts each TOP section's plane, truth-contour count, nonempty candidate intersection, expected closed-loop count, and zero open/branch components. TOP-004 also asserts zero partition section mismatches.

## Verification state

**Source-isolated V8 checks — passed (2026-12-04):**

| Specimen | Default report ID | Candidate section evidence |
|---|---|---|
| TOP-001 | `top-001-4dd19eb1` | 2 closed loops; 0 open components; 0 branch points |
| TOP-002 | `top-002-bc42a3b7` | 2 closed loops; 0 open components; 0 branch points |
| TOP-003 | `top-003-7ce98bbe` | 3 closed loops; 0 open components; 0 branch points |
| TOP-004 | `top-004-4553f955` | 2 closed loops; 342 segments in each of whole/aligned/shifted sections; 0 symmetric-difference mismatches |

All four source runners were executed with the exact branch versions of their geometry, scalar-grid, extractor, topology, and section dependencies wired into an isolated V8 runtime. All four returned `status=pass` and `assessment=pass`; all had zero boundary and non-manifold edges. This is direct core execution of the default manifests, not a reconstruction of the expected result by hand.

The exact test bodies in `tests/topology.test.js` and `tests/topology-section.test.js` were executed against the exact branch source modules in an isolated V8 harness: **17/17 passed**. This covered intersection, shared-edge de-duplication, all three plane axes, canonical segment comparison, closed/open/branched graph analysis, deterministic circle contours, invalid geometry, thin-shell failure behavior, all four TOP default reports, and the moved-plane regression. This harness is not Node's `node:test` runner and does not replace the repository-wide command. Separately, a TOP-001 report passed through `createRunRecord` and `serializeReport`; all 3,044 candidate-section coordinate values survived JSON export.

**Additional source-isolated robustness checks:**

- Four scalar-grid phase configurations were executed for each of TOP-001, TOP-002, and TOP-003 (12 runs total), including offsets close to the allowed ([-0.49,0.49]) bounds. All 12 preserved the expected whole-mesh topology and their canonical section loops.
- TOP-004 was executed with three additional `(chunkSize, shiftedBoundary)` pairs: `(5,2)`, `(7,4)`, and `(8,3)`. All three retained 2 closed loops, 342 segments in whole/aligned/shifted sections, and zero section mismatches.
- The same default meshes were sliced again at multiple coordinates along their canonical axes. TOP-001 produced 2 loops at (z=0, 2.5, -5, 8), then 1 at (z=9.5) after the inner void no longer intersects the plane. TOP-002 retained 2 loops at (x=0, ±4, 8, 9). TOP-003 produced 3 loops at (y=0, 0.5, 1), then 1 at (y=1.6, 5) after both cavities left the section. Every sampled cut had zero open components, endpoints, and branch points.

These are still axis-aligned source-level experiments; they do not imply an interactive UI or oblique-plane support. The changing-coordinate sweep is now represented by a regression test in `tests/topology.test.js`.

The Owner's 178/178 Windows test run, 160-module syntax check, build, and previous Opera TOP browser run all happened **before** this section implementation. They remain valid evidence for the earlier TOP registry and boot checkpoint; they do not verify this revision.

**Still pending:** the repository's actual `npm test`, `npm run check`, `npm run build`, browser rendering/interaction, and Owner review. The previous report IDs in the campaign's initial TOP table belong to the older manifests; the IDs in the table above are the current default section-run identities. No GitHub Actions workflow was triggered. Do not mark this slice fully delivered until the updated application is loaded in the Owner's browser and the four section panels are inspected.
