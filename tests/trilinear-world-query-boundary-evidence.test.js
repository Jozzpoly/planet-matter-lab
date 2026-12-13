// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';

const specimenFor = (sampler) => {
  const grid = new ScalarVertexGrid({ cellResolution: 4, cellSize: 1, sampler });
  return {
    grid,
    metadata: {
      specimenId: 'CAVE-001',
      specimenVersion: 2,
      geometryProfile: 'walkable-room-v1',
      fieldSignConvention: 'positive-air-negative-solid',
    },
  };
};

test('CAVE query preserves conservative point status and exposes an additive one-sided evidence method', () => {
  const query = createTrilinearWorldQuery({
    specimen: specimenFor((point) => point.x),
    worldId: 'cave-world-A',
    worldRevision: 7,
  });
  const point = { x: 0, y: 0.2, z: 0.3 };
  const pointResult = query.samplePoint(point);
  const evidence = query.sampleBoundaryNormalEvidence(point);

  assert.equal(pointResult.status, 'resolved');
  assert.equal(pointResult.classification, 'boundary');
  assert.equal(pointResult.field.gradientStatus, 'unresolved-cell-boundary-gradient');
  assert.equal(pointResult.field.gradient, null);
  assert.equal(evidence.status, 'available');
  assert.equal(evidence.boundaryDimension, 1);
  assert.equal(evidence.oneSided.length, 2);
  assert.equal(evidence.world.id, 'cave-world-A');
  assert.equal(evidence.world.revision, 7);
  assert.deepEqual(evidence.normalCone.axis, [1, 0, 0]);
  assert.equal(query.world, pointResult.world);
});

test('CAVE query exposes kink evidence without converting it into a selected point gradient', () => {
  const query = createTrilinearWorldQuery({
    specimen: specimenFor((point) => point.x < 0
      ? point.x + point.y + point.z
      : 2 * point.x + point.y + point.z),
  });
  const point = { x: 0, y: 0, z: 0 };
  const pointResult = query.samplePoint(point);
  const evidence = query.sampleBoundaryNormalEvidence(point);

  assert.equal(pointResult.field.gradientStatus, 'unresolved-cell-boundary-gradient');
  assert.equal(pointResult.field.gradient, null);
  assert.equal(evidence.status, 'available');
  assert.equal(evidence.oneSided.length, 8);
  assert.ok(evidence.normalCone.maximumPairwiseAngleRadians > 0.1);
  assert.equal(evidence.world.id, 'CAVE-001');
});

test('CAVE query keeps outside-domain evidence separate from incomplete neighbourhoods', () => {
  const query = createTrilinearWorldQuery({
    specimen: specimenFor((point) => point.x + point.y + point.z),
  });
  const outside = query.sampleBoundaryNormalEvidence({ x: -2.01, y: 0.2, z: 0.3 });
  const domainEdge = query.sampleBoundaryNormalEvidence({ x: -2, y: 0.2, z: 0.3 });
  assert.equal(outside.status, 'outside-domain');
  assert.equal(domainEdge.status, 'incomplete-neighborhood');
  assert.equal(outside.world.id, 'CAVE-001');
  assert.equal(domainEdge.world.revision, 2);
});
