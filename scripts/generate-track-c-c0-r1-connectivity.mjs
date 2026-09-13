import { writeFile } from 'node:fs/promises';
import { stableHash, stableStringify } from '../src/core/stable.js';
import { canonicalPattern, topologySignature, samePattern, sameTopologySignature, R1_FIXTURES } from '../src/trackC/mc33Connectivity.js';
import { faceTestsVega, interiorTestVega, selectCase13Vega } from '../src/trackC/mc33Reference.js';

const rows=[];
for(const [id,fixture] of Object.entries(R1_FIXTURES)){
  const patterns=fixture.allowed ?? [fixture.expected];
  rows.push({
    id, source:fixture.source, case:fixture.case, values:fixture.values,
    references:patterns.map((p)=>({triangles:canonicalPattern(p),topology:topologySignature(p)})),
  });
}
const fig7Selector=Object.fromEntries(['figure7a','figure7b'].map((id)=>{
  const f=R1_FIXTURES[id]; const face=faceTestsVega(0xC3,f.values);
  return [id,{face,sum:face.reduce((a,b)=>a+b,0),diagonal1Joined:interiorTestVega(1,f.values)}];
}));
const case13Selectors=Object.fromEntries(['case13orientation1','case13orientation2'].map((id)=>[id,selectCase13Vega(R1_FIXTURES[id].values)]));
const externalObservation={
  role:'non-golden third-party pressure test only',
  environment:'scikit-image 0.26.0, method=lewiner, single 2x2x2 cells',
  figure7:{triangles:canonicalPattern(['13A','3AB','578','589']),topologyMatchesReference:sameTopologySignature(['13A','3AB','578','589'],R1_FIXTURES.figure7a.expected),exactTableMatch:samePattern(['13A','3AB','578','589'],R1_FIXTURES.figure7a.expected)},
  figure8:{original:{triangles:canonicalPattern(['234','24B','348','47B']),matchesCase32Topology:sameTopologySignature(['234','24B','348','47B'],R1_FIXTURES.figure8.allowed[1])},complement:{triangles:canonicalPattern(['23B','478']),matchesCase31:samePattern(['23B','478'],R1_FIXTURES.figure8.allowed[0])}},
  figure9:{triangles:canonicalPattern(['13C','1AC','38C','57C','59C','7BC','89C','ABC']),exactTableMatch:samePattern(['13C','1AC','38C','57C','59C','7BC','89C','ABC'],R1_FIXTURES.figure9.expected)},
};
const report={schema:'pml-track-c-c0-r1-connectivity-v1',status:'reference-connectivity-gate-no-mesher',rows,fig7Selector,case13Selectors,externalObservation,claims:{topologySignatureSeparatesPatchConnectivityFromInternalTriangulation:true,figure8TieUsesAllowedSet:true,case13OrientationsRemainDistinct:true}};
const canonical=stableStringify(report);
await writeFile('results/track-c-c0-r1-connectivity-v1.canonical.json',canonical);
console.log(JSON.stringify({hash:stableHash(canonical),fixtures:rows.length,figure7TopologyMatch:externalObservation.figure7.topologyMatchesReference,figure7ExactMatch:externalObservation.figure7.exactTableMatch,figure9ExactMatch:externalObservation.figure9.exactTableMatch},null,2));
