# Track C — Surface Projection Research Map

Date: 2026-09-13
Status: current research map; no production extractor promoted

## Purpose

Track C studies **disposable surface projection** from an explicitly declared source of geometric/matter information.

It does not choose authoritative matter storage, global planet topology, chunking, LOD policy, or dynamic physics.

The immediate goal is to determine what surface information can be reconstructed under different **input information contracts** before introducing adaptivity.

## Critical correction to the first research run

The first run treated scalar Marching Tetrahedra, feature-constrained tetrahedral clipping, and later adaptive transition work as a mostly linear progression.

That progression mixed two distinct questions:

1. what information exists in the source representation;
2. what an extractor can reconstruct from that information.

A method given exact intersections, normals, feature identities, or analytic half-spaces has a stronger information contract than a method given only scalar samples. It is scientifically invalid to attribute all output differences to the extractor while ignoring this information advantage.

Track C therefore compares **information contracts first, algorithms second**.

## Projection layers

Track C starts with three separate lanes.

### C0-S — scalar-only projection

Input privilege:

- scalar samples on a declared regular lattice;
- isovalue;
- lattice transform and spacing.

No candidate receives:

- exact truth normals;
- exact edge intersections;
- feature IDs;
- exact planes/creases;
- hidden analytic truth during extraction.

Purpose:

- establish what can be reconstructed from scalar samples alone;
- separate sampling/interpolation loss from implementation defects;
- provide a negative/control lane for exact sharp-feature scenes.

### C0-H — Hermite-aware projection

Input privilege:

- the same lattice sign/scalar information as C0-S;
- surface intersections on sign-changing edges;
- corresponding normals;
- explicit declaration of how those intersections/normals were obtained.

Subcontracts must be distinguished:

- **H-numeric** — intersections/normals estimated only from the sampled field;
- **H-oracle** — exact/high-quality intersections and normals supplied by the analytic truth oracle.

H-oracle is intentionally stronger than C0-S. Its purpose is to test representation/extractor capacity when high-quality local differential evidence exists, not to claim a fair scalar-only victory.

### C0-E — explicit-feature projection

Input privilege may additionally include:

- stable feature-surface IDs;
- exact plane/crease primitives;
- exact incidence relationships;
- bounded feature support;
- explicitly declared Boolean/half-space semantics.

This lane tests whether exact authored/technical geometry can survive projection when feature meaning exists independently from the scalar lattice.

The legacy feature-constrained tetrahedral clipping specimen is a donor candidate for this lane, not current architecture.

## Why the scalar control should change

The old run relied heavily on Marching Tetrahedra.

Marching Tetrahedra is useful because its simplex cases are comparatively simple and it avoids many classic cube-face ambiguities. However, splitting a cube into tetrahedra also changes the interpolation model: the reconstructed field becomes piecewise linear over the selected tetrahedralization rather than the cube's trilinear interpolant.

For a regular cubic scalar lattice, that makes Marching Tetrahedra a weaker scientific reference for answering:

> what surface is actually implied by these eight corner samples under trilinear interpolation?

A better scalar reference is a **corrected Marching Cubes 33 family** implementation that explicitly targets the topology of the trilinear interpolant.

### MC33 provenance warning

Do not equate “Lewiner MC33” with a final topologically-correct oracle.

Lewiner et al. (2003) provided an important full implementation of Chernyaev MC33, but Custodio et al. (2013) later demonstrated remaining algorithmic/implementation failures, including configuration 13.5, and published corrected C-MC33 code plus verification datasets.

A later independent MC33 C implementation by Vega, Abache and Coll (2019) focuses on the correct interior test and is maintained as an MIT-licensed library.

Therefore the project must distinguish:

- Chernyaev's original MC33 specification;
- Lewiner 2003 implementation lineage;
- Custodio 2013 corrected C-MC33 + verification datasets;
- Vega/Abache/Coll 2019+ implementation lineage.

The C0-S implementation must be validated against published ambiguity cases/datasets rather than being called “corrected MC33” merely because it uses a 33-case table.

References:
- Lewiner et al., *Efficient implementation of marching cubes cases with topological guarantees*, Journal of Graphics Tools 8(2), 2003. DOI 10.1080/10867651.2003.10487582.
  https://thomas.lewiner.org/pub/marching_cubes_jgt.html
- Custodio et al., *Practical considerations on Marching Cubes 33 topological correctness*, Computers & Graphics 37(7), 2013. DOI 10.1016/j.cag.2013.04.004.
  https://www.sciencedirect.com/science/article/pii/S0097849313000563
  Supplemental corrected implementation/datasets: https://liscustodio.github.io/C_MC33/
- Vega, Abache, Coll, *A Fast and Memory-Saving Marching Cubes 33 Implementation with the Correct Interior Test*, JCGT 8(3), 2019.
  https://jcgt.org/published/0008/03/01/
- Nielson and Hamann, *The Asymptotic Decider: Resolving the Ambiguity in Marching Cubes*, IEEE Visualization 1991.

## Candidate landscape

### 1. Corrected MC33 family — scalar topology control

Role:
- C0-S reference candidate.

Strengths:
- operates on scalar samples only;
- targets topological correctness relative to the trilinear interpolant;
- gives a strong baseline for separating interpolation/sampling failures from extraction failures.

Limits:
- implementation correctness is non-trivial and historically error-prone;
- cannot recover information absent from scalar samples;
- exact plane/crease identity is not naturally persistent;
- uniform-grid first; adaptive behavior is not part of C0.

Decision:
- **promote corrected MC33-family behavior to first scalar scientific control**;
- **do not accept a new implementation until ambiguity/correctness fixtures are reproduced**.

### 2. Marching Tetrahedra — secondary scalar control

Role:
- C0-S secondary/legacy control.

Strengths:
- simple bounded implementation;
- useful implementation cross-check;
- legacy project already has evidence and code lineage.

Limits:
- tetrahedral decomposition changes interpolation semantics;
- results may depend on tetrahedralization choice;
- should not be treated as the canonical scalar-grid truth extractor.

Decision:
- **retain as secondary control, not primary reference**.

### 3. Component-aware uniform Dual Contouring — first Hermite lane candidate

Original Dual Contouring contours signed grids whose sign-changing edges carry Hermite intersection/normal data and places vertices by minimizing a quadratic error function.

Classic one-vertex-per-cell DC has an important failure mode for this project: more than one disconnected contour component can pass through the same cell. Forcing those components to share one dual vertex can pinch/connect surfaces incorrectly or create non-manifold output.

The Manifold Dual Contouring literature explicitly identifies this one-contour-vertex-per-cell restriction and discusses detecting multiple contour components on a uniform grid, including via modified Marching Cubes cycles. The 2007 paper's principal contribution then extends topology-preserving clustering into adaptive simplification.

Therefore the first C0-H specimen is deliberately **not** called a full Manifold Dual Contouring implementation. It is a bounded, uniform-grid, **component-aware Dual Contouring** specimen that must be able to emit multiple dual vertices for distinct surface components in one cell.

References:
- Ju et al., *Dual Contouring of Hermite Data*, SIGGRAPH 2002. DOI 10.1145/566570.566586.
- Schaefer, Ju, Warren, *Manifold Dual Contouring*, IEEE TVCG 13(3), 2007. DOI 10.1109/TVCG.2007.1012.

Decision:
- **promote component-aware uniform DC to first C0-H candidate**;
- keep H-numeric and H-oracle evidence separate;
- defer adaptive octree simplification / full Manifold DC machinery to Track D.

### 4. Dual Marching Cubes — later Hermite/feature candidate

Dual Marching Cubes constructs a dual grid aligned to surface features and reports crack-free adaptive polygonization with sharp/thin feature reproduction.

Reference:
- Schaefer and Warren, *Dual Marching Cubes: Primal Contouring of Dual Grids*, Computer Graphics Forum 24(2), 2005. DOI 10.1111/j.1467-8659.2005.00843.x.

Decision:
- **serious later candidate**, especially when Track D reaches adaptivity;
- not required for the first bounded uniform projection gate.

### 5. Legacy feature-constrained tetrahedral clipping — exact-feature lane donor

The first run demonstrated a bounded full-fine specimen in which tetrahedra were clipped against a linearly reconstructed host half-space plus exact certificate half-spaces. In its bounded 36-scenario battery it preserved labelled plane/crease geometry much better than the scalar-only control.

Independent literature confirms that sequential feature-preserving surface cutting/retetrahedralization is an established meshing family rather than a project-specific accident.

Reference:
- Bagley et al., *A Marching-tetrahedra Algorithm for Feature-preserving Meshing of Piecewise-smooth Implicit Surfaces*, Procedia Engineering 163, 2016. DOI 10.1016/j.proeng.2016.11.042.

Decision:
- **retain as C0-E donor candidate**;
- rebuild only the minimum required specimen under the v2 truth/evidence contract;
- do not import the old certificate/chunk/transition architecture wholesale.

### 6. OpenVDB VolumeToMesh — industry reference, not foundational candidate

OpenVDB provides production-grade scalar-volume meshing with an adaptivity parameter and reference-grid support for fracture seams.

Decision:
- potentially useful later as an external implementation/control;
- not suitable as the first web-native foundational candidate because it bundles mature C++ infrastructure and would obscure what part of the result comes from which contract.

### 7. FlexiCubes — relevant modern technique, currently not a primary candidate

FlexiCubes (SIGGRAPH 2023) adapts Dual Marching Cubes for differentiable, gradient-based mesh optimization and can also produce tetrahedral/hierarchically adaptive outputs.

Why not first:
- its central problem is optimization of an unknown mesh/field with differentiable degrees of freedom;
- Planet Matter Lab's first Track C gate concerns faithful projection of a fixed known truth/authority source;
- adding trainable/optimizable parameters would confound the first causality study.

Decision:
- **watchlist / later research**, especially if optimization-driven remeshing becomes relevant.

### 8. Neural Dual Contouring — not foundational

Neural Dual Contouring predicts edge crossings and dual vertices from learned models and can work from SDFs, unsigned fields, voxels, or point clouds.

Decision:
- **exclude from foundational Track C** because learned priors make causality, reproducibility, failure attribution, and exact semantic guarantees harder;
- may be revisited for reconstruction/compression tasks later.

### 9. Multi-feature / multi-component-per-cell methods — mandatory falsification pressure

Both older Manifold-DC reasoning and recent CAD work show why “one thing per cell” must not remain an invisible assumption.

A 2024 method for triple-dexel data explicitly generalizes feature preservation to multiple sharp features in one voxel while targeting manifoldness and normal adherence.

Reference:
- Schleifstein et al., *Generalizing feature preservation in iso-surface extraction from triple dexel models*, Computer-Aided Design 177, 2024, 103777. DOI 10.1016/j.cad.2024.103777.

Implication:
- **one QEF/minimizer/feature/surface-component per cell is an explicit kill probe**.

## C0 experiment design

C0 intentionally has **no adaptive LOD**.

The first objective is to understand information loss and reconstruction behavior on a common uniform spatial sampling frame. Track D earns the right to introduce variable resolution only after C0 semantics are clear.

### Shared truth scenes

Use Tournament 0 analytic truth where meaningful:

- TRUTH-001 sphere;
- TRUTH-002 sphere with through-tunnel;
- TRUTH-003 thin shell;
- TRUTH-004 hidden/disconnected cavity configuration;
- TRUTH-005 exact planar cut;
- TRUTH-006 exact two-plane wedge/crease;
- TRUTH-007 repeated-edit state as a frozen final truth snapshot.

Add adversarial Track C wrappers rather than changing truth semantics:

- grid-phase offsets;
- near-cell-size tunnel/shell thickness sweeps;
- exact feature positioned through cell center/face/edge/vertex neighborhoods;
- multiple surface components in one cell;
- multiple sharp features in one cell;
- rotated and translated equivalents.

### Resolution battery

Start bounded:

- 16^3;
- 24^3 or 32^3;
- 48^3 or 64^3 only where needed to establish convergence behavior.

The exact sizes should be chosen after measuring core cost, not canonized in advance.

### Shared output measurements

When a candidate outputs a mesh, measure only representation-neutral properties in the shared layer:

- watertight/boundary defects;
- non-manifold vertices/edges;
- connected components;
- Euler characteristic/genus where truth defines it;
- candidate-to-truth distance;
- truth-to-candidate distance / missed feature regions;
- normal/orientation error where a meaningful truth normal exists;
- triangle/quad count as descriptive evidence, not an early winner score.

### Lane-specific measurements

C0-S:
- topology relative to the sampled-field interpolant;
- topology relative to analytic truth;
- scalar sampling error vs extraction error;
- grid-phase/orientation sensitivity;
- MC33 ambiguity-fixture correctness.

C0-H:
- QEF/residual behavior;
- sharp-feature angular fidelity;
- multiple contour components per cell;
- dependence on normal quality;
- difference between H-numeric and H-oracle.

C0-E:
- exact feature equation residual;
- stable feature label survival;
- exact incidence/crease preservation;
- host-feature clipping correctness;
- behavior when several exact features coexist inside one spatial cell.

## Mandatory information-provenance record

Every Track C run must record an `informationContract` alongside candidate/version.

Minimum fields:

- scalar samples available: yes/no;
- scalar interpolation assumption;
- exact edge intersections available: yes/no;
- normals available: none/numeric/oracle;
- stable feature IDs available: yes/no;
- exact feature primitives available: yes/no;
- topology hints/labels available: yes/no;
- access to analytic truth during extraction: explicit list;
- post-projection optimization/remeshing: none or declared method.

A candidate cannot be declared globally better when it consumed a strictly stronger information contract. It may instead demonstrate that the stronger contract is worth carrying in the future matter system.

## First implementation gate

Before building the full C0 comparison, establish two reference-verification subgates.

### C0-S reference gate

1. obtain/inspect corrected C-MC33 ambiguity fixtures and published reference behavior;
2. independently inspect the 2019 MC33 correct-interior-test implementation as a second lineage;
3. implement or port the smallest web-native scalar extractor only after the expected ambiguous-cell behavior is explicit;
4. run published ambiguity fixtures plus project-owned randomized/adversarial trilinear-cell tests;
5. only then label the implementation `corrected-mc33-control`.

### C0-H reference gate

1. define how contour components inside one uniform cell are identified;
2. make one-vs-multiple dual vertices observable evidence;
3. implement QEF minimization separately from component classification;
4. validate deliberately multi-component cells before whole-scene comparisons;
5. call the specimen `component-aware-uniform-dc`, not full Manifold DC.

After those subgates, the first whole-scene Track C implementation may contain only:

1. scalar lattice sampler over Tournament truth;
2. corrected-MC33-family C0-S control;
3. Marching Tetrahedra secondary cross-check if it adds cheap falsification value;
4. mesh evidence utilities required by shared metrics;
5. component-aware uniform C0-H Dual Contouring specimen;
6. explicit information-contract metadata;
7. browser visualization plumbing, without claiming browser verification until the environment permits that gate.

Do not yet add:

- adaptive octrees;
- Transvoxel/transition cells;
- full adaptive Manifold DC;
- Dual Marching Cubes adaptivity;
- VDB integration;
- WebGPU acceleration;
- feature certificates as a canonical schema;
- planet curvature;
- streaming;
- physics.

## Promotion gate to C0-E

Only after C0-S and C0-H are grounded should the legacy exact-feature donor be reconstructed as C0-E.

Its purpose is not to beat DC on a leaderboard. Its purpose is to answer:

> do exact authored features require persistent semantic primitives beyond scalar/Hermite evidence, and if so, what is the smallest useful contract?

## Promotion gate to Track D

Adaptive extraction begins only after we can explain, for uniform grids:

- which failures come from sampling;
- which come from interpolation;
- which come from extractor topology;
- which come from missing normal/feature information;
- which are solved only by explicit semantic features.

Then Track D can compare adaptive strategies without using LOD machinery to hide unresolved projection semantics.

## Current decision

- corrected MC33-family behavior: **promoted to scalar scientific control target, implementation must earn the label through published fixtures**;
- Marching Tetrahedra: **retained as secondary/legacy scalar control**;
- component-aware uniform Dual Contouring: **promoted to first Hermite candidate**;
- adaptive/full Manifold Dual Contouring: **deferred to Track D**;
- Dual Marching Cubes: **serious later candidate, especially for adaptivity**;
- legacy feature-constrained tetra clipping: **retained as exact-feature donor**;
- FlexiCubes: **watchlist, not foundational**;
- Neural Dual Contouring: **excluded from foundational causal research**;
- adaptive LOD: **deferred until uniform projection semantics are grounded**.

No production extractor has been selected.
