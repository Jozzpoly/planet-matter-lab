// @ts-check
import { fnv1a32 } from '../reports/stableHash.js';

const pointKey = (p, o, inv) => `${Math.round(p[o]*inv)},${Math.round(p[o+1]*inv)},${Math.round(p[o+2]*inv)}`;
const edgeKey = (a,b) => a < b ? `${a}|${b}` : `${b}|${a}`;
class UnionFind {
  constructor(size) { this.parent = Int32Array.from({length:size},(_,i)=>i); this.rank = new Uint8Array(size); }
  find(v) { let r=v; while(this.parent[r]!==r) r=this.parent[r]; while(this.parent[v]!==v){const n=this.parent[v];this.parent[v]=r;v=n;} return r; }
  union(a,b) { let ra=this.find(a),rb=this.find(b); if(ra===rb)return; if(this.rank[ra]<this.rank[rb])[ra,rb]=[rb,ra]; this.parent[rb]=ra; if(this.rank[ra]===this.rank[rb])this.rank[ra]++; }
}
export const canonicalTriangleHash = (positions,tolerance) => {
  if (!(positions instanceof Float32Array) || positions.length%9) throw new Error('Triangle positions must be a Float32Array.');
  const inv=1/tolerance, triangles=[];
  for(let o=0;o<positions.length;o+=9) triangles.push([pointKey(positions,o,inv),pointKey(positions,o+3,inv),pointKey(positions,o+6,inv)].sort().join(';'));
  triangles.sort(); return fnv1a32(triangles.join('\n'));
};
export const analyzeMeshTopology = (positions,tolerance) => {
  if (!(positions instanceof Float32Array) || positions.length%9) throw new Error('Triangle positions must be a Float32Array.');
  const faceCount=positions.length/9,inv=1/tolerance,vertices=new Map(),faces=new Array(faceCount); let next=0;
  for(let f=0;f<faceCount;f++){const base=f*9;faces[f]=[0,3,6].map(d=>{const k=pointKey(positions,base+d,inv);if(!vertices.has(k))vertices.set(k,next++);return vertices.get(k);});}
  const uf=new UnionFind(faceCount),edges=new Map(); let degenerateFaceCount=0;
  faces.forEach((face,f)=>{if(new Set(face).size!==3){degenerateFaceCount++;return;} for(const [a,b] of [[face[0],face[1]],[face[1],face[2]],[face[2],face[0]]]){const k=edgeKey(a,b),e=edges.get(k)??{count:0,first:f};if(e.count)uf.union(f,e.first);e.count++;edges.set(k,e);}});
  const comps=new Map();
  faces.forEach((face,f)=>{const r=uf.find(f);if(!comps.has(r))comps.set(r,{faces:0,vertices:new Set(),edges:new Set(),boundary:0,nonManifold:0});const c=comps.get(r);c.faces++;face.forEach(v=>c.vertices.add(v));});
  for(const [k,e] of edges){const c=comps.get(uf.find(e.first));c.edges.add(k);if(e.count===1)c.boundary++;else if(e.count!==2)c.nonManifold++;}
  const components=[...comps.values()].map(c=>{const chi=c.vertices.size-c.edges.size+c.faces;const closed=c.boundary===0&&c.nonManifold===0;return{vertexCount:c.vertices.size,edgeCount:c.edges.size,faceCount:c.faces,eulerCharacteristic:chi,genus:closed?(2-chi)/2:null,boundaryEdgeCount:c.boundary,nonManifoldEdgeCount:c.nonManifold};}).sort((a,b)=>b.faceCount-a.faceCount||a.eulerCharacteristic-b.eulerCharacteristic);
  return{vertexCount:vertices.size,edgeCount:edges.size,faceCount,connectedComponentCount:components.length,eulerCharacteristic:components.reduce((s,c)=>s+c.eulerCharacteristic,0),boundaryEdgeCount:components.reduce((s,c)=>s+c.boundaryEdgeCount,0),nonManifoldEdgeCount:components.reduce((s,c)=>s+c.nonManifoldEdgeCount,0),degenerateFaceCount,components};
};
