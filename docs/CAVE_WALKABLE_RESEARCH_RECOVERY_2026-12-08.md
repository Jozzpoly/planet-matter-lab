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


## Latest continuation — exact internal-face contacts and resolution sensitivity (2026-12-08)

The extended research workspace now has **50/50 isolated tests PASS** on Node v22.16.0 (12 adaptive PL query, 8 camera, 9 analytic truth, 21 sampled integration); all 27 JavaScript/ESM source, test and script files pass node --check. Tests were run in separate processes; this is not a product repository npm gate or Owner acceptance.

The old 49-point one-sided-gradient set remains unrecovered as original evidence. The new data are controlled reconstructions, not a reproduction of those 49 original points.

### Mechanism-separated results

1. **Fine-grid coordinate-cell faces:** 129,008 exact coordinate-plane surface points across 15 radial/phase scenarios and radii 0.32/0.475 wu. Of 8,488 near-surface air samples, one-sided gradient angle median 7.03°, p95 42.91°, maximum 110.32°. All compared pairs crossed fine-grid coordinate-cell faces. 62/129,003 PL/trilinear classifications disagreed, each PL-solid / trilinear-air at radius 0.475 wu.
2. **Internal six-tetrahedron faces:** 7,085 near-surface contacts: median 6.77°, p95 33.63°, maximum 109.08°. Exact finite-body/PL-zero/internal-face solver: **1,083** roots, all at radius 0.475 wu, none at 0.32 wu in the tested matrix; median jump 4.64°, p95 13.73°, max 95.49°. All 1,083 have positive analytic-truth values (+0.02500 to +0.03973), so the tested points are air in the analytic scalar truth despite lying on the adaptive PL zero set.
3. **2:1 exits:** 77,760 matched scalar pairs across 60 region exits; max value delta 5.33e-15. For 1,000 near-surface pairs, maximum one-sided gradient angle 2.60° near the exit and 3.77° at 0.055 wu.
4. **Targeted resolution discriminator:** for one radial/phase/outer-passage route and body radius 0.475 wu, 31 centres ×1,024 sphere directions produced 214/31,744 PL-solid / analytic-truth-air samples at 80 cells (minimum PL -0.01265); zero such samples at 120 (minimum +0.00820) and 160 (minimum +0.01551). This is one finite sampled case, not a general convergence or clearance proof.

### Research-only diagnostic correction

The alternate CaveWalkablePlanetTruth.sampleDetailed() mixed a rounded-box gradient in cave-local coordinates with capsule gradients in world coordinates before transforming the blend. The implementation now transforms the rounded-box gradient before smooth-union blending. The scalar field formula/sample values are unchanged. A new six-orientation finite-difference regression test passes. Over the 1,083 exact contacts, corrected analytic-gradient direction agrees with the independent finite-difference reference within 1.71e-6° maximum; finite-difference directions at steps 5e-4 and 1e-4 wu agree within 7.78e-6°.

**Interpretation:** large one-sided PL gradient changes occur on coordinate and internal tetrahedron faces in the bounded tests, not in the tested 2:1 exits. The 80-cell PL field also produces a finite set of false-solid samples for one near-limit body case; that set did not appear in the same 120/160 sampled sweep. This makes resolution/phase sensitivity the next discriminator, not normal smoothing.

### Next task

Run a bounded resolution/phase/orientation matrix at 80/120/160, multiple radial placements and phases, comparison radii around 0.46–0.478 wu and the 0.32-wu negative control. Preserve analytic truth, PL, trilinear, exact face roots and sampled sphere signs separately. The exact historical 49-point set remains unrecovered. Do not integrate any of this into product CAVE, renderer, collision authority or Presence.

The extended local archive PML-CAVE-ADAPTIVE-RESEARCH-2026-12-08-EXTENDED.zip has SHA-256 3419e39e35631070bf62c6553ca1fcb80d427ddac5d4baadcf5349724a3de38f. It contains the recovered source, scripts, raw JSON results and tests; it is available in this conversation but is not committed as a binary archive to GitHub.
