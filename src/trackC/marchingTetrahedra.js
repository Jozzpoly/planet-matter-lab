import { buildScalarLattice } from './samplingAudit.js';

const CUBE_KEYS = ['000','100','010','110','001','101','011','111'];
const OFFSETS = Object.fromEntries(CUBE_KEYS.map((key)=>[key,[...key].map(Number)]));

// Six tetrahedra around the global 000 -> 111 body diagonal.
// The same decomposition is used in every cell; this is a bounded secondary control,
// not the canonical scalar-grid interpolant.
const TETS = Object.freeze([
  ['000','100','110','111'],
  ['000','110','010','111'],
  ['000','010','011','111'],
  ['000','011','001','111'],
  ['000','001','101','111'],
  ['000','101','100','111'],
]);

const TET_EDGES = Object.freeze([[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const centroid=(points)=>points.reduce((s,p)=>[s[0]+p[0]/points.length,s[1]+p[1]/points.length,s[2]+p[2]/points.length],[0,0,0]);


function clampCellIndex(i, resolution) { return Math.max(0, Math.min(resolution - 1, i)); }

function det3(a,b,c) {
  return a[0]*(b[1]*c[2]-b[2]*c[1]) - b[0]*(a[1]*c[2]-a[2]*c[1]) + c[0]*(a[1]*b[2]-a[2]*b[1]);
}

function barycentricTet(point, vertices) {
  const [v0,v1,v2,v3]=vertices;
  const a=sub(v1,v0), b=sub(v2,v0), c=sub(v3,v0), r=sub(point,v0);
  const d=det3(a,b,c);
  if(Math.abs(d)<1e-15) throw new Error('degenerate tetrahedron');
  const l1=det3(r,b,c)/d, l2=det3(a,r,c)/d, l3=det3(a,b,r)/d;
  return [1-l1-l2-l3,l1,l2,l3];
}

export function interpolateTetrahedralLattice(lattice,p) {
  const {bounds:b,resolution,h,values,idx}=lattice;
  const i=clampCellIndex(Math.floor((p[0]+b)/h),resolution);
  const j=clampCellIndex(Math.floor((p[1]+b)/h),resolution);
  const k=clampCellIndex(Math.floor((p[2]+b)/h),resolution);
  const origin=[-b+i*h,-b+j*h,-b+k*h];
  const local=[(p[0]-origin[0])/h,(p[1]-origin[1])/h,(p[2]-origin[2])/h];
  const cellValues={};
  for(const key of CUBE_KEYS){
    const [dx,dy,dz]=OFFSETS[key];
    cellValues[key]=values[idx(i+dx,j+dy,k+dz)];
  }
  const eps=2e-9;
  for(const tet of TETS){
    const verts=tet.map((key)=>OFFSETS[key]);
    const lambda=barycentricTet(local,verts);
    if(lambda.every((x)=>x>=-eps&&x<=1+eps)){
      return lambda.reduce((sum,w,n)=>sum+w*cellValues[tet[n]],0);
    }
  }
  throw new Error(`point did not map to fixed tetrahedral decomposition: ${p.join(',')}`);
}

function interpolate(a,b,va,vb){
  const denom=va-vb;
  const t=denom===0?0.5:va/denom;
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
}

function keyPoint(p){ return p.map((x)=>Math.round(x*1e10)).join(','); }

function orientTriangle(points, tri, inside, outside){
  const [a,b,c]=tri.map((i)=>points[i]);
  const n=cross(sub(b,a),sub(c,a));
  const direction=sub(centroid(outside),centroid(inside));
  return dot(n,direction)>=0?tri:[tri[0],tri[2],tri[1]];
}

function polygonizeTet(points, values){
  const insideIdx=[], outsideIdx=[];
  for(let i=0;i<4;i++) (values[i]<=0?insideIdx:outsideIdx).push(i);
  if(insideIdx.length===0||insideIdx.length===4) return [];
  const intersections=[];
  for(const [a,b] of TET_EDGES){
    const ina=values[a]<=0, inb=values[b]<=0;
    if(ina===inb) continue;
    intersections.push(interpolate(points[a],points[b],values[a],values[b]));
  }
  // Tetrahedron/plane intersection is a triangle or convex quad.
  if(intersections.length===3){
    const tri=orientTriangle(intersections,[0,1,2],insideIdx.map(i=>points[i]),outsideIdx.map(i=>points[i]));
    return [tri.map(i=>intersections[i])];
  }
  if(intersections.length===4){
    // Sort planar quad around its centroid before choosing a deterministic diagonal.
    const c=centroid(intersections);
    const normal=cross(sub(intersections[1],intersections[0]),sub(intersections[2],intersections[0]));
    let u=sub(intersections[0],c); const ul=Math.hypot(...u); u=u.map(x=>x/(ul||1));
    let v=cross(normal,u); const vl=Math.hypot(...v); v=v.map(x=>x/(vl||1));
    const order=intersections.map((p,i)=>({i,a:Math.atan2(dot(sub(p,c),v),dot(sub(p,c),u))})).sort((x,y)=>x.a-y.a).map(x=>x.i);
    const tris=[[order[0],order[1],order[2]],[order[0],order[2],order[3]]];
    return tris.map(tri=>orientTriangle(intersections,tri,insideIdx.map(i=>points[i]),outsideIdx.map(i=>points[i])).map(i=>intersections[i]));
  }
  throw new Error(`unexpected tetra intersection count ${intersections.length}`);
}

export function extractMarchingTetrahedra(scene,resolution){
  const lattice=buildScalarLattice(scene,resolution);
  const {bounds:b,h,values,idx}=lattice;
  const vertices=[]; const triangles=[]; const vertexMap=new Map();
  const addVertex=(p)=>{const key=keyPoint(p);let id=vertexMap.get(key);if(id!==undefined)return id;id=vertices.length;vertices.push(p);vertexMap.set(key,id);return id;};
  for(let k=0;k<resolution;k++)for(let j=0;j<resolution;j++)for(let i=0;i<resolution;i++){
    const data={};
    for(const key of CUBE_KEYS){
      const [dx,dy,dz]=OFFSETS[key];
      data[key]={p:[-b+(i+dx)*h,-b+(j+dy)*h,-b+(k+dz)*h],v:values[idx(i+dx,j+dy,k+dz)]};
    }
    for(const tet of TETS){
      const pts=tet.map(key=>data[key].p), vals=tet.map(key=>data[key].v);
      for(const tri of polygonizeTet(pts,vals)){
        const ids=tri.map(addVertex);
        if(new Set(ids).size===3) triangles.push(ids);
      }
    }
  }
  return {vertices,triangles,lattice,evaluateSourceField:(p)=>interpolateTetrahedralLattice(lattice,p),informationContract:{lane:'C0-S',scalarInterpolation:'piecewise-linear-six-tetrahedra-v1'}};
}
