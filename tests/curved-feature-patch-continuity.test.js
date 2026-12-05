import test from 'node:test';
import assert from 'node:assert/strict';
import { createCurvedFeatureCertificate, evaluateCurvedFeatureCertificate } from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeatureMesh } from '../src/core/features/CurvedFeatureProjection.js';
import { extractSphereCylinderFeaturePatch, extractSphereCylinderFeaturePatches } from '../src/core/features/CurvedFeaturePatchProjection.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../src/core/surface/meshTopology.js';

const makeCertificate = (axis = { x: 1, y: 0, z: 0 }, suffix = 'x') => createCurvedFeatureCertificate({
  id: `feature:patch-continuity:${suffix}`,
  revision: 0,
  ownerOperationId: `operation:patch-continuity:${suffix}`,
  hostFieldId: 'field:host:sphere',
  hostSurfaceId: 'surface:host:sphere',
  boreSurfaceId: 'surface:bore:cylinder',
  positiveRimId: 'rim:bore:positive',
  negativeRimId: 'rim:bore:negative',
  hostCenter: { x: 0, y: 0, z: 0 },
  hostRadius: 10,
  boreAxisDirection: axis,
  boreRadius: 4 / 3,
});

const subsetPositions = (mesh, surfaceId) => {
  const output = [];
  for (let triangle = 0; triangle < mesh.triangleCount; triangle += 1) {
    if (mesh.triangleSurfaceIds[triangle] !== surfaceId) continue;
    const offset = triangle * 9;
    output.push(...mesh.positions.slice(offset, offset + 9));
  }
  return new Float32Array(output);
};

const arraysEqual = (a, b) => {
  assert.equal(a.length, b.length);
  for (let index = 0; index < a.length; index += 1) assert.equal(a[index], b[index], `array index ${index}`);
};

const verifyPatchAssembly = (certificate, patchCount) => {
  const options = { axialSegments: 64, angularSegments: 64, axialDistribution: 'cosine-end-refined', patchCount };
  const monolithic = extractSphereCylinderFeatureMesh(certificate, options);
  const partitioned = extractSphereCylinderFeaturePatches(certificate, options);
  const topology = analyzeMeshTopology(partitioned.positions, 1e-5);

  assert.equal(partitioned.patches.length, patchCount);
  assert.equal(partitioned.triangleCount, monolithic.triangleCount);
  assert.equal(partitioned.positions.length, monolithic.positions.length);
  assert.equal(partitioned.triangleSurfaceIds.length, partitioned.triangleCount);
  assert.equal(partitioned.metadata.patchCount, patchCount);
  assert.equal(partitioned.metadata.axialDistribution, 'cosine-end-refined');
  assert.equal(canonicalTriangleHash(partitioned.positions, 1e-6), canonicalTriangleHash(monolithic.positions, 1e-6));
  assert.equal(
    canonicalTriangleHash(subsetPositions(partitioned, certificate.host.id), 1e-6),
    canonicalTriangleHash(subsetPositions(monolithic, certificate.host.id), 1e-6),
  );
  assert.equal(
    canonicalTriangleHash(subsetPositions(partitioned, certificate.bore.id), 1e-6),
    canonicalTriangleHash(subsetPositions(monolithic, certificate.bore.id), 1e-6),
  );

  assert.equal(topology.connectedComponentCount, 1);
  assert.equal(topology.eulerCharacteristic, 0);
  assert.equal(topology.components[0].genus, 1);
  assert.equal(topology.boundaryEdgeCount, 0);
  assert.equal(topology.nonManifoldEdgeCount, 0);
  assert.equal(topology.degenerateFaceCount, 0);

  const perPatchTriangles = 4 * (64 / patchCount) * 64;
  for (let index = 0; index < patchCount; index += 1) {
    const patch = partitioned.patches[index];
    assert.equal(patch.patchIndex, index);
    assert.equal(patch.triangleCount, perPatchTriangles);
    assert.equal(patch.hostTriangleCount, perPatchTriangles / 2);
    assert.equal(patch.boreTriangleCount, perPatchTriangles / 2);
    assert.equal(patch.triangleSurfaceIds.length, patch.triangleCount);
    assert.ok(patch.triangleSurfaceIds.slice(0, patch.hostTriangleCount).every((id) => id === certificate.host.id));
    assert.ok(patch.triangleSurfaceIds.slice(patch.hostTriangleCount).every((id) => id === certificate.bore.id));

    const independentlyRebuilt = extractSphereCylinderFeaturePatch(certificate, { ...options, patchIndex: index });
    arraysEqual(independentlyRebuilt.positions, patch.positions);
    assert.deepEqual(independentlyRebuilt.triangleSurfaceIds, patch.triangleSurfaceIds);

    for (const boundary of [patch.startBoundary, patch.endBoundary]) {
      assert.equal(boundary.hostPositions.length, 64 * 3);
      assert.equal(boundary.borePositions.length, 64 * 3);
      assert.equal(boundary.hostNormals.length, 64 * 3);
      assert.equal(boundary.boreNormals.length, 64 * 3);
      for (let vertex = 0; vertex < 64; vertex += 1) {
        const offset = vertex * 3;
        const hostPoint = { x: boundary.hostPositions[offset], y: boundary.hostPositions[offset + 1], z: boundary.hostPositions[offset + 2] };
        const borePoint = { x: boundary.borePositions[offset], y: boundary.borePositions[offset + 1], z: boundary.borePositions[offset + 2] };
        assert.ok(Math.abs(evaluateCurvedFeatureCertificate(certificate, hostPoint).hostValue) < 5e-6);
        assert.ok(Math.abs(evaluateCurvedFeatureCertificate(certificate, borePoint).boreValue) < 5e-6);
      }
    }
  }

  for (let index = 0; index < patchCount - 1; index += 1) {
    const left = partitioned.patches[index];
    const right = partitioned.patches[index + 1];
    assert.equal(left.axialEndIndex, right.axialStartIndex);
    assert.equal(left.endBoundary.id, right.startBoundary.id);
    arraysEqual(left.endBoundary.hostPositions, right.startBoundary.hostPositions);
    arraysEqual(left.endBoundary.borePositions, right.startBoundary.borePositions);
    arraysEqual(left.endBoundary.hostNormals, right.startBoundary.hostNormals);
    arraysEqual(left.endBoundary.boreNormals, right.startBoundary.boreNormals);
  }

  assert.equal(partitioned.patches[0].startBoundary.id, certificate.rims.find((rim) => rim.axialSide === 'negative').id);
  assert.equal(partitioned.patches.at(-1).endBoundary.id, certificate.rims.find((rim) => rim.axialSide === 'positive').id);
  return partitioned;
};

test('two, four and eight axial patches reassemble the exact monolithic host+bore mesh with no seams', () => {
  const certificate = makeCertificate();
  for (const patchCount of [2, 4, 8]) verifyPatchAssembly(certificate, patchCount);
});

test('patch interfaces retain exact shared boundaries and closed topology for rotated and oblique bore axes', () => {
  for (const [suffix, axis] of [
    ['y', { x: 0, y: 1, z: 0 }],
    ['oblique', { x: 2, y: 3, z: 4 }],
    ['oblique-negative', { x: -3, y: 5, z: -2 }],
  ]) {
    verifyPatchAssembly(makeCertificate(axis, suffix), 4);
  }
});

test('patch extraction rejects invalid partition counts and indices without returning partial geometry', () => {
  const certificate = makeCertificate();
  assert.throws(() => extractSphereCylinderFeaturePatches(certificate, { axialSegments: 64, patchCount: 3 }), /positive divisor/);
  assert.throws(() => extractSphereCylinderFeaturePatch(certificate, { axialSegments: 64, patchCount: 4, patchIndex: 4 }), /existing axial patch/);
  assert.throws(() => extractSphereCylinderFeaturePatch(certificate, { axialSegments: 64, patchCount: 4, axialDistribution: 'invalid' }), /axialDistribution/);
});
