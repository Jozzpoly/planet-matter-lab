// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';

const AXES=['x','y','z'], ORIENTATIONS=[[3,2,6],[1,3,2],[6,1,2]], PHASES=[[0,0,0],[.25,-.2,.15],[-.31,.27,-.18]];
const mul=(v,s)=>v.map(x=>x*s), norm=v=>Math.hypot(...v), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), mix=(a,b,t)=>a+(b-a)*t, clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const cellGradient=(grid,p,cell)=>{
 const w=grid.vertexResolution, q=AXES.map((a,i)=>(p[a]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[i]);
 const [u,v,z]=q.map((x,i)=>clamp(x-cell[i],0,1));
 const at=(dx,dy,dz)=>grid.values[cell[0]+dx+w*(cell[1]+dy+w*(cell[2]+dz))];
 const c000=at(0,0,0),c100=at(1,0,0),c010=at(0,1,0),c110=at(1,1,0),c001=at(0,0,1),c101=at(1,0,1),c011=at(0,1,1),c111=at(1,1,1);
 const dx0=mix(c100-c000,c110-c010,v),dx1=mix(c101-c001,c111-c011,v),dy0=mix(c010-c000,c110-c100,u),dy1=mix(c011-c001,c111-c101,u),dz0=mix(mix(c001-c000,c101-c100,u),mix(c011-c010,c111-c110,u),v);
 return [mix(dx0,dx1,z)/grid.cellSize,mix(dy0,dy1,z)/grid.cellSize,dz0/grid.cellSize];
};
const resolveBoundaryNormal=(grid,p,maxAngleDegrees=2)=>{
 const q=AXES.map((a,i)=>(p[a]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[i]);
 if(q.some(x=>x< -1e-10||x>grid.cellResolution+1e-10))return{status:'unresolved',reason:'outside-domain'};
 const boundary=q.map((x,axis)=>({axis,index:Math.round(x),distance:Math.abs(x-Math.round(x))})).filter(x=>x.distance<1e-8);
 if(boundary.some(x=>x.index<=0||x.index>=grid.cellResolution))return{status:'unresolved',reason:'incomplete-neighbourhood-at-domain-edge'};
 const base=q.map(x=>Math.min(grid.cellResolution-1,Math.max(0,Math.floor(x)))),gradients=[],cells=[];
 for(let mask=0;mask<2**boundary.length;mask++){
  const cell=[...base];for(let bit=0;bit<boundary.length;bit++){const v=boundary[bit];cell[v.axis]=v.index-((mask&(1<<bit))?0:1);}
  gradients.push(cellGradient(grid,p,cell));cells.push(cell);
 }
 const magnitudes=gradients.map(norm);
 if(magnitudes.some(m=>!(m>0)||!Number.isFinite(m)))return{status:'unresolved',reason:'degenerate-gradient',gradients,adjacentCells:cells};
 const unit=gradients.map((g,i)=>mul(g,1/magnitudes[i])),average=[0,0,0];
 for(const n of unit)for(let axis=0;axis<3;axis++)average[axis]+=n[axis]/unit.length;
 const averageLength=norm(average);if(!(averageLength>1e-12))return{status:'unresolved',reason:'opposed-normal-directions',gradients,adjacentCells:cells};
 const normal=mul(average,1/averageLength),minDot=Math.min(...unit.map(n=>Math.max(-1,Math.min(1,dot(n,normal))))),maximumAngleDegrees=Math.acos(minDot)*180/Math.PI;
 const meanMagnitude=magnitudes.reduce((s,m)=>s+m,0)/magnitudes.length,relativeMagnitudeSpread=(Math.max(...magnitudes)-Math.min(...magnitudes))/meanMagnitude;
 const provenance={adjacentCells:cells,adjacentCellCount:cells.length,maximumAngleDegrees,oneSidedGradientMagnitudes:magnitudes,relativeMagnitudeSpread};
 return maximumAngleDegrees>maxAngleDegrees?{status:'unresolved',reason:'normal-directions-disagree',gradients,...provenance}:{status:'resolved',normal,...provenance};
};
const sphereShellBoundaryPoint=(specimen,axis)=>{
 const {grid,metadata}=specimen,radial=mul(metadata.radialDirection,1/norm(metadata.radialDirection)),opposite=mul(radial,-1);
 const index=Math.round((metadata.planetRadius*opposite[axis]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[axis]);
 const fixed=-grid.halfExtent+(index+grid.offsetFractions[axis])*grid.cellSize;assert.ok(Math.abs(fixed)<metadata.planetRadius);
 const tangent=[...opposite];tangent[axis]=0;const remainder=Math.sqrt(metadata.planetRadius**2-fixed**2),p=mul(tangent,remainder/norm(tangent));p[axis]=fixed;
 return{x:p[0],y:p[1],z:p[2]};
};

test('normal-only candidate accepts curved planetary shell boundaries within a measured angular tolerance',()=>{
 const resolutions=[40,48,56,64,80];let checked=0,maxAngle=0,maxMagnitudeSpread=0;
 for(const cellResolution of resolutions)for(const radialDirection of ORIENTATIONS)for(const offsetFractions of PHASES){
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-room-v1',radialDirection,offsetFractions,cellResolution});
  for(let axis=0;axis<3;axis++){
   const p=sphereShellBoundaryPoint(specimen,axis),truth=specimen.analyticTruth.sampleDetailed(p);
   assert.equal(truth.activeBoundary,'planet-exterior');assert.equal(truth.gradientStatus,'resolved');
   const result=resolveBoundaryNormal(specimen.grid,p,2);assert.equal(result.status,'resolved');assert.equal(result.adjacentCellCount,2);
   const alignment=dot(result.normal,truth.gradient)/norm(truth.gradient);assert.ok(alignment>Math.cos(2*Math.PI/180));
   maxAngle=Math.max(maxAngle,result.maximumAngleDegrees);maxMagnitudeSpread=Math.max(maxMagnitudeSpread,result.relativeMagnitudeSpread);checked++;
  }
 }
 assert.equal(checked,135);assert.ok(maxAngle<2);assert.ok(maxMagnitudeSpread>.01);
});

test('normal-only candidate preserves a sharp kink and exposes magnitude discontinuity separately',()=>{
 const kink=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>p.x<0?p.x+p.y+p.z:2*p.x+p.y+p.z});
 const kinkResult=resolveBoundaryNormal(kink,{x:0,y:0,z:0},2);assert.equal(kinkResult.status,'unresolved');assert.equal(kinkResult.reason,'normal-directions-disagree');
 const magnitudeJump=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>p.x<0?p.x:2*p.x});
 const magnitudeResult=resolveBoundaryNormal(magnitudeJump,{x:0,y:.2,z:.3},2);assert.equal(magnitudeResult.status,'resolved');assert.deepEqual(magnitudeResult.normal,[1,0,0]);assert.ok(Math.abs(magnitudeResult.relativeMagnitudeSpread-2/3)<1e-12);
});

test('normal-only candidate is invariant to positive scalar rescaling of the field',()=>{
 const expected=[2,-3,4].map(x=>x/Math.hypot(2,-3,4));
 for(const factor of [1e-12,1,1e12]){
  const grid=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>factor*(2*p.x-3*p.y+4*p.z)});
  const result=resolveBoundaryNormal(grid,{x:0,y:.2,z:.3},2);assert.equal(result.status,'resolved');
  for(let axis=0;axis<3;axis++)assert.ok(Math.abs(result.normal[axis]-expected[axis])<1e-10);
 }
});

test('normal-only candidate explicitly tolerates a sub-threshold kink',()=>{
 const smallKink=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>p.x<0?p.x+100*p.y:2*p.x+100*p.y});
 const result=resolveBoundaryNormal(smallKink,{x:0,y:0,z:.2},2);
 assert.equal(result.status,'resolved');
 assert.ok(result.maximumAngleDegrees<2);
 assert.ok(result.maximumAngleDegrees>0);
});

test('normal-only candidate rejects opposed one-sided directions',()=>{
 const fold=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>p.x<0?-p.x:p.x});
 const result=resolveBoundaryNormal(fold,{x:0,y:.2,z:.3},2);
 assert.equal(result.status,'unresolved');
 assert.equal(result.reason,'opposed-normal-directions');
});
