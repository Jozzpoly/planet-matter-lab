// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toGravityAlignedMotorInput,
  toGravityAlignedViewportPawn,
} from '../src/render/GravityAlignedPawnAdapter.js';

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[
  a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],
];
const normalize=(v)=>{const n=Math.hypot(...v);return v.map((x)=>x/n);};
const project=(v,n)=>{const d=dot(v,n);return v.map((x,i)=>x-n[i]*d);};
const camera=(forward,up)=>({forward:normalize(forward),right:normalize(cross(normalize(forward),normalize(up)))});
const makeWalker=({up=[0,1,0],forward=[0,0,1],grounded=false,supportNormal=null}={})=>{
  const u=normalize(up),f=normalize(project(forward,u)),r=normalize(cross(u,f));
  return Object.freeze({position:Object.freeze([2,3,4]),velocity:Object.freeze([0,0,0]),radius:.22,
    halfSegmentLength:.68,frame:Object.freeze({up:Object.freeze(u),forward:Object.freeze(f),right:Object.freeze(r)}),
    grounded,supportNormal:supportNormal?Object.freeze(normalize(supportNormal)):null,
    world:Object.freeze({id:'test-world',revision:7})});
};

test('renderer projection is one-way, minimal, immutable and clears on null',()=>{
  const walker=makeWalker(),pawn=toGravityAlignedViewportPawn(walker);
  assert.deepEqual(Object.keys(pawn).sort(),['forward','halfSegmentLength','position','radius','up']);
  assert.strictEqual(pawn.position,walker.position);assert.strictEqual(pawn.up,walker.frame.up);
  assert.strictEqual(pawn.forward,walker.frame.forward);assert.equal(Object.hasOwn(pawn,'frame'),false);
  assert.equal(Object.isFrozen(pawn),true);assert.equal(toGravityAlignedViewportPawn(null),null);
});

test('camera-relative forward and screen-right preserve actual viewport handedness over a full yaw sweep',()=>{
  const walker=makeWalker();
  for(let yaw=-Math.PI;yaw<=Math.PI+1e-12;yaw+=.13){
    const view=camera([Math.sin(yaw),0,Math.cos(yaw)],walker.frame.up);
    const w=toGravityAlignedMotorInput(walker,view,{forward:1});
    const d=toGravityAlignedMotorInput(walker,view,{strafe:1});
    assert.ok(Math.abs(w.forward-Math.cos(yaw))<1e-12);
    assert.ok(Math.abs(w.strafe-Math.sin(yaw))<1e-12);
    assert.ok(Math.abs(d.forward-Math.sin(yaw))<1e-12);
    assert.ok(Math.abs(d.strafe+Math.cos(yaw))<1e-12);
  }
  assert.deepEqual(walker.frame.forward,[0,0,1]);
});

test('camera pitch is removed before locomotion heading is calculated',()=>{
  const walker=makeWalker(),yaw=.41,pitch=.8;
  const pitched=camera([Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],walker.frame.up);
  const level=camera([Math.sin(yaw),0,Math.cos(yaw)],walker.frame.up);
  const a=toGravityAlignedMotorInput(walker,pitched,{forward:1});
  const b=toGravityAlignedMotorInput(walker,level,{forward:1});
  assert.ok(Math.abs(a.forward-b.forward)<1e-12);
  assert.ok(Math.abs(a.strafe-b.strafe)<1e-12);
});

test('grounded mapping follows the same support tangent as the motor without global-up assumptions',()=>{
  const up=normalize([1,2,3]),forward=normalize(project([2,-1,0],up));
  const slope=Math.PI/6, support=normalize([
    up[0]*Math.cos(slope)+forward[0]*Math.sin(slope),
    up[1]*Math.cos(slope)+forward[1]*Math.sin(slope),
    up[2]*Math.cos(slope)+forward[2]*Math.sin(slope),
  ]);
  const walker=makeWalker({up,forward,grounded:true,supportNormal:support});
  const view=camera(walker.frame.forward,up);
  const w=toGravityAlignedMotorInput(walker,view,{forward:1});
  const d=toGravityAlignedMotorInput(walker,view,{strafe:1});
  const motorForward=normalize(project(walker.frame.forward,support));
  const motorRight=normalize(cross(support,motorForward));
  assert.ok(Math.abs(w.forward-1)<1e-12);assert.ok(Math.abs(w.strafe)<1e-12);
  assert.ok(Math.abs(d.forward)<1e-12);assert.ok(Math.abs(d.strafe+1)<1e-12);
  assert.ok(Math.abs(dot(motorRight,support))<1e-12);
});

test('camera-relative diagonal is normalized before projection and reconstructs the intended direction',()=>{
  const walker=makeWalker(),yaw=Math.PI/6;
  const view=camera([Math.sin(yaw),0,Math.cos(yaw)],walker.frame.up);
  const input=toGravityAlignedMotorInput(walker,view,{forward:1,strafe:1,jump:true});
  assert.ok(Math.max(Math.abs(input.forward),Math.abs(input.strafe))<=1);
  assert.ok(Math.abs(Math.hypot(input.forward,input.strafe)-1)<1e-12);
  const reconstructed=walker.frame.forward.map((x,i)=>x*input.forward+walker.frame.right[i]*input.strafe);
  const wanted=normalize(view.forward.map((x,i)=>x+view.right[i]));
  assert.ok(Math.hypot(...reconstructed.map((x,i)=>x-wanted[i]))<1e-12);
  assert.equal(input.jump,true);
});

test('malformed vectors, missing camera basis and non-finite controls fail explicitly',()=>{
  const walker=makeWalker(),view=camera([0,0,1],walker.frame.up);
  assert.throws(()=>toGravityAlignedMotorInput(walker,{forward:[0,0],right:[1,0,0]},{forward:1}),/three finite components/);
  assert.throws(()=>toGravityAlignedMotorInput(walker,view,{strafe:Infinity}),/must be finite/);
  assert.throws(()=>toGravityAlignedViewportPawn({...walker,position:[0,NaN,0]}),/three finite components/);
});
