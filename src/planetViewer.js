// @ts-check
import { createPlanetSpecimen } from './core/planetSpecimen.js';
import { PlanetVolumeViewport } from './render/PlanetVolumeViewport.js';

const byId=(id)=>{const el=document.getElementById(id);if(!el)throw new Error(`Missing #${id}`);return el;};
const format=(value,digits=3)=>Number(value).toFixed(digits);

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
const sectionStats=()=>{
  const s=viewport.getStats().section;
  byId('analytic-contours').textContent=`${s.truthCount} contours`;
  byId('field-segments').textContent=`${s.fieldCount.toLocaleString()} segments`;
  byId('mesh-segments').textContent=`${s.meshCount.toLocaleString()} segments`;
};
const updateClip=()=>{
  const x=Number(clipInput.value);const sign=clipSide.value==='negative'?1:-1;
  clipValue.textContent=`${x>=0?'+':''}${format(x)} wu`;
  viewport.setClip(clipToggle.checked,x,sign);sectionStats();
};

const sectionRange=meta.radius*0.98;
clipInput.min=String(-sectionRange);clipInput.max=String(sectionRange);clipInput.step=String(meta.cellSize/24);clipInput.value=String(meta.cellSize*0.17320508075688773);
clipValue.textContent=`+${format(Number(clipInput.value))} wu`;
clipInput.addEventListener('input',updateClip);
clipToggle.addEventListener('change',updateClip);
clipSide.addEventListener('change',updateClip);
updateClip();
modeSelect.addEventListener('change',()=>{
  viewport.setMode(modeSelect.value);
  byId('view-label').textContent=modeSelect.value==='truth'?'ANALYTIC TRUTH ZERO-SET':modeSelect.value==='field'?'STORED TRILINEAR ZERO-SET':'SIX-TETRAHEDRON PIECEWISE-LINEAR MESH';
});
samplesToggle.addEventListener('change',()=>viewport.setSamples(samplesToggle.checked));
byId('view-outside').addEventListener('click',()=>{viewport.outsideView();byId('camera-label').textContent='EXTERIOR ORBIT · WORLD SPACE';});
byId('view-tunnel').addEventListener('click',()=>{viewport.tunnelView();clipToggle.checked=false;updateClip();byId('camera-label').textContent='TUNNEL INTERIOR · WORLD SPACE';});

status.textContent=stats.softwareRenderer?'WEBGL2 · SOFTWARE BACKEND':'WEBGL2 READY';status.previousElementSibling?.classList.add('ready');
state.textContent=`${meta.vertexResolution}³ FLOAT64 SAMPLES · ${stats.meshTriangles.toLocaleString()} TRIANGLES · ${(stats.gpuFieldBytes/1024).toFixed(0)} KiB GPU COPY · ${stats.softwareRenderer?'LOW-RES MODE':'FULL VIEW'}`;
sectionStats();
document.documentElement.dataset.viewerState='ready';
window.__planetViewer={specimen,viewport,stats};
