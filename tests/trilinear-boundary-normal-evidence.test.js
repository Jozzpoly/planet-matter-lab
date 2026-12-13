// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { sampleTrilinearBoundaryNormalEvidence as evidence } from '../src/core/fields/trilinearBoundaryNormalEvidence.js';

const axes=['x','y','z'], radial=[[3,2,6],[1,3,2],[6,1,2]], phases=[[0,0,0],[.25,-.2,.15],[-.31,.27,-.18]], resolutions=[40,48,56,64,80];
const norm=v=>Math.hypot(...v), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), scale=(v,s)=>v.map(x=>x*s), unit=v=>scale(v,1/norm(v)), clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const angle=(a,b)=>Math.acos(clamp(dot(a,b)/(norm(a)*norm(b)),-1,1))*180/Math.PI;
const makeGrid=(n,offset,sampler,half=11)=>new ScalarVertexGrid({cellResolution:n,cellSize:2*half/n,offsetFractions:offset,sampler});
const coords=(g,p)=>axes.map((_,i)=>(p[i]+g.halfExtent)/g.cellSize-g.offsetFractions[i]);
function edgePoint(g,dir,pair){
 const target=scale(unit(dir),-10),free=[0,1,2].find(i=>!pair.includes(i));
 const near=pair.map(a=>Math.round((target[a]+g.halfExtent)/g.cellSize-g.offsetFractions[a])),cs=[];
 for(let da=-2;da<=2;da++)for(let db=-2;db<=2;db++){
  const ia=near[0]+da,ib=near[1]+db,a=-g.halfExtent+(ia+g.offsetFractions[pair[0]])*g.cellSize,b=-g.halfExtent+(ib+g.offsetFractions[pair[1]])*g.cellSize,rem=100-a*a-b*b;if(rem<=0)continue;
  const p=[0,0,0];p[pair[0]]=a;p[pair[1]]=b;p[free]=Math.sign(target[free]||1)*Math.sqrt(rem);const q=coords(g,p);
  if(Math.abs(q[free]-Math.round(q[free]))<1e-5||Math.abs(p[free])>g.halfExtent-.1||dot(unit(p),unit(target))<.7)continue;
  cs.push({p,d:norm(p.map((x,i)=>x-target[i]))});
 }
 return cs.sort((a,b)=>a.d-b.d)[0]??null;
}
function nearVertices(g,dir){
 const q=coords(g,scale(unit(dir),-10)),near=q.map(Math.round),out=[];
 for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)for(let z=-6;z<=6;z++){
  const ix=[near[0]+x,near[1]+y,near[2]+z];if(ix.some(i=>i<=0||i>=g.cellResolution))continue;
  const p=ix.map((i,a)=>-g.halfExtent+(i+g.offsetFractions[a])*g.cellSize);
  if(Math.abs(norm(p)-10)<=g.cellSize*.16&&dot(unit(p),unit(scale(dir,-1)))>.7)out.push(p);
 }
 return out;
}

test('face, edge and vertex queries preserve all 2/4/8 one-sided derivatives',()=>{
 const g=makeGrid(4,[0,0,0],p=>2*p.x-3*p.y+4*p.z+.5);
 for(const [p,d,n] of [[{x:0,y:.2,z:.3},1,2],[{x:0,y:0,z:.3},2,4],[{x:0,y:0,z:0},3,8]]){
  const r=evidence(g,p);assert.equal(r.status,'available');assert.equal(r.boundaryDimension,d);assert.equal(r.oneSided.length,n);
  for(const s of r.oneSided){assert.deepEqual(s.gradient,[2,-3,4]);assert.ok(angle(s.normal,r.normalCone.axis)<1e-7);}
 }
});

test('kinks, opposed normals and zero gradients remain explicit',()=>{
 const kink=evidence(makeGrid(4,[0,0,0],p=>p.x<0?p.x+p.y+p.z:2*p.x+p.y+p.z),{x:0,y:0,z:0});
 assert.equal(kink.status,'available');assert.equal(kink.oneSided.length,8);assert.ok(kink.normalCone.maximumPairwiseAngleRadians>.1);
 const opposed=evidence(makeGrid(4,[0,0,0],p=>Math.abs(p.x)),{x:0,y:.2,z:.3});
 assert.equal(opposed.status,'unorientable-normal-set');assert.equal(opposed.normalCone,null);assert.deepEqual(opposed.oneSided.map(s=>s.normal[0]).sort(),[-1,1]);
 const zero=evidence(makeGrid(4,[0,0,0],()=>3),{x:0,y:.2,z:.3});assert.equal(zero.status,'degenerate-gradient');assert.equal(zero.normalCone,null);
});

test('normal direction and gradient magnitude are separate and positive scaling invariant',()=>{
 const jump=evidence(makeGrid(4,[0,0,0],p=>p.x<0?p.x:2*p.x),{x:0,y:.2,z:.3});
 assert.equal(jump.status,'available');assert.ok(jump.normalCone.halfAngleRadians<1e-12);assert.ok(Math.abs(jump.gradientMagnitudeRange.relativeSpread-2/3)<1e-12);
 const expected=unit([2,-3,4]);for(const f of [1e-12,1,1e12]){
  const r=evidence(makeGrid(4,[0,0,0],p=>f*(2*p.x-3*p.y+4*p.z)),{x:0,y:.2,z:.3});assert.equal(r.status,'available');assert.ok(angle(r.normalCone.axis,expected)<1e-7);
 }
});

test('host sphere grid-edge and grid-vertex evidence reproduces resolution-dependent cone spread',()=>{
 let edges=0,vertices=0,edgeOver=0,vertexOver=0,maxEdgeCone=0,maxVertexCone=0,maxEdgeAxisError=0,maxVertexAxisError=0,maxTruthOutside=0;
 const edgeStats=Object.fromEntries(resolutions.map(n=>[n,[0,0]])),vertexStats=Object.fromEntries(resolutions.map(n=>[n,[0,0]]));
 for(const n of resolutions)for(const dir of radial)for(const phase of phases){
  const g=makeGrid(n,phase,p=>Math.hypot(p.x,p.y,p.z)-10);
  for(const pair of [[0,1],[0,2],[1,2]]){
   const c=edgePoint(g,dir,pair);assert.ok(c);const r=evidence(g,{x:c.p[0],y:c.p[1],z:c.p[2]});assert.equal(r.boundaryDimension,2);assert.equal(r.oneSided.length,4);
   const truth=unit(c.p),axisError=angle(r.normalCone.axis,truth),cone=r.normalCone.halfAngleRadians*180/Math.PI;assert.ok(cone<=2.3);assert.ok(axisError<=1.4);
   edges++;edgeStats[n][0]++;if(cone>2){edgeOver++;edgeStats[n][1]++;}maxEdgeCone=Math.max(maxEdgeCone,cone);maxEdgeAxisError=Math.max(maxEdgeAxisError,axisError);maxTruthOutside=Math.max(maxTruthOutside,Math.max(0,axisError-cone));
  }
  for(const p of nearVertices(g,dir)){
   const r=evidence(g,{x:p[0],y:p[1],z:p[2]});assert.equal(r.boundaryDimension,3);assert.equal(r.oneSided.length,8);
   const axisError=angle(r.normalCone.axis,unit(p)),cone=r.normalCone.halfAngleRadians*180/Math.PI;assert.ok(cone<=2.3);assert.ok(axisError<=.05);
   vertices++;vertexStats[n][0]++;if(cone>2){vertexOver++;vertexStats[n][1]++;}maxVertexCone=Math.max(maxVertexCone,cone);maxVertexAxisError=Math.max(maxVertexAxisError,axisError);
  }
 }
 assert.equal(edges,135);assert.equal(vertices,2864);assert.equal(edgeOver,3);assert.equal(vertexOver,217);
 assert.deepEqual(resolutions.map(n=>edgeStats[n]),[[27,3],[27,0],[27,0],[27,0],[27,0]]);
 assert.deepEqual(resolutions.map(n=>vertexStats[n]),[[562,217],[559,0],[584,0],[583,0],[576,0]]);
 assert.ok(maxEdgeCone>2&&maxVertexCone>2);assert.ok(maxEdgeAxisError<1.4&&maxVertexAxisError<.05);assert.ok(maxTruthOutside>0&&maxTruthOutside<.1);
});

test('domain edges, outside points and near-boundary coordinate error are distinct',()=>{
 const g=makeGrid(4,[0,0,0],p=>p.x+p.y+p.z);
 assert.equal(evidence(g,{x:-11,y:.2,z:.3}).status,'incomplete-neighborhood');assert.equal(evidence(g,{x:-11.01,y:.2,z:.3}).status,'outside-domain');
 const r=evidence(g,{x:1e-9,y:.2,z:.3});assert.deepEqual(r.boundaryAxes,['x']);assert.equal(r.oneSided.length,2);assert.ok(Math.abs(r.boundaryCoordinateErrors[0].error-(1e-9/g.cellSize))<1e-15);
});

test('normal cap explicitly bounds only interpolant normals and is not minimal',()=>{
 const g=makeGrid(56,[.25,-.2,.15],p=>Math.hypot(p.x,p.y,p.z)-10),c=edgePoint(g,[3,2,6],[0,1]);
 const r=evidence(g,{x:c.p[0],y:c.p[1],z:c.p[2]});
 assert.equal(r.normalCone.construction,'normalized-mean-axis-enclosing-cap-not-minimal');
 assert.equal(r.normalCone.scope,'adjacent-cell-normals-of-stored-trilinear-interpolant-only');
});

test('results are immutable and invalid options rejected',()=>{
 const g=makeGrid(4,[0,0,0],p=>p.x+2*p.y+3*p.z);
 assert.throws(()=>evidence(g,{x:0,y:.2,z:.3},null),/options must be an object/);assert.throws(()=>evidence(g,{x:0,y:.2,z:.3},{boundaryCoordinateTolerance:.5}),/\[0, 0.5\)/);
 const r=evidence(g,{x:0,y:.2,z:.3});assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.oneSided)&&Object.isFrozen(r.oneSided[0].gradient)&&Object.isFrozen(r.normalCone.axis));
});

test('non-finite one-sided derivatives return invalid-gradient without a cone',()=>{
 const g=makeGrid(4,[0,0,0],()=>3);g.values[g.index(1,2,2)]=Number.NaN;
 const r=evidence(g,{x:0,y:.2,z:.3});assert.equal(r.status,'invalid-gradient');assert.equal(r.normalCone,null);assert.equal(r.gradientMagnitudeRange,null);assert.ok(r.oneSided.some(s=>s.gradient.some(v=>!Number.isFinite(v))));
});
