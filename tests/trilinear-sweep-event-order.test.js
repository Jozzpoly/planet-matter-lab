// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTrilinearSweepEventOrder } from '../src/core/surface/trilinearSweepEventOrder.js';

const R2=[
  0.25759640929399075,-1.1402650538355545,4.233713500589148,0.010830247886802357,
  0.18094521403421363,0.02582562116104001,-0.07535467471055265,-7.520104606340561,
];
const AXES=['x','y','z'];
const CORNER_COORDS=[[0,0,0],[0,1,0],[1,1,0],[1,0,0],[0,0,1],[0,1,1],[1,1,1],[1,0,1]];
const COORD_INDEX=new Map(CORNER_COORDS.map((coord,index)=>[coord.join(''),index]));
const PERMUTATIONS=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const mapNewToOld=(coord,permutation,flips)=>{
 const old=[0,0,0];
 for(let axis=0;axis<3;axis++)old[permutation[axis]]=flips[axis]?1-coord[axis]:coord[axis];
 return old;
};
const transformValues=(values,permutation,flips)=>CORNER_COORDS.map(coord=>
 values[COORD_INDEX.get(mapNewToOld(coord,permutation,flips).join(''))]);
const asRational=value=>({
 numerator:BigInt(value.numerator),denominator:BigInt(value.denominator),
});
const compareRational=(left,right)=>{
 const difference=left.numerator*right.denominator-right.numerator*left.denominator;
 return difference<0n?-1:difference>0n?1:0;
};
const rootBounds=root=>root.kind==='rational'
 ?[asRational(root.value),asRational(root.value)]
 :[asRational(root.lower),asRational(root.upper)];
const rootValue=root=>{
 const [lower,upper]=rootBounds(root);
 return (Number(lower.numerator)/Number(lower.denominator)
  +Number(upper.numerator)/Number(upper.denominator))/2;
};
const assertOrderedDisjointIntervals=events=>{
 for(let index=1;index<events.length;index++){
  const previous=rootBounds(events[index-1].root);
  const next=rootBounds(events[index].root);
  assert.ok(compareRational(previous[1],next[0])<=0,
   'event isolating intervals overlap at index '+index);
 }
};
const eventSignature=result=>result.orderedEvents.map(event=>[
 event.domainClass,[...event.kinds].sort().join('+'),
]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const assertDeterminantIsolatorsExcludeEdgeEvents=result=>{
 for(let rootIndex=0;rootIndex<result.determinantRoots.length;rootIndex++){
  const entry=result.determinantRoots[rootIndex];
  if(entry.root.kind!=='irrational')continue;
  const [lower,upper]=rootBounds(entry.root);
  for(const edge of result.edgeEvents){
   const value=asRational(edge.root.value);
   assert.ok(compareRational(upper,value)<=0||compareRational(lower,value)>=0,
    'determinant root '+rootIndex+' isolator overlaps rational edge '+edge.corner);
  }
  if(entry.domainClass==='interior'||entry.domainClass==='boundary-start'||entry.domainClass==='boundary-end'){
   const published=result.orderedEvents.find(event=>
    event.sources.some(source=>source.kind==='q-root'&&source.index===rootIndex));
   assert.ok(published,'in-cell determinant root is present in ordered events');
   assert.deepEqual(published.root,entry.root,
    'determinantRoots and orderedEvents publish identical refined root bounds');
  }
 }
};

test('quadratic irrational roots are isolated and exactly interleaved with rational edge events',()=>{
 const result=analyzeTrilinearSweepEventOrder(R2,'x');
 assert.equal(result.kind,'exact-event-order');
 assert.equal(result.polynomial.degree,2);
 assert.equal(result.polynomial.rootKind,'two-irrational-roots');
 assert.equal(result.determinantRoots.length,2);
 assert.ok(result.determinantRoots.every(root=>root.domainClass==='interior'));
 const roots=result.determinantRoots.map(entry=>entry.root);
 assert.ok(roots.every(root=>root.kind==='irrational'));
 const firstLower=Number(roots[0].lower.numerator)/Number(roots[0].lower.denominator);
 const firstUpper=Number(roots[0].upper.numerator)/Number(roots[0].upper.denominator);
 const secondLower=Number(roots[1].lower.numerator)/Number(roots[1].lower.denominator);
 const secondUpper=Number(roots[1].upper.numerator)/Number(roots[1].upper.denominator);
 assert.ok(firstLower>=0&&firstUpper<=1);
 assert.ok(secondLower>=0&&secondUpper<=1);
 assert.ok(firstUpper<=secondLower);
 for(let index=1;index<result.orderedEvents.length;index++){
  assert.ok(rootValue(result.orderedEvents[index-1].root)<rootValue(result.orderedEvents[index].root));
 }
 assert.equal(result.orderedEvents[0].domainClass,'boundary-start');
 assert.equal(result.orderedEvents.at(-1).domainClass,'boundary-end');
 assertOrderedDisjointIntervals(result.orderedEvents);
});

test('two rational determinant roots merge with identical edge events by exact fraction equality',()=>{
 const values=[-0.25,0,0,0.75,0,-0.75,0.25,0];
 const result=analyzeTrilinearSweepEventOrder(values,'x');
 assert.equal(result.polynomial.rootKind,'two-rational-roots');
 const interior=result.orderedEvents.filter(event=>event.domainClass==='interior');
 assert.equal(interior.length,2);
 assert.deepEqual(interior.map(event=>event.kinds),[
  ['determinant-root','edge-crossing'],
  ['determinant-root','edge-crossing'],
 ]);
 assert.deepEqual(interior.map(event=>event.root.value.numerator+'/'+event.root.value.denominator),[
  '1/4','3/4',
 ]);
 assert.equal(result.splitEventCount,2);
 assert.equal(result.intervalCount,3);
});

test('a repeated determinant root is emitted once and retains every coincident edge attachment',()=>{
 const values=[-0.5,0,0,0.5,0,-0.5,0.5,0];
 const result=analyzeTrilinearSweepEventOrder(values,'x');
 assert.equal(result.polynomial.rootKind,'repeated');
 const interior=result.orderedEvents.filter(event=>event.domainClass==='interior');
 assert.equal(interior.length,1);
 assert.deepEqual(interior[0].kinds,['determinant-root','edge-crossing']);
 assert.equal(interior[0].root.multiplicity,2);
 assert.equal(interior[0].sources.filter(source=>source.kind==='sweep-edge').length,2);
 assert.equal(result.intervalCount,2);
});

test('nearby distinct rational edge events are never epsilon-merged',()=>{
 const epsilon=2**-52;
 const values=[1,1,-(1+epsilon),-1,3,2,4,3];
 const result=analyzeTrilinearSweepEventOrder(values,'x');
 const corner0=result.orderedEvents.find(event=>event.sources.some(source=>source.kind==='sweep-edge'&&source.corner===0));
 const corner1=result.orderedEvents.find(event=>event.sources.some(source=>source.kind==='sweep-edge'&&source.corner===1));
 assert.ok(corner0&&corner1);
 assert.notEqual(corner0,corner1);
 const fraction0=corner0.root.value.numerator+'/'+corner0.root.value.denominator;
 const fraction1=corner1.root.value.numerator+'/'+corner1.root.value.denominator;
 assert.notEqual(fraction0,fraction1);
 assert.equal(corner0.root.approximation,corner1.root.approximation);
 assertOrderedDisjointIntervals(result.orderedEvents);
 assert.equal(result.orderedEvents.filter(event=>event.sources.some(source=>source.kind==='sweep-edge'&&(source.corner===0||source.corner===1))).length,2);
});

test('out-of-cell repeated roots remain diagnostics and never enter the unit-cell event order',()=>{
 const above=analyzeTrilinearSweepEventOrder([1,2,1,0.5,3,4,2,1.5],'x');
 assert.equal(above.polynomial.rootKind,'repeated');
 assert.equal(above.outsideRoots.length,1);
 assert.equal(above.outsideRoots[0].domainClass,'outside-above');
 assert.deepEqual(above.orderedEvents.map(event=>event.domainClass),['boundary-start','boundary-end']);
 assert.equal(above.intervalCount,1);
 const below=analyzeTrilinearSweepEventOrder([0.5,1,2,1,1.5,2,4,3],'x');
 assert.equal(below.outsideRoots.length,1);
 assert.equal(below.outsideRoots[0].domainClass,'outside-below');
 assert.deepEqual(below.orderedEvents.map(event=>event.domainClass),['boundary-start','boundary-end']);
});

test('all 48 cube symmetries preserve the exact event-order signature',()=>{
 const baseline=analyzeTrilinearSweepEventOrder(R2,'x');
 const expected=eventSignature(baseline);
 for(const permutation of PERMUTATIONS)for(let mask=0;mask<8;mask++){
  const flips=[mask&1,(mask>>1)&1,(mask>>2)&1];
  const transformed=transformValues(R2,permutation,flips);
  const newSweepAxis=permutation.indexOf(0);
  const result=analyzeTrilinearSweepEventOrder(transformed,AXES[newSweepAxis]);
  assert.deepEqual(eventSignature(result),expected,
   'symmetry='+permutation.join('')+'/'+flips.join(''));
  assert.equal(result.polynomial.rootKind,'two-irrational-roots');
 }
});

test('positive power-of-two rescaling and sign complement preserve exact event ordering',()=>{
 const base=analyzeTrilinearSweepEventOrder(R2,'x');
 for(const factor of [2**-300,2**300]){
  const scaled=analyzeTrilinearSweepEventOrder(R2.map(value=>value*factor),'x');
  assert.deepEqual(scaled.polynomial.coefficients,base.polynomial.coefficients);
  assert.deepEqual(eventSignature(scaled),eventSignature(base));
 }
 const complement=analyzeTrilinearSweepEventOrder(R2.map(value=>-value),'x');
 assert.deepEqual(complement.polynomial.coefficients,base.polynomial.coefficients);
 assert.deepEqual(eventSignature(complement),eventSignature(base));
});

test('identically-zero determinant polynomials are explicit and cannot claim ordinary intervals',()=>{
 const result=analyzeTrilinearSweepEventOrder([1,2,1,0.5,3,4,2,1.5],'y');
 assert.equal(result.kind,'identically-zero-event-polynomial');
 assert.equal(result.polynomial.rootKind,'identically-zero');
 assert.equal(result.intervalCount,null);
 assert.deepEqual(result.determinantRoots,[]);
});

test('endpoint determinant roots merge with cell-boundary nodes instead of splitting intervals',()=>{
 const values=[0,0,0,1,0, -1,0,0];
 const result=analyzeTrilinearSweepEventOrder(values,'x');
 assert.ok(result.determinantRoots.some(root=>root.domainClass==='boundary-start'));
 assert.ok(result.determinantRoots.some(root=>root.domainClass==='boundary-end'));
 assert.deepEqual(result.orderedEvents[0].kinds,['cell-boundary','determinant-root']);
 assert.deepEqual(result.orderedEvents.at(-1).kinds,['cell-boundary','determinant-root']);
 assert.equal(result.splitEventCount,0);
 assert.equal(result.intervalCount,1);
});

test('positive-leading polynomial normalization preserves the original determinant sign multiplier',()=>{
 const result=analyzeTrilinearSweepEventOrder(R2,'y');
 assert.equal(result.polynomial.qSignMultiplier,-1);
 assert.ok(BigInt(result.polynomial.coefficients[0])>0n);
});
 
test('rational event display approximation remains finite at the full Float64 exponent span',()=>{
 const maximum=Number.MAX_VALUE;
 const minimum=Number.MIN_VALUE;
 const result=analyzeTrilinearSweepEventOrder(
  [maximum,1,1,-minimum,1,1,1,1],
  'x',
 );
 const event=result.edgeEvents.find(item=>item.corner===0);
 assert.ok(event,'extreme edge event exists');
 assert.equal(event.root.kind,'rational');
 assert.ok(BigInt(event.root.value.numerator)<BigInt(event.root.value.denominator),
  'the exact event remains strictly inside the open unit interval');
 assert.equal(event.root.approximation,1,
  'the display approximation may round to the boundary without changing exact identity');
 assert.ok(Number.isFinite(event.root.approximation));
 assert.ok(result.orderedEvents.some(item=>
  item.kinds.includes('edge-crossing')&&item.root.value.numerator===event.root.value.numerator
  &&item.root.value.denominator===event.root.value.denominator
 ));
}); 
test('published determinant root isolators are refined against every rational edge event on X/Y/Z',()=>{
 for(const axis of AXES){
  const result=analyzeTrilinearSweepEventOrder(R2,axis);
  assertDeterminantIsolatorsExcludeEdgeEvents(result);
  assertOrderedDisjointIntervals(result.orderedEvents);
 }
}); 


