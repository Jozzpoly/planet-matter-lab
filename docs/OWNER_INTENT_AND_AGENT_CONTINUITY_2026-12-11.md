# Owner Intent and Long-Horizon Agent Continuity

**Date:** 2026-12-11  
**Status:** current Owner-intent clarification; supplements the Vision Contract and Campaign Wave 001.  
**Purpose:** preserve why this project is being pursued and how future agents should continue it. This is not a storage, physics or engine architecture decision.

> Read this after [AGENT_ENTRY.md](../AGENT_ENTRY.md). This document records the Owner's long-horizon intent; it does not replace source code, fixtures, tests or current execution evidence. `AI_HANDOFF.md` is historical recovery material, not the live entry point.

## 1. The destination

The original request on 2026-12-10 was to prepare a long, deliberate campaign toward being able to **live on a real planet in space, with real matter that can be emergently shaped and moved**.

The product destination is one coherent, persistent, globally curved world in which the Owner can inhabit exterior and interiors; experience planetary scale, curvature, gravity, light and environment; reach and alter actual material regions; extract, move, transform and reuse matter; inspect the same committed world through Play and Inspect; and return after reload to find the consequences still present.

“Emergent” is substantive. The world should acquire consequences from its geometry, materials and physical processes, rather than merely present scripted demonstrations of those consequences.

## 2. The deliberate runway

The Owner clarified on 2026-12-11 that the preceding requests for deeper understanding, broad exploration, “tenfold” quality and flow were intentional. They were meant to give an agent **space and time to gather breadth, momentum and a connected understanding** before narrowing into a campaign.

Do not interpret “continue” as “immediately implement the next item in an old checklist”. Use the runway to inspect real implementations, compare research lineages, understand failures, challenge current beliefs and discover which experiment would change the next decision most. Do not select a representation or freeze an architecture merely to show activity.

Incubation must still produce practical progress. Its output should become a better falsifier, corrected implementation, measured result, useful decision or product capability. Avoid both premature narrowing and endless speculation.

The Owner explicitly invites independent judgement, curiosity, unconventional thinking and enjoyment of the challenge. This is permission to follow evidence and high-information questions, not to role-play certainty or implement every interesting idea.

## 3. What “tenfold quality” means

It does not mean ten times as many files, tests, commits or abstractions. It means better questions, deeper source-level understanding, stronger adversarial review, more independent validation, more honest evidence boundaries, more reusable knowledge and a shorter distance to an inhabitable, editable world.

A single well-designed falsifier is worth more than a large test suite exercising the wrong path. A small corrected source-backed experiment is worth more than a new framework built on unexamined assumptions.

## 4. One world, two parallel workstreams

Do not force a false choice between research-first and game-first. Scientific instruments and rigorous experiments are necessary, but their purpose is to deliver the world.

### A. Inhabiting a planet

The presence path needs a meaningful exterior, a continuous route into an interior, finite-body clearance, support/contact, a declared gravity and character-up policy, controllable movement and braking, and a legible planetary environment. A character moving through a tunnel is not enough if the world does not feel like a planet or its support model is false.

### B. Material continuity

The matter path needs spatially meaningful extraction, local composition and quantity, lineage, topology, safe custody transfer, movement/placement, persistence and recovery. Moving a scalar mass between ledger batches is not a spatial material operation.

MCC-001 is a valuable first falsifier for this path, not the entire product. Its reference operation is bounded and kinematic; it does not prove a player tool, dynamic lifting, contact, settling or a playable world.

These paths should advance in parallel without pretending their evidence is interchangeable. They converge when both can operate on one world identity and revision. The first compelling result is one continuous place where the Owner can stand, move, reach a material region, detach a finite portion, move it, place it, inspect the same change, leave and reload.

## 5. Guardrails that survive implementation changes

1. **One planet in global 3D space.** Local coordinate frames are computational tools, not separate worlds.
2. **No universal cell, mesh or field.** Cartesian, BCC-like, tetrahedral, analytic, polyhedral, particle, continuum and hybrid representations remain candidates for bounded roles.
3. **One authority per fact, domain and revision.** This does not require one universal `Matter` object to own geometry, mass, topology, dynamics and rendering.
4. **Matter meaning survives representation changes.** Quantity, composition, relevant identity, lineage and topology must not silently change because a mesh, chunk, LOD or solver changed.
5. **Identity is scale- and process-dependent.** Preserve parent/child lineage, mixture ancestry and material coordinates when the active process needs them. Do not assign permanent microscopic identity to every dormant part of a planet.
6. **Geometry, material measure, topology and physical state are distinct.** Volume is not mass; occupied volume is not solid volume; bulk density is not intrinsic material density; a closed mesh does not prove correct topology.
7. **Dormant planetary bulk can be economical.** Procedural or aggregated bulk with versioned provenance and sparse edits is a hypothesis; active regions may need richer local representations.
8. **Projections do not own the world.** Render meshes, collision proxies, LOD, navigation and GPU buffers derive from an authoritative revision. They may be stale or rebuilt; they may not create, duplicate or delete matter.
9. **Exact engineered structures remain distinct.** Their interfaces with terrain are real physical contracts, not reasons to inherit terrain discretization limits.
10. **Physics and optimization are partners.** Declare accuracy at the scale and regime where it matters; approximations are acceptable when their limits, error and transitions are explicit.

## 6. The baton between agents

A future agent should inherit evidence and open questions, not imitate the previous agent or blindly trust its prose.

- Resolve the live branch HEAD and inspect actual files before trusting memory or an old checkpoint.
- Read `AGENT_ENTRY.md`, `docs/PROJECT_OPERATING_SYSTEM.md`, this document, the active strategic campaign and only the relevant source/tests. `AI_HANDOFF.md` is historical recovery material for targeted lookup, not a live entry point. Treat documents as navigation and claims to verify, not as proof.
- Reconstruct the Owner's intent from the latest direct statements. Earlier plans and memories are context, not higher authority than a newer Owner correction.
- Separate source fact, test result, runtime observation, Owner observation, mathematical inference, architectural hypothesis and unknown.
- Bind execution claims to exact source/test commit, runtime version, command and result. Never transfer an old PASS to a new snapshot.
- Preserve failed experiments and negative controls. A PASS reproducing a known failure means the detector works, not that the product is accepted.
- Prefer an independent implementation or analytic check for consequential oracles. Two paths sharing a geometry kernel are not two independent geometry oracles.
- Update durable records with the relevant correction. Preserve raw fixtures, parameters, source identities and reproduction steps; do not dump entire chat transcripts into the repository.
- Keep `AGENT_ENTRY.md` as the first entry point and `docs/PROJECT_OPERATING_SYSTEM.md` as the compact live control plane. `AI_HANDOFF.md` and `AI_PROJECT_MEMORY.md` are historical recovery/orientation sources; focused research documents retain scoped evidence. Avoid duplicating the same long state in all of them.
- Do not ask for Owner testing until obvious defects and the exact package gate are addressed. When Owner action is needed, provide exact branch, commit, one-step command, expected result and one narrow question.
- Owner-observed product behaviour is the acceptance authority for experience. Source inspection and automated tests cannot overrule a reported real-world failure.
- Preserve repository safety: `main` is the sole canonical development line. Do not force-push, rewrite history, delete branches or evidence, create additional routine branches, or dispatch Actions without explicit authorization. The current main branch is not protected by a GitHub branch-protection setting.

The repository should become a better home for the next agent after every meaningful iteration: easier to orient in, more honest about evidence, richer in reusable failures and less dependent on inaccessible conversation history.

## 7. Current continuation question

Before coding, ask:

**What is the smallest experiment that would most reduce uncertainty about the Owner's destination, improve one of the parallel workstreams, and leave evidence another agent can trust?**

Do not answer from memory alone. Inspect the live branch, compare candidate experiments and choose deliberately.


## Addendum — PML as a capability source for Jaskinia — 2026-12-14

The Owner supplied a new cross-project direction through the Muse handoff and asked that its useful insights be carried forward. This is a product trajectory, not a decision to merge repositories or to redesign Jaskinia now.

Planet Matter Lab should first become a genuinely playable and enjoyable world. Its useful instruments and capabilities can then be exposed inside Jaskinia as guests/fragments that other projects can use: for example, a stored-field probe, time/PNG-sequence/GIF tooling, a real material operation, and the Planet Viewer as an inspectable world. After those capabilities have proven useful, the planet itself can become an experience/object inside Jaskinia. Later still, some tools may evolve into residents with memory, provenance, bounded local perception, metabolic cost and the ability to remain silent or decline work.

The intended order is therefore:

1. playable WORLD-001 and a coherent PML experience;
2. reliable instruments that can be consumed by Jaskinia and other projects;
3. the planet as a world/experience hosted by the Jaskinia medium;
4. selected tools becoming residents rather than remaining passive windows.

The phrase “PML is consumed by Jaskinia” means that its capabilities, world and accumulated knowledge become usable parts of the larger medium. It does **not** mean wholesale repository merging, loss of project provenance, or premature Jaskinia refactoring. Jaskinia is the medium; PML is one of the worlds and capability lineages that can enrich it.

FrameMatter convergence is intentionally deferred until PML is actually playable and at least primitively enjoyable. Do not let cross-project integration distract from the first world.

### Emergence heuristic — the “piorun”

The Owner welcomed a heuristic described in the handoff: seed + simple rule + iteration + feedback + selection + time + identity. Think of three coupled layers: (1) a field with local properties and constraints; (2) inhabitants with bounded senses, local knowledge and metabolic budgets; and (3) recipes/history carrying provenance, lineage and remembered consequences.

This is a way to notice and cultivate emergence, not a preselected software architecture. Do not create a “piorun system”, global agent registry or abstract organism framework merely to encode the metaphor. Build conditions where independent local processes can interact, leave durable traces and be selected by consequences. Each exploratory spark should pay its rent through a useful variable, probe, measurement, decision, reusable capability or product experience. Otherwise it belongs in research notes or compost.

The project's agents should retain distinct perspectives. The collaboration channel should carry exact source, counterexamples, measurements and decisions—not force identical beliefs or synchronize away useful differences.
