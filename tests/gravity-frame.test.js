// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGravityFrame, transportGravityFrame } from '../src/core/world/GravityFrame.js';

const dot=(a,b)=>a.reduce((sum,value,index)=>sum+value*b[index],0);
const cross=(a,b)=>[
  a[1]*b[2]-a[2]*b[1],
  a[2]*b[0]-a[0]*b[2],
  a[0]*b[1]-a[1]*b[0],
];
const length=v=>Math.hypot(...v);
const angle=(a,b)=>Math.atan2(length(cross(a,b)),Math.max(-1,Math.min(1,dot(a,b))));
const gravityForUp=up=>up.map(value=>-9.81*value);
const assertOrthonormal=frame=>{
  assert.ok(Math.abs(length(frame.right)-1)<1e-10);
  assert.ok(Math.abs(length(frame.up)-1)<1e-10);
  assert.ok(Math.abs(length(frame.forward)-1)<1e-10);
  assert.ok(Math.abs(dot(frame.right,frame.up))<1e-10);
  assert.ok(Math.abs(dot(frame.right,frame.forward))<1e-10);
  assert.ok(Math.abs(dot(frame.up,frame.forward))<1e-10);
  assert.ok(dot(cross(frame.up,frame.forward),frame.right)>1-1e-10);
};

test('gravity defines up and the heading hint only defines tangent yaw',()=>{
  const result=createGravityFrame([0,-9.81,0],[0,0,1]);
  assert.equal(result.status,'resolved');
  assert.deepEqual(result.frame.up,[0,1,0]);
  assert.deepEqual(result.frame.forward,[0,0,1]);
  assert.deepEqual(result.frame.right,[1,0,0]);
  assertOrthonormal(result.frame);
});

test('zero or near-zero gravity does not invent a global up axis',()=>{
  for(const acceleration of [[0,0,0],[1e-12,0,0]]){
    const result=createGravityFrame(acceleration,[1,0,0]);
    assert.equal(result.status,'unresolved');
    assert.equal(result.reason,'gravity-magnitude-too-small');
    assert.equal(result.frame,null);
  }
});

test('a heading parallel to gravity is unresolved instead of falling back to world axes',()=>{
  const result=createGravityFrame([0,-1,0],[0,1,0]);
  assert.equal(result.status,'unresolved');
  assert.equal(result.reason,'forward-hint-has-no-gravity-tangent-component');
});

test('minimal transport preserves orthonormality and rotates only as much as gravity direction changes',()=>{
  let result=createGravityFrame([0,-9.81,0],[0,0,1]);
  const initial=result.frame;
  const steps=64;
  for(let index=1;index<=steps;index++){
    const theta=(Math.PI/2)*index/steps;
    const up=[Math.sin(theta),Math.cos(theta),0];
    result=transportGravityFrame(result.frame,gravityForUp(up));
    assert.equal(result.status,'resolved');
    assert.ok(Math.abs(result.rotationAngleRadians-Math.PI/(2*steps))<1e-10);
    assertOrthonormal(result.frame);
  }
  assert.ok(angle(initial.up,result.frame.up)>Math.PI/2-1e-10);
  assert.ok(Math.abs(dot(result.frame.forward,result.frame.up))<1e-10);
});

test('incremental transport crosses the far side of a planet while a one-step antipodal jump stays unresolved',()=>{
  const initial=createGravityFrame([0,-9.81,0],[0,0,1]);
  const direct=transportGravityFrame(initial.frame,[0,9.81,0]);
  assert.equal(direct.status,'unresolved');
  let result=initial;
  for(let index=1;index<=180;index++){
    const theta=Math.PI*index/180;
    const up=[Math.sin(theta),Math.cos(theta),0];
    result=transportGravityFrame(result.frame,gravityForUp(up));
    assert.equal(result.status,'resolved');
    assertOrthonormal(result.frame);
  }
  assert.ok(angle(result.frame.up,[0,-1,0])<1e-10);
  assert.ok(angle(result.frame.forward,initial.frame.forward)<1e-10);
});

test('parallel transport around a spherical triangle reveals geometric holonomy',()=>{
  // Three quarter-circle arcs enclose a spherical triangle with three right
  // angles. Its spherical excess is PI/2, so the transported heading rotates
  // by 90 degrees even though the final gravity direction equals the initial.
  let result=createGravityFrame(gravityForUp([0,0,1]),[1,0,0]);
  const startForward=[...result.frame.forward];
  for(const up of [[1,0,0],[0,1,0],[0,0,1]]){
    result=transportGravityFrame(result.frame,gravityForUp(up));
    assert.equal(result.status,'resolved');
    assertOrthonormal(result.frame);
  }
  assert.ok(angle(startForward,result.frame.forward)>Math.PI/2-1e-10);
  assert.ok(angle(startForward,result.frame.forward)<Math.PI/2+1e-10);
  assert.ok(angle(result.frame.up,[0,0,1])<1e-10);
});

test('an antipodal gravity flip remains unresolved because its half-turn axis is not unique',()=>{
  const initial=createGravityFrame([0,-9.81,0],[0,0,1]);
  const result=transportGravityFrame(initial.frame,[0,9.81,0]);
  assert.equal(result.status,'unresolved');
  assert.equal(result.reason,'antipodal-gravity-direction-has-no-unique-transport-axis');
  assert.equal(result.frame,null);
  assert.deepEqual(initial.frame.up,[0,1,0]);
});

test('transport is deterministic and rejects malformed frames',()=>{
  const initial=createGravityFrame([1,-2,3],[0,0,1]);
  const a=transportGravityFrame(initial.frame,[-2,-1,4]);
  const b=transportGravityFrame(initial.frame,[-2,-1,4]);
  assert.deepEqual(a,b);
  assertOrthonormal(a.frame);
  assert.throws(()=>transportGravityFrame({...initial.frame,right:[0,0,0]},[-2,-1,4]),/right-handed/);
});
