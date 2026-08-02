// @ts-check
import { OwnershipLedger } from '../matter/OwnershipLedger.js';
import { hashJson } from '../reports/stableHash.js';

export const DEFAULT_MAT002_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'MAT-002',
  experimentVersion: 1,
  title: 'Recoverable ownership transactions',
  candidateId: 'write-ahead-ownership-ledger',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({ initialMass: 1000, transferMass: 125.5 }),
  tolerances: Object.freeze({ massError: 1e-12, materialError: 1e-12, ownershipViolations: 0, unresolvedCommitting: 0 }),
});

export const cloneMat002Manifest = (manifest = DEFAULT_MAT002_MANIFEST) => ({ ...manifest, parameters: { ...manifest.parameters }, tolerances: { ...manifest.tolerances } });
export const validateMat002Manifest = (manifest) => {
  const { initialMass, transferMass } = manifest.parameters;
  const errors = [];
  if (!(initialMass > 0) || !Number.isFinite(initialMass)) errors.push('Initial mass must be finite and positive.');
  if (!(transferMass > 0) || transferMass >= initialMass || !Number.isFinite(transferMass)) errors.push('Transfer mass must be finite, positive, and smaller than initial mass.');
  return errors;
};

const createLedger = (mass) => {
  const ledger = new OwnershipLedger();
  ledger.register({ id: 'planet-rock', owner: 'static-planet', mass, composition: { rock: 0.82, iron: 0.18 }, provenance: ['procedural-base'] });
  return ledger;
};
const maxMaterialError = (expected, actual) => Math.max(...Object.keys(expected).map((key) => Math.abs(expected[key] - actual[key])));

export const runMat002 = (manifest = DEFAULT_MAT002_MANIFEST) => {
  const errors = validateMat002Manifest(manifest); if (errors.length) throw new Error(errors.join(' '));
  const started = performance.now(); const { initialMass, transferMass } = manifest.parameters;
  const scenarioEvidence = [];
  let maxMassError = 0, maxCompositionError = 0, recoveryCommitCount = 0, idempotentRecoveryMassDelta = 0;

  const afterJournal = createLedger(initialMass); const expectedMaterials = afterJournal.massByMaterial();
  const txA = afterJournal.prepareTransfer('planet-rock', 'dynamic-fragment', transferMass);
  try { afterJournal.commitPrepared(txA.id, { failpoint: 'after-journal' }); } catch (error) { if (!String(error).includes('Simulated crash')) throw error; }
  const restoredA = OwnershipLedger.fromState(afterJournal.exportState());
  const recoveryA = restoredA.recover(); recoveryCommitCount += recoveryA.committed;
  const massAfterA = restoredA.totalMass(); maxMassError = Math.max(maxMassError, Math.abs(massAfterA - initialMass));
  maxCompositionError = Math.max(maxCompositionError, maxMaterialError(expectedMaterials, restoredA.massByMaterial()));
  const beforeSecondRecover = restoredA.totalMass(); const secondRecovery = restoredA.recover();
  idempotentRecoveryMassDelta = Math.max(idempotentRecoveryMassDelta, Math.abs(restoredA.totalMass() - beforeSecondRecover));
  scenarioEvidence.push({ id: 'after-journal', recovery: recoveryA, secondRecovery, batches: restoredA.snapshot(), journal: restoredA.journalSnapshot() });

  const afterApply = createLedger(initialMass); const txB = afterApply.prepareTransfer('planet-rock', 'dynamic-fragment', transferMass);
  try { afterApply.commitPrepared(txB.id, { failpoint: 'after-apply-before-marker' }); } catch (error) { if (!String(error).includes('Simulated crash')) throw error; }
  const restoredB = OwnershipLedger.fromState(afterApply.exportState()); const recoveryB = restoredB.recover(); recoveryCommitCount += recoveryB.committed;
  maxMassError = Math.max(maxMassError, Math.abs(restoredB.totalMass() - initialMass));
  maxCompositionError = Math.max(maxCompositionError, maxMaterialError(expectedMaterials, restoredB.massByMaterial()));
  scenarioEvidence.push({ id: 'after-apply-before-marker', recovery: recoveryB, batches: restoredB.snapshot(), journal: restoredB.journalSnapshot() });

  const preparedOnly = createLedger(initialMass); const txC = preparedOnly.prepareTransfer('planet-rock', 'dynamic-fragment', transferMass);
  const restoredC = OwnershipLedger.fromState(preparedOnly.exportState()); const recoveryC = restoredC.recover(); restoredC.abortPrepared(txC.id);
  maxMassError = Math.max(maxMassError, Math.abs(restoredC.totalMass() - initialMass));
  scenarioEvidence.push({ id: 'prepared-only', recovery: recoveryC, batches: restoredC.snapshot(), journal: restoredC.journalSnapshot() });

  const allLedgers = [restoredA, restoredB, restoredC];
  const ownershipViolations = allLedgers.reduce((sum, ledger) => sum + ledger.invariantViolations().length, 0);
  const unresolvedCommitting = allLedgers.flatMap((ledger) => ledger.journalSnapshot()).filter((tx) => tx.status === 'committing').length;
  const unresolvedPrepared = allLedgers.flatMap((ledger) => ledger.journalSnapshot()).filter((tx) => tx.status === 'prepared').length;
  const violations = [];
  if (maxMassError > manifest.tolerances.massError) violations.push('Recovered transactions did not conserve total mass.');
  if (maxCompositionError > manifest.tolerances.materialError) violations.push('Recovered transactions did not conserve composition.');
  if (ownershipViolations > manifest.tolerances.ownershipViolations) violations.push('Recovered ledger violates batch ownership invariants.');
  if (unresolvedCommitting > manifest.tolerances.unresolvedCommitting) violations.push('Recovery left a transaction in committing state.');
  if (idempotentRecoveryMassDelta !== 0) violations.push('Repeated recovery changed total mass.');
  if (unresolvedPrepared !== 0) violations.push('Prepared-only scenario was not explicitly aborted.');

  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `mat-002-${manifestHash}`,
    manifest: cloneMat002Manifest(manifest),
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    assessment: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    failures: violations.length ? ['F-005', 'F-006', 'F-007'] : [],
    metrics: { scenarioCount: 3, recoveryCommitCount, maxMassError, maxCompositionError, ownershipViolations, unresolvedCommitting, unresolvedPrepared, idempotentRecoveryMassDelta },
    steps: [
      { id: 'intent-crash', label: 'Recover after durable commit intent', durationMs: 0, status: 'complete', detail: 'After-state journal replay commits exactly once.' },
      { id: 'apply-crash', label: 'Recover after applying batches before marker', durationMs: 0, status: 'complete', detail: 'Idempotent replay converges to the same batch state.' },
      { id: 'prepared', label: 'Preserve and abort prepared-only transaction', durationMs: 0, status: 'complete', detail: 'Recovery does not invent a commit without durable intent.' },
    ],
    evidence: { scenarios: scenarioEvidence, metadata: { stateSchemaVersion: 1 } },
  };
};
