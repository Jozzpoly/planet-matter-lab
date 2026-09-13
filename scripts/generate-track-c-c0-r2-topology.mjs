import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { R1_FIXTURES, topologySignature } from '../src/trackC/mc33Connectivity.js';
import { boundaryLoops, boundaryLoopsFromTriangles } from '../src/trackC/mc33BoundaryTopology.js';
import { stableHash, stableStringify } from '../src/core/stable.js';

const fixtures=Object.fromEntries(Object.entries(R1_FIXTURES).map(([k,v])=>[k,v.values]));
const proc=spawnSync('python',['scripts/trilinear-cell-refinement-oracle.py'],{input:JSON.stringify({fixtures,resolutions:[17,33,65]}),encoding:'utf8',maxBuffer:32*1024*1024});
if(proc.status!==0) throw new Error(proc.stderr||'refinement oracle failed');
const numeric=JSON.parse(proc.stdout);
const rows=[];let hardMismatches=0,unstable=0;
for(const [name,f] of Object.entries(R1_FIXTURES)){
  const states=numeric.fixtures[name]; const serialized=Object.values(states).map(stableStringify); const stable=serialized.every(x=>x===serialized[0]); if(!stable)unstable++;
  const boundary=boundaryLoops(f.values).loops;
  const patterns=f.allowed??[f.expected];
  const allowedBoundary=patterns.map(boundaryLoopsFromTriangles);
  const boundaryAllowed=allowedBoundary.some(x=>stableStringify(x)===stableStringify(boundary));
  const expectedComponentLoops=patterns.map(pattern=>topologySignature(pattern).map(component=>{
    // topologySignature stores boundary edge pairs; numeric oracle stores which original cube edges each loop touches.
    // For R2 summary we keep both representations instead of forcing lossy conversion.
    return component;
  }));
  const hard=name!=='figure8';
  if(hard&&!boundaryAllowed)hardMismatches++;
  rows.push({name,hard,stableAcrossRefinement:stable,boundaryLoops:boundary,boundaryAllowed,numeric:states,expectedTopologySignatures:expectedComponentLoops});
}
const report={schema:'pml-track-c-c0-r2-topology-v1',status:'table-independent-boundary-plus-numeric-interior-pressure',engine:numeric.engine,resolutions:numeric.resolutions,hardMismatches,unstable,rows,limitations:['numeric refinement is pressure evidence, not exact proof','Figure 8 is an exact-tie fixture with multiple allowed topologies','no whole-grid corrected MC33 extractor exists yet']};
const canonical=stableStringify(report);await writeFile('results/track-c-c0-r2-topology-v1.canonical.json',canonical);console.log(JSON.stringify({hash:stableHash(canonical),engine:report.engine,fixtures:rows.length,hardMismatches,unstable},null,2));
