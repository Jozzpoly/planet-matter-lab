# CAVE walkable-room research recovery — 2026-12-08

## Recovery result

A complete research archive was recovered from the active work environment:

- Local archive: `/mnt/data/pml-recovery/PML-CAVE-ADAPTIVE-RESEARCH-2026-12-08.zip`
- Extracted workspace: `/mnt/data/pml-recovery/recovered/research/cave-walkable-band-refinement-v1/`
- ZIP size: **535,172 bytes**
- ZIP SHA-256: `c6b4bdc9299d4a5ff19785923d4c08915daf199709336cb61b049226a7f03438`
- Archive inventory: **94 ZIP entries, 83 regular files**, approximately **1.55 MB** uncompressed.

This is original source and raw experimental evidence, not merely a prose summary. It includes:
- alternate analytic geometry and specimen adapter (`walkable-room-v1`);
- trilinear query and adaptive 80/40 piecewise-linear query;
- scalar grid, marching tetrahedra and topology helpers;
- adaptive transition-band implementation and matrix runners;
- finite-body clearance sampling script;
- four test files (49 tests in the isolated suite);
- 15 adaptive band scenario outputs, adaptive query report, section reports, clearance JSONL, per-test logs;
- section preview geometry and PNG.

The recovered README gives the original reproduction commands and accurately records that the 49-test suite was run as separate Node invocations, not as the repository-wide product gate.

## Important boundary: the later 49-point normal-spread investigation

The archive predates the subsequent one-sided-gradient investigation that reported 49 air-classified grid-boundary points and a maximum one-sided normal spread near 106 degrees.

The recovered source contains the exact stored-trilinear query semantics and geometry needed to reconstruct that investigation. However, the archive does **not** contain the later 49 point coordinates, their one-sided sample vectors, or the ad-hoc sweep script. Therefore:
- the earlier geometry, adaptive query, 80/40 matrix, 60 section checks and finite-body clearance work are recoverable from original code and saved results;
- the exact 49-point set is **not yet recovered as original raw evidence**;
- any regenerated set must be labeled a reconstruction and compared against the reported count and angular spread before being treated as equivalent.

Do not claim the 49 coordinates have been recovered until a reproducible script emits and saves them.

## Repository boundary

At the time this note was prepared, product branch `revival/boot-to-planet-v0` was at `0464bf8e3e757c6b85a7087e47d1aa18b7e41257`. The research archive has been recovered locally but is **not yet committed as a binary archive or expanded source tree in this repository**. Existing research summaries in `docs/LOCAL_BAND_REFINEMENT_SPIKE_2026-12-08.md` and `docs/LOCAL_ADAPTIVE_PL_QUERY_AND_SECTION_2026-12-08.md` remain summaries, not substitutes for this source archive.

No product source, tests, build configuration, default CAVE profile, or product checkpoint was changed by the recovery.

## Next action

Preserve the recovered archive byte-for-byte in the repository under a clearly isolated research path, then add a separate reproducible one-sided-gradient reconstruction script and raw JSON output. Keep all of this research-only. Do not integrate it into the default specimen, renderer, production query, collision authority or build.


## Latest continuation — full 15-scenario resolution matrix (2026-12-08)

The recovered isolated walkable-room suite passed **50/50** on Node v22.16.0 (12 adaptive PL query, 8 camera, 9 analytic truth, 21 sampled integration). All **32** JavaScript/ESM source, test and script files pass node --check. Tests were run in documented separate processes; this is research-only evidence, not the product npm gate or Owner acceptance.

The original 49-point one-sided-gradient dataset remains unrecovered as original evidence. All later point sets are controlled reconstructions, not a reproduction of those 49 original points.

### Mechanism-separated gradient evidence

1. Fine-grid coordinate-cell faces: 129,008 exact coordinate-plane surface points across 15 radial/phase scenarios and radii 0.32/0.475 wu. Of 8,488 near-surface air samples, one-sided gradient angle median 7.03°, p95 42.91°, maximum 110.32°. 62/129,003 PL/trilinear classifications disagreed, each PL-solid / trilinear-air at radius 0.475 wu.
2. Internal six-tetrahedron faces: 7,085 near-surface samples; median jump 6.77°, p95 33.63°, max 109.08°. Exact finite-body/PL-zero/internal-face solver found **1,083 roots** across twelve radial/phase configurations, all at radius 0.475 wu, with none for the 0.32-wu negative control. Exact-contact angle median 4.64°, p95 13.73°, max 95.49°. All roots have positive analytic-truth values (+0.02500 to +0.03973).
3. 2:1 exits: 77,760 matched scalar pairs across 60 region exits; max value delta 5.33e-15. For 1,000 near-surface pairs, maximum one-sided angle was 2.60° near the exit and 3.77° at 0.055 wu.

### Research-only diagnostic correction

The alternate CaveWalkablePlanetTruth.sampleDetailed() mixed a rounded-box gradient in cave-local coordinates with capsule gradients in world coordinates before transforming the blend. The implementation now transforms the rounded-box gradient before smooth-union blending. Scalar field formula/sample values are unchanged. A six-orientation finite-difference regression test passes. Over the 1,083 exact contacts, corrected analytic-gradient direction agrees with the independent finite-difference reference within 1.71e-6° maximum; finite-difference directions at steps 5e-4 and 1e-4 wu agree within 7.78e-6°.

### Full resolution / phase / orientation matrix

The complete five-radial × three-phase screen uses the outer passage segment, 31 centre positions, 256 deterministic sphere directions and body radii 0.32/0.472/0.475/0.478 wu.

| Fine resolution | Scenarios screened | Paired samples | PL-solid / analytic-air |
|---:|---:|---:|---:|
| 80 | 15 | 476,101 | **1,667** |
| 120 | all 12 affected at 80 | 412,672 | 0 |
| 160 | all 12 affected at 80 | 412,672 | 0 |

At resolution 80, 59 additional points were outside the adaptive query domain and excluded; none were outside the fine-trilinear domain. All 1,667 false-solid samples were also PL/trilinear sign disagreements. There were zero trilinear-solid / analytic-air samples. Radius breakdown: 0.32 wu = 0; 0.472 wu = 254; 0.475 wu = 515; 0.478 wu = 898.

The 12 affected radial/phase combinations are all three phases for vertical entrance [0,1,0], oblique bend [-2,4,1], equatorial [1,0,0], and south pole [0,0,-1]. None occurred in the three base-radial [3,2,6] phases. The false-solid count increased with radius in every affected scenario.

At 120 and 160, all twelve affected combinations were checked again. Each higher-resolution matrix covers 52 cases / 412,672 paired samples when combined with the original four-scenario matrix; both had zero PL-solid / analytic-air, zero PL/trilinear sign disagreement and zero trilinear-solid / analytic-air samples. The three unaffected base-radial cases were not all redundantly checked at higher resolution.

The local trilinear evaluator was parity-checked against the existing stored-trilinear World Query at 7,936 points across the original four scenarios (maximum value delta 2.22e-16; zero differences above 1e-13). The later eleven 80-cell scenarios used the same local evaluator but did not receive a separate wrapper-parity run.

**Interpretation:** the bounded evidence indicates a repeatable phase/orientation-sensitive false-solid pattern in the 80-cell six-tetrahedron PL interpolant near the body-clearance limit. The trilinear interpolant over the same samples did not produce those classifications in the tested points. The pattern was absent in the tested 120/160 sweeps for all twelve affected combinations. This is not continuous swept-volume clearance, a global convergence theorem, or a recommendation to ship 120 cells. One passage segment, 31 centres and 256 directions remain the sampling boundary.

### Next task

Increase centre-path and sphere-direction density for the twelve 80-cell affected cases, repeat a smaller matched 120/160 control, and extract exact PL-zero contacts at radii 0.472 and 0.478 in the worst affected orientations. Keep analytic truth, PL, trilinear, exact roots and finite sphere samples separate. No product integration, collision-authority decision or Owner package.

The extended local archive PML-CAVE-ADAPTIVE-RESEARCH-2026-12-08-EXTENDED.zip has SHA-256 41b8057bcdb23822178c7b5c68966c94fe1e879b2ad0f0cc87fb5ce7c7b8ccee. It contains the recovered source, tests, scripts, raw JSON results and updated reproduction documentation. It is available in this conversation but is not committed as a binary archive to GitHub.
