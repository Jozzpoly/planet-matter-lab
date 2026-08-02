# Planet Matter Lab

A web-first research laboratory for a globally curved, adaptive, editable planetary matter system.

The project is not a spherical Minecraft clone and does not assume that a voxel is a visible cube. Its central problem is the representation of a real three-dimensional planet whose matter can change shape and computational representation without exposing seams, patch transitions, or implementation artifacts.

## Current phase

The formal research foundation is recorded on `research/foundation-v0` and reviewed through draft PR #1.

The first browser laboratory scaffold is developed on `lab/scaffold-v0` and reviewed through draft PR #2. It currently contains:

- `GEO-001@1` — deterministic analytic sphere sampling;
- `GEO-002@1` — full great-circle closure and arc-length control;
- `GEO-003@1` — cross-scale local-frame round trips and pole checks;
- `MAT-001@1` — transactional authoritative matter ownership and conservation;
- Canvas evidence layers for `GEO-001`;
- immutable reports, stable hashes, JSON export, tests, build scripts, and CI.

Read `AI_PROJECT_MEMORY.md` and the numbered files in `docs/` before significant changes.

## Local verification

```bash
npm run check
npm test
npm run build
```

The current scaffold has no external runtime or build dependencies.
