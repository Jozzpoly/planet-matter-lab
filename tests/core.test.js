import test from 'node:test';
import assert from 'node:assert/strict';
import { stableHash, stableStringify } from '../src/core/stable.js';
import { getTruthScene, TRUTH_SCENE_IDS } from '../src/truth/scenes.js';
import { transformPointLocalToWorld } from '../src/core/math.js';
import { AnalyticOperationAuthority } from '../src/candidates/analyticAuthority.js';
import { SparseBlockedIndex } from '../src/candidates/sparseBlockedIndex.js';
import { deterministicSamplePoints } from '../src/core/sampling.js';
import { ExperimentSession } from '../src/core/session.js';

for (const id of TRUTH_SCENE_IDS) {
  test(`${id} transform wrapper preserves local membership`, () => {
    const local = getTruthScene(id, 'identity');
    for (const transformId of ['translated', 'rotated', 'compound']) {
      const transformed = getTruthScene(id, transformId);
      const points = deterministicSamplePoints(5, 64);
      for (const p of points) {
        const world = transformPointLocalToWorld(p, transformed.transform);
        assert.equal(transformed.contains(world), local.contains(p));
      }
    }
  });
}

test('stable serialization ignores object key insertion order', () => {
  assert.equal(stableStringify({ b: 2, a: 1 }), stableStringify({ a: 1, b: 2 }));
  assert.equal(stableHash({ b: 2, a: 1 }), stableHash({ a: 1, b: 2 }));
});

test('A0 authority exactly matches truth membership for sample battery', () => {
  const scene = getTruthScene('TRUTH-006', 'compound');
  const authority = new AnalyticOperationAuthority(scene);
  for (const p of deterministicSamplePoints(scene.bounds, 512)) assert.equal(authority.contains(p), scene.contains(p));
  const evidence = authority.evidence(deterministicSamplePoints(scene.bounds, 257));
  assert.equal(evidence.track, 'A');
  assert.equal(evidence.claims.ownsSurfaceMesh, false);
  assert.equal('activeBlocks' in evidence, false);
});

test('B0 storage pilot reports storage evidence without mesh/authority claims', () => {
  const scene = getTruthScene('TRUTH-001', 'identity');
  const index = new SparseBlockedIndex(scene, { resolution: 24, blockSize: 4 });
  const evidence = index.evidence();
  assert.equal(evidence.track, 'B');
  assert.ok(evidence.activeBlocks > 0);
  assert.ok(evidence.occupiedCells > evidence.activeBlocks);
  assert.equal(evidence.claims.ownsSurfaceMesh, false);
  assert.equal(evidence.claims.ownsMatterSemantics, false);
  assert.equal('triangleCount' in evidence, false);
});

test('B0 is deterministic for identical configuration', () => {
  const a = new SparseBlockedIndex(getTruthScene('TRUTH-005', 'rotated'), { resolution: 24, blockSize: 4 }).evidence();
  const b = new SparseBlockedIndex(getTruthScene('TRUTH-005', 'rotated'), { resolution: 24, blockSize: 4 }).evidence();
  assert.deepEqual(a, b);
});

test('view changes do not change scientific run identity', () => {
  const session = new ExperimentSession({ sceneId: 'TRUTH-005', candidateId: AnalyticOperationAuthority.id });
  const first = session.commit();
  session.touchView();
  session.touchView();
  assert.equal(session.committed.runHash, first.runHash);
  assert.equal(session.runCount, 1);
  assert.equal(session.viewRevision, 2);
});

test('draft is explicitly stale until committed', () => {
  const session = new ExperimentSession({ sceneId: 'TRUTH-005', candidateId: AnalyticOperationAuthority.id });
  const first = session.commit();
  session.edit({ sceneId: 'TRUTH-006' });
  assert.equal(session.isStale(), true);
  assert.equal(session.committed.runHash, first.runHash);
  const second = session.commit();
  assert.notEqual(second.runHash, first.runHash);
  assert.equal(session.isStale(), false);
});

test('run identity separates tracks and storage configuration', async () => {
  const { runExperiment } = await import('../src/core/run.js');
  const a = runExperiment({ sceneId:'TRUTH-001', transformId:'identity', candidateId:AnalyticOperationAuthority.id });
  const b = runExperiment({ sceneId:'TRUTH-001', transformId:'identity', candidateId:SparseBlockedIndex.id, resolution:24, blockSize:4 });
  const c = runExperiment({ sceneId:'TRUTH-001', transformId:'identity', candidateId:SparseBlockedIndex.id, resolution:32, blockSize:4 });
  assert.notEqual(a.runHash, b.runHash);
  assert.notEqual(b.runHash, c.runHash);
});

test('A0 evidence remains track-specific across all truth scenes/transforms', () => {
  for (const sceneId of TRUTH_SCENE_IDS) for (const transformId of ['identity','translated','rotated','compound']) {
    const scene = getTruthScene(sceneId, transformId);
    const evidence = new AnalyticOperationAuthority(scene).evidence(deterministicSamplePoints(scene.bounds, 65));
    assert.equal(evidence.track, 'A');
    assert.equal('activeBlocks' in evidence, false);
    assert.equal('triangleCount' in evidence, false);
  }
});

test('B0 evidence remains storage-only across scene/transform battery', () => {
  for (const sceneId of ['TRUTH-001','TRUTH-005','TRUTH-006','TRUTH-007']) for (const transformId of ['identity','translated','rotated','compound']) {
    const evidence = new SparseBlockedIndex(getTruthScene(sceneId, transformId), { resolution:16, blockSize:4 }).evidence();
    assert.equal(evidence.track, 'B');
    assert.ok(evidence.activeBlocks > 0);
    assert.equal('featureError' in evidence, false);
    assert.equal('topologyPass' in evidence, false);
  }
});
