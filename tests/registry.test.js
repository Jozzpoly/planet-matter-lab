import test from 'node:test';
import assert from 'node:assert/strict';
import { experimentRegistry } from '../src/core/registry/catalog.js';
import { validateRunRecord } from '../src/core/registry/runRecord.js';
import { serializeReport } from '../src/core/reports/serializeReport.js';

test('registry exposes unique ordered experiment descriptors', () => {
  const descriptors = experimentRegistry.list();
  assert.equal(new Set(descriptors.map((entry) => entry.key)).size, descriptors.length);
  assert.deepEqual(descriptors.map((entry) => entry.key), ['GEO-001@1','GEO-002@1','GEO-003@1','MAT-001@1','MAT-002@1','CAR-001@1','CAR-002@1','SUR-001@1','SUR-002@1','TOP-001@2','TOP-002@2','TOP-003@2','TOP-004@2','TOP-005@1','TOP-006@1']);
});

test('registry runs every default manifest through schema v1', () => {
  for (const descriptor of experimentRegistry.list()) {
    const manifest = experimentRegistry.createManifest(descriptor.key);
    if (descriptor.key === 'CAR-001@1') { manifest.parameters.resolution = 24; manifest.parameters.sliceIndex = 12; }
    if (descriptor.key === 'CAR-002@1') manifest.parameters.resolution = 24;
    if (descriptor.key === 'TOP-001@2') manifest.parameters.cellResolution = 32;
    if (descriptor.key === 'TOP-002@2') manifest.parameters.cellResolution = 32;
    if (descriptor.key === 'TOP-003@2') manifest.parameters.cellResolution = 32;
    if (descriptor.key === 'TOP-004@2') manifest.parameters.cellResolution = 30;
    const record = experimentRegistry.run(descriptor.key, manifest);
    assert.deepEqual(validateRunRecord(record), [], descriptor.key);
    assert.equal(record.experimentKey, descriptor.key);
    assert.ok(record.metrics.length > 0);
    if (descriptor.key === 'TOP-005@1') {
      assert.equal(record.integrityStatus, 'pass');
      assert.equal(record.candidateAssessment, 'fail');
      assert.equal(record.metrics.find((metric) => metric.id === 'sectionMismatchCount').value, 13);
      assert.equal(record.metrics.find((metric) => metric.id === 'sectionCount').value, 18);
    }
    if (descriptor.key === 'TOP-006@1') {
      assert.equal(record.integrityStatus, 'pass');
      assert.equal(record.candidateAssessment, 'fail');
      assert.equal(record.metrics.find((metric) => metric.id === 'sampledFieldMismatchCount').value, 12);
      assert.equal(record.metrics.find((metric) => metric.id === 'meshMismatchCount').value, 13);
      assert.equal(record.metrics.find((metric) => metric.id === 'meshVsFieldMismatchCount').value, 4);
      assert.equal(record.evidence.section.fieldSegmentCount, 0);
      assert.equal(record.evidence.section.fieldTopology.closedLoopCount, 0);
      assert.equal(record.evidence.section.candidateTopology.closedLoopCount, 6);
    }
    assert.doesNotThrow(() => JSON.parse(serializeReport(record)));
  }
});

test('serializer converts typed arrays without experiment-specific assumptions', () => {
  const text = serializeReport({ evidence: { a: new Uint8Array([1,2]), b: new Float32Array([0.5]) } });
  assert.deepEqual(JSON.parse(text), { evidence: { a: [1,2], b: [0.5] } });
});
