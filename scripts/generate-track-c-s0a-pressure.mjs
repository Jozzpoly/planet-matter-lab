import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { getTruthScene } from '../src/truth/scenes.js';
import { extractMarchingTetrahedra } from '../src/trackC/marchingTetrahedra.js';
import { buildScalarLattice, interpolateLattice } from '../src/trackC/samplingAudit.js';
import { measureMesh } from '../src/trackC/meshMetrics.js';
import { stableHash, stableStringify } from '../src/core/stable.js';
function runSkimage(scene,resolution){const lattice=buildScalarLattice(scene,resolution);const req={resolution,bounds:lattice.bounds,h:lattice.h,values:Array.from(lattice.values)};const proc=spawnSync('python',['scripts/skimage-lewiner-bridge.py'],{input:JSON.stringify(req),encoding:'utf8',maxBuffer:64*1024*1024});if(proc.status!==0)throw new Error(`skimage bridge failed: ${proc.stderr}`);const raw=JSON.parse(proc.stdout);return {...raw,lattice,evaluateSourceField:p=>interpolateLattice(lattice,p),informationContract:{lane:'C0-S',scalarInterpolation:'cube-trilinear-v1'}};}
function compact(m){return {triangleCount:m.triangleCount,componentCount:m.componentCount,boundaryEdges:m.boundaryEdges,nonManifoldEdges:m.nonManifoldEdges,components:m.components.map(c=>({euler:c.euler,genus:c.genus})),meanAnalyticResidual:m.meanAnalyticResidual,maxSourceFieldResidual:m.maxSourceFieldResidual};}
function topologyPass(scene,m){return m.componentCount===scene.expectedTopology.components&&m.components.every(c=>c.genus===scene.expectedTopology.genus&&c.boundaryEdges===0&&c.nonManifoldEdges===0);}
const configs=[];const add=(sceneId,transformId,resolution,kind)=>{const key=`${sceneId}/${transformId}/${resolution}`;if(!configs.some(x=>x.key===key))configs.push({key,sceneId,transformId,resolution,kind});};
// Diagnostic subset only: external Python/skimage is pressure evidence, not the project gate.
for(const sceneId of ['TRUTH-001','TRUTH-002','TRUTH-003','TRUTH-004','TRUTH-005','TRUTH-006','TRUTH-007'])add(sceneId,'identity',24,'baseline');
add('TRUTH-001','identity',32,'sphere-convergence');
add('TRUTH-003','identity',32,'shell-interpolation-threshold');
add('TRUTH-003','identity',48,'shell-recovery');
add('TRUTH-003','compound',24,'shell-phase-example');
add('TRUTH-007','identity',32,'narrow-gap-loss');
add('TRUTH-007','translated',32,'narrow-gap-phase-example');
const rows=[];let engine=null;
for(const {key,...cfg} of configs){const scene=getTruthScene(cfg.sceneId,cfg.transformId);const mt=measureMesh(scene,extractMarchingTetrahedra(scene,cfg.resolution));const lwMesh=runSkimage(scene,cfg.resolution);engine=lwMesh.engine;const lw=measureMesh(scene,lwMesh);rows.push({...cfg,h:(2*scene.bounds)/cfg.resolution,expectedTopology:scene.expectedTopology,mt:{truthTopologyPass:topologyPass(scene,mt),metrics:compact(mt)},lewiner:{truthTopologyPass:topologyPass(scene,lw),metrics:compact(lw)}});}
const report={schema:'pml-track-c-s0a-external-pressure-v1',status:'external-pressure-not-golden-oracle',sameSampledLattice:true,externalEngine:engine,rows,limitations:['scikit-image Lewiner is pressure control, not accepted MC33 oracle','external Python dependency is not a project runtime requirement','mesh floating precision differs from JS core']};
const canonical=stableStringify(report);const fullReportHash=stableHash(canonical);await writeFile('results/track-c-s0a-external-pressure-v1.canonical.json',canonical);const summary={schema:'pml-track-c-s0a-external-pressure-summary-v1',fullReportHash,externalEngine:engine,rows:rows.length,mtPasses:rows.filter(r=>r.mt.truthTopologyPass).length,lewinerPasses:rows.filter(r=>r.lewiner.truthTopologyPass).length,sameSampledLattice:true};await writeFile('results/track-c-s0a-external-pressure-summary-v1.canonical.json',stableStringify(summary));console.log(JSON.stringify({hash:fullReportHash,engine,rows:rows.length,mtPasses:summary.mtPasses,lewinerPasses:summary.lewinerPasses},null,2));
