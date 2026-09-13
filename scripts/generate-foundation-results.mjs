import { writeFile } from 'node:fs/promises';
import { stableStringify, stableHash } from '../src/core/stable.js';
import { runExperiment } from '../src/core/run.js';
import { TRUTH_SCENE_IDS } from '../src/truth/scenes.js';
import { AnalyticOperationAuthority } from '../src/candidates/analyticAuthority.js';
import { SparseBlockedIndex } from '../src/candidates/sparseBlockedIndex.js';

const transforms=['identity','translated','rotated','compound'];
const rows=[];
for(const sceneId of TRUTH_SCENE_IDS){
  for(const transformId of transforms){
    const a=runExperiment({sceneId,transformId,candidateId:AnalyticOperationAuthority.id});
    const b=runExperiment({sceneId,transformId,candidateId:SparseBlockedIndex.id,resolution:24,blockSize:4});
    rows.push({sceneId,transformId,a:{runHash:a.runHash,stateHash:a.evidence.candidate.stateHash,operations:a.evidence.candidate.operationCount,features:a.evidence.candidate.featureCount},b:{runHash:b.runHash,stateHash:b.evidence.candidate.stateHash,activeBlocks:b.evidence.candidate.activeBlocks,occupiedCells:b.evidence.candidate.occupiedCells,estimatedPayloadBytes:b.evidence.candidate.estimatedPayloadBytes}});
  }
}
const report={schema:'pml-t0-foundation-results-v1',status:'core-verified-browser-unverified',scenes:TRUTH_SCENE_IDS.length,transforms:transforms.length,runs:rows.length*2,rows};
const canonical=stableStringify(report);
await writeFile('results/tournament-0-foundation-v0.json',JSON.stringify(report,null,2));
await writeFile('results/tournament-0-foundation-v0.canonical.json',canonical);
console.log(JSON.stringify({rows:rows.length,runs:report.runs,hash:stableHash(canonical)},null,2));
