// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createCaveWalkablePlanetTruth } from '../src/core/geometry/CaveWalkablePlanetTruth.js';
import { createCaveWalker, CAVE_WALKER_BODY } from '../src/core/world/CaveWalkingMotor.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';
import { createGravityFrame, transportGravityFrame } from '../src/core/world/GravityFrame.js';
import { createGravityAlignedCapsuleWalker, stepGravityAlignedCapsuleWalker } from '../src/core/world/GravityAlignedCapsuleMotor.js';

const add=(a,b)=>a.map((value,index)=>value+b[index]);
const subtract=(a,b)=>a.map((value,index)=>value-b[index]);
const scale=(v,s)=>v.map(value=>value*s);
const dot=(a,b)=>a.reduce((sum,value,index)=>sum+value*b[index],0);
const length=v=>Math.hypot(...v);
const normalize=v=>scale(v,1/length(v));
const point=v=>({x:v[0],y:v[1],z:v[2]});
const distance=(a,b)=>length(subtract(a,b));
const floorClearance=CAVE_WALKER_BODY.spawnClearance;

const createFrame=(points,index,metadata)=>{
  const previous=points[Math.max(0,index-1)];
  const next=points[Math.min(points.length-1,index+1)];
  const tangent=index===0
    ? normalize(metadata.tangentUp)
    : index===points.length-1
      ? normalize(subtract(scale(metadata.tangentUp,Math.cos(metadata.passageSweepAngle)),
        scale(metadata.radialDirection,Math.sin(metadata.passageSweepAngle))))
      : normalize(subtract(next,previous));
  const radial=normalize(points[index]);
  const up=normalize(subtract(radial,scale(tangent,dot(radial,tangent))));
  return {center:points[index],tangent,radial,up};
};
const createBodyPose=(frame,passageRadius)=>{
  const halfHeight=CAVE_WALKER_BODY.halfSegmentLength+CAVE_WALKER_BODY.radius;
  const centreOffset=halfHeight-passageRadius+floorClearance;
  return {center:add(frame.center,scale(frame.up,centreOffset)),up:frame.up};
};
const gravityFor=radius=>position=>{
  const distance=Math.hypot(position.x,position.y,position.z);
  if(distance<=1e-10)return {status:'resolved',sourceId:'uniform-sphere-reference',quality:'approximate',acceleration:[0,0,0]};
  const factor=distance<=radius?-9.81/radius:-9.81*radius*radius/(distance*distance*distance);
  return {status:'resolved',sourceId:'uniform-sphere-reference',quality:'approximate',
    acceleration:[position.x*factor,position.y*factor,position.z*factor]};
};

test('planetary-ascent-v2 preserves the old default and keeps its ascent separate from the room walker',()=>{
  const baseline=createCavePlanetSpecimen();
  const oldRoom=createCavePlanetSpecimen({geometryProfile:'walkable-room-v1'});
  const ascent=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  assert.equal(baseline.metadata.geometryProfile,'radial-chamber-v0');
  assert.equal(oldRoom.metadata.geometryProfile,'walkable-room-v1');
  assert.equal(ascent.metadata.geometryProfile,'walkable-planetary-ramp-v2');
  assert.equal(ascent.metadata.specimenVersion,3);
  assert.equal(ascent.metadata.passagePathProfile,'planetary-ascent-v2');
  assert.equal(ascent.metadata.passagePoints.length,65);
  assert.equal(ascent.metadata.passageRadius,1.15);
  assert.equal(ascent.metadata.halfExtent,13);
  assert.equal(ascent.metadata.cellResolution,67);
  assert.equal(oldRoom.metadata.passageRadius,0.5);
  assert.throws(()=>createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2',halfExtent:12.8,offsetFractions:[0,0.49,0]}),/translated/);
});

test('the ramp leaves the chamber floor tangentially and has a bounded planetary ascent grade',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  const {metadata}=specimen;
  const points=metadata.passagePoints;
  const radial=normalize(metadata.radialDirection);
  const floorLocalOffset=-(metadata.chamberHalfExtents[2]+metadata.chamberCornerRadius);
  const expectedStartRadius=length(metadata.chamberCenter)+floorLocalOffset+metadata.passageRadius;
  assert.ok(Math.abs(length(points[0])-expectedStartRadius)<1e-9);
  assert.ok(distance(points[0],scale(radial,expectedStartRadius))<1e-8);
  const firstStep=normalize(subtract(points[1],points[0]));
  assert.ok(Math.abs(dot(firstStep,radial))<0.03,'initial passage direction should be tangent to the chamber floor');
  const endRadius=length(points.at(-1));
  assert.ok(endRadius>metadata.planetRadius+metadata.passageRadius);
  assert.ok(Math.abs(length(metadata.entranceSurfaceCenter)-metadata.planetRadius)<1e-8);
  assert.ok(dot(normalize(metadata.entranceDirection),radial)<-0.9,'the exit should emerge on the far side after the long ascent');
  assert.ok(metadata.passageMaximumGradeRadians<Math.PI/12);
  assert.ok(metadata.passagePathLength>20&&metadata.passagePathLength<30,'only the underground centreline length counts as the passage');

  const firstWalker=createCaveWalker(metadata);
  const firstFrame=createFrame(points,0,metadata);
  const firstPose=createBodyPose(firstFrame,metadata.passageRadius);
  assert.ok(distance(firstPose.center,firstWalker.position)<1e-7,'passage floor and room spawn must be position-continuous');
});

test('planetary ascent keeps its floor-tangent launch and far-side exit under six world orientations',()=>{
  const orientations=[[3,2,6],[1,0,0],[0,1,0],[0,0,-1],[-2,4,1],[1,-3,5]];
  for(const radialDirection of orientations){
    const truth=createCaveWalkablePlanetTruth({
      radialDirection,passagePathProfile:'planetary-ascent-v2',
      passageRadius:1.15,unionBlend:0.08,
    });
    const points=truth.metadata.passagePoints;
    const radial=normalize(truth.metadata.radialDirection);
    const firstStep=normalize(subtract(points[1],points[0]));
    assert.ok(Math.abs(dot(firstStep,radial))<0.03);
    let previousRadius=0;
    for(const sample of points){
      const radius=length(sample);
      assert.ok(radius>previousRadius,'ascent radius must increase monotonically');
      previousRadius=radius;
    }
    assert.ok(dot(normalize(truth.metadata.entranceDirection),radial)<-0.9);
    assert.ok(truth.metadata.passageMaximumGradeRadians<Math.PI/12);
  }
});

test('gravity frame transports continuously from the chamber across the planetary ascent',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  const {metadata}=specimen;
  const gravity=gravityFor(metadata.planetRadius);
  const points=metadata.passagePoints;
  const firstGravity=gravity(point(points[0]));
  let result=createGravityFrame(firstGravity.acceleration,metadata.tangentUp);
  assert.equal(result.status,'resolved');
  let maximumTurn=0;
  for(let index=1;index<points.length;index++){
    const nextGravity=gravity(point(points[index]));
    const next=transportGravityFrame(result.frame,nextGravity.acceleration);
    assert.equal(next.status,'resolved','gravity frame must not flip at passage sample '+index);
    maximumTurn=Math.max(maximumTurn,next.rotationAngleRadians);
    assert.ok(Math.abs(length(next.frame.up)-1)<1e-10);
    assert.ok(Math.abs(dot(next.frame.up,next.frame.forward))<1e-10);
    assert.ok(dot(next.frame.up,normalize(points[index]))>1-1e-10);
    result=next;
  }
  assert.ok(maximumTurn<0.1,'per-step gravity rotation must stay small along the authored route');
});

test('the gravity-aligned capsule stays supported while walking on the stored CAVE floor',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  const query=createTrilinearWorldQuery({
    specimen,
    worldId:'CAVE-001-planetary-ramp-motor-integration',
    worldRevision:specimen.metadata.specimenVersion,
    sampleGravity:gravityFor(specimen.metadata.planetRadius),
    sweptCapsuleMaxDepth:8,
    sweptCapsuleMaxQueries:256,
    staticShapeMaxDepth:10,
    staticShapeMaxVisitedSubboxes:16384,
  });
  const radial=normalize(specimen.metadata.radialDirection);
  const floorOffset=-(specimen.metadata.chamberHalfExtents[2]+specimen.metadata.chamberCornerRadius);
  const storedFieldStandOff=0.06;
  const position=add(specimen.metadata.chamberCenter,scale(
    radial,
    floorOffset+CAVE_WALKER_BODY.halfSegmentLength+CAVE_WALKER_BODY.radius+storedFieldStandOff,
  ));
  let walker=createGravityAlignedCapsuleWalker(query,{
    position,
    forwardHint:specimen.metadata.tangentUp,
  });
  const initialPosition=[...walker.position];
  const initialUp=[...walker.frame.up];
  let maximumFrameTurn=0;
  for(let index=0;index<12;index++){
    walker=stepGravityAlignedCapsuleWalker(walker,query,{forward:1},1/60,{supportProbeDistance:0.5});
    assert.equal(walker.grounded,true,'support should remain valid at fixed step '+index);
    assert.equal(walker.collisionStatus,'grounded');
    assert.ok(walker.position.every(Number.isFinite));
    const turn=Math.acos(Math.max(-1,Math.min(1,dot(initialUp,walker.frame.up))));
    maximumFrameTurn=Math.max(maximumFrameTurn,turn);
  }
  assert.ok(distance(walker.position,initialPosition)>0.30,'the capsule should make actual tangential progress');
  assert.ok(maximumFrameTurn>0,'the local gravity frame should respond to changing world position');
  assert.equal(walker.world.id,query.world.id);
  assert.equal(walker.world.revision,query.world.revision);
});

test('the passage-axis derivative is unresolved rather than fabricated',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  const axis=specimen.metadata.passagePoints[22];
  const result=specimen.analyticTruth.sampleDetailed(point(axis));
  assert.ok(result.value>0,'the centreline lies in cave air');
  assert.equal(result.gradientStatus,'unresolved-passage-axis');
  assert.equal(result.gradient,null);
});

test('the accelerated passage sampler agrees with brute-force polyline distance away from the chamber',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  const {metadata,analyticTruth}=specimen;
  const points=metadata.passagePoints;
  const segments=[11,19,27,34,38];
  for(const index of segments){
    const a=points[index],b=points[index+1];
    const tangent=normalize(subtract(b,a));
    const reference=Math.abs(tangent[1])<0.9?[0,1,0]:[1,0,0];
    const side=normalize([
      tangent[1]*reference[2]-tangent[2]*reference[1],
      tangent[2]*reference[0]-tangent[0]*reference[2],
      tangent[0]*reference[1]-tangent[1]*reference[0],
    ]);
    const probe=add(a.map((value,axis)=>(value+b[axis])*0.5),scale(side,0.37));
    let nearest=Infinity;
    for(let segment=0;segment<points.length-1;segment++){
      const start=points[segment],end=points[segment+1];
      const direction=subtract(end,start);
      const amount=Math.max(0,Math.min(1,dot(subtract(probe,start),direction)/dot(direction,direction)));
      const closest=add(start,scale(direction,amount));
      nearest=Math.min(nearest,distance(probe,closest));
    }
    const expected=metadata.passageRadius-nearest;
    const actual=analyticTruth.sample(point(probe));
    assert.ok(Math.abs(actual-expected)<1e-8,
      'accelerated polyline field differs from brute-force segment distance at segment '+index);
  }
});

test('stored trilinear field certifies finite capsule clearance at distributed points along the ramp',()=>{
  const specimen=createCavePlanetSpecimen({geometryProfile:'walkable-planetary-ramp-v2'});
  const query=createTrilinearWorldQuery({
    specimen,worldId:'CAVE-001-planetary-ramp-test',worldRevision:specimen.metadata.specimenVersion,
    sampleGravity:gravityFor(specimen.metadata.planetRadius),sweptCapsuleMaxDepth:8,sweptCapsuleMaxQueries:256,
  });
  const points=specimen.metadata.passagePoints;
  const radius=specimen.metadata.passageRadius;
  const sampleIndices=Array.from({length:17},(_,index)=>Math.round(index*(points.length-1)/16));
  for(const index of sampleIndices){
    const frame=createFrame(points,index,specimen.metadata);
    const pose=createBodyPose(frame,radius);
    const shape=query.queryStaticShape({
      type:'capsule',radius:CAVE_WALKER_BODY.radius,
      start:point(subtract(pose.center,scale(pose.up,CAVE_WALKER_BODY.halfSegmentLength))),
      end:point(add(pose.center,scale(pose.up,CAVE_WALKER_BODY.halfSegmentLength))),
    });
    assert.equal(shape.status,'clear','finite capsule must have certified room at path sample '+index);
    assert.equal(shape.world.id,query.world.id);
    assert.equal(shape.world.revision,query.world.revision);
  }
  assert.equal(query.samplePoint(point(points[0])).classification,'air');
  assert.equal(query.samplePoint(point(points.at(-1))).classification,'air');
});
