import { ExperimentSession } from '../core/session.js';
import { AnalyticOperationAuthority } from '../candidates/analyticAuthority.js';
import { SparseBlockedIndex } from '../candidates/sparseBlockedIndex.js';
import { TRUTH_SCENE_IDS } from '../truth/scenes.js';

const $ = (id) => document.getElementById(id);
const sceneNames = {
  'TRUTH-001':'Sphere', 'TRUTH-002':'Through-tunnel', 'TRUTH-003':'Thin shell', 'TRUTH-004':'Internal cavities',
  'TRUTH-005':'Exact plane cut', 'TRUTH-006':'Exact crease/wedge', 'TRUTH-007':'Repeated subtractive edits'
};
for (const id of TRUTH_SCENE_IDS) $('scene').add(new Option(`${id} — ${sceneNames[id]}`, id));
for (const id of ['identity','translated','rotated','compound']) $('transform').add(new Option(id, id));
$('candidate').add(new Option('A0 — analytic operation authority', AnalyticOperationAuthority.id));
$('candidate').add(new Option('B0 — sparse blocked storage index', SparseBlockedIndex.id));

const session = new ExperimentSession({ sceneId:'TRUTH-005', transformId:'identity', candidateId:AnalyticOperationAuthority.id, resolution:32, blockSize:4 });
let runtimeError = '';

function draftFromControls(){
  return { sceneId:$('scene').value, transformId:$('transform').value, candidateId:$('candidate').value, resolution:Number($('resolution').value), blockSize:Number($('block-size').value) };
}
function syncDraft(){
  session.edit(draftFromControls());
  $('storage-controls').classList.toggle('hidden', $('candidate').value !== SparseBlockedIndex.id);
  updateState();
}
function updateState(){
  const stale = session.isStale();
  $('stale-banner').classList.toggle('hidden', !stale || !session.committed);
  $('status-pill').textContent = runtimeError ? 'ERROR' : stale ? 'EDITING' : 'COMMITTED';
  document.documentElement.dataset.sessionStatus = runtimeError ? 'error' : stale ? 'editing-valid' : 'committed';
  document.documentElement.dataset.runCount = String(session.runCount);
  document.documentElement.dataset.viewRevision = String(session.viewRevision);
  document.documentElement.dataset.runtimeError = runtimeError;
  document.documentElement.dataset.draftHash = session.draftHash();
  document.documentElement.dataset.committedRunHash = session.committed?.runHash ?? '';
  document.documentElement.dataset.candidateTrack = session.committed?.evidence.candidate.track ?? '';
  $('run-id').textContent = `run ${session.committed?.runHash ?? '—'}`;
  $('run-count').textContent = `runs ${session.runCount}`;
  $('view-revision').textContent = `view ${session.viewRevision}`;
}
function drawGrid(ctx,w,h,bounds){
  ctx.save(); ctx.strokeStyle='rgba(130,155,180,.12)'; ctx.lineWidth=1;
  for(let i=-bounds;i<=bounds;i+=1){ const x=(i+bounds)/(2*bounds)*w; const y=(i+bounds)/(2*bounds)*h; ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,h-y);ctx.lineTo(w,h-y);ctx.stroke(); }
  ctx.restore();
}
function render(){
  const canvas=$('viewport'), ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  ctx.clearRect(0,0,w,h); ctx.fillStyle='#071018'; ctx.fillRect(0,0,w,h);
  if(!session.committed) return;
  const { scene, candidate, evidence }=session.committed;
  const b=scene.bounds;
  if($('show-truth').checked){
    const sx=240, sy=180, img=ctx.createImageData(sx,sy);
    for(let j=0;j<sy;j++) for(let i=0;i<sx;i++){
      const x=-b+(i+.5)/sx*2*b, y=-b+(j+.5)/sy*2*b;
      if(scene.contains([x,y,0])){ const p=(j*sx+i)*4; img.data[p]=43;img.data[p+1]=74;img.data[p+2]=98;img.data[p+3]=210; }
    }
    const off=document.createElement('canvas'); off.width=sx;off.height=sy;off.getContext('2d').putImageData(img,0,0);
    ctx.imageSmoothingEnabled=false; ctx.drawImage(off,0,0,w,h);
  }
  if($('show-grid').checked) drawGrid(ctx,w,h,b);
  if($('show-candidate').checked && evidence.candidate.track==='B'){
    ctx.save(); ctx.strokeStyle='rgba(239,184,92,.82)'; ctx.lineWidth=1.3;
    for(const box of candidate.blockAabbs()){
      if(box.min[2]>0 || box.max[2]<0) continue;
      const x0=(box.min[0]+b)/(2*b)*w, x1=(box.max[0]+b)/(2*b)*w;
      const y0=h-(box.max[1]+b)/(2*b)*h, y1=h-(box.min[1]+b)/(2*b)*h;
      ctx.strokeRect(x0,y0,x1-x0,y1-y0);
    }
    ctx.restore();
  }
  if($('show-candidate').checked && evidence.candidate.track==='A'){
    ctx.save(); ctx.strokeStyle='rgba(104,211,145,.88)'; ctx.lineWidth=2;
    ctx.setLineDash([7,5]);
    const features=scene.featurePrimitives??[];
    for(const feature of features){
      const n=feature.normal, d=feature.offset;
      if(Math.abs(n[1])<1e-6) continue;
      const yAt=(x)=>(d-n[0]*x)/n[1];
      const x0=-b,x1=b,y0=yAt(x0),y1=yAt(x1);
      ctx.beginPath();ctx.moveTo((x0+b)/(2*b)*w,h-(y0+b)/(2*b)*h);ctx.lineTo((x1+b)/(2*b)*w,h-(y1+b)/(2*b)*h);ctx.stroke();
    }
    ctx.restore();
  }
}
function renderEvidence(){
  if(!session.committed) return;
  const ev=session.committed.evidence, c=ev.candidate;
  const rows=[['track',c.track],['candidate',c.candidateId],['state hash',c.stateHash]];
  if(c.track==='A') rows.push(['operations',c.operationCount],['features',c.featureCount],['sample queries',c.sampleQuery.count]);
  if(c.track==='B') rows.push(['active blocks',c.activeBlocks],['occupied cells',c.occupiedCells],['est. bytes',c.estimatedPayloadBytes]);
  $('summary').innerHTML=rows.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  $('raw-evidence').textContent=JSON.stringify(ev,null,2);
  $('scope').textContent=ev.limitations.join(' · ');
}
function commit(){
  try{
    runtimeError=''; session.edit(draftFromControls()); session.commit(); updateState(); renderEvidence(); render();
  }catch(error){ runtimeError=String(error?.stack||error); updateState(); console.error(error); }
}
for(const id of ['scene','transform','candidate','resolution','block-size']) $(id).addEventListener('input',syncDraft);
$('apply').addEventListener('click',commit);
for(const id of ['show-truth','show-candidate','show-grid']) $(id).addEventListener('change',()=>{ session.touchView();updateState();render(); });
window.addEventListener('error',(event)=>{ runtimeError=event.message;updateState(); });
window.__PML_SESSION__=session;
commit();
