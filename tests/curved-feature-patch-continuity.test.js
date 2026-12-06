import test from 'node:test';
import assert from 'node:assert/strict';
import { createCurvedFeatureCertificate, evaluateCurvedFeatureCertificate } from '../src/core/features/CurvedFeatureCertificate.js';
import { extractSphereCylinderFeatureMesh } from '../src/core/features/CurvedFeatureProjection.js';
import { extractSphereCylinderFeaturePatch, extractSphereCylinderFeaturePatches } from '../src/core/features/CurvedFeaturePatchProjection.js';
import { analyzeMeshTopology, canonicalTriangleHash } from '../src/core/surface/meshTopology.js';

const makeCertificate = (axis = { x: 1, y: 0, z: 0 }, suffix = 'x', revision = 0) => createCurvedFeatureCertificate({
  id: `feature:patch-continuity:${suffix}`,
  revision,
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

const assertBoundaryEqual = (a, b) => {
  assert.equal(a.id, b.id);
  assert.deepEqual(a.fraction, b.fraction);
  assert.equal(a.featureId, b.featureId);
  assert.equal(a.certificateRevision, b.certificateRevision);
  assert.equal(a.certificateSignature, b.certificateSignature);
  arraysEqual(a.hostPositions, b.hostPositions);
  arraysEqual(a.borePositions, b.borePositions);
  arraysEqual(a.hostNormals, b.hostNormals);
  arraysEqual(a.boreNormals, b.boreNormals);
};

const verifyPatchAssembly = (certificate, patchCount) => {
  const options = { axialSegments: 64, angularSegments: 64, axialDistribution: 'cosine-end-refined', patchCount };
  const monolithic = extractSphereCylinderFeatureMesh(certificate, options);
  const partitioned = extractSphereCylinderFeaturePatches(certificate, options);
  const topology = analyzeMeshTopology(partitioned.positions, 1e-5);

  assert.equal(partitioned.patches.length, patchCount);
  assert.equal(partitioned.placements.length, patchCount);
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
    assert.equal(partitioned.placements[index].patchIndex, index);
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
    const leftPlacement = partitioned.placements[index];
    const rightPlacement = partitioned.placements[index + 1];
    assert.equal(leftPlacement.axialEndIndex, rightPlacement.axialStartIndex);
    assertBoundaryEqual(left.endBoundary, right.startBoundary);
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


test('P0: one-sided reallocation changes only the target artifact and assembly layout', () => {
  const certificate = makeCertificate();
  const baseline = extractSphereCylinderFeaturePatches(certificate, { patchAxialSegments: [16, 16, 16, 16], angularSegments: 64 });
  const refined = extractSphereCylinderFeaturePatches(certificate, { patchAxialSegments: [49, 16, 16, 16], angularSegments: 64 });
  assert.notDeepEqual(baseline.patches[0].key, refined.patches[0].key);
  assert.notEqual(baseline.patches[0].localContentSignature, refined.patches[0].localContentSignature);
  for (const index of [1, 2, 3]) {
    assert.deepEqual(baseline.patches[index].key, refined.patches[index].key, 'patch ' + index + ' key');
    assert.equal(baseline.patches[index].localContentSignature, refined.patches[index].localContentSignature);
    arraysEqual(baseline.patches[index].positions, refined.patches[index].positions);
    assert.deepEqual(baseline.patches[index].triangleSurfaceIds, refined.patches[index].triangleSurfaceIds);
    assertBoundaryEqual(baseline.patches[index].startBoundary, refined.patches[index].startBoundary);
    assertBoundaryEqual(baseline.patches[index].endBoundary, refined.patches[index].endBoundary);
  }
  assert.deepEqual(Array.from(baseline.layout.axialOffsets), [0, 16, 32, 48, 64]);
  assert.deepEqual(Array.from(refined.layout.axialOffsets), [0, 49, 65, 81, 97]);
  assert.notEqual(baseline.layout.id, refined.layout.id);
  assert.equal(refined.placements[1].axialStartIndex, 49);
  assert.equal(refined.placements[1].axialEndIndex, 65);
  for (const artifact of refined.patches) {
    for (const globalField of ['patchIndex', 'patchCount', 'axialStartIndex', 'axialEndIndex', 'axialIndex', 'metadata']) {
      assert.equal(globalField in artifact, false, globalField + ' must remain assembly-only');
    }
    assert.equal(artifact.bufferOwnership, 'artifact-owned; consumers must not mutate; publication must copy');
  }
});

test('P0: rational boundary IDs canonicalize equivalent fractions and preserve exact rings', () => {
  const certificate = makeCertificate();
  const quarterFromFour = extractSphereCylinderFeaturePatch(certificate, { localAxialSegments: 8, patchCount: 4, patchIndex: 1, angularSegments: 32 });
  const quarterFromEight = extractSphereCylinderFeaturePatch(certificate, { localAxialSegments: 8, patchCount: 8, patchIndex: 2, angularSegments: 32 });
  assert.equal(quarterFromFour.startBoundary.id, quarterFromEight.startBoundary.id);
  assert.equal(quarterFromFour.startBoundary.id, 'partition:' + certificate.id + ':axial:1/4');
  assertBoundaryEqual(quarterFromFour.startBoundary, quarterFromEight.startBoundary);
  assert.deepEqual(quarterFromFour.startBoundary.fraction, { numerator: 1, denominator: 4, value: 0.25, label: '1/4' });
});

test('P0: terminal boundaries retain certificate rim identity', () => {
  const certificate = makeCertificate();
  const assembly = extractSphereCylinderFeaturePatches(certificate, { patchAxialSegments: [16, 16, 16, 16] });
  assert.equal(assembly.patches[0].startBoundary.id, certificate.rims.find((rim) => rim.axialSide === 'negative').id);
  assert.equal(assembly.patches.at(-1).endBoundary.id, certificate.rims.find((rim) => rim.axialSide === 'positive').id);
  assertBoundaryEqual(assembly.patches[0].endBoundary, assembly.patches[1].startBoundary);
});

test('P0: semantic and layout revisions invalidate only their own identities', () => {
  const revision0 = makeCertificate({ x: 1, y: 0, z: 0 }, 'revision', 0);
  const revision1 = makeCertificate({ x: 1, y: 0, z: 0 }, 'revision', 1);
  const oldArtifact = extractSphereCylinderFeaturePatch(revision0, { localAxialSegments: 16, patchCount: 4, patchIndex: 1 });
  const newArtifact = extractSphereCylinderFeaturePatch(revision1, { localAxialSegments: 16, patchCount: 4, patchIndex: 1 });
  assert.notDeepEqual(oldArtifact.key, newArtifact.key);
  assert.notEqual(oldArtifact.certificateSignature, newArtifact.certificateSignature);
  assert.equal(oldArtifact.localContentSignature, newArtifact.localContentSignature);
  assert.equal(oldArtifact.startBoundary.certificateRevision, 0);
  assert.equal(newArtifact.startBoundary.certificateRevision, 1);
  arraysEqual(oldArtifact.positions, newArtifact.positions);

  const firstLayout = extractSphereCylinderFeaturePatches(revision0, { patchAxialSegments: [16, 16, 16, 16], layoutRevision: 4 });
  const nextLayout = extractSphereCylinderFeaturePatches(revision0, { patchAxialSegments: [16, 16, 16, 16], layoutRevision: 5 });
  assert.notEqual(firstLayout.layout.id, nextLayout.layout.id);
  for (let index = 0; index < firstLayout.patches.length; index += 1) {
    assert.deepEqual(firstLayout.patches[index].key, nextLayout.patches[index].key);
    assert.equal(firstLayout.patches[index].localContentSignature, nextLayout.patches[index].localContentSignature);
  }
});
