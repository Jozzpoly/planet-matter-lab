# Topology and Partition Results v0

Generated deterministically by `npm run results:topology`. Each feature is evaluated at four grid phases.

## TOP-001 thin spherical shell

| Thickness (cells) | Correct phases | Components observed | Euler characteristics observed | Max volume error |
|---:|---:|---|---|---:|
| 3.00 | 4/4 | 2 | 4 | 0.151% |
| 2.50 | 4/4 | 2 | 4 | 0.154% |
| 2.00 | 4/4 | 2 | 4 | 0.336% |
| 1.75 | 4/4 | 2 | 4 | 0.903% |
| 1.50 | 0/4 | 1 | -78, -54, -50, -46 | 2.861% |
| 1.25 | 0/4 | 1 | -194, -186, -182, -176 | 8.969% |
| 1.00 | 0/4 | 1, 2, 4 | -340, -334, -308, -282 | 29.716% |

The shell remains correct through 1.75 cells.

## TOP-002 narrow tunnel

| Tunnel radius (cells) | Correct phases | Euler characteristics | Genera |
|---:|---:|---|---|
| 2.00 | 4/4 | 0 | 1 |
| 1.50 | 4/4 | 0 | 1 |
| 1.00 | 4/4 | 0 | 1 |
| 0.75 | 4/4 | 0 | 1 |
| 0.50 | 4/4 | 0 | 1 |
| 0.30 | 2/4 | 0, 2 | 0, 1 |

## TOP-003 disconnected cavities

| Cavity radius (cells) | Correct phases | Components | Euler characteristics |
|---:|---:|---|---|
| 2.00 | 4/4 | 3 | 6 |
| 1.50 | 4/4 | 3 | 6 |
| 1.00 | 4/4 | 3 | 6 |
| 0.75 | 4/4 | 3 | 6 |
| 0.60 | 4/4 | 3 | 6 |

## TOP-004 extraction partition independence

- Whole-grid triangles: 13664
- Aligned extraction regions: 125
- Shifted extraction regions: 216
- Triangle-count delta: 0
- Canonical hash mismatches: 0
- Canonical hashes: `c8c26193` / `c8c26193` / `c8c26193`

## Decision

- Integrity: **pass**.
- Candidate signal: **warning**.

Uniform scalar reconstruction preserves several nontrivial topologies above feature-size thresholds, but thin shells fail sharply below roughly two cells. Region partitioning is exact only under a shared global scalar grid and deterministic cell decomposition.
