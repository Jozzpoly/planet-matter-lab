// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTrilinearSliceSweep } from '../src/core/surface/trilinearSliceSweep.js';
import { analyzeTrilinearSurfaceCriticalPoints } from '../src/core/surface/trilinearSurfaceCriticalPoints.js';

const R1 = [
  ['figure7a',[-7,-6,2,3,2,3,-7,-6]],
  ['figure7b',[-12,-10,2,3,4,6,-6,-5]],
  ['figure8',[-6,-3,-3,6,4,-2,-2,-4]],
  ['figure9',[-4,-9,5,8,8,5,-9,-4]],
];
const R2 = [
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
const sortPoints=points=>points.map(point=>point.localCoordinates.map(value=>(Math.abs(value)<5e-9?0:value).toFixed(8)).join(',')).sort();
const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<=tolerance,a+' != '+b);
const edgeSignature=event=>event.verticalEdge.map(point=>point.map(value=>value.toFixed(8)).join(',')).sort().join('|');
const CORNER_COORDS=[[0,0,0],[0,1,0],[1,1,0],[1,0,0],[0,0,1],[0,1,1],[1,1,1],[1,0,1]];
const COORD_INDEX=new Map(CORNER_COORDS.map((coord,index)=>[coord.join(''),index]));
const PERMUTATIONS=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const mapNewToOld=(coord,permutation,flips)=>{
 const old=[0,0,0];
 for(let axis=0;axis<3;axis++)old[permutation[axis]]=flips[axis]?1-coord[axis]:coord[axis];
 return old;
};
const transformValues=(values,permutation,flips)=>CORNER_COORDS.map(coord=>
 values[COORD_INDEX.get(mapNewToOld(coord,permutation,flips).join(''))]);
const mapBack=(point,permutation,flips)=>point.map((_,oldAxis)=>{
 const newAxis=permutation.indexOf(oldAxis);
 return flips[newAxis]?1-point[newAxis]:point[newAxis];
});

test('slice determinant roots independently reproduce all R2 projection critical points',()=>{
 for(const [id,values] of R2){
  const critical=analyzeTrilinearSurfaceCriticalPoints(values);
  for(const axis of AXES){
   const sweep=analyzeTrilinearSliceSweep(values,axis);
   assert.notEqual(sweep.kind,'unresolved',id+'/'+axis+': '+sweep.reason);
   const projection=critical.projections.find(item=>item.axis===axis);
   const expected=[
    ...(projection.criticalPoints??[]),
    ...(projection.outsideCellCandidates??[]),
   ].map(item=>item.localCoordinates);
   const actual=sweep.projectionCandidates.map(item=>item.localCoordinates);
   assert.equal(actual.length,expected.length,id+'/'+axis);
   assert.deepEqual(sortPoints(actual.map(localCoordinates=>({localCoordinates}))),
    sortPoints(expected.map(localCoordinates=>({localCoordinates}))),id+'/'+axis);
  }
 }
});

test('R2 slice event counts retain the five six-point fixtures, two empty fixtures and outside kill-008',()=>{
 const expected={
  'kill-001':[2,2,2],
  'kill-002':[2,2,2],
  'kill-003':[2,2,2],
  'kill-004':[0,0,0],
  'kill-005':[2,2,2],
  'kill-006':[2,2,2],
  'kill-007':[0,0,0],
  'kill-008':[2,2,2],
 };
 for(const [id,values] of R2){
  for(let index=0;index<AXES.length;index++){
   const result=analyzeTrilinearSliceSweep(values,AXES[index]);
   assert.equal(result.projectionCandidates.length,expected[id][index],id+'/'+AXES[index]);
   if(id==='kill-008')assert.equal(result.projectionCandidates.every(candidate=>candidate.kind==='outside-cell-saddle'),true);
  }
 }
});

test('open intervals have stable bilinear contour topology at quarter, midpoint and three-quarter probes',()=>{
 for(const [id,values] of [...R1,...R2]){
  for(const axis of AXES){
   const result=analyzeTrilinearSliceSweep(values,axis);
   assert.notEqual(result.kind,'unresolved',id+'/'+axis+': '+result.reason);
   for(const interval of result.intervals){
    assert.equal(interval.sampledTopologyConsistent,true,id+'/'+axis+'/'+interval.start+'..'+interval.end);
    const kinds=new Set(interval.samples.map(sample=>sample.kind));
    assert.equal(kinds.size,1,id+'/'+axis);
   }
  }
 }
});

test('positive rescaling and global sign complement preserve slice events and interval topology',()=>{
 for(const [id,values] of R2){
  for(const axis of AXES){
   const base=analyzeTrilinearSliceSweep(values,axis);
   for(const scale of [1e-100,1e-8,1e8,1e100]){
    const scaled=analyzeTrilinearSliceSweep(values.map(value=>value*scale),axis);
    assert.equal(scaled.kind,base.kind,id+'/'+axis+'/scale='+scale);
    assert.deepEqual(sortPoints(scaled.projectionCandidates.map(item=>({localCoordinates:item.localCoordinates}))),
     sortPoints(base.projectionCandidates.map(item=>({localCoordinates:item.localCoordinates}))),id+'/'+axis+'/scale='+scale);
   }
   const complement=analyzeTrilinearSliceSweep(values.map(value=>-value),axis);
   assert.equal(complement.kind,base.kind,id+'/'+axis+'/complement');
   assert.deepEqual(sortPoints(complement.projectionCandidates.map(item=>({localCoordinates:item.localCoordinates}))),
    sortPoints(base.projectionCandidates.map(item=>({localCoordinates:item.localCoordinates}))),id+'/'+axis+'/complement');
  }
 }
});

test('all 48 cube symmetries preserve the full physical projection-saddle candidate set',()=>{
 const values=R2[1][1];
 const baseline=AXES.flatMap(axis=>analyzeTrilinearSliceSweep(values,axis).projectionCandidates)
  .map(item=>item.localCoordinates);
 const expected=sortPoints(baseline.map(localCoordinates=>({localCoordinates})));
 for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
  const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
  const transformedValues=transformValues(values,permutation,flips);
  const actual=AXES.flatMap(axis=>analyzeTrilinearSliceSweep(transformedValues,axis).projectionCandidates)
   .map(item=>mapBack(item.localCoordinates,permutation,flips));
  assert.deepEqual(sortPoints(actual.map(localCoordinates=>({localCoordinates}))),expected,
   'symmetry='+permutation.join('')+'/'+flips.join(''));
 }
});

test('vertical-edge events identify exact cube edges and coincident cell strata stay explicit',()=>{
 const values=R2[1][1];
 for(const axis of AXES){
  const result=analyzeTrilinearSliceSweep(values,axis);
  assert.notEqual(result.kind,'unresolved',axis);
  assert.ok(result.edgeEvents.length>0,axis+'/expected vertical edge crossings');
  for(const event of result.edgeEvents){
   assert.equal(event.verticalEdge.length,2);
   assert.ok(event.localCoordinates.every(value=>value>=0&&value<=1));
   assert.ok(event.w>0&&event.w<1);
  }
 }
 const coincident=analyzeTrilinearSliceSweep([0,0,0,0,0,0,0,0],'x');
 assert.equal(coincident.kind,'coincident-cell');
 assert.throws(()=>analyzeTrilinearSliceSweep([1,2,3,4,5,6,7],'x'),/eight finite/);
 assert.throws(()=>analyzeTrilinearSliceSweep([1,2,3,4,5,6,7,8],'q'),/axis/);
});

test('exact repeated determinant roots and degenerate zero-slice strata are not confused',()=>{
 const repeated=analyzeTrilinearSliceSweep(R1[0][1],'x');
 assert.equal(repeated.quadratic.rootKind,'repeated');
 assert.equal(repeated.noncriticalDeterminantRoots.length,1);
 assert.equal(repeated.projectionCandidates.length,0);
 assert.equal(repeated.kind,'slice-sweep-diagnostic');

 const degenerate=analyzeTrilinearSliceSweep(R1[2][1],'z');
 assert.equal(degenerate.degenerateSlices.length,1);
 assert.equal(degenerate.degenerateSlices[0].faceClassification.kind,'degenerate-boundary');
 near(degenerate.degenerateSlices[0].w,0.6);
 assert.ok(degenerate.eventLevels.some(level=>Math.abs(level-0.6)<1e-12));
 assert.equal(degenerate.kind,'stratified-sweep');
});

test('sweep intervals disclose that topology consistency is checked at probes, not formally certified',()=>{
 const result=analyzeTrilinearSliceSweep(R2[1][1],'x');
 for(const interval of result.intervals){
  assert.equal(interval.probeFractions.length,3);
  assert.deepEqual(interval.probeFractions,[0.25,0.5,0.75]);
  assert.equal(typeof interval.sampledTopologyConsistent,'boolean');
 }
 assert.ok(result.samplingLimitations.includes('not a formal proof'));
});

test('R1 and R2 slice critical-event point sets are covariant under all 48 cube symmetries',()=>{
 const fixtures=[...R1,...R2];
 for(const [id,values] of fixtures){
  const baseline=AXES.flatMap(axis=>analyzeTrilinearSliceSweep(values,axis).projectionCandidates)
   .map(item=>item.localCoordinates);
  const expected=sortPoints(baseline.map(localCoordinates=>({localCoordinates})));
  for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
   const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
   const transformed=transformValues(values,permutation,flips);
   const actual=AXES.flatMap(axis=>analyzeTrilinearSliceSweep(transformed,axis).projectionCandidates)
    .map(item=>mapBack(item.localCoordinates,permutation,flips));
   assert.deepEqual(sortPoints(actual.map(localCoordinates=>({localCoordinates}))),expected,
    id+'/symmetry='+permutation.join('')+'/'+flips.join(''));
  }
 }
});

test('a constant nonzero bilinear determinant has no projection event',()=>{
 const values=[-7,-6,2,3,2,3,-7,-6];
 for(const axis of ['y','z']){
  const result=analyzeTrilinearSliceSweep(values,axis);
  assert.notEqual(result.kind,'unresolved',axis);
  assert.equal(result.quadratic.rootKind,'no-real-roots',axis);
  assert.equal(result.projectionCandidates.length,0,axis);
  assert.equal(result.unresolvedCandidates.length,0,axis);
 }
});
 
test('degenerate determinant roots outside the cell do not partition its sweep domain',()=>{
 const base=[1,2,1,0.5,3,4,2,1.5];
 for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
  const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
  const values=transformValues(base,permutation,flips);
  const sweepAxis=permutation.indexOf(0);
  const expectedW=flips[sweepAxis]?-1:2;
  const id='symmetry='+permutation.join('')+'/'+flips.join('');
  const result=analyzeTrilinearSliceSweep(values,AXES[sweepAxis]);
  assert.equal(result.kind,'slice-sweep-diagnostic',id+'/kind');
  assert.equal(result.degenerateSlices.length,1,id+'/diagnostic candidate retained');
  assert.equal(result.outOfCellDegenerateSlices.length,1,id+'/outside candidate classified');
  near(result.outOfCellDegenerateSlices[0].w,expectedW,1e-12);
  assert.deepEqual(result.eventLevels,[],id+'/no out-of-cell event levels');
  assert.equal(result.intervals.length,1,id+'/one in-cell interval');
  near(result.intervals[0].start,0);
  near(result.intervals[0].end,1);
  assert.equal(result.intervals[0].sampledTopologyConsistent,true,id+'/in-cell probes');
 }
});

