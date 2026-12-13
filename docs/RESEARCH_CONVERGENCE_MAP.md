# Planet Matter Lab — Research Convergence Map

> **Historical research synthesis — 2026-12-05.** Findings and source maps remain useful; old branch counts, sequencing and handoff instructions are not current. Start at [AGENT_ENTRY.md](../AGENT_ENTRY.md), then [Project Operating System](PROJECT_OPERATING_SYSTEM.md). The latest branch ancestry is in [Branch Consolidation Ledger](BRANCH_CONSOLIDATION_LEDGER_2026-12-13.md).

**Date:** 2026-12-05  
**Working context:** `revival/boot-to-planet-v0`  
**Purpose:** let a fresh agent recover the meaning and value of the divergent research lines without reading every branch or replaying whole conversations.

> This is a synthesis and navigation map, not an architecture decision. It does not replace source code, tests, canonical experiment reports, or the Owner's latest intent. Read `AI_HANDOFF.md` first and `docs/REVIVAL_LINEAGE_AUDIT.md` for exact branch ancestry.

## 1. One project, two research strategies

The project goal remains one globally curved, genuinely volumetric, editable planet. Matter must retain identity, composition, topology, ownership and relevant history while its computational representation changes. No single grid, mesh, voxel, SDF, chunking scheme or solver is entitled to define all matter.

Two research strategies were developed:

- **First application line:** build a hands-on laboratory and investigate a concrete geometric pipeline deeply: sampled Cartesian scalar field, surface reconstruction, chunks/publication, adaptive transition slab, persistent feature certificates and feature-constrained tetrahedral projection. It generated substantial executable code, falsification cases, user-facing experiments and some Owner-verified delivery contracts.
- **Research Reset v2:** stop treating that pipeline as the inevitable architecture. Build a neutral truth/evidence harness, separate responsibility layers, and compare candidates under declared information contracts before composing a stack.

The strategies are not mutually exclusive. The first line contains implementations and failure evidence; v2 contributes a better method for deciding what those implementations actually prove and whether they should be reused. Neither branch history is itself a final product architecture.

## 2. What the lineages actually contain

| Research asset | Where it lives | What it contributes | What it does not prove |
|---|---|---|---|
| Owner-tested browser lab and Foundation Grounding | `archive/first-research-run-2026-08-03`, continued in `revival` | Real application, research UI, draft/committed/evidence/view separation; central Grounding contract was Owner-verified on Windows in Aug 2026 | Current later UI is not automatically Owner-verified; current full suite/build is not confirmed |
| Chunk addressing, revisions and publication | first-run `lab/*` ancestry, `revival` | Bounded deterministic chunk contracts, stale-work rejection, local publication and snapshot mechanics | Complete matter lifecycle, durable transaction log, full spatial-frame/channel signatures, all-or-nothing multi-chunk commit |
| Finite 2:1 transition slab | first-run transition branches, `revival` | One tested tetrahedral interface family with exact fine/coarse exits and bounded smooth/topological results | General adaptive planet solution; sharp-feature fidelity; all edge/corner/multi-region meetings |
| Feature Certificate v0 + constrained full-fine projection | `archive` / `revival` | Stable plane/crease identity independent of lucky grid-edge samples; 36/36 bounded full-fine plane/crease projection result | Curved-host feature lifecycle; transition compatibility; authoritative ownership of cut material |
| Tournament 0 neutral evidence kernel | `main` (read-only research source) | Shared analytic truth, transforms, deterministic runs, draft/committed/view separation, unlike Track A/B pilots | A mature editable authority engine, scalable storage, browser-verified delivery, selected planet architecture |
| Track C R0/R1/R2/S0a reference gates | `research/track-c-c0` (read-only donor) | Sampling information contract; MC33 ambiguity/interior fixtures; independent face-loop and numeric topology pressure; MT interpolation comparison | A full project-owned corrected-MC33 mesher, component-aware DC, cross-cell manifoldness, adaptive LOD, browser lab |
| Later TOP-005/006/007/009 investigations | `revival` | Separates analytic truth, stored field, tetrahedral interpolant and mesh; fixed-world-scale phase/resolution pressure; transition sample provenance | Universal thresholds, arbitrary-plane proof, current native full-suite pass, Owner acceptance of newest source |

## 3. Key findings that must survive any architectural change

### A. Laboratory truth and Owner delivery

- Foundation Grounding is a real project asset: an invalid draft must not relabel or replace the last committed scientific evidence; view changes must not mutate scientific run identity.
- The old browser laboratory has useful working infrastructure and previously verified routes. It is not merely disposable UI around tests.
- The current Track C v2 browser-delivery gate remained unverified in its recorded environment. Core verification and browser delivery are separate evidence dimensions.
- Owner testing is reserved for experience and judgement that automation cannot provide. The agent must deliver a versioned, runnable specimen and simple Windows launch path before requesting it.

### B. Sampling, interpolation and extraction are different failure sites

- A sampled scalar lattice can already disagree with analytic truth before any mesh is generated. An extractor cannot recover information that is absent from its input.
- A cube-trilinear interpolant and a six-tetrahedron piecewise-linear interpolant are different continuous fields even when they share the same eight corner samples.
- The older TOP-006 study independently checked the mesh-plane routine and independently sliced the tetrahedral PL field. Across its 18 axial cuts, the emitted mesh agreed with the independent tetrahedral-field section within the declared tolerance. The remaining topology difference is best attributed to the trilinear-versus-tetrahedral interpolation models for those cuts.
- Marching Tetrahedra is therefore a useful secondary/legacy control, not the canonical answer to what a cubic sample lattice means under trilinear interpolation.
- Track C R0/R1/R2 adds independent reference fixtures and an eight-case kill battery against the tested scikit-image 0.26.0 Lewiner implementation. Numeric refinement is pressure evidence, not a symbolic proof.

### C. Track C has more than reports, but less than a full MC33 extractor

Source inspection of `research/track-c-c0` distinguishes three concrete things:

- `mc33Reference.js` contains independent paper/Vega face and interior decision utilities;
- `mc33BoundaryTopology.js` builds cell-face contour segments and closed boundary loops;
- `mc33Connectivity.js` stores/compares bounded single-cell reference triangle patterns and their boundary topology.

Together these are reference/fixture machinery. They do **not** produce a complete MC33 triangle patch for every case and do not form a whole-grid extractor. The C0-S reference target is still a future implementation gate. In the inspected `informationContract.js`, only the scalar-only C0-S contract factory exists; the validator recognizes C0-H/C0-E labels, but that is not evidence that their candidate adapters or full contracts are implemented.

S0a is different: `marchingTetrahedra.js` does contain a bounded whole-grid mesh extractor. It builds one scalar lattice, consumes the stored lattice samples for every tetrahedron, uses a fixed six-tetrahedron split around the 000→111 body diagonal, and orients each local patch using inside/outside vertex centroids. Its returned information label explicitly identifies `piecewise-linear-six-tetrahedra-v1`. The extractor itself does not query analytic truth for triangle winding; truth comparisons occur in the separate measurement layer.

This means Track C S0a is a useful, causally cleaner secondary control. Do not confuse it with corrected MC33 or assume the older revival F-029 defect applies to it. Conversely, do not erase the difference in interpolation contract: it is not reconstructing the cube-trilinear field.

### D. Mesh validity is not semantic topology

Closed/manifold output can still have the wrong tunnel, shell, cavity or local section topology. Whole-mesh genus can pass while local sections are wrong. Preserve component counts, loop topology, truth-to-candidate coverage and feature-size tests; do not reduce correctness to watertightness or a green badge.

### E. Exact feature identity is richer than Hermite samples

A sampled edge intersection and normal are not a persistent wall or crease identity. The old certificate donor stores stable feature IDs, incidence and exact plane/crease relationships. Its full-fine pass is useful evidence that an explicit-feature information contract can preserve authored geometry in a bounded setting. It does not prove the schema is canonical or that material removed by a cut has an owner.

### F. Adaptivity must not hide unresolved uniform projection errors

The old finite transition slab demonstrates one bounded 2:1 smooth interface. Its sharp-feature stress battery lost feature fidelity in all 36 tested cases despite exact exits. Track C v2 deliberately defers adaptivity until uniform scalar/Hermite projection semantics are understood. A sound synthesis keeps the slab as a candidate/control, not as the assumed future.

### G. Matter authority is still the major missing composition

- Old MAT-001/MAT-002 and OwnershipLedger explore batch ownership and recovery semantics; they are not yet a spatially authoritative matter model with durable process-crash recovery and local geometric ownership.
- T0 A0 is an exact wrapper over analytic truth membership with operation/feature metadata, not an independent editable operation-history engine.
- T0 B0 is a bounded dense centre-sampled lattice aggregated into sparse blocks, not proof of scalable sparse planetary storage.
- The strongest cross-line direction is to test semantic authority, storage, projection, adaptivity, global coordinates and dynamic regimes as separate responsibilities, then compose only where interfaces are evidenced.

### H. Feature identity, geometry and material ownership are three different authorities

The latest campaign discussion made an architectural boundary explicit:

- **Feature Certificate v0** owns semantic plane/crease identity and equations.
- **Feature-Constrained Full-Fine Projection** emits labelled, geometrically constrained feature triangles.
- **OwnershipLedger** manages material batches and transactional ownership transfers.

These are three separate responsibilities. They are not yet bound into one recoverable edit lifecycle. The bounded 36/36 feature-projection result proves neither excavation nor conservation/ownership of removed matter.

A future edit must declare its physical meaning before geometry is changed: is it procedural void generation, excavation into recoverable batches, displacement to another region, or destructive removal? Those cases have different mass/conservation and persistence semantics. The operation identity, feature-certificate revision, host-region revision and any material transfer must be causally connected. The visible mesh is a projection; it cannot decide which matter exists or who owns it.

Do not collapse feature identity, surface output and material ownership into one 'edit succeeded' flag.

- Old MAT-001/MAT-002 and OwnershipLedger explore batch ownership and recovery semantics; they are not yet a spatially authoritative matter model with durable process-crash recovery and local geometric ownership.
- T0 A0 is an exact wrapper over analytic truth membership with operation/feature metadata, not an independent editable operation-history engine.
- T0 B0 is a bounded dense centre-sampled lattice aggregated into sparse blocks, not proof of scalable sparse planetary storage.
- The strongest cross-line direction is to test semantic authority, storage, projection, adaptivity, global coordinates and dynamic regimes as separate responsibilities, then compose only where interfaces are evidenced.

### I. Tournament 0 is a promising harness pilot, not yet a hardened neutral platform

Further source inspection shows the recorded T0.0/A0/B0 pass is narrower than the design language can suggest:

- **A0:** `AnalyticOperationAuthority` stores operation and feature metadata, but `contains()` delegates directly to `scene.contains()`. It does not replay/apply operations or independently own editable semantic state. It is an exact truth wrapper and harness-neutrality pilot.
- **B0:** `SparseBlockedIndex` scans every cell centre in a bounded `resolution^3` lattice using `scene.contains()`, then stores only per-block occupancy counts. It does not store per-cell material payloads, expose coordinate lookup, update a local region, or demonstrate planet-scale sparse storage. `estimatedPayloadBytes` is a heuristic (`occupiedCells + blocks*24`), not measured runtime memory.
- **Information lanes:** `informationContract.js` constructs C0-S only. The validator accepting C0-H/C0-E labels does not mean H/E adapters exist.
- **Run identity:** `runExperiment()` includes scene/version, transform ID, candidate ID/config and sample-set/count, but not source commit/build, candidate implementation version, metric implementation version, or transform parameters. The evidence object reports candidate version 1, but that version is not part of `runHash`.
- **Committed state:** `ExperimentSession.commit()` stores and returns ordinary mutable objects; it does not deeply freeze or isolate the committed candidate, config and evidence. Existing tests cover draft staleness and view revision, not attempted mutation of committed evidence.
- **Truth immutability:** `getTruthScene()` shallow-copies scene definitions. Feature primitive objects and transform objects/nested arrays remain shared references; for plane scenes, the truth predicate closes over the same plane objects exposed as feature primitives. A consumer mutation can therefore alter truth/transform behavior without incrementing the declared scene version.

These are source-inspected contract gaps; no runtime mutation test was run in this audit. They do not erase the T0 tests or its value as a neutral-harness pilot. They mean T0 still needs provenance and immutability hardening before it can serve as a durable cross-line evidence authority.

## 4. The most important cross-line defect: evidence identity

Both research lines have a gap that matters especially when their evidence is compared:

- T0 design requires code/build identity, candidate version and measurement configuration, but inspected `src/core/run.js` does not put exact source commit/build, candidate implementation version or measurement implementation version into its run identity.
- The first application line's RunRecord carries experiment/candidate labels, a manually maintained version, manifest hash and report ID; inspected `src/core/reports/stableHash.js` uses 32-bit FNV-1a and is not mechanically bound to a source commit/build.

This does not invalidate existing bounded measurements. It means a report ID alone cannot establish which exact source and measurement implementation produced a result. A cross-line evidence envelope should include:

1. repository, branch and exact source commit/build identity;
2. truth scene/version and scalar/material contract version;
3. candidate ID plus implementation version;
4. information contract (scalar, numeric Hermite, oracle Hermite, exact features, truth access);
5. interpolation and extraction contract;
6. measurement implementation/version, units and tolerances;
7. complete canonical configuration and random seed;
8. cryptographic digest of canonical report content, separate from a short UI label.

Do not silently migrate all old reports to a new identity. Preserve original IDs and add a verified provenance wrapper with the exact source SHA where it can be established.

## 5. How to reuse the work without reintroducing the old category error

| Question | Reuse | Compare under | Avoid |
|---|---|---|---|
| What did the scalar samples actually preserve? | T0 truth scenes; Track C R0/R1/R2; old TOP-005/006/007 probes | Same analytic truth, world-space feature size, grid phase, resolution, interpolation contract | Comparing only meshes against analytic truth and blaming the extractor for pre-sampling loss |
| What surface can be reconstructed from scalar-only input? | Track C R0/R1 fixtures; corrected-MC33 target; old MT implementation as secondary control | Same stored samples and declared trilinear vs tetrahedral PL source fields | Calling Lewiner, MT or one LUT an infallible oracle |
| What extra value do Hermite normals provide? | Track C C0-H design; old GEO/feature/normal utilities as donors | H-numeric and H-oracle kept separate; multi-component-per-cell kill probes | One vertex/QEF per cell as an invisible assumption |
| Do exact authored features need independent semantic primitives? | Feature Certificate v0 and constrained clipping as C0-E donor | Same committed truth; IDs/incidence; host clipping; exact feature equation and topology | Treating a mesh label as persistent matter ownership |
| Can different resolutions meet? | Transition slab, chunk publication and revision contracts as Track D candidates | Exact interface traces, topology, feature fidelity, phases, orientations, edges/corners | Starting adaptivity before uniform interpolation/projection causes are understood |
| Who owns matter after a local edit? | MAT-001/002 and OwnershipLedger as donor; T0 A0 as a neutral comparison shape | Quantity, composition, provenance, spatial support, one authoritative owner, crash/replay semantics | Assuming material batches or analytic truth wrappers already solve spatial matter authority |
| How does the world scale globally? | GEO-001/002/003, global coordinate model and T0 bounded transforms | Parallel transport, precision, address stability, rebasing, planetary radius and local frames | Promoting local tangent-frame round trips to a complete planetary coordinate solution |

## 6. What remains unresolved

- No full editable, explorable, sliceable, materially authoritative planet exists yet.
- No production surface extractor has been selected.
- No completed corrected-MC33 whole-grid implementation is established by Track C R0/R1/R2/S0a.
- No component-aware uniform Dual Contouring candidate is established by those materials.
- Old feature-constrained extraction is bounded to full-fine cases; curved-host and adaptive transitions are open.
- Old transition-slab work has bounded evidence, not a universal interface contract.
- Old OwnershipLedger and ChunkSemanticAuthority do not together provide one durable, atomic, recoverable local matter-edit lifecycle.
- Global planetary frame/precision and parallel transport remain early research.
- The latest revival source has not had a fresh complete native test/check/build and browser-interaction pass recorded; the Owner has not received a new versioned build with a clear launch route after the later TOP work.

## 7. Other research tracks that must not disappear behind Track C

Track C currently has the richest detailed projection work, but surface projection is only one part of the world. The original charter, ontology, assumption register and hypothesis map keep the following responsibilities and candidates alive:

| Track / hypothesis | Original intent | Current evidence status | Do not infer |
|---|---|---|---|
| **A — authoritative matter semantics** (H-000/H-001/H-009) | Matter quantity, composition, state, provenance, persistent features and ownership across representation changes; likely procedural base plus sparse/versioned local deltas | T0 A0 is only an analytic truth wrapper; old OwnershipLedger is an abstract batch-transfer donor; no complete spatial authority/edit lifecycle | That A0 or OwnershipLedger already solves editable planetary matter, or that an operation log is the final representation |
| **B — storage/indexing** (H-002/H-003/H-005) | Compare adaptive Cartesian, BCC and volumetric CVT/power/Voronoi families for locality, anisotropy, identity, adaptation and memory | B0 is a dense centre-sampled occupancy pilot aggregated into counts; older Cartesian chunk work is a useful address/publication control; BCC/CVT remain unqualified alternatives | That a sparse block count is sparse matter storage, or that Cartesian won because it has the most code |
| **C — surface projection** | Convert declared matter/truth information into disposable surfaces under explicit C0-S/C0-H/C0-E contracts | Track C has R0/R1/R2 reference fixtures and S0a MT; corrected MC33 and component-aware uniform DC remain future candidates | That a correct surface is the authoritative world, or that C0 is the whole project |
| **D — adaptivity/interfaces** | Preserve geometry/topology/features when changing resolution or representation across local interfaces | First-run 2:1 slab is one bounded candidate with valuable exact-exit controls; broad alternative comparison remains open | That the legacy slab is the preferred/final adaptive strategy |
| **E — planetary geometry/coordinates** (H-010) | Stable global identity and coordinate behavior; local frames as computational tools; orientation/parallel transport, large-world precision and addressing | GEO-001..003 and global coordinate utilities are early controls; path-wise parallel transport/holonomy, origin rebasing and robust hierarchical addressing remain open | That random tangent-frame round trips or a great-circle demo prove planetary navigation and transport |
| **F — dynamic matter regimes** (H-006/H-007) | Coherent fragments, fracture, granular matter, fluids, settling and reintegration with material conservation | No full lifecycle evidence established; local tetrahedral FEM-like meshes and particle/particle-grid methods remain candidate families | That the MT extractor's tetrahedra establish tetrahedral active-matter suitability, or that rendering particles proves physical conversion |
| **Exact engineered structures** (H-008; cross-track interface) | Exact solids/parts, joints, beams, mechanisms and physically meaningful contact with natural matter | Responsibility split is a confirmed requirement; terrain contact, embedment, anchoring, undercutting, load transfer and damage interfaces remain open | That structure geometry should inherit terrain cells or that exact planes in a mesh equal a working structural system |

### Hard requirements versus working hypotheses

Keep the original classification discipline:
- **Confirmed requirements:** one continuous globally embedded world; genuine volumetric matter; no implementation seams; local edits; scale path; exact structures independent of terrain discretization; render/collision meshes are projections; matter meaning survives representation changes. The product/research instrument is browser-based; its substrate must remain inspectable rather than being hidden by presentation.
- **Working or contested hypotheses:** one semantic matter contract as the organizing layer; exactly one authoritative owner per matter portion as an enforceable implementation invariant; procedural base plus sparse deltas; adaptive Cartesian; explicit persistent feature metadata; any specific BCC, CVT, tetrahedral, particle, CSG or field implementation; CPU-first reference as the best execution path; when to introduce WebGPU.

The high-confidence single-owner invariant is central to the ontology, but its asynchronous, recoverable enforcement remains an engineering hypothesis until demonstrated. Do not silently promote a proposed architecture to a confirmed requirement.

**Browser doctrine:** browser delivery is a confirmed platform constraint, but research requirements must not be weakened to fit a first browser prototype. The early lab is a scientific instrument, not a game demo: raw samples, sections, errors, topology, timing and provenance matter. CPU-first reference paths and deferred WebGPU are working engineering choices, not immutable laws; revisit them only against a named bottleneck.

### Particularly dangerous category errors

1. Marching Tetrahedra's six-tet scalar **surface interpolant** is not a tetrahedral **volume simulation / matter storage** candidate.
2. A0's exact truth membership is not an edit-history authority.
3. B0's sparse block count is not sparse material storage.
4. Feature-certificate geometry is not the ownership of the material cut away by that feature.
5. A chunk-publication pass is not proof of persistent matter ownership or a complete planetary coordinate model.
6. A closed mesh is not proof of correct tunnels, cavities, thin walls or local topology.
## 8. Recommended next research sequence

1. **Finish evidence provenance first.** Define a common source/build-bound evidence envelope and apply it additively to future cross-line experiments. Keep old run/report IDs intact.
2. **Build a small compatibility gate, not a branch merge.** Use the same truth scenes and stored samples to run the legacy MT control alongside the Track C scalar-reference fixtures; explicitly label cube-trilinear and tetrahedral PL outputs as different fields.
3. **Ground C0-H separately.** Test component detection and multiple dual vertices per cell before optimizing QEF or comparing whole scenes.
4. **Requalify the feature donor as C0-E.** Feed exact plane/crease identity into the neutral truth/evidence framing, but do not transplant the entire v0 certificate, chunk and transition architecture wholesale.
5. **Only then revisit adaptivity.** TOP-009's stored-value 6-tet/22-tet kernel remains a useful Track D candidate, but it is deferred until uniform C0-S/C0-H are grounded and the stricter TOP-008 full-fine curved-feature gate is satisfied. Do not turn the existing 2:1 fixture mapping into premature adaptive acceptance.
6. **Join semantic matter authority last enough to avoid premature lock-in, but before any claim of a world edit.** Build a bounded local cut/extraction scenario only after its owner, quantity, topology, feature and persistence semantics are explicit.
7. **Deliver a usable lab in parallel.** Revalidate the current post-section 15-entry revision before claiming it works; the prior 178/178 + build and 13-entry browser sweep are historical. Every meaningful research gate should become a version-labelled release with a one-step Windows launch path and a narrow Owner observation request.

These are recommendations, not new Owner-approved architecture decisions. The next agent should verify the current source and evidence before implementing any of them.

## 9. Source map for efficient recovery

- Branch inventory and exact ancestry: `docs/REVIVAL_LINEAGE_AUDIT.md`.
- First-run vision, ontology, decision and failure evidence: `docs/00_RESEARCH_CHARTER.md` through `docs/08_DECISION_LOG.md` and `docs/05_FAILURE_ATLAS.md` on `revival`.
- First-run feature and transition research: `docs/21_TRANSITION_SLAB_NOTE.md`, `docs/22_TRANSITION_STRESS_NOTE.md`, `docs/26_FEATURE_CERTIFICATE_FOUNDATION.md`, and `results/FEATURE_CERTIFICATE_FOUNDATION_V0.md` on `revival`.
- TOP section/refinement work: `docs/TOP_005_AXIAL_SECTION_FIDELITY_V1.md`, `docs/TOP_006_FIELD_TO_MESH_SECTION_FIDELITY_V1.md`, `docs/TOP_007_FIXED_WORLD_SCALE_REFINEMENT_RECONNAISSANCE.md`, `docs/TOP_009_FEATURE_CONSTRAINED_TRANSITION_INTEGRATION_RECONNAISSANCE.md` on `revival`.
- v2 research methodology: `docs/RESEARCH_CHARTER_V2.md`, `docs/TOURNAMENT_0_FOUNDATION.md`, `docs/TOURNAMENT_0_FOUNDATION_OUTCOME.md`, `docs/TRACK_C_PROJECTION_RESEARCH.md` on `main` (read-only source material).
- Track C evidence: `docs/TRACK_C_C0_R0_OUTCOME.md`, `R1_OUTCOME.md`, `R2_OUTCOME.md`, and `S0A_OUTCOME.md` on `research/track-c-c0` (read-only source material).
- Current Owner and session contract: `AI_HANDOFF.md`.

## 10. Operating rule

`main` is read-only by explicit Owner instruction. Preserve all history and refs. Work only on the designated campaign/working branch or a deliberate new isolated branch after checking the actual latest state. Never merge whole lineages to make the branch graph look clean.