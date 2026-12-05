# Owner and AI Handoff — Planet Matter Lab

**Last updated:** 2026-12-05, Europe/Warsaw  
**Working branch:** `revival/boot-to-planet-v0`  
**Code baseline reviewed for this handoff:** `5d992fa85c333779b8a649c89cd07d0cc4c3bf77` (the handoff commits added after it are documentation-only)  
**Campaign tracker:** [Issue #18](https://github.com/Jozzpoly/planet-matter-lab/issues/18)

> Read this file first when opening a fresh conversation or resuming work. It is the live navigation and handoff record, not a replacement for the research documents linked below.

## 1. Owner contract — non-negotiable

The Owner is the vision-holder, decision-maker and product tester. The Owner is **not the developer who must infer commands, repair the environment, discover which branch is current, or guess how to run an unfinished delivery**.

The agent owns the path from investigation to a testable result:
1. inspect the real repository and current branch;
2. implement or prepare the change;
3. run the checks available to the agent and report their exact scope;
4. create an identifiable, runnable lab delivery;
5. give the Owner one explicit, low-friction way to open it;
6. state exactly what to inspect and what evidence to return;
7. record the Owner's result without upgrading it beyond what was actually tested.

Never ask the Owner to run an unexplained shell command. Prefer a double-click Windows launcher or another prepared one-step route. If a terminal action is genuinely unavoidable, provide the exact copy/paste command, the folder in which to run it, what success looks like, and how to stop/undo it. Do not assume the Owner knows Git, branches, Node, ports, build output, or command-line conventions.

Owner-observed product failure overrides internal PASS until the Owner retests and accepts the corrected behavior. Do not make the Owner responsible for discovering that a new branch or lab build was never delivered.

## 2. Project identity

Planet Matter Lab researches one globally curved, genuinely volumetric planet embedded in global 3D space. It is not a spherical voxel game and does not assume one universal voxel, cell, grid, mesh, or solver.

The intended world must preserve matter meaning while its computational representation changes. Core requirements include true volumetric editing, meaningful topology, exact persistent features and engineered structures, sparse/adaptive scale, local edits, no technical seams, and explicit ownership/conservation across static and active matter states.

Authoritative starting references:
- [Research Charter](docs/00_RESEARCH_CHARTER.md)
- [Vision Contract](docs/01_VISION_CONTRACT.md)
- [Terms and Matter Ontology](docs/02_TERMS_AND_ONTOLOGY.md)
- [Assumption Register](docs/03_ASSUMPTION_REGISTER.md)
- [Failure Atlas](docs/05_FAILURE_ATLAS.md)
- [Planet Geometry Model](docs/06_PLANET_GEOMETRY_MODEL.md)
- [Decision Log](docs/08_DECISION_LOG.md)

Do not replace these with a generic voxel-engine plan.

## 3. Repository reality and source precedence

GitHub is the durable project record. The repository has divergent research lines; the default branch is not the whole project.

At the last observed checkpoint:
- default branch: `main`;
- active convergence workspace: `revival/boot-to-planet-v0`;
- branch comparison: revival was 355 commits ahead and 21 behind main;
- merge base: `3150013aa9def4dd6be966bdca4c1f5752e07b6a`;
- `research/track-c-c0` remains a separate donor of R0/R1/R2 topology research;
- `main` was not modified by the revival work.

Recheck HEAD and branch comparison at every new session. These numbers are a dated observation, not a permanent truth. Never merge, fast-forward, force-push, delete historical branches, or modify main as a cleanup shortcut. GitHub Actions must remain manual-only unless the Owner explicitly approves a run; prior Actions usage consumed the Owner's included allowance. Git Diff Patcher Bridge / GDP is prohibited.

Source precedence:
1. latest explicit Owner intent and Owner-observed product behavior;
2. reproducible current tests and current source at a named commit;
3. current code inspection and measured repository state;
4. frozen historical experiment reports with their declared scope;
5. summaries, comments, memory and assumptions.

A summary is a pointer to evidence, not evidence itself. When sources disagree, preserve the disagreement and investigate it; do not silently reconcile it.

## 4. Current research state — known versus unproven

### Established foundations
- Foundation Grounding v0 separates draft, validation, queued/computing work, immutable committed run, evidence and view state. Its central contract was Owner-verified on Windows in August 2026.
- Uniform chunk work has meaningful bounded results: independent addressing, publication checks, target-scoped dependency closure, per-chunk revisions, late-result rejection and content-signed scalar snapshots.
- The finite 2:1 tetrahedral transition slab is a leading bounded smooth-transition candidate, not a general adaptive solution.
- Feature Certificate v0 preserves semantic identity for a plane or two-plane crease. Its assessment is data-contract-pass/extractor-unproven.
- Feature-constrained full-fine projection has a bounded 36/36 result for its stated plane/crease scenarios. It is not an adaptive pass and does not prove curved-host clipping or matter ownership.
- TOP-005/006 separate global topology, analytic truth, stored trilinear field and emitted mesh. TOP-007 holds feature size fixed in world units and exposes phase/resolution sensitivity. TOP-009 investigates reusing stored samples in a feature-constrained transition path.

### Critical unresolved findings
- F-029: Marching Tetrahedra positions use stored grid values, but winding/orientation still queries the live sampler.
- F-030: the transition extraction helper also reads values and orientation from a live sampler instead of a fully versioned stored-value contract.
- The current feature certificate, geometric projection, chunk revision/publication and material ownership systems are not one atomic edit lifecycle.
- `ChunkSemanticAuthority.commit()` currently validates and mutates affected chunk states in the same loop. A later invalid origin can throw after earlier origins and commitId have already changed. This is a source-inspection finding; a dedicated regression test and repair are still required.
- The OwnershipLedger's recovery tests exercise export/import of an in-memory model, not proven durable disk/process-crash recovery or concurrent multi-transaction recovery.
- Snapshot v2 signs scalar values but not the complete world frame and all future semantic channels (gradients, Hermite evidence, feature certificates, material fractions, etc.).
- GEO-002/003 do not yet test parallel transport/holonomy along paths on the sphere.
- The current Canvas 2D views and fixed diagnostic cuts are not an editable, sliceable, fully navigable volumetric planet.

### Verification status
The Owner previously reported on Windows: 178/178 tests passed, 160 JavaScript modules syntax-checked, build succeeded, local server started, and TOP-001..004 initial views opened. That evidence belongs to the pre-later-section-change baseline.

Later TOP section, TOP-005/006 cross-checks, F-029/F-030 and TOP-009 work includes isolated V8/source checks, but the latest full repository `npm test`, `npm run check`, `npm run build`, interaction-level browser QA and Owner acceptance have not been established in this handoff.

**Important correction:** the Owner was not asked to update the local checkout or run a newly delivered lab version after those later changes. The older local Workbench observed in the browser must not be presented as an Owner failure or as proof that the Owner neglected an update. No new Owner-testable lab release was delivered with clear run instructions in that work sequence. That was an agent handoff failure.

## 5. Current direction and technical priorities

Do not build another parallel authority layer before understanding and extending the existing contracts.

Proposed next order:
1. **Owner delivery path:** produce a named lab build from the intended branch/commit, expose its build/commit identity in the UI, and give the Owner a simple, explicit Windows launch/update route. Do not ask for Owner testing before this exists.
2. **Atomic chunk commit:** validate the entire affected-origin set before changing commitId, states, accepted snapshots or tickets. Add failure-atomicity tests, including a valid origin followed by an invalid one.
3. **One edit lifecycle:** design how the existing ChunkSemanticAuthority, revision-aware publication, FeatureCertificate and OwnershipLedger participate in one recoverable operation identity. Treat a proposed MatterOperationTransaction as a design hypothesis, not an already chosen architecture.
4. **Stored-value geometry path:** remove live-sampler dependencies from position/orientation derivation; factor the shared tetrahedron operation for regular six-tet cells and 22-tet transition cells.
5. **Bounded end-to-end edit:** begin with an exact planar cut of an analytic sphere, because mass/volume have independent analytic controls. Only then add curved sphere-cylinder tunnel/rim authority and adaptive transitions.

The proposed PLANET-MATTER-EDIT-V0 planar cut is a candidate experiment, not implemented and not yet a binding project decision. It should not bypass the campaign's boot, evidence and research-convergence gates.

## 6. How to preserve knowledge across conversations

Use a layered record; do not dump full chat transcripts into project memory.

- **This file — AI_HANDOFF.md:** short live pointer. Update current branch/HEAD, true status, current objective, key blockers and one next action.
- **AI_PROJECT_MEMORY.md:** stable accumulated project knowledge, vision and established research findings. Keep it as memory, not as the only live status pointer.
- **Research Charter / Vision / Ontology / Assumptions / Decision Log / Failure Atlas:** canonical principles and append-only decisions/failures. Do not duplicate their content in every checkpoint.
- **Experiment documents and canonical results:** exact protocol, source/manifest identity, outputs, limitations and verification level.
- **Dated session notes under docs/sessions/:** preserve what changed in a particular work period, discoveries, source links, commit SHAs, tests and unresolved questions.
- **Issue #18:** chronological campaign discussion and pointer to the current handoff. A comment is not a substitute for updating the durable handoff.

At session end, update this file only where the live state changed; add one concise dated session note when the session produced durable new understanding; add an Issue #18 comment only for a meaningful checkpoint. Avoid multiple competing "latest summary" documents.

Every recorded claim must be labelled as one of:
- **Confirmed requirement / Owner intent**
- **Implemented**
- **Source-inspected**
- **Isolated check**
- **Repository test passed**
- **Build passed**
- **Browser loaded**
- **Browser interaction verified**
- **Owner verified**
- **Hypothesis / proposal**
- **Open / unknown**

For every test, name the exact commit, command or harness, scope, result and date. Never copy a previous PASS forward to newer code.

## 7. New-session bootstrap checklist for the agent

1. Read this file first.
2. Read the current AI_PROJECT_MEMORY and the linked canonical vision/decision/failure documents.
3. Read the newest Issue #18 comments and current campaign/lineage documents.
4. Re-query GitHub for default branch, campaign branch HEAD, comparison and recent commits.
5. Inspect exact source/tests for the open technical issue; do not trust a prior assistant summary alone.
6. Identify what the Owner has actually seen and tested. Never infer Owner acceptance from CI, source code or a page merely being available.
7. Choose one useful next action and carry it through to a verifiable result.
8. Before asking the Owner to test, deliver the runnable lab and precise launch/inspection instructions.

## 8. Owner-facing delivery checklist

Every new lab delivery must state:
- visible build/version label and source commit;
- what changed since the last Owner-tested version;
- what was tested locally and what was not;
- exactly how to open it on Windows, preferably by double-click;
- whether an old server/process needs closing and how;
- the one or two observations requested from the Owner;
- what successful behavior looks like and what to do if it fails.

Do not end a technical task with "run npm test" or "open localhost" and assume the Owner knows the rest. Deliver the path, not just the command.

## 9. Session record created alongside this handoff

See [2026-12-05 owner handoff and technical findings](docs/sessions/2026-12-05-owner-handoff-and-technical-findings.md) for the current conversation's new findings and the correction to the Owner-delivery record.
