import { interpolateLattice } from './samplingAudit.js';

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=(a)=>Math.hypot(...a);
const edgeKey=(a,b)=>a<b?`${a},${b}`:`${b},${a}`;

export function meshTopology(vertices,triangles){
  const edges=new Map();
  const vertexTriangles=Array.from({length:vertices.length},()=>[]);
  triangles.forEach((tri,ti)=>{
    tri.forEach(v=>vertexTriangles[v].push(ti));
    for(const [a,b] of [[tri[0],tri[1]],[tri[1],tri[2]],[tri[2],tri[0]]]){
      const key=edgeKey(a,b); const arr=edges.get(key)??[]; arr.push(ti); edges.set(key,arr);
    }
  });
  const adjacency=Array.from({length:triangles.length},()=>new Set());
  for(const uses of edges.values()) if(uses.length>=2) for(let a=0;a<uses.length;a++)for(let b=a+1;b<uses.length;b++){adjacency[uses[a]].add(uses[b]);adjacency[uses[b]].add(uses[a]);}
  const seen=new Set(), components=[];
  for(let seed=0;seed<triangles.length;seed++){
    if(seen.has(seed))continue;
    const stack=[seed], tids=[], vids=new Set(), eids=new Set();
    while(stack.length){const t=stack.pop();if(seen.has(t))continue;seen.add(t);tids.push(t);for(const v of triangles[t])vids.add(v);for(const [a,b] of [[triangles[t][0],triangles[t][1]],[triangles[t][1],triangles[t][2]],[triangles[t][2],triangles[t][0]]])eids.add(edgeKey(a,b));for(const n of adjacency[t])if(!seen.has(n))stack.push(n);}
    const chi=vids.size-eids.size+tids.length;
    const boundary=[...eids].filter(e=>edges.get(e).length===1).length;
    const nonmanifold=[...eids].filter(e=>edges.get(e).length>2).length;
    components.push({triangles:tids.length,vertices:vids.size,edges:eids.size,euler:chi,boundaryEdges:boundary,nonManifoldEdges:nonmanifold,genus:boundary===0&&nonmanifold===0?(2-chi)/2:null});
  }
  return {components,componentCount:components.length,edgeCount:edges.size,boundaryEdges:[...edges.values()].filter(x=>x.length===1).length,nonManifoldEdges:[...edges.values()].filter(x=>x.length>2).length};
}

export function meshGeometry(scene,mesh){
  let area=0,signedVolume=0,maxAnalyticResidual=0,sumAnalyticResidual=0,maxSourceFieldResidual=0,sumSourceFieldResidual=0,maxCubeTrilinearDivergence=0,sumCubeTrilinearDivergence=0;
  for(const tri of mesh.triangles){
    const [a,b,c]=tri.map(i=>mesh.vertices[i]);
    area+=0.5*len(cross(sub(b,a),sub(c,a)));
    signedVolume+=dot(a,cross(b,c))/6;
  }
  for(const p of mesh.vertices){
    const ar=Math.abs(scene.scalar(p));
    const source=typeof mesh.evaluateSourceField==='function'?Math.abs(mesh.evaluateSourceField(p)):null;
    const cube=Math.abs(interpolateLattice(mesh.lattice,p));
    maxAnalyticResidual=Math.max(maxAnalyticResidual,ar);sumAnalyticResidual+=ar;
    if(source!==null){maxSourceFieldResidual=Math.max(maxSourceFieldResidual,source);sumSourceFieldResidual+=source;}
    maxCubeTrilinearDivergence=Math.max(maxCubeTrilinearDivergence,cube);sumCubeTrilinearDivergence+=cube;
  }
  const n=mesh.vertices.length||1;
  return {
    area,volume:Math.abs(signedVolume),
    maxAnalyticResidual,meanAnalyticResidual:sumAnalyticResidual/n,
    maxSourceFieldResidual,meanSourceFieldResidual:sumSourceFieldResidual/n,
    maxCubeTrilinearDivergence,meanCubeTrilinearDivergence:sumCubeTrilinearDivergence/n,
  };
}

export function measureMesh(scene,mesh){return {vertexCount:mesh.vertices.length,triangleCount:mesh.triangles.length,...meshTopology(mesh.vertices,mesh.triangles),...meshGeometry(scene,mesh)};}
