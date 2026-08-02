# Naive Coarse–Fine Boundary Results v0

Generated deterministically by `npm run results:coarse-fine`.

A sphere is split at one plane. The left half uses cell size `h`; the right half uses `2h`. Both halves independently sample the same analytic signed-distance field and run the same marching-tetrahedra extractor. Their triangle soups are concatenated without transition cells or stitching.

| Fine resolution | Grid phase | Shared samples | Boundary edges | Components | Fine/coarse interface segments | Max sampled gap (fine cells) | Surface error | Volume error |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 24 | 0, 0, 0 | 169 | 180 | 2 | 118/62 | 0.101849 | 0.881% | 1.698% |
| 24 | 0.25, -0.25, 0.1 | 169 | 176 | 2 | 116/60 | 0.106021 | 0.871% | 1.671% |
| 32 | 0, 0, 0 | 289 | 236 | 2 | 158/78 | 0.082064 | 0.493% | 0.958% |
| 32 | 0.25, -0.25, 0.1 | 289 | 232 | 2 | 156/76 | 0.073396 | 0.487% | 0.942% |
| 40 | 0, 0, 0 | 441 | 300 | 2 | 198/102 | 0.068124 | 0.317% | 0.615% |
| 40 | 0.25, -0.25, 0.1 | 441 | 296 | 2 | 196/100 | 0.057939 | 0.314% | 0.607% |
| 48 | 0, 0, 0 | 625 | 356 | 2 | 238/118 | 0.054462 | 0.219% | 0.427% |
| 48 | 0.25, -0.25, 0.1 | 625 | 350 | 2 | 234/116 | 0.049549 | 0.217% | 0.421% |

## Controls

- Every shared coarse-lattice sample matches exactly: **true**.
- Every full-fine control is one closed component: **true**.
- Every mixed surface is closed: **false**.

## Central finding

The mixed surface remains two open components in every scenario. Boundary-edge count rises from 176 to 356 as resolution increases, even while global surface and volume errors decrease. Agreement of shared scalar samples is therefore insufficient; transition connectivity and geometry are independent requirements.

## Decision

- Integrity: **pass**.
- Candidate assessment: **fail**.

Independent fine and coarse extraction creates two open surface components even when every shared coarse-lattice sample agrees exactly. Global area and volume errors decrease with resolution while the transition remains topologically invalid.

The next phase must compare explicit transition strategies against this frozen failure baseline.
