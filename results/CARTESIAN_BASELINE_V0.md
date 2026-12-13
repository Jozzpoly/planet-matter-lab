# Cartesian Baseline Results v0

Generated deterministically by `npm run results:cartesian`.

## Scope

Retained: **uniform Cartesian cell-center occupancy as a correctness baseline and possible hidden substrate**.

Rejected: **visible permanent cube boundary and exposed-face surface metric as final Euclidean geometry**.

The suite contains 9 sphere resolutions and 7 rotated-cube resolutions. The report separates run integrity from candidate assessment: every row completed correctly, while the exposed-face geometry candidate is rejected.

## CAR-001 sphere sweep

| Resolution | Cell size | Volume error | Grid-phase volume spread | Euclidean surface error | Cartesian L1 metric error | Signal |
|---:|---:|---:|---:|---:|---:|---|
| 16 | 1.666667 | 0.798% | 1.216% | 48.545% | 0.970% | warning |
| 20 | 1.250000 | 1.461% | 0.886% | 55.176% | 3.451% | warning |
| 24 | 1.000000 | 0.841% | 0.716% | 50.879% | 0.586% | warning |
| 28 | 0.833333 | 0.418% | 0.332% | 48.545% | 0.970% | warning |
| 32 | 0.714286 | 0.365% | 0.209% | 50.060% | 0.040% | warning |
| 40 | 0.588235 | 0.449% | 0.248% | 50.674% | 0.449% | warning |
| 48 | 0.500000 | 0.124% | 0.119% | 50.879% | 0.586% | warning |
| 64 | 0.370370 | 0.320% | 0.329% | 50.117% | 0.078% | warning |
| 80 | 0.294118 | 0.202% | 0.192% | 50.344% | 0.229% | warning |

## CAR-002 rotated sharp-cube sweep

| Resolution | Max volume error | Volume orientation spread | Max Euclidean surface error | Surface orientation spread | Cartesian L1 metric error | Signal |
|---:|---:|---:|---:|---:|---:|---|
| 20 | 3.046% | 4.545% | 41.837% | 43.878% | 3.708% | fail |
| 24 | 10.903% | 13.721% | 42.593% | 50.000% | 7.407% | fail |
| 30 | 3.141% | 5.262% | 45.486% | 43.403% | 2.956% | fail |
| 36 | 12.237% | 13.356% | 48.889% | 40.889% | 8.000% | fail |
| 48 | 12.237% | 12.422% | 45.500% | 37.500% | 8.000% | fail |
| 64 | 8.131% | 8.124% | 46.982% | 41.632% | 5.350% | fail |
| 80 | 1.624% | 1.580% | 45.179% | 45.730% | 1.438% | warning |

## Mechanism revealed by the sweep

Counting exposed axis-aligned cube faces does not converge to Euclidean surface area. It converges toward the anisotropic Cartesian surface functional

```text
A_L1(Ω) = ∫∂Ω (|n_x| + |n_y| + |n_z|) dA
```

For a sphere, the surface average of each `|n_i|` equals `1/2`, therefore

```text
A_L1(sphere) = 3/2 · A_Euclidean(sphere)
```

The measured Euclidean sphere-area error remains between 48.545% and 55.176%, while the error relative to the predicted Cartesian L1 functional falls as low as 0.040%. The approximately 50% bias is therefore not merely low resolution; it is the correct limit of the wrong metric for this project.

For the rotated cube, Euclidean area error remains between 41.837% and 48.889%. Surface orientation spread remains between 37.500% and 50.000%. At the finest tested resolution, error relative to the analytic Cartesian functional falls to 1.438%, confirming the same mechanism for sharp forms.

## Decision

- Integrity: **pass**.
- Exposed-face candidate: **fail**.
- Failure atlas: `F-002`, `F-024`.

Resolution alone does not remove exposed-face surface bias or Cartesian orientation dependence. The substrate remains useful only behind a non-block surface reconstruction and further boundary/LOD tests.

## What this does not prove

The sweep does not reject Cartesian samples as hidden storage, nor does it test Marching Cubes, Surface Nets, Dual Contouring, adaptive refinement, feature constraints, chunk-seam independence, topology preservation, or edit locality. Those require separate experiments using the same analytic truth and orientation suites.
