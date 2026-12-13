> **HISTORICAL ENVIRONMENT SNAPSHOT — 2026-12-07.** This report records capabilities and a writable branch from that date. Its `revival/boot-to-planet-v0` branch, browser access claims and local-runtime assumptions are superseded or session-specific. Do not use it as a live tool inventory or task queue. Re-discover current connections and local reachability; read [Active Run](ACTIVE_RUN.md), [Agent Entry](../AGENT_ENTRY.md) and [Project Operating System](PROJECT_OPERATING_SYSTEM.md) before relying on any environment claim.

# Agent verification environment — current gaps and target contract

**Date:** 2026-12-07 (Europe/Warsaw)  
**Repository:** `Jozzpoly/planet-matter-lab`  
**Writable branch:** `revival/boot-to-planet-v0`  
**Scope:** local verification, rendered browser QA, provenance and agent access. This is an evidence audit, not a claim that the proposed tooling is implemented.

## 1. What works today

### Native project path
- `npm run serve` uses the project's Node HTTP server and binds to loopback.
- The server serves JSON with an explicit MIME type and `cache-control: no-store`.
- It supports `--port <number>`, so the Owner can run the exact package on a non-default port if 8123 is already in use.
- `npm run build` creates `dist` and now copies `pml-build.json` into it.
- `agent-capabilities.json` exposes a committed snapshot of entrypoints, link contracts, evidence status and known gaps.

### Connected Opera path
In this session's connected browser surface, the assistant can:
- list open tabs;
- navigate to a direct URL;
- read the accessibility tree;
- capture screenshots.

It cannot directly click controls or evaluate arbitrary JavaScript through this chat surface. The CAVE direct-view/mode URLs and visible `aria-pressed` state are therefore useful workarounds, but not a full automation environment.

## 2. Verified gaps in the repository harness

### Browser executable discovery is Linux-specific

`scripts/browser-cdp-harness.mjs` currently checks:
- `PML_CHROME_BIN`;
- `/usr/bin/google-chrome`;
- `/usr/bin/google-chrome-stable`;
- `/usr/bin/chromium`;
- `/usr/bin/chromium-browser`.

It does not search the normal Windows Chrome installation paths or Windows PATH locations. The current `run-transition-browser-smoke.mjs` duplicates the same Linux-only discovery rather than delegating to the reusable harness.

### Browser server is coupled to Python

The reusable harness and the existing transition smoke launch `python3 -m http.server`. Windows installations may expose `python` rather than `python3`; more importantly, PML already has a Node-only local server. The browser harness should use the project's Node server or an injected server callback, not add a second runtime dependency.

### GPU coverage is disabled by default

The harness and transition smoke launch Chromium with `--disable-gpu`. This is useful for deterministic software-only diagnostics, but it does not establish hardware-WebGL behaviour. The harness must offer explicit, separately reported software and GPU-enabled modes. A PASS from a software renderer must never be labelled a hardware-GPU PASS.

### Cleanup and process control are Unix-biased

The harness kills child processes using `SIGKILL`. A Windows-compatible process lifecycle should be designed and tested explicitly. Cleanup must reliably terminate both the browser and the server even when a test fails mid-navigation.

### No CAVE rendered-browser command exists

`package.json` includes browser smoke commands for transition, grounding and feature projection, but no `browser:cave-inspect` command. The new CAVE camera/mode route currently has static contract tests only; it has not yet been subjected to an automated rendered matrix.

### CI is manual-only by design

`.github/workflows/ci.yml` has only `workflow_dispatch`; push and pull-request triggers are deliberately disabled by a safety lock. The latest commit has no GitHub Actions run. Do not silently restore automatic triggers or dispatch a workflow without the Owner's explicit approval. Native package verification can therefore not be delegated to CI under the current policy.

## 3. Required architecture for the next verification campaign

### BROWSER-RUNNER-001 — cross-platform local Chromium

One shared runner should:
1. accept `PML_CHROME_BIN` or discover supported Chrome/Chromium paths for Windows, Linux and macOS;
2. use the existing Node static server by default;
3. reserve dynamic or ephemeral ports rather than assume two fixed ports;
4. run with a fresh isolated browser profile;
5. expose explicit software-renderer and GPU-enabled modes;
6. capture console errors, page errors, network failures, runtime identity and screenshots;
7. terminate children safely on all supported operating systems;
8. emit one machine-readable JSON report with exact source/build identifiers.

The runner must fail closed when it cannot identify its browser or server version. It must not pretend that a headless software renderer is hardware validation.

### BROWSER-CAVE-001 — six-state rendered matrix

A focused `npm run browser:cave-inspect` should open:

| View | Representation | URL parameters |
|---|---|---|
| Exterior | Mesh | `view=exterior&mode=mesh` |
| Entrance | Mesh | `view=entrance&mode=mesh` |
| Chamber | Mesh | `view=chamber&mode=mesh` |
| Exterior | Field | `view=exterior&mode=field` |
| Entrance | Field | `view=entrance&mode=field` |
| Chamber | Field | `view=chamber&mode=field` |

For each case verify:
- page route and world identity;
- `PML-CAVE-001-INSPECT-V0` runtime ID;
- validated `pml-build.json` source/test SHA values;
- WebGL context and actual renderer identity;
- selected camera preset and representation;
- no runtime exceptions, failed shaders or required asset requests;
- screenshot and accessible label for the view;
- expected camera position relative to the chamber/passage metadata.

The matrix should also test invalid `view` and `mode` parameters fall back or reject explicitly, and that direct navigation back to Planet Specimen 001 restores the ordinary two-control UI.

### Evidence schema

Each matrix row should record at minimum:
- archive/checkout commit (external package identity);
- source checkpoint and test checkpoint from `pml-build.json`;
- browser executable/version and OS;
- renderer string and software/hardware classification;
- URL, world ID, view, mode;
- page/runtime errors;
- screenshot path and screenshot SHA-256;
- pass/fail plus exact failed assertion.

Keep `NATIVE_PASS`, `BROWSER_SOFTWARE_PASS`, `BROWSER_GPU_PASS`, `OWNER_OBSERVED` and `OWNER_ACCEPTED` as distinct statuses.

## 4. Owner/agent access contract

The Owner should not need to upload screenshots for ordinary visual QA. A useful workflow is:
1. the Owner receives one exact ZIP and runs the native package gate;
2. after PASS, the Owner starts the local server once;
3. the assistant uses the connected browser to navigate and capture the views;
4. results, URLs, source identities and screenshot checksums are recorded in the repository.

If the connected browser is unavailable, the agent must report that limitation instead of pretending the screenshot was captured. A cloud browser cannot be assumed to reach the Owner's loopback server.

## 5. Priority and sequencing

1. **Now:** use direct URLs and the connected Opera screenshot/accessibility path; this requires no upload and no new browser dependency.
2. **Next:** implement the shared cross-platform local Chromium runner.
3. **Then:** add the six-state CAVE smoke, source provenance validation and screenshot/JSON artifact outputs.
4. **Later:** add full Play-mode, finite-body and save/load interaction matrices only after those systems exist.

Do not rewrite the whole research lab's browser infrastructure for CAVE alone. Build one reusable runner and one narrow route-specific matrix. Keep the GitHub Actions manual-only safety lock unless the Owner explicitly changes it.

## 6. Current status

- Node local server: implemented.
- Exact source/test manifest: implemented and wired into CAVE Inspect.
- Connected Opera screenshot/navigation/accessibility path: available in the current session; limited to those actions.
- Cross-platform Chromium runner: **not implemented**.
- Hardware/software renderer split: **not implemented**.
- CAVE six-state automated browser smoke: **not implemented**.
- GitHub Actions: **manual-only; no run on current commit**.

No source or CI workflow changes are made by this audit.


## 7. Link-driven competence is a capability, not a browser limitation

The Owner clarified the intended Medium/Jaskinia-style approach: provide page states as direct, self-describing links so an agent can gain useful operational reach through the available browser channel instead of depending on manual clicking.

The CAVE viewer now supports:
- six fixed direct URLs (three named views × Field/Mesh);
- versioned direct custom-camera URLs, including full yaw/pitch/distance/target state;
- a visible share link in the CAVE evidence card;
- active camera and representation labels initialized from the URL;
- a read-only runtime diagnostic API.

The connected Opera connector can navigate to each URL, inspect the accessibility tree and capture a screenshot. That is sufficient for the six-state visual matrix once the Owner has started the exact local package server. No click automation or Owner screenshot upload is required for those routes. The separate CDP runner remains valuable for exercising manual interaction sequences, checking console/network errors and generating structured reports, but it is an enhancement to the link-driven contract rather than a prerequisite for basic route inspection.

**Important boundary:** a cloud browser cannot be assumed to reach an Owner's loopback address. Use the connected local Opera installation for a locally served package. Do not send a localhost URL to a remote browser and claim it saw the Owner's build.


## 8. Capability discovery now includes custom camera state

The agent capability map lists the CAVE route's five supported URL parameters: `world`, `view`, `mode`, `cameraVersion`, and `camera`. The custom payload is versioned and validated. A browser agent can use the visible share link or the named six-state matrix without needing manual Owner clicks. This metadata is committed but does not imply a browser run.

### Off-axis chamber framing as a linkable state
The Chamber preset is deliberately off-axis inside the chamber. Its route remains a stable `view=chamber` link, and manual adjustments remain serializable through the versioned custom-camera link contract. The camera must clarify the room/entrance relationship without changing geometry.

### Off-axis camera rotation coverage
The capability-discovery contract points to a Chamber preset tested across six radial orientations. Agents can open named views or the exact custom camera state via link; the camera test still needs the full Windows package gate before being treated as an execution PASS.

### Manifest/map consistency regression
The capability self-test now compares pml-build.json with agent-capabilities.json, including the exact executable-source and test-source checkpoints and repository/branch identity. This is committed test coverage; it still awaits a full native execution on the current package.


## 9. Link-driven local-runtime inspection without browser click/evaluate

The Owner-connected Opera path can support useful repeatable agent verification even when the connector does not expose arbitrary JavaScript evaluation or general click automation.

The working pattern is:
1. Make meaningful application states addressable through validated query parameters (for PML: world, named camera view, representation, custom camera and opt-in diagnostics).
2. Navigate directly to each exact URL instead of depending on UI clicks.
3. Read the accessibility tree to extract visible runtime identity, structured diagnostics and control state.
4. Capture a screenshot for the actual visual output.
5. Compare the observed state against repository source/test checkpoints and the current native gate.

The CAVE `renderDebug=1` surface demonstrates the value of this approach: Opera exposed actual camera values, active shader matrix, buffer size, attribute state, GL errors and framebuffer readback in readable page text. This allowed the agent to isolate a CPU buffer-packing defect without an Owner screenshot upload or manual UI interaction.

This is not unrestricted browser control and does not replace tests requiring arbitrary input, console/network inspection or page evaluation. It is a concrete path to higher agent autonomy: direct-linkable states and readable evidence surfaces should be designed as first-class capabilities in PML and the wider Jaskinia/Medium environment.


## 10. Post-fix closed-loop browser inspection — demonstrated on e418

The link-driven method now completed a full six-state matrix on a user-started local server:
- direct URL navigation selected all combinations of Exterior/Entrance/Chamber and Field/Mesh;
- the accessibility tree exposed exact runtime source/test identities and the opt-in WebGL diagnostic readout;
- the readout returned actual GL state, active matrix, buffer/attribute metadata, error stages and framebuffer pixels;
- screenshots independently confirmed the visible surface;
- the Owner did not need to click controls, collect screenshots or paste browser diagnostics.

The same path identified a concrete regression effect: Chamber Mesh changed from an all-clear framebuffer to visible mesh colour after the buffer-packing fix.

This is stronger than merely having a page URL or a static capability map. It demonstrates a repeatable agent-side inspection loop from a running build to machine-readable evidence and a visual artifact. Continue designing PML and Jaskinia surfaces so important state is:
1. addressable and restorable;
2. labelled with exact source/build provenance;
3. readable through semantic/accessibility output;
4. paired with opt-in diagnostics that expose the actual runtime boundary;
5. visually inspectable by screenshot.

Do not conflate this constrained link-driven browser path with arbitrary click automation or unrestricted JavaScript evaluation. The point is to make the application itself inspectable enough that those missing browser powers become less necessary.


## 11. Owner dd72 closed-loop result and next automation boundary — 2026-12-07

The Owner passed the exact dd72 archive with 385/385 tests, 233-module check and build. With its local server running, connected Opera opened and visually inspected all six CAVE-001 named states without Owner-operated clicks or screenshot uploads. The Chamber Mesh diagnostic readout included live camera/matrix, buffer/attribute, GL error and framebuffer evidence. See [CAVE Inspect Visual QA](CAVE_INSPECT_VISUAL_QA_2026-12-07.md), section 23.

This confirms the current direct-link + accessible diagnostics + screenshot path as a working agent capability on an Owner-hosted local runtime. It does not provide unrestricted click/evaluate, console/network access or remote reachability. Keep those boundaries explicit.

A newer oblique Entrance preset and six-orientation regression are committed after dd72 and require their own native/browser gate. The next reusable infrastructure improvement remains a repository-owned browser smoke runner that records exact URL, source/test provenance, renderer identity, screenshot checksum and machine-readable result. Do not make that automation a blocker for useful link-driven inspection.
