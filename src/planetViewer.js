// @ts-check
import { createPlanetSpecimen } from './core/planetSpecimen.js';
import { createCavePlanetSpecimen } from './core/world/CavePlanetSpecimen.js';
import {
  parseCaveCameraState,
  serializeCaveCameraState,
} from './core/world/CaveCameraPresets.js';
import { createCavePlanetProjection } from './core/world/CavePlanetProjection.js';
import { createCavePlanetViewerSpecimen } from './core/world/CavePlanetViewerSpecimen.js';
import { createTrilinearWorldQuery } from './core/world/createTrilinearWorldQuery.js';
import { createCaveWalker, stepCaveWalker } from './core/world/CaveWalkingMotor.js';
import { probePlanetSpecimen } from './core/planetFieldProbe.js';
import { parsePlanetViewerLink, serializePlanetViewerLink } from './core/planetViewerLinkState.js';
import { PlanetVolumeViewport } from './render/PlanetVolumeViewport.js';
import { createGravityAlignedPawnController } from './render/GravityAlignedPawnController.js';
import { measureGravityAlignedNormalGap } from './render/GravityAlignedPawnDiagnostics.js';
import {
  createPlanetaryPawn,
  sampleUniformSphereGravity,
  stepPlanetaryPawn,
} from './core/geometry/planetaryPresence.js';

const byId=(id)=>{const el=document.getElementById(id);if(!el)throw new Error(`Missing #${id}`);return el;};
const initialUrlParams=new URLSearchParams(location.search);
const isCaveMode=initialUrlParams.get('world')==='CAVE-001';
const requestedCaveProfile=initialUrlParams.get('profile');
const caveProfile=['walkable-room-v1','walkable-planetary-ramp-v2'].includes(requestedCaveProfile)
  ? requestedCaveProfile : 'radial-chamber-v0';
const isWalkableCaveMode=isCaveMode&&caveProfile==='walkable-room-v1';
const isPlanetaryRampMode=isCaveMode&&caveProfile==='walkable-planetary-ramp-v2';
const isRoundedCaveMode=isWalkableCaveMode||isPlanetaryRampMode;
const BUILD_ID='PML-PLANET-001-PRESENCE-V0';
const ACTIVE_BUILD_ID=isPlanetaryRampMode?'PML-CAVE-PLANETARY-RAMP-V2-EXPERIMENTAL':isWalkableCaveMode?'PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL':isCaveMode?'PML-CAVE-001-INSPECT-V0':BUILD_ID;
const format=(value,digits=3)=>Number(value).toFixed(digits);
const attachBuildProvenance=()=>{
  fetch('./pml-build.json',{cache:'no-store'})
    .then((response)=>{
      if(!response.ok)throw new Error('Build provenance manifest returned HTTP '+response.status+'.');
      return response.json();
    })
    .then((manifest)=>{
      const isSha=(value)=>typeof value==='string'&&/^[0-9a-f]{40}$/i.test(value);
      if(manifest?.schema!=='pml.build-provenance'||manifest?.schemaVersion!==1
        ||manifest?.repository!=='Jozzpoly/planet-matter-lab'
        ||manifest?.buildIds?.planet!==BUILD_ID||manifest?.buildIds?.cave!=='PML-CAVE-001-INSPECT-V0'
        ||(isWalkableCaveMode&&manifest?.buildIds?.caveWalkable!=='PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL')
        ||(isPlanetaryRampMode&&manifest?.buildIds?.caveRamp!=='PML-CAVE-PLANETARY-RAMP-V2-EXPERIMENTAL')
        ||!isSha(manifest.sourceCodeCheckpoint)||!isSha(manifest.sourceTestCheckpoint)){
        throw new Error('Build provenance manifest is invalid or incomplete.');
      }
      document.documentElement.dataset.pmlSourceRevision=manifest.sourceCodeCheckpoint;
      document.documentElement.dataset.pmlTestRevision=manifest.sourceTestCheckpoint;
      document.documentElement.dataset.pmlProvenanceStatus='verified-manifest';
      byId('cave-source-revision').textContent=manifest.sourceCodeCheckpoint.slice(0,12);
      byId('cave-test-revision').textContent=manifest.sourceTestCheckpoint.slice(0,12);
      byId('build-stamp').title='Runtime build '+ACTIVE_BUILD_ID+' · source '+manifest.sourceCodeCheckpoint+' · tests '+manifest.sourceTestCheckpoint;
      const footer=byId('footer-build-stamp');
      footer.textContent+=' · SRC '+manifest.sourceCodeCheckpoint.slice(0,12)+' · TEST '+manifest.sourceTestCheckpoint.slice(0,12);
      if(window.__planetViewer)window.__planetViewer.buildProvenance=manifest;
    })
    .catch((error)=>{
      document.documentElement.dataset.pmlProvenanceStatus='unavailable';
      byId('cave-source-revision').textContent='UNAVAILABLE';
      byId('cave-test-revision').textContent='UNAVAILABLE';
      byId('build-stamp').title='Runtime build '+ACTIVE_BUILD_ID+' · source provenance unavailable';
      if(window.__planetViewer)window.__planetViewer.buildProvenance={status:'unavailable',reason:String(error)};
    });
};
document.documentElement.dataset.pmlBuildId=BUILD_ID;
if(isCaveMode)document.documentElement.dataset.pmlBuildId=ACTIVE_BUILD_ID;
const buildMeta=document.querySelector('meta[name="pml-build-id"]');
if(buildMeta)buildMeta.setAttribute('content',ACTIVE_BUILD_ID);
if(isCaveMode)document.title=isPlanetaryRampMode?'Planet Matter Lab — CAVE-001 Planetary Ascent Candidate':isWalkableCaveMode?'Planet Matter Lab — CAVE-001 Walkable Room Candidate':'Planet Matter Lab — CAVE-001 Inspect';
if(isCaveMode){const descriptionMeta=document.querySelector('meta[name="description"]');if(descriptionMeta)descriptionMeta.setAttribute('content',isPlanetaryRampMode?'CAVE-001 planetary-ascent-v2 — experimental rounded room and curved planetary passage. Optional GravityAligned Presence preview; surface bond is not in this mainline source.':isWalkableCaveMode?'CAVE-001 walkable-room-v1 — experimental rounded room and bent entrance using the shared stored-field Inspect view.':'CAVE-001 — off-centre planetary cave specimen with shared stored-field Inspect view.');}

const canvas=/** @type {HTMLCanvasElement} */(byId('planet-canvas'));
const status=byId('renderer-status');
const state=byId('frame-info');
const caveSource=isCaveMode?createCavePlanetSpecimen(isRoundedCaveMode?{geometryProfile:caveProfile,halfExtent:isPlanetaryRampMode?13:12,cellResolution:isPlanetaryRampMode?67:62}:{}):null;
const caveProjection=isCaveMode?createCavePlanetProjection(caveSource):null;
const specimen=isCaveMode
  ? createCavePlanetViewerSpecimen(caveSource,caveProjection)
  : createPlanetSpecimen({radius:10,cellResolution:40,paddingCells:5,tunnelRadiusCells:2,offsetFractions:[0,0,0]});
const caveGravity=(point)=>{
  const distance=Math.hypot(point.x,point.y,point.z);
  if(distance<=1e-10)return {
    status:'resolved',sourceId:'uniform-sphere-reference',quality:'approximate',
    acceleration:[0,0,0],limitation:'Gravity is zero at the planetary centre.',
  };
  const radius=caveSource.metadata.planetRadius;
  const factor=distance<=radius?-9.81/radius:-9.81*radius*radius/(distance*distance*distance);
  return {
    status:'resolved',sourceId:'uniform-sphere-reference',quality:'approximate',
    acceleration:[point.x*factor,point.y*factor,point.z*factor],
    limitation:'Uniform-density spherical host approximation; removed cave mass is ignored.',
  };
};
const caveQuery=isCaveMode?createTrilinearWorldQuery({
  specimen:caveSource,
  sampleGravity:caveGravity,
  // The deep static cover is deliberately local to the experimental ramp
  // presence path. It is not a canonical/global depth promotion.
  staticShapeMaxDepth:isPlanetaryRampMode?14:undefined,
  sweptCapsuleMaxDepth:8,
  sweptCapsuleMaxQueries:256,
}):null;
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
const bootCaveViewer=()=>{
  const hide=(id)=>byId(id).hidden=true;
  hide('planet-view-buttons');
  byId('cave-view-buttons').hidden=false;
  const title=document.querySelector('.brand-lockup h1');
  if(title)title.textContent=isPlanetaryRampMode?'CAVE-001 · Planetary ascent candidate':isWalkableCaveMode?'CAVE-001 · Walkable room candidate':'CAVE-001 · Planet interior';
  const eyebrow=document.querySelector('.brand-lockup .eyebrow');
  if(eyebrow)eyebrow.textContent='PLANET MATTER LAB · WORLD INSPECT';
  byId('build-stamp').textContent=ACTIVE_BUILD_ID;
  const backLink=byId('viewer-back-link');backLink.href='./planet-viewer.html';backLink.textContent='Planet Specimen 001 ↗';
  byId('footer-build-stamp').textContent='CAVE-001@'+meta.specimenVersion+' · '+meta.geometryProfile+' · STORED F64 FIELD + DISPOSABLE SIX-TET PROJECTION · '+ACTIVE_BUILD_ID;
  status.textContent=stats.softwareRenderer?'WEBGL2 · SOFTWARE BACKEND':'WEBGL2 READY';
  status.previousElementSibling?.classList.add('ready');
  document.documentElement.dataset.viewerState='ready';
  document.documentElement.dataset.pmlWorldId='CAVE-001';
  state.textContent=`${meta.vertexResolution}³ FLOAT64 SAMPLES · ${stats.meshTriangles.toLocaleString()} TRIANGLES · ${(stats.gpuFieldBytes/1024).toFixed(0)} KiB GPU COPY · ${stats.softwareRenderer?'LOW-RES MODE':'INSPECT VIEW'}`;
  byId('view-label').textContent='SIX-TETRAHEDRON PIECEWISE-LINEAR MESH';
  byId('camera-label').textContent='CAVE INTERIOR · WORLD SPACE';
  byId('frame-info').textContent='CAVE-001 · STORED F64 SAMPLES · DISPOSABLE SURFACE PROJECTION';
  byId('stat-radius').textContent=`${format(meta.planetRadius)} wu`;
  byId('stat-resolution').textContent=`${meta.cellResolution}³`;
  byId('stat-cell').textContent=`${format(meta.cellSize,4)} wu`;
  byId('stat-vertices').textContent=(meta.vertexResolution ** 3).toLocaleString();
  byId('stat-triangles').textContent=stats.meshTriangles.toLocaleString();
  byId('mesh-triangles').textContent=stats.meshTriangles.toLocaleString();
  const specimenLabel=document.querySelector('.specimen-name');
  if(specimenLabel)specimenLabel.textContent=isPlanetaryRampMode?'CAVE-001 · PLANETARY ASCENT CANDIDATE':isWalkableCaveMode?'CAVE-001 · WALKABLE ROOM CANDIDATE':'CAVE-001 · OFF-CENTRE CHAMBER';
  const specimenEyebrow=document.querySelector('.specimen-card .eyebrow');
  if(specimenEyebrow)specimenEyebrow.textContent=isRoundedCaveMode?'EXPERIMENTAL ALTERNATE PROFILE':'BOUNDED WORLD SPECIMEN';
  byId('stat-resolution').textContent=`${meta.cellResolution}³`;
  const caveUrlParams=new URLSearchParams(location.search);
  const renderDiagnosticsEnabled=caveUrlParams.get('renderDebug')==='1';
  viewport.setRenderDiagnosticsEnabled(renderDiagnosticsEnabled);
  const allowedViews=new Set(['exterior','entrance','chamber']);
  const allowedModes=new Set(['field','mesh']);
  const requestedCamera=caveUrlParams.get('cameraVersion')==='1'
    ? parseCaveCameraState(caveUrlParams.get('camera'),meta)
    : null;
  const requestedView=allowedViews.has(caveUrlParams.get('view'))?caveUrlParams.get('view'):'entrance';
  const requestedMode=allowedModes.has(caveUrlParams.get('mode'))?caveUrlParams.get('mode'):'mesh';
  let activeCaveView=requestedCamera?'custom':requestedView;
  const caveViewLabels={
    exterior:'PLANET OVERVIEW · WORLD SPACE',
    entrance:isPlanetaryRampMode?'PLANETARY ASCENT · WORLD SPACE':isWalkableCaveMode?'BENT CAVE ENTRANCE · WORLD SPACE':'CAVE ENTRANCE · RADIAL APPROACH',
    chamber:isRoundedCaveMode?'ROUNDED CHAMBER INTERIOR · WORLD SPACE':'CHAMBER INTERIOR · WORLD SPACE',
  };
  const updateCaveCameraControls=()=>{
    for(const [id,value] of [['cave-view-exterior','exterior'],['cave-view-entrance','entrance'],['cave-view-chamber','chamber']]){
      byId(id).setAttribute('aria-pressed',String(value===activeCaveView));
    }
    document.documentElement.dataset.pmlCameraPreset=activeCaveView;
    byId('camera-label').textContent=activeCaveView==='custom'
      ? 'CUSTOM CAVE CAMERA · WORLD SPACE'
      : caveViewLabels[activeCaveView];
  };
  const syncCaveUrl=()=>{
    const url=new URL(location.href);
    url.searchParams.set('world','CAVE-001');
    if(caveProfile!=='radial-chamber-v0')url.searchParams.set('profile',caveProfile);
    else url.searchParams.delete('profile');
    if(activeCaveView==='custom'){
      url.searchParams.delete('view');
      url.searchParams.set('cameraVersion','1');
      url.searchParams.set('camera',serializeCaveCameraState(viewport.getCameraState(),meta));
    }else{
      url.searchParams.set('view',activeCaveView);
      url.searchParams.delete('cameraVersion');
      url.searchParams.delete('camera');
    }
    url.searchParams.set('mode',byId('surface-mode').value);
    history.replaceState(null,'',url);
    const shareUrl=url.pathname+url.search;
    byId('link-state-url').href=shareUrl;
    byId('link-state-url').textContent='Open this exact CAVE-001 camera and representation';
    const shareLink=byId('cave-share-view-url');
    shareLink.href=shareUrl;
    shareLink.textContent=activeCaveView==='custom'
      ? 'Open this exact custom camera and representation'
      : 'Open this exact CAVE-001 camera and representation';
  };
  const setCaveView=(preset,{updateUrl=true}={})=>{
    if(!allowedViews.has(preset))throw new Error('Unsupported CAVE-001 view preset: '+preset);
    const pose=viewport.caveView(preset);
    if(!pose)throw new Error('CAVE-001 camera preset could not be applied.');
    activeCaveView=preset;
    updateCaveCameraControls();
    if(updateUrl)syncCaveUrl();
    return pose;
  };
  const markCustomCaveCamera=({updateUrl=true}={})=>{
    activeCaveView='custom';
    updateCaveCameraControls();
    if(updateUrl)syncCaveUrl();
  };
  byId('surface-mode').querySelector('option[value="truth"]').disabled=true;
  const applyCaveMode=(mode,{updateUrl=true}={})=>{
    if(!allowedModes.has(mode))throw new Error('Unsupported CAVE-001 representation: '+mode);
    byId('surface-mode').value=mode;
    viewport.setMode(mode);
    byId('view-label').textContent=mode==='field'
      ? 'STORED TRILINEAR ZERO-SET'
      : 'SIX-TETRAHEDRON PIECEWISE-LINEAR MESH';
    if(updateUrl)syncCaveUrl();
  };
  byId('surface-mode').addEventListener('change',()=>applyCaveMode(byId('surface-mode').value));
  applyCaveMode(requestedMode,{updateUrl:false});
  byId('cave-view-exterior').addEventListener('click',()=>setCaveView('exterior'));
  byId('cave-view-entrance').addEventListener('click',()=>setCaveView('entrance'));
  byId('cave-view-chamber').addEventListener('click',()=>setCaveView('chamber'));
  const profileControl=byId('cave-profile-control');
  const profileSelect=/** @type {HTMLSelectElement} */(byId('cave-profile-select'));
  profileControl.hidden=false;
  profileSelect.value=caveProfile;
  byId('cave-profile-hint').textContent=isPlanetaryRampMode
    ? 'Planetary ascent + experimental GravityAligned capsule Presence. Surface bond is OFF in canonical main; this is a preview, not accepted Play.'
    : isWalkableCaveMode
      ? 'Experimental rounded room + bent entrance. Enter the room to test the legacy CaveWalkingMotor against the same stored field shown by Inspect.'
      : 'Reference baseline: one radial blind chamber. Compare the separate room and planetary-ascent candidates.';
  profileSelect.addEventListener('change',()=>{
    const url=new URL(location.href);
    if(profileSelect.value==='radial-chamber-v0')url.searchParams.delete('profile');
    else url.searchParams.set('profile',profileSelect.value);
    const nextView=activeCaveView==='custom'?'entrance':activeCaveView;
    url.searchParams.set('view',nextView);
    url.searchParams.delete('cameraVersion');
    url.searchParams.delete('camera');
    url.searchParams.set('mode',byId('surface-mode').value);
    location.assign(url.pathname+url.search);
  });
  if(requestedCamera){
    viewport.setCameraState(requestedCamera);
    markCustomCaveCamera({updateUrl:false});
  }else{
    setCaveView(requestedView,{updateUrl:false});
  }
  syncCaveUrl();
  byId('show-samples').addEventListener('change',(event)=>viewport.setSamples(event.currentTarget.checked));
  hide('cut-control');
  if(isWalkableCaveMode){
    byId('presence-control').hidden=false;
    byId('presence-toggle').textContent='Enter the room';
    byId('presence-status').textContent='Legacy chamber walker · WASD move · Space jump · mouse drag orbit · R reset · Esc exit.';
    byId('presence-position').textContent='—';
    byId('presence-collision').textContent='NOT STARTED';
    byId('presence-normal-gap').textContent='not exposed by CaveWalkingMotor';
    byId('presence-step-cost').textContent='not measured · legacy room motor';
  }else if(isPlanetaryRampMode){
    byId('presence-control').hidden=false;
    byId('presence-toggle').textContent='Enter planetary presence';
    byId('presence-status').textContent='GravityAligned capsule preview · surface bond OFF · WASD move · Space jump · R reset · Esc exit.';
    byId('presence-position').textContent='—';
    byId('presence-collision').textContent='NOT STARTED';
    byId('presence-normal-gap').textContent='—';
    byId('presence-step-cost').textContent='—';
    document.documentElement.dataset.pmlPresenceEngine='inactive';
    document.documentElement.dataset.pmlSurfaceBond='off';
  }else{
    hide('presence-control');
  }
  hide('section-evidence');
  hide('sample-probe-card');
  hide('link-control-card');
  byId('data-contract-card').querySelector('.section-heading h2').textContent='CAVE-001 data contract';
  const contractRows=byId('data-contract-card').querySelectorAll('.contract-row');
  const contractValues=[
    ['Analytic truth',isPlanetaryRampMode?'Sphere − rounded room − planetary ascent':isWalkableCaveMode?'Sphere − rounded room − bent passage':'Sphere − chamber − entrance'],
    ['Stored field','Float64 vertex samples'],
    ['GPU upload','Float32 display copy'],
    ['Mesh','Six-tet PL projection · display only'],
    ['Clipping','Not enabled in this scene'],
  ];
  contractRows.forEach((row,index)=>{
    if(contractValues[index]){
      row.querySelector('span').textContent=contractValues[index][0];
      row.querySelector('b').textContent=contractValues[index][1];
    }
  });
  const queryCard=byId('cave-query-card');
  queryCard.hidden=false;
  const renderDiagnosticsPanel=byId('cave-render-diagnostics');
  const renderDiagnosticsText=byId('cave-render-diagnostics-text');
  renderDiagnosticsPanel.hidden=!renderDiagnosticsEnabled;
  const updateRenderDiagnostics=()=>{
    const diagnostics=viewport.getRenderDiagnostics();
    renderDiagnosticsText.textContent=diagnostics
      ? JSON.stringify(diagnostics,null,2)
      : 'No renderer diagnostic snapshot is available yet.';
  };
  if(renderDiagnosticsEnabled){
    canvas.addEventListener('pml:renderdiagnostics',updateRenderDiagnostics);
    updateRenderDiagnostics();
  }
  byId('cave-world-identity').textContent=`${caveQuery.world.id} · rev ${caveQuery.world.revision}`;
  byId('cave-field-backend').textContent=caveQuery.fieldContract.backendId;
  byId('cave-field-semantics').textContent=caveQuery.fieldContract.valueSemantics;
  const radial=meta.radialDirection;
  const radialPoint=(radius)=>({x:radial[0]*radius,y:radial[1]*radius,z:radial[2]*radius});
  const worldPoint=(vector)=>({x:vector[0],y:vector[1],z:vector[2]});
  const offsetPoint=(origin,direction,amount)=>worldPoint(origin.map((value,index)=>value+direction[index]*amount));
  const formatProbe=(point)=>{
    const result=caveQuery.samplePoint(point);
    if(result.status!=='resolved')return result.status.toUpperCase();
    return `${result.classification.toUpperCase()} · ${format(result.field.value,4)} · grad ${result.field.gradientStatus}`;
  };
  const probePoints=isRoundedCaveMode?{
    exterior:offsetPoint(meta.entranceSurfaceCenter,meta.entranceDirection,0.5),
    entrance:offsetPoint(meta.entranceSurfaceCenter,meta.entranceDirection,-0.35),
    chamber:worldPoint(meta.chamberCenter),
    floorAir:offsetPoint(meta.chamberCenter,meta.radialDirection,-1.1),
    belowFloor:offsetPoint(meta.chamberCenter,meta.radialDirection,-1.85),
  }:{
    exterior:radialPoint(10.1),
    entrance:radialPoint(9.7),
    chamber:radialPoint(Math.hypot(...meta.chamberCenter)),
    floorAir:radialPoint(Math.hypot(...meta.chamberCenter)-meta.chamberRadius+0.22),
    belowFloor:radialPoint(Math.hypot(...meta.chamberCenter)-meta.chamberRadius-0.22),
  };
  byId('cave-probe-exterior').textContent=formatProbe(probePoints.exterior);
  byId('cave-probe-entrance').textContent=formatProbe(probePoints.entrance);
  byId('cave-probe-chamber').textContent=formatProbe(probePoints.chamber);
  byId('cave-probe-floor-air').textContent=formatProbe(probePoints.floorAir);
  byId('cave-probe-below-floor').textContent=formatProbe(probePoints.belowFloor);
  byId('cave-projection-topology').textContent=`${caveProjection.topology.connectedComponentCount} comp · χ ${caveProjection.topology.eulerCharacteristic} · 0 boundary`;
  byId('cave-projection-residual').textContent=`max ${format(caveProjection.diagnostics.maximumVertexResidual,4)} · RMS ${format(caveProjection.diagnostics.rmsVertexResidual,5)} · implicit units`;
  const openingDiameter=meta.passageRadius*2;
  const openingRatio=100*openingDiameter/(meta.planetRadius*2);
  byId('cave-opening-size').textContent=`${format(openingDiameter,2)} wu · ${format(openingRatio,1)}% of diameter`;
  byId('warning-card')?.querySelector('p')?.replaceChildren(isPlanetaryRampMode
    ? 'Planetary ascent candidate: the same rounded chamber connects to the exterior through a long curved passage. Enter Presence to try the experimental GravityAligned capsule through the viewer adapter. Surface bond is OFF in canonical main; this remains a research preview, not accepted Play. No terrain editing, matter operations or persistence are supplied.'
    : isWalkableCaveMode
      ? 'Local walkable slice: a finite capsule moves inside the rounded chamber using swept queries over the stored trilinear field. Gravity is a uniform-sphere reference. This prototype does not yet support terrain editing, dynamic bodies, matter operations or persistence.'
      : 'One blind chamber connects to the exterior through one small radial entrance. This is a bounded geometry specimen, not a playable or persistent world. Gravity is not supplied; material identity and edit ownership remain unavailable.');
  // The selected preset or custom camera was already restored above. Do not
  // apply requestedView again here: doing so would overwrite cameraVersion=1.

  canvas.addEventListener('pml:viewchange',()=>markCustomCaveCamera());
  document.documentElement.dataset.pmlLinkContract=isWalkableCaveMode?'cave-walk-v1':isPlanetaryRampMode?'cave-ramp-inspect-v0':'cave-inspect-v0';
  let caveWalkerState=null;
  let caveWalkerActive=false;
  let caveWalkerFrame=0;
  let caveWalkerTimestamp=null;
  let caveWalkerAccumulator=0;
  let caveWalkerReadoutTimestamp=0;
  let caveWalkerJumpQueued=false;
  let caveWalkerCameraBefore=null;
  const caveWalkerKeys=new Set();
  const caveWalkerFixedStep=1/60;
  const presenceToggle=byId('presence-toggle');
  const presenceReset=/** @type {HTMLButtonElement} */(byId('presence-reset'));
  const presenceStatus=byId('presence-status');
  const presencePosition=byId('presence-position');
  const presenceCollision=byId('presence-collision');
  const presenceNormalGap=byId('presence-normal-gap');
  const presenceStepCost=byId('presence-step-cost');
  const setCaveWalkerReadout=(timestamp)=>{
    if(!caveWalkerState)return;
    presencePosition.textContent=caveWalkerState.position.map(value=>format(value,2)).join(', ')+' wu';
    presenceCollision.textContent=caveWalkerState.collisionStatus;
    presenceNormalGap.textContent='not exposed by CaveWalkingMotor';
    presenceStepCost.textContent='not measured · legacy room motor';
    if(timestamp-caveWalkerReadoutTimestamp>=100){
      caveWalkerReadoutTimestamp=timestamp;
      const speed=Math.hypot(...caveWalkerState.velocity);
      presenceStatus.textContent=(caveWalkerState.grounded?'GROUNDED':'AIRBORNE')
        +' · '+format(speed,2)+' wu/s · '+caveWalkerState.collisionStatus+' · swept capsule';
      const unresolved=caveWalkerState.collisionStatus.startsWith('unresolved');
      presenceStatus.dataset.state=unresolved?'error':caveWalkerState.grounded?'grounded':'active';
    }
  };
  const resetCaveWalker=()=>{
    caveWalkerState=createCaveWalker(meta);
    caveWalkerKeys.clear();
    caveWalkerJumpQueued=false;
    caveWalkerAccumulator=0;
    caveWalkerTimestamp=null;
    viewport.setPawnState(caveWalkerState);
    setCaveWalkerReadout(performance.now());
  };
  const caveWalkerTick=(timestamp)=>{
    if(!caveWalkerActive)return;
    if(caveWalkerTimestamp===null)caveWalkerTimestamp=timestamp;
    caveWalkerAccumulator+=Math.min(0.05,Math.max(0,(timestamp-caveWalkerTimestamp)/1000));
    caveWalkerTimestamp=timestamp;
    let steps=0;
    try{
      while(caveWalkerAccumulator>=caveWalkerFixedStep&&steps<3){
        caveWalkerState=stepCaveWalker(caveWalkerState,caveQuery,{
          forward:(caveWalkerKeys.has('KeyW')?1:0)-(caveWalkerKeys.has('KeyS')?1:0),
          strafe:(caveWalkerKeys.has('KeyD')?1:0)-(caveWalkerKeys.has('KeyA')?1:0),
          jump:caveWalkerJumpQueued,
        },caveWalkerFixedStep);
        caveWalkerJumpQueued=false;
        caveWalkerAccumulator-=caveWalkerFixedStep;
        steps++;
      }
      viewport.setPawnState(caveWalkerState);
      setCaveWalkerReadout(timestamp);
    }catch(error){
      presenceStatus.textContent='WALKER PAUSED · '+(error instanceof Error?error.message:String(error));
      presenceStatus.dataset.state='error';
      caveWalkerActive=false;
      caveWalkerFrame=0;
      presenceToggle.textContent='Resume room';
      return;
    }
    caveWalkerFrame=requestAnimationFrame(caveWalkerTick);
  };
  const enterCaveWalker=()=>{
    if(caveWalkerActive)return;
    caveWalkerCameraBefore=viewport.getCameraState();
    caveWalkerActive=true;
    resetCaveWalker();
    viewport.setPresenceMode(true);
    viewport.setPawnState(caveWalkerState);
    canvas.focus();
    presenceToggle.textContent='Exit room';
    presenceReset.disabled=false;
    byId('camera-label').textContent='CAVE WALKER · FOLLOW CAMERA';
    presenceStatus.textContent='WALKING · WASD move · Space jump · mouse drag orbit · R reset · Esc exit.';
    presenceStatus.dataset.state='active';
    caveWalkerFrame=requestAnimationFrame(caveWalkerTick);
  };
  const exitCaveWalker=()=>{
    if(!caveWalkerActive)return;
    caveWalkerActive=false;
    if(caveWalkerFrame)cancelAnimationFrame(caveWalkerFrame);
    caveWalkerFrame=0;
    caveWalkerKeys.clear();
    caveWalkerJumpQueued=false;
    viewport.setPresenceMode(false);
    viewport.setPawnState(null);
    if(caveWalkerCameraBefore)viewport.setCameraState(caveWalkerCameraBefore);
    caveWalkerCameraBefore=null;
    presenceToggle.textContent='Enter the room';
    presenceReset.disabled=true;
    byId('camera-label').textContent='CAVE INTERIOR · WORLD SPACE';
    presenceStatus.textContent='Room walk paused. Inspect camera restored.';
    presenceStatus.dataset.state='idle';
  };

  let gravityWalkerController=null;
  let gravityWalkerActive=false;
  let gravityWalkerFrame=0;
  let gravityWalkerTimestamp=null;
  let gravityWalkerAccumulator=0;
  let gravityWalkerReadoutTimestamp=0;
  let gravityWalkerLastGapTimestamp=0;
  let gravityWalkerJumpQueued=false;
  let gravityWalkerCameraBefore=null;
  const gravityWalkerKeys=new Set();
  const gravityWalkerFixedStep=1/60;
  const gravityWalkerStepCosts=[];
  let gravityWalkerTotalSteps=0;
  let gravityWalkerGroundedSteps=0;
  let gravityWalkerSupportTransitions=0;
  let gravityWalkerPreviousGrounded=null;
  let gravityWalkerGapResult={status:'not-measured'};
  let gravityWalkerGapCost=0;
  let gravityWalkerLastStepCost=0;

  const gravityWalkerSpawnOptions=()=>({
    position:meta.chamberCenter.map((value,axis)=>value+meta.radialDirection[axis]*(
      -(meta.chamberHalfExtents[2]+meta.chamberCornerRadius)+0.68+0.22+0.06
    )),
    forwardHint:[...meta.tangentUp],
    radius:0.22,
    halfSegmentLength:0.68,
  });

  const setGravityWalkerReadout=(timestamp)=>{
    if(!gravityWalkerController)return;
    const walker=gravityWalkerController.getState();
    presencePosition.textContent=walker.position.map(value=>format(value,2)).join(', ')+' wu';
    presenceCollision.textContent=walker.collisionStatus;

    if(timestamp-gravityWalkerLastGapTimestamp>=150){
      gravityWalkerLastGapTimestamp=timestamp;
      const started=performance.now();
      gravityWalkerGapResult=measureGravityAlignedNormalGap(caveQuery,walker,{
        probeDistance:0.1,
        iterations:14,
      });
      gravityWalkerGapCost=performance.now()-started;
    }

    if(timestamp-gravityWalkerReadoutTimestamp>=100){
      gravityWalkerReadoutTimestamp=timestamp;
      const speed=Math.hypot(...walker.velocity);
      const average=gravityWalkerStepCosts.length
        ? gravityWalkerStepCosts.reduce((sum,value)=>sum+value,0)/gravityWalkerStepCosts.length : 0;
      const sortedCosts=[...gravityWalkerStepCosts].sort((a,b)=>a-b);
      const p95=sortedCosts.length?sortedCosts[Math.ceil(sortedCosts.length*0.95)-1]:0;
      const maximum=gravityWalkerStepCosts.length
        ? Math.max(...gravityWalkerStepCosts) : 0;
      const groundedPercent=gravityWalkerTotalSteps
        ? 100*gravityWalkerGroundedSteps/gravityWalkerTotalSteps : 0;
      presenceStatus.textContent=(walker.grounded?'GROUNDED':'AIRBORNE')
        +' · '+format(speed,2)+' wu/s · '+format(groundedPercent,1)+'% grounded · '
        +gravityWalkerSupportTransitions+' transitions · gravity-aligned · surface bond OFF';
      presenceStatus.dataset.state=walker.collisionStatus.startsWith('unresolved')
        ? 'error' : walker.grounded ? 'grounded' : 'active';
      presenceNormalGap.textContent=gravityWalkerGapResult.status==='resolved'
        ? format(gravityWalkerGapResult.normalGap,4)+' wu · local support normal · '
          +format(gravityWalkerGapCost,2)+' ms probe'
        : gravityWalkerGapResult.status+' · '+(gravityWalkerGapResult.reason??'');
      presenceStepCost.textContent=format(gravityWalkerLastStepCost,2)+' ms last · '
        +format(average,2)+' avg · '+format(p95,2)+' p95 · '+format(maximum,2)+' max';
      document.documentElement.dataset.pmlPresenceEngine='gravity-aligned-capsule';
      document.documentElement.dataset.pmlSurfaceBond='off';
      document.documentElement.dataset.pmlNormalGapStatus=gravityWalkerGapResult.status;
      document.documentElement.dataset.pmlNormalGapCostMs=format(gravityWalkerGapCost,2);
    }
  };

  const resetGravityWalker=()=>{
    if(!gravityWalkerController){
      gravityWalkerController=createGravityAlignedPawnController({
        query:caveQuery,
        viewport,
        spawnOptions:gravityWalkerSpawnOptions(),
        motorOptions:{supportProbeDistance:0.1},
      });
    }else{
      gravityWalkerController.reset();
    }
    gravityWalkerKeys.clear();
    gravityWalkerJumpQueued=false;
    gravityWalkerAccumulator=0;
    gravityWalkerTimestamp=null;
    gravityWalkerReadoutTimestamp=0;
    gravityWalkerLastGapTimestamp=0;
    gravityWalkerStepCosts.length=0;
    gravityWalkerTotalSteps=0;
    gravityWalkerGroundedSteps=0;
    gravityWalkerSupportTransitions=0;
    gravityWalkerPreviousGrounded=null;
    gravityWalkerLastStepCost=0;
    gravityWalkerGapResult={status:'not-measured'};
    setGravityWalkerReadout(performance.now());
  };

  const gravityWalkerTick=(timestamp)=>{
    if(!gravityWalkerActive||!gravityWalkerController)return;
    if(gravityWalkerTimestamp===null)gravityWalkerTimestamp=timestamp;
    gravityWalkerAccumulator+=Math.min(0.05,Math.max(0,(timestamp-gravityWalkerTimestamp)/1000));
    gravityWalkerTimestamp=timestamp;
    let steps=0;
    try{
      while(gravityWalkerAccumulator>=gravityWalkerFixedStep&&steps<3){
        const started=performance.now();
        const stepped=gravityWalkerController.step({
          forward:(gravityWalkerKeys.has('KeyW')?1:0)-(gravityWalkerKeys.has('KeyS')?1:0),
          strafe:(gravityWalkerKeys.has('KeyD')?1:0)-(gravityWalkerKeys.has('KeyA')?1:0),
          jump:gravityWalkerJumpQueued,
        },gravityWalkerFixedStep);
        gravityWalkerLastStepCost=performance.now()-started;
        gravityWalkerTotalSteps++;
        if(stepped.grounded)gravityWalkerGroundedSteps++;
        if(gravityWalkerPreviousGrounded!==null&&gravityWalkerPreviousGrounded!==stepped.grounded){
          gravityWalkerSupportTransitions++;
        }
        gravityWalkerPreviousGrounded=stepped.grounded;
        gravityWalkerStepCosts.push(gravityWalkerLastStepCost);
        if(gravityWalkerStepCosts.length>60)gravityWalkerStepCosts.shift();
        gravityWalkerJumpQueued=false;
        gravityWalkerAccumulator-=gravityWalkerFixedStep;
        steps++;
      }
      setGravityWalkerReadout(timestamp);
    }catch(error){
      const message='GRAVITY WALKER PAUSED · '+(error instanceof Error?error.message:String(error));
      gravityWalkerActive=false;
      if(gravityWalkerFrame)cancelAnimationFrame(gravityWalkerFrame);
      gravityWalkerFrame=0;
      gravityWalkerKeys.clear();
      gravityWalkerJumpQueued=false;
      gravityWalkerController?.clear();
      gravityWalkerController=null;
      viewport.setPresenceMode(false);
      if(gravityWalkerCameraBefore)viewport.setCameraState(gravityWalkerCameraBefore);
      gravityWalkerCameraBefore=null;
      presenceToggle.textContent='Retry planetary presence';
      presenceReset.disabled=true;
      presenceStatus.textContent=message;
      presenceStatus.dataset.state='error';
      return;
    }
    gravityWalkerFrame=requestAnimationFrame(gravityWalkerTick);
  };

  const enterGravityWalker=()=>{
    if(gravityWalkerActive)return;
    gravityWalkerCameraBefore=viewport.getCameraState();
    try{
      viewport.setPresenceMode(true);
      resetGravityWalker();
      gravityWalkerActive=true;
      canvas.focus();
      presenceToggle.textContent='Exit planetary presence';
      presenceReset.disabled=false;
      byId('camera-label').textContent='GRAVITY-ALIGNED PLANETARY PRESENCE · EXPERIMENTAL · BOND OFF';
      presenceStatus.textContent='GRAVITY-ALIGNED PRESENCE · WASD move · Space jump · mouse drag orbit · R reset · Esc exit.';
      presenceStatus.dataset.state='active';
      gravityWalkerFrame=requestAnimationFrame(gravityWalkerTick);
    }catch(error){
      gravityWalkerController?.clear();
      gravityWalkerController=null;
      viewport.setPresenceMode(false);
      if(gravityWalkerCameraBefore)viewport.setCameraState(gravityWalkerCameraBefore);
      gravityWalkerCameraBefore=null;
      presenceToggle.textContent='Retry planetary presence';
      presenceReset.disabled=true;
      presenceStatus.textContent='GRAVITY WALKER NOT STARTED · '+(error instanceof Error?error.message:String(error));
      presenceStatus.dataset.state='error';
    }
  };

  const exitGravityWalker=()=>{
    if(!gravityWalkerActive)return;
    gravityWalkerActive=false;
    if(gravityWalkerFrame)cancelAnimationFrame(gravityWalkerFrame);
    gravityWalkerFrame=0;
    gravityWalkerKeys.clear();
    gravityWalkerJumpQueued=false;
    gravityWalkerController?.clear();
    gravityWalkerController=null;
    viewport.setPresenceMode(false);
    if(gravityWalkerCameraBefore)viewport.setCameraState(gravityWalkerCameraBefore);
    gravityWalkerCameraBefore=null;
    presenceToggle.textContent='Enter planetary presence';
    presenceReset.disabled=true;
    byId('camera-label').textContent='CAVE INTERIOR · WORLD SPACE';
    presenceStatus.textContent='Planetary presence paused. Inspect camera restored.';
    presenceStatus.dataset.state='idle';
    presenceNormalGap.textContent='—';
    presenceStepCost.textContent='—';
    document.documentElement.dataset.pmlPresenceEngine='inactive';
  };

  if(isWalkableCaveMode){
    presenceToggle.addEventListener('click',()=>caveWalkerActive?exitCaveWalker():enterCaveWalker());
    presenceReset.addEventListener('click',()=>{resetCaveWalker();if(caveWalkerActive)canvas.focus();});
    window.addEventListener('keydown',(event)=>{
      if(!caveWalkerActive)return;
      if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||event.target instanceof HTMLButtonElement)return;
      if(event.code==='Escape'){event.preventDefault();exitCaveWalker();return;}
      if(event.code==='KeyR'){event.preventDefault();resetCaveWalker();return;}
      if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(event.code)){
        event.preventDefault();
        if(event.code==='Space'&&!event.repeat)caveWalkerJumpQueued=true;
        else if(event.code!=='Space')caveWalkerKeys.add(event.code);
      }
    });
    window.addEventListener('keyup',(event)=>caveWalkerKeys.delete(event.code));
    window.addEventListener('blur',()=>{caveWalkerKeys.clear();caveWalkerJumpQueued=false;});
  }

  if(isPlanetaryRampMode){
    presenceToggle.textContent='Enter planetary presence';
    presenceStatus.textContent='Experimental gravity-aligned capsule preview · surface bond OFF in canonical main.';
    presenceToggle.addEventListener('click',()=>gravityWalkerActive?exitGravityWalker():enterGravityWalker());
    presenceReset.addEventListener('click',()=>{if(gravityWalkerActive){resetGravityWalker();canvas.focus();}});
    window.addEventListener('keydown',(event)=>{
      if(!gravityWalkerActive)return;
      if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||event.target instanceof HTMLButtonElement)return;
      if(event.code==='Escape'){event.preventDefault();exitGravityWalker();return;}
      if(event.code==='KeyR'){event.preventDefault();resetGravityWalker();return;}
      if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(event.code)){
        event.preventDefault();
        if(event.code==='Space'&&!event.repeat)gravityWalkerJumpQueued=true;
        else if(event.code!=='Space')gravityWalkerKeys.add(event.code);
      }
    });
    window.addEventListener('keyup',(event)=>gravityWalkerKeys.delete(event.code));
    window.addEventListener('blur',()=>{gravityWalkerKeys.clear();gravityWalkerJumpQueued=false;});
  }
  window.__planetViewer={
    buildId:ACTIVE_BUILD_ID,
    buildBranch:document.documentElement.dataset.pmlBuildBranch||null,
    worldId:'CAVE-001',
    geometryProfile:meta.geometryProfile,
    specimen,
    analyticTruth:caveSource.analyticTruth,
    projection:caveProjection,
    query:caveQuery,
    viewport,
    stats,
    sampleWorldPoint:(point)=>caveQuery.samplePoint(point),
    sampleGravity:(point)=>caveQuery.sampleGravity(point),
    getWalkerState:()=>isPlanetaryRampMode?gravityWalkerController?.getState()??null:caveWalkerState,
    enterWalker:()=>isPlanetaryRampMode?enterGravityWalker():enterCaveWalker(),
    exitWalker:()=>isPlanetaryRampMode?exitGravityWalker():exitCaveWalker(),
    resetWalker:()=>isPlanetaryRampMode?resetGravityWalker():resetCaveWalker(),
    setCameraPreset:(preset)=>setCaveView(preset),
    getCameraDiagnostics:()=>({
      preset:activeCaveView,
      position:viewport.camera().position,
      target:viewport.camera().target,
      cameraState:viewport.getCameraState(),
      mode:viewport.mode,
      renderer:stats.renderer,
      softwareRenderer:stats.softwareRenderer,
      renderDiagnostics:viewport.getRenderDiagnostics(),
    }),
  };
  attachBuildProvenance();
};

const bootPlanetViewer=()=>{
const initialLink=parsePlanetViewerLink(location.search,meta);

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
const presenceToggle=byId('presence-toggle');
const presenceReset=/** @type {HTMLButtonElement} */(byId('presence-reset'));
const presenceStatus=byId('presence-status');
const presencePosition=byId('presence-position');
const presenceCollision=byId('presence-collision');
const probeStatus=byId('sample-probe-status');
const probeOutputIds=['probe-world','probe-cell','probe-fraction','probe-field','probe-truth','probe-delta','probe-nearest','probe-upload'];
const probeOutputs=Object.fromEntries(probeOutputIds.map((id)=>[id,byId(id)]));
const probeCorners=byId('probe-corners');
const linkProfileStatus=byId('link-profile-status');
const shareStateLink=/** @type {HTMLAnchorElement} */(byId('link-state-url'));
let currentView='outside';
let activeWallPreset=null;
let activeWallEnd='positive';
let probeWorldPoint=null;
const spawnPresencePawn=()=>createPlanetaryPawn({
  position:[0,meta.radius+0.22,0],
  forward:[1,0,0],
  up:[0,1,0],
  radius:0.22,
});
const gravityAt=(point)=>sampleUniformSphereGravity(point,{
  radius:meta.radius,
  surfaceGravity:9.81,
});
let pawnState=spawnPresencePawn();
let presenceActive=false;
let presenceFrame=0;
let presenceLastTimestamp=null;
let presenceAccumulator=0;
let presenceLastReadout=0;
let orbitCameraBeforePresence=null;
const presenceKeys=new Set();
const PRESENCE_FIXED_STEP=1/120;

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
  probeWorldPoint=null;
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
const applyProbe=(point)=>{
  try{
    const result=probePlanetSpecimen(specimen,point);
    viewport.setProbe(point);
    showProbeResult(result);
    probeWorldPoint={x:point.x,y:point.y,z:point.z};
    return true;
  }catch(error){
    viewport.setProbe(null);
    probeWorldPoint=null;
    probeStatus.textContent=error instanceof Error?error.message:String(error);
    probeStatus.dataset.state='error';
    return false;
  }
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
const currentLinkState=()=>({
  mode:modeSelect.value,
  view:currentView,
  camera:currentView==='custom'?viewport.getCameraState():null,
  radius:meta.radius,
  clipEnabled:clipToggle.checked,
  clipX:Number(clipInput.value),
  side:clipSide.value,
  wallPreset:activeWallPreset,
  end:activeWallEnd,
  showSamples:samplesToggle.checked,
  probeYZ:probeWorldPoint?[probeWorldPoint.y,probeWorldPoint.z]:null,
});
const syncLinkState=(replaceAddress=true,label='LIVE STATE · URL UPDATED')=>{
  const search=serializePlanetViewerLink(currentLinkState());
  const url=new URL(location.href);url.search=search;url.hash='';
  shareStateLink.href=url.pathname+url.search;
  if(replaceAddress)history.replaceState(null,'',url);
  const profile=currentLinkState();
  linkProfileStatus.dataset.state='applied';
  linkProfileStatus.textContent=label+' · '+profile.mode+' · '+profile.view+' · X='+format(profile.clipX,3)+' wu · clip '+(profile.clipEnabled?'on':'off')+(profile.probeYZ?' · probe active':'');
  document.documentElement.dataset.pmlLinkContract='1';
  document.documentElement.dataset.pmlLinkState=search.slice(1);
  return search;
};
const updateModeLabel=()=>{
  byId('view-label').textContent=modeSelect.value==='truth'?'ANALYTIC TRUTH ZERO-SET':modeSelect.value==='field'?'STORED TRILINEAR ZERO-SET':'SIX-TETRAHEDRON PIECEWISE-LINEAR MESH';
};
const updatePresenceReadout=(timestamp)=>{
  presencePosition.textContent=pawnState.position.map(value=>format(value,2)).join(', ')+' wu';
  presenceCollision.textContent=pawnState.collisionStatus;
  if(timestamp-presenceLastReadout>=120){
    presenceLastReadout=timestamp;
    presenceStatus.textContent=(pawnState.grounded?'GROUNDED':'AIRBORNE')+' · '+format(Math.hypot(...pawnState.velocity),2)+' wu/s · '+pawnState.collisionStatus;
    presenceStatus.dataset.state=pawnState.collisionStatus.startsWith('unresolved')?'error':pawnState.grounded?'grounded':'active';
  }
};
const resetPresencePawn=()=>{
  pawnState=spawnPresencePawn();
  presenceKeys.clear();
  presenceAccumulator=0;
  presenceLastTimestamp=null;
  viewport.setPawnState(pawnState);
  updatePresenceReadout(performance.now());
};
const presenceTick=(timestamp)=>{
  if(!presenceActive)return;
  if(presenceLastTimestamp===null)presenceLastTimestamp=timestamp;
  const elapsed=Math.min(0.05,Math.max(0,(timestamp-presenceLastTimestamp)/1000));
  presenceLastTimestamp=timestamp;
  presenceAccumulator+=elapsed;
  let steps=0;
  try{
    while(presenceAccumulator>=PRESENCE_FIXED_STEP&&steps<6){
      const input={
        forward:(presenceKeys.has('KeyW')?1:0)-(presenceKeys.has('KeyS')?1:0),
        strafe:(presenceKeys.has('KeyD')?1:0)-(presenceKeys.has('KeyA')?1:0),
      };
      pawnState=stepPlanetaryPawn(pawnState,specimen.grid,gravityAt,input,PRESENCE_FIXED_STEP);
      presenceAccumulator-=PRESENCE_FIXED_STEP;
      steps++;
    }
    viewport.setPawnState(pawnState);
    updatePresenceReadout(timestamp);
  }catch(error){
    presenceStatus.textContent='PRESENCE PAUSED · '+(error instanceof Error?error.message:String(error));
    presenceStatus.dataset.state='error';
    presenceFrame=0;
    return;
  }
  presenceFrame=requestAnimationFrame(presenceTick);
};
const enterPresence=()=>{
  if(presenceActive)return;
  orbitCameraBeforePresence=viewport.getCameraState();
  presenceActive=true;
  canvas.focus();
  resetPresencePawn();
  viewport.setPresenceMode(true);
  presenceToggle.textContent='Exit presence';
  presenceReset.disabled=false;
  presenceStatus.textContent='PRESENCE ACTIVE · WASD move · mouse drag orbit follow · wheel zoom · R reset · Esc exit';
  presenceStatus.dataset.state='active';
  presenceFrame=requestAnimationFrame(presenceTick);
};
const exitPresence=()=>{
  if(!presenceActive)return;
  presenceActive=false;
  if(presenceFrame)cancelAnimationFrame(presenceFrame);
  presenceFrame=0;
  presenceKeys.clear();
  viewport.setPresenceMode(false);
  viewport.setPawnState(null);
  if(orbitCameraBeforePresence)viewport.setCameraState(orbitCameraBeforePresence);
  orbitCameraBeforePresence=null;
  presenceToggle.textContent='Enter presence';
  presenceReset.disabled=true;
  byId('camera-label').textContent=currentView==='outside'?'EXTERIOR ORBIT · WORLD SPACE':currentView==='tunnel'?'TUNNEL INTERIOR · WORLD SPACE':'CUSTOM CAMERA · WORLD SPACE';
  presenceStatus.textContent='Presence paused. The research orbit camera is restored.';
  presenceStatus.dataset.state='idle';
  syncLinkState(false,'ORBIT VIEW RESTORED · PRESENCE PAUSED');
};


const sectionRange=meta.radius*0.999;
clipInput.min=String(-sectionRange);clipInput.max=String(sectionRange);clipInput.step='any';clipInput.value=String(meta.cellSize*0.17320508075688773);
clipValue.textContent=`+${format(Number(clipInput.value))} wu`;
clipInput.addEventListener('input',()=>{activeWallPreset=null;updateClip();syncLinkState();});
clipToggle.addEventListener('change',()=>{updateClip();syncLinkState();});
clipSide.addEventListener('change',()=>{updateClip();syncLinkState();});
updateClip();
const applyWallPreset=(thicknessCells)=>{
  const sign=Math.sign(Number(clipInput.value))||1;
  const outerRadius=meta.tunnelRadius+thicknessCells*meta.cellSize;
  const coordinate=Math.sqrt(Math.max(0,meta.radius**2-outerRadius**2));
  clipInput.value=String(sign*coordinate);
  activeWallPreset=String(thicknessCells);
  activeWallEnd=sign<0?'negative':'positive';
  updateClip();
  
  syncLinkState();
};
byId('wall-preset-15').addEventListener('click',()=>applyWallPreset(1.5));
byId('wall-preset-05').addEventListener('click',()=>applyWallPreset(0.5));
byId('wall-preset-01').addEventListener('click',()=>applyWallPreset(0.1));
modeSelect.addEventListener('change',()=>{
  viewport.setMode(modeSelect.value);updateModeLabel();
  syncLinkState();
});
samplesToggle.addEventListener('change',()=>{
  viewport.setSamples(samplesToggle.checked);
  syncLinkState();
});
probeToggle.addEventListener('change',()=>{
  clearProbePanel(probeToggle.checked
    ? 'Probe ready. Click a point on the visible cut plane, or load a link containing probe=Y,Z.'
    : 'Probe paused. Enable it to inspect a point on the cut plane.');
  syncLinkState();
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
  if(applyProbe(point)){
    syncLinkState();
  }
});
byId('view-outside').addEventListener('click',()=>{
  if(presenceActive)exitPresence();
  currentView='outside';viewport.outsideView();byId('camera-label').textContent='EXTERIOR ORBIT · WORLD SPACE';
  syncLinkState();
});
byId('view-tunnel').addEventListener('click',()=>{
  if(presenceActive)exitPresence();
  currentView='tunnel';viewport.tunnelView();clipToggle.checked=false;updateClip();byId('camera-label').textContent='TUNNEL INTERIOR · WORLD SPACE';
  syncLinkState();
});
presenceToggle.addEventListener('click',()=>{
  if(presenceActive)exitPresence();
  else{
    byId('camera-label').textContent='GRAVITY-RELATIVE FOLLOW CAMERA · PRESENCE';
    enterPresence();
  }
});
presenceReset.addEventListener('click',()=>{resetPresencePawn();if(presenceActive)canvas.focus();});
window.addEventListener('keydown',(event)=>{
  if(!presenceActive)return;
  if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||event.target instanceof HTMLButtonElement)return;
  if(event.code==='Escape'){event.preventDefault();exitPresence();return;}
  if(event.code==='KeyR'){event.preventDefault();resetPresencePawn();return;}
  if(['KeyW','KeyA','KeyS','KeyD'].includes(event.code)){
    event.preventDefault();
    presenceKeys.add(event.code);
  }
});
window.addEventListener('keyup',(event)=>presenceKeys.delete(event.code));
window.addEventListener('blur',()=>presenceKeys.clear());
canvas.addEventListener('pml:viewchange',()=>{
  if(presenceActive)return;
  currentView='custom';
  byId('camera-label').textContent='CUSTOM CAMERA · WORLD SPACE';
  syncLinkState();
});

status.textContent=stats.softwareRenderer?'WEBGL2 · SOFTWARE BACKEND':'WEBGL2 READY';status.previousElementSibling?.classList.add('ready');
state.textContent=`${meta.vertexResolution}³ FLOAT64 SAMPLES · ${stats.meshTriangles.toLocaleString()} TRIANGLES · ${(stats.gpuFieldBytes/1024).toFixed(0)} KiB GPU COPY · ${stats.softwareRenderer?'LOW-RES MODE':'FULL VIEW'}`;
sectionStats();
const restoreLinkProfile=()=>{
  if(initialLink.status==='invalid'){
    linkProfileStatus.dataset.state='error';
    linkProfileStatus.textContent='INVALID PML LINK · '+initialLink.errors.join(' ');
    syncLinkState(false,'DEFAULT VIEW · INVALID LINK IGNORED');
    linkProfileStatus.dataset.state='error';
    linkProfileStatus.textContent='INVALID PML LINK · '+initialLink.errors.join(' ');
    return;
  }
  if(initialLink.status==='applied'){
    const profile=initialLink.state;
    modeSelect.value=profile.mode;viewport.setMode(profile.mode);updateModeLabel();
    currentView=profile.view;
    if(currentView==='custom'&&profile.camera){
      viewport.setCameraState(profile.camera);byId('camera-label').textContent='CUSTOM CAMERA · WORLD SPACE';
    }else if(currentView==='tunnel'){
      viewport.tunnelView();byId('camera-label').textContent='TUNNEL INTERIOR · WORLD SPACE';
    }else{
      viewport.outsideView();byId('camera-label').textContent='EXTERIOR ORBIT · WORLD SPACE';
    }
    clipToggle.checked=profile.clipEnabled;
    clipSide.value=profile.side;
    if(profile.clipX!==null)clipInput.value=String(profile.clipX);
    activeWallPreset=profile.wallPreset;
    activeWallEnd=profile.end;
    samplesToggle.checked=profile.showSamples;
    updateClip();
    viewport.setSamples(profile.showSamples);
    if(profile.probeYZ){
      probeToggle.checked=true;
      probeToggle.disabled=false;
      applyProbe({x:Number(clipInput.value),y:profile.probeYZ[0],z:profile.probeYZ[1]});
    }
    syncLinkState(true,'RESTORED FROM LINK');
  }else{
    syncLinkState(false,'DEFAULT VIEW');
  }
};
restoreLinkProfile();
document.documentElement.dataset.viewerState='ready';
window.__planetViewer={
  buildId:BUILD_ID,
  buildBranch:document.documentElement.dataset.pmlBuildBranch||null,
  specimen,
  viewport,
  stats,
  getLinkState:currentLinkState,
  getShareUrl:()=>new URL(shareStateLink.href,location.href).href,
  getPawnState:()=>pawnState,
  enterPresence,
  exitPresence,
  resetPresencePawn,
};

};

if(isCaveMode)bootCaveViewer();
else bootPlanetViewer();
