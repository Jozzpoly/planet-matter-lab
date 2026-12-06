// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTrilinearSurfaceCriticalPoints } from '../src/core/surface/trilinearSurfaceCriticalPoints.js';

const R2=[
 ['lewiner-kill-001',[0.25759640929399075,-1.1402650538355545,4.233713500589148,0.010830247886802357,0.18094521403421363,0.02582562116104001,-0.07535467471055265,-7.520104606340561]],
 ['lewiner-kill-002',[8.97689245486418,-0.05353148181937123,-0.11234641841396566,-0.8935656734982951,-2.009428250520339,-1.6374659811242374,1.2446723405495914,0.10741627250515463]],
 ['lewiner-kill-003',[0.10532624017072345,-0.35328648624576464,2.493043664700845,-1.7273343513114858,1.0915579221951568,0.03643055046840457,-1.4921431092403983,-0.8643772961557072]],
 ['lewiner-kill-004',[7.79350895380436,1.326067292089418,-0.2100667711902945,0.03510375894002307,-0.10911995906452802,0.09150543694211848,0.04105340395700648,0.3424824434997927]],
 ['lewiner-kill-005',[1.5846317804971586,-0.5928736922479676,0.1946117491634926,-1.4116521120408887,-0.5488079059009867,-0.010553940272902133,6.439638546075046,-0.3875681453760166]],
 ['lewiner-kill-006',[-0.03700422100111161,0.3651768291002343,-0.08197368823754372,-0.19005451638421192,-0.6823634692719368,-0.06110864678790441,0.012968966748002974,0.9591243014322416]],
 ['lewiner-kill-007',[1.0831417329602304,0.07924869527654431,-0.49857733018181927,0.35934197345312496,-0.25385900365865516,0.33357320788437794,0.013205414992884771,0.11363773087633926]],
 ['lewiner-kill-008',[0.7703760854060822,-0.0403570641856781,2.8541577052248464,0.07391417796040221,7.182876510836126,0.044796853533465464,2.830938634258531,-0.015927984071422336]],
];

const sortPoints=points=>points.map(point=>point.localCoordinates.map(value=>value.toFixed(10)).join(',')).sort();
const near=(a,b,tolerance=1e-10)=>assert.ok(Math.abs(a-b)<=tolerance,a+' != '+b);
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

test('R2 kill-002 exposes two interior projection critical points on each axis',()=>{
 const fixture=R2[1],result=analyzeTrilinearSurfaceCriticalPoints(fixture[1]);
 assert.equal(result.kind,'critical-points');
 assert.equal(result.criticalPoints.length,6);
 assert.deepEqual(result.projections.map(projection=>projection.axis),['x','y','z']);
 assert.deepEqual(result.projections.map(projection=>projection.criticalPoints.length),[2,2,2]);
 for(const point of result.criticalPoints){
  assert.ok(point.localCoordinates.every(value=>value>=0&&value<=1));
  assert.ok(point.residuals.field<1e-12);
  assert.ok(point.residuals.uStationarity<1e-12);
  assert.ok(point.residuals.vStationarity<1e-12);
  assert.notEqual(point.normalDerivative,0);
 }
 near(result.projections[0].criticalPoints[0].localCoordinates[0],0.5754187273656993);
 near(result.projections[0].criticalPoints[0].localCoordinates[1],0.9741847889074605);
 near(result.projections[0].criticalPoints[0].localCoordinates[2],0.8064482145851838);
});

test('R2 critical-point candidates are invariant under positive scalar rescaling',()=>{
 const values=R2[1][1],baseline=analyzeTrilinearSurfaceCriticalPoints(values);
 for(const scale of [1e-100,1e-8,1e8,1e100]){
  const result=analyzeTrilinearSurfaceCriticalPoints(values.map(value=>value*scale));
  assert.equal(result.kind,baseline.kind,'scale='+scale);
  assert.deepEqual(sortPoints(result.criticalPoints),sortPoints(baseline.criticalPoints),'scale='+scale);
 }
});

test('global sign complement preserves the critical-point coordinates',()=>{
 const values=R2[1][1],baseline=analyzeTrilinearSurfaceCriticalPoints(values);
 const complement=analyzeTrilinearSurfaceCriticalPoints(values.map(value=>-value));
 assert.equal(complement.kind,baseline.kind);
 assert.deepEqual(sortPoints(complement.criticalPoints),sortPoints(baseline.criticalPoints));
});

test('all 48 cube symmetries preserve the critical-point set for a generic six-point cell',()=>{
 const values=R2[1][1],baseline=analyzeTrilinearSurfaceCriticalPoints(values);
 assert.equal(baseline.criticalPoints.length,6);
 const identity=sortPoints(baseline.criticalPoints);
 for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
  const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
  const transformed=analyzeTrilinearSurfaceCriticalPoints(transformValues(values,permutation,flips));
  assert.equal(transformed.kind,'critical-points','symmetry '+permutation+' '+flips);
  assert.equal(transformed.criticalPoints.length,6);
  const mappedBack=sortPoints(transformed.criticalPoints.map(point=>({localCoordinates:
   point.localCoordinates.map((_,originalAxis)=>{
    const newAxis=permutation.indexOf(originalAxis);
    return flips[newAxis]?1-point.localCoordinates[newAxis]:point.localCoordinates[newAxis];
   })})));
  assert.deepEqual(mappedBack,identity,'symmetry '+permutation+' '+flips);
 }
});

test('R1 and R2 projection critical-point diagnostics are covariant under all 48 cube symmetries',()=>{
 const fixtures=[
  ['r1-figure7a',[-7,-6,2,3,2,3,-7,-6]],
  ['r1-figure7b',[-12,-10,2,3,4,6,-6,-5]],
  ['r1-figure8',[-6,-3,-3,6,4,-2,-2,-4]],
  ['r1-figure9',[-4,-9,5,8,8,5,-9,-4]],
  ...R2,
 ];
 for(const [id,values] of fixtures){
  const baseline=analyzeTrilinearSurfaceCriticalPoints(values);
  for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
   const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
   const transformed=analyzeTrilinearSurfaceCriticalPoints(transformValues(values,permutation,flips));
   assert.equal(transformed.kind,baseline.kind,id+'/symmetry/'+permutation+'/'+flips);
   if(baseline.kind==='critical-points'){
    const mappedBack=sortPoints(transformed.criticalPoints.map(point=>({localCoordinates:
     point.localCoordinates.map((_,originalAxis)=>{
      const newAxis=permutation.indexOf(originalAxis);
      return flips[newAxis]?1-point.localCoordinates[newAxis]:point.localCoordinates[newAxis];
     })})));
    assert.deepEqual(mappedBack,sortPoints(baseline.criticalPoints),id+'/points/'+permutation+'/'+flips);
   }
  }
 }
});

test('a known bilinear zero-line skeleton is reported as possible anchor lines plus a projection saddle',()=>{
 const values=[0.75,0.25,0.75,0.25,-0.25,-0.75,-0.25,-0.75];
 const result=analyzeTrilinearSurfaceCriticalPoints(values);
 assert.equal(result.kind,'critical-structure');
 assert.equal(result.criticalPoints.length,1);
 assert.equal(result.anchorLineCandidates.length,2);
 for(const coordinate of result.criticalPoints[0].localCoordinates)near(coordinate,0.5);
 for(const line of result.anchorLineCandidates){
  assert.equal(line.confidence,'floating-near-zero; requires exact or interval confirmation');
  assert.ok(line.localSegment.every(endpoint=>endpoint.every(value=>value>=0&&value<=1)));
 }
});

test('all eight R2 fixtures produce either a bounded candidate result or an explicit unresolved status',()=>{
 for(const [id,values] of R2){
  const result=analyzeTrilinearSurfaceCriticalPoints(values);
  assert.ok(['critical-points','critical-structure','anchor-lines','no-in-cell-critical-points','unresolved'].includes(result.kind),id);
  assert.ok(Array.isArray(result.projections),id);
  if(result.kind==='critical-points'||result.kind==='critical-structure'){
   for(const point of result.criticalPoints){
    assert.ok(point.localCoordinates.every(Number.isFinite),id);
    assert.ok(point.localCoordinates.every(value=>value>=0&&value<=1),id);
   }
  }
 }
});

test('coincident cell and invalid input are not assigned a regular critical-point result',()=>{
 assert.equal(analyzeTrilinearSurfaceCriticalPoints([0,0,0,0,0,0,0,0]).kind,'coincident-cell');
 assert.throws(()=>analyzeTrilinearSurfaceCriticalPoints([1,2,3,4,5,6,7]),/eight finite/);
 assert.throws(()=>analyzeTrilinearSurfaceCriticalPoints([1,2,3,4,5,6,7,Infinity]),/eight finite/);
});
