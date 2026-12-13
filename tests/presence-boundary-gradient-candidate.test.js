// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScalarVertexGrid } from '../src/core/surface/ScalarVertexGrid.js';
import { sampleTrilinearScalarField } from '../src/core/fields/trilinearScalarSampler.js';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';

const AXES = ['x', 'y', 'z'];
const ORIENTATIONS = [[3, 2, 6], [1, 3, 2], [6, 1, 2]];
const PHASES = [[0, 0, 0], [0.25, -0.2, 0.15], [-0.31, 0.27, -0.18]];
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (v, s) => v.map((x) => x * s);
const norm = (v) => Math.hypot(...v);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const point = ([x, y, z]) => ({ x, y, z });

// Exact derivative of one stored trilinear polynomial at a chosen cell address.
const cellGradient = (grid, p, cell) => {
  const n = grid.cellResolution, width = grid.vertexResolution;
  if (!Array.isArray(cell) || cell.length !== 3 || cell.some((i) => !Number.isInteger(i) || i < 0 || i >= n)) {
    throw new Error('Invalid cell address.');
  }
  const q = AXES.map((a, i) => (p[a] + grid.halfExtent) / grid.cellSize - grid.offsetFractions[i]);
  const [u, v, w] = q.map((x, i) => clamp(x - cell[i], 0, 1));
  const at = (dx, dy, dz) => grid.values[cell[0] + dx + width * (cell[1] + dy + width * (cell[2] + dz))];
  const c000=at(0,0,0), c100=at(1,0,0), c010=at(0,1,0), c110=at(1,1,0);
  const c001=at(0,0,1), c101=at(1,0,1), c011=at(0,1,1), c111=at(1,1,1);
  const dx0=mix(c100-c000,c110-c010,v), dx1=mix(c101-c001,c111-c011,v);
  const dy0=mix(c010-c000,c110-c100,u), dy1=mix(c011-c001,c111-c101,u);
  const dz0=mix(mix(c001-c000,c101-c100,u),mix(c011-c010,c111-c110,u),v);
  return [mix(dx0,dx1,w)/grid.cellSize,mix(dy0,dy1,w)/grid.cellSize,dz0/grid.cellSize];
};

// Experimental resolver. It is intentionally test-only, not a production API.
const resolveBoundary = (grid, p, relativeTolerance=1e-8, absoluteTolerance=1e-10) => {
  const q=AXES.map((a,i)=>(p[a]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[i]);
  if(q.some((x)=>x < -1e-10 || x > grid.cellResolution+1e-10)) return {status:'unresolved',reason:'outside-domain'};
  const boundaries=q.map((x,axis)=>({axis,index:Math.round(x),distance:Math.abs(x-Math.round(x))})).filter(x=>x.distance<1e-8);
  if(!boundaries.length){
    const s=sampleTrilinearScalarField(grid,p);
    return norm(s.gradient)<=absoluteTolerance?{status:'unresolved',reason:'degenerate-gradient'}:{status:'resolved',gradient:[...s.gradient],adjacentCellCount:1};
  }
  if(boundaries.some(x=>x.index<=0 || x.index>=grid.cellResolution)) return {status:'unresolved',reason:'incomplete-neighbourhood-at-domain-edge'};
  const base=q.map(x=>Math.min(grid.cellResolution-1,Math.max(0,Math.floor(x))));
  const gradients=[], cells=[];
  for(let mask=0;mask<2**boundaries.length;mask++){
    const cell=[...base];
    for(let bit=0;bit<boundaries.length;bit++) cell[boundaries[bit].axis]=boundaries[bit].index-((mask&(1<<bit))?0:1);
    gradients.push(cellGradient(grid,p,cell)); cells.push(cell);
  }
  const mean=[0,0,0];
  for(const g of gradients) for(let i=0;i<3;i++) mean[i]+=g[i]/gradients.length;
  const magnitude=norm(mean), maxDeviation=Math.max(...gradients.map(g=>norm(sub(g,mean))));
  const relativeSpread=maxDeviation/Math.max(magnitude,absoluteTolerance);
  const agrees=gradients.every(g=>norm(sub(g,mean))<=absoluteTolerance+relativeTolerance*Math.max(magnitude,norm(g)));
  const provenance={adjacentCellCount:cells.length,adjacentCells:cells,relativeSpread,boundaryAxes:boundaries.map(x=>AXES[x.axis])};
  if(!agrees) return {status:'unresolved',reason:'adjacent-cell-gradients-disagree',gradients,...provenance};
  if(magnitude<=absoluteTolerance) return {status:'unresolved',reason:'degenerate-gradient',gradients,...provenance};
  return {status:'resolved',gradient:mean,...provenance};
};

const floorBase=(specimen)=>{
  const m=specimen.metadata, z=-(m.chamberHalfExtents[2]+m.chamberCornerRadius);
  return add(m.chamberCenter,mul(m.radialDirection,z));
};
const floorFacePoint=(specimen,axis)=>{
  const {grid,metadata:m}=specimen, base=floorBase(specimen);
  const i=Math.round((base[axis]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[axis]);
  const target=-grid.halfExtent+(i+grid.offsetFractions[axis])*grid.cellSize;
  const tangent=[m.tangentRight,m.tangentUp].sort((a,b)=>Math.abs(b[axis])-Math.abs(a[axis]))[0];
  return point(add(base,mul(tangent,(target-base[axis])/tangent[axis])));
};
const floorEdgePoint=(specimen)=>{
  const {grid,metadata:m}=specimen, base=floorBase(specimen), t=[m.tangentRight,m.tangentUp];
  let best;
  for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){
    const det=t[0][a]*t[1][b]-t[0][b]*t[1][a];
    if(!best||Math.abs(det)>Math.abs(best.det))best={a,b,det};
  }
  const {a,b,det}=best;
  const ia=Math.round((base[a]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[a]);
  const ib=Math.round((base[b]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[b]);
  const ta=-grid.halfExtent+(ia+grid.offsetFractions[a])*grid.cellSize;
  const tb=-grid.halfExtent+(ib+grid.offsetFractions[b])*grid.cellSize;
  const da=ta-base[a], db=tb-base[b];
  const s=(da*t[1][b]-db*t[1][a])/det, u=(t[0][a]*db-t[0][b]*da)/det;
  return point(add(base,add(mul(t[0],s),mul(t[1],u))));
};

test('cell-local derivative formula matches the production trilinear sampler in cell interiors',()=>{
  const grid=new ScalarVertexGrid({cellResolution:5,cellSize:0.75,offsetFractions:[0.1,-0.2,0.3],sampler:p=>3*p.x*p.y-2*p.y*p.z+p.x*p.z+0.25*p.x*p.y*p.z+4*p.x});
  const samples=[{x:-0.81,y:-0.32,z:0.14},{x:-0.27,y:0.53,z:0.81},{x:0.42,y:-0.91,z:0.23},{x:1.11,y:0.22,z:-0.44},{x:-1.02,y:1.07,z:0.66},{x:0.73,y:0.89,z:1.02}];
  for(const p of samples){
    const q=AXES.map((a,i)=>(p[a]+grid.halfExtent)/grid.cellSize-grid.offsetFractions[i]);
    const sampled=sampleTrilinearScalarField(grid,p), candidate=cellGradient(grid,p,q.map(Math.floor));
    for(let i=0;i<3;i++) assert.ok(Math.abs(candidate[i]-sampled.gradient[i])<1e-12);
  }
});

test('candidate resolves smooth flat CAVE floor faces and edges from all incident cells',()=>{
  let faces=0,edges=0,maxSpread=0;
  for(const radialDirection of ORIENTATIONS)for(const offsetFractions of PHASES){
    const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-room-v1',radialDirection,offsetFractions});
    const {grid,metadata,analyticTruth}=specimen;
    for(let axis=0;axis<3;axis++){
      const p=floorFacePoint(specimen,axis), result=resolveBoundary(grid,p), truth=analyticTruth.sampleDetailed(p);
      assert.equal(result.status,'resolved'); assert.equal(result.adjacentCellCount,2); assert.ok(result.relativeSpread<1e-8);
      assert.ok(truth.gradient); assert.ok(dot(result.gradient,metadata.radialDirection)>0);
      assert.ok(dot(result.gradient,truth.gradient)/(norm(result.gradient)*norm(truth.gradient))>0.999999);
      faces++; maxSpread=Math.max(maxSpread,result.relativeSpread);
    }
    const p=floorEdgePoint(specimen), result=resolveBoundary(grid,p), truth=analyticTruth.sampleDetailed(p);
    assert.equal(result.status,'resolved'); assert.equal(result.adjacentCellCount,4); assert.ok(result.relativeSpread<1e-8);
    assert.ok(truth.gradient); assert.ok(dot(result.gradient,truth.gradient)/(norm(result.gradient)*norm(truth.gradient))>0.999999);
    edges++; maxSpread=Math.max(maxSpread,result.relativeSpread);
  }
  assert.equal(faces,27); assert.equal(edges,9); assert.ok(maxSpread<1e-8);
});

test('candidate resolves a smooth eight-cell vertex, preserves a real kink and rejects missing or zero gradients',()=>{
  const smooth=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>2*p.x-3*p.y+4*p.z+0.5});
  const kink=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>p.x<0?p.x+p.y+p.z:2*p.x+p.y+p.z});
  const vertex={x:0,y:0,z:0};
  const smoothResult=resolveBoundary(smooth,vertex), kinkResult=resolveBoundary(kink,vertex);
  assert.equal(smoothResult.status,'resolved'); assert.equal(smoothResult.adjacentCellCount,8); assert.deepEqual(smoothResult.gradient,[2,-3,4]);
  assert.equal(kinkResult.status,'unresolved'); assert.equal(kinkResult.reason,'adjacent-cell-gradients-disagree'); assert.equal(kinkResult.adjacentCellCount,8);
  assert.ok(kinkResult.gradients.some(g=>g[0]===1)); assert.ok(kinkResult.gradients.some(g=>g[0]===2));
  const domain=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:p=>p.x+p.y+p.z});
  assert.equal(resolveBoundary(domain,{x:-2,y:0,z:0}).reason,'incomplete-neighbourhood-at-domain-edge');
  const zero=new ScalarVertexGrid({cellResolution:4,cellSize:1,sampler:()=>3});
  assert.equal(resolveBoundary(zero,{x:0.2,y:0.3,z:0.4}).reason,'degenerate-gradient');
  const zeroFace=resolveBoundary(zero,{x:0,y:0.3,z:0.4});
  assert.equal(zeroFace.reason,'degenerate-gradient'); assert.equal(zeroFace.adjacentCellCount,2);
});
