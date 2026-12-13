import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createCaveWalkablePlanetTruth } from '../src/core/geometry/CaveWalkablePlanetTruth.js';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createCaveCameraPreset } from '../src/core/world/CaveCameraPresets.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';
import { createCavePlanetProjection } from '../src/core/world/CavePlanetProjection.js';

const length=v=>Math.hypot(...v);
const normalize=v=>v.map(x=>x/length(v));
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const scale=(v,s)=>v.map(x=>x*s);
const distance=(a,b)=>length(sub(a,b));
const point=v=>({x:v[0],y:v[1],z:v[2]});
const orientations=[[3,2,6],[1,0,0],[0,1,0],[0,0,-1],[-2,4,1],[1,-3,5]];

const assertRayCrossesActualOpening=(view,metadata)=>{
  const direction=normalize(metadata.entranceDirection);
  const ray=sub(view.target,view.position);
  const a=dot(ray,ray),b=2*dot(view.position,ray);
  const c=dot(view.position,view.position)-metadata.planetRadius**2;
  const discriminant=b*b-4*a*c;
  assert.ok(discriminant>=0,'camera sightline must intersect the planetary shell');
  const roots=[(-b-Math.sqrt(discriminant))/(2*a),(-b+Math.sqrt(discriminant))/(2*a)];
  const t=roots.find(value=>value>=0&&value<=1);
  assert.notEqual(t,undefined,'shell crossing must lie between camera and target');
  const crossing=add(view.position,scale(ray,t));
  const axial=dot(crossing,direction);
  const lateral=distance(crossing,scale(direction,axial));
  assert.ok(lateral<metadata.passageRadius*0.25, `sightline misses the actual bent aperture: ${lateral}`);
};

test('the legacy radial CAVE remains the default and is byte-for-byte identical to its explicit profile',()=>{
  const implicit=createCavePlanetSpecimen();
  const explicit=createCavePlanetSpecimen({geometryProfile:'radial-chamber-v0'});
  assert.equal(implicit.metadata.specimenVersion,1);
  assert.equal(implicit.metadata.geometryProfile,'radial-chamber-v0');
  assert.equal(implicit.metadata.truthId,'sphere-with-off-centre-cave-v0');
  assert.deepEqual(implicit.grid.values,explicit.grid.values);
  assert.equal(implicit.metadata.cellResolution,56);
  assert.equal(createTrilinearWorldQuery({specimen:implicit}).fieldContract.backendId,'CAVE-001-stored-trilinear-f64-v0');
  assert.throws(()=>createCavePlanetSpecimen({geometryProfile:'unregistered-profile'}),/Unsupported/);
});

test('the rounded room and bent entrance preserve one entry across six rotated placements',()=>{
  for(const radialDirection of orientations){
    const truth=createCaveWalkablePlanetTruth({radialDirection});
    const {radialDirection:radial,chamberCenter,passagePoints,entranceSurfaceCenter,entranceDirection}=truth.metadata;
    assert.ok(Math.abs(length(entranceSurfaceCenter)-truth.metadata.planetRadius)<1e-9);
    assert.ok(dot(entranceDirection,normalize(radial))<0.99999,'bent entrance must differ from the room radial axis');
    assert.ok(truth.sample(point(chamberCenter))>0,'room centre must be air');
    assert.ok(truth.sample(point(passagePoints[0]))>0);
    assert.ok(truth.sample(point(passagePoints[1]))>0);
    assert.ok(truth.sample(point(passagePoints[2]))>0,'passage end must be outside air');
    const floor=add(add(chamberCenter,scale(normalize(radial),-1.55)),
      add(scale(truth.metadata.tangentRight,0.071),scale(truth.metadata.tangentUp,0.113)));
    assert.ok(truth.sample(point(floor))>0,'room floor-side must remain air');
    assert.ok(truth.sample(point(add(chamberCenter,scale(normalize(radial),-1.82))))<0,'rock must remain below floor');
    assert.ok(truth.sample(point(scale(normalize(radial),-9)))<0,'opposite shell must remain solid');
    assert.ok(truth.sample(point(scale(normalize(radial),-10.5)))>0,'space beyond opposite shell must be air');
  }
});

test('the Inspect camera aims at the actual bent entrance and the room camera stays in sampled air',()=>{
  for(const radialDirection of orientations){
    const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-room-v1',radialDirection});
    const entrance=createCaveCameraPreset(specimen.metadata,'entrance');
    assert.ok(length(entrance.position)>specimen.metadata.planetRadius);
    assert.ok(length(entrance.target)<specimen.metadata.planetRadius);
    assertRayCrossesActualOpening(entrance,specimen.metadata);
    const exterior=createCaveCameraPreset(specimen.metadata,'exterior');
    assert.deepEqual(exterior.target,[0,0,0]);
    assert.ok(dot(normalize(exterior.position),normalize(specimen.metadata.entranceDirection))>0.94);
  }
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-room-v1'});
  const query=createTrilinearWorldQuery({specimen});
  const chamber=createCaveCameraPreset(specimen.metadata,'chamber');
  for(const p of [chamber.position,chamber.target]){
    assert.equal(query.samplePoint(point(p)).classification,'air');
  }
  const passage=specimen.metadata.passagePoints;
  assert.ok(distance(chamber.position,passage[1])>specimen.metadata.passageRadius);
});

test('stored trilinear room preserves both bends, a finite sampled clearance witness, and closed projection topology',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-room-v1'});
  const query=createTrilinearWorldQuery({specimen,worldRevision:2});
  assert.equal(specimen.metadata.specimenVersion,2);
  assert.equal(query.fieldContract.backendId,'CAVE-001-stored-trilinear-f64-walkable-room-v1');
  assert.ok(specimen.grid.values instanceof Float64Array);
  assert.equal(specimen.grid.sampler,undefined);
  const {passagePoints,radialDirection, chamberCenter, tangentRight,tangentUp, passageRadius}=specimen.metadata;
  const radial=normalize(radialDirection);
  assert.equal(query.samplePoint(point(chamberCenter)).classification,'air');
  const floor=add(add(chamberCenter,scale(radial,-1.25)),add(scale(tangentRight,0.071),scale(tangentUp,0.113)));
  assert.equal(query.samplePoint(point(floor)).classification,'air');
  assert.equal(query.samplePoint(point(add(chamberCenter,scale(radial,-1.7)))).classification,'solid');
  for(let segment=0;segment<2;segment++){
    const a=passagePoints[segment],b=passagePoints[segment+1];
    for(const t of [0.1,0.25,0.4,0.55,0.7,0.85,0.95]){
      const sample=query.samplePoint(point(add(a,scale(sub(b,a),t))));
      assert.equal(sample.classification,'air',`bent passage lost at segment ${segment}, t=${t}`);
      assert.ok(sample.field.value>0.04);
    }
  }
  const segment=sub(passagePoints[2],passagePoints[1]);
  const axis=normalize(segment), reference=Math.abs(axis[1])<0.9?[0,1,0]:[1,0,0];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const u=normalize(cross(axis,reference)),v=normalize(cross(axis,u));
  for(const t of [0.4,0.55,0.7]){
    const centre=add(passagePoints[1],scale(segment,t));
    for(let i=0;i<16;i++){
      const angle=2*Math.PI*i/16,dir=add(scale(u,Math.cos(angle)),scale(v,Math.sin(angle)));
      assert.equal(query.samplePoint(point(add(centre,scale(dir,passageRadius*0.75)))).classification,'air');
      assert.equal(query.samplePoint(point(add(centre,scale(dir,passageRadius*1.45)))).classification,'solid');
    }
  }
  const preview=createCavePlanetProjection(specimen);
  assert.equal(preview.authority,'disposable-projection-not-matter-authority');
  assert.equal(preview.topology.connectedComponentCount,1);
  assert.equal(preview.topology.eulerCharacteristic,2);
  assert.equal(preview.topology.boundaryEdgeCount,0);
  assert.equal(preview.topology.nonManifoldEdgeCount,0);
  assert.equal(preview.topology.degenerateFaceCount,0);
});

test('CAVE Inspect exposes the alternate profile as a shareable route without changing the product default',async()=>{
  const [viewer,html,manifest,build]=await Promise.all([
    readFile(new URL('../src/planetViewer.js',import.meta.url),'utf8'),
    readFile(new URL('../planet-viewer.html',import.meta.url),'utf8'),
    readFile(new URL('../pml-build.json',import.meta.url),'utf8'),
    readFile(new URL('../scripts/build.mjs',import.meta.url),'utf8'),
  ]);
  assert.match(viewer,/\['walkable-room-v1','walkable-planetary-ramp-v2'\]\.includes\(requestedCaveProfile\)/);
  assert.match(viewer,/createCavePlanetSpecimen\(isRoundedCaveMode\?\{geometryProfile:caveProfile,halfExtent:isPlanetaryRampMode\?13:12,cellResolution:isPlanetaryRampMode\?66:62\}:\{\}\)/);
  assert.match(viewer,/url\.searchParams\.set\('profile',caveProfile\)/);
  assert.ok(viewer.includes("isWalkableCaveMode&&manifest?.buildIds?.caveWalkable!=='PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL'"));
  assert.ok(viewer.includes("floorAir:offsetPoint(meta.chamberCenter,meta.radialDirection,-1.1)"));
  assert.ok(viewer.includes("belowFloor:offsetPoint(meta.chamberCenter,meta.radialDirection,-1.85)"));
  assert.match(html,/id="cave-profile-select"/);
  assert.match(html,/profile=walkable-room-v1/);
  const data=JSON.parse(manifest);
  assert.equal(data.buildIds.cave,'PML-CAVE-001-INSPECT-V0');
  assert.equal(data.buildIds.caveWalkable,'PML-CAVE-WALKABLE-ROOM-V1-EXPERIMENTAL');
  assert.equal(data.buildIds.caveRamp,'PML-CAVE-PLANETARY-RAMP-V2-EXPERIMENTAL');
  assert.ok(build.includes("await cp('pml-build.json', 'dist/pml-build.json');"));
});
