import test from 'node:test';
import assert from 'node:assert/strict';
import { OwnershipLedger } from '../src/core/matter/OwnershipLedger.js';
import { UniformCartesianField } from '../src/core/volume/UniformCartesianField.js';
import { createPlanetWorldQuery } from '../src/core/world/PlanetWorldQuery.js';

const sourceMassA = 194055 / 512;
const sourceMassB = 72387 / 512;
const sourceTotalMass = sourceMassA + sourceMassB;
const sourceSilicateMass = sourceMassA * 0.75 + sourceMassB * 0.2;
const sourceIronMass = sourceMassA * 0.25 + sourceMassB * 0.8;
const extractedMassA = 2338319 / 328440;
const extractedMassB = 1470029497 / 135129600;
const extractedTotalMass = extractedMassA + extractedMassB;
const expectedExtractedSilicate = extractedMassA * 0.75 + extractedMassB * 0.2;
const expectedExtractedIron = extractedMassA * 0.25 + extractedMassB * 0.8;

test('current scalar ownership ledger is a negative control: it conserves mass but loses local composition', () => {
  const ledger = new OwnershipLedger();
  ledger.register({
    id: 'mcc-001-source',
    owner: 'planet',
    mass: sourceTotalMass,
    composition: {
      silicate: sourceSilicateMass / sourceTotalMass,
      iron: sourceIronMass / sourceTotalMass,
    },
    provenance: ['mcc-001-reference-source'],
  });

  const transfer = ledger.beginTransfer('mcc-001-source', 'detached-fragment', extractedTotalMass);
  const fragmentId = ledger.commit(transfer);
  const fragment = ledger.snapshot().find((batch) => batch.id === fragmentId);
  assert.ok(fragment, 'the scalar ledger must create the detached batch');
  assert.ok(Math.abs(ledger.totalMass() - sourceTotalMass) < 1e-10, 'scalar mass is conserved');

  const sourceTotals = ledger.massByMaterial();
  assert.ok(Math.abs(sourceTotals.silicate - sourceSilicateMass) < 1e-10);
  assert.ok(Math.abs(sourceTotals.iron - sourceIronMass) < 1e-10);

  const assignedSilicate = fragment.mass * fragment.composition.silicate;
  const assignedIron = fragment.mass * fragment.composition.iron;
  const silicateError = assignedSilicate - expectedExtractedSilicate;
  const ironError = assignedIron - expectedExtractedIron;

  assert.ok(Math.abs(silicateError - 3.293910456976) < 1e-10);
  assert.ok(Math.abs(ironError + 3.293910456976) < 1e-10);
  assert.ok(Math.abs(silicateError + ironError) < 1e-10, 'the constituent error cancels while total mass remains conserved');
  assert.deepEqual(fragment.composition, ledger.snapshot().find((batch) => batch.id === 'mcc-001-source').composition,
    'partial transfer copies the aggregate source composition into the fragment');
});

test('binary occupancy-backed query exposes no spatial material identity', () => {
  const field = new UniformCartesianField({
    resolution: 8,
    cellSize: 1,
    sampler: (point) => Math.hypot(point.x, point.y, point.z) - 2,
  });
  assert.ok([...field.occupancy].every((value) => value === 0 || value === 1));
  assert.ok(field.occupiedCount() > 0, 'fixture contains stored solid cells');
  assert.equal(field.materials, undefined);
  assert.equal(field.materialIds, undefined);

  // Disable the construction-time analytic sampler: every later query must
  // read only the already stored occupancy bytes.
  field.sample = () => {
    throw new Error('query must not call the analytic sampler after population');
  };

  const sampleStoredOccupancy = (point) => {
    const coordinates = ['x', 'y', 'z'].map((axis, index) =>
      (point[axis] + field.halfExtent) / field.cellSize - field.offsetFractions[index]);
    const cell = coordinates.map(Math.floor);
    if (cell.some((value) => value < 0 || value >= field.resolution)) {
      return { status: 'outside-domain' };
    }
    return {
      status: 'resolved',
      value: field.get(...cell) === 1 ? -1 : 1,
    };
  };

  const query = createPlanetWorldQuery({
    worldId: 'MCC-001-negative-control',
    worldRevision: 0,
    fieldContract: {
      backendId: 'uniform-cartesian-binary-occupancy',
      valueSemantics: 'dimensionless binary occupancy sign proxy; not a distance',
      signConvention: 'positive-air-negative-solid',
      units: 'dimensionless',
      interpolation: 'piecewise-constant cell lookup',
      derivativeContinuity: 'discontinuous at cell boundaries; no gradient supplied',
      quality: 'approximate',
      authority: 'specimen-reference',
    },
    sampleField: sampleStoredOccupancy,
  });

  const solidSample = query.samplePoint({ x: 0, y: 0, z: 0 });
  assert.equal(solidSample.classification, 'solid');
  assert.deepEqual(solidSample.materialIdentity, { status: 'unavailable' });
  assert.deepEqual(solidSample.featureIdentity, { status: 'unavailable' });

  const airSample = query.samplePoint({ x: 3.5, y: 3.5, z: 3.5 });
  assert.equal(airSample.classification, 'air');
  assert.equal(query.samplePoint({ x: 4, y: 0, z: 0 }).status, 'outside-domain');
});
