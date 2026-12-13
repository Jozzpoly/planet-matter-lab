// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTrilinearSweepSlabSignatures } from '../src/core/surface/trilinearSweepEventOrder.js';
import { classifyBilinearFace } from '../src/core/surface/bilinearFaceTopology.js';

const R1=[
 ['figure7a',[-7,-6,2,3,2,3,-7,-6]],
 ['figure7b',[-12,-10,2,3,4,6,-6,-5]],
 ['figure8',[-6,-3,-3,6,4,-2,-2,-4]],
 ['figure9',[-4,-9,5,8,8,5,-9,-4]],
];
const R2=[
  0.25759640929399075,-1.1402650538355545,4.233713500589148,0.010830247886802357,
  0.18094521403421363,0.02582562116104001,-0.07535467471055265,-7.520104606340561,
];
const R2_FIXTURES = [
  ['kill-001',[0.25759640929399075,-1.1402650538355545,4.233713500589148,0.010830247886802357,0.18094521403421363,0.02582562116104001,-0.07535467471055265,-7.520104606340561]],
  ['kill-002',[8.97689245486418,-0.05353148181937123,-0.11234641841396566,-0.8935656734982951,-2.009428250520339,-1.6374659811242374,1.2446723405495914,0.10741627250515463]],
  ['kill-003',[0.10532624017072345,-0.35328648624576464,2.493043664700845,-1.7273343513114858,1.0915579221951568,0.03643055046840457,-1.4921431092403983,-0.8643772961557072]],
  ['kill-004',[7.79350895380436,1.326067292089418,-0.2100667711902945,0.03510375894002307,-0.10911995906452802,0.09150543694211848,0.04105340395700648,0.3424824434997927]],
  ['kill-005',[1.5846317804971586,-0.5928736922479676,0.1946117491634926,-1.4116521120408887,-0.5488079059009867,-0.010553940272902133,6.439638546075046,-0.3875681453760166]],
  ['kill-006',[-0.03700422100111161,0.3651768291002343,-0.08197368823754372,-0.19005451638421192,-0.6823634692719368,-0.06110864678790441,0.012968966748002974,0.9591243014322416]],
  ['kill-007',[1.0831417329602304,0.07924869527654431,-0.49857733018181927,0.35934197345312496,-0.25385900365865516,0.33357320788437794,0.013205414992884771,0.11363773087633926]],
  ['kill-008',[0.7703760854060822,-0.0403570641856781,2.8541577052248464,0.07391417796040221,7.182876510836126,0.044796853533465464,2.830938634258531,-0.015927984071422336]],
];
const AXES=['x','y','z'];
const PROJECTIONS={
 x:{uAxis:1,vAxis:2,wAxis:0},
 y:{uAxis:2,vAxis:0,wAxis:1},
 z:{uAxis:0,vAxis:1,wAxis:2},
};
const CORNER_COORDS=[[0,0,0],[0,1,0],[1,1,0],[1,0,0],[0,0,1],[0,1,1],[1,1,1],[1,0,1]];
const COORD_INDEX=new Map(CORNER_COORDS.map((coord,index)=>[coord.join(''),index]));
const SLICE_CORNERS=[[0,0],[1,0],[1,1],[0,1]];
const PERMUTATIONS=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const mapNewToOld=(coord,permutation,flips)=>{
 const old=[0,0,0];
 for(let axis=0;axis<3;axis++)old[permutation[axis]]=flips[axis]?1-coord[axis]:coord[axis];
 return old;
};
const transformValues=(values,permutation,flips)=>CORNER_COORDS.map(coord=>
 values[COORD_INDEX.get(mapNewToOld(coord,permutation,flips).join(''))]);
const sliceValuesAt=(values,axis,w)=>SLICE_CORNERS.map(([u,v])=>{
 const projection=PROJECTIONS[axis];
 const point0=[0,0,0],point1=[0,0,0];
 point0[projection.uAxis]=u;point0[projection.vAxis]=v;
 point1[projection.uAxis]=u;point1[projection.vAxis]=v;point1[projection.wAxis]=1;
 const lower=values[COORD_INDEX.get(point0.join(''))];
 const upper=values[COORD_INDEX.get(point1.join(''))];
 return lower+(upper-lower)*w;
});
const signatureCounts=result=>result.slabs.map(slab=>[
 slab.signature.kind,slab.signature.contourComponentCount,slab.crossingEdges.length,
]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const exactRational=value=>({
 numerator:BigInt(value.numerator),denominator:BigInt(value.denominator),
});
const compareExactRational=(left,right)=>{
 const difference=left.numerator*right.denominator-right.numerator*left.denominator;
 return difference<0n?-1:difference>0n?1:0;
};
const exactRootBounds=root=>root.kind==='rational'
 ?[exactRational(root.value),exactRational(root.value)]
 :[exactRational(root.lower),exactRational(root.upper)];

test('R2 X/Y/Z slabs receive exact witnesses and certified bilinear contour signatures',()=>{
 for(const axis of AXES){
  const result=analyzeTrilinearSweepSlabSignatures(R2,axis);
  assert.equal(result.kind,'certified-slab-signatures',axis);
  assert.equal(result.unresolvedSlabCount,0,axis);
  if(axis==='y')assert.equal(result.eventOrder.polynomial.qSignMultiplier,-1);
  assert.equal(result.slabCount,result.eventOrder.intervalCount,axis);
  assert.equal(result.slabs.length,result.eventOrder.orderedEvents.length-1,axis);
  for(const slab of result.slabs){
   assert.equal(slab.status,'certified',axis+'/'+slab.index);
   assert.ok(slab.witness.numerator.length>0&&slab.witness.denominator.length>0);
   assert.ok(slab.cornerSigns.every(sign=>sign===-1||sign===1));
   assert.ok(slab.determinantSign===-1||slab.determinantSign===1);
   const w=Number(slab.witness.numerator)/Number(slab.witness.denominator);
   const face=classifyBilinearFace(sliceValuesAt(R2,axis,w));
   assert.equal(face.kind,'regular',axis+'/'+slab.index);
   assert.deepEqual(slab.signature.segmentPairs,face.segmentPairs,axis+'/'+slab.index);
   assert.equal(slab.signature.contourComponentCount,face.contourComponentCount,axis+'/'+slab.index);
  }
 }
});

test('open-slab signatures distinguish empty, single-arc and two-arc arrangements',()=>{
 const empty=analyzeTrilinearSweepSlabSignatures([1,2,3,4,5,6,7,8],'x');
 assert.equal(empty.kind,'certified-slab-signatures');
 assert.ok(empty.slabs.every(slab=>slab.signature.kind==='empty'));
 const mixed=analyzeTrilinearSweepSlabSignatures(R2,'x');
 assert.ok(mixed.slabs.some(slab=>slab.signature.kind==='single-arc'));
 assert.ok(mixed.slabs.some(slab=>slab.signature.kind==='two-arcs'));
});

test('an exact-zero corner at a cell endpoint does not invalidate the adjacent open slab',()=>{
 const result=analyzeTrilinearSweepSlabSignatures([0,1,2,1,-1,2,3,-2],'x');
 assert.equal(result.kind,'certified-slab-signatures');
 assert.ok(result.eventOrder.boundaryStrata.some(stratum=>
  stratum.kind==='isovalue-corner'&&stratum.endpoint==='start'));
 assert.equal(result.slabCount,1);
 assert.equal(result.slabs[0].status,'certified');
 assert.ok(result.slabs[0].cornerSigns.every(sign=>sign!==0));
});

test('persistent zero sweep edges remain unresolved rather than becoming regular slabs',()=>{
 const result=analyzeTrilinearSweepSlabSignatures([0,0,0,1,0,0,1,1],'x');
 assert.equal(result.kind,'unresolved');
 assert.ok(['persistent-zero-sweep-edge','identically-zero-event-polynomial'].includes(result.reason));
 assert.equal(result.slabs.length,0);
});

test('an identically-zero determinant polynomial cannot claim certified open slabs',()=>{
 const result=analyzeTrilinearSweepSlabSignatures([1,2,1,0.5,3,4,2,1.5],'y');
 assert.equal(result.kind,'unresolved');
 assert.equal(result.reason,'identically-zero-event-polynomial');
 assert.equal(result.slabs.length,0);
});

test('all 48 cube symmetries preserve the X-sweep slab signature inventory',()=>{
 const baseline=analyzeTrilinearSweepSlabSignatures(R2,'x');
 const expected=signatureCounts(baseline);
 for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
  const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
  const transformed=transformValues(R2,permutation,flips);
  const newSweepAxis=permutation.indexOf(0);
  const result=analyzeTrilinearSweepSlabSignatures(transformed,AXES[newSweepAxis]);
  assert.equal(result.kind,'certified-slab-signatures',
   'symmetry='+permutation.join('')+'/'+flips.join(''));
  assert.deepEqual(signatureCounts(result),expected,
   'symmetry='+permutation.join('')+'/'+flips.join(''));
 }
});

test('positive power-of-two rescaling and sign complement preserve slab signatures',()=>{
 const base=analyzeTrilinearSweepSlabSignatures(R2,'x');
 for(const factor of [2**-300,2**300]){
  const scaled=analyzeTrilinearSweepSlabSignatures(R2.map(value=>value*factor),'x');
  assert.equal(scaled.kind,base.kind);
  assert.deepEqual(signatureCounts(scaled),signatureCounts(base));
 }
 const complement=analyzeTrilinearSweepSlabSignatures(R2.map(value=>-value),'x');
 assert.equal(complement.kind,base.kind);
 assert.deepEqual(signatureCounts(complement),signatureCounts(base));
});

test('each certified slab witness is strictly inside its adjacent event levels',()=>{
 const result=analyzeTrilinearSweepSlabSignatures(R2,'x');
 const asNumber=root=>{
  if(root.kind==='rational')return Number(root.value.numerator)/Number(root.value.denominator);
  return (Number(root.lower.numerator)/Number(root.lower.denominator)
   +Number(root.upper.numerator)/Number(root.upper.denominator))/2;
 };
 for(const slab of result.slabs){
  const left=asNumber(result.eventOrder.orderedEvents[slab.fromEvent].root);
  const right=asNumber(result.eventOrder.orderedEvents[slab.toEvent].root);
  const witness=Number(slab.witness.numerator)/Number(slab.witness.denominator);
  assert.ok(witness>left&&witness<right);
 }
});

test('a sub-ulp slab between distinct edge events receives an exact rational witness',()=>{
 const epsilon=2**-52;
 const result=analyzeTrilinearSweepSlabSignatures([1,1,-(1+epsilon),-1,3,2,4,3],'x');
 assert.equal(result.kind,'certified-slab-signatures');
 const corner1Index=result.eventOrder.orderedEvents.findIndex(event=>
  event.sources.some(source=>source.kind==='sweep-edge'&&source.corner===1));
 const corner0Index=result.eventOrder.orderedEvents.findIndex(event=>
  event.sources.some(source=>source.kind==='sweep-edge'&&source.corner===0));
 assert.equal(corner0Index,corner1Index+1);
 const left=result.eventOrder.orderedEvents[corner1Index].root.value;
 const right=result.eventOrder.orderedEvents[corner0Index].root.value;
 assert.equal(Number(left.numerator)/Number(left.denominator),0.5);
 assert.equal(Number(right.numerator)/Number(right.denominator),0.5);
 const slab=result.slabs[corner1Index];
 const witness=slab.witness;
 const compare=(a,b)=>{
  const d=BigInt(a.numerator)*BigInt(b.denominator)-BigInt(b.numerator)*BigInt(a.denominator);
  return d<0n?-1:d>0n?1:0;
 };
 assert.ok(compare(left,witness)<0);
 assert.ok(compare(witness,right)<0);
 assert.equal(Number(witness.numerator)/Number(witness.denominator),0.5);
 assert.ok(slab.cornerSigns.every(sign=>sign===-1||sign===1));
 assert.ok(slab.determinantSign===-1||slab.determinantSign===1);
 assert.equal(slab.status,'certified');
});

test('R1 and R2 slab descriptors are covariant across all 48 cube symmetries and X/Y/Z axes',()=>{
 const summary=result=>{
  const slabCounts={};
  for(const slab of result.slabs??[]){
   const key=[slab.signature.kind,slab.signature.contourComponentCount,
    slab.crossingEdges.length,slab.status].join('/');
   slabCounts[key]=(slabCounts[key]??0)+1;
  }
  const strata={};
  for(const item of result.eventOrder?.boundaryStrata??[]){
   strata[item.kind]=(strata[item.kind]??0)+1;
  }
  return {
   kind:result.kind,
   reason:result.reason??null,
   slabCount:result.slabCount??null,
   unresolvedCount:result.unresolvedSlabCount??null,
   slabCounts:Object.entries(slabCounts).sort(),
   strata:Object.entries(strata).sort(),
   determinantRoots:result.eventOrder?.determinantRoots?.length??null,
   outsideRoots:result.eventOrder?.outsideRoots?.length??null,
   edgeEvents:result.eventOrder?.edgeEvents?.length??null,
  };
 };
 for(const [id,values] of [...R1,...R2_FIXTURES]){
  for(let oldAxis=0;oldAxis<3;oldAxis++){
   const baseline=summary(analyzeTrilinearSweepSlabSignatures(values,AXES[oldAxis]));
   for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
    const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
    const transformed=transformValues(values,permutation,flips);
    const newAxis=permutation.indexOf(oldAxis);
    const actual=summary(analyzeTrilinearSweepSlabSignatures(transformed,AXES[newAxis]));
    assert.deepEqual(actual,baseline,
     id+'/axis='+AXES[oldAxis]+'/symmetry='+permutation.join('')+'/'+flips.join(''));
   }
  }
 }
});

test('each exact rational witness lies strictly between its adjacent algebraic events',()=>{
 const polynomialSign=(polynomial,witness)=>{
  const [a,b,c]=polynomial.coefficients.map(BigInt);
  const n=witness.numerator,d=witness.denominator;
  const value=a*n*n+b*n*d+c*d*d;
  return value<0n?-1:value>0n?1:0;
 };
 for(const axis of AXES){
  const result=analyzeTrilinearSweepSlabSignatures(R2,axis);
  assert.equal(result.kind,'certified-slab-signatures',axis);
  for(const slab of result.slabs){
   const left=result.eventOrder.orderedEvents[slab.fromEvent];
   const right=result.eventOrder.orderedEvents[slab.toEvent];
   const witness=exactRational(slab.witness);
   if(left.root.kind==='rational'){
    assert.ok(compareExactRational(witness,exactRational(left.root.value))>0,
     axis+'/slab='+slab.index+'/after rational left event');
   }else{
    const sign=polynomialSign(result.eventOrder.polynomial,witness);
    assert.equal(sign,left.root.index===0?-1:1,
     axis+'/slab='+slab.index+'/after irrational left event');
   }
   if(right.root.kind==='rational'){
    assert.ok(compareExactRational(witness,exactRational(right.root.value))<0,
     axis+'/slab='+slab.index+'/before rational right event');
   }else{
    const sign=polynomialSign(result.eventOrder.polynomial,witness);
    assert.equal(sign,right.root.index===0?1:-1,
     axis+'/slab='+slab.index+'/before irrational right event');
   }
  }
 }
});
