import test from 'node:test';
import assert from 'node:assert/strict';
import { getTruthScene, TRUTH_SCENE_IDS } from '../src/truth/scenes.js';
import { TRANSFORMS } from '../src/truth/transforms.js';
import { scalarOnlyInformationContract, validateInformationContract } from '../src/trackC/informationContract.js';
import { interiorTestPaper, interiorTestVega, interiorTestPaper13, interiorTestVega13, PUBLISHED_VEGA_CASE10_NEGATIVE_FIXTURES, verifyTrilinearConvention } from '../src/trackC/mc33Reference.js';
import { trilinearFromObject, mc33ArrayToObject } from '../src/trackC/trilinear.js';
import { samplingAudit } from '../src/trackC/samplingAudit.js';

function rng(seed=0x12345678){let s=seed>>>0;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s>>>=0;s^=s<<5;s>>>=0;return s/0x100000000;};}

test('scalar-only information contract is explicit and valid',()=>{const c=scalarOnlyInformationContract();assert.equal(validateInformationContract(c),true);assert.equal(c.lane,'C0-S');assert.deepEqual(c.analyticTruthAccessDuringExtraction,[]);});

test('scalar contract preserves membership semantics for all truth scenes/transforms',()=>{const next=rng();for(const id of TRUTH_SCENE_IDS)for(const transformId of Object.keys(TRANSFORMS)){const s=getTruthScene(id,transformId);for(let n=0;n<1000;n++){const p=[(next()*2-1)*s.bounds,(next()*2-1)*s.bounds,(next()*2-1)*s.bounds];assert.equal(s.contains(p),s.scalar(p)<=0,`${id}/${transformId}`);}}});

test('MC33 vertex-order adapter matches published trilinear convention',()=>{const v=[10,20,30,40,50,60,70,80];assert.deepEqual(verifyTrilinearConvention(v),{F000:10,F010:20,F110:30,F100:40,F001:50,F011:60,F111:70,F101:80});const o=mc33ArrayToObject(v);assert.equal(trilinearFromObject(o,0,0,0),10);assert.equal(trilinearFromObject(o,0,1,0),20);assert.equal(trilinearFromObject(o,1,1,1),70);assert.equal(trilinearFromObject(o,1,0,1),80);});

test('independent paper and Vega interior oracles agree on deterministic random cells',()=>{const next=rng(0xc0ffee);let decisions=0;for(let n=0;n<4096;n++){const v=Array.from({length:8},()=>{let x=(next()*2-1)*20;if(Math.abs(x)<1e-5)x=0.125;return x;});for(let d=0;d<4;d++){assert.equal(interiorTestPaper(d,v),interiorTestVega(d,v),`n=${n} d=${d} v=${v.join(',')}`);decisions++;}}assert.equal(decisions,16384);});

test('Vega Figure 7 case-10 fixtures remain negative interior decisions',()=>{for(const f of PUBLISHED_VEGA_CASE10_NEGATIVE_FIXTURES){const results=[0,1,2,3].map((d)=>interiorTestVega(d,f.values));assert.deepEqual(results,[false,false,false,false],`${f.id} must remain case-10.1.1 negative interior`);assert.deepEqual([0,1,2,3].map((d)=>interiorTestPaper(d,f.values)),results);}});

test('negative-control mutation is killed by random oracle battery',()=>{const broken=()=>false;const next=rng(0x31415926);let killed=0;for(let n=0;n<2048;n++){const v=Array.from({length:8},()=> (next()*2-1)*10 || 0.1);for(let d=0;d<4;d++)if(broken(d,v)!==interiorTestPaper(d,v))killed++;}assert.ok(killed>0);});

test('case-13 flag oracle agrees across independent equation and Vega control flow',()=>{const next=rng(0x13501350);let decisions=0;for(let n=0;n<4096;n++){const positiveBits=(n&1)?0x5a:0xa5;const v=Array.from({length:8},(_,i)=>{const mag=0.05+next()*20;return(positiveBits&(1<<i))?mag:-mag;});for(let d=0;d<4;d++){assert.equal(interiorTestPaper13(d,v),interiorTestVega13(d,v),`n=${n} d=${d} v=${v.join(',')}`);decisions++;}}assert.equal(decisions,16384);});

test('case-13 negative-control collapses distinctions and is killed',()=>{const next=rng(0x13badbad);let killed=0,seenOne=0,seenTwo=0;for(let n=0;n<4096;n++){const bits=(n&1)?0x5a:0xa5;const v=Array.from({length:8},(_,i)=>{const m=0.05+next()*25;return(bits&(1<<i))?m:-m;});for(let d=0;d<4;d++){const expected=interiorTestPaper13(d,v);if(expected===1)seenOne++;if(expected===2)seenTwo++;const broken=expected?2:0;if(broken!==expected)killed++;}}assert.ok(seenOne>0&&seenTwo>0,'battery must exercise both 13.5.2 orientations');assert.ok(killed>0,'collapsed orientation must be detected');});

test('sampling audit exposes resolution-dependent information loss before extraction',()=>{const shell16=samplingAudit(getTruthScene('TRUTH-003','identity'),16,8192);const shell32=samplingAudit(getTruthScene('TRUTH-003','identity'),32,8192);assert.equal(shell16.h,1);assert.equal(shell32.h,0.5);assert.ok(shell16.signDisagreements>0);assert.ok(shell32.signDisagreements<shell16.signDisagreements,'shell sign loss should reduce with finer sampling in this bounded probe');const b16=shell16.bands.find((b)=>b.multiple===1),b32=shell32.bands.find((b)=>b.multiple===1);assert.ok(b32.rate<b16.rate,'near-boundary sign disagreement should improve at finer resolution');});
