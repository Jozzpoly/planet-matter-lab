import { writeFile } from 'node:fs/promises';
import { getTruthScene } from '../src/truth/scenes.js';
import { extractMarchingTetrahedra } from '../src/trackC/marchingTetrahedra.js';
import { measureMesh } from '../src/trackC/meshMetrics.js';
import { probeSegmentFields } from '../src/trackC/samplingAudit.js';
import { stableHash, stableStringify } from '../src/core/stable.js';

function compact(m){return {vertexCount:m.vertexCount,triangleCount:m.triangleCount,componentCount:m.componentCount,boundaryEdges:m.boundaryEdges,nonManifoldEdges:m.nonManifoldEdges,components:m.components.map(c=>({euler:c.euler,genus:c.genus,triangles:c.triangles})),maxAnalyticResidual:m.maxAnalyticResidual,meanAnalyticResidual:m.meanAnalyticResidual,maxSourceFieldResidual:m.maxSourceFieldResidual,meanSourceFieldResidual:m.meanSourceFieldResidual,maxCubeTrilinearDivergence:m.maxCubeTrilinearDivergence,meanCubeTrilinearDivergence:m.meanCubeTrilinearDivergence,area:m.area,volume:m.volume};}
function topologyPass(scene,m){return m.componentCount===scene.expectedTopology.components&&m.components.every(c=>c.genus===scene.expectedTopology.genus&&c.boundaryEdges===0&&c.nonManifoldEdges===0);}
const configs=[]; const add=(sceneId,transformId,resolution,kind)=>{const key=`${sceneId}/${transformId}/${resolution}`;if(!configs.some(x=>x.key===key))configs.push({key,sceneId,transformId,resolution,kind});};
for(const sceneId of ['TRUTH-001','TRUTH-002','TRUTH-003','TRUTH-004','TRUTH-005','TRUTH-006','TRUTH-007']) add(sceneId,'identity',24,'baseline');
for(const r of [16,32]) add('TRUTH-001','identity',r,'sphere-convergence');
for(const r of [24,32]) for(const t of ['identity','translated','rotated','compound']) add('TRUTH-003',t,r,'shell-phase');
add('TRUTH-003','identity',48,'shell-resolution');
for(const t of ['identity','translated','rotated','compound']) add('TRUTH-007',t,32,'narrow-gap-phase');
const rows=configs.map(({key,...cfg})=>{const scene=getTruthScene(cfg.sceneId,cfg.transformId);const metrics=measureMesh(scene,extractMarchingTetrahedra(scene,cfg.resolution));return {...cfg,h:(2*scene.bounds)/cfg.resolution,expectedTopology:scene.expectedTopology,truthTopologyPass:topologyPass(scene,metrics),metrics:compact(metrics)};});
const a=[0,0,0], b=[1.6,-0.35,0.25], ra=.72, rb=.92, d=Math.hypot(...b), dir=b.map(x=>x/d), p0=a.map((x,i)=>x+dir[i]*ra),p1=b.map((x,i)=>x-dir[i]*rb);
const gapProbe={analyticGap:d-ra-rb,endpoints:[p0,p1],rows:[16,24,32,48,64].map(resolution=>probeSegmentFields(getTruthScene('TRUTH-007','identity'),resolution,p0,p1,1001))};
const report={schema:'pml-track-c-s0a-v1',status:'core-verified-secondary-scalar-control',candidate:{id:'MT-six-tet-secondary-control',informationContract:{lane:'C0-S',scalarInterpolation:'piecewise-linear-six-tetrahedra-v1'}},rows,gapProbe,limitations:['secondary scalar control only','not canonical cube-trilinear extractor','no corrected MC33 implementation','no browser claim','no adaptive LOD']};
const canonical=stableStringify(report);const fullReportHash=stableHash(canonical);await writeFile('results/track-c-s0a-v1.canonical.json',canonical);const summary={schema:'pml-track-c-s0a-summary-v1',fullReportHash,rows:rows.length,topologyPasses:rows.filter(r=>r.truthTopologyPass).length,gap:gapProbe.analyticGap,shellIdentity24:rows.find(r=>r.sceneId==='TRUTH-003'&&r.transformId==='identity'&&r.resolution===24)?.metrics.components,shellIdentity32:rows.find(r=>r.sceneId==='TRUTH-003'&&r.transformId==='identity'&&r.resolution===32)?.metrics.components,shellIdentity48:rows.find(r=>r.sceneId==='TRUTH-003'&&r.transformId==='identity'&&r.resolution===48)?.metrics.components};await writeFile('results/track-c-s0a-summary-v1.canonical.json',stableStringify(summary));console.log(JSON.stringify({hash:fullReportHash,rows:rows.length,topologyPasses:summary.topologyPasses,gap:gapProbe.analyticGap},null,2));
