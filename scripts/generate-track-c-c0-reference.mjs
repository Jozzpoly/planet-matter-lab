import { writeFile } from 'node:fs/promises';
import { stableHash, stableStringify } from '../src/core/stable.js';
import { interiorTestPaper, interiorTestVega, interiorTestPaper13, interiorTestVega13, PUBLISHED_VEGA_CASE10_NEGATIVE_FIXTURES } from '../src/trackC/mc33Reference.js';

function rng(seed){let s=seed>>>0;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s>>>=0;s^=s<<5;s>>>=0;return s/0x100000000;};}
const rows=[];
let next=rng(0xc0ffee), generalMismatches=0, generalDecisions=0;
for(let n=0;n<4096;n++){
  const v=Array.from({length:8},()=>{let x=(next()*2-1)*20;if(Math.abs(x)<1e-5)x=0.125;return x;});
  for(let d=0;d<4;d++){generalDecisions++;if(interiorTestPaper(d,v)!==interiorTestVega(d,v))generalMismatches++;}
}
next=rng(0x13501350); let case13Mismatches=0,case13Decisions=0,case13One=0,case13Two=0;
for(let n=0;n<4096;n++){
  const bits=(n&1)?0x5a:0xa5;
  const v=Array.from({length:8},(_,i)=>{const m=0.05+next()*20;return(bits&(1<<i))?m:-m;});
  for(let d=0;d<4;d++){const a=interiorTestPaper13(d,v),b=interiorTestVega13(d,v);case13Decisions++;if(a!==b)case13Mismatches++;if(a===1)case13One++;if(a===2)case13Two++;}
}
for(const f of PUBLISHED_VEGA_CASE10_NEGATIVE_FIXTURES){rows.push({id:f.id,values:f.values,paper:[0,1,2,3].map(d=>interiorTestPaper(d,f.values)),vega:[0,1,2,3].map(d=>interiorTestVega(d,f.values)),expected:'case-10.1.1 negative interior'});}
const report={schema:'pml-track-c-c0-reference-v1',status:'reference-gate-no-mesher',sources:{primaryEquation:'Vega-Abache-Coll JCGT 2019 equations 6-8 and diagonal-specific interior test',controlFlow:'dvega68/MC33_c_library MC33_interiorTest inspected 2026-09-13',pathologyFixtures:'Vega-Abache-Coll JCGT 2019 Figure 7; Custodio 2013 retained as pathology/dataset source, not golden implementation'},general:{decisions:generalDecisions,mismatches:generalMismatches},case13:{decisions:case13Decisions,mismatches:case13Mismatches,result1Count:case13One,result2Count:case13Two},publishedFixtures:rows};
const canonical=stableStringify(report);await writeFile('results/track-c-c0-reference-v1.json',JSON.stringify(report,null,2));await writeFile('results/track-c-c0-reference-v1.canonical.json',canonical);console.log(JSON.stringify({hash:stableHash(canonical),general:report.general,case13:report.case13},null,2));
