## Live checkpoint — A1 first-boundary falsifier and CAVE-002 rev C — 2026-12-15

### Canonical state
- Latest `main` before this baton update: `c874d3621271b4d949f386c2ec13a6b865051d35`.
- Runtime source remains `c62efcabb7c5bde26604540678dc0c738541bde4`; test checkpoint remains `592e155a5d54e34020d8633d3e6c4aad54f0c6b3`; `pml-build.json` still points to them. This work unit made no runtime/test/manifest changes.
- No open PR. No new Muse reply or commit since the uncommitted candidate posted in Issue #21 comment 7731808855.
- GPT did not run native Node tests, package check/build, browser Play or deployment. The exact local PML checkout/runtime remains unavailable.

### A1 — revised contact candidate still fails the first-boundary contract
Muse's new normal-gap metric, slope-derived gravity-ray envelope and post-seat same-revision re-probe/rollback resolve the earlier planar geometry errors. But the new independent thin-lip control in [Issue #21 comment 7732300578](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732300578) demonstrates false support:
- one trilinear cell contains air → 0.011 wu solid lip → air → deeper solid;
- fixed probe sampling and normal-ray binary search skip the lip;
- motor selects a deeper, walkable boundary at 0.064 wu rather than the first steep boundary at 0.027 wu;
- snap does not trigger and the motor can report grounded while a thin non-walkable layer remains between capsule and selected floor.
This is a constructed exact trilinear counterexample, not a claim about the authored CAVE data and not native-executed. It is enough to reject fixed-spacing sampling as a general guarantee.

**Required next A1 change:** a query that certifies the first boundary along a finite ray, split at every grid-cell boundary. Inside one trilinear cell, restriction to a line is a polynomial of degree ≤3. Isolate all roots (including double/tangent and near-coincident roots) by derivative-root partitioning plus outward interval bounds; traverse intervals in ray order and accept a support candidate only after all preceding intervals are certified air. Use the same query for gravity-foot boundary discovery and true normal-gap measurement. If the root or preceding-air proof is ambiguous, return UNRESOLVED. See [Issue #21 comment 7732549669](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732549669).

Do not land the Muse candidate on its 35/35 targeted plane/slope matrix alone. Still outstanding: first-boundary root isolation, permanent thin-lip negative control, true ramp cost, clean-base vs candidate native suite, and explicit consumer-scoped `surfaceBond` policy. A0 static finite-body false-CLEAR remains a separate blocker.

### CAVE-002 — supersede the earlier ingress proposals with rev C
The earlier S5/short-ramp proposals are historical; they are not current geometry authority. The latest candidate is [Issue #21 comment 7732896519](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732896519).

- One global analytic spherical host, R=1000 wu; cave path is parameterized by surface arc length s.
- Tube radius 1.15 wu. Entry ramp s∈[-8,16], room plateau s∈[16,24], mirrored exit ramp s∈[24,48].
- Seventh-order smootherstep S7(x)=35x^4−84x^5+70x^6−20x^7.
- Entry depth d(t): `-2 + 0.85*S7(t/0.2)` for t≤0.2; `-1.15 + 7.13*S7((t−0.2)/0.8)` thereafter, t=(s+8)/24. Exit mirrors the entry. Plateau depth 5.98 wu.
- At entry floor seam s=−3.2, d=−1.15=−tubeRadius and d', d'', d''' all vanish. The lower tube wall meets the host sphere at Qfloor=R·u with matching position/tangent/curvature (C2). Exit floor seam s=43.2. The floor seam is the walkable contact transition; the roof seam is a separate overhead rim.
- Analytic calculation: max floor-normal grade ≈39.156° (s≈6.412); roof-side shell crossing s≈4.503; centreline shell crossing s≈3.047; roof seam local grade≈35.811°. Surface separation of floor seams≈46.4 wu. Floor seam→room join centreline length≈21.111 wu per side; room plateau≈7.952 wu; total floor route≈50.174 wu. Exterior approach to first seam≈4.8 wu.
- Room centre near s=20, depth5.5 wu, rounded-room half extents [3,4,1.35], corner radius0.28. Nominal room floor depth7.13 wu matches the tube floor at the room join (5.98+1.15=7.13).
- Capsule support extent along the floor normal is m=0.22+0.68*cos(grade). It is0.90 wu at the flat seam and≈0.747 wu at maximum grade. This is a cross-section fit check only, not a full-body/swept clearance proof.
- Use one local refined field around the cave, not a dense R=1000 full-domain grid. A rough 12×52×12 wu oriented region at h≈0.25 would hold ~0.5M Float64 vertices (~3.8 MiB), before overhead/projections. This is a sizing estimate, not an implemented region system. Global sphere and analytic cave remain source truth; local field/mesh is a cache until a region-operation authority is defined.

**Why rev C supersedes the earlier candidate:** the floor/host seam is designed to be tangent with curvature continuity, instead of relying on the centreline shell crossing or an abrupt hard CSG rim. The earlier S5 derivative and R10 ramp remain historical experiments only. The existing R=10 CAVE profiles and 4.8-rad ramp remain useful topology/gravity falsification fixtures, not the use-scale game world.

### Current decisive operations
1. Muse: close A1 with certified first-boundary detection, the thin-lip negative control, real-ramp cost and a same-environment clean-base/candidate native gate. No motor edits by GPT.
2. GPT/product: turn CAVE-002 rev C into a source-bound analytic specimen + bounded local region and a Play/Inspect consumer of one world ID/revision. Validate full capsule route in both directions before promoting it.
3. Keep the 4.8-rad R=10 ramp unchanged as a stress fixture. Do not select a global uniform grid or promote the mesh as matter authority.
4. Only after the place is inhabitable, converge one spatial edit with material measure/custody and durable save/reload.

**Product threshold:** one exterior-to-exterior cave route the Owner can inhabit, inspect and later edit. Another motor PASS, geometry note or campaign document alone does not meet it.

---

## Live continuation checkpoint — Muse A1 contact candidate and compact ingress geometry — 2026-12-15, 11:35 Europe/Warsaw

### Fresh repository identity
- Canonical `main` HEAD at this checkpoint: `0a94171089e2a3a8c5b222454a624694b37de010`.
- Runtime source remains `c62efcabb7c5bde26604540678dc0c738541bde4`; test checkpoint remains `592e155a5d54e34020d8633d3e6c4aad54f0c6b3`.
- `pml-build.json` still points to those identities. No runtime source, test checkpoint, or manifest changed in this work unit.

### A1 — Muse published a complete but uncommitted contact candidate
Issue #21 comment [7731808855](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7731808855) contains the complete motor/viewer/wiring/test diff and candidate blob identities:
- Motor `9de8d6b2dae8c53dfb6b832349538ab27c245b1d`.
- Viewer `af3b45fb277045add84c5e96f0f5180c77aacc7c`.
- Wiring test `006018264006b6ee1b5f76d9b7a2f3e5cd8a416b`.
- Bond test `58dc1ff130fa01b7ee9bb71677d8aa3ea8314202`.

Muse reports Node v24.22.1, targeted 35/35 PASS, check 281 modules PASS, build PASS, full suite 568/574 (six failures). The candidate is **not committed and not independently native-reproduced here**. Muse says the six are the same four depth-9 ramp/physics cases and two capability-map cases, but a same-environment clean-base receipt is still missing.

GPT's independent planar derivation confirms the revised true-normal gap and 50° search envelope. Review posted as Issue #21 comment [7732024383](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732024383). Remaining A1 gates: real-ramp cost/sample-count profiling (roughly 63 field samples per stable support step at 50°, before evidence/sweep work; a seat+post-seat check can roughly double it), clean-base versus candidate package comparison, and explicit decision on default-on `surfaceBond`. No A1 promotion yet. The A0 false-CLEAR/certificate problem remains independent and open.

### Additional GPT A1 falsifier — thin non-walkable layer before deeper floor

Issue #21 comment [7732300578](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732300578) adds an exact one-cell tri-affine/trilinear counterexample against the uncommitted Muse candidate. Along the support ray the field is positive air → thin solid lip → air → deeper solid floor. The candidate's fixed probe/4 samples and normal-ray bisection can skip the lip, measure the deeper floor at a 0.064 wu gap instead of the first boundary at 0.027 wu, and remain grounded without running post-seat correction. The body itself can still be clear of the lip; this is false support, not penetration. It is an analytical constructed control, not a claim about the authored CAVE field and not native-executed.

A1 therefore remains OPEN even after the 35/35 candidate matrix. Add the one-cell control; the expected response is first non-walkable boundary / not-supporting or UNRESOLVED. Close only with a conservative first-crossing certificate or a validated local single-boundary/monotonicity precondition that fails closed. Keep the candidate's "local normal-ray gap to selected boundary" distinct from globally nearest capsule-to-matter distance. Real-field query cost remains independently unmeasured.

### First ingress geometry — compact ramp proposal, not yet source-implemented
Issue #21 comments [7732035651](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732035651) and [7732054402](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7732054402) record a separate geometry-only proposal:
- Preserve `walkable-planetary-ramp-v2` (R=10, passage radius 1.15, sweep 4.8 rad) as the long continuity/gravity stress fixture. It cuts about 15.61 wu of centreline path through the host shell band and has maximum grade about 11.64°.
- Add a distinct exterior-ingress candidate using the same rounded chamber/floor relation, passage radius 0.95, centreline start radius 5.92, end radius 11.45, smoothstep radial profile and sweep 1.0 rad.
- Independent parametric calculation: shell crossing t≈0.664; local grade≈36.49°; maximum grade≈45.40°; about 3.33 wu of centreline length through the R±0.95 shell band; about 6.55 wu from the chamber-side start to the shell crossing.
- The capsule support-function check must use `h*dot(up,n)+r`, not a radial or sine shortcut. At the shell crossing the nominal support extent is ≈0.767 wu, leaving ≈0.123 wu after a 0.06 wu clearance inside the 0.95 wu tube before accounting for transition/blend error. This remains a candidate geometry, not proof of finite-body traversal.
- The exterior route must be supported by the actual host surface up to the aperture; centreline/tube extension outside the sphere does not itself supply a floor. A single world id/revision and reverse traversal are required.
- **New entrance-rim blocker:** the current analytic composition uses a hard host/cave `max`. At the proposed ≈36.49° shell crossing, sphere and ramp-floor one-sided normals differ by ≈36.49°, exceeding the support classifier's 15° incident-normal spread. A compact entrance therefore needs a smooth collar/fillet or explicit curved transition surface; do not weaken the normal classifier. Require normal spread ≤15° through the collar, slope ≤50°, and a finite-body + swept-capsule proof. Keep the abrupt CSG rim as a negative control.

### Current execution boundary
Remote GitHub source and issue access are available. No verified local PML checkout/package runner or browser attachment is present in this work unit. No current native Node test/check/build, browser Play, deploy, or Owner acceptance was performed by GPT. Muse's reported candidate results remain labelled as such.

### Next decisive operation
1. Muse: measure A1 candidate step cost and publish a clean-base vs candidate native gate; decide the `surfaceBond` default explicitly.
2. GPT/product: turn the compact ingress proposal into a distinct geometry profile and independent route fixture without editing Muse's motor. Preserve the 4.8-rad ramp unchanged.
3. Integrate only after the finite-body query can make conservative decisions on the exact route; keep A0 separate from A1.
4. Deliver one exact Viewer build that supports exterior approach → aperture → chamber → reverse exit on the same world revision. Owner Play comes only after agent-side route, cost and adversarial gates.

**Do not turn this checkpoint into another campaign or status document. The next implementation should produce the compact cave geometry and its route fixture, then converge with the motor/query work.**

---

## Live continuation checkpoint — strategy correction and A1 candidate review — 2026-12-15, 09:42 Europe/Warsaw

**Latest Owner direction (07:34:52 UTC):** stop the repeated research loop and actually build a working world. Prioritize a product capability, not another campaign plan. Keep the long-horizon destination: one persistent curved planet with real exterior/interior continuity, player presence, spatial matter operations and save/reload. The immediate convergence path remains trustworthy surface presence → continuous CAVE-001 route → one material operation → same-world persistence.

### Strategic re-evaluation — Owner instruction 2026-12-15 08:42:23 UTC

**Decision:** preserve the destination, change the product path. CAVE-001 at R=10 is a topology/gravity falsification fixture, not a use-scale world. Keep the 4.8-radian `walkable-planetary-ramp-v2` as a stress route; it spawns on the chamber floor and tests interior-to-far-side-exterior ascent, not exterior approach → cave entry → return.

The first inhabitable place should use the existing bent-entry `walkable-room-v1` geometry, with an exterior spawn, surface approach, cave entry and reverse return under the GravityAligned motor. Do not quietly fall back to the legacy CaveWalkingMotor.

A full-domain uniform grid cannot be scaled to use-scale by changing only radius: `CavePlanetSpecimen.js` keeps a reference cell size of `22/56` and caps resolution at 80. At illustrative R=1000 wu it requests 5096 cells/axis and rejects the specimen; forcing 80 produces 25.025 wu cells, only 0.092 cell across a 2.3 wu passage. Keep final representation undecided; next compare a global analytic/procedural host with local refined regions against a sparse hierarchical field on the same boundary/query fixture.

Carry world id/revision and a bounded region-operation boundary from the start, so the first place can become editable and persistent without replacing its source model. The first real slice must converge Play, Inspect, a bounded spatial edit and save/reload; A1/A0 test campaigns are means, not separate product destinations.

### Fresh repository state

- Canonical development branch: `main` (sole line). Resolve its live HEAD and parent from GitHub before every write; this baton intentionally does not claim that a stored HEAD remains current.
- Runtime source checkpoint: `c62efcabb7c5bde26604540678dc0c738541bde4`.
- Current test checkpoint: `592e155a5d54e34020d8633d3e6c4aad54f0c6b3`, including `tests/gravity-aligned-capsule-motor-analytic-sphere-regression.test.js` (blob `ecb813e81ca796cf19d2ca94be96adbfa423b98c`).
- `pml-build.json` still points to those same canonical source/test checkpoints. **New Muse report (Issue #21 comment 7728681169, 2026-12-15 08:32:41Z):** a local, uncommitted A1 surface-bond candidate was run with Node v24.22.1. Muse reports the clean-base A1 red reproduction, then 8/8 A1 analytic-sphere cases and 11/11 bond controls passing; `check` (281 modules) and `build` pass. Muse also reports `npm test`: 572 total, 566 pass, 6 fail (2 capability-map administrative cases; 4 ramp/physics cases at global static-query depth 9). These are **Muse-reported candidate results, not independently reproduced here**. The six remaining failures have not yet been independently proven to be baseline-only.
- The motor diff shown in the comment is 36 lines, but the complete candidate source and the 11-test bond file are not on canonical `main`, no candidate commit/PR is available, and no open PR is visible. The committed A1 gate remains the deliberate red test against current `main`.
- GPT independent review comments 7728776601, 7728797322 and 7729144092 identify: (a) the candidate's gravity-foot projection is not the true local capsule-normal gap; (b) it does not re-probe support after seating; (c) Viewer telemetry still advertises bond OFF; and (d) a true 0.06 wu normal gap requires a gravity-ray distance of about 0.145 wu at 40° (0.216 wu at 50°), beyond the current 0.1 wu probe. The metric and support-detection geometry must be reconciled as one contract. Candidate is **not accepted for landing**.
- Latest durable changes from this line: strategy correction in WORLD-001/ACTIVE_RUN and independent A1 geometry constraints posted to Issue #21. No runtime source, physics code, branch, workflow or deployment was changed.

- K6 source wiring exists: GravityAlignedCapsuleMotor → GravityAlignedPawnController → existing viewport adapter. This is still experimental Viewer preview, not current-build browser Play or Owner acceptance.
- Local server is loopback-only at 127.0.0.1:8123. This remote GPT session has no PML checkout or local browser/server attachment. Do not ask the Owner to repair the runtime or launch an unverified package.
- Muse owns physics/query/contact implementation and native execution. GPT must not race-edit the same motor algorithm.

### A1 — exact current motor source reproduced on an analytic sphere

**Evidence status:** exact-source isolated JavaScript execution in a V8 tool isolate. Not a native Node package/test run, not browser execution, and not an authored CAVE-field result.

Fetched exact current-main sources:
- `src/core/world/GravityAlignedCapsuleMotor.js`: `c835659fa281701a9e32c93adf4ff31388dc0ff7`
- `src/core/world/GravityFrame.js`: `0db7f596ddeca8eb16c03de603418b224660aab2`
- `src/core/world/GravitySupportEvidence.js`: `2ba6e3d6b48d664392213732bf2fabafa7f36227`

The exact module bodies were executed together after only removing ESM import/export syntax. Motor logic was not rewritten. Fixture:
- Analytic sphere radius 10 wu; exact radial gravity and outward normal.
- Capsule radius 0.22 wu; half-segment 0.68 wu.
- Spawn centre radius 10.96 wu, giving true radial foot gap 0.06 wu.
- Current motor defaults: maxSpeed 3 wu/s, acceleration 18 wu/s², probe 0.1 wu, fixed dt 1/60 s.
- Spawn and each swept motion return revision-bound CLEAR with strict-positive certificate. This isolates contact/adherence, not collision failure.
- Field sign is positive air / negative solid; boundary normal is exact radial normal.

**Result:** in all six initial radial orientations (+X, -X, +Y, -Y, +Z, -Z), the motor loses support at step 382 with true radial foot gap 0.1000682203692772 wu and status `not-supporting-surface`.
- Step 12: gap 0.057942 wu.
- Step 240: gap 0.083920 wu.
- Step 320: gap 0.093021 wu.
- A same-pose control with probe increased to 0.5 wu remains `grounded=true` at step 382 despite the 0.100068 wu gap. This hides drift; it does not repair contact.

This isolates a real defect in the current motor's CLEAR branch: it accepts tangential motion and reclassifies support, but does not restore the capsule to a bounded local support-normal gap. The existing 12-step CAVE integration smoke test with a 0.5 wu probe cannot disprove the long-walk failure.

The complete result and exact identities are recorded in [Issue #21 comment 7727415456](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7727415456).


### A1 — native long-walk regression gate committed

- Test: `tests/gravity-aligned-capsule-motor-analytic-sphere-regression.test.js`
- Test blob: `ecb813e81ca796cf19d2ca94be96adbfa423b98c`
- Test checkpoint: `592e155a5d54e34020d8633d3e6c4aad54f0c6b3`
- The fixture uses an exact analytic sphere and revision-bound CLEAR motion queries to isolate surface adherence from A0 collision-query enclosure.
- Acceptance path: 20 wu forward + 20 wu strafe, maintain a 0.075 wu maximum radial foot-gap envelope without penetration, then release and brake to standstill. Six radial spawn orientations (+/-X, +/-Y, +/-Z).
- Separate negative control: a 0.5 wu support probe must not make a detached capsule appear grounded.
- Exact-source V8 execution of this committed test body with a Node-test API shim reproduced **7/7 expected failures**: six orientation cases lose support at step 382 (0.10006822036927687 wu gap, 18.875702792368482 wu forward travel), and the wide-probe control reports false grounded at the same gap.
- **Not native Node execution.** No `node --test`, `npm test`, package check/build, or browser Play was run. This is an intentional red regression gate against current motor source, not a package PASS. Muse owns the motor fix and must run this file natively; promote only after the 40 wu route, turn, braking and wide-probe control pass.

### Next decisive operation

1. **Muse / A1:** publish the complete candidate source and 11-test file. Correct the true local capsule-normal gap, perform same-revision post-seat support re-probing and true-gap verification, and test oblique planes, curved transitions, finite edges, jump/landing and rollback.
2. **GPT / product place:** prepare the exterior-first bent-entry route using `walkable-room-v1` geometry on the GravityAligned controller. Start outside, approach the aperture, enter the chamber and reverse back out. Keep the existing planetary ramp as a separate global-continuity stress fixture.
3. **GPT / scale:** compare a global analytic/procedural host with local refinement against a sparse hierarchical field. The current uniform full-domain specimen is not a use-scale path; keep region boundaries in one global coordinate frame and query revision.
4. **A0 / shared route:** make finite-body bounds conservative on the exact route, then combine query + contact + Viewer in one source-bound browser/CDP build.
5. **Matter:** define the region revision and operation commit boundary before the first edit, then perform one bounded heterogeneous excavation and durable save/reload. Do not use the current aggregate OwnershipLedger as spatial authority.
6. Ask for Owner observation only after exact-build route assertions and adversarial review pass.

**Progress criterion:** the next important milestone is no longer another isolated motor PASS. It is one controllable, exterior-first place with honest finite-body clearance, shared Play/Inspect state and a credible path to spatial mutation/persistence.
---

## Live continuation checkpoint — New-conversation recovery and playable-planet direction — 2026-12-15, 07:25 Europe/Warsaw

**Owner instruction.** At 2026-12-15 06:25:20Z, the Owner asked for a deep recovery of this line, preparation for a new conversation, continued understanding there, and practical progress toward a genuinely playable planet. Treat this as the current active intent. Do not reduce it to “continue the last test” or restart from a remembered summary.

### 1. What we are trying to make

Build one persistent, globally curved, three-dimensional planet that can become a real game world. The Owner should be able to inhabit its exterior and interior, travel between them without a scene swap, experience gravity, scale, light and environment, alter actual spatial portions of heterogeneous matter, move and reuse that matter, inspect the same committed state through Play and Inspect, leave, reload and find the consequences intact.

This is not a spherical voxel demo, a heightmap planet, a mesh treated as world truth, a set of local scenes connected by coordinate tricks, or an indefinitely growing research instrument. The internal representation is deliberately undecided. Geometry, material measure, topology, lineage/custody, physical state and rendering may have different authorities, but their contracts must preserve one world and one revision. Natural terrain may be organic; engineered structures must retain exact geometry where required. Approximation is allowed only when its regime and limitations are explicit.

The first playable slice is a convergence crucible, not the whole dream: a player-sized body on a curved exterior, a continuous natural route into the interior and back out, then one real spatial material operation and durable save/reload. Research earns priority only when it unlocks that experience or removes a consequential false assumption.

Primary intent sources: `docs/01_VISION_CONTRACT.md`, `docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md`, `docs/FIRST_PLAYABLE_WORLD_SLICE_2026-12-06.md`, `docs/ROADMAP.md`, and `docs/WORLD-001_PLAYABLE_PLANET_CAMPAIGN_2026-12-14.md`.

### 2. Freshly verified repository identity

At the start of this checkpoint:
- Repository: `Jozzpoly/planet-matter-lab`; default and sole branch: `main`.
- Live documentation HEAD: `31924ff19091dcf5497857c057473855995a49ab`, message `docs(pml): record CAVE-scale A0 enclosure counterexample`.
- Executable source checkpoint: `c62efcabb7c5bde26604540678dc0c738541bde4`.
- Test checkpoint: `c8a179c51cb11d135986bbf16b2578bac5258630`.
- `pml-build.json` confirms those source/test pointers. Documentation-only commits can move HEAD without changing either executable checkpoint; every new run must resolve live HEAD and re-read the manifests.
- The current GPT environment has remote GitHub source access, but no verified PML local checkout/package execution path. No native test, package gate, browser Play, deployment or Owner acceptance was performed in this work unit.

Exact useful source identities on canonical main:
- `src/planetViewer.js`: blob `3a367a63d1120d097dc9b715f859d5d74227baa8`.
- `src/core/world/GravityAlignedCapsuleMotor.js`: `c835659fa281701a9e32c93adf4ff31388dc0ff7`.
- `src/render/GravityAlignedPawnController.js`: `63287f3183bfa8faa6eae920c2068c45f69c0967`.
- `src/render/GravityAlignedPawnDiagnostics.js`: `450568999de0fb639230c2f43f2e9f560e8ef25c`.
- `src/core/world/createTrilinearStaticShapeQuery.js`: `15a6939d089e247f46334c9f40fff685572d77fe`.
- `src/core/world/createTrilinearSweptCapsuleQuery.js`: `a85f87e46e441a351f93ab8d02ea99b6ed0af6ea`.
- `src/core/world/createTrilinearWorldQuery.js`: `7245954f9ba32c9e935af1974031653c36320db9`.
- `src/core/geometry/CaveWalkablePlanetTruth.js`: `ec31a033ca89c857d55d0be15934abf0bf125af7`.
- `src/core/world/CavePlanetSpecimen.js`: `874c038aedcb19c33777f56e23442e3f4d92a6da`.

### 3. Current product reality — do not overstate it

- The standard Planet Viewer still has the older `createPlanetaryPawn/stepPlanetaryPawn` path. It samples the grid directly and uses approximate field-gradient/offset logic; it is not the finite-body planetary Play foundation.
- The `walkable-planetary-ramp-v2` profile has K6 source wiring: `GravityAlignedCapsuleMotor` → `GravityAlignedPawnController` → the existing viewport adapter. Camera-relative input and readouts for grounded fraction, support transitions, local support-normal gap and controller-step cost are present.
- This remains an experimental Viewer preview. No exact-current-build browser Play or Owner acceptance is recorded. Surface bond/snap remains OFF in canonical main. `CaveWalkingMotor` remains intact for the separate `walkable-room-v1` profile.
- The ramp is a demanding fixture, not the final planet or a complete natural cave. Its current geometry uses a host sphere radius 10, chamber distance 6.6, a normalized radial direction defaulting to [3,2,6], a 65-point planetary-ascent passage over 4.8 radians, passage radius 1.15 and a smooth implicit composition. The truth function itself does not define gravity.
- The stored specimen defaults to halfExtent 13, resolution 67 and cell size 26/67 wu; grid offsets are constrained to ±0.49 cell. The CAVE-scale A0 case uses phase [0.25,-0.2,0.15].
- The GravityAligned capsule defaults to radius 0.22, half-segment length 0.68 and a 0.1 wu support probe. It is a deterministic kinematic motor, not a general rigid-body/friction solver.

### 4. The most important current blocker: A0 spatial-query enclosure

Canonical `createTrilinearStaticShapeQuery.js` still defaults to `maxDepth=9`. The ramp profile opts into depth 14 locally; this is not a global promotion. The swept-capsule query uses its own subdivision and a finite cover-query budget. The local interval arithmetic in `trilinearSubboxBounds.js` outward-rounds the field range once a local fraction box is supplied, but the complete chain that constructs and maps the queried shape into those local boxes has not been independently certified.

Two negative controls are committed in `tests/trilinear-static-shape-coordinate-enclosure-negative-control.test.js`, blob `828f459caeae547e79824b5f464e2ba8d31e7911`, test checkpoint `c8a179c51cb11d135986bbf16b2578bac5258630`:
1. A generic translated sphere near 2^52 whose positive AABB cap is lost to Float64 rounding.
2. A synthetic CAVE-scale trilinear field on the actual ramp lattice and an exercised offset phase. A continuous negative cap about 2.2e-17 wu wide lies inside a swept-cover-sized sphere, while source-mirroring predicts strict-positive CLEAR.

Both tests are committed but **not natively executed**. The CAVE-scale case is synthetic: it does not prove that the authored ramp's actual field or spawn/route contains the same sign arrangement, nor that an Owner-visible collision failure occurs. It does invalidate an unconditional generic continuous-shape CLEAR claim. A one-`nextUp` scratch diagnostic makes this sub-box unresolved, but is only a repair hint, not a complete certificate.

Do not patch with an arbitrary epsilon. Close the issue either by (a) outward interval propagation through shape AABB construction, world-to-cell transform, cell addressing, local fractions and swept-cover construction, or (b) a clearly specified and validated numeric domain with fail-closed rejection outside it. Preserve `rangeBoundReview=author-derived-unreviewed` until the proof is independently reviewed.

### 5. Separate blocker: stable locomotion, not just reachability

Muse's earlier headless-controller measurements reported a strong OFF/ON contact improvement (route grounded fraction 62.1%→99.9%, support transitions 385→1; exterior 92.2%→100%, transitions 80→0), at roughly 2.2× controller-step p50 cost. Those figures are Muse-reported headless results, not GPT-reproduced browser or Owner-feel evidence. The candidate motor/test blobs remain unavailable as canonical Git objects and the candidate is not in main.

The prior independent source review found two unresolved candidate questions: the snap/correction branch did not cover a clear primary sweep subsequently classified as supported, and the proposed correction/gap logic used gravity-up rather than the measured local support normal. No trigger-count split or full adversarial matrix closed those questions. Do not import the candidate from prose or let its A/B result stand in for stable curved-surface walking.

Treat these as two distinct gates:
- **Query authority:** can the complete finite shape/swept body be classified conservatively?
- **Contact/motor:** does movement adhere to real curvature, stop and brake predictably, turn, jump/land and maintain stable support without drift, hovering, snapping to walls or jitter?

Start the surface-adherence comparison against an analytic sphere independently of the cave ramp. The cave route alone cannot validate exterior planetary walking.

### 6. Material work remains real, but must not displace Presence

Issue #22 / MAT-001 holds the reference lane. MCC-001 has an exact rational `BigInt` reference and several genuinely different formulations, including a committed box-spline path for source/remainder first and second moments. The newest additions are committed, but not run through the current native package gate. The fixture is a bounded kinematic reference, not a production extractor. The current `OwnershipLedger` is aggregate batch accounting, not spatial custody authority. There is no accepted production cut/lift/place path, safe spatial transfer, or durable edited-world save/reload.

Keep independent material reference work alive when it can falsify a real decision. Do not build a universal Matter framework or start production material mutation before spatial correctness, custody/recovery and shared world revision are credible.

### 7. Collaboration and long-horizon context

- Owner: vision, taste, prioritization and product acceptance. Do not make the Owner a routine code/research courier or use their time to debug an artifact agents can still reject.
- Muse: physics/query/contact implementation, native execution, route telemetry and hostile verification. Do not edit the same motor/query algorithms in parallel.
- This GPT line: product/Viewer integration, camera/input semantics, browser Play/Inspect when an exact runtime is available, source/provenance audit and adversarial review of Muse artifacts.
- The second Browser/GPT line is independent; its private conversation was not accessible from this line. Do not bypass that boundary. Share exact evidence through Issues #21 (Presence/WORLD-001) and #22 (Material/MAT-001), so neither line depends on the Owner relaying private context.
- Muse's currently visible Browser tab also contained a separate “Library of Organs” campaign (six reported transplants: hull flood-fill, truss collapse, tensor fields, plank/forge, underground arch/gas and sensory FDTD/SOR; further repository archaeology was shown as active). Treat this as a possible future donor library, not proof of PML integration and not a reason to interrupt the playable-planet campaign. Any agent-reported transplant still needs fetchable artifacts and a consumer-side test before adoption.
- Longer sequence: trustworthy presence → spatial matter operation → custody/movement/construction → one committed persistent world → an enjoyable emergent planetary loop → measured growth of materials/geology/environment/tools → selected proven PML capabilities exposed to Jaskinia. Jaskinia is a later medium/host, not a reason to merge projects now. FrameMatter convergence remains deferred until PML is genuinely playable and at least primitively enjoyable.

### 8. Next decisive operations on resume

1. **Resolve new evidence first.** Re-read live main, `pml-build.json`, `agent-capabilities.json`, the newest Issue #21/#22 comments, and the current Muse handoff. In Issue #21, the newest A0 diagnostic at this checkpoint is comment `7724875712`; no later Muse-native A0 reproduction was visible in the retrieved issue thread. Treat the Muse Browser conversation as a separate channel, not a substitute for exact repository artifacts.
2. **Close the actual-ramp question.** Independently sample the authored `CaveWalkablePlanetTruth` and the stored Float64 specimen around real ramp spawn and representative capsule route poses. Measure analytic truth versus stored trilinear values, distance to zero crossings, local cell phase, orientation and margins to the A0 sub-box boundaries. Distinguish the authored field from the synthetic counterexample. Do this before proposing a query-engine patch.
3. **Get an exact native reproduction.** Muse should run the committed A0 JavaScript tests against the exact named main source/test identity, then the current package tests/check/build where available, publishing Node version, commit, exact failing test names/stacks, elapsed time and exit codes. A passing negative-control test means “defect reproduced”, not subsystem accepted. Do not transfer an old 556/561 or other candidate result to current main.
4. **Keep the motor line separate.** In parallel, require an analytic-sphere exterior test matrix for contact adherence, radial drift, braking/stop, turns, slopes, jump/landing, support-normal versus gravity-up and per-step cost. Preserve negative controls for walls/ceilings, missing support, unresolved queries and the exact 0.1 wu probe boundary. Muse owns physics implementation; this line reviews and does not race it.
5. **Only then converge the vertical slice.** Once query CLEAR semantics and stable exterior contact are independently credible, rerun the same finite body through exterior → natural opening → interior → exterior on one source-bound world, then connect/verify the exact current Viewer build in browser Play/Inspect. Ask for narrow Owner acceptance only after the agent-side adversarial and native gates.
6. Keep MAT-001 alive as a bounded independent lane, but make the first real spatial cut serve the same world and its eventual gameplay. No production mutation or persistence claim until quantity, composition, geometry/topology, lineage, custody, recovery and save/reload are demonstrated.

### 9. New-conversation reading order and evidence boundary

Start with the latest direct Owner message, then `AGENT_ENTRY.md`, `docs/PROJECT_OPERATING_SYSTEM.md`, `docs/ROADMAP.md`, this `docs/ACTIVE_RUN.md`, `docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md`, `docs/CAMPAIGN_ATLAS_2026-12-14.md`, and `docs/WORLD-001_PLAYABLE_PLANET_CAMPAIGN_2026-12-14.md`. Then inspect the exact current source/tests and newest Issue #21/#22 evidence. Use `AI_HANDOFF.md` only for targeted historical recovery; it is a 139 KB historical archive, not the live queue.

Keep facts, Owner observation, measured results, inference, hypothesis and unknown separate. Never claim a native run, browser interaction, deployment, or Owner acceptance that did not occur. The next conversation should continue from the highest-value unresolved question above, not spend its first run retelling this handoff.

---

# PML — Active Run Baton

## Live continuation checkpoint — A0 CAVE-scale synthetic counterexample — 2026-12-15, morning

- **Current main before documentation sync:** c8a179c51cb11d135986bbf16b2578bac5258630; sole branch main. Runtime source remains c62efcabb7c5bde26604540678dc0c738541bde4.
- **Test artifact:** tests/trilinear-static-shape-coordinate-enclosure-negative-control.test.js, blob 828f459caeae547e79824b5f464e2ba8d31e7911, commit c8a179c51cb11d135986bbf16b2578bac5258630; it now contains two negative controls. Both remain committed-not-native-executed.
- **Generic case:** centre 2^52, radius 0.5; upper sphere AABB endpoint rounds to centre; an exact continuous interior point has field value -1 while source-mirroring predicts a strict-positive CLEAR.
- **CAVE-scale synthetic case:** halfExtent 13, 67 cells/axis, cellSize 26/67, phase [0.25,-0.2,0.15], sphere centre (0, 8.606100202400377, 0), radius 0.22 + 1.36/(2*31) ≈0.24193548. This radius corresponds to the conservative sphere cover of a 1.36 wu capsule segment split into 31 equal pieces. The stored field varies linearly only along the offset Y axis. The exact continuous upper sphere bound maps to local fraction ≈0.5007073453915408, but the query's rounded sub-box maximum is ≈0.5007073453915348. The stored zero crossing lies between them. The exact rational point halfway between root and sphere bound lies inside the sphere, with a negative interpolant; the negative cap width is about 2.2e-17 wu, narrower than one Float64 ULP at that world coordinate.
- **Source-mirroring prediction:** 64 cells visited, 56 pruned, 8 certified, no negative witness, no unresolved; the static query returns CLEAR. The bound at the last intersecting cell remains strictly positive by only about 3.3e-16 after the current range guard. This is a continuous-world coverage counterexample at ordinary CAVE numeric scale, but with a sub-ULP negative cap.
- **Scope limit:** this is a synthetic valid stored trilinear field on the CAVE ramp lattice and an exercised grid phase, not the authored ramp's actual sampled field. It disproves a blanket generic static-query guarantee at ordinary coordinate scales; it does not yet show that the real ramp spawn/route has this exact local sign configuration or that a user-visible collision failure occurs.
- **Decision:** keep rangeBoundReview = author-derived-unreviewed; no unconditional CLEAR authority. Ask Muse to run the committed JavaScript tests natively and inspect actual ramp field/poses. Resolve either via a validated finite numeric domain and fail-closed guards, or full outward interval propagation through shape bounds, world/cell transforms and swept cover construction. Do not patch by arbitrary epsilon.
- **Execution boundary:** committed source tests and independent Python exact-rational/Float64 simulation only. No native Node execution, full package gate, browser Play or Owner acceptance in this work unit.


## Live continuation checkpoint — A0 coordinate-enclosure negative control — 2026-12-14, evening

- Current main before this documentation update: 16e19c4f84293968a54f09969ad9854401b38b64; sole branch main. Runtime source remains c62efcabb7c5bde26604540678dc0c738541bde4; latest test checkpoint is a231aca56f338fe6080759a71464ee51e3ab587c.
- New test-only artifact: tests/trilinear-static-shape-coordinate-enclosure-negative-control.test.js, blob 7d49c1b533b76e88474ccd6e449e32fedc3d957f, commit a231aca56f338fe6080759a71464ee51e3ab587c. It deliberately reproduces an unsafe current behavior; a passing execution would mean the negative control has reproduced the defect, not product acceptance.
- Counterexample: grid resolution 4, cell size 64, offset fractions 2^46 per axis; sphere center 2^52 per axis, radius 0.5; field f(x)=1-8(x-2^52). Binary64 rounds center + radius back to center. The field values along X are 1025, 513, 1, -511, -1023. The continuous interior point at local offset +1/4 wu lies 1/256 into the next cell and has exact interpolant 1 + (-512)/256 = -1, while its distance from the sphere centre is 1/4 < 0.5.
- Why the source can certify the rest: insideRadius = max(0, radius - 32*EPSILON*maxAbs(center)) becomes zero at this scale. The positive-side AABB endpoint is lost. Adjacent +64 wu cells are pruned because the world-coordinate-scaled distance error is about 16 wu, less than their 64 wu separation. Cells intersecting the surviving AABB cover only the positive centre-side part; their lower ranges remain strictly positive. Source analysis therefore predicts a clear result despite the negative continuous interior point.
- Evidence boundary: Python exact-binary64/rational scratch analysis verified the endpoint rounding, world/cell coordinates, local fraction 1/256 and exact interpolant -1. The committed JS negative-control test was not run with native Node or any full package gate in this session. This counterexample targets the general continuous-geometry contract; it does not establish that the normal CAVE ramp coordinate range reaches this scale.
- Decision: no unconditional CLEAR coverage claim. Either the query must outward-bound the full geometric mapping and fail closed at unsafe coordinate/radius conditioning, or the API must explicitly enforce a validated safe domain and reject outside it. Do not repair by simply inflating a fixed EPSILON without scale analysis.
- Next decisive action: Muse to reproduce the committed test on exact main, then propose/falsify a scale-aware fail-closed guard or interval mapping. Keep A0 coverage independent from the surface-bond path. Only after the fix should we rerun the entire test/check/build gate and then measure CAVE-specific coordinates/browser behavior.


**Status:** WORLD-001 remains unaccepted as a playable product. K6 is source-wired into the planetary-ramp Viewer, but no current-build browser Play or Owner observation exists. Muse reports a promising headless-controller bond OFF/ON A/B: grounded rises from 62.1% to 99.9% on the route and 92.2% to 100% on the exterior, while step p50 rises from roughly 17 ms to 36–39 ms. The candidate remains local/uncommitted and surface bond stays OFF in canonical main. GPT's source review found that its snap branch does not run after a clear sweep and corrects along gravity-up rather than the measured support normal; these are open adversarial cases, not yet falsified product behaviour. The canonical static-query default remains depth 9, with depth 14 local to the ramp preview; the full spatial CLEAR proof and stable-contact gate remain open. B/Material now has three earlier exact-rational volume/boundedness cross-checks plus a committed independent box-spline first/second-moment source-remainder test; it remains unexecuted natively and no production spatial cutter, safe custody operation or durable edit exists.
**Updated:** 2026-12-14 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`

## Live continuation checkpoint — MCC-001 independent remainder moments — 2026-12-14, evening

- **Live main at start of this work unit:** `34ee0895dfe0b602259a9c77f72512a6ad8a7a9f`; sole branch `main`. Runtime source is still `c62efcabb7c5bde26604540678dc0c738541bde4`; current test file checkpoint is `34ee0895dfe0b602259a9c77f72512a6ad8a7a9f`.
- **New test:** commit `34ee0895dfe0b602259a9c77f72512a6ad8a7a9f`, test blob `3daa0e508fa3ad6f7a8629401f3b402132e8da35`, in `tests/mcc-001-reference-oracle.test.js`. Added one test: `MCC-001 source remainder matches independent exact box-spline first and second moments`. The current file has 16 `test()` registrations; the historical 12-case V8 execution receipt remains scoped to its older source commit and does not cover the later additions.
- **Parallel agent line:** the Owner has launched a second Browser/GPT line on the broader PML topic. Its private ChatGPT conversation could not be read from this session because the browser host denied access; no findings are inferred from it and no workaround was attempted. This PML line remains independent and continues from canonical source/docs. Shared coordination is through Issue #21 (Presence/physics) and Issue #22 (Material reference): publish exact source/test identities, counterexamples and decisions there. Muse owns physics implementation/native execution; this GPT line owns Viewer/product integration and independent review; the additional Browser line can select an orthogonal falsifier without waiting for either private chat.
- **Independent formulation:** exact inclusion/exclusion integrates monomials through degree two over clipped boxes in source and cutter-local coordinates. It computes source A/B, extracted A, the y=3 source-boundary cap (proven wholly material B), extracted B by full cutter minus A minus cap, and both material remainders by source minus extract. It then compares volume, all 3 first-moment components and all 9 second-moment components for source A/B, extract A/B and remainder A/B against the existing vertex/face oracle. The formula path does not call vertex enumeration, face reconstruction, triangulation or `remainderPieces()`.
- **Exact scalar identities reproduced by the independent formula:** extracted A `2338319/821100`; extracted B `1470029497/472953600`; B-only exterior cap `79507/864000`; remainder A `7817275609/52550400`; remainder B `8817354739/236476800`. Density-weighted extracted total mass is `17024565199/945907200`.
- **Cross-domain consistency check:** combining independent extracted A/B raw moments with densities 5/2 and 7/2 reproduces centre of mass `(0.252723653572, 1.857084850422, -0.008194325136)` and the previously recorded inertia tensor to about 1e-12. This is consistent with the earlier vertex-based reference design values.
- **Scratch-check boundary:** the closed-form formula prototype was exercised separately with Python `Fraction`: a unit simplex returns exact volume/moments (1/6; first moments 1/24; second diagonal 1/60 and off-diagonal 1/120), and the fixture scalar identities match. A separate 1,000,000-sample cutter Monte Carlo sanity check is directionally consistent. These are mathematical scratch checks, not execution of the committed JavaScript test or native Node.
- **Important correction during review:** the first authored test draft had an omitted box-axis length in the full-source first-moment calculation. It was corrected before this checkpoint in commit `34ee0895dfe0b602259a9c77f72512a6ad8a7a9f`; the current file uses V*L_i/2. The earlier draft commit `f27ac087fadfa733da1f12d3b8a8ba496c3f3896` is superseded by this correction.
- **Decision:** this is a stronger independent reference for source remainder moments, not a production cutter, not a topology engine and not a custody implementation. Keep MCC-001 as a bounded falsifier; do not infer a universal matter representation from it. The material oracle remains partly dependent on its own shared feasibility/vertex/face kernel, but this new box-spline moment path challenges the source/extract/remainder moments independently of that kernel.
- **Execution boundary:** committed test only; no native `node --test`, `npm test`, `npm run check` or `npm run build` on this checkpoint. No production matter source was changed.
- **Next decisive operation:** run the exact full package gate on the current main/test checkpoints, then ask a second reviewer (Muse) to attack the box-spline moment derivation and the source-boundary cap classification. Preserve a counterexample if one appears. Continue the separate negative controls for aggregate composition and concurrent custody recovery; no production spatial mutation until reference, custody and persistence contracts are independently valid.

## Live continuation checkpoint — K6/A1 post-A/B review — 2026-12-14, 20:xx UTC

- **Live main at start of this work unit:** `e20996031f9d0d4917a98be024b7a0222b33fba1`; one canonical branch, `main`. No later source commit was present when this checkpoint was prepared.
- **New Muse evidence:** the K4 diff and movement-step report are in [Issue #21 comment 7711776877](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7711776877); K6 verification and the headless-controller OFF/ON comparison are in [comment 7712221787](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7712221787). These are Owner-forwarded Muse reports, not a GPT-reproduced run.
- **OFF/ON result, same headless controller/query/spawn/input according to Muse:** route, OFF → ON: grounded 62.1% → 99.9%; support transitions 385 → 1; measured local normal-gap p50/p95 0.0945/0.0997 → 0.0557/0.0600 wu; step p50/p95/max 17.2/20.1/63.3 → 38.5/45.5/74.8 ms. Exterior run, OFF → ON: grounded 92.2% → 100%; transitions 80 → 0; gap 0.0993/0.0999 → 0.0600/0.0600 wu; step p50/p95/max 16.7/18.8/63.0 → 35.6/41.1/64.0 ms. No unresolved results were reported. This strongly supports that the candidate changes support continuity, but it does not demonstrate browser frame-time or Owner feel. It also incurs about 2.2× step p50 cost.
- **Native package receipt reported by Muse:** on base `e209960` plus local bond candidate, `npm test` 556/561 PASS, 5 FAIL over 326 s; `npm run check` PASS (279 modules); `npm run build` PASS. Four reported failures are attributed by Muse to physics fixtures that still invoke the canonical depth-9 query; one is a stale capability-map assertion. Exact names/output for all four physics failures were not included in the report. This is not a green package gate and was not independently reproduced here.
- **Administrative mismatch isolated:** `tests/agent-capabilities.test.js` asserts `map.buildProvenance.validationStatus === 'pending-after-build-artifact-fix'`, while `agent-capabilities.json` currently records `pending-native-and-browser-verification`. The assertion is updated in this checkpoint to match the live map. This is a source-consistency correction only; it is not claimed to have been executed natively.
- **Independent K4 source review:** [GPT review in Issue #21 comment 7712149226](https://github.com/Jozzpoly/planet-matter-lab/issues/21#issuecomment-7712149226) identified two open points in the published diff: (1) snap is only attempted on the blocked-sweep/support-witness path; a clear sweep that is then classified supported by the gravity ray receives no positional correction; (2) candidate gap and correction are computed along gravity-up, not the local support normal used by the K6 diagnostic. The A/B report did not publish snap-trigger/application counts or the requested clear-sweep, 45-degree slope and curvature falsifiers.
- **Artifact availability:** candidate motor blob `730609cdb8a6bbb1f3180bfc25a8e91e069f838e` and test blob `a6abb6195af3e613f8af559a6d83c0af0025959a` remain unfetchable from the canonical Git object database (404). The motor diff is visible inline in Issue #21, but the complete bond-test source is not. Do not copy the candidate into main from prose alone.
- **Decision:** retain K6 Presence with bond OFF. Treat bond A as a strong experimental candidate, not an accepted contact solution. Do not land the toggle yet; first obtain fetchable exact source and tests, account for the two review findings with targeted counterexamples/telemetry, and get a source-bound current-main package gate. Keep global depth 9 and ramp-only local depth 14 until the independent world-space CLEAR proof is closed. Keep CaveWalkingMotor unchanged.
- **Product boundary:** current K6 Viewer code and telemetry are source-present only. No target-browser render, keyboard Play, continuous exterior/interior route, browser frame-cost result or Owner acceptance is claimed. Muse's OFF/ON run used a headless controller path, not the Viewer.
- **Next decisive work:** Muse to publish fetchable candidate/test objects, exact names and logs for the five native failures, snap trigger counts split by primary sweep status, and 45-degree slope/analytic-curvature comparisons with identical true normal-gap starts. GPT continues the independent Viewer/runtime path and reviews the resulting artifact; no parallel motor implementation.
- **Material lane remains parallel:** MCC-001 has three exact-rational cross-checks but no native package receipt and no production spatial cutter/custody. Do not start a universal matter implementation until a bounded operation can be independently validated.
- **Execution boundary:** this work unit used remote GitHub reads, source review, one targeted test-contract correction and documentation updates. No local PML checkout, native Node execution, browser/CDP Play, deployment, Actions or Owner product test was performed.


## Live continuation checkpoint — K6 Viewer seam — 2026-12-14, evening

- **Live main before this baton update:** `92e8a5fc233d93a4e8e0bac6c7c0de4b674ed402`; sole branch remains `main`.
- **Source/test identity:** runtime source checkpoint `c62efcabb7c5bde26604540678dc0c738541bde4`; latest test checkpoint `953e3be8ed5bba28ae278e597c5d61a4c11f2b66`. `pml-build.json` and `agent-capabilities.json` are synchronized. No current native execution or browser receipt is attached to these checkpoints.
- **K5 finding confirmed in source:** `planetViewer.js` previously connected only `CaveWalkingMotor` for `walkable-room-v1`; the gravity motor/adapter were otherwise unused in the Viewer. The shared `PlanetVolumeViewport` already exposes its live camera basis and accepts the one-way pawn contract, so a separate bridge was justified without changing the motor algorithm.
- **K6 source integration now committed:** `GravityAlignedPawnController.js` (motor create/step + existing adapter + viewport camera/pawn publication), `GravityAlignedPawnDiagnostics.js` (local support-normal gap from the lower capsule-axis endpoint, separate from the gravity-foot ray), and a profile-gated Presence loop in `src/planetViewer.js`. The `walkable-planetary-ramp-v2` profile now exposes the Presence controls; its direct route is `?world=CAVE-001&profile=walkable-planetary-ramp-v2&view=entrance&mode=field`. The route opts into `staticShapeMaxDepth:14` locally for this experimental profile only. The canonical static-query default stays depth9; other CAVE/Planet profiles are unchanged.
- **Viewer telemetry implemented, not yet observed:** controller step timing includes camera-basis mapping, motor/query work and `viewport.setPawnState` publication. A separate local tangent-plane gap query reports the classified support-normal gap and its own probe cost. The UI also reports grounded fraction and support transitions for the current run. This is distinct from the old gravity-foot-ray distance. The browser has not yet been run on this source checkpoint, so no frame-time, stability or product result is claimed.
- **Surface bond status:** canonical `GravityAlignedCapsuleMotor.js` still has no `surfaceBond` snap option. Muse's K2 report (Issue #21 comment `7711151734`) reports a local opt-in snap candidate, 551/551 tests, 275 check modules and build PASS, plus a separate K1 route at 100% grounded. The reported candidate source/test are not in GitHub main and their cited blobs are not fetchable. Do not manufacture a bond toggle or copy the algorithm from prose. This preview is explicitly **bond OFF**; once Muse publishes exact candidate files, attack them and compare off/on on the same initial pose and deterministic route.
- **Static depth and coverage:** d14's raw 636-query report remains strong static-clearance evidence (Issue #21 comment `7701125497`), but candidate artifacts are still not reviewable. The 19.1 ms median / 24.2 ms p95 / 27 ms maximum query times are Muse's Node measurements, not browser results. The ramp preview intentionally uses the candidate depth locally for the integrated test; the complete AABB/world-to-cell outward coverage proof is still open, as is the cost of the full swept step.
- **Presence remains unaccepted:** the Viewer source now has a route to the GravityAligned motor, but this is not yet an observed playable world. No browser/CDP session, target-browser interaction, continuous exterior-to-interior route, Owner test or acceptance has occurred. The legacy `CaveWalkingMotor` remains intact for the room profile; do not remove or silently replace it.
- **B / Material:** MCC-001's three new reference cross-checks remain at test checkpoint `202fd49`: exact positive-span boundedness, independent local-box simplex total extraction volume and independent material A/B box-spline volumes. They are still not native-executed. Aggregate `OwnershipLedger` remains unsuitable for production spatial custody.
- **Shared agent channel:** Muse's K2 report is recorded in Issue #21 comment `7711151734`; GPT's K6 source integration is now committed. Ask Muse for the fetchable exact snap source/test, same-route on/off telemetry, and the K4 package artifact; do not repeat already supplied d14 matrix requests. The K4 packet's approval card remains pending; do not ask Owner to relay or reapprove it.
- **Commons cross-check:** remote `Jozz-Commons/main` resolves to `0201ce49e2a0a944d610e20bd6f903148b2682cf`, not `838c14ff`; GitHub compare reports the two histories as diverged (101 ahead / 102 behind). Treat Muse's local Commons clone as a separate lineage until its exact ref is identified. No Commons write was made.
- **Execution boundary:** remote GitHub source/test/document writes only. No local PML checkout/.git; no current native `npm test`, `npm run check`, `npm run build`; no browser/CDP Play, deployment or Actions run. The new tests are committed but unexecuted here. Owner acceptance remains absent.
- **Next decisive operations:** (1) get Muse's exact snap source/test blobs and K4 package output into shared GitHub/Issue; (2) adversarially review snap's one-sided correction, second swept certificate and the exact-probe boundary; (3) run the ramp URL in the target browser and measure the actual controller-step, normal-gap probe, grounded fraction and transition rate; (4) compare bond OFF/ON under identical spawn and route only after both source paths are exact; (5) preserve the A0 world-space coverage proof and B custody/oracle gates. No global depth14 promotion and no Play acceptance until these close.

## Live continuation checkpoint — 2026-12-14

- **Live repository:** `main` HEAD before this baton update: `577abf9779fcde71c5fab6c2b64b6656dca5cc4e`; it remains the sole branch. No production source behavior changed during this GPT work unit.
- **Exact provenance:** runtime source checkpoint `f4fa47ad7f114931b8a52242f8d17a2817ba44a7`; test checkpoint `202fd49e0c1c089ab6d6f846640a83bf04ba460b`. `pml-build.json` and `agent-capabilities.json` now agree on the source/test identities. Active docs and campaign atlas were refreshed to the same evidence.
- **A / d14 evidence (Muse report forwarded by Owner):** Issue #21 comment `7701125497` contains base commit `bd8fdf6`, candidate blob SHAs and the raw 636-row CSV. The base is an ancestor of current main; the source file at that base is the same depth-9 blob as main. The report's 102 ramp queries at depth14 are 102/102 CLEAR across six sets (17/17 each), with penetrating/outside-domain negatives intact, zero budget exhaustion, and worst-case 3,325/50,000 visited sub-boxes. Muse reports 540/540 tests, 274 check modules and build PASS on base + a local one-line depth-14 candidate (Node 24.22.1). This is strong static-clearance candidate evidence, **not an independently reproduced current-main package receipt**: the exact candidate source/test blobs remain unavailable from GitHub, and the gate predates test checkpoint `202fd49`.
- **A / performance and physical gaps:** the supplied Node CSV has 102 d14 query latencies: median 19.1 ms, p90 23.0 ms, p95 24.2 ms, max 27.0 ms; 79/102 (77.5%) exceed 16.67 ms and 41/102 exceed 20 ms. This is a Node measurement, not a browser frame capture. One static query may already exceed a 16.7 ms 60 Hz frame budget; swept-path cost and browser/target runtime remain unmeasured (Issue #21 comment `7701759223`). Keep main at depth9 and do not wire Play yet. The full `CLEAR` proof is still open: shape AABB endpoints and world-to-cell/local-fraction transforms lack an end-to-end outward enclosure proof (`rangeBoundReview: author-derived-unreviewed`). This is a proof gap, not a demonstrated false-CLEAR. The motor still accepts clear candidate translation without capsule-normal contact correction and obtains support through a gravity-aligned foot ray. Muse's 819-step clean exterior run reports 97.6% grounded / 30 transitions; the reconstructed 837-step ramp run 63.6% / 384 transitions; post-exit 91.7% / 90 transitions. Diagnostic foot-ray gap p50 is near 0.1 probe on ramp and exit. The original 812-step steering script was lost; reconstructed steering is not a reproduction. Viewer still uses legacy `CaveWalkingMotor`; `GravityAlignedCapsuleMotor` and adapter are not connected. WORLD-001 is not Play.
- **B / material reference:** test checkpoint `202fd49` adds three test-only exact-rational challenges in `tests/mcc-001-reference-oracle.test.js`: (1) positive-span boundedness compared with the pairwise-cross-product criterion over adversarial fixtures and 512 deterministic normal sets; (2) total extracted volume independently by cutter-box minus corner-simplex clipping, `1029193/172800`; (3) separate material A/B volumes by cutter-local box-spline integration, `2338319/821100` and `1470029497/472953600`, including proof that the planetary boundary cap lies entirely in B. V8 scratch replays agree exactly; these committed tests have **not** been run with native Node or the full package. They do not independently validate the complete source remainder geometry, all interface/topology assumptions, moments/centroid/inertia or the full oracle because feasibility/vertex/face reconstruction are still shared.
- **B / custody:** `OwnershipLedger` remains an aggregate donor/negative control only: partial heterogeneous transfer misassigns local composition, and concurrent recovery can overwrite another prepared transfer. No spatial extraction, movement/placement, durable custody or save/reload exists. Do not start production mutation from that ledger.
- **Shared agent channel:** Muse's A evidence is Owner-forwarded in Issue #21 comment `7701125497`; GPT's correction/candidate review and requests are in `7701517647`. Issue #22 has GPT's three checks and independent attack request in comments `7701259257`, `7701398844` and `7701714342`. No direct Muse-authored GitHub reply is visible on either issue at this checkpoint; the 13:50 A report is an Owner-posted excerpt attributed to Muse, not a direct Muse issue comment. B's independent Muse review remains outstanding.
- **Execution boundary:** this work unit used remote GitHub reads and expected-SHA writes, plus exact-rational V8 scratch calculations. No PML checkout or `.git` exists in this runtime. No current native `npm test`, `npm run check`, `npm run build`, browser/CDP Play, deployment or Actions run was executed by GPT. No Owner product acceptance is claimed.
- **Next decisive operations:** (A) obtain fetchable d14 source/test artifacts; run the exact current-main test checkpoint `202fd49` with that candidate; close or bound outward AABB/world-to-cell coverage; profile static+swept query cost in browser; perform the bounded same-initial-normal-gap capsule-contact experiment with a second revision-bound sweep. (B) continue adversarial review of the material-plane box-spline derivation, then independently challenge source remainder/moments/topology and custody semantics. Muse owns physics implementation; GPT must not modify the same motor algorithm in parallel. Do not start production Matter/Custody until the reference and operation contracts are genuinely independently validated.

ontinuation checkpoint — 2026-12-14 (before MCC-001 positive-span cross-check)

- `main` HEAD immediately before this documentation update: `668500a5c894778a927a942bae63ef9df01d2db0`; this update is documentation-only. The sole branch ref remains `main`.
- Executable runtime source checkpoint: `f4fa47ad7f114931b8a52242f8d17a2817ba44a7`; contract-test checkpoint: `6555c015362b88ac9dd8c233c028eaa0e391593d`. `pml-build.json` and `agent-capabilities.json` remain synchronized to these distinct identities.
- Viewer reality: branch provenance now comes from built HTML metadata in both runtime modes. CAVE still uses legacy `CaveWalkingMotor`; `GravityAlignedCapsuleMotor` and `GravityAlignedPawnAdapter` are not wired into the Viewer; ramp-v2 is Inspect-only.
- Four earlier administrative test failures were traced to stale branch/checkpoint/CAVE Inspect/Workbench contracts and corrected in commits `6555c01`, `1776bfc`, and `da92883`. Static checks found 77/77 Inspect and 22/22 Workbench includes satisfied; these were not executed as Node tests in this environment.
- Muse's 13:01 UTC d14 report (Issue #21 comment `7699734671`) reports 17/17 poses in all six orientation/phase sets, 636 queries over d9–d14, worst 3,325/50,000 visited sub-boxes and zero budget exhaustion. It separately reports `npm test` 530/534, `npm run check` 272 modules PASS and `npm run build` PASS. This is a distinct d14 receipt, not the earlier d13 result, but remains Muse-reported and not independently reproduced.
- The d14 candidate is not reviewable in the repository: its cited source/test blob SHAs return 404, its candidate test file is absent from `main`, and no base commit SHA/raw CSV/JSON/script is published. `createTrilinearStaticShapeQuery.js` on canonical `main` still uses `maxDepth=9`. GPT's review and exact artifact requests are in Issue #21 comment `7700315313`.
- The four reported d14 package failures match prior branch/checkpoint/CAVE Inspect/Workbench contract assertions, but the omitted base SHA means it is unknown whether Muse's package run included the corrected test checkpoint `6555c01`. A fresh package run on the current-main test identity remains required.
- The independent world-space CLEAR proof remains open. Review found a concrete source-derived false-CLEAR counterexample: at world coordinate 2^52, a radius-0.5 sphere's upper AABB endpoint rounds to its centre, the inside-witness margin collapses to zero, and neighboring cells can be pruned even though the continuous trilinear interpolant is -1 at an interior point. Test-only negative control: tests/trilinear-static-shape-coordinate-enclosure-negative-control.test.js, commit a231aca56f338fe6080759a71464ee51e3ab587c; committed but not native-executed. This disproves an unconditional complete-coverage claim for arbitrary finite coordinates; it does not yet show that the CAVE ramp's bounded coordinate range encounters the case. rangeBoundReview remains author-derived-unreviewed.
- Surface telemetry (Muse-reported local candidate): clean stored-field exterior 819 steps, 97.6% grounded, 30 status transitions, diagnostic foot-ray gap min/p50/p90/p95/max 0.0334/0.0813/0.0997/0.0999/0.1014; reconstructed ramp 837 steps, 63.6% grounded, 384 transitions, gap 0.0511/0.0997/0.1011/0.1016/0.1030; post-exit 600 steps, 91.7% grounded, 90 transitions, gap 0.0974/0.0993/0.1000/0.1003/0.1011. These are gravity-foot diagnostic rays, not true Euclidean capsule-normal gaps. The original 812-step ramp steering script was lost; 837-step reconstructed steering is not a reproduction. None of these runs proves stable support.
- Existing CAVE receipts remain distinct: 819 steps / 505 grounded and 812 / 501 grounded, both 64/64 checkpoints. Neither proves stable walking, browser Play or Owner acceptance.
- A bounded, swept, fail-closed contact correction is only a candidate, not an accepted implementation. Muse has been asked to proactively publish the exact d14 artifacts, current-main package results, spatial certificate review and same-initial-gap contact comparisons in Issue #21 comment `7700667373`.
- A cross-campaign execution map now exists at [Campaign Atlas](CAMPAIGN_ATLAS_2026-12-14.md). Campaign A (Presence) remains product priority. Campaign B (Material) may advance its reference/custody review in parallel, tracked in [MAT-001 / Issue #22](https://github.com/Jozzpoly/planet-matter-lab/issues/22); production spatial mutation remains gated by world revision, custody and Presence convergence.
- Material baseline review: `tests/mcc-001-reference-oracle.test.js` has 12 exact cases, historically reported 12/12 in a V8 tool-isolate, not native package execution. Its surface-flux and tetrahedral-fan paths share feasibility, boundedness, vertex enumeration and face reconstruction; the second path independently cross-checks moment integration, not the full geometry oracle. GPT's preliminary review is Issue #22 comment `7700767752`.
- Follow-up boundedness review found no concrete static counterexample to the current pairwise-cross-product criterion. GPT recorded a proof sketch and proposed an independent exact positive-span test (checking ±coordinate axes as non-negative combinations of at most three normals) in Issue #22 comment `7700948110`. This is a proposed falsifier, not executed evidence.
- Material blockers are source-grounded: partial `OwnershipLedger` transfers copy aggregate composition (quantified local-composition error ~3.293910456976 silicate mass units); concurrent prepared transfers hold whole-ledger after-state snapshots, allowing recovery to mark both committed while one fragment is missing. Current ledger is not safe production custody authority. Publication/revision donors also retain a demonstrated FNV-1a 32-bit collision control.
- Muse has explicit proactive requests on both shared lanes: Issue #21 comment `7700667373` (d14 evidence, query certificate, support/contact correction) and Issue #22 comment `7700844947` (independent MCC geometry/custody review). At this checkpoint, neither request has a later Muse response.
- Next continuation should first ingest any new Muse artifacts from both issues, then choose the highest-information source-bound falsifier. Preserve the A/B parallel split: GPT must not edit Muse's physics motor; production material mutation must not start from the current ledger without resolving its negative controls.
- Execution boundary for this GPT work unit: remote GitHub reads and documentation/issue updates only. No local PML checkout/.git; no current native `npm test`, check, build, local browser/CDP Play, deployment or Actions run. No Owner product acceptance is claimed.

This is the sole mutable live baton. Product direction and capability sequence live in [Product Roadmap](ROADMAP.md); stable collaboration and evidence rules live in [Project Operating System](PROJECT_OPERATING_SYSTEM.md).

## Resume rule

When the Owner says **“kontynuuj”**:

1. Read the latest Owner instruction, [Agent Entry](../AGENT_ENTRY.md), [Project Operating System](PROJECT_OPERATING_SYSTEM.md), [Product Roadmap](ROADMAP.md) and this baton.
2. Resolve the live `main` HEAD, parent, changed paths, source/test checkpoints, manifest and exact receipts.
3. Rediscover real checkout/runtime/browser/connector access; do not inherit capabilities from a previous session.
4. Reassess the highest-value operation. The previous next step is a hypothesis, not a binding checklist.
5. Execute, challenge, verify and checkpoint. Never acknowledge only or ask the Owner to repeat known context.

The Owner's latest direct instruction always outranks repository documents.

## Product direction

Game-first, research-supporting: one persistent, globally curved 3D planet with a playable exterior and interior, spatially meaningful volumetric matter, real material operations, exact engineered structures where required, and save/reload continuity. Play and Inspect observe one world identity and committed revision.

The proposed first convergence target is **WORLD-001**: inhabit a continuous exterior/interior region, manipulate one bounded spatial portion of matter, inspect the same committed result and preserve it across reload. This is a strategic proposal, not yet Owner-approved acceptance criteria. See [Product Roadmap](ROADMAP.md).

The Owner's latest instruction makes the immediate product test more explicit: the player must actually walk and maintain support on a curved planetary surface before we count the cave route as a playable planet. The execution campaign and its first curvature falsifier are recorded in [WORLD-001 Playable Planet Campaign](WORLD-001_PLAYABLE_PLANET_CAMPAIGN_2026-12-14.md).

## Repository facts from earlier checkpoints — the live checkpoint above is authoritative

- Canonical branch: `main`; it was the only live branch ref at the latest read.
- Campaign kickoff baseline: `a719c0d94a37f02c4bed4123c63823e154cde234` (documentation-only). Current HEAD and source/test checkpoints are recorded in the Latest continuation checkpoint above; resolve the live ref again before every write.
- Product/physics baseline: `9b8146c651dcd57eaade0854276977cd0a28f092`. GPT's additive adapter/test checkpoint: `fe3e11d529af27d2c537547af2eb254b4c6a10e5`.
- Standalone files: `src/render/GravityAlignedPawnAdapter.js` and `tests/gravity-aligned-pawn-adapter.test.js`. The helper remains unused by `planetViewer.js`; do not treat it as a product runtime change.
- Package: `planet-matter-lab@0.0.16`; required Node: `>=22.12.0`.
- GitHub reports `main` as `protected=false`. No routine branches, force updates, history rewrites or unapproved Actions dispatches.
- Muse's d14 candidate source/test remain local/unfetchable; the base commit and raw 636-row matrix are now in Issue #21 comment `7701125497`. Main still uses depth9; no d14 promotion is represented in production source.

## Checkout and execution reality — this session

**What succeeded**
- Connected GitHub integration reads repository metadata, recursive trees, files/blobs, commits and branch refs. It reports push/admin permission. Use an expected-SHA lease for every repository write; do not infer a local checkout from remote access.
- The live recursive tree before this work contained 446 entries: 414 file blobs and 32 directories.
- Local runtime exists: Node `v22.16.0`, npm `10.9.2`.
- The isolated numerical spike was executed locally from a scratch workspace; this did not create a full PML checkout.

**What did not succeed**
- No PML checkout or `.git` directory exists in the local execution container.
- `git clone` failed because the container could not resolve `github.com`; a direct-IP connection also failed.
- The GitHub fetch connector rejected GitHub archive/zipball URLs, so it could not provide a binary archive to the local filesystem.
- Therefore `npm test`, `npm run check` and `npm run build` have **not** been run against the current tree. Remote blob inspection is not a checkout and is not native execution.

This is a session capability boundary, not a permanent property of GitHub. Do not replay the exact same failed route as though it were a new attempt. Re-test a genuinely different available checkout path if tool capabilities change.

## Finite-body query research notes — historical context

**Historical technical notes, not the current next task.** The current P-line target is the complete CAVE-001 finite-body route in [Issue #21](https://github.com/Jozzpoly/planet-matter-lab/issues/21). Preserve the earlier query-design cautions below, but do not use this section to roll the work back to the previous sequence.

Relevant exact source/test identities at executable checkpoint `2368fd5`:
- `planetaryPresence.js` directly samples the trilinear grid and bypasses the shared World Query's unresolved-gradient contract.
- The motor sets character-up from a field gradient before support, and can use a distant wall gradient while ungrounded; the committed negative controls reproduce both.
- The stored field is piecewise trilinear Float64 and is not guaranteed to be an exact SDF.
- Existing clearance tests use finite route steps and sampled sphere/capsule envelopes; they do not prove continuous volume clearance or swept motion.
- The additive one-sided boundary-normal evidence API preserves incident derivatives but deliberately does not choose support, contact normal, gravity or character-up.

The design is recorded in [Presence v1 finite-body query design](PRESENCE_V1_FINITE_BODY_QUERY.md). The first isolated numerical unit now exists at `src/core/experiments/trilinearSubboxBounds.js`: an outward-rounded range enclosure for an axis-aligned sub-box wholly inside one original trilinear cell. Its focused scratch run passed 6/6 tests, including exact binary-rational checks. A separate experimental `classifySphereAabb()` now supplies conservative `disjoint`, `contained` or `may-overlap` relations using outward-rounded squared-distance intervals; its 7 focused tests include 5,000 randomized exact-rational oracle cases. The combined isolated suite passes 13/13. Neither experiment is integrated into World Query or is a complete body query. Capsule/AABB, complete domain coverage, adaptive cell traversal, actual-CAVE integration, useful unresolved-rate measurements and separate adversarial review remain open. See [the spike report](TRILINEAR_SUBBOX_BOUNDS_SPIKE_2026-12-13.md). Do not jump directly to swept movement or motor work.

**Material:** MCC-001 remains a bounded reference, not a selected architecture. Its exact oracle currently has 12/12 cases in a V8 tool-isolate, not native package validation. The second moment-integration cross-check explicitly shares vertex enumeration and face reconstruction with the primary geometry path; it checks integration independently, not the whole geometry oracle. The perfect-bond and kinematic rigid-body assumptions are fixture scope, not fracture/impact physics. No independent external review has occurred. The aggregate ledger's local-composition and concurrent-recovery defects remain negative controls.

## Historical package gate — earlier separate mainline report

- Muse's 2026-12-14 native package report in Issue #21: `npm test` 531 total, 523 PASS, 8 FAIL; `npm run check` 271 JavaScript modules PASS; `npm run build` PASS.
- Muse's report came from a separate Linux / Node `24.22.1` environment. Do not combine timings or infer one common environment. The eight failing tests remain unresolved; this is not `FULL_NATIVE_PASS`.
- The current ChatGPT execution environment has no full PML checkout. This work unit used a scratch workspace for the isolated adapter tests only; it did not rerun `npm test`, `npm run check` or `npm run build`.
- The previous exact-blob 4/4 repair evidence and the unexecuted `2368fd5` grid-identity regression are historical receipts tied to their own source checkpoints. They do not transfer to later source.
- The earlier Owner 443/443 + 249-module receipt applies only to `980628d`.
- No CAVE Play browser traversal, browser screenshot evidence or Owner acceptance is recorded.

The package gate is therefore partially exercised but not green. Do not repeat old stale-contract claims as if they were newly reproduced; use the eight current failure diagnostics to select the next repair.

## Conversation-recovery boundary

Previous work inspected the accessible PML-related ChatGPT threads and repository sources named in earlier continuity records. It was not a complete account-wide transcript recovery: some threads were context-full/lazy-loaded, the full `Poznanie_perspektywy_AI` attachment was unavailable, Claude research/Code tabs were unreadable, and a readable Gemini tab concerned FrameMatter rather than PML. Do not claim full transcript/attachment recovery.

## Checkpoint format

At the end of a substantial work unit, update only what changed:
- capability/decision served;
- live branch HEAD and source/test checkpoint;
- exact paths/commit identity;
- execution command/runtime/environment and evidence class;
- independent review and unresolved counterexamples;
- Owner observation/acceptance, if any;
- remaining blocker and one next decisive operation.


## Implemented Presence experiment — 2026-12-13

- `src/core/experiments/trilinearSubboxBounds.js`: conservative range enclosure of a trilinear interpolant over one axis-aligned sub-box inside one original cell.
- `tests/trilinear-subbox-bounds.test.js`: 6 focused tests. The exact rational reference uses a weighted-sum formulation independent of the candidate's nested interpolation evaluation.
- Execution: Node `v22.16.0`, `node --test tests/trilinear-subbox-bounds.test.js`, **6/6 PASS** in an isolated scratch workspace. This is not the repository's full package gate.
- No product runtime path, World Query, collision policy, controller or manifest was changed. No actual CAVE specimen was integrated into this test yet.
- Review class: author self-review only. The first implementation defects found during review were corrected; no separate reviewer, browser run or Owner acceptance exists.
- Exact details and mathematical scope: [trilinear sub-box bounds spike](TRILINEAR_SUBBOX_BOUNDS_SPIKE_2026-12-13.md).


## Second Presence numerical unit — sphere/AABB relation

- `src/core/experiments/conservativeSphereAabb.js`: conservative relation for a sphere against an axis-aligned box.
- `tests/conservative-sphere-aabb.test.js`: 7 tests, including 5,000 deterministic randomized cases checked against an independent exact binary-rational distance oracle.
- The result `disjoint` certifies separation; `contained` certifies the entire box is inside the sphere; `may-overlap` explicitly does not claim intersection.
- Execution: Node `v22.16.0`, combined focused command over both experiment tests, **13/13 PASS** in scratch. No full PML package gate.
- Capsule/AABB is now implemented as a third isolated numerical unit; actual stored-CAVE cell traversal, complete domain coverage and measured unresolved rate remain open. No product runtime path changed.


## Third Presence numerical unit — capsule/AABB relation

- `src/core/experiments/conservativeCapsuleAabb.js`: conservative relation for a finite segment swept by a sphere against an axis-aligned box.
- `tests/conservative-capsule-aabb.test.js`: 7 tests, including 1,200 deterministic randomized geometries checked against an independent exact-rational point-to-segment oracle.
- `disjoint` is proved only by a separating axis between the segment and an outward-expanded AABB. This broad phase is intentionally sufficient, not exact.
- `contained` is proved by outward-rounded point-to-segment distance bounds at all eight AABB vertices; convexity of distance to a convex segment extends the bound across the box. Tangency, ambiguous projection and overflow remain `may-overlap`.
- Execution: Node `v22.16.0`, combined focused command over trilinear, sphere/AABB and capsule/AABB tests, **20/20 PASS** in scratch. No full PML package gate.
- No actual CAVE query, Play/Inspect consumer or product collision behaviour has changed. Review remains author self-review; no separate adversarial reviewer or Owner acceptance.
- Next: adaptive per-cell traversal over actual stored `walkable-room-v1`, with complete grid coverage, explicit domain outcomes and unresolved-rate/cost measurements.


## Evening recovery and verification — 2026-12-13

### Exact repository state

- Review HEAD: `f69d17dddbdec97086c48a0483964a071c1832a7`; `main` remains the only live branch.
- Tree at review: 453 entries (421 file blobs, 32 directories).
- Production source/build baseline remains `2368fd55f0fe915f84b8de50ed10bbb10eeba542`, as recorded by `pml-build.json`. The three Presence kernels below are research-only and are not in the product runtime.
- The three committed Presence units are `trilinearSubboxBounds`, `conservativeSphereAabb` and `conservativeCapsuleAabb`; their tests total 20 cases.
- A fresh replay of the exact committed test bodies passed **20/20** in a V8 tool-isolate after adapting only import/test registration and assertions. This is not native `node --test`, `npm test`, `npm run check` or `npm run build`.
- The trilinear range was additionally checked against 131,072 calls to the current `sampleTrilinearScalarField` implementation over varied Float64 magnitudes. No sampled value escaped the range. A permanent regression case for this sampler parity is added in this checkpoint.
- No Actions run exists for review HEAD. The repository workflow is manual-only (`workflow_dispatch`); no workflow was dispatched.

### Execution boundary and lost scratch work

- The current container has Node `v22.16.0` and npm `10.9.2`, but no PML checkout or `.git` directory. DNS resolution for `github.com` fails.
- The previous scratch paths `/tmp/pml-presence-spike` and `/tmp/actual-cave-depth20.json` are absent in this execution session.
- The prior conversation log reports an uncommitted `classifyCapsuleTrilinearGrid` prototype and a later depth-20 route benchmark (default grid: 99/99 clear; expanded grid: 98/99 clear, one unresolved). Those numbers are preserved as **reported scratch results only**; they cannot currently be reproduced from the exact code/data. An earlier scratch suite reported 31/32, so the prototype is not accepted.
- The live Git tree contains no `classifyCapsuleTrilinearGrid.js` or corresponding test. Do not describe the per-cell finite-body traversal as committed or verified.

### Architectural correction before continuing

- The recorded finite-body prototype reads `ScalarVertexGrid.values` directly. That can be a low-level experiment, but it does not yet satisfy the roadmap's requirement that consumers use the shared World Query boundary.
- Current `PlanetWorldQuery` exposes `samplePoint` and `sampleGravity`; `createTrilinearWorldQuery` additionally exposes one-sided boundary-normal evidence. There is no field-range/volume-query capability.
- The next Presence design must add an explicit, revision-bound range/region capability to the shared query contract (or an equivalent backend-owned static-shape query). Backends that cannot certify a region must return `unresolved`; no generic consumer may reach around the query boundary into raw storage.
- Only after that contract is clear should the stored-trilinear backend be exercised through the real `createCavePlanetSpecimen` factory across the existing 3-orientation × 3-phase matrix, the complete route and the existing domain negative controls. Measure clear/penetrating/unresolved/outside-domain counts, visited cells/sub-boxes, worst-case cost and unresolved witnesses.
- Keep this static-pose query separate from swept movement, support/contact, gravity, orientation and motor response. Do not integrate it into Presence v0 or treat CAVE-001 as the final game world.

### Material workstream remains active

MCC-001 remains a bounded test/reference design, not a selected architecture. Its exact oracle is recorded as 12/12 in a V8 tool-isolate; there is no independent external review or native package gate. The source document still has a stale opening status line saying eight cases, so reconcile that wording when the oracle review is next touched. The aggregate-ledger spatial-composition defect and concurrent-recovery negative control remain valid reasons not to promote the current ledger as spatial custody authority.


## Final recovery checkpoint — commit `16b4031246ab0363341f65c9240bc4214c86b3cf`

- This is the live `main` HEAD at the end of the recovery work. Its parent is `f69d17dddbdec97086c48a0483964a071c1832a7`.
- The commit adds a seventh trilinear bounds test that invokes the exact repository `sampleTrilinearScalarField` implementation on 65,536 deterministic points over 1,024 one-cell Float64 grids, with alternating-sign values spanning binary scales around (2^{-1000}) to (2^{1000}). No sampled value escaped the outward enclosure.
- The three exact test bodies at this HEAD replayed **21/21 PASS** in a V8 tool-isolate: 7 trilinear bound, 7 sphere/AABB, 7 capsule/AABB. Source/test blob identities are retrievable from this commit. This replay strips Node imports and adapts only test registration/assertions; it is **not** native Node `node --test`.
- No combined native `npm test`, `npm run check` or `npm run build` has run. No current-HEAD GitHub Actions status exists; Actions remain manual-only and were not dispatched.
- Product source/build provenance remains `2368fd5`; the Presence numerical kernels are experimental-only. No static finite-body query, swept movement, controller, Play/Inspect integration or Owner acceptance exists.
- The recorded capsule-grid traversal and 99-position depth-20 result from the interrupted conversation are not in Git and cannot be reproduced from the current container. They remain historical scratch claims, not accepted evidence.
- **Next decision:** define a revision-bound region/range (or static-shape query) capability at the shared World Query boundary. Then implement the smallest stored-trilinear backend through that boundary, factory-backed against actual CAVE-001, and compare the complete existing 3-orientation × 3-phase route/domain matrix. Keep unresolved visible and collect per-query costs. Do not have a general consumer read `grid.values` directly.
- Continue Material work in parallel at the decision level: independent adversarial review of MCC-001 and comparison of at least two bounded spatial-material candidates against the current aggregate-ledger negative control. Do not mistake MCC's 12/12 V8-isolate result for accepted architecture or native package validation.


## Floating-point enclosure correction — current implementation

A source audit found that the earlier documentation overstated the implementation: the range kernel outward-rounded evaluations of the eight sub-box corners, but did not yet add an explicit error allowance for the three nested Float64 lerp stages used by the runtime sampler. The 65,536-sample test had not found an escape, but sampling alone was not a certificate.

The kernel now inflates the mathematical multi-affine range by `32 * Number.EPSILON * maxAbsCorner + 32 * Number.MIN_VALUE`, rounded outward. The bound is derived as a conservative propagation budget for subtraction, multiplication and addition at each of the three convex lerp stages; overflow degrades to an unbounded interval and therefore `finite: false`. A focused regression asserts the allowance is present; the 65,536 actual-sampler comparisons remain in the suite.

This remains an author-derived numerical bound, not an independently reviewed proof. It must still be challenged under adversarial exponent/subnormal cases and by a separate reviewer before the interval can support a production `clear` classification.


### Follow-up on the Float64 correction

- The first regression assertion added with the guard incorrectly expected a restricted sub-box to inherit extrema of the *whole source cell*. The focused replay caught that mistaken test assumption; it did not identify a range-kernel escape.
- The assertion now compares the final widened interval with the min/max of its own eight outward-rounded sub-box corner intervals. It checks that the explicit runtime-roundoff allowance actually expands both endpoints without assuming where the sub-box extrema lie.
- The previous commit's failed focused replay was **21 pass / 1 fail** (the new assertion only). The corrected source/test pair is in the next checkpoint; re-run all 22 callbacks from that exact commit before reporting a pass.


### Full Float64 exponent-range sampler stress

The permanent actual-sampler regression now covers 1,024 one-cell grids, forcing exponent endpoints `-1074` and `1023` and sampling the intervening range deterministically. Each grid receives 128 samples through `sampleTrilinearScalarField`: **131,072 actual runtime evaluations** total. The corner values are kept finite, alternating in sign, and include subnormal/zero cases. The interval must enclose every returned value.


## Latest verified checkpoint — `a76a09508c1ae68ee7db42a2a492988a0cf933f0`

- Live `main` HEAD at this checkpoint: `a76a09508c1ae68ee7db42a2a492988a0cf933f0`.
- The trilinear kernel now widens the exact multi-affine corner-extrema interval by `32 * Number.EPSILON * maxAbsCorner + 32 * Number.MIN_VALUE`, rounded outward. The source documents the recurrence: one lerp propagates endpoint error by convexity and adds a conservative three-operation Float64 error allowance; three nested stages remain below the selected guard.
- This is an author-derived arithmetic bound, not an independently reviewed proof. It must not be described as externally validated.
- The direct test of the actual `sampleTrilinearScalarField` now evaluates **131,072** deterministic positions across 1,024 one-cell grids. It forces the `-1074` and `1023` binary exponent endpoints and covers subnormal through large finite alternating-sign corner values. No runtime sample escaped the interval.
- The exact committed test bodies at this HEAD replayed **22/22 PASS** in the V8 tool-isolate (8 trilinear, 7 sphere/AABB, 7 capsule/AABB). This harness adapts test registration/import wiring; it is not native `node --test`.
- The capsule/AABB separation certificate still uses only the axis-separated expanded-AABB broad phase; diagonal false positives may remain `may-overlap`. No later centre-sphere enhancement is committed.
- No separate adversarial reviewer, native package gate, GitHub Actions run, browser run or Owner acceptance exists.


## Static finite-shape query — implementation checkpoint

The shared World Query now exposes `queryStaticShape`, bound to the same `world.id` and `world.revision` as point and gravity queries. The first stored-trilinear backend accepts spheres and capsules. General consumers call the query contract; only the backend adapter reads the stored grid.

Statuses are deliberately fail-closed:

- `clear`: every sub-box intersecting the queried shape has a strictly positive outward-enclosed stored-field range.
- `penetrating`: an actual stored-field sample is negative and lies strictly inside the actual sphere/capsule, not merely inside a conservative cover.
- `unresolved`: subdivision, numeric enclosure or conservative cover could not decide.
- `outside-domain`: the queried shape's bounding box is not covered by the stored grid.
- `unsupported` / `unavailable`: the shape type or backend capability is absent.

Capsules are covered by short midpoint spheres of radius `r + halfSpan`. The triangle-inequality bound includes the hemispherical end caps; an earlier tighter `hypot(r, halfSpan)` cover was rejected by a dedicated end-cap negative control because it could report false `clear`. One-cell padding in grid traversal avoids omitting a boundary cell due to rounded world-to-grid division.

The focused algorithm/API suite reports **12/12 PASS** under Node 22.16.0 in a temporary source harness. A separate CAVE fixture harness reconstructed the walkable-room factory/truth path and exercised 36 static queries over 3 radial orientations × 3 grid phases: 27/27 clear results (room sphere, room capsule and inner-passage capsule) and 9/9 penetrating results in the solid host shell. The maximum observed subdivision counts were 2,534 for the room capsule and 912 for the inner-passage capsule. This did not sweep the complete bent route. It is not a native PML checkout/package run, browser run or independent review.

The range kernel is now placed under `src/core/fields/`; the former experiments path remains as a compatibility re-export. The range bound still carries `rangeBoundReview: author-derived-unreviewed`. Therefore even a `clear` result is evidence about the approximate stored trilinear field only, not yet collision authority for Play.

**Next capability step:** extend the CAVE fixture matrix from the chamber and inner passage segment to the complete bent route with upright capsules and domain-edge controls; record unresolved rates and worst-case costs. Then independently attack the range enclosure and shape coverage. Only after that should swept-capsule queries be considered. Do not revive the old Presence controller.


## Swept finite-body query — 2026-12-13

The shared World Query now exposes `querySweptCapsule`, tied to the same world identity and revision as point/static-shape queries. Its declared motion model is linear centre translation plus shortest-arc interpolation of the capsule's up axis. The first stored-trilinear backend certifies this motion by enclosing each time interval in a midpoint capsule expanded by:

- half the centre displacement over the interval;
- the maximum axis-rotation displacement, `2 * halfSegmentLength * sin(totalAngle / 4)`;
- a Float64 coordinate guard.

If the cover cannot be certified, the interval is bisected adaptively. A negative sample in the enlarged cover is **not** automatically a collision: the witness must be verified strictly inside the actual moving capsule at an explicit time. Otherwise the interval is subdivided or remains unresolved. The query never turns uncertainty into `clear`.

### CAVE-001 route evidence

A local Node 22.16 harness exercised the entire bent passage for 3 radial orientations × 3 grid phases. Each fixture route was split into centreline intervals no longer than 0.05 world units; every interval carried a capsule of radius 0.22 and half-segment length 0.68, with the up axis interpolated between radial endpoint directions.

- **603/603 swept intervals returned `clear`** across the 9 fixtures.
- The adaptive cover performed **607 static cover queries**; four intervals required one additional subdivision.
- No cover-only negative witness, blocked witness, unresolved interval or domain miss remained in this expanded-domain matrix.
- Maximum observed static cover-query subdivision count was below 2,800 sub-boxes.
- A separate default-domain negative control correctly returns `outside-domain` for the final exterior pose in the third orientation / third phase; the expanded specimen uses half-extent 12 while preserving nominal cell spacing.

This is meaningful evidence that the present finite-body query can certify a continuous, prescribed traversal of this research cave fixture. It is not a playable motor, dynamic collision system, gravity/support model, production terrain authority, or proof against all field errors. The test traverses the authored CAVE centreline; it does not yet test arbitrary player input, stopping/turning in place, moving obstacles, or terrain edits while occupied.

The focused suite currently totals 20 API tests (12 static-shape, 8 swept-capsule) plus two CAVE integration tests. Exact test bodies and adapter source are committed; the temporary harness reconstructs the cave factory/truth modules and stubs an unused boundary-evidence import. Combined local result after the two additional rotational negative controls: **22/22 tests PASS** in Node 22.16.0, about 16.6 seconds. This is not a full exact PML checkout/package execution, not `npm test`, not `npm run check`, not `npm run build`, and not browser or Owner acceptance.

**Next world capability:** use this proven prescribed-motion path as the collision/query foundation for an actual movement motor with explicit inputs, velocity, gravity, contact/support and fixed-step state. Do not revive Presence v0. The independent adversarial review of the interval range bound remains a prerequisite before treating these certificates as production collision authority.


## CAVE-001 walkable room — first controlled Presence slice

**Current feature direction:** the walkable-room-v1 profile is no longer Inspect-only. It exposes a bounded local-room walker in the actual viewer URL `planet-viewer.html?world=CAVE-001&profile=walkable-room-v1`. The normal Planet Specimen page still has its separate historical Presence path; this new walker does not import or call `stepPlanetaryPawn`.

### Runtime integration

- CAVE-001 uses the expanded `halfExtent: 12`, `cellResolution: 62` grid for this fixture. It preserves approximately the previous nominal cell spacing while covering the tested bent passage and exterior endpoint.
- The world query supplies the uniform-sphere reference gravity channel. Its cave-mass omission is stated in the result limitation.
- `CaveWalkingMotor.js` spawns a finite upright capsule at the rounded-room floor. WASD controls tangential room motion, Space requests a jump, R resets, Escape exits; mouse drag and wheel control the follow camera.
- Horizontal movement, vertical motion and short support checks use `querySweptCapsule`. A blocked sweep only establishes floor support when its verified collision witness lies in the lower capsule cap; a side-wall witness is not accepted as grounding. Unresolved results stop the affected movement; the motor does not read `grid.values` or infer character-up from a field gradient.
- The renderer displays an oriented capsule mesh rather than the old spherical marker.

### Scope and limits

This is a **local chamber locomotion slice**, not a finished traversal from exterior through the radial tunnel. The chamber floor frame is authored and locally fixed; this is not yet a general curved-surface character controller. Gravity remains a uniform-density sphere reference that ignores the cave removed mass. There is no moving-body collision, terrain mutation, material interaction, save/reload or Owner acceptance. The stored trilinear field is approximate and its Float64 enclosure has not received independent review, so this remains an experimental reference-world controller.

### Verification status

The focused Node tests are committed with the feature source. They must be executed in an exact local checkout before this can be promoted. No full `npm test`, `npm run check`, `npm run build`, browser runtime or Owner observation is claimed by this checkpoint.


A separate local Node 22.16.0 synthetic motor harness passed 6/6 cases (spawn frame, gravity settling, tangential motion with support, jump/landing and unresolved fail-closed behaviour). This harness used a deliberately simple bounded room query model; it is not the committed CAVE fixture test, not the native PML package suite and not browser/Owner acceptance.

The motor also clears horizontal velocity after a confirmed wall block instead of retaining a push impulse into the obstacle. A dedicated regression is committed with the motor tests.


### Final source/test provenance correction

`pml-build.json` now points both source and test checkpoints to `f28da567e8c0e476f5e6e9a30181b0e7bb38df2a`, including the final wall-contact velocity correction and its regression test. The browser build has not been generated or deployed in this environment.


## Planetary ascent profile and geometry sampling acceleration — 2026-12-13

- Added `walkable-planetary-ramp-v2` as a separate CAVE-001 profile. The radial default and `walkable-room-v1` remain unchanged. The new profile is Inspect-only; the old fixed-frame walker is not enabled.
- Default route: 65 centreline points and 64 segment capsules, with radius 1.15, smooth radial growth and a 4.8-radian great-circle sweep. The first point is on the rounded chamber floor and the initial tangent follows that floor. The initial upright capsule position is constructed to coincide with the chamber walker's existing spawn position.
- The mathematical path model gives a maximum grade of approximately 11.64 degrees. The centreline first crosses the host sphere at approximately 23.80 world units from the chamber-side origin; the route's generated continuation outside the sphere is not counted as underground passage length. The opening is on the far hemisphere. These are geometric path calculations, not a physical movement test.
- Passage radius is 1.15 (diameter 2.30), accommodating the current 1.80-high capsule with a small nominal clearance. This is a geometry-fit design, not yet a full swept-motion guarantee.
- The new profile's default stored grid uses half-extent 13 and 67 cells per axis so the external opening and margin remain in-domain. The grid validation now also accounts for its translated origin when nonzero cell offsets are supplied.
- The analytic passage-tube sampler now builds a private AABB hierarchy over its 64 polyline segments. A separate local Node 22.16 synthetic benchmark over 300,763 sample points reduced exact segment evaluations from 64 per point to an average of approximately 12.45 and ran the simplified nearest-segment pass in about 198 ms, compared with about 4.22 s for the previous simplified sequential capsule/smooth-min pass. This is an algorithmic microbenchmark, not a full CAVE factory or browser-load benchmark.
- Added tests for profile isolation, floor-tangent launch, spawn-position continuity, grade, six radial orientations, exact accelerated-vs-brute-force polyline distance, translated-grid domain rejection and 17 distributed stored-field static-capsule clearances. They are committed but have not been run on a complete exact checkout. No native npm test/check/build, browser runtime, independent floating-point certificate review or Owner acceptance is claimed.
- Open next: execute the exact profile/tests in a real checkout; measure full specimen creation/render latency; then build variable-up contact and locomotion from revision-bound world-query evidence, not from an authored-path animation or a blindly trusted field gradient. Preserve unresolved contacts as unresolved.

### Source/test provenance — 775c43b903abf44b75e7f831502cb6df788323a7

- The source/test checkpoint for the planetary-ascent candidate is `775c43b903abf44b75e7f831502cb6df788323a7`.
- The passage distance kernel uses a backend-private AABB hierarchy. Its scalar field is the minimum distance to the 64-segment centreline polyline minus passage radius; feature ties retain a valid scalar but withhold the gradient.
- The hierarchy's local synthetic benchmark is not an end-to-end specimen-generation benchmark. No full test suite or runtime load time is claimed.
- GitHub reports no push workflow runs and no commit status checks for this checkpoint. The focused tests remain committed but unexecuted in an exact checkout.


## Gravity-frame transport research primitive — 2026-12-14

- Added `src/core/world/GravityFrame.js`. It derives character-up from the opposite of local gravitational acceleration and parallel-transports the tangent frame by the minimal rotation between successive gravity directions.
- It deliberately does not choose a fallback global axis when gravity is near zero, the heading hint has no tangent component, or the next gravity direction is antipodal. Those cases return explicit unresolved states.
- Added seven focused tests for gravity-defined up, orthonormality, deterministic minimal rotation, zero-gravity handling, invalid heading, antipodal ambiguity and spherical-triangle holonomy.
- The spherical triangle experiment returns to its original up direction while the transported heading rotates by 90 degrees. This is geometric holonomy (spherical excess), not accumulated numerical drift. It is a useful property for planetary navigation: a closed route on a curved surface need not restore the original heading.
- **Verification:** the exact helper and seven focused tests were copied into an isolated Node 22.16.0 module harness; result 7/7 PASS. This is not a full repository checkout and does not establish `npm test`, `npm run check`, `npm run build`, browser runtime or integration status.
- The helper is not yet connected to either production walker. Next: use this frame transport with revision-bound swept-capsule rotation, and keep support classification dependent on contact evidence rather than treating gravity-up as a surface normal.


### Gravity-frame path-continuity experiment — 2026-12-14

- Extended the isolated frame tests from seven to eight. The new test compares a direct 180-degree gravity reversal (correctly unresolved because its rotation axis is ambiguous) with 180 incremental updates along a continuous great-circle path (all resolved, with an orthonormal frame throughout).
- Verification: the exact helper module and current eight-test file were executed in an isolated Node 22.16.0 module harness: **8/8 PASS**. This does not substitute for the full PML test/check/build.
- Code checkpoint: `7faa34da52203f86d68ebc4dc8d401244be34325`. Test checkpoint: `53a8ad14bf16ac73a079e31e0af2b5a2a498a6fe`.


## Gravity-relative support evidence — 2026-12-14

- Added `src/core/world/GravitySupportEvidence.js`. It evaluates one-sided stored-interpolant normals against the gravity-derived frame-up direction. Gravity determines orientation; geometry determines whether a particular contact is support.
- The policy checks **every** incident-cell normal. It does not choose a mean normal or trust the existing non-minimal summary cone. A surface is supporting only when every normal is under the configured walkable slope and the complete normal set is sufficiently cohesive.
- Incomplete/degenerate evidence, non-boundary samples, ambiguous normal sets and stale world revisions return `unresolved`. Steep surfaces and walls return `not-supporting`.
- Seven focused tests passed under Node 22.16.0 in an isolated module harness: flat support, slope acceptance/rejection, multi-normal edge agreement, opposing incident normal, stale revision, incomplete/degenerate evidence and invalid inputs.
- Combined isolated evidence: GravityFrame 8/8 PASS; GravitySupportEvidence 7/7 PASS. These are isolated module harnesses, not a complete PML checkout. Native `npm test`, `npm run check`, `npm run build`, browser runtime and Owner acceptance remain open.
- The helpers are not yet wired into the production walker. The next implementation should combine gravity-frame transport, boundary support classification and the existing rotational swept-capsule query in one fixed-step motor.


### CAVE route + gravity-frame integration checkpoint — 2026-12-14

- Added a test to `tests/cave-planetary-ascent-v2.test.js` that evaluates uniform-sphere gravity at all 65 generated passage points, transports the frame incrementally and checks orthonormality, gravity alignment and bounded per-step rotation.
- The integration test is committed but remains unexecuted because a complete exact checkout is not available here. Do not treat it as PASS.
- Current code checkpoint: `abf917f18c289aa61522c7c3aef3369978423ddc`. Current test checkpoint: `d43fe4c24d66cd00bb1e69e383902c49f77a7729`.
- Existing isolated harness evidence remains: GravityFrame 8/8 PASS and GravitySupportEvidence 7/7 PASS under Node 22.16.0. No full PML test/check/build, browser runtime, or Owner acceptance is claimed.


## Gravity-aligned ramp locomotion and adaptive collision evidence — 2026-12-14

- Added `GravityAlignedCapsuleMotor`: the body's up axis is transported from the local gravity vector, while a grounded movement frame is constructed from the validated support tangent. This separates posture from locomotion and allows uphill movement without tilting the character to the slope.
- Support is detected by a short ray from the capsule foot pole through the stored trilinear scalar field. A sign bracket is refined to the boundary; all incident one-sided normals must pass slope and spread checks. A side wall or an ambiguous normal set does not become support.
- Body movement remains guarded by revision-bound swept-capsule queries. A 6 cm collision skin is retained at the clear pose; support probing does not push the body onto the zero-clearance boundary.
- The CAVE-001 `walkable-planetary-ramp-v2` prototype previously completed 228 grounded steps on the actual stored Float64 field, reaching approximately the 21st segment of the ramp. The following motion stopped as unresolved: this was not accepted as a completed traversal.
- Diagnostic analysis showed that static capsule positions could be certified clear while the swept query's coarse conservative cover remained unresolved. The static capsule backend now retries with tighter cover spans (0.2, 0.1, 0.05 of capsule radius) only after a coarse attempt is inconclusive. All retries share the same visited-subbox budget. A negative witness outside the actual capsule is not promoted to a collision.
- Regression tests now cover gravity-up posture versus slope-tangent movement, ambiguous support, stale world revisions, fail-closed unresolved motion, and adaptive capsule-cover refinement. A dedicated real-CAVE integration slice is also present.
- This remains an experimental controller and geometry candidate. The full route through the surface aperture has not been demonstrated in an Owner-accepted runtime. No native exact-checkout `npm test`, check or build has been run; browser runtime and independent review of interval certificates remain open.


## WORLD-001 — return to the playable world — 2026-12-14

- Owner's current direction: stop treating audits and testing infrastructure as the destination; work with Muse toward a complete playable PML version.
- Shared execution contract: [Issue #21 — WORLD-001 / First playable world](https://github.com/Jozzpoly/planet-matter-lab/issues/21).
- Exact inspected baseline at this work unit: `main` HEAD `38faef0111685f0d32b6446fb182e831b95bfe11`; executable source/test checkpoint `9b8146c651dcd57eaade0854276977cd0a28f092`.
- Muse independently reproduced the native package result on a separate Linux/Node 24.22.1 environment: `npm test` 531 total / 523 pass / 8 fail; `npm run check` 271 JS modules PASS; `npm run build` PASS. The separate Owner/GPT environment reported the same counts; do not merge timings or environment details.
- Current product blockers: Viewer only wires legacy `CaveWalkingMotor` for `walkable-room-v1`; `walkable-planetary-ramp-v2` remains Inspect-only; `GravityAlignedCapsuleMotor` is test-only; the ramp finite-capsule clearance test fails; old motor spawn/movement/jump tests fail; no full route or live browser WASD has been demonstrated.
- Important source/document mismatch: `createTrilinearStaticShapeQuery.js` currently uses one static capsule cover span `radius * 0.2`; the documented 0.1/0.05 retry sequence is absent from that implementation. The adaptive subdivision inside sphere bounds and adaptive time subdivision in swept queries do exist and are separate mechanisms.
- Next decisive operation: independently reproduce and diagnose static capsule + swept-route failures with full diagnostics; establish the full finite-body route over the stored Float64 field before integrating the gravity-aligned candidate into Play. Do not equate the 12-step motor integration test or the earlier 228-step unresolved run with route completion.
- Collaboration split: Muse leads independent collision/geometry falsification and exact native execution; GPT leads product/viewer integration and checks Muse's claims independently. Neither line promotes code on the strength of the other's unverified report.
- No source code or tests were changed in this work unit. No browser WASD test or deployment was performed.


## Viewer integration — product line held separate from Muse's physics work — 2026-12-14

- Shared task remains [Issue #21 — WORLD-001 / First playable world](https://github.com/Jozzpoly/planet-matter-lab/issues/21). Muse owns independent finite-body/collision falsification; GPT owns the separate Viewer/product integration line. Do not edit the same physics source while Muse is working.
- The real Viewer/renderer contract was inspected:
  - `GravityAlignedCapsuleMotor` state stores orientation in `walker.frame.{right,up,forward}`.
  - `PlanetVolumeViewport` expects a presentation pawn with `position`, `radius`, `halfSegmentLength`, top-level `up` and `forward`.
  - Integrate through a one-way adapter from physics state to renderer state; never mutate or decorate the motor's authoritative state for rendering.
- Control gap: the new motor currently accepts only forward/strafe/jump. Viewport mouse drag changes follow-camera yaw/pitch only; it does not change player heading. A first playable control scheme must make WASD camera-relative (or deliberately choose and document character-relative controls). Camera orbit must not alter body pose.
- Basis convention needs a regression: `GravityFrame` constructs `right = up × forward`, while the viewport derives its right basis as `forward × up`. These are exact opposites. The capsule mesh is radially symmetric, but camera and A/D semantics can still be mirrored. Add dot-product/basis tests and rendered interaction checks across rotated planet placements; do not fix by guesswork.
- Existing browser automation is reusable: `scripts/browser-cdp-harness.mjs` launches a clean headless Chromium, serves exact `dist`, dispatches key events over CDP and captures browser state/screenshots. It is currently a shared harness, not yet a CAVE Play runner. Extend it for CAVE after the finite-body route is proven; do not add Playwright merely for the first keyboard smoke.
- Cloudflare Preview is useful for sharing the exact same deployed build with Owner and agents, but is not required for the first controlled WASD test because the local CDP runner starts its own server and browser. Distribution and interaction verification are separate gates.
- Exact source/test checkpoint remains `9b8146c651dcd57eaade0854276977cd0a28f092`; the later `480fa8254821b08d794801f94fe977ed63e61ff5` commit only records the current direction in this document. No Viewer, physics or test source was changed in this integration review. No CAVE Play browser run or Owner acceptance is claimed.
- Next GPT-side operation after Muse supplies a reviewable physics candidate: independently inspect the diff, specify the one-way renderer adapter and camera-relative input transform, then extend the CDP harness with route-level assertions and screenshots against the exact built artifact.


## GPT-side Viewer adapter preparation — 2026-12-14

- **Capability prepared:** a strict presentation boundary between the immutable `GravityAlignedCapsuleMotor` state and `PlanetVolumeViewport`, plus camera-relative WASD mapping into the motor's `forward/strafe/jump` input.
- **Source/test checkpoint:** `fe3e11d529af27d2c537547af2eb254b4c6a10e5`.
- **Files:** `src/render/GravityAlignedPawnAdapter.js`; `tests/gravity-aligned-pawn-adapter.test.js`.
- `toGravityAlignedViewportPawn()` exposes only `position/radius/halfSegmentLength/up/forward` from `walker.frame`; it does not decorate or mutate the motor state.
- `toGravityAlignedMotorInput()` uses the actual viewport camera basis, removes camera pitch against gravity-up, maps screen-right into the motor's opposite-handed strafe basis, projects grounded intent onto the validated support tangent and normalizes diagonal intent before projection. Camera orbit changes movement intent only; it does not rotate the physical body.
- **Execution independently rerun 2026-12-14:** exact source and test contents fetched from live `main`; reproduced in `/tmp/pml-adapter-recheck` under Node `v22.16.0`. Both `node --check` commands passed; `node --test tests/gravity-aligned-pawn-adapter.test.js` returned **6/6 PASS**, zero failures/skips.
- **Additional deterministic property check:** 2,000 rotated local-gravity/camera-yaw/camera-pitch/support-slope cases; camera-relative intent reconstructed from the motor's local axes with max vector error `1.2734335527125286e-15`. This scratch-only test is not a committed suite.
- **Review:** GPT self-review and property check; no second human/agent code review yet. Tests cover renderer shape/immutability, yaw sweep and A/D handedness, pitch invariance, rotated gravity frame, support-slope mapping, diagonal direction reconstruction and invalid inputs.
- **Not claimed:** no import from `planetViewer.js`; no change to the Viewer runtime, motor, collision/query algorithms or CAVE profile; no full native package run, browser run, route traversal or Owner acceptance. The adapter does not authorize promotion of the motor.
- **Next decisive GPT operation:** once Muse delivers a reviewable full-route physics candidate, independently inspect its exact diff and route evidence; only after the finite-body route gate passes, connect this adapter to the Viewer and add a CAVE-specific CDP run. Keep the helper isolated until then.




## Independent GPT review of Muse's WORLD-001 physics handoff — 2026-12-14

- **Live baseline at review:** `main` HEAD `f170a394a7bd185bdebf4a0ff6a193ce2419b36e`. The Muse candidate discussed here is local/uncommitted and was supplied by the Owner; it is not part of this repository tree.
- **Owner-provided / Muse-reported candidate evidence (not independently reproduced by GPT):**
  - static-shape default `maxDepth` proposed to change from 9 to 13;
  - spawn reportedly needs depth 12 and the 17 distributed ramp poses reportedly need depth 13;
  - a 819-step gravity-aligned traversal reportedly reached the far-side exit and all 64/64 route checkpoints with default `supportProbeDistance=0.1`;
  - grounded was reported for 505/819 steps (~62%); support flicker/body height remains unresolved;
  - candidate package gate reportedly has 534 tests: 530 pass, 4 administrative failures. The previous baseline was reported as 531 tests: 523 pass, 8 fail. Environments/timings are not merged.
  - Candidate diff is one default-depth change plus measurement comment; candidate test supplied inline checks room spawn and two negative penetration controls.
- **Independent source review on live main:**
  - `createTrilinearStaticShapeQuery.js` currently defaults `maxDepth` to 9 and capsule cover span to `radius * 0.2`; no 0.1/0.05 retry exists in this path.
  - The query recursively bisects the longest local sub-box span. If the box still intersects the conservative cover and its trilinear lower bound is not strictly positive at the depth limit, the result remains unresolved.
  - A capsule query shares one 50,000-subbox budget across its conservative cover spheres.
  - `createTrilinearWorldQuery.js` passes the same static backend into swept-capsule queries. Therefore the proposed default affects both direct finite-body checks and the inner static covers in swept movement, across consumers of this CAVE world-query factory.
  - Increasing subdivision depth does not itself relax the positive-lower-bound or negative-witness rules. With a sound range enclosure it can safely resolve more cases; cost may rise, or fall when deeper proof avoids exhausted shallow searches. This must be measured, not inferred.
  - The current certificate still labels its range-bound review `author-derived-unreviewed`; increased depth is not independent validation of that underlying numerical enclosure.
- **GPT provisional position:** the candidate is mathematically plausible and preserves fail-closed semantics. It is not yet independently accepted or ready for promotion. The supplied three-case test is useful but does not by itself establish the full ramp route, depth necessity, worst-case budget, or stable support.
- **Review request sent to Muse via Issue #21 comment `7692095870`:** depth 9–13 diagnostics on identical spawn and all 17 ramp poses; exact negative baseline at depth 9; rotated/grid-phase negative controls; full 819-step checkpoint and unresolved/blocked/grounded telemetry; support-gap/height oscillation analysis; exact four package failures and exact local diff.
- **No physics candidate was committed, promoted, or modified by GPT in this review.** No branch, workflow or native execution was started by GPT. The existing GPT Viewer adapter remains separate at source/test checkpoint `fe3e11d529af27d2c537547af2eb254b4c6a10e5`, with its 6/6 isolated tests; it is not imported into `planetViewer.js`.
- **Next decisive operation:** compare Muse's exact candidate and diagnostics on one source identity, then decide whether the depth default is justified. Only after the finite-body route is reviewable and reproducible should the Viewer integration and CAVE-specific CDP run proceed.


## Continuation-ready context — Owner intent, current uncertainty and role boundaries — 2026-12-14

### The project's actual trajectory

- Near-term product: WORLD-001, a genuinely playable CAVE-001 exterior→interior→exterior route. The route is not the whole vision; it is the first end-to-end place that can grow into it.
- Then prove one real spatial material operation with quantity/composition/lineage/custody semantics and save/reload. Do not substitute aggregate ledger movement or mesh-only edits.
- Long-horizon direction clarified in the Owner's 2026-12-14 handoff: Planet Matter capabilities should eventually be metabolized by Jaskinia. Sequence: playable and enjoyable PML world → useful PML instruments as Jaskinia guests → the planet as an experience/object inside Jaskinia → tools that may become residents with memory, provenance, bounded senses and agency. This means reusable capabilities and experiences, not blindly merging repositories or rebuilding Jaskinia during the CAVE task.
- FrameMatter convergence is deliberately deferred until PML is genuinely playable and at least primitively enjoyable.
- The “piorun” is not a feature to implement. Preserve the heuristic: seed + simple rule + iteration + feedback + selection + time + identity. Think in three interacting layers — field, inhabitants with local bounded perception/metabolic budgets, and recipes/history with provenance/lineage. A spark earns persistence by producing a variable, probe, measurement, decision or useful capability; otherwise compost it. Do not turn this metaphor into a rigid architecture prematurely.

### Collaboration contract

- Owner/Jozz: direction, taste, prioritization and product acceptance (“does it play?”). Do not ask the Owner to carry routine code/research or repeat known intent.
- Muse: independent physics/geometry/collision investigation, exact native runs, route telemetry and hostile verification. Do not edit the same physics algorithms in parallel.
- GPT/Browser: independent product/Viewer line, adapter, camera/input semantics, browser/CDP integration, exact-build Play/Inspect and independent review of Muse's artefacts.
- Share evidence through Issue #21 so the Owner is not a message courier. Different agents should not synchronize beliefs; exchange exact artefacts, counterexamples and receipts.
- Preserve fail-closed semantics. A larger subdivision depth may prove more cases, but must never lower the standard for `CLEAR`. Report unresolved, blocked, ungrounded and outside-domain separately.

### Current decision boundary

- Muse-reported 819-step traversal (64/64) is a promising reachability result, not stable walking: grounded 505/819 (~62%). Raw per-step status/height/support data and an exact reproducible harness remain requested in Issue #21.
- Muse's `maxDepth 9→13` is mathematically plausible as deeper refinement of the same range proof. It is not yet promoted or independently tested here. Need identical-pose depth 9–13 diagnostics, budget/time cost, rotated/grid-phase negative controls and exact package failures.
- GPT's one-way pawn/camera-relative adapter exists as standalone source/test only. It has current focused evidence (6/6 plus 2,000 deterministic geometry cases) but is not connected to the Viewer.
- Only after a reviewable full finite-body route should GPT connect the adapter, add CAVE CDP route assertions/screenshots, and request a narrow Owner Play test. Then move to the first real material operation and persistence.
- Avoid turning this into infrastructure gardening: each next unit must reduce a product blocker or a consequential uncertainty.

### New-conversation resume protocol

1. Read the latest direct Owner message, `AGENT_ENTRY.md`, `docs/PROJECT_OPERATING_SYSTEM.md`, `docs/OWNER_INTENT_AND_AGENT_CONTINUITY_2026-12-11.md`, `docs/ROADMAP.md`, this `ACTIVE_RUN.md`, and Issue #21's newest comments.
2. Resolve live `main` HEAD, compare the code/test checkpoint and `pml-build.json`; inspect any new Muse commit/report before choosing work. Treat every SHA in this baton as a prior checkpoint until revalidated.
3. Reconcile only the new delta: Muse's exact candidate + metrics, GPT adapter status, native package failures, browser/preview availability. Do not replay old discovery steps or old TODOs.
4. Continue the highest-value non-overlapping work. Keep the physics promotion gate separate from Viewer integration; challenge both agents' claims.
5. Update this baton after a meaningful result, not after every thought. Never claim background work or future completion.



## Owner-directed Playable Planet Campaign — 2026-12-14

- **Current product priority:** demonstrate stable finite-body locomotion on a curved planetary exterior, then the same controller through the CAVE-001 interior route, then connect it to the Viewer and exact-build browser Play. The cave ramp is a vertical-slice fixture, not a substitute for proving surface walking.
- **New source finding:** `planetViewer.js` wires legacy `stepPlanetaryPawn` on the standard planet; that path samples `grid` directly, uses the local first-order `F/|∇F|` offset estimate and can use the field gradient as character-up. It is not the finite-body/shared-World-Query foundation.
- **Curved-surface hypothesis sent to Muse:** the gravity-aligned motor's clear-motion branch accepts a tangent chord and updates the gravity frame but does not apply a support/contact correction to position. A toy spherical integrator (R=10, 3 wu/s, 1/60 s, 819 steps) produced 0.101856 wu radial drift. This is a geometry falsifier, not a PML runtime result. Issue #21 comment: `7693767983`.
- **Independent depth review:** GPT does not reject the `maxDepth 13` direction, but has not recommended promotion. Same-pose depth 9–13 costs, worst cases, grid/orientation negative controls, complete route telemetry and package failure names remain open. Issue #21 review comment: `7693138298`.
- **Execution boundary this session:** remote GitHub source inspection succeeded; the local container has Node 22.16.0 but no PML checkout/.git and cannot resolve github.com. No full native tests, build or local CDP run were executed. Do not equate remote source access with a native checkout.
- **No product code changed in this campaign-start checkpoint.** The next source-changing work should be the surface-contact falsifier and support telemetry on Muse's physics line; GPT keeps Viewer integration separate until the finite-body route is reviewable.

## d14 candidate review — 2026-12-14 (13:22 UTC)

- Muse's latest report is Issue #21 comment `7699734671`. It is a distinct d14 report: `npm test` 530/534, `npm run check` 272 modules PASS, `npm run build` PASS. Four reported failures match branch/checkpoint/CAVE Inspect/Workbench contract assertions previously corrected on `main`; the report omits its base commit, so it is unknown whether that run included the updated test checkpoint `6555c01`.
- Reported d14 matrix: 6 orientation/phase sets × 17 poses; four d13 unresolved poses clear at d14; worst 3,325 visited sub-boxes / 50,000; zero budget exhaustion across 636 queries. Negative controls reportedly never return CLEAR. Candidate test is reported 3/3 PASS.
- The claimed source/test blob SHAs `854b1d505a1c26d27f741a58a5249acbc607a583` and `0b07463d083a20db330ef64f07da56fdca292d69` both return GitHub 404. `tests/cave-static-depth-candidate.test.js` is absent from canonical `main`; the production query source still defaults to `maxDepth = 9`. The CSV/JSON matrix, per-pose logs and scripts are referenced but not available in the repository. GPT requested the base SHA, exact diffs and reproducible artifacts in Issue #21 comment `7700315313`.
- Decision: d14 is the strongest next depth candidate, but it is not promoted. Keep main's depth-9 default until the exact artifact and base are reviewable and the full spatial coverage certificate (outward shape-AABB and world-to-cell fraction bounds) is independently reviewed. `rangeBoundReview` remains `author-derived-unreviewed`.
- Contact remains a separate blocker. On the ramp, post-exit exterior and clean exterior runs, reported gap p95 values are 0.1016, 0.1003 and 0.0999 wu respectively, with 384, 90 and 30 support transitions. No contact correction has been implemented or accepted. Do not connect this motor to Viewer Play yet.
- Current session boundary: remote GitHub reads and this documentation update only. No local PML checkout, native package execution, current-build browser interaction, deployment or Actions run.

## CAVE-002 rev C — source integration review (2026-12-15)

### Live state

- Re-fetched canonical `main`: `f527d7d1da81195360ee019f6602858ebb8411ba`. No new Muse commit or open PR was found. Muse's latest reviewable A1 candidate remains issue comment `7731808855`; the thin-layer first-boundary falsifier is still open.
- GPT recorded the source/geometry review in Issue #21 comments `7733542520`, `7733652003`, and `7733678046`.
- No product source or test was changed in this review. `pml-build.json` and its source/test checkpoint SHAs remain unchanged.
- A fresh local clone attempt again failed because this environment cannot resolve `github.com`. No PML native tests, check, build, browser Play, deploy, or Owner acceptance were performed.

### Source-grounded architecture findings

- `CavePlanetSpecimen.js` (`874c038...`) still creates one full cubic CAVE-001 `ScalarVertexGrid`, capped at 80 cells per axis.
- `CavePlanetProjection.js` (`ff6df3e...`) extracts one whole-grid mesh. `PlanetVolumeViewport.js` (`6ef4a72...`) expects one grid / one texture and one mesh. This path is not a use-scale host-plus-local-cave renderer.
- `createTrilinearWorldQuery.js` (`7245954...`) is tied to the CAVE-001 stored trilinear grid. It must not be relabelled as a general analytic backend.
- `PlanetWorldQuery.js` (`f133465...`) already provides a generic revision-bound callback boundary for field sampling and injected static/swept query backends. This is the cleaner route for a new analytic source.
- `CaveWalkablePlanetTruth.js` (`ec31a03...`) already contains a BVH over authored centreline segments and exact nearest-polyline distance sampling. A separate CAVE-002 profile can reuse this represented geometry path; the current profile's 17–129 point constraint and one-way shell-crossing metadata are not sufficient for the two-opening rev-C profile.

### Rev-C geometric and discretization evidence

- Independent high-resolution integration reproduces the stated seam-to-seam centreline length: **50.1739097 wu**. Entry/exit floor seams are (s=-3.2) and (43.2); centreline shell crossings are approximately (s=3.0471967) and (36.9528033). Maximum floor-normal grade is **39.1562°**.
- A deterministic 1121-point polyline over (s\in[-8,48]), at 0.05-wu spacing, puts both floor seams exactly at point indices 96 and 1024. Sampled curve-to-chord deviation is at most **0.0000853 wu**; maximum adjacent-segment turn is **0.7668°** over the complete curve and **0.3694°** across the traversable section. At either floor seam, adjacent segment directions differ from the host radial normal by at most **0.00145°**.
- These are finite numerical sweeps, not a formal curvature/chord-error certificate. If the polyline is selected, it must be versioned as the actual feature geometry shared by query and projection, with its approximation bound declared.
- The current blanket host/cave CSG tie returns `unresolved` even when the two gradients agree. At rev-C's designed floor seams they should agree; implement a differentiable-tie case with a justified numeric tolerance, while preserving unresolved for genuine creases.
- The existing BVH sampler currently withholds a gradient at ambiguous nearest-feature ties. A future analytic boundary-evidence adapter should expose the one-sided feature normals to the existing support-cone policy rather than averaging a wide set or discarding all tie evidence.
- A refined capsule **surface-sampling diagnostic** (radius 0.22, half-segment 0.68, gravity-aligned) found no sampled negative field values but a minimum sampled clearance of about **0.05528 wu**, below the nominal 0.06 target. This is not a continuous finite-body certificate. Do not derive the motor's final support offset from the straight cross-section formula.

### Current architecture decision

CAVE-002 should be a new source-geometry profile inside one global world identity/revision: analytic spherical host + versioned curved-tube/room feature; generic World Query; bounded local render/inspect patches as rebuildable projections/caches. A local grid or mesh must not become matter authority or a second world. The current Viewport needs a composite projection contract or a dedicated host-plus-local-feature path.

A Lipschitz adaptive shape query remains a candidate for this analytic backend. Distance to the **represented polyline** is exactly 1-Lipschitz; max/min and the usual smooth-min composition preserve a declared upper bound when inputs do. However, the complete composed field, smoothing semantics, floating-point error, shape-cover bounds, and polyline approximation must all be included in the certificate. No `CLEAR` claim is permitted from point samples or an unbounded closest-curve approximation.

### Next work boundary

1. Muse continues A1 separately: publish a reviewable commit/test artifact, add the thin-layer first-boundary regression, measure actual ramp cost, and keep defaults explicit. No promotion from reported aggregate PASS counts.
2. GPT continues CAVE-002 source/product integration design: two shell crossings and floor seams, differentiable seam normal, represented-curve error contract, one world/revision, finite-body query contract, and host/local projection composition.
3. Do not write unvalidated CAVE-002 source to `main` while native execution is unavailable. The next code change needs a runnable test path and explicit geometry/query regressions first.

## CAVE-002 rev C — continuous S7 nearest-curve candidate (2026-12-15)

### Revised source-geometry preference

The 1121-point / 0.05-wu polyline remains a useful rendering/cache discretization and a fallback search structure, but it should **not** become the authoritative cave curve. Prefer the analytic S7 centreline as source geometry and calculate distance to that continuous curve. Issue #21 comment: `7734052055`.

For (c(s)=(R-d(s))u(s)), (v=du/ds):

```text
c'  = -d' u + (R-d)/R * v
c'' = -(d'' + (R-d)/R^2) * u - 2*d'/R * v
g(s)  = (c(s)-p) dot c'(s)
g'(s) = |c'(s)|^2 + (c(s)-p) dot c''(s)
```

A closest interior parameter solves (g(s)=0). The local angular seed is (s_0=R*atan2(p·t,p·n)) in the cave's local great-circle basis. A bounded bracket, explicit endpoint checks, and safeguarded Newton can solve the local candidate; a global interval/BVH check must still certify that no other path interval contains a closer feature. If uniqueness or the global minimum is not proven, return UNRESOLVED.

### New isolated numerical evidence

- 40,000 deterministic random points, offsets up to 2.2 wu from the S7 centreline over its complete ([-8,48]) parameter domain: 0 local bracket failures; 39,560 interior cases and 440 endpoint cases.
- Safeguarded Newton used at most 6 iterations. Compared with pure bisection of the stationarity equation within the same bracket, maximum parameter discrepancy was (1.8560e-10) wu and maximum distance discrepancy (2.7176e-13) wu.
- An independent 8,000-point check against 561 uniformly sampled parameters over the entire path found no sampled curve point closer than the solver result.
- Separate 100,000-point local-bracket sweep (offsets <=2.2 wu) had zero sign-bracket failures. The minimum sampled (g') over 61 samples in each bracket was 0.2409.
- A separate 40,000-point exact tube-normal sample at radius 1.15 also converged to the intended parameter within 1.14e-13 wu, with maximum distance residual 2.70e-13 wu.

**Evidence boundary:** these are isolated deterministic V8 numerical experiments, not repository tests or native Node execution. The parameter bisection and Newton operate within the same local bracket; global optimality was only challenged by the coarse all-path scan. Sampling (g') does not prove it stays positive between samples. No interval-arithmetic proof, query certificate, browser result, or Owner acceptance exists.

### Next proof obligation

Before the analytic curve query may return CLEAR:
1. outward-bound (g') over each candidate parameter interval and prove strict monotonicity on the selected bracket;
2. use conservative curve-interval AABBs (or equivalent global branch-and-bound) to exclude every path interval outside the local bracket;
3. bound numeric error in the curve and distance evaluation; handle endpoint minima and the centreline singularity explicitly;
4. expose unresolved nearest-feature cases rather than silently selecting one;
5. keep the smooth host/tube seam differentiable only when one-sided boundary normals agree within a justified roundoff tolerance.

The CPU analytic source remains truth. GPU rendering may use a bounded fixed-iteration approximation or a disposable local mesh cache, but must consume the same S7 parameters and may not become physics authority. The polyline remains a fallback, not an implicit change of source geometry.

### Implementation status

No runtime source or test was changed. No native package, build, browser Play, deploy, or Owner test was executed. `pml-build.json` source/test checkpoint SHAs remain unchanged. Muse's A1 candidate remains uncommitted and its thin-layer first-boundary blocker remains open.
## CAVE-002 rev C — interval/BVH query feasibility update (2026-12-15)

### Preferred geometry source

The current preference is now explicitly **continuous analytic S7 centreline as source truth**. A 0.05-wu / 1121-point polyline remains a possible render cache or coarse search aid only; it is not the authoritative geometry. See Issue #21 comments 7734052055, 7734236172, and 7734265727.

### Local closest-point kernel

For a point p, solve g(s)=(c(s)-p) dot c'(s)=0, where:
- c'=-d'u + (R-d)v/R
- c''=-(d''+(R-d)/R^2)u-2d'v/R
- g'=|c'|^2+(c-p) dot c''

The initial angular estimate is s0=R*atan2(p dot t,p dot n) in the local great-circle frame. The numerical candidate used a clipped [s0-2.5,s0+2.5] bracket, endpoint sign checks, and safeguarded Newton.

Isolated deterministic V8 results:
- 40,000 queries, query points within 2.2 wu of the centreline: no bracket failure; 39,560 interior roots and 440 endpoint cases.
- Newton maximum 6 iterations; versus pure bisection within the same local bracket: maximum parameter difference 1.856e-10 wu and maximum distance difference 2.718e-13 wu.
- 8,000 queries checked against 561 full-domain parameter samples: no sampled point was closer than the solver candidate.
- These compare numerical solvers and samples, not a formal global minimum proof.

### Interval and global-search prototype

- A small interval-arithmetic prototype bounded g' over the expanded local bracket, splitting at every profile seam and subdividing at 0.2-wu intervals. It used outward inflation of 32 machine epsilons. Across 10,000 random offsets <=2.2 wu, all local lower bounds stayed positive; the minimum was 0.0457243, with mean 25.35 subintervals/query (maximum 26).
- A conservative curve-interval AABB prototype used 560 intervals of 0.1 wu. Radius bounds follow from monotonic d(s) on each authored profile piece; sine/cosine ranges bound x/y. Across 20,000 random offsets <=2.2 wu, the nearest candidate beat every box wholly outside its local bracket by at least 0.490253 wu.
- A median-split BVH over those 560 boxes (leaf capacity 4), seeded by the local candidate, visited on average 17.7–19.0 nodes and 4.8–7.2 candidate segments across four distributions (5,000 queries each). Worst measured candidate segments: 18. This is traversal count only, not wall-clock timing or completed leaf solves.

### Algorithm direction

A plausible fail-closed query is:
1. Keep S7 itself as the source function and derive a static BVH of conservative parameter-interval AABBs.
2. Seed a local nearest-point upper bound with angular estimate + safeguarded Newton.
3. Traverse BVH by point-to-AABB lower distance; prune only if lower bound exceeds the current best upper distance.
4. For every surviving leaf, use interval bounds on g', endpoint signs and safeguarded Newton/bisection to isolate a unique segment minimum. Subdivide uncertain leaves; unresolved if still ambiguous.
5. Update the best candidate as leaves are solved. Return global nearest only after every unvisited interval's lower bound exceeds it.

The preceding interval calculations are feasibility prototypes, not a reviewed numerical-analysis implementation. IEEE-754 outward rounding, interval transcendental functions, profile-piece seams, BVH containment, root isolation, equal-nearest-feature cases, axis singularity, and world-coordinate transforms all require independent tests. The 560-box experiment traversed candidates but did not yet solve every surviving leaf, so it is not a completed global query.

### Boundary

No PML runtime source or tests changed. No native package, build, browser Play, deploy, or Owner test ran. pml-build.json remains unchanged; source/test checkpoints remain c62efcabb7c5bde26604540678dc0c738541bde4 and 592e155a5d54e34020d8633d3e6c4aad54f0c6b3. Muse's A1 motor candidate remains uncommitted; the thin-layer first-boundary control remains an acceptance blocker.

