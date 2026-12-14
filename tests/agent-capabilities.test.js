import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PROJECT_ROOT, createStaticServer } from '../scripts/serve.mjs';
const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');
const readMap = async () => JSON.parse(await read('agent-capabilities.json'));
const loadFixture = async () => {
  const map = await readMap();
  const packageJson = JSON.parse(await read('package.json'));
  const buildManifest = JSON.parse(await read('pml-build.json'));
  const readme = await read('README.md');
  const viewerHtml = await read('planet-viewer.html');
  const workbenchTests = await read('tests/workbench-link-state.test.js');
  const planetTests = await read('tests/planet-viewer-link-state.test.js');
  const instrumentPages = await Promise.all(['index.html','foundation-grounding.html','transition-stress.html','feature-projection.html','planet-viewer.html'].map(read));
  const serverSource = await read('scripts/serve.mjs');
  const cameraTests = await read('tests/cave-camera-presets.test.js');
  const ownerReceipt = JSON.parse(await read('evidence/native/2026-12-13-owner-gate.json'));
  return { map, packageJson, buildManifest, readme, viewerHtml, workbenchTests, planetTests, instrumentPages, serverSource, cameraTests, ownerReceipt };
};
const addGroup = (name, check) => test('capability map / ' + name, async () => check(await loadFixture()));
addGroup("schema and Owner receipts", ({map,ownerReceipt}) => {
  assert.equal(map.schema, 'pml.agent-capability-map');
  assert.equal(map.schemaVersion, 1);
  assert.equal(map.selfValidation.testFile, 'tests/agent-capabilities.test.js');
  assert.equal(map.selfValidation.nativeExecution, 'pending-after-build-artifact-fix');
  assert.deepEqual(map.latestOwnerNativeRun, ownerReceipt);
  assert.equal(ownerReceipt.evidenceKind, 'owner-supplied-command-receipt');
  assert.equal(ownerReceipt.package.testedCommit, '3e83897425ebe74f80a942d455c6948376fbe1c9');
  assert.equal(ownerReceipt.package.sourceCheckpoint, '13d6d44d7ef3c967bc311bf712310490a8defada');
  assert.equal(ownerReceipt.package.testCheckpoint, ownerReceipt.package.sourceCheckpoint);
  assert.equal(ownerReceipt.commands.find((entry) => entry.command === 'npm test')?.passed, 442);
  assert.equal(ownerReceipt.commands.find((entry) => entry.command === 'npm test')?.failed, 0);
  assert.equal(ownerReceipt.commands.find((entry) => entry.command === 'npm run check')?.javascriptModules, 248);
  assert.equal(ownerReceipt.commands.find((entry) => entry.command === 'npm run build')?.status, 'passed');
  assert.equal(map.latestNativeGate.receiptId, ownerReceipt.receiptId);
  assert.equal(map.latestOwnerNativeGate.receiptId, ownerReceipt.receiptId);
  assert.equal(map.previousOwnerNativeRun.testedCommit, 'b80b554fa138ec4ad2eee24d781a5ab36aa6ac21');
  assert.equal(map.olderOwnerNativeRun.testedCommit, 'b5faa6bdff5b9d14d2b081da426ec262c644e16d');
  const priorRegressionRun = map.priorRegressionOwnerRun;
  assert.equal(priorRegressionRun.testedCommit, 'e2b257f9f9e2c4d9d3ea6b9f0270edea2929439e');
  assert.equal(priorRegressionRun.npmTest.total, 391);
  assert.equal(priorRegressionRun.npmTest.passed, 386);
  assert.equal(priorRegressionRun.npmTest.failed, 5);
  assert.equal(priorRegressionRun.npmTest.failures.length, 5);
});
addGroup("repository, runtime and discovery links", ({map,buildManifest,packageJson,readme,instrumentPages,serverSource}) => {
  assert.equal(map.source.repository, 'Jozzpoly/planet-matter-lab');
  assert.equal(map.source.workingRef, buildManifest.branch);
  assert.equal(map.source.defaultBranch, buildManifest.branch);
  assert.equal(map.source.defaultBranchPolicy, 'canonical-writable');
  assert.equal(map.buildProvenance.manifestPath, 'pml-build.json');
  assert.equal(map.buildProvenance.sourceCodeCheckpoint, buildManifest.sourceCodeCheckpoint);
  assert.equal(map.buildProvenance.sourceTestCheckpoint, buildManifest.sourceTestCheckpoint);
  assert.equal(buildManifest.repository, map.source.repository);
  assert.equal(buildManifest.branch, map.source.workingRef);

  assert.ok(map.source.mainWritePolicy.includes('sole canonical development line'));
  assert.ok(map.source.mainWritePolicy.includes('Do not rewrite history'));
  assert.equal(map.source.snapshotPolicyKind, 'committed-snapshot-requires-current-head-resolution');
  assert.equal(map.runtime.node, packageJson.engines.node);
  assert.equal(map.runtime.startCommand, 'npm run serve');
  assert.equal(map.runtime.defaultAddress, 'http://127.0.0.1:8123/');
  assert.equal(map.runtime.addressScopeKind, 'host-loopback-only');
  assert.equal(map.runtime.remoteAccessKind, 'not-provided-by-local-static-server');
  assert.ok(readme.includes('agent-capabilities.json'));
  for (const html of instrumentPages) {
    assert.match(html, /<link rel="alternate" type="application\/json" title="Planet Matter Lab agent capability map" href="\.\/agent-capabilities\.json" \/>/);
  }
  assert.ok(serverSource.includes('Agent capability map:'));
});
addGroup("entrypoints and source-path integrity", async ({map}) => {
  const entryIds = map.entrypoints.map((entry) => entry.id);
  assert.equal(new Set(entryIds).size, entryIds.length);
  for (const entry of map.entrypoints) {
    const file = entry.path === './' ? 'index.html' : entry.path.replace(/^\.\//, '');
    assert.ok(!file.startsWith('/') && !file.split('/').includes('..'), entry.id);
    await access(new URL('../' + file, import.meta.url));
  }

  const contractIds = map.linkContracts.map((contract) => contract.id);
  assert.equal(new Set(contractIds).size, contractIds.length);
  for (const contract of map.linkContracts) {
    assert.ok(contract.sourcePaths.length > 0, contract.id);
    for (const sourcePath of contract.sourcePaths) {
      assert.ok(!sourcePath.startsWith('/') && !sourcePath.split('/').includes('..'), sourcePath);
      await access(new URL('../' + sourcePath, import.meta.url));
    }
  }

});
addGroup("Workbench contract", ({map,workbenchTests}) => {
  const workbench = map.linkContracts.find((contract) => contract.id === 'workbench-full-state');
  assert.equal(workbench.contractVersion, 'pmlw=1');
  assert.equal(workbench.verification.focusedUnitTests.authoredCases, (workbenchTests.match(/test\(/g) ?? []).length);
  assert.equal(workbench.verification.focusedUnitTests.status, 'not-run-in-native-node');
  assert.equal(workbench.verification.reachability.PERMITTED, 'observed');
  assert.equal(workbench.verification.reachability.PATH_COMPLETE, 'pass');
  assert.equal(workbench.verification.reachability.EXECUTION_PASS, 'pass');
  assert.equal(workbench.verification.reachability.effectStatus, 'report-produced');
  assert.equal(workbench.verification.browserObservation.reportId, 'top-004-3d435d19');
  assert.equal(workbench.verification.browserObservation.runIntegrity, 'Pass');
  assert.equal(workbench.verification.invalidManifestObservation.outcome, 'rejected-atomically');
  assert.notEqual(workbench.verification.reachability.OWNER_PRODUCT_PASS, 'pass');
});
addGroup("Planet Viewer contract", ({map,planetTests,viewerHtml}) => {
  const planet = map.linkContracts.find((contract) => contract.id === 'planet-specimen-view-state');
  assert.equal(planet.contractVersion, 'pml=1');
  assert.equal(planet.buildId, 'PML-PLANET-001-PRESENCE-V0');
  assert.equal(planet.verification.focusedUnitTests.passed, (planetTests.match(/test\(/g) ?? []).length);
  assert.ok(viewerHtml.includes(planet.buildId));
  assert.equal(planet.verification.reachability.PERMITTED, 'observed');
  assert.equal(planet.verification.reachability.PATH_COMPLETE, 'pass');
  assert.equal(planet.verification.reachability.EXECUTION_PASS, 'pass');
  assert.equal(planet.verification.reachability.effectStatus, 'restored-state-observed');
  assert.equal(planet.verification.browserObservation.webgl2, 'ready');
  assert.equal(planet.verification.browserObservation.visibleRestorationStatus, 'RESTORED FROM LINK');
  assert.notEqual(planet.verification.reachability.OWNER_PRODUCT_PASS, 'pass');
});
addGroup("radial CAVE Inspect contract", ({map,instrumentPages,cameraTests}) => {
  const cave = map.linkContracts.find((contract) => contract.id === 'cave-001-inspect-world');
  const caveEntry = map.entrypoints.find((entry) => entry.id === 'cave-001-inspect');
  assert.ok(caveEntry);
  assert.equal(caveEntry.path, './planet-viewer.html');
  assert.equal(caveEntry.routeQuery, '?world=CAVE-001&view=entrance&mode=mesh');
  assert.equal(caveEntry.buildId, 'PML-CAVE-001-INSPECT-V0');
  assert.ok(instrumentPages[4].includes('planet-viewer.html?world=CAVE-001'));
  assert.ok(cave);
  assert.equal(cave.contractVersion, 'world=CAVE-001');
  assert.deepEqual(cave.parameters, ['world', 'profile', 'view', 'mode', 'cameraVersion', 'camera']);
  assert.match(cave.address, /cameraVersion=1&camera=/);
  assert.equal(cave.buildId, 'PML-CAVE-001-INSPECT-V0');
  assert.ok(cave.sourcePaths.includes('pml-build.json'));
  assert.equal(map.buildProvenance.manifestPath, 'pml-build.json');
  assert.equal(map.buildProvenance.validationStatus, 'pending-native-and-browser-verification');
  assert.equal(cave.verification.reachability.EXPOSED, 'pass');
  assert.equal(cave.verification.reachability.PATH_COMPLETE, 'pass');
  assert.equal(cave.verification.reachability.EXECUTION_PASS, 'partial');
  assert.equal(cave.verification.reachability.effectStatus, 'partial-historical-browser-observation');
  assert.equal(cave.verification.cameraPresetTests.authoredCases, (cameraTests.match(/test\(/g) ?? []).length);
  assert.equal(cave.verification.cameraPresetTests.status, 'native-package-test-pending-after-build-artifact-fix');
  assert.equal(cave.verification.cameraPresetTests.historicalCasesInLastFullGate, 8);
  assert.equal(cave.verification.cameraPresetTests.requiresFreshExactPackageGate, true);
  assert.equal(cave.verification.browserObservation.webgl2, 'ready');
  assert.equal(cave.verification.browserObservation.screenshotCaptured, true);
  assert.equal(cave.verification.browserObservation.scopeKind, 'historical-radial-profile-only');
  assert.equal(cave.verification.browserObservation.statesInspected, 6);
  assert.equal(cave.verification.browserObservation.states.length, 6);
  assert.equal(cave.verification.reachability.OWNER_PRODUCT_PASS, 'not-assessed');
  assert.equal(cave.productMode, 'inspect-only');
  assert.equal(cave.collisionAuthority, false);
});
addGroup("walkable-room candidate contract", ({map}) => {
  const walkableEntry = map.entrypoints.find((entry) => entry.id === 'cave-walkable-room-v1');
  assert.ok(walkableEntry);
  assert.equal(walkableEntry.routeQuery, '?world=CAVE-001&profile=walkable-room-v1&view=entrance&mode=mesh');
  assert.equal(walkableEntry.buildId, 'PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL');
  const walkable = map.linkContracts.find((contract) => contract.id === 'cave-walkable-room-v1-inspect');
  assert.ok(walkable);
  assert.deepEqual(walkable.parameters, ['world', 'profile', 'view', 'mode', 'cameraVersion', 'camera']);
  assert.equal(walkable.verification.focusedUnitTests.authoredCases, 5);
  assert.equal(walkable.verification.browserObservation.status, 'not-run-on-this-branch-profile');
  assert.equal(walkable.verification.reachability.OWNER_PRODUCT_PASS, 'not-assessed');
  assert.equal(walkable.productMode, 'inspect-only');
  assert.equal(walkable.collisionAuthority, false);
});
addGroup("historical receipts and current release gates", ({map,ownerReceipt,buildManifest}) => {
  const historicalOwnerRun = map.historicalOwnerNativeRun;
  assert.equal(historicalOwnerRun.archiveCommit, 'dd72e624c305bd091523bdd3a4ff9e7c0b6aa93e');
  assert.equal(historicalOwnerRun.sourceCheckpoint, 'de1626b6880064451cd46f6c1763708d74e0c5b3');
  assert.equal(historicalOwnerRun.testCheckpoint, '2c04c6c19225b8db0416f585605a9910e91f13e8');
  assert.equal(historicalOwnerRun.npmTest.total, 385);
  assert.equal(historicalOwnerRun.npmTest.passed, 385);
  assert.equal(historicalOwnerRun.npmTest.failed, 0);
  assert.equal(historicalOwnerRun.scopeKind, 'exact-historical-archive-only');
  assert.equal(historicalOwnerRun.appliesOnlyToRecordedArchive, true);
  assert.equal(map.releaseGates.statuses.nativeTests, 'pending-after-build-artifact-fix');
  assert.equal(map.releaseGates.statuses.syntaxCheck, 'pending-after-build-artifact-fix');
  assert.equal(map.releaseGates.statuses.staticBuild, 'pending-after-build-artifact-fix');
  assert.equal(map.releaseGates.statuses.browser, 'partial-historical-radial-profile-only');
  assert.equal(map.releaseGates.statuses.walkableRoomBrowser, 'not-run');
  assert.equal(map.releaseGates.currentCheckpoint.sourceTestCommit, buildManifest.sourceTestCheckpoint);
  assert.equal(map.releaseGates.currentCheckpoint.nativePackage, 'pending');
  assert.equal(map.currentEvidenceOverride.nativePackageGate.lastCompletedOwnerReceipt, 'evidence/native/2026-12-13-owner-gate.json');
  assert.equal(map.currentEvidenceOverride.nativePackageGate.lastCompletedPackageCommit, ownerReceipt.package.testedCommit);
  const planet = map.linkContracts.find((contract) => contract.id === 'planet-specimen-view-state');
  assert.equal(planet.verification.browserObservation.scopeKind, 'historical-link-control-v1-observation');
});
addGroup("Presence and latest browser observations", ({map}) => {
  const presence = map.latestOwnerObservation;
  assert.equal(presence.buildId, 'PML-PLANET-001-PRESENCE-V0');
  assert.equal(presence.ownerLocalChecks.npmTest.total, 352);
  assert.equal(presence.ownerLocalChecks.npmTest.passed, 352);
  assert.equal(presence.ownerLocalChecks.npmTest.failed, 0);
  assert.equal(presence.ownerLocalChecks.npmRunCheck.javascriptModules, 218);
  assert.equal(presence.ownerLocalChecks.npmRunBuild.status, 'passed');
  assert.equal(presence.browserInspection.chrome.webgl2, 'ready');
  assert.equal(presence.ownerProductAcceptance, 'not-accepted');

  const defaultRun = map.linkContracts.find((contract) => contract.id === 'workbench-default-experiment');
  assert.equal(defaultRun.verification.liveObservation.registeredDefaultRuns, 15);
  assert.equal(defaultRun.verification.liveObservation.runIntegrity, '15/15 Pass');
  assert.equal(defaultRun.verification.reachability.EFFECT_PASS, 'report-produced');
  assert.equal(defaultRun.verification.reachability.OWNER_PRODUCT_PASS, 'not-assessed');

  assert.equal(map.lastObservedBrowserBuild.observationScopeKind, 'historical-link-control-v1-observation');
  assert.equal(map.lastObservedBrowserBuild.newPlanetLinkControlLoaded, true);
  assert.equal(map.lastObservedBrowserBuild.newWorkbenchPmlwLoaded, true);
  assert.equal(map.releaseGates.statuses.ownerProductAcceptance, 'not-assessed');
  assert.equal(map.safety.linkContractsAreReadOnly, true);
});
test('capability map / HTTP static-server contract', async () => {
  const server = createStaticServer({ root: PROJECT_ROOT });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const url = 'http://127.0.0.1:' + address.port + '/agent-capabilities.json';
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/);
    assert.equal(response.headers.get('cache-control'), 'no-store');

    const served = await response.json();
    const disk = await readMap();
    assert.deepEqual(served, disk);

    const head = await fetch(url, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.match(head.headers.get('content-type') ?? '', /^application\/json\b/);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
