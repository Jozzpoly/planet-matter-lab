# Research Charter — Planet Matter Lab

## 1. Purpose

Planet Matter Lab exists to investigate whether a browser-based system can represent and manipulate a real, globally curved planet whose matter is volumetric, adaptive, editable, and able to change computational representation without exposing technical seams or collapsing into permanent cube voxels.

The first implementation is a scientific instrument, not a game prototype. Its purpose is to answer questions, expose failures, compare representations under identical conditions, and preserve enough evidence to make architectural decisions defensible.

## 2. Central research question

> What authoritative model of planetary matter can support true three-dimensional geometry, planetary scale, smooth and sharp forms, precise engineered structures, local dynamic behavior, and multiple runtime representations while preserving continuity, important topology, material quantity, and the absence of detectable world seams?

## 3. Non-goals of the foundation phase

The foundation phase does not attempt to:

- build a playable open-world game;
- produce final art direction;
- simulate atomistic physics;
- solve global geology, climate, erosion, fluids, fracture, and construction simultaneously;
- preserve backward compatibility with early experiments;
- select a technology because its first screenshot looks attractive;
- force one grid, cell, mesh, or particle model to represent every state of matter.

## 4. Confirmed project identity

The project requires:

1. one real planet embedded in global three-dimensional space;
2. true volumetric matter rather than a heightmap or decorative shell;
3. no detectable geometric, physical, editing, orientation, chunk, patch, or LOD seam;
4. support for smooth terrain and feature-preserving sharp or thin geometry;
5. exact engineered structures independent of terrain discretization;
6. a credible path to very large regions and planetary scale;
7. sparse and adaptive storage of untouched and inactive matter;
8. true curvature rather than a flat world with visual wrapping;
9. authoritative state independent of render meshes and collision proxies;
10. controlled transfer of matter between static, stressed, fragment, granular, fluid, settled, and engineered states.

## 5. Research method

Work proceeds through three nested loops.

### Vision loop

Verify that the current model still serves the confirmed vision and has not regressed into a spherical block game, a patchwork of local flat worlds, or a technology-led compromise.

### Architecture loop

Separate global geometry, matter semantics, persistent state, runtime discretization, rendering, physics, exact structures, streaming, LOD, and representation transitions. Reject architectures in which one subsystem silently becomes authoritative for unrelated concerns.

### Candidate falsification loop

Every representation candidate must face the same adversarial experiments. The primary question is not how to make it look good, but what smallest test can disqualify it as a foundation.

## 6. Classification of claims

Every major statement must be marked as one of:

- mathematical or technical fact;
- confirmed hard requirement;
- aesthetic preference;
- architectural hypothesis;
- open research question;
- provisional decision.

Hypotheses must not silently become facts. Preferences must not be mistaken for mathematical necessities.

## 7. Mandatory evidence modes

Every visually attractive experiment must also provide a raw evidence mode exposing, where relevant:

- samples and cells;
- neighborhood topology;
- chunk and LOD boundaries;
- cross-sections;
- error fields;
- anisotropy measurements;
- mass and composition balance;
- feature preservation;
- timing and memory use;
- deterministic seed and complete parameters.

A result that is convincing only after hiding its actual discretization is not sufficient evidence.

## 8. Common adversarial scenarios

All serious candidates will eventually be tested against the same scenario families:

- rotated equivalent cuts and tunnels;
- smooth hill, sharp wall, wedge, thin plate, narrow crack, cave, and overhang;
- edits crossing chunk and LOD boundaries;
- small-planet global topology tests;
- realistic-radius local construction tests;
- wall or path continuing around the planet;
- preserved geodesic and orientation behavior;
- exact structure foundations and undercutting;
- matter extraction, fragmentation, settling, and reintegration;
- mass and composition conservation;
- unload, save, reload, coarsen, and refine cycles.

## 9. Candidate families

The program must not prematurely reduce the field. Initial families include:

- adaptive Cartesian scalar or material fields;
- body-centered cubic and other regular three-dimensional lattices;
- volumetric Voronoi, centroidal Voronoi, and power/Laguerre structures;
- tetrahedral and other unstructured volume meshes;
- constructive and implicit geometry with persistent features;
- particle and particle-grid methods for active matter;
- exact solid and structural representations for engineered objects;
- hybrid systems with explicit ownership transfer.

Surface-only grids such as Fibonacci sphere, cubed sphere, and icosahedral tessellations remain useful controls and sampling methods but are not assumed to solve volumetric matter.

## 10. Rejection criteria

A candidate is rejected as the global foundation if it requires any of the following without a demonstrated bounded workaround:

- full-resolution storage of untouched planetary volume;
- global reconstruction after local edits;
- detectable seams or special world locations;
- strong orientation-dependent geometry not caused by real material anisotropy;
- loss of important holes, tunnels, cracks, or thin features during ordinary LOD changes;
- terrain discretization imposed on exact structures;
- ambiguous or duplicated ownership of matter;
- unbounded or unpredictable topology changes after local edits;
- inability to conserve material quantity through representation transitions;
- dependence of authoritative world state on a render mesh.

## 11. Readiness gate for implementation

The browser laboratory scaffold begins only after the research foundation can answer:

1. what the authoritative world state is at the current level of abstraction;
2. which matter properties must survive every representation change;
3. which representation families are being tested and why;
4. what falsifies each family;
5. how experiments are reproduced and measured;
6. how small-planet topology tests differ from realistic-scale local tests;
7. which decisions are provisional and which requirements are confirmed.

Implementation begins as a tool for resolving named uncertainties, not as an accidental commitment to the first convenient data structure.

## 12. Operating principle

> Matter is allowed to change representation. The world is not allowed to change meaning merely because its representation changed.
