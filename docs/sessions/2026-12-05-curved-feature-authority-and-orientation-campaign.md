# Session — curved tunnel authority, analytic projection and orientation controls

**Date:** 2026-12-05 (Europe/Warsaw)  
**Product-code baseline:** `revival/boot-to-planet-v0` at `b4b82ed1915a893e2fb32e9e487b5d7aee0e6ad6`  
**Research branch:** `revival/boot-to-planet-v0`  
**Scope:** develop an isolated semantic certificate and a geometric reference projection for the PLANET-001 sphere-minus-through-cylinder case; test rotated axes; measure orientation-dependent loss in the existing uniform scalar field.

This is a research prototype. It is not a production architecture selection, not an adaptive extractor, and not a matter-edit or ownership transaction.

## 1. Why a new curved contract was necessary

The existing `FeatureCertificate v0` represents one plane or a crease made from two planes. Its exactness is useful, but a cylindrical through-bore in a spherical host is not a plane or a two-plane crease. Its semantic boundary consists of:
- one spherical host surface;
- one cylindrical exclusion surface;
- two distinct host/cylinder intersection curves (the tunnel entrance and exit).

Using the planar certificate for this case would conflate the cylinder wall with a crease and leave the two circular rim identities without a proper owner.

A deliberately narrow experimental contract was therefore added:
- `src/core/features/CurvedFeatureCertificate.js`
- `tests/curved-feature-certificate.test.js`

It supports one sphere and one infinite cylinder whose axis passes through the sphere centre. It does **not** claim general curved CSG, arbitrary host/bore intersections, finite cylinders, capped bores or multiple interacting features.

## 2. CurvedFeatureCertificate v1 — semantic contract result

The material composition is:

`material(p) = insideSphere(p) AND outsideCylinder(p)`

The signed composite field uses:

`max(length(p - centre) - sphereRadius, boreRadius - radialDistanceToAxis(p))`

The sphere is material on its negative side. The bore is an exclusion and is material-free on its positive side. This explicit side convention prevents the common semantic error of treating the bore cylinder as material added to the host.

For a coaxial sphere/cylinder:
- both rim radii equal the cylinder radius;
- the rim centres are at `centre ± axis * sqrt(sphereRadius² - boreRadius²)`;
- the positive and negative rim have separate stable IDs;
- both rim records name the host and bore surface IDs as incident surfaces;
- an orthonormal basis is derived deterministically from the canonicalized, unoriented cylinder axis.

For PLANET-001, the inputs are sphere radius 10 wu and bore radius 4/3 wu. The two rims lie at axial offsets approximately ±9.910 wu. The rim geometry is independent of grid resolution and phase.

The certificate carries owner-operation identity, host-field identity, surface identities, semantic revision and query support. Its current signature uses the project's existing 32-bit FNV-1a JSON hash. This is adequate only as a provisional deterministic label: it is collision-prone and must **not** be treated as a cryptographic evidence digest or a security boundary.

### Certificate tests

`tests/curved-feature-certificate.test.js` — **13/13 passed** under Node v22.16.0.

Coverage includes:
- explicit host and bore material-side semantics;
- canonicalized axis sign and direction;
- exact two-rim geometry and 512 sampled points per rim;
- orthonormal rim basis for an oblique axis;
- equivalence to the existing PLANET-001 analytic sphere-minus-X-cylinder truth over a deterministic 3D point lattice;
- arbitrary-axis sphere and cylinder equations;
- stable semantic IDs across resolution/phase-independent certificate creation;
- revision and geometric changes updating the provisional content signature;
- invalid identity, radius, axis and rim inputs rejected.

## 3. CurvedFeatureProjection — analytic boundary reference

Added:
- `src/core/features/CurvedFeatureProjection.js`
- `tests/curved-feature-projection.test.js`

The projection constructs two parameterized surface patches from one certificate:
1. the retained spherical host band between the two exact rim circles;
2. the inner cylindrical bore wall between those same rim circles.

The output includes triangle positions and a per-triangle semantic surface ID, retaining the distinction between host and bore after tessellation. Host faces point outward; bore faces point into the void.

At 24 axial × 64 angular segments:
- 6,144 triangles;
- 3,072 host triangles and 3,072 bore triangles;
- one connected component;
- Euler characteristic 0 (genus 1);
- zero boundary edges, non-manifold edges or degenerate faces.

This is the expected closed genus-one boundary of a sphere with a through-bore. It is an analytic parametric reference mesh, not a local refinement of the stored scalar field and not a Marching Tetrahedra extension.

At high tessellation (512 axial × 256 angular segments; 524,288 triangles), exact production section measurement at both axial exits produced:

| Physical wall | Sampled bidirectional maximum distance | Relative perimeter error |
|---:|---:|---:|
| 1 wu | 0.001069 wu | -0.0270% |
| 1/3 wu | 0.003409 wu | -0.1120% |
| 1/15 wu | 0.004635 wu | -0.1683% |

Every tested section had exactly two clean closed contours. The displayed distance is sampled, not a formal continuous Hausdorff bound.

### Projection tests

`tests/curved-feature-projection.test.js` — **5/5 passed**.

Coverage includes genus-one closed topology, semantic surface labels, correct host/bore triangle orientation, decreasing chordal surface residual with tessellation density, deterministic output, invalid-input rejection, and analytic exit-section accuracy.

The test source initially had one extra trailing blank line in the local staging copy. It was corrected; the local Git blob hash now matches the fetched GitHub blob exactly before the 5/5 rerun.

## 4. Rotated-axis projection control

The analytic projection was tested with three cylinder axes:
- world Y;
- normalized `[2,3,4]`;
- normalized `[-3,5,-2]`.

For each orientation, the test evaluated both axial exits and all three physical wall thicknesses (1, 1/3, 1/15 wu): **18 oblique-plane projections**.

Results:
- two closed loops per section;
- zero open components and branch points;
- sampled maximum distance below 0.01 wu;
- relative perimeter error below 1%.

This test uses a small generic-plane triangle intersection helper defined in the test itself because the existing project section extractor currently supports only axis-aligned planes. Topology analysis and contour metrics are the existing project modules. The oblique section helper is therefore a separately visible test method, not a production general-plane API.

Test: `tests/curved-feature-rotated-axis-projection.test.js` — **1/1 passed**.

## 5. Orientation-dependent failure in the current uniform field

A complementary negative control evaluates the existing kind of uniform sampled field for the *same* sphere-minus-cylinder geometry, but rotates the cylinder independently of the Cartesian grid.

Protocol:
- sphere radius: 10 wu;
- fixed bore radius: 4/3 wu;
- resolutions: 40³ and 80³;
- cylinder axes: X, Y and normalized `[2,3,4]`;
- five grid phases: `[0,0,0]`, `[+0.4,0,0]`, `[-0.4,0,0]`, `[0,+0.4,0]`, `[0,0,+0.4]`;
- physical wall thicknesses: 1, 1/3 and 1/15 wu;
- three axial stations: both exact tunnel exits and the bore centre;
- 12 azimuth directions and 15 material samples per ray;
- three interior-bore air samples and two exterior-air samples per ray.

Total: 3 axes × 2 resolutions × 3 walls × 5 phases × 3 axial stations × 12 angles × (15 wall + 3 bore + 2 exterior) = **64,800 classifications**.

Both bore and exterior-air probes remain 100% air in every row. The failure is again loss of the material band at the spherical exits, not tunnel filling or exterior leakage.

### Exit-only material retention

The following values aggregate the two exits, five phases, 12 azimuths and 15 material samples. “Complete rings” counts exit/phase combinations in which the full material band and both air regions are correct (10 possible combinations per axis and wall).

| Resolution | Axis | Wall | Exit material retention | Complete exit rings |
|---:|---|---:|---:|---:|
| 40³ | X | 1 wu | 85.33% | 2/10 |
| 40³ | Y | 1 wu | 82.89% | 1/10 |
| 40³ | oblique | 1 wu | 83.56% | 0/10 |
| 40³ | X | 1/3 wu | 6.22% | 0/10 |
| 40³ | Y | 1/3 wu | 3.11% | 0/10 |
| 40³ | oblique | 1/3 wu | 9.44% | 0/10 |
| 40³ | all three axes | 1/15 wu | 0% | 0/10 |
| 80³ | X | 1 wu | 100% | 10/10 |
| 80³ | Y | 1 wu | 100% | 10/10 |
| 80³ | oblique | 1 wu | 100% | 10/10 |
| 80³ | X | 1/3 wu | 40.22% | 0/10 |
| 80³ | Y | 1/3 wu | 34.11% | 0/10 |
| 80³ | oblique | 1/3 wu | 48.39% | 0/10 |
| 80³ | X | 1/15 wu | 0% | 0/10 |
| 80³ | Y | 1/15 wu | 0% | 0/10 |
| 80³ | oblique | 1/15 wu | 0.44% | 0/10 |

The 1/3 wu wall is direction-sensitive: at 80³ the oblique case retains more sampled wall material than the Y case, but none of the 30 axis × wall exit groups produces a complete ring across all ten phase/side combinations. The 1/15 wu wall is effectively absent at both exits for every tested orientation; a single partial ray survives in the oblique 80³ case.

The bore and exterior controls passing matters: the failure is localized to the thin shell material band rather than being explained by an incorrectly filled bore or an exterior sign inversion.

Test: `tests/curved-feature-uniform-field-orientation-baseline.test.js` — **1/1 passed**. It imports the exact-hash-matched `ScalarVertexGrid.js` and uses a test-local generalized sphere/cylinder analytic field plus trilinear sampler. The grid/phase/orientation matrix is deliberately bounded (two resolutions, three axes, five phases), not a full orientation or phase tensor product.

## 6. Verification ledger and limitations

All ten campaign tests were run **individually**, each in its own Node v22.16.0 process:
- six fixed-scale field/mesh/exit baseline tests;
- curved semantic certificate 13/13;
- analytic curved projection 5/5;
- rotated-axis projection 1/1;
- orientation-dependent uniform-field baseline 1/1.

The six older fixed-scale tests pass individually. The four curved-feature tests pass individually. Do not describe this as one combined multi-file test-suite pass: a multi-file `node --test` attempt timed out after starting the first three tests, and a later chained run timed out during the heavier bilateral test. The bilateral test was then run alone and passed 1/1 in about 21.8 s. The reliable evidence is the separate per-file executions.

Local source files used by the curved certificate/projection tests were checked against Git blob hashes:
- `CurvedFeatureCertificate.js` — `1de8a178edcdce0daccf207f6c748baaf69447eb`
- `CurvedFeatureProjection.js` — `fd448b3907d93c3132c220d247ae89ba5143cadc`
- `meshTopology.js` — `014b2534ba087f5fc5f38627747606b69bf4113b`
- `topologySection.js` — `e823ba947f3e83abed72c8a3bad2e60472de1379`
- `sectionCircleMetrics.js` — `b81b4491dbceffc47669d4d3c055a2d6c1f3051b`
- `stableHash.js` — `598285e1df6cdaddeedf02b8d1e8ebb344f4fe0e`
- `ScalarVertexGrid.js` — `06d100a5540e5e9bc00680a669565c6aac1f18c5`
- `topologyTruth.js` — `09007fb1aabfa941ceb8f8ffa25c7eb15edce3d0`

Test blob IDs:
- `curved-feature-certificate.test.js` — `885deadbe104ff33d20ece4919a45a505ec84a9f`
- `curved-feature-projection.test.js` — `102c7550ec7af0df552d43ad85aa892dec086c13`
- `curved-feature-rotated-axis-projection.test.js` — `f1d6b16d1e83cdab5e2c27e27231f0852e3f6326`
- `curved-feature-uniform-field-orientation-baseline.test.js` — `0d5fb32d7b6052ee7c77410bd783a03944166bb2`

**Not run:** full repository `npm test`, `npm run check`, `npm run build`; actual WebGL driver/browser integration; current-build UI/interaction QA; Owner acceptance. The local runtime still cannot resolve GitHub for a full checkout. No GitHub Actions workflow was triggered. `main` was not modified.

## 7. Research interpretation and next gate

The work now has three clearly separate roles:

1. **Uniform scalar field and Marching Tetrahedra:** reproducible negative control with measured phase, resolution and orientation sensitivity.
2. **CurvedFeatureCertificate v1:** semantic authority for one restricted sphere/coaxial-cylinder case, with two exact rim identities and explicit material/void sides.
3. **CurvedFeatureProjection:** high-density analytic boundary reference that demonstrates a closed, correctly labelled genus-one surface and accurate exit sections.

The analytic projection is not yet a production solution. It uses a uniform axial/angular tessellation of the two analytic surface patches. It does not derive local sample evidence, integrate into the Workbench, handle local edits, enforce ownership/quantity conservation, survive save/reload, or compose with coarse/fine transitions.

Next decisive experiment: compare the uniform scalar/MT control and a feature-aware local projection in one common evidence harness. Hold sphere, bore, physical wall, phase, axis orientation and both exits fixed. Measure:
- complete topology and boundary/manifold conditions;
- host and bore surface residuals separately;
- exact rim centre/radius/equation identity;
- field and mesh section error;
- 3D material/bore/exterior probes;
- triangle count, active region, recomputation footprint and memory.

Only after a local feature-aware candidate passes that common battery should it be considered for integration into the real volumetric pipeline. Adaptive LOD, persistent edits and material ownership remain later gates. No final representation decision is made here.
