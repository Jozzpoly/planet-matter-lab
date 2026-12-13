# EVD — run identity and source/build provenance audit

**Date:** 2026-12-06 (Europe/Warsaw)  
**Repository:** Jozzpoly/planet-matter-lab  
**Branch:** revival/boot-to-planet-v0  
**Source baseline:** f5e0d867e668d1d6966e3a982ec87155e02258e6  
**Evidence class:** source-inspected only. No tests, builds, or browser code changes were made for this audit.

## 1. Why EVD is a parallel critical lane

C0-S results will eventually be compared with C0-H, C0-E, Track B, Track E, and donor/reference implementations. A result is scientifically useful only when its input privileges, source, measurement procedure, and truth reference are identifiable. A report ID or a PASS label is not sufficient.

The project plan already requires source/build identity, truth, candidate, information contract, interpolation/extraction, measurement implementation, configuration/seed, units/tolerances, and report digest. The current report path does not yet bind all of those fields.

## 2. Current implementation inspected

| File | Blob | Source observation |
|---|---|---|
| src/core/registry/runRecord.js | 0bd1d78ecfa65f411e4f899960f175e196dac8f5 | RunRecord schema v1 stores experiment id/version, candidateId, manifest, manifestHash, reportId, metrics, violations, steps, evidence and rawReport |
| src/core/reports/stableHash.js | 598285e1df6cdaddeedf02b8d1e8ebb344f4fe0e | hashJson uses FNV-1a 32-bit and emits 8 hex characters |
| src/core/registry/ExperimentRegistry.js | c80701f3a3dbbd57275c8f992f49a9973283cf4a | Registry runs a descriptor and creates the RunRecord without a build/source context |
| src/app/LabApp.js | b15ba3de5dc85c2219aec570f4c66cc4ebd0c222 | Workbench exports the RunRecord/raw report as JSON; no build manifest is attached |
| scripts/build.mjs | 3fb2ff469a9a5d8699fcd59fe648a3231aae284d | Build copies HTML, favicon and src into dist; no build identity manifest is generated |
| scripts/serve.mjs | 1db70e9ea3e7f461b9616688eb000963d0dc1c45 | Static loopback server serves files and capability map; no source/build identity endpoint exists |
| package.json | e4c6c86719c4dff5d730023578737ab463874a8c | Package version is 0.0.16; Node >=22.12 is declared for tooling, but browser experiment runtime is separate |

Representative experiment source:
- GEO-001 blob 45acb8129cb740541391fba4efbfc16596a42b2e uses hashJson(manifest) to create reportId.
- SUR-001 blob e732307bfbefef4301cd7aecaaab4e348e349be7 uses the same manifest hash for report identity.
- TOP-006 blob 3822d4d367bfd0fbbde72ab6e68409a011bd81a6 also derives reportId from manifestHash.

The manifest contains candidateVersion in representative experiments, but RunRecord exposes candidateId as its top-level candidate identity; version remains buried in the retained raw manifest rather than being a structured, validated provenance field.

## 3. Exact gap and consequence

### Existing useful identity

Current records already preserve useful run-level material:
- experiment key/id/version;
- candidate id;
- exact manifest object, including seed, parameters, tolerances and (where provided) candidateVersion;
- metric values and units, violations, execution steps and evidence payload;
- the raw report itself.

This is worth preserving. The schema does not need to be discarded.

### Missing source and method identity

The inspected path does not record:
- exact Git commit, tree SHA or clean/dirty working-tree state;
- a cryptographic digest of the delivered source or built payload;
- which HTML/JS bundle actually ran in the browser;
- browser/runtime identity for the experiment execution;
- truth model/version and source field identity;
- scalar interpolation and extraction algorithm versions;
- candidate implementation digest/version as a structured field;
- measurement implementation/version and the method behind each metric.

### Hash distinction

stableHash.js uses FNV-1a 32-bit. The 8-character manifestHash is a convenient compact key and should remain for existing reportId compatibility, but it is not a cryptographic digest and must not be used to claim tamper resistance or collision-resistant evidence identity. A strong SHA-256 digest is required for the new integrity/provenance layer.

### Build path

The present build script only copies files into dist. The static server exposes the capability map but does not state which Git source tree or built payload it is serving. A visible page build label such as a product build ID is not equivalent to a commit SHA, tree SHA or source digest.

A GitHub ZIP may contain no .git directory. In that case the runtime must report commit/tree identity as unknown, not guess the branch head from a remembered conversation. A SHA-256 digest of the actual packaged source can still identify the bytes that were executed, but cannot independently prove which branch/commit produced them unless it is compared with an attested source tree or injected by a trusted packaging step.

## 4. Recommended additive design

Do not rewrite historical report IDs or pretend old reports have missing data. Add a versioned provenance envelope to new runs while keeping schema-v1 records readable.

Minimum envelope:

- source: commitSha (nullable), treeSha (nullable), clean/dirty/unknown state, sourceDigestSha256, digest scope/version;
- build: buildDigestSha256, build-manifest version, package name/version, toolchain version and build target;
- runtime: browser user-agent or a normalized runtime identifier, plus relevant renderer capability where it affects the measurement; keep Node tooling version distinct from browser execution runtime;
- experiment: stable experiment id/version and descriptor revision;
- candidate: id, version and implementation identity;
- truth: truth model id/version and the exact source-field identity;
- information contract: scalar/sampling source, interpolation, normals/gradients privilege, semantic feature privilege, and extraction method;
- measurement: method/version for each metric family, units, tolerances and relevant measurement source identity;
- protocol: manifest digest, seed, parameters, phase/orientation/boundary settings;
- result: stable report ID, existing short manifestHash, and a new SHA-256 digest over canonical manifest/provenance content.

Retain reportId and manifestHash as legacy-compatible short identifiers. Add a cryptographic manifest digest; do not silently change the old ID scheme and break historical links.

### Build/source attestation

Create one shared build-identity producer for both local server and static build:
1. When .git exists, capture HEAD commit, tree SHA and whether the working tree is clean. If dirty, keep that fact and compute a digest of the actual included files; do not label it as a clean commit build.
2. Independently compute SHA-256 over a sorted path-and-bytes manifest for the runtime-delivered files.
3. For dist, compute a separate payload digest after copying the files, excluding the manifest file itself to avoid self-reference.
4. Serve/write the same versioned build manifest at a documented path.
5. If .git is absent (for example a GitHub ZIP), preserve commit/tree as null and expose the content digest. An official release package may inject an attested commit SHA during packaging; do not fabricate one at runtime.

The browser application must load this manifest before producing an evidence run. The server's Node version is toolchain/server context; the JavaScript experiment executes in the browser, so browser runtime must be recorded separately.

### Manifest digest implementation constraint

The experiment path currently runs synchronously in browser JavaScript. Web Crypto SHA-256 is asynchronous, so the new digest must be computed in an awaited run preparation path, or a separately validated synchronous implementation must be chosen. Do not add a weak hash under a SHA-256 label. Keep FNV only as the display/legacy key.

## 5. Safe implementation order

1. Define provenance schema and unknown/missing-field semantics without changing current experiment metrics.
2. Generate/serve build manifest and test commit, tree, clean/dirty, zip-without-git and deterministic payload digest cases.
3. Pass verified build identity into the Workbench run context.
4. Add SHA-256 manifest/provenance digest and a versioned RunRecord schema; preserve schema-v1 serialization/validation.
5. Add descriptor-level truth, information-contract and measurement identifiers incrementally. Missing metadata stays explicitly unknown until each descriptor is audited.
6. Test identical reruns, changed manifest, changed source, dirty source, same source on two browsers, and ZIP-without-.git. Ensure same input/source yields deterministic content identity while runtime metadata may vary.
7. Only then compare reports across C0-S, C0-H, C0-E and donor implementations as provenance-qualified evidence.

## 6. Scope boundary

This audit is not a claim that all historical results are invalid. It identifies exactly what their records do and do not bind. Existing data remain useful within their known evidence scope. New cross-line comparisons must wait for the additive provenance envelope.

No source code was modified for this audit. No native test, build, browser experiment, GitHub Actions workflow, or Owner action was run.
