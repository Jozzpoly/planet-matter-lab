# Session checkpoint — 2026-12-05: Owner handoff and technical findings

**Branch:** `revival/boot-to-planet-v0`  
**Observed HEAD before this checkpoint:** `5d992fa85c333779b8a649c89cd07d0cc4c3bf77`  
**Scope:** conversation continuity, Owner delivery contract, edit atomicity and source-level architecture review.

## 1. Owner correction — record as a process failure

The Owner explicitly corrected the agent: no new testable lab version had been delivered after the later research changes, and the Owner had not been asked or shown how to update/run one. The prior analysis incorrectly treated the old local Workbench's registry/version as a problem for the Owner to resolve.

Correct interpretation:
- the GitHub branch contains later source changes;
- this does not mean a new runnable release was prepared or delivered;
- the Owner was not responsible for inferring Git/Node/branch commands;
- the agent failed to close the loop from implementation/research to a low-friction Owner test.

Future work must treat preparation, identification, launch instructions and focused Owner verification as part of the task. This is not a request for the Owner to become the build operator.

## 2. New source finding: non-atomic chunk semantic commit

Inspected `src/core/revisions/ChunkSemanticAuthority.js`.

In `commit({ affectedOrigins, operationSetHash })`, code increments `commitId`, then validates and mutates each origin in the same loop. With a list containing a valid origin followed by an unknown origin, the method can throw after changing commitId and earlier chunk state. This is a source-inspection finding, not a runtime test result.

Required regression:
- snapshot all authority state;
- call commit with a valid origin followed by an invalid origin;
- assert the error;
- assert commitId, all chunk states, accepted snapshots and ticket states are byte/semantically unchanged.

Expected repair pattern: validate the entire request first, calculate the complete next state without mutation, then apply one all-or-nothing update. Add a multi-origin success case and duplicate-origin case.

## 3. Existing systems should be joined, not duplicated

Inspected:
- `ChunkSemanticAuthority.js`;
- `RevisionAwarePartialChunkPublicationCoordinator.js`;
- `ContentSignedChunkSnapshot.js`;
- `OwnershipLedger.js` and its recovery tests;
- `FeatureCertificate.js` and the full-fine constrained tetrahedra extractor;
- CHN-014/015/016/018 design notes.

The repo already has separate bounded mechanisms for local revision authority, snapshot publication, semantic feature identity and material-batch ownership. The missing layer is their common transaction identity and recoverable commit boundary.

A proposed `MatterOperationTransaction` could coordinate them, but it is a hypothesis, not an accepted decision. Do not introduce a second chunk coordinator or a second owner ledger without showing why existing mechanisms cannot be extended.

## 4. Additional gaps to preserve

- Snapshot v2 signs scalar values and boundary faces but does not encode the complete coordinate-frame/interpolation identity or future semantic channels.
- The feature certificate identifies feature surfaces, but projection currently emits triangle surface labels; it does not yet prove separate persistent crease-edge identity in the mesh.
- A certificate's identity and its relation to a specific host revision are different things; preserve the semantic feature ID while versioning the host incidence.
- Query AABB is a locator, not a feature patch boundary. It cannot be used as authored clipping geometry or assumed to be a complete affected-set proof without a conservative-bound argument.
- GEO-002/003 test a great-circle construction and local frame round-trip, not parallel transport along a path and geometric holonomy.
- OwnershipLedger recovery tests reconstruct from an in-memory exported state; real process/disk durability and multi-transaction recovery order remain unproven.

## 5. Research direction proposed, not yet implemented

A narrow planar cut of an analytic sphere is a useful first end-to-end matter-edit specimen. It has independent truth for removed spherical-cap volume:

`V = pi*h^2*(3*R-h)/3`

This can test feature identity, material quantity, local region revisions, chunk publication, derived surface and save/reload without immediately introducing curved-cylinder rim geometry.

A later sphere-minus-cylinder tunnel should combine TOP-007/008/009, not replace them.

## 6. Proposed priority adjustment

1. Create a genuinely usable, version-labelled lab delivery and one-step Owner launch/update route.
2. Repair and test atomicity in ChunkSemanticAuthority.
3. Define a shared edit transaction that composes existing revision, publication, feature and material ownership mechanisms.
4. Complete stored-sample provenance and common six-tet/22-tet clipping kernel.
5. Run a bounded planar sphere cut end-to-end; then advance to curved tunnel/rim authority and adaptive transitions.

This priority order is a recommendation from this session, not a modification of the Owner's confirmed vision.

## 7. Verification boundary

No lab source, tests, branch topology or workflow was changed by the analysis preceding this checkpoint. The Owner has not been asked to run a newer lab version. The current checkpoint files document the findings; they do not claim a code fix, passing test, new build, browser interaction pass or Owner acceptance.

No GitHub Actions workflow was triggered.


## 8. Cross-lineage archaeology — 2026-12-05

The live GitHub branch API returned 21 refs. They are not 21 independent projects: 18 refs are checkpoints in the first application lineage (including revival), while the three v2-related refs are main, research/tournament-0-foundation and research/track-c-c0. The archive and feature refs point to the exact same commit. The two main lineages share merge base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`; revival is hundreds of commits ahead and 21 commits behind main at the measured checkpoint. Do not solve this divergence with a merge.

The Owner's explicit rule is now unambiguous: `main` is read-only, including docs. The current default-branch setting does not override this. The branch-list API reports `protected=false` for main, but the direct protection endpoint was inaccessible (403) and rulesets could not be read, so complete server-side enforcement is not verified. All new durable work in this campaign has been written to `revival/boot-to-planet-v0`.

### Research content metabolized

- The first application line remains a donor of the working lab, Owner-verified Foundation Grounding, chunk/publication experiments, transition slab, Feature Certificate v0, constrained full-fine projection and later TOP investigations.
- Research Reset v2 contributes a layer-separated method and a neutral truth/evidence harness. Source inspection shows A0 is a wrapper over analytic truth rather than an independent editable authority; B0 is a bounded dense centre-sampled grid grouped into sparse blocks rather than evidence of planet-scale sparse storage.
- Track C R0/R1/R2/S0a contributes important reference fixtures and interpolation/topology evidence. It does not contain a complete corrected-MC33 whole-grid extractor or a component-aware uniform Dual Contouring implementation.
- Both the T0 run identity and legacy RunRecord lineage lack mechanically bound source/build identity and rely on 32-bit FNV-1a hashes. This is a cross-line provenance problem, not an invalidation of the bounded measurements.

See `docs/REVIVAL_LINEAGE_AUDIT.md` and `docs/RESEARCH_CONVERGENCE_MAP.md` for the detailed branch map, evidence matrix, limits and recommended next research sequence.

These findings are based on read-only GitHub source/tree/commit inspection. No code, tests, build, browser or Owner-visible lab release was produced by this archaeology step. No refs were deleted, no merge was performed, no write targeted main, and no Actions workflow was triggered.


## 9. Track C source-level qualification — 2026-12-05

A deeper read of the actual Track C code separates the reference machinery from its one implemented mesh control:

- `mc33Reference.js`: independent paper/Vega face/interior decision utilities;
- `mc33BoundaryTopology.js`: cube-face contour segments and boundary-loop reconstruction;
- `mc33Connectivity.js`: bounded single-cell reference triangle-pattern fixtures and topology signatures;
- these do not constitute a complete MC33 patch triangulator or whole-grid extractor;
- `informationContract.js` has a scalar-only C0-S factory. Accepting C0-H/C0-E labels in validation does not mean those lanes are implemented;
- `marchingTetrahedra.js` is a real bounded whole-grid mesh extractor. It creates a stored scalar lattice, uses a fixed six-tetrahedra decomposition around the 000→111 diagonal, and determines triangle orientation from inside/outside tetrahedron vertex centroids. Its declared source field is `piecewise-linear-six-tetrahedra-v1`; analytic truth is used in separate measurement code, not for extraction orientation.

This S0a implementation should not inherit the older revival F-029 sampler-orientation defect. It is also not a corrected-MC33 implementation: its fixed tetrahedral split defines a different interpolant from cube-trilinear.

No Track C code was run in this session; the findings are source inspection only.


## 10. Tournament 0 source-level caveats — 2026-12-05

Read-only inspection of the v2 source revealed further gaps not covered by the 16/16 historical tests:

- A0 operation arrays and feature IDs are metadata; `contains()` delegates to the analytic truth scene. There is no independent replay/apply operation engine.
- B0 evaluates every cell centre in a dense `resolution^3` lattice, then retains only block coordinates and occupancy counts. It has no per-cell material payload, coordinate query, local update or planet-scale evidence. `estimatedPayloadBytes` is a formula, not measured memory.
- Only a C0-S information contract factory exists. C0-H/C0-E remain design lanes.
- `ExperimentSession.commit()` returns/stores mutable objects; there is no deep freeze/copy of committed evidence or candidate state. Existing tests do not attempt post-commit mutation.
- `getTruthScene()` shallow-copies definitions. Nested feature objects and transform arrays remain shared; the plane truth closures capture the same objects exposed as feature primitives. A consumer can mutate semantics without changing the declared scene version.

These are source-inspected risks, not failures demonstrated by running tests. They narrow what T0's historical 16/16 pass can support: bounded harness neutrality, not yet immutable/source-bound evidence authority or mature A0/B0 candidates.


## 11. Exact branch ancestry check — 2026-12-05

GitHub compare calls against the archive tip `3fae5b4a46189e5d36e42f5bcda6e07de20208d3` established:
- all 13 `lab/*` refs plus `foundation/grounding-v0` and `research/foundation-v0` have zero unique commits beyond the archive; they are historical checkpoints/ancestors, not independent bodies of work;
- `feature/plane-crease-certificate-v0` is exactly the same tip as the archive;
- `revival` is a strict descendant, 248 commits beyond the archive at the measured head;
- `research/track-c-c0` is genuinely divergent: 23 Track-C-only commits vs 138 archive-side commits, common base `3150013aa9def4dd6be966bdca4c1f5752e07b6a`;
- `research/tournament-0-foundation` is seven commits behind main and is its ancestor.

Thus a new session does not need to open every old branch. The historical branch labels can be resolved through ancestry; retrieval can focus on source/document changes unique to the actual donor lines.

## 12. Explicit matter-edit ownership boundary

The latest campaign discussion separates:
1. Feature Certificate v0 — semantic feature identity/equations;
2. Feature-Constrained Full-Fine Projection — labelled geometric output;
3. OwnershipLedger — material batch quantity/ownership transfers.

They are not yet composed. A future physical edit must state whether it is procedural void generation, recoverable excavation, displacement, or destructive removal. The edit operation, certificate revision, host-region revision and any material transfer need one recoverable causal identity. Geometry alone cannot decide material existence or ownership.

## 14. Sequencing review — current product and research gates — 2026-12-05

### Current product baseline is not the previously verified 13-entry baseline

The campaign phase record distinguishes the earlier 13-entry Workbench / TOP-001..004 v1 browser renders and 178/178 + 160-module + build report from the later 15-descriptor source with TOP-001..004 v2 sections, TOP-005 and TOP-006. The latter has isolated V8 test bodies/source runs, but no current native `npm test`, `npm run check`, `npm run build`, browser interaction review or Owner acceptance.

I inspected the connected Opera tabs. The active local route `http://127.0.0.1:8123/` returned `ERR_CONNECTION_REFUSED`; the only justified conclusion is that no listener was available at that moment. This is not a product failure and the reason is unknown. A direct container `git ls-remote` also failed because this environment could not resolve `github.com`. No test/build could be executed here, and no Actions workflow was run.

### Sequencing conflict resolved conservatively

Three source documents disagree on when the adaptive plane/wedge transition should proceed:
- Track C C0 says uniform scalar/Hermite causes must be separately measurable before adaptive LOD.
- TOP-008 says adaptive transition comes after credible full-fine curved-feature projection.
- TOP-009 proposes a plane/rotated-wedge transition experiment before extending the feature certificate to curved primitives.

TOP-009's exact dyadic lattice mapping remains useful source-level evidence, but its shared kernel is not implemented and the mapping does not prove transition-interior geometry, normal continuity or feature exit traces. The more conservative order is therefore selected for the next campaign checkpoint: current product delivery/Phase 2 and Phase 3 first; uniform C0-S/C0-H; C0-E; full-fine curved-feature authority; then adaptive transition integration. TOP-009 is **deferred, not rejected**.

This is a reversible sequencing recommendation, not an Owner-approved architecture decision. The campaign, handoff and convergence map were updated to share this order.
