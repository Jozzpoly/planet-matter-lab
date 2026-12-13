# PML — Active Run Baton

**Status:** product roadmap and continuation contract refreshed; exact local checkout still unavailable in this execution environment  
**Updated:** 2026-12-13 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`

This is the sole mutable live baton. It records facts that change during execution, not the entire project philosophy. See [Product Roadmap](ROADMAP.md) for the product path and [Project Operating System](PROJECT_OPERATING_SYSTEM.md) for the continuation contract.

## Resume rule

When the Owner says **“kontynuuj”**:

1. Read the latest Owner instruction, [Agent Entry](../AGENT_ENTRY.md), [Project Operating System](PROJECT_OPERATING_SYSTEM.md), [Product Roadmap](ROADMAP.md) and this baton.
2. Resolve the live `main` HEAD, parent, changed paths, source/test checkpoints, manifest and exact receipts. Do not assume the previous SHA is still current.
3. Rediscover the actual checkout, runtime, browser and connector capabilities. Session reports are not persistent capabilities.
4. Reassess the highest-value next operation. The previous next step is not binding; continue it only if it remains the best path to the product.
5. Execute, challenge, verify and checkpoint. Never reply with acknowledgement alone or ask the Owner to repeat known context.

The Owner's latest direct instruction always outranks this file and the roadmap.

## Product direction

The destination is one persistent, globally curved 3D planet with a playable exterior and interior, spatially meaningful volumetric matter, real material operations, exact engineered structures where required, and save/reload continuity. Play and Inspect observe one world identity and committed revision.

The proposed first convergence target is **WORLD-001**: inhabit a continuous exterior/interior region, manipulate one bounded spatial portion of matter, inspect the same committed result and preserve it across reload. This is a strategic proposal, not yet Owner-approved acceptance criteria. See [Product Roadmap](ROADMAP.md).

## Live repository facts

- Canonical branch: `main`; live branch inventory at last read: exactly one branch.
- **Last live HEAD read before the current documentation-only update:** `815e18eef4d3a8c717e0bb24e8f2ab82346bc470`.
- Its parent was `c5bc7f3e7882e3ef85b2adb1f206c663eacbdb33`; that commit changed only `docs/ACTIVE_RUN.md`.
- Current executable source/test checkpoint remains `2368fd55f0fe915f84b8de50ed10bbb10eeba542`; `pml-build.json` identifies `main` and `2368fd5`.
- Package: `planet-matter-lab@0.0.16`; required Node: `>=22.12.0`.
- GitHub reports `main` as `protected=false`. No force updates, routine branches, history rewrites or unapproved Actions dispatches.
- There is no accepted playable planet. Presence v0 is not accepted movement; CAVE-001 and `walkable-room-v1` are Inspect research fixtures.

Resolve the exact post-documentation HEAD from GitHub on the next run. Do not hardcode a self-referential commit SHA into this baton.

## Checkout and execution reality — this session

**What succeeded**
- Connected GitHub integration reads the public repository, recursive Git tree, file blobs, commits and branch refs. It reports repository push/admin permission; writes must still use an expected-SHA lease.
- The recursive tree at the last live HEAD contained 444 entries: 412 file blobs and 32 directories. The relevant source, tests, manifests and documentation were readable through the repository API.
- Local runtime exists: Node `v22.16.0`, npm `10.9.2`.

**What did not succeed**
- No PML checkout or `.git` directory exists in the local execution container.
- `git clone https://github.com/Jozzpoly/planet-matter-lab.git` failed because the container could not resolve `github.com`.
- A direct-IP HTTPS retry also failed at the connection layer.
- The connected GitHub fetch surface accepts repository/API text resources but did not accept the ZIP archive/zipball URLs. It therefore cannot place a full binary repository archive into the local filesystem in this session.
- Consequently, `npm test`, `npm run check` and `npm run build` have **not** been run against the current tree. Do not report a native PASS.

This is an observed session capability boundary, not a permanent property of the repository or a claim that GitHub access is absent. Re-test legitimate checkout paths on the next continuation. The connector can still support exact remote source inspection while the native gate remains open.

The earlier Chrome/Opera reachability reports are session-specific and were not revalidated as part of this checkout attempt. Re-enumerate browser tabs and test the exact URL before relying on them.

## Confirmed technical risks

1. **Stale capability policy test:** `tests/agent-capabilities.test.js` still asserts `revival/boot-to-planet-v0`, `read-only`, and `Never write to main.`, while the current capability/build metadata uses `main` / `canonical-writable`. This is a source-inspected mismatch, not a native failure receipt. Preserve the separate policy that agents need explicit Owner authorization before writing to the canonical branch.
2. **Unverified latest grid-identity repair:** the test added with `2368fd5` for grid scale/phase/drift has not been executed. Earlier 4/4 focused evidence covers only the first two repair commits.
3. **No full current package gate:** the older Owner 443/443 and 249-module receipt belongs to `980628d`, not `2368fd5`.
4. **Presence gap:** no accepted finite-body swept movement, stable support/contact, gravity/up separation or playable exterior-to-interior route.
5. **Material gap:** no accepted spatially correct cut/lift/place path, local heterogeneous composition, safe custody recovery or durable edited-world reload.
6. **Convergence gap:** Play and Inspect do not yet demonstrate one persistent editable world revision.

These are product/engineering gaps, not invitations to create another documentation campaign. See the focused evidence reports linked from the roadmap.

## Next decisive operation

**Restore exact native execution, then return to the product path.**

1. Obtain a real local checkout or an equivalent verifiable local source package at the exact live `main` source/test checkpoint. Do not call remote file reads a checkout.
2. Reconcile `tests/agent-capabilities.test.js` with the current canonical-main policy and metadata without weakening the explicit Owner-write authorization rule.
3. Update source/test provenance once, with exact commit identities, then run `npm test`, `npm run check` and `npm run build` on that exact tree. Preserve full output and receipt.
4. In parallel, continue the independent adversarial review of MCC-001 and the Presence finite-body/swept-query design using exact remote blobs and independent references. Do not implement a production architecture from an unverified candidate.
5. Once code execution is available, choose the smallest source-backed falsifier that moves Presence or Material toward WORLD-001. Do not resume C0-S0b, broad MC33, generic LOD or browser-runner work without a concrete dependency.

## Conversation-recovery boundary

Previous context recovery examined the accessible PML-related ChatGPT threads and repository sources named in the earlier baton. It was not a complete account-wide transcript recovery: some threads were context-full/lazy-loaded, the full `Poznanie_perspektywy_AI` attachment was unavailable in the file library, Claude research/Code tabs were unreadable, and a readable Gemini tab concerned FrameMatter rather than PML. Do not claim complete transcript or attachment recovery. The Owner's direct instructions and the accessible durable evidence remain the authority.

## Checkpoint format

At the end of a substantial work unit, update only what changed:

- capability/decision served;
- live branch HEAD and source/test checkpoint;
- exact paths and commit identity;
- execution command/runtime/environment and evidence class;
- independent review and unresolved counterexamples;
- Owner observation/acceptance, if any;
- remaining blocker and one next decisive operation.
