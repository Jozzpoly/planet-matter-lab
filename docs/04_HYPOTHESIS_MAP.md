# Hypothesis Map

Status: foundation v0.1

This map prevents the project from treating one attractive implementation as the answer. Each hypothesis states its role, supporting argument, dependencies, smallest useful falsifier, and current rank.

## Ranking vocabulary

- **foundation candidate** — may define authoritative persistent world state;
- **supporting candidate** — likely useful for a bounded role;
- **control** — comparison baseline or diagnostic tool;
- **high-risk research** — promising but carrying unresolved complexity;
- **rejected as universal foundation** — may still be useful locally.

## H-000 — Common semantic matter contract above representations

- Rank: leading architectural hypothesis
- Role: define material quantity, composition, state, ownership, provenance, significant topology, and persistent features independently of the numerical representation.
- Motivation: no single discretization naturally handles dormant planet volume, exact structures, fracture, granular flow, fluids, rendering, and planetary scale.
- Dependencies:
  - ownership transactions;
  - aggregatable identity and provenance;
  - quantity-specific conservation tolerances;
  - representation-neutral region and feature identifiers.
- Smallest falsifier: a simple extraction → fragment → settle → reintegration cycle cannot avoid duplicated or lost matter without making one numerical representation globally authoritative.
- Primary risk: the semantic layer becomes so abstract or expensive that it cannot drive concrete algorithms.
- Current judgement: retain and prioritize.

## H-001 — Procedural base plus sparse authored matter deltas

- Rank: foundation candidate
- Role: represent untouched planetary volume procedurally and store only persistent departures from the base state.
- Candidate delta forms:
  - ordered CSG operations;
  - adaptive residual fields;
  - locally baked material blocks;
  - persistent surfaces and features;
  - hybrid operation logs periodically compacted into baked regions.
- Supporting argument: planetary scale forbids uniform storage; most of the world remains untouched.
- Smallest falsifier: after many overlapping edits, reconstructing one local region requires replaying unbounded global history or produces order-dependent contradictions.
- Primary risks:
  - operation-history growth;
  - generator version drift;
  - sharp/thin feature loss;
  - expensive compaction;
  - material-balance ambiguity.
- Current judgement: retain; exact delta representation remains open.

## H-002 — Adaptive Cartesian field as the correctness baseline

- Rank: foundation control and serious candidate
- Role: provide the simplest addressable volumetric substrate for static matter and local edits.
- Supporting argument:
  - straightforward spatial indexing;
  - deterministic neighborhood structure;
  - mature sparse-tree and dual-contouring ideas;
  - natural browser typed-array implementations.
- Smallest falsifier: rotated-equivalence experiments reveal unacceptable axis leakage even after adequate resolution and reconstruction, or adaptive boundaries cannot preserve required features without excessive complexity.
- Primary risks:
  - cubic anisotropy;
  - LOD cracks;
  - topology loss through averaging;
  - visually repeated grid signatures.
- Current judgement: must be implemented as the first quantitative baseline, not assumed winner.

## H-003 — BCC or related regular 3D lattice reduces substrate leakage

- Rank: serious alternative candidate
- Role: test whether a more isotropic regular lattice offers better directional behavior while retaining stable indexing and local neighborhoods.
- Supporting argument: BCC sampling has more symmetric nearest-neighbor directions than a simple cubic lattice.
- Smallest falsifier: orientation suites show no material benefit relative to cubic at equal memory/error, while implementation and adaptive transitions are substantially harder.
- Primary risks:
  - still globally crystalline;
  - unfamiliar adaptive hierarchy;
  - harder meshing, neighborhood indexing, and chunk boundaries;
  - possible hidden directional fracture patterns.
- Current judgement: retain as the first non-cubic regular experiment.

## H-004 — Persistent feature constraints supplement coarse fields

- Rank: supporting foundation hypothesis
- Role: preserve exact cuts, sharp edges, narrow cracks, thin layers, material boundaries, and topology through adaptive LOD.
- Supporting argument: scalar averaging alone tends to erase thin or high-frequency features.
- Possible forms:
  - Hermite samples;
  - constrained surface patches;
  - signed feature graphs;
  - topological certificates;
  - exact local CSG primitives;
  - material-interface constraints.
- Smallest falsifier: feature metadata grows proportionally to all surface detail and becomes equivalent to storing an authoritative full mesh.
- Primary risks:
  - duplicate geometry truth;
  - conflicting constraints;
  - hard editing and compaction;
  - brittle cross-chunk ownership.
- Current judgement: retain but constrain aggressively; features must be exceptional semantic data, not every triangle.

## H-005 — Volume CVT / power cells as global persistent matter

- Rank: high-risk research; currently demoted from leading foundation
- Role: use irregular volumetric cells to reduce global directional bias and provide organic material neighborhoods.
- Supporting argument: relaxed Voronoi or Laguerre cells can distribute density and orientation more naturally than a global crystal lattice.
- Smallest falsifier: one local edit causes unbounded or unpredictable topology changes, invalidates stable cell identities, or requires cross-region global relaxation.
- Primary risks:
  - dynamic tessellation cost;
  - persistent identity instability;
  - streaming boundary inconsistency;
  - difficult adaptive refinement;
  - expensive exact geometry.
- Current judgement: do not use as first global store. Test later as a local active-material or fracture representation.

## H-006 — Tetrahedral or unstructured meshes for local stressed matter

- Rank: supporting candidate
- Role: model bounded regions where stress, deformation, fracture, or load transfer matters.
- Supporting argument: tetrahedral meshes support volumetric finite-element-style state and explicit connectivity.
- Smallest falsifier: activation, remeshing, detachment, and reintegration lose too much geometry/material or cannot be bounded locally.
- Primary risks:
  - meshing cost;
  - poor elements;
  - topology changes;
  - difficult coupling to adaptive static fields;
  - browser performance.
- Current judgement: retain for local activation, not dormant planetary storage.

## H-007 — Particle or particle-grid methods for granular/fluid active states

- Rank: supporting candidate
- Role: represent highly deformable or flowing matter after fragmentation or phase change.
- Supporting argument: particles carry material through large deformation without preserving a fixed mesh topology.
- Smallest falsifier: transition back to persistent static matter cannot conserve volume, composition, porosity, and visible macrostructure within useful tolerances.
- Primary risks:
  - noise and numerical diffusion;
  - high active-region cost;
  - difficult settling and baking;
  - boundary coupling.
- Current judgement: retain as an active-state family only.

## H-008 — Exact solids and structural semantics for engineered objects

- Rank: confirmed responsibility split; leading structure hypothesis
- Role: represent parts, beams, plates, joints, mechanisms, and exact surfaces independently of terrain cells.
- Supporting argument: precision construction cannot tolerate irregular terrain discretization as its geometry source.
- Smallest falsifier: no bounded interface can transfer contact, embedment, support, damage, and detachment between exact structures and natural matter without forcing one representation onto the other.
- Primary risks:
  - foundation and anchoring physics;
  - partial damage;
  - mixed structure/soil contact;
  - conversion into debris.
- Current judgement: retain; interface experiments are mandatory.

## H-009 — Explicit ownership-transfer transactions unify the hybrid system

- Rank: leading systems hypothesis
- Role: make representation transitions auditable and conservative.
- Proposed transaction phases:
  1. select source matter domain;
  2. freeze or version source state;
  3. construct destination representation;
  4. measure quantities and features;
  5. commit destination authority;
  6. remove source authority;
  7. rebuild projections;
  8. emit a transition report.
- Smallest falsifier: common transitions require long periods of dual authority or cannot define a stable source domain.
- Primary risks:
  - asynchronous worker failures;
  - partial commits;
  - numerical mismatch;
  - performance spikes.
- Current judgement: retain and prototype early with toy matter quantities.

## H-010 — Local frames solve precision without creating patch worlds

- Rank: leading geometry hypothesis
- Role: compute and render nearby matter in numerically stable coordinates while storing stable global identity and transforms.
- Supporting argument: planetary coordinates and small machine tolerances cannot reliably share one low-precision floating-point frame.
- Smallest falsifier: crossing local-frame boundaries changes geometry, physics, or orientation, or requires teleport-like state mutation.
- Primary risks:
  - transform drift;
  - inconsistent worker frames;
  - physics-engine recentering artifacts;
  - serialization ambiguity.
- Current judgement: retain; treat frame transitions as projections and solver scheduling only.

## H-011 — Surface sampling patterns remain useful controls

- Rank: control/supporting candidate
- Role: use Fibonacci sphere, cubed sphere, icosahedral sampling, and related patterns for surface probes, global process sampling, direction sets, or perceptual comparison.
- Supporting argument: surface uniformity remains useful even though it does not solve volumetric matter.
- Smallest falsifier: a chosen sampling method introduces visible or numerical bias for its bounded task.
- Current judgement: retain without promoting to world ontology.

## H-012 — Self-testing browser laboratory can substitute for manual-only validation

- Rank: engineering methodology hypothesis
- Role: encode scenarios, seeds, metrics, debug views, and report export directly in the application.
- Supporting argument: reproducible automated evidence is more reliable than screenshots and memory alone.
- Smallest falsifier: critical interaction or rendering failures cannot be captured without external browser automation.
- Mitigation: preserve replay URLs, export JSON, deterministic scenario steps, screenshot-ready states, and later browser automation when available.
- Current judgement: retain and implement from the first scaffold.

## Dependency graph

```text
H-000 semantic matter contract
├── H-001 procedural base + sparse deltas
├── H-004 persistent features
├── H-008 exact structures
└── H-009 ownership transactions
    ├── H-006 local unstructured stressed matter
    └── H-007 granular/fluid active matter

Static substrate competition
├── H-002 adaptive Cartesian baseline
├── H-003 BCC alternative
└── H-005 volume CVT / power cells (high risk)

Global geometry support
└── H-010 local frames without patch worlds

Research controls
├── H-011 surface sampling controls
└── H-012 self-testing browser laboratory
```

## First implementation order implied by the map

1. representation-neutral experiment schema and deterministic seed handling;
2. global sphere and local-frame coordinate controls;
3. analytic authoritative sphere field as a truth reference;
4. adaptive Cartesian sampling baseline;
5. raw samples, cells, slices, errors, timing, and memory views;
6. rotated-equivalence suite;
7. feature-preservation toy cases;
8. ownership-transfer ledger using abstract scalar mass before real fracture;
9. BCC comparison;
10. only then high-risk unstructured active representations.

This order intentionally separates correctness infrastructure from visually exciting matter behavior.
