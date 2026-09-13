import test from 'node:test';
import assert from 'node:assert/strict';
import { getTruthScene, TRUTH_SCENE_IDS } from '../src/truth/scenes.js';
import { TRANSFORMS } from '../src/truth/transforms.js';
import { scalarOnlyInformationContract, validateInformationContract } from '../src/trackC/informationContract.js';
import { interiorTestPaper, interiorTestVega, interiorTestPaper13, interiorTestVega13, PUBLISHED_VEGA_CASE10_NEGATIVE_FIXTURES, verifyTrilinearConvention, faceTestsVega, selectCase13Vega, classifySignsMc33 } from '../src/trackC/mc33Reference.js';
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

import { canonicalPattern, samePattern, oneOfPatterns, MC33_EDGE_ENDPOINTS, R1_FIXTURES } from '../src/trackC/mc33Connectivity.js';

test('R1 edge token contract covers exactly the 12 cube edges',()=>{
  assert.equal(Object.keys(MC33_EDGE_ENDPOINTS).length,12);
  const pairs=new Set(Object.values(MC33_EDGE_ENDPOINTS).map((p)=>[...p].sort().join('-')));
  assert.equal(pairs.size,12);
});

test('R1 published/current-Vega fixture patterns are canonicalizable',()=>{
  for(const fixture of Object.values(R1_FIXTURES)){
    const sets=fixture.allowed ?? [fixture.expected];
    for(const pattern of sets){
      const canonical=canonicalPattern(pattern);
      assert.equal(canonical.length,pattern.length);
      assert.ok(canonical.every((tri)=>tri.length===3));
    }
  }
});

test('R1 Figure 8 tie explicitly accepts both published case 3.1 and 3.2 patterns',()=>{
  const f=R1_FIXTURES.figure8;
  assert.equal(oneOfPatterns(f.allowed[0],f.allowed),true);
  assert.equal(oneOfPatterns(f.allowed[1],f.allowed),true);
  assert.equal(samePattern(f.allowed[0],f.allowed[1]),false);
});

test('R1 triangle-pattern mutations are killed by hard fixtures',()=>{
  const f7=R1_FIXTURES.figure7a;
  const f9=R1_FIXTURES.figure9;
  const f13a=R1_FIXTURES.case13orientation1;
  const f13b=R1_FIXTURES.case13orientation2;
  const broken7=[...f7.expected]; broken7[0]='7A6';
  const broken9=f9.expected.filter((_,i)=>i!==0);
  assert.equal(samePattern(broken7,f7.expected),false);
  assert.equal(samePattern(broken9,f9.expected),false);
  // The two valid 13.5.2 orientations must not collapse to one connectivity pattern.
  assert.equal(samePattern(f13a.expected,f13b.expected),false);
});

test('R1 deterministic case-13 fixtures exercise the intended special interior results',()=>{
  const a=R1_FIXTURES.case13orientation1, b=R1_FIXTURES.case13orientation2;
  assert.equal(interiorTestVega13(1,a.values),1);
  assert.equal(interiorTestPaper13(1,a.values),1);
  assert.equal(interiorTestVega13(1,b.values),2);
  assert.equal(interiorTestPaper13(1,b.values),2);
});


test('R1 Figure 7 fixture selects the positive-face-test 10.1.1 LUT block',()=>{
  for(const key of ['figure7a','figure7b']){
    const f=R1_FIXTURES[key];
    const face=faceTestsVega(0xC3,f.values);
    assert.equal(face.reduce((a,b)=>a+b,0),2);
    assert.equal(interiorTestVega(1,f.values),false);
  }
});

test('R1 case-13 fixtures pass the full special-case selector, not just interiorTest in isolation',()=>{
  const one=selectCase13Vega(R1_FIXTURES.case13orientation1.values);
  const two=selectCase13Vega(R1_FIXTURES.case13orientation2.values);
  assert.deepEqual({kind:one.kind,k:one.k,interior:one.interior},{kind:'13.5.2',k:1,interior:1});
  assert.deepEqual({kind:two.kind,k:two.k,interior:two.interior},{kind:'13.5.2',k:1,interior:2});
});

import { topologySignature, sameTopologySignature } from '../src/trackC/mc33Connectivity.js';

test('R1 topology signature ignores internal triangulation diagonals but preserves patch boundary connectivity',()=>{
  const vega=R1_FIXTURES.figure7a.expected;
  const alternate=['13A','3AB','578','589']; // observed in skimage 0.26 Lewiner control
  assert.equal(samePattern(vega,alternate),false);
  assert.equal(sameTopologySignature(vega,alternate),true);
});

test('R1 Figure 8 case 3.2 alternate triangulation shares topology, while case 3.1 remains distinct',()=>{
  const case31=R1_FIXTURES.figure8.allowed[0];
  const case32=R1_FIXTURES.figure8.allowed[1];
  const alternate32=['234','24B','348','47B'];
  assert.equal(sameTopologySignature(case32,alternate32),true);
  assert.equal(sameTopologySignature(case31,case32),false);
});

test('R1 special case-13 orientations remain topologically distinguishable after removing internal diagonals',()=>{
  const one=R1_FIXTURES.case13orientation1.expected;
  const two=R1_FIXTURES.case13orientation2.expected;
  assert.equal(sameTopologySignature(one,two),false);
  assert.notDeepEqual(topologySignature(one),topologySignature(two));
});

import { boundaryLoops, boundaryLoopsFromTriangles } from '../src/trackC/mc33BoundaryTopology.js';

test('R2 table-independent face resolver matches R1 fixture boundary loops',()=>{
  for(const key of ['figure7a','figure7b','figure9','case13orientation1','case13orientation2']){
    const f=R1_FIXTURES[key];
    assert.deepEqual(boundaryLoops(f.values).loops,boundaryLoopsFromTriangles(f.expected),key);
  }
});

test('R2 Figure 8 tie resolver chooses one allowed boundary topology without consulting LUT',()=>{
  const f=R1_FIXTURES.figure8;
  const actual=boundaryLoops(f.values).loops;
  const allowed=f.allowed.map(boundaryLoopsFromTriangles);
  assert.ok(allowed.some(x=>JSON.stringify(x)===JSON.stringify(actual)));
});

test('R2 boundary resolver is sign-complement invariant away from exact-zero corners',()=>{
  const next=rng(0xfaceb00c);
  for(let n=0;n<2048;n++){
    const v=Array.from({length:8},()=>{let x=(next()*2-1)*30;if(Math.abs(x)<1e-6)x=.125;return x;});
    assert.deepEqual(boundaryLoops(v).loops,boundaryLoops(v.map(x=>-x)).loops,`n=${n}`);
  }
});

import { R2_LEWINER_KILL_FIXTURES } from '../src/trackC/r2LewinerKillFixtures.js';

const sortedBoundaryLoopSets=(components)=>components.flatMap(c=>c.loops).map(s=>[...s].sort().join('')).sort();

test('R2 Lewiner kill fixtures preserve deterministic sign masks and exact nonzero corners',()=>{
  for(const f of R2_LEWINER_KILL_FIXTURES){
    assert.equal(classifySignsMc33(f.values),f.signMask,f.id);
    assert.equal(f.values.some(v=>v===0),false,f.id);
  }
});

test('R2 Lewiner kill fixtures isolate interior grouping rather than boundary-face disagreement',()=>{
  for(const f of R2_LEWINER_KILL_FIXTURES){
    const js=boundaryLoops(f.values).loops.map(s=>[...s].sort().join('')).sort();
    assert.deepEqual(sortedBoundaryLoopSets(f.direct),js,`${f.id} direct boundary`);
    assert.deepEqual(sortedBoundaryLoopSets(f.refined),js,`${f.id} refined boundary`);
    assert.notDeepEqual(f.direct,f.refined,`${f.id} must remain a topology kill fixture`);
  }
});

test('R2 Lewiner kill fixture set exercises both false-split and false-join directions',()=>{
  let falseSplit=0,falseJoin=0;
  for(const f of R2_LEWINER_KILL_FIXTURES){
    if(f.direct.length>f.refined.length)falseSplit++;
    if(f.direct.length<f.refined.length)falseJoin++;
  }
  assert.equal(falseSplit,5);
  assert.equal(falseJoin,3);
});
