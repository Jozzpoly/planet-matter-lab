import { writeFile } from 'node:fs/promises';
import { stableHash, stableStringify } from '../src/core/stable.js';
import { getTruthScene, TRUTH_SCENE_IDS } from '../src/truth/scenes.js';
import { TRANSFORMS } from '../src/truth/transforms.js';
import { samplingAudit } from '../src/trackC/samplingAudit.js';
import { scalarOnlyInformationContract } from '../src/trackC/informationContract.js';

const resolutions=[16,32];
const rows=[];
for(const sceneId of TRUTH_SCENE_IDS){
  for(const transformId of Object.keys(TRANSFORMS)){
    for(const resolution of resolutions){
      rows.push(samplingAudit(getTruthScene(sceneId,transformId),resolution,8192));
    }
  }
}
const report={schema:'pml-track-c-c0-sampling-v1',status:'sampling-only-no-extractor',informationContract:scalarOnlyInformationContract(),sampleSet:'xorshift32-v1',sampleCountPerRow:8192,rows};
const canonical=stableStringify(report);
await writeFile('results/track-c-c0-sampling-v1.json',JSON.stringify(report,null,2));
await writeFile('results/track-c-c0-sampling-v1.canonical.json',canonical);
console.log(JSON.stringify({rows:rows.length,hash:stableHash(canonical),totalSignDisagreements:rows.reduce((s,r)=>s+r.signDisagreements,0)},null,2));
for(const sceneId of TRUTH_SCENE_IDS){
  const sceneRows=rows.filter(r=>r.sceneId===sceneId);
  const summary=Object.fromEntries(resolutions.map(res=>{const rs=sceneRows.filter(r=>r.resolution===res);return[res,{signDisagreements:rs.reduce((s,r)=>s+r.signDisagreements,0),band1RateMean:rs.reduce((s,r)=>s+r.bands.find(b=>b.multiple===1).rate,0)/rs.length}];}));
  console.log(sceneId,JSON.stringify(summary));
}
