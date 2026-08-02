# Planet Matter Lab

A web-first research laboratory for a globally curved, adaptive, editable planetary matter system.

The project is not a spherical Minecraft clone and does not assume that a voxel is a visible cube. Its central problem is the representation of a real three-dimensional planet whose matter can change shape and computational representation without exposing seams, patch transitions, or implementation artifacts.

## Current phase

The formal research foundation is recorded on `research/foundation-v0` and reviewed through draft PR #1.

The first browser laboratory scaffold is developed on `lab/scaffold-v0`. It currently implements the deterministic analytic control experiment `GEO-001@1`, raw evidence layers, immutable reports, JSON export, unit tests, and CI.

Read in this order before making significant changes:

1. `AI_PROJECT_MEMORY.md`
2. `docs/00_RESEARCH_CHARTER.md`
3. `docs/01_VISION_CONTRACT.md`
4. `docs/02_TERMS_AND_ONTOLOGY.md`
5. `docs/05_FAILURE_ATLAS.md`
6. `docs/07_EXPERIMENT_PROTOCOL.md`
7. `docs/08_DECISION_LOG.md`
8. `docs/09_WEB_LAB_SPEC.md`
9. `docs/10_SCAFFOLD_IMPLEMENTATION_NOTE.md`

## Local verification

```bash
npm run check
npm test
npm run build
```

The current scaffold has no external runtime or build dependencies.
