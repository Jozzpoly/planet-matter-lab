# AI Project Memory — Planet Matter Lab

## Project identity

Planet Matter Lab is a web-first research project for a globally curved, adaptive, editable planetary matter system. It is a separate experimental project, not JES itself, although its results may influence JES or a later project beyond JES.

The project does **not** aim to build Minecraft on a sphere. It does not assume that a voxel is a visible cube, a fixed-size cell, or the permanent authoritative representation of matter.

## Owner's confirmed vision

The owner, Przemek / Jozz, confirmed the following direction:

- one real, globally curved planet in three-dimensional space;
- no detectable world seams, patch teleportation, special surface-grid poles, or stretched flat-map appearance;
- true volumetric matter supporting caves, tunnels, overhangs, cuts, smooth hills, sharp cliffs, and angular forms;
- natural matter may be irregular and organic;
- buildings, machines, vehicles, axes, wheels, and other precise constructs must remain exact and must not inherit terrain-cell irregularity;
- planetary-scale architecture must rely on sparse, adaptive, procedural representation rather than uniform full-resolution storage;
- the render mesh is never the authoritative world state;
- matter may change computational representation while preserving its semantic identity, quantity, composition, and important history;
- research and multi-iteration validation come before implementation.

## Current research hypothesis

The most promising direction is not one perfect voxel shape. It is a common matter contract above multiple representations.

A portion of matter may transition between:

1. procedural dormant matter;
2. locally resolved static matter;
3. bound or stressed matter;
4. coherent dynamic fragments;
5. granular matter;
6. fluid or gas;
7. settling matter;
8. precise engineered structures.

Exactly one representation owns a given portion of matter authoritatively at any time. Rendering, collision, local simulation grids, particles, and LOD meshes are rebuildable projections.

## Core invariants under investigation

- conservation of mass and material composition within explicit tolerances;
- exactly one authoritative owner for each portion of matter;
- preservation of important topology such as tunnels, openings, and connected cavities;
- preservation of marked sharp, thin, or semantically important features across representation and LOD changes;
- technical chunk, sector, and LOD boundaries must not affect world behavior;
- rotated equivalent experiments should produce equivalent results except for real gravity or material anisotropy;
- local edits must not require global reconstruction.

## Current phase

Formal research foundation, before implementation.

The immediate work is to formalize:

- research charter and vision contract;
- terminology and matter ontology;
- assumptions and competing hypotheses;
- geometry/topology of a real planet;
- failure atlas;
- implementation-life-cycle simulations;
- scale and memory models;
- common experiment protocol;
- decision log;
- later specification of a browser-based Planet Matter Lab.

## Web-only constraint

The experimental implementation is restricted to a browser-based application. The expected stack is TypeScript with Vite, a UI layer suitable for research controls, and WebGL/Three.js initially. Heavy deterministic computation should be isolated from rendering and prepared for Web Workers. WebGPU is a later candidate, not a starting dependency.

## Repository workflow

- Repository: `Jozzpoly/planet-matter-lab`
- Default branch: `main`
- Active foundation branch: `research/foundation-v0`
- The repository began empty and was initialized on 2026-08-02.
- Research documents precede the first application scaffold.
- Significant decisions must be recorded with rationale and falsification conditions.

## Explicit tool prohibition

**Never use, recommend, invoke, or rely on Git Diff Patcher Bridge / GDP for this project.**

The owner has repeatedly validated that it does not provide the claimed local-repository workflow and considers it a broken ChatGPT artifact. GitHub is the authoritative repository interface available to the agent.

## Agent operating mode

The primary agent is expected to lead the research autonomously, continue the owner's vision, answer provisional questions on the owner's behalf when reasonably inferable, challenge its own conclusions, and avoid repeatedly asking for decisions that can be resolved through research or experiments.

The agent must not rush into implementation merely because a candidate looks visually attractive. Every candidate must expose its raw cells, boundaries, anisotropy, LOD behavior, mass balance, and failure cases.

## Next action

Complete the first formal research package on `research/foundation-v0`, then open a draft pull request for review before beginning the browser application scaffold.
