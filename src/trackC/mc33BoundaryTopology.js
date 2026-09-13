import { classifySignsMc33 } from './mc33Reference.js';

export const MC33_FACES = Object.freeze([
  { id:0, corners:[0,1,5,4], edges:['0','9','4','8'] },
  { id:1, corners:[1,2,6,5], edges:['1','A','5','9'] },
  { id:2, corners:[3,2,6,7], edges:['2','A','6','B'] },
  { id:3, corners:[0,3,7,4], edges:['3','B','7','8'] },
  { id:4, corners:[0,1,2,3], edges:['0','1','2','3'] },
  { id:5, corners:[4,5,6,7], edges:['4','5','6','7'] },
]);

export const MC33_EDGE_VERTICES = Object.freeze({
  '0':[0,1], '1':[1,2], '2':[2,3], '3':[3,0],
  '4':[4,5], '5':[5,6], '6':[6,7], '7':[7,4],
  '8':[0,4], '9':[1,5], A:[2,6], B:[3,7],
});

function sign(v){ return v > 0 ? 1 : -1; }
function crossing(values, edge){ const [a,b]=MC33_EDGE_VERTICES[edge]; return sign(values[a])!==sign(values[b]); }
function segmentKey(a,b){ return a < b ? `${a}${b}` : `${b}${a}`; }

function ambiguousPairs(face, values, joinedSign){
  const corners=face.corners, edges=face.edges;
  const pairs=[];
  // With alternating signs, if one sign is connected through the face saddle,
  // the contour segments wrap the two corners of the opposite sign.
  for(let i=0;i<4;i++){
    if(sign(values[corners[i]])===joinedSign) continue;
    pairs.push([edges[(i+3)%4], edges[i]]);
  }
  return pairs;
}

export function faceSegments(values){
  if(!Array.isArray(values)||values.length!==8) throw new Error('MC33 cell needs 8 values');
  if(values.some(v=>!Number.isFinite(v)||v===0)) throw new Error('R2 excludes exact-zero degenerate corners');
  const index=classifySignsMc33(values);
  const segments=[];
  const diagnostics=[];
  for(const face of MC33_FACES){
    const active=face.edges.filter(e=>crossing(values,e));
    if(active.length===0){ diagnostics.push({face:face.id,crossings:0}); continue; }
    if(active.length===2){
      segments.push(active); diagnostics.push({face:face.id,crossings:2,pairs:[active]}); continue;
    }
    if(active.length!==4) throw new Error(`invalid crossing count ${active.length} on face ${face.id}`);
    const [c0,c1,c2,c3]=face.corners.map(i=>values[i]);
    const q=c0*c2-c1*c3;
    const joined=q>=0?sign(c0):-sign(c0);
    const pairs=ambiguousPairs(face,values,joined);
    segments.push(...pairs); diagnostics.push({face:face.id,crossings:4,joinedSign:joined,pairs});
  }
  return { index, segments, diagnostics };
}

export function boundaryLoops(values){
  const {index,segments,diagnostics}=faceSegments(values);
  const adjacency=new Map();
  const add=(a,b)=>{if(!adjacency.has(a))adjacency.set(a,[]);adjacency.get(a).push(b);};
  for(const [a,b] of segments){add(a,b);add(b,a);}
  for(const [node,neighbors] of adjacency){
    if(neighbors.length!==2) throw new Error(`boundary graph node ${node} has degree ${neighbors.length}, expected 2`);
  }
  const unused=new Set(segments.map(([a,b])=>segmentKey(a,b)));
  const loops=[];
  while(unused.size){
    const first=[...unused][0];
    // Recover endpoints from one stored segment rather than parsing A/B tokens ambiguously.
    const seed=segments.find(([a,b])=>segmentKey(a,b)===first);
    const loop=[seed[0]]; let prev=null, cur=seed[0];
    while(true){
      const options=adjacency.get(cur).filter(n=>unused.has(segmentKey(cur,n)));
      if(options.length===0){
        if(cur===loop[0]) break;
        throw new Error('open boundary walk');
      }
      const next=options.find(n=>n!==prev) ?? options[0];
      unused.delete(segmentKey(cur,next));
      prev=cur;cur=next;
      if(cur===loop[0]) break;
      loop.push(cur);
      if(loop.length>64) throw new Error('boundary loop runaway');
    }
    loops.push(loop);
  }
  return {index,loops:canonicalLoops(loops),diagnostics};
}

export function canonicalLoop(loop){
  const seq=[...loop];
  const variants=[];
  for(const s of [seq,[...seq].reverse()]) for(let i=0;i<s.length;i++) variants.push([...s.slice(i),...s.slice(0,i)].join(''));
  return variants.sort()[0];
}
export function canonicalLoops(loops){return loops.map(canonicalLoop).sort();}

export function boundaryLoopsFromTriangles(triangles){
  const tris=triangles.map(t=>[...String(t).toUpperCase().replace(/^0X/,'').slice(-3)]);
  const counts=new Map();
  const ek=(a,b)=>a<b?`${a}|${b}`:`${b}|${a}`;
  for(const [a,b,c] of tris) for(const [u,v] of [[a,b],[b,c],[c,a]]) counts.set(ek(u,v),(counts.get(ek(u,v))??0)+1);
  const boundary=[...counts].filter(([,n])=>n===1).map(([k])=>k.split('|')).filter(([a,b])=>a!=='C'&&b!=='C');
  const adjacency=new Map(); const add=(a,b)=>{if(!adjacency.has(a))adjacency.set(a,[]);adjacency.get(a).push(b);};
  for(const [a,b] of boundary){add(a,b);add(b,a);}
  const unused=new Set(boundary.map(([a,b])=>ek(a,b))),loops=[];
  while(unused.size){
    const key=[...unused][0], seed=boundary.find(([a,b])=>ek(a,b)===key); const start=seed[0];
    const loop=[start];let prev=null,cur=start;
    while(true){const options=(adjacency.get(cur)??[]).filter(n=>unused.has(ek(cur,n)));if(!options.length){if(cur===start)break;throw new Error('triangle boundary is open');}const next=options.find(n=>n!==prev)??options[0];unused.delete(ek(cur,next));prev=cur;cur=next;if(cur===start)break;loop.push(cur);}
    loops.push(loop);
  }
  return canonicalLoops(loops);
}
