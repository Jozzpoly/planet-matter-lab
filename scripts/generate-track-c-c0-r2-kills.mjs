import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { R2_LEWINER_KILL_FIXTURES, R2_LEWINER_KILL_SEED } from '../src/trackC/r2LewinerKillFixtures.js';
import { boundaryLoops } from '../src/trackC/mc33BoundaryTopology.js';
import { stableHash, stableStringify } from '../src/core/stable.js';

const resolutions=[2,17,33,65];
const proc=spawnSync('python',['scripts/trilinear-cell-topology-oracle.py'],{input:JSON.stringify({fixtures:R2_LEWINER_KILL_FIXTURES,resolutions}),encoding:'utf8',maxBuffer:32*1024*1024});
if(proc.status!==0) throw new Error(proc.stderr||'cell topology oracle failed');
const oracle=JSON.parse(proc.stdout);
const norm=(v)=>stableStringify(v);
const boundarySet=(components)=>components.flatMap(c=>c.loops).map(s=>[...s].sort().join('')).sort();
let hardPass=0, unstable=0, directStillWrong=0, boundaryMismatches=0;
const rows=[];
for(const fixture of R2_LEWINER_KILL_FIXTURES){
  const states=oracle.fixtures[fixture.id];
  const directMatchesFrozen=norm(states['2'])===norm(fixture.direct);
  const refinedMatchesFrozen=['17','33','65'].every(n=>norm(states[n])===norm(fixture.refined));
  const stableRefinement=norm(states['17'])===norm(states['33'])&&norm(states['33'])===norm(states['65']);
  const directDiffers=norm(states['2'])!==norm(states['65']);
  const jsBoundary=boundaryLoops(fixture.values).loops.map(s=>[...s].sort().join('')).sort();
  const directBoundary=boundarySet(states['2']);
  const refinedBoundary=boundarySet(states['65']);
  const sameBoundary=norm(jsBoundary)===norm(directBoundary)&&norm(directBoundary)===norm(refinedBoundary);
  if(!stableRefinement)unstable++;
  if(directDiffers)directStillWrong++;
  if(!sameBoundary)boundaryMismatches++;
  const pass=directMatchesFrozen&&refinedMatchesFrozen&&stableRefinement&&directDiffers&&sameBoundary;
  if(pass)hardPass++;
  rows.push({id:fixture.id,attemptIndex:fixture.attemptIndex,signMask:`0x${fixture.signMask.toString(16)}`,pass,direct:states['2'],refinement:{17:states['17'],33:states['33'],65:states['65']},sameBoundary});
}
const report={schema:'pml-track-c-c0-r2-lewiner-kills-v1',status:'hard-topology-kill-fixtures',discovery:{seed:`0x${R2_LEWINER_KILL_SEED.toString(16)}`,attempted:600,stableMismatchesDiscovered:8,unstableExcluded:1},engine:oracle.engine,resolutions,hardFixtures:R2_LEWINER_KILL_FIXTURES.length,hardPass,unstable,directStillWrong,boundaryMismatches,rows,limitations:['65^3 refinement is strong numeric pressure evidence, not a symbolic proof','fixtures cover discovered failures, not all trilinear ambiguity classes','current scikit-image Lewiner remains a pressure control, not project truth']};
const canonical=stableStringify(report);await writeFile('results/track-c-c0-r2-lewiner-kills-v1.canonical.json',canonical);console.log(JSON.stringify({hash:stableHash(canonical),engine:report.engine,hardFixtures:report.hardFixtures,hardPass,unstable,directStillWrong,boundaryMismatches},null,2));
