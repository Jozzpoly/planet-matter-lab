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
