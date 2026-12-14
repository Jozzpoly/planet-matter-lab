// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyGravitySupport } from '../src/core/world/GravitySupportEvidence.js';

const world={id:'CAVE-001',revision:7};
const frame={up:[0,1,0]};
const normal=(slopeRadians,azimuthRadians=0)=>[
  Math.sin(slopeRadians)*Math.cos(azimuthRadians),
  Math.cos(slopeRadians),
  Math.sin(slopeRadians)*Math.sin(azimuthRadians),
];
const evidence=(normals,options={})=>({
  status:'available',
  value:options.value??0,
  world:options.world??world,
  oneSided:normals.map(value=>({normal:value})),
});

test('a flat boundary supports a gravity-aligned body',()=>{
  const result=classifyGravitySupport(evidence([normal(0)]),frame,world);
  assert.equal(result.status,'supported');
  assert.equal(result.supported,true);
  assert.equal(result.minimumUpAlignment,1);
  assert.equal(result.normalCount,1);
});

test('moderate slopes are supported but a wall and an over-steep slope are not',()=>{
  const walkable=classifyGravitySupport(evidence([normal(35*Math.PI/180)]),frame,world);
  const steep=classifyGravitySupport(evidence([normal(65*Math.PI/180)]),frame,world);
  const wall=classifyGravitySupport(evidence([normal(Math.PI/2)]),frame,world);
  assert.equal(walkable.status,'supported');
  assert.equal(steep.status,'not-supporting');
  assert.equal(wall.status,'not-supporting');
});

test('all one-sided normals must agree with gravity up; averaging cannot hide a wall edge',()=>{
  const floor=normal(0);
  const mildEdge=normal(7*Math.PI/180,Math.PI);
  const supported=classifyGravitySupport(evidence([floor,mildEdge]),frame,world);
  assert.equal(supported.status,'supported');
  const sharpEdge=normal(45*Math.PI/180,Math.PI);
  const ambiguous=classifyGravitySupport(evidence([normal(45*Math.PI/180),sharpEdge]),frame,world);
  assert.equal(ambiguous.status,'unresolved');
  assert.equal(ambiguous.reason,'incident-cell-normal-set-is-too-wide');
});

test('one opposing incident normal makes a multi-cell contact non-supporting',()=>{
  const result=classifyGravitySupport(evidence([normal(0),normal(70*Math.PI/180)]),frame,world);
  assert.equal(result.status,'not-supporting');
  assert.ok(result.minimumUpAlignment<Math.cos(50*Math.PI/180));
});

test('stale world revisions and non-boundary samples are unresolved',()=>{
  const stale=classifyGravitySupport(evidence([normal(0)],{world:{id:world.id,revision:6}}),frame,world);
  const interior=classifyGravitySupport(evidence([normal(0)],{value:0.02}),frame,world);
  assert.equal(stale.status,'unresolved');
  assert.equal(stale.reason,'normal-evidence-world-revision-mismatch');
  assert.equal(interior.status,'unresolved');
  assert.equal(interior.reason,'normal-evidence-is-not-at-the-field-boundary');
});

test('incomplete or degenerate normal evidence remains unresolved',()=>{
  const incomplete=classifyGravitySupport({status:'incomplete-neighborhood',world,reason:'edge-of-grid'},frame,world);
  const degenerate=classifyGravitySupport(evidence([null]),frame,world);
  assert.equal(incomplete.status,'unresolved');
  assert.equal(incomplete.reason,'edge-of-grid');
  assert.equal(degenerate.status,'unresolved');
  assert.equal(degenerate.reason,'one-or-more-incident-cell-normals-are-unavailable');
});

test('invalid frames, world identities, normals and thresholds are rejected',()=>{
  assert.throws(()=>classifyGravitySupport(evidence([normal(0)]),{up:[0,2,0]},world),/unit vector/);
  assert.throws(()=>classifyGravitySupport(evidence([normal(0)]),frame,{}),/world identity/);
  assert.throws(()=>classifyGravitySupport(evidence([normal(0)]),frame,world,{maximumSlopeRadians:Math.PI/2}),/\[0, PI\/2\)/);
  assert.throws(()=>classifyGravitySupport(evidence([normal(0)]),frame,world,{maximumNormalSpreadRadians:NaN}),/Maximum normal spread/);
});
