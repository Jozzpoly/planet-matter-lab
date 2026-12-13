// @ts-check

import { OwnershipLedger } from '../matter/OwnershipLedger.js';
import { hashJson } from '../reports/stableHash.js';

export const DEFAULT_MAT001_MANIFEST = Object.freeze({
  schemaVersion: 1,
  experimentId: 'MAT-001',
  experimentVersion: 1,
  title: 'Authoritative ownership transfer',
  candidateId: 'transactional-ownership-ledger',
  candidateVersion: '0.1.0',
  seed: 'deterministic-no-rng',
  scaleClass: 'local-use',
  parameters: Object.freeze({ initialMass: 1000, extractedMass: 125.5, granularMass: 25.5 }),
  tolerances: Object.freeze({ massError: 1e-12, materialError: 1e-12, ownershipViolations: 0 }),
});

export const runMat001 = (manifest = DEFAULT_MAT001_MANIFEST) => {
  const started = performance.now();
  const { initialMass, extractedMass, granularMass } = manifest.parameters;
  if (!(initialMass > extractedMass && extractedMass > granularMass && granularMass > 0)) throw new Error('Invalid MAT-001 mass sequence.');
  const ledger = new OwnershipLedger();
  ledger.register({ id: 'planet-rock-001', owner: 'static-planet', mass: initialMass, composition: { rock: 0.82, iron: 0.18 }, provenance: ['procedural-base'] });
  const initialMaterials = ledger.massByMaterial();
  const fragmentId = ledger.commit(ledger.beginTransfer('planet-rock-001', 'dynamic-fragment', extractedMass));
  ledger.commit(ledger.beginTransfer(fragmentId, 'granular-active', granularMass));
  const finalMaterials = ledger.massByMaterial();
  const massError = Math.abs(ledger.totalMass() - initialMass);
  const materialError = Math.max(...Object.keys(initialMaterials).map((key) => Math.abs(initialMaterials[key] - finalMaterials[key])));
  const ownershipViolations = ledger.snapshot().filter((batch) => !batch.owner || !(batch.mass > 0)).length;
  const violations = [];
  if (massError > manifest.tolerances.massError) violations.push('Matter mass was not conserved.');
  if (materialError > manifest.tolerances.materialError) violations.push('Material composition was not conserved.');
  if (ownershipViolations > manifest.tolerances.ownershipViolations) violations.push('Ownership invariant violated.');
  const manifestHash = hashJson(manifest);
  return {
    schemaVersion: 1,
    reportId: `mat-001-${manifestHash}`,
    manifest: { ...manifest, parameters: { ...manifest.parameters }, tolerances: { ...manifest.tolerances } },
    manifestHash,
    status: violations.length ? 'fail' : 'pass',
    durationMs: performance.now() - started,
    invariantViolations: violations,
    metrics: { initialMass, finalMass: ledger.totalMass(), massError, materialError, ownershipViolations, batchCount: ledger.batches.size },
    evidence: { batches: ledger.snapshot(), materialTotals: finalMaterials },
  };
};
