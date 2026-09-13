// Single-cell MC33 connectivity reference utilities.
// Edge IDs follow Vega/MC33: 0..9,A,B are cube edges; C is an interior vertex.
export const MC33_EDGE_ENDPOINTS = Object.freeze({
  '0':['000','010'], '1':['010','110'], '2':['110','100'], '3':['100','000'],
  '4':['001','011'], '5':['011','111'], '6':['111','101'], '7':['101','001'],
  '8':['000','001'], '9':['010','011'], A:['110','111'], B:['100','101'],
});

export function triangleToken(text) {
  let s=String(text).toUpperCase().replace(/^0X/,'');
  if (s.length===4) s=s.slice(1); // Vega LUT high nibble is continuation/termination metadata.
  if (s.length!==3 || !/^[0-9A-C]{3}$/.test(s)) throw new Error(`invalid MC33 triangle token ${text}`);
  return [...s].sort().join('');
}

export function canonicalPattern(triangles) {
  return triangles.map(triangleToken).sort();
}

export function samePattern(a,b) {
  const x=canonicalPattern(a), y=canonicalPattern(b);
  return x.length===y.length && x.every((v,i)=>v===y[i]);
}

export function oneOfPatterns(actual, allowed) {
  return allowed.some((candidate)=>samePattern(actual,candidate));
}

export const R1_FIXTURES = Object.freeze({
  figure7a: Object.freeze({
    source:'Vega-Abache-Coll-2019-Figure-7',
    values:[-7,-6,2,3,2,3,-7,-6],
    case:'10.1.1',
    expected:['795','1BA','789','3B1'],
  }),
  figure7b: Object.freeze({
    source:'Vega-Abache-Coll-2019-text-Figure-7-pathology',
    values:[-12,-10,2,3,4,6,-6,-5],
    case:'10.1.1',
    expected:['795','1BA','789','3B1'],
  }),
  figure8: Object.freeze({
    source:'Vega-Abache-Coll-2019-Figure-8',
    values:[-6,-3,-3,6,4,-2,-2,-4],
    case:'3.1-or-3.2-tie',
    allowed:[
      ['B32','748'],
      ['834','324','742','B72'],
    ],
  }),
  figure9: Object.freeze({
    source:'Vega-Abache-Coll-2019-Figure-9 + current Vega LUT',
    values:[-4,-9,5,8,8,5,-9,-4],
    case:'10.2',
    expected:['C95','CBA','C7B','C57','9C8','C38','C13','1CA'],
  }),
  case13orientation2: Object.freeze({
    source:'deterministic R0 cell + current Vega LUT case 13.5.2 first orientation group',
    values:[17.57985295,-18.03150055,14.1939705,-8.40015016,-13.58701627,15.24100055,-11.20781012,1.70845466],
    case:'13.5.2/result-2/k1',
    expected:['945','15A','7B6','380','302','012','908','498','951','A21'],
  }),
  case13orientation1: Object.freeze({
    source:'deterministic R0 cell + current Vega LUT case 13.5.2 second orientation group',
    values:[-12.59750241,0.12952197,-13.33105241,16.96997179,9.31368966,-6.60177356,8.32083329,-9.93294312],
    case:'13.5.2/result-1/k1',
    expected:['A65','3B2','8B3','574','B87','B62','6A2','756','847','190'],
  }),
});

function pairToken(a,b){ return [a,b].sort().join(''); }

export function topologySignature(triangles) {
  const tris=triangles.map((t)=>[...String(t).toUpperCase().replace(/^0X/,'').slice(-3)]);
  const adjacency=tris.map(()=>new Set());
  for(let i=0;i<tris.length;i++)for(let j=0;j<i;j++){
    const shared=tris[i].filter((v)=>tris[j].includes(v));
    if(new Set(shared).size>=2){adjacency[i].add(j);adjacency[j].add(i);}
  }
  const seen=new Set(), components=[];
  for(let i=0;i<tris.length;i++){
    if(seen.has(i))continue;
    const stack=[i], ids=[];
    while(stack.length){
      const x=stack.pop(); if(seen.has(x))continue; seen.add(x); ids.push(x);
      for(const y of adjacency[x])if(!seen.has(y))stack.push(y);
    }
    const counts=new Map();
    for(const id of ids){
      const [a,b,c]=tris[id];
      for(const e of [pairToken(a,b),pairToken(b,c),pairToken(c,a)]) counts.set(e,(counts.get(e)??0)+1);
    }
    components.push([...counts].filter(([,n])=>n===1).map(([e])=>e).sort());
  }
  return components.sort((a,b)=>a.join(',').localeCompare(b.join(',')));
}

export function sameTopologySignature(a,b){
  return JSON.stringify(topologySignature(a))===JSON.stringify(topologySignature(b));
}
