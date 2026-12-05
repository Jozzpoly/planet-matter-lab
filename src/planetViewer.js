// @ts-check
import { createPlanetSpecimen } from './core/planetSpecimen.js';
import { probePlanetSpecimen } from './core/planetFieldProbe.js';
import { PlanetVolumeViewport } from './render/PlanetVolumeViewport.js';

const byId=(id)=>{const el=document.getElementById(id);if(!el)throw new Error(`Missing #${id}`);return el;};
const BUILD_ID='PML-PLANET-001-STRESS-SLICES-V1';
const format=(value,digits=3)=>Number(value).toFixed(digits);
document.documentElement.dataset.pmlBuildId=BUILD_ID;

const canvas=/** @type {HTMLCanvasElement} */(byId('planet-canvas'));
const status=byId('renderer-status');
const state=byId('frame-info');
const specimen=createPlanetSpecimen({radius:10,cellResolution:40,paddingCells:5,tunnelRadiusCells:2,offsetFractions:[0,0,0]});
const meta=specimen.metadata;
let viewport;
try{viewport=new PlanetVolumeViewport(canvas,specimen);}
catch(error){
  const fallback=byId('viewport-fallback');fallback.hidden=false;fallback.querySelector('b').textContent='Renderer could not initialize.';
  fallback.querySelector('span').textContent=error instanceof Error?error.message:String(error);
  status.textContent='WEBGL2 INITIALIZATION FAILED';document.documentElement.dataset.viewerState='renderer-error';
  throw error;
}
const stats=viewport.getStats();

byId('stat-radius').textContent=`${format(meta.radius)} wu`;
byId('stat-resolution').textContent=`${meta.cellResolution}³`;
byId('stat-cell').textContent=`${format(meta.cellSize,4)} wu`;
byId('stat-vertices').textContent=(meta.vertexResolution ** 3).toLocaleString();
byId('stat-triangles').textContent=stats.meshTriangles.toLocaleString();
byId('mesh-triangles').textContent=stats.meshTriangles.toLocaleString();

const clipInput=/** @type {HTMLInputElement} */(byId('clip-position'));
const clipToggle=/** @type {HTMLInputElement} */(byId('clip-enabled'));
const clipSide=/** @type {HTMLSelectElement} */(byId('clip-side'));
const clipValue=byId('clip-position-value');
const modeSelect=/** @type {HTMLSelectElement} */(byId('surface-mode'));
const samplesToggle=/** @type {HTMLInputElement} */(byId('show-samples'));
const probeToggle=/** @type {HTMLInputElement} */(byId('sample-probe-enabled'));
const probeStatus=byId('sample-probe-status');
const probeOutputIds=['probe-world','probe-cell','probe-fraction','probe-field','probe-truth','probe-delta','probe-nearest','probe-upload'];
const probeOutputs=Object.fromEntries(probeOutputIds.map((id)=>[id,byId(id)]));
const probeCorners=byId('probe-corners');
const sectionStats=()=>{
  const s=viewport.getStats().section;
  const topology=(value)=>value.closedLoopCount+' closed · '+value.openComponentCount+' open · '+value.branchPointCount+' branch';
  const distance=(value)=>Number.isFinite(value)?value.toExponential(2):value===Infinity?'∞':'—';
  const distancePair=(value)=>distance(value.candidateToTruth?.max)+' / '+distance(value.truthToCandidate?.max)+' wu';
  const percentage=(value)=>Number.isFinite(value)?(value>=0?'+':'')+(value*100).toFixed(2)+'%':'—';
  const planeX=Number(clipInput.value);
  const analyticOuterRadius=Math.sqrt(Math.max(0,meta.radius**2-planeX**2));
  const analyticWall=analyticOuterRadius-meta.tunnelRadius;
  byId('section-context').textContent=analyticWall>0
    ? 'X = '+format(planeX,3)+' wu · radial wall = '+format(analyticWall,4)+' wu ('+(analyticWall/meta.cellSize).toFixed(2)+' cells) · full plane'
    : 'X = '+format(planeX,3)+' wu · no analytic material ring at this slice';
  byId('analytic-contours').textContent=`${s.truthCount} contours`;
  byId('field-segments').textContent=`${s.fieldCount.toLocaleString()} segments`;
  byId('mesh-segments').textContent=`${s.meshCount.toLocaleString()} segments`;
  byId('field-topology').textContent=topology(s.fieldTopology);
  byId('mesh-topology').textContent=topology(s.meshTopology);
  byId('field-distance').textContent=distancePair(s.fieldAgreement);
  byId('mesh-distance').textContent=distancePair(s.meshAgreement);
  byId('field-perimeter-error').textContent=percentage(s.fieldAgreement.relativePerimeterError);
  byId('mesh-perimeter-error').textContent=percentage(s.meshAgreement.relativePerimeterError);
};
const clearProbePanel=(message)=>{
  viewport.setProbe(null);
  for(const output of Object.values(probeOutputs))output.textContent='—';
  probeCorners.textContent='Eight corner samples will appear here.';
  probeStatus.textContent=message;
  probeStatus.dataset.state='idle';
};
const showProbeResult=(result)=>{
  const vector=(point)=>[point.x,point.y,point.z].map((value)=>format(value,4)).join(', ');
  probeOutputs['probe-world'].textContent=vector(result.position);
  probeOutputs['probe-cell'].textContent=result.cellAddress.join(', ');
  probeOutputs['probe-fraction'].textContent=result.cellFraction.map((value)=>format(value,4)).join(', ');
  probeOutputs['probe-field'].textContent=format(result.fieldValue,8);
  probeOutputs['probe-truth'].textContent=format(result.truthValue,8);
  probeOutputs['probe-delta'].textContent=format(result.delta,8);
  probeOutputs['probe-nearest'].textContent=`[${result.nearestVertex.address.join(', ')}] · ${format(result.nearestVertex.value,8)}`;
  probeOutputs['probe-upload'].textContent=`${result.nearestVertex.uploadFloat32.toExponential(8)} · Δ ${result.nearestVertex.uploadDelta.toExponential(2)}`;
  probeCorners.textContent=result.corners.map((corner,index)=>
    `${index} [${corner.address.join(',')}] ${corner.value.toExponential(6)}  f32 ${corner.uploadFloat32.toExponential(6)}  Δ ${corner.uploadDelta.toExponential(2)}`
  ).join('\n');
  probeStatus.textContent=result.signsAgree
    ? `Sign agreement: ${result.fieldClass} · field − truth = ${format(result.delta,8)}`
    : `SIGN MISMATCH: field is ${result.fieldClass}, analytic truth is ${result.truthClass}.`;
  probeStatus.dataset.state=result.signsAgree?'match':'mismatch';
};
const updateClip=()=>{
  const x=Number(clipInput.value);const sign=clipSide.value==='negative'?1:-1;
  clipValue.textContent=`${x>=0?'+':''}${format(x)} wu`;
  viewport.setClip(clipToggle.checked,x,sign);sectionStats();
  probeToggle.disabled=!clipToggle.checked;
  if(!clipToggle.checked)probeToggle.checked=false;
  clearProbePanel(!clipToggle.checked
    ? 'Enable the clipping plane to activate the sample probe.'
    : probeToggle.checked
      ? 'Cut plane updated. Click a point on the visible plane.'
      : 'Cut plane updated. Enable the probe and click the visible plane.');
};

const sectionRange=meta.radius*0.999;
clipInput.min=String(-sectionRange);clipInput.max=String(sectionRange);clipInput.step=String(meta.cellSize/24);clipInput.value=String(meta.cellSize*0.17320508075688773);
clipValue.textContent=`+${format(Number(clipInput.value))} wu`;
clipInput.addEventListener('input',updateClip);
clipToggle.addEventListener('change',updateClip);
clipSide.addEventListener('change',updateClip);
updateClip();
const applyWallPreset=(thicknessCells)=>{
  const sign=Math.sign(Number(clipInput.value))||1;
  const outerRadius=meta.tunnelRadius+thicknessCells*meta.cellSize;
  const coordinate=Math.sqrt(Math.max(0,meta.radius**2-outerRadius**2));
  clipInput.value=String(sign*coordinate);
  updateClip();
};
byId('wall-preset-15').addEventListener('click',()=>applyWallPreset(1.5));
byId('wall-preset-05').addEventListener('click',()=>applyWallPreset(0.5));
byId('wall-preset-01').addEventListener('click',()=>applyWallPreset(0.1));
modeSelect.addEventListener('change',()=>{
  viewport.setMode(modeSelect.value);
  byId('view-label').textContent=modeSelect.value==='truth'?'ANALYTIC TRUTH ZERO-SET':modeSelect.value==='field'?'STORED TRILINEAR ZERO-SET':'SIX-TETRAHEDRON PIECEWISE-LINEAR MESH';
});
samplesToggle.addEventListener('change',()=>viewport.setSamples(samplesToggle.checked));
probeToggle.addEventListener('change',()=>{
  clearProbePanel(probeToggle.checked
    ? 'Probe ready. Click a point on the visible cut plane.'
    : 'Probe paused. Enable it to inspect a point on the cut plane.');
});
canvas.addEventListener('click',(event)=>{
  if(!probeToggle.checked||!clipToggle.checked)return;
  const point=viewport.pointOnClipPlaneFromClient(event.clientX,event.clientY);
  if(!point){
    probeStatus.textContent='The cut plane has no forward intersection from this view direction.';
    probeStatus.dataset.state='error';
    viewport.setProbe(null);
    return;
  }
  try{
    const result=probePlanetSpecimen(specimen,point);
    viewport.setProbe(point);
    showProbeResult(result);
  }catch(error){
    viewport.setProbe(null);
    probeStatus.textContent=error instanceof Error?error.message:String(error);
    probeStatus.dataset.state='error';
  }
});
byId('view-outside').addEventListener('click',()=>{viewport.outsideView();byId('camera-label').textContent='EXTERIOR ORBIT · WORLD SPACE';});
byId('view-tunnel').addEventListener('click',()=>{viewport.tunnelView();clipToggle.checked=false;updateClip();byId('camera-label').textContent='TUNNEL INTERIOR · WORLD SPACE';});

status.textContent=stats.softwareRenderer?'WEBGL2 · SOFTWARE BACKEND':'WEBGL2 READY';status.previousElementSibling?.classList.add('ready');
state.textContent=`${meta.vertexResolution}³ FLOAT64 SAMPLES · ${stats.meshTriangles.toLocaleString()} TRIANGLES · ${(stats.gpuFieldBytes/1024).toFixed(0)} KiB GPU COPY · ${stats.softwareRenderer?'LOW-RES MODE':'FULL VIEW'}`;
sectionStats();
document.documentElement.dataset.viewerState='ready';
window.__planetViewer={buildId:BUILD_ID,buildBranch:'revival/boot-to-planet-v0',specimen,viewport,stats};
