// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGravityAlignedCapsuleWalker,
  stepGravityAlignedCapsuleWalker,
} from '../src/core/world/GravityAlignedCapsuleMotor.js';

const world=Object.freeze({id:'gravity-motor-test-world',revision:1});
const clear=()=>({status:'clear',world,certificate:{strictPositiveLowerBound:true}});
const normalize=(vector)=>{
  const magnitude=Math.hypot(...vector);
  return vector.map((value)=>value/magnitude);
};
const makeQuery=(options={})=>{
  const motions=[];
  const field=options.field??((position)=>position.y-0.1);
  const query={
    world:options.world??world,
    sampleGravity:(position)=>options.gravity
      ? options.gravity(position)
      : ({status:'resolved',world:options.world??world,quality:'approximate',acceleration:[0,-9.81,0]}),
    queryStaticShape:()=>clear(),
    querySweptCapsule:(motion)=>{
      motions.push(motion);
      return options.sweep?options.sweep(motion):clear();
    },
    samplePoint:(position)=>({
      status:'resolved',
      world:options.world??world,
      classification:field(position)>=0?'air':'solid',
      field:{value:field(position)},
    }),
    sampleBoundaryNormalEvidence:(position)=>({
      status:'available',
      world:options.world??world,
      value:field(position),
      oneSided:(options.normals??(()=>[[0,1,0]]))(position).map((normal)=>({normal})),
    }),
  };
  return {query,motions};
};
const spawn=(query,options={})=>createGravityAlignedCapsuleWalker(query,{
  position:[0,1.01,0],
  forwardHint:[0,0,1],
  ...options,
});

test('translation and gravity-frame rotation are verified by the same swept capsule query',()=>{
  const {query,motions}=makeQuery({
    gravity:(position)=>({
      status:'resolved',world,quality:'approximate',
      acceleration:[0.1*position.z,-9.81,0],
    }),
  });
  const walker=spawn(query);
  const next=stepGravityAlignedCapsuleWalker(walker,query,{forward:1},1/60);
  assert.ok(next.position[2]>walker.position[2]);
  assert.ok(motions.length>=2,'movement and support sweeps should both be queried');
  assert.notDeepEqual(motions[0].upStart,motions[0].upEnd);
  assert.ok(Math.abs(Math.hypot(...next.frame.up)-1)<1e-10);
  assert.ok(Math.abs(next.frame.up[0])>0);
});

test('a foot witness with coherent upward normals grounds the capsule at the last clear pose',()=>{
  const {query}=makeQuery({
    sweep:(motion)=>{
      if(motion.endCenter.y<1){
        const time=Math.max(0,Math.min(1,
          (motion.startCenter.y-1)/(motion.startCenter.y-motion.endCenter.y)));
        return {
          status:'blocked',world,
          witness:{fieldValue:-0.01,time,position:{x:0,y:0.09,z:0}},
        };
      }
      return clear();
    },
  });
  const walker=spawn(query);
  const next=stepGravityAlignedCapsuleWalker(walker,query,{},1/60);
  assert.equal(next.grounded,true);
  assert.equal(next.collisionStatus,'grounded');
  assert.ok(next.position[1]>=1.06-1e-3,'the capsule must retain the configured 6 cm collision skin');
  assert.ok(next.position[1]<=walker.position[1]);
});

test('a side-wall witness cannot be mistaken for foot support',()=>{
  const {query}=makeQuery({
    sweep:(motion)=>{
      if(motion.endCenter.y<1){
        const time=Math.max(0,Math.min(1,
          (motion.startCenter.y-1)/(motion.startCenter.y-motion.endCenter.y)));
        const centerY=motion.startCenter.y+(motion.endCenter.y-motion.startCenter.y)*time;
        return {
          status:'blocked',world,
          witness:{fieldValue:-0.01,time,position:{x:0.3,y:centerY,z:0}},
        };
      }
      return clear();
    },
  });
  const next=stepGravityAlignedCapsuleWalker(spawn(query),query,{},1/60);
  assert.equal(next.grounded,false);
  assert.equal(next.collisionStatus,'not-supporting-surface');
});

test('ambiguous one-sided normals keep contact unresolved',()=>{
  const {query}=makeQuery({
    sweep:(motion)=>{
      if(motion.endCenter.y<1){
        const time=Math.max(0,Math.min(1,
          (motion.startCenter.y-1)/(motion.startCenter.y-motion.endCenter.y)));
        return {
          status:'blocked',world,
          witness:{fieldValue:-0.01,time,position:{x:0,y:0.09,z:0}},
        };
      }
      return clear();
    },
    normals:()=>[
      normalize([Math.sin(Math.PI/4),Math.cos(Math.PI/4),0]),
      normalize([-Math.sin(Math.PI/4),Math.cos(Math.PI/4),0]),
    ],
  });
  const next=stepGravityAlignedCapsuleWalker(spawn(query),query,{},1/60);
  assert.equal(next.grounded,false);
  assert.equal(next.collisionStatus,'unresolved-support-evidence');
});

test('the collision skin preserves clear starting distance across repeated supported walking steps',()=>{
  const {query}=makeQuery({
    sweep:(motion)=>{
      if(motion.endCenter.y<1){
        const time=Math.max(0,Math.min(1,
          (motion.startCenter.y-1)/(motion.startCenter.y-motion.endCenter.y)));
        return {
          status:'blocked',world,
          witness:{fieldValue:-0.01,time,position:{x:0,y:0.09,z:0}},
        };
      }
      return clear();
    },
  });
  let walker=spawn(query);
  for(let index=0;index<12;index++){
    walker=stepGravityAlignedCapsuleWalker(walker,query,{forward:1},1/60);
    assert.equal(walker.grounded,true);
    assert.ok(walker.position[1]>=1.06-1e-3,'skin was lost at step '+index);
  }
  assert.ok(walker.position[2]>0,'the walker should continue moving tangentially');
});

test('an unresolved swept motion freezes position instead of treating uncertainty as free space',()=>{
  const {query}=makeQuery({sweep:()=>({status:'unresolved',world,reason:'query-budget-exhausted'})});
  const walker=spawn(query);
  const next=stepGravityAlignedCapsuleWalker(walker,query,{forward:1},1/60);
  assert.equal(next.collisionStatus,'unresolved-motion');
  assert.deepEqual(next.position,walker.position);
});

test('gravity evidence from a different world revision is rejected',()=>{
  let stale=false;
  const {query}=makeQuery({
    gravity:()=>({
      status:'resolved',
      world:stale?{id:world.id,revision:world.revision+1}:world,
      quality:'approximate',
      acceleration:[0,-9.81,0],
    }),
  });
  const walker=spawn(query);
  stale=true;
  const next=stepGravityAlignedCapsuleWalker(walker,query,{},1/60);
  assert.equal(next.collisionStatus,'unresolved-gravity');
  assert.deepEqual(next.position,walker.position);
});

test('an instantaneous antipodal gravity flip is unresolved rather than assigned an arbitrary turn',()=>{
  let flipped=false;
  const {query}=makeQuery({
    gravity:()=>({
      status:'resolved',world,quality:'approximate',
      acceleration:flipped?[0,9.81,0]:[0,-9.81,0],
    }),
  });
  const walker=spawn(query);
  flipped=true;
  const next=stepGravityAlignedCapsuleWalker(walker,query,{},1/60);
  assert.equal(next.collisionStatus,'unresolved-gravity-frame');
  assert.deepEqual(next.position,walker.position);
});

test('spawn requires a certified clear finite capsule pose',()=>{
  const {query}=makeQuery();
  query.queryStaticShape=()=>({status:'penetrating',world});
  assert.throws(()=>spawn(query),/not certified clear/);
});
