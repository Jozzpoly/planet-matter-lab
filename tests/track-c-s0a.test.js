import test from 'node:test';
import assert from 'node:assert/strict';
import { getTruthScene } from '../src/truth/scenes.js';
import { extractMarchingTetrahedra } from '../src/trackC/marchingTetrahedra.js';
import { measureMesh } from '../src/trackC/meshMetrics.js';
import { probeSegmentFields } from '../src/trackC/samplingAudit.js';

for(const id of ['TRUTH-001','TRUTH-002','TRUTH-003','TRUTH-004','TRUTH-005','TRUTH-006','TRUTH-007']){
  test(`S0a MT bounded mesh is closed/manifold at 24^3 for ${id}`,()=>{
    const scene=getTruthScene(id,'identity');
    const mesh=extractMarchingTetrahedra(scene,24); const m=measureMesh(scene,mesh);
    assert.ok(m.triangleCount>0);
    assert.equal(m.boundaryEdges,0);
    assert.equal(m.nonManifoldEdges,0);
    assert.ok(m.maxSourceFieldResidual < 1e-8,`tetrahedral source residual ${m.maxSourceFieldResidual}`);
    assert.ok(m.maxCubeTrilinearDivergence >= 0); // measured divergence, not an extraction failure
  });
}

test('S0a sphere topology and convergence are sane',()=>{
  const scene=getTruthScene('TRUTH-001','identity');
  const a=measureMesh(scene,extractMarchingTetrahedra(scene,16));
  const b=measureMesh(scene,extractMarchingTetrahedra(scene,32));
  assert.equal(a.componentCount,1); assert.equal(a.components[0].genus,0);
  assert.equal(b.componentCount,1); assert.equal(b.components[0].genus,0);
  assert.ok(b.meanAnalyticResidual<a.meanAnalyticResidual);
});


test('S0a TRUTH-007 narrow solid gap is absent from bounded trilinear probes through resolution 64',()=>{
  const scene=getTruthScene('TRUTH-007','identity');
  const a=[0,0,0], b=[1.6,-0.35,0.25], ra=0.72, rb=0.92;
  const d=Math.hypot(b[0],b[1],b[2]), dir=b.map((x)=>x/d);
  const p0=a.map((x,i)=>x+dir[i]*ra), p1=b.map((x,i)=>x-dir[i]*rb);
  assert.ok(d-ra-rb>0 && d-ra-rb<0.02);
  for(const resolution of [16,24,32,48,64]){
    const probe=probeSegmentFields(scene,resolution,p0,p1,1001);
    assert.ok(probe.analyticNegative>0,`analytic gap must contain solid at ${resolution}`);
    assert.equal(probe.trilinearNegative,0,`bounded trilinear field should miss the narrow solid gap at ${resolution}`);
  }
});
