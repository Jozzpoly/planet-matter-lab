// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCavePlanetSpecimen } from '../src/core/world/CavePlanetSpecimen.js';
import { createTrilinearWorldQuery } from '../src/core/world/createTrilinearWorldQuery.js';
import { createCaveWalker, stepCaveWalker, CAVE_WALKER_BODY } from '../src/core/world/CaveWalkingMotor.js';

const gravityFor=(radius)=>(point)=>{
  const distance=Math.hypot(point.x,point.y,point.z);
  if(distance<=1e-10)return {
    status:'resolved',sourceId:'uniform-sphere-reference',quality:'approximate',
    acceleration:[0,0,0],limitation:'Gravity is zero at the centre.',
  };
  const factor=distance<=radius?-9.81/radius:-9.81*radius*radius/(distance*distance*distance);
  return {
    status:'resolved',sourceId:'uniform-sphere-reference',quality:'approximate',
    acceleration:[point.x*factor,point.y*factor,point.z*factor],
    limitation:'Uniform-density spherical host approximation; removed cave mass is ignored.',
  };
};

const fixture=()=>{
  const specimen=createCavePlanetSpecimen({
    geometryProfile:'walkable-room-v1',
    halfExtent:12,
    cellResolution:62,
  });
  const query=createTrilinearWorldQuery({
    specimen,
    worldId:'CAVE-001-walker-test',
    worldRevision:specimen.metadata.specimenVersion,
    sampleGravity:gravityFor(specimen.metadata.planetRadius),
    sweptCapsuleMaxDepth:8,
    sweptCapsuleMaxQueries:256,
  });
  return {specimen,query,walker:createCaveWalker(specimen.metadata)};
};
const step=(walker,query,input={})=>stepCaveWalker(walker,query,input,1/60);

test('walker spawns as a finite capsule with certified initial chamber clearance',()=>{
  const {specimen,query,walker}=fixture();
  const up=walker.up;
  const shape=query.queryStaticShape({
    type:'capsule',
    radius:walker.radius,
    start:{
      x:walker.position[0]-up[0]*walker.halfSegmentLength,
      y:walker.position[1]-up[1]*walker.halfSegmentLength,
      z:walker.position[2]-up[2]*walker.halfSegmentLength,
    },
    end:{
      x:walker.position[0]+up[0]*walker.halfSegmentLength,
      y:walker.position[1]+up[1]*walker.halfSegmentLength,
      z:walker.position[2]+up[2]*walker.halfSegmentLength,
    },
  });
  assert.equal(shape.status,'clear');
  assert.equal(query.world.id,'CAVE-001-walker-test');
  assert.equal(walker.collisionAuthority,'approximate-stored-trilinear-reference');
  assert.equal(specimen.metadata.cellResolution,62);
});

test('gravity settles the capsule on the chamber floor without field-gradient alignment',()=>{
  const {query,walker:spawn}=fixture();
  let walker=spawn;
  for(let index=0;index<60;index+=1)walker=step(walker,query);
  assert.equal(walker.grounded,true);
  assert.equal(walker.collisionStatus,'grounded');
  assert.equal(walker.verticalSpeed,0);
  assert.deepEqual(walker.up,spawn.up);
  assert.ok(walker.position.every(Number.isFinite));
});

test('the walker moves tangentially across the room while retaining support',()=>{
  const {query,walker:spawn}=fixture();
  let walker=spawn;
  for(let index=0;index<60;index+=1)walker=step(walker,query);
  assert.equal(walker.grounded,true);
  const origin=[...walker.position];
  for(let index=0;index<24;index+=1)walker=step(walker,query,{forward:1});
  const travelled=walker.position.reduce((sum,value,axis)=>sum+(value-origin[axis])*spawn.forward[axis],0);
  assert.ok(travelled>0.35,'expected tangential motion, travelled '+travelled);
  assert.equal(walker.grounded,true);
});

test('a jump rises under swept clearance and returns to floor support',()=>{
  const {query,walker:spawn}=fixture();
  let walker=spawn;
  for(let index=0;index<60;index+=1)walker=step(walker,query);
  assert.equal(walker.grounded,true);
  walker=step(walker,query,{jump:true});
  assert.ok(walker.verticalSpeed>0);
  const jumpOrigin=[...walker.position];
  for(let index=0;index<120;index+=1)walker=step(walker,query);
  const heightGain=walker.position.reduce((sum,value,axis)=>sum+(value-jumpOrigin[axis])*spawn.up[axis],0);
  assert.ok(heightGain>-0.05);
  assert.equal(walker.grounded,true);
});

test('unresolved motion freezes the walker instead of treating uncertainty as free space',()=>{
  const {specimen,walker}=fixture();
  const query={
    world:{id:'test',revision:1},
    sampleGravity:()=>({status:'resolved',sourceId:'test-gravity',quality:'approximate',acceleration:[0,-9,0]}),
    querySweptCapsule:()=>({status:'unresolved',world:{id:'test',revision:1}}),
  };
  const next=stepCaveWalker(walker,query,{forward:1},1/60);
  assert.deepEqual(next.position,walker.position);
  assert.equal(next.collisionStatus,'unresolved-horizontal');
  assert.equal(next.grounded,false);
  assert.equal(specimen.metadata.specimenId,'CAVE-001');
});

test('a side-wall witness alone does not classify the walker as grounded',()=>{
  const {specimen,walker}=fixture();
  const wallOnly={
    world:{id:'test-wall',revision:1},
    sampleGravity:()=>({status:'resolved',sourceId:'test-gravity',quality:'approximate',acceleration:[0,-9,0]}),
    querySweptCapsule:({endCenter})=>({
      status:'blocked',
      world:{id:'test-wall',revision:1},
      witness:{fieldValue:-0.01,time:1,position:{x:endCenter.x,y:endCenter.y,z:endCenter.z}},
    }),
  };
  const next=stepCaveWalker(walker,wallOnly,{},1/60);
  assert.equal(next.grounded,false);
  assert.equal(next.collisionStatus,'blocked-without-support');
  assert.equal(specimen.metadata.specimenId,'CAVE-001');
});

test('a confirmed wall block clears horizontal velocity instead of accumulating push into the obstacle',()=>{
  const {walker:spawn}=fixture();
  const groundedWalker=Object.freeze({...spawn,grounded:true});
  const wall={
    world:{id:'test-wall',revision:1},
    sampleGravity:()=>({status:'resolved',sourceId:'test-gravity',quality:'approximate',acceleration:[0,-9,0]}),
    querySweptCapsule:({startCenter,endCenter})=>({
      status:'blocked',
      world:{id:'test-wall',revision:1},
      witness:{
        fieldValue:-0.01,
        time:1,
        position:{x:endCenter.x,y:endCenter.y,z:endCenter.z},
      },
    }),
  };
  const next=stepCaveWalker(groundedWalker,wall,{forward:1},1/60);
  assert.deepEqual(next.position,groundedWalker.position);
  assert.deepEqual(next.velocity,[0,0,0]);
  assert.equal(next.collisionStatus,'wall-blocked');
});

test('the motor consumes world queries and contains no direct grid access',()=>{
  assert.equal(stepCaveWalker.toString().includes('grid.values'),false);
  assert.equal(typeof CAVE_WALKER_BODY.supportProbeDistance,'number');
});
