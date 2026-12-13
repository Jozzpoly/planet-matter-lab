// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyTrilinearCellBoundary,
  TRILINEAR_CELL_EDGES,
} from '../src/core/surface/trilinearCellBoundary.js';

// Bounded fixtures copied from the read-only Track C C0 donor. R1 compares
// against the donor's frozen boundary cycles; R2 compares the frozen edge-set
// partition used by the donor's boundary-only tests.
const R1 = [
  { id: 'figure7a', values: [-7,-6,2,3,2,3,-7,-6], loops: ['13BA','5789'] },
  { id: 'figure7b', values: [-12,-10,2,3,4,6,-6,-5], loops: ['13BA','5789'] },
  { id: 'figure8', values: [-6,-3,-3,6,4,-2,-2,-4], singularFace: 'y-min' },
  { id: 'figure9', values: [-4,-9,5,8,8,5,-9,-4], loops: ['138957BA'] },
  { id: 'case13-orientation2', values: [17.57985295,-18.03150055,14.1939705,-8.40015016,-13.58701627,15.24100055,-11.20781012,1.70845466], loops: ['019','23845A','67B'] },
  { id: 'case13-orientation1', values: [-12.59750241,0.12952197,-13.33105241,16.96997179,9.31368966,-6.60177356,8.32083329,-9.93294312], loops: ['019','23845A','67B'] },
];

const R2 = [
  ['lewiner-kill-001',[0.25759640929399075,-1.1402650538355545,4.233713500589148,0.010830247886802357,0.18094521403421363,0.02582562116104001,-0.07535467471055265,-7.520104606340561],['019','57AB']],
  ['lewiner-kill-002',[8.97689245486418,-0.05353148181937123,-0.11234641841396566,-0.8935656734982951,-2.009428250520339,-1.6374659811242374,1.2446723405495914,0.10741627250515463],['038','57AB']],
  ['lewiner-kill-003',[0.10532624017072345,-0.35328648624576464,2.493043664700845,-1.7273343513114858,1.0915579221951568,0.03643055046840457,-1.4921431092403983,-0.8643772961557072],['03579','12A']],
  ['lewiner-kill-004',[7.79350895380436,1.326067292089418,-0.2100667711902945,0.03510375894002307,-0.10911995906452802,0.09150543694211848,0.04105340395700648,0.3424824434997927],['12A','478']],
  ['lewiner-kill-005',[1.5846317804971586,-0.5928736922479676,0.1946117491634926,-1.4116521120408887,-0.5488079059009867,-0.010553940272902133,6.439638546075046,-0.3875681453760166],['038','1256']],
  ['lewiner-kill-006',[-0.03700422100111161,0.3651768291002343,-0.08197368823754372,-0.19005451638421192,-0.6823634692719368,-0.06110864678790441,0.012968966748002974,0.9591243014322416],['019','57AB']],
  ['lewiner-kill-007',[1.0831417329602304,0.07924869527654431,-0.49857733018181927,0.35934197345312496,-0.25385900365865516,0.33357320788437794,0.013205414992884771,0.11363773087633926],['12A','478']],
  ['lewiner-kill-008',[0.7703760854060822,-0.0403570641856781,2.8541577052248464,0.07391417796040221,7.182876510836126,0.044796853533465464,2.830938634258531,-0.015927984071422336],['019','67B']],
];

const sortStrings = (items) => [...items].sort();
const canonicalCycle = (cycle) => {
  const variants = [];
  for (const sequence of [cycle, [...cycle].reverse()]) {
    for (let offset = 0; offset < sequence.length; offset += 1) {
      variants.push([...sequence.slice(offset), ...sequence.slice(0, offset)].join(''));
    }
  }
  return variants.sort()[0];
};
const edgeSetSignature = (result) => sortStrings(result.components.map((component) =>
  component.nodes.filter((node) => node.startsWith('E:')).map((node) => node.slice(2)).sort().join(''),
));
const orderedLoopSignature = (result) => sortStrings(result.components.map((component) => {
  const tokens = [...(component.cycle ?? '').matchAll(/E:([0-9AB])/g)].map((match) => match[1]);
  return tokens.length ? canonicalCycle(tokens) : null;
}).filter(Boolean));

test('R1 regular fixtures preserve the frozen boundary cycles', () => {
  for (const fixture of R1.filter((entry) => !entry.singularFace)) {
    const result = classifyTrilinearCellBoundary(fixture.values);
    assert.equal(result.kind, 'regular-boundary', fixture.id);
    assert.deepEqual(orderedLoopSignature(result), sortStrings(fixture.loops), fixture.id);
    assert.equal(result.interiorGrouping, 'not-classified', fixture.id);
  }
});

test('R1 Figure 8 is represented as an exact singular face branch, not a tie pairing', () => {
  const fixture = R1.find((entry) => entry.singularFace);
  const result = classifyTrilinearCellBoundary(fixture.values);
  assert.equal(result.kind, 'singular-boundary');
  assert.deepEqual(result.singularFaceIds, [fixture.singularFace]);
  assert.equal(result.branchPointCount, 1);
});

test('all eight R2 Lewiner-kill cells preserve the donor boundary edge-set partition', () => {
  for (const [id, values, expected] of R2) {
    const result = classifyTrilinearCellBoundary(values);
    assert.equal(result.kind, 'regular-boundary', id);
    assert.deepEqual(edgeSetSignature(result), sortStrings(expected), id);
  }
});

test('global sign complement and positive scalar rescaling preserve regular boundary components', () => {
  const fixtures = [
    ...R1.filter((entry) => !entry.singularFace).map((entry) => ({ id: entry.id, values: entry.values })),
    ...R2.map(([id, values]) => ({ id, values })),
  ];
  for (const fixture of fixtures) {
    const base = classifyTrilinearCellBoundary(fixture.values);
    assert.equal(base.kind, 'regular-boundary', fixture.id);
    const complement = classifyTrilinearCellBoundary(fixture.values.map((value) => -value));
    assert.equal(complement.kind, base.kind, fixture.id + '/complement');
    assert.deepEqual(edgeSetSignature(complement), edgeSetSignature(base), fixture.id + '/complement');
    for (const scale of [1e-100,1e-8,1e8,1e100]) {
      const scaled = classifyTrilinearCellBoundary(fixture.values.map((value) => value * scale));
      assert.equal(scaled.kind, base.kind, fixture.id + '/scale=' + scale);
      assert.deepEqual(edgeSetSignature(scaled), edgeSetSignature(base), fixture.id + '/scale=' + scale);
    }
  }
});

test('exact-zero corner and fully coincident face strata remain explicit', () => {
  const zeroCorner = classifyTrilinearCellBoundary([0,-1,1,-1,1,-1,1,-1]);
  assert.equal(zeroCorner.kind, 'degenerate-boundary');
  assert.ok(zeroCorner.degenerateFaceIds.length > 0);
  const coincidentFace = classifyTrilinearCellBoundary([0,0,0,0,-1,1,1,-1]);
  assert.equal(coincidentFace.kind, 'degenerate-boundary');
  assert.ok(coincidentFace.faces.some((face) => face.kind === 'coincident-face'));
});

test('invalid cell input is rejected before any face decisions', () => {
  assert.throws(() => classifyTrilinearCellBoundary([1,2,3,4,5,6,7]), /eight finite/);
  assert.throws(() => classifyTrilinearCellBoundary([1,2,3,4,5,6,7,Infinity]), /eight finite/);
});

const CORNER_COORDS = [
  [0,0,0],[0,1,0],[1,1,0],[1,0,0],
  [0,0,1],[0,1,1],[1,1,1],[1,0,1],
];
const COORD_INDEX = new Map(CORNER_COORDS.map((coord,index) => [coord.join(''),index]));
const PERMUTATIONS = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const mapNewToOld = (coord, permutation, flips) => {
  const old = [0,0,0];
  for (let axis = 0; axis < 3; axis += 1) old[permutation[axis]] = flips[axis] ? 1 - coord[axis] : coord[axis];
  return old;
};
const transformValues = (values, permutation, flips) => CORNER_COORDS.map((coord) =>
  values[COORD_INDEX.get(mapNewToOld(coord,permutation,flips).join(''))],
);
const transformEdgePartition = (result, permutation, flips) => sortStrings(result.components.map((component) =>
  component.nodes.filter((node) => node.startsWith('E:')).map((node) => {
    const edgeId = node.slice(2);
    const endpoints = TRILINEAR_CELL_EDGES[edgeId].map((corner) =>
      mapNewToOld(CORNER_COORDS[corner],permutation,flips).join(''),
    );
    return sortStrings(endpoints).join('-');
  }).sort().join(','),
));

test('all 48 cube symmetries preserve the six-face boundary component partition', () => {
  const fixtures = [...R1, ...R2.map(([id,values]) => ({ id,values }))];
  let tested = 0;
  for (const fixture of fixtures) {
    const base = classifyTrilinearCellBoundary(fixture.values);
    const identity = transformEdgePartition(base,[0,1,2],[0,0,0]);
    for (const permutation of PERMUTATIONS) {
      for (let mask = 0; mask < 8; mask += 1) {
        const flips = [mask&1,(mask>>1)&1,(mask>>2)&1];
        const transformed = classifyTrilinearCellBoundary(transformValues(fixture.values,permutation,flips));
        assert.equal(transformed.kind,base.kind,fixture.id + '/symmetry');
        assert.equal(transformed.branchPointCount,base.branchPointCount,fixture.id + '/branch-count');
        assert.deepEqual(transformEdgePartition(transformed,permutation,flips),identity,fixture.id + '/edge-partition');
        tested += 1;
      }
    }
  }
  assert.equal(tested,fixtures.length*48);
});

const makeRng = (seed) => {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
};
const sharedFaceSignature = (face) => ({
  kind: face.kind,
  geometry: face.geometry ?? null,
  segmentPairs: sortStrings(face.segmentPairs.map((pair) => [...pair].sort().join(':'))),
  contourComponentCount: face.contourComponentCount ?? null,
  branchCount: face.branchCount ?? null,
  zeroCorners: face.zeroCorners ?? [],
  saddle: face.saddle ? [face.saddle.u,face.saddle.v,face.saddle.value] : null,
  roots: sortStrings(face.edgeIntersections.map((entry) => entry.edge + ':' + entry.t.toPrecision(15))),
});
const gridToCell = (grid,origin) => CORNER_COORDS.map(([x,y,z]) => grid.get(''+(origin[0]+x)+(origin[1]+y)+(origin[2]+z)));

const ADJACENCY_AXES = [
  { axis:'x', dims:[2,1,1], origins:[[0,0,0],[1,0,0]], faces:['x-max','x-min'],
    sharedFace:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
  { axis:'y', dims:[1,2,1], origins:[[0,0,0],[0,1,0]], faces:['y-max','y-min'],
    sharedFace:[[0,1,0],[1,1,0],[1,1,1],[0,1,1]] },
  { axis:'z', dims:[1,1,2], origins:[[0,0,0],[0,0,1]], faces:['z-max','z-min'],
    sharedFace:[[0,0,1],[0,1,1],[1,1,1],[1,0,1]] },
];

const fillAdjacentGrid = (dims,next,overrides=null) => {
  const grid = new Map();
  for(let x=0;x<=dims[0];x++) for(let y=0;y<=dims[1];y++) for(let z=0;z<=dims[2];z++) {
    let value=(next()*2-1)*20;
    if(Math.abs(value)<1e-8)value=0.125;
    grid.set(''+x+y+z,value);
  }
  if(overrides) for(const [coord,value] of overrides) grid.set(coord.join(''),value);
  return grid;
};

const assertSharedFaceAgreement = (grid,axisSpec,label) => {
  const [leftOrigin,rightOrigin]=axisSpec.origins;
  const [leftFaceId,rightFaceId]=axisSpec.faces;
  const left=classifyTrilinearCellBoundary(gridToCell(grid,leftOrigin));
  const right=classifyTrilinearCellBoundary(gridToCell(grid,rightOrigin));
  const leftFace=left.faces.find((face)=>face.id===leftFaceId);
  const rightFace=right.faces.find((face)=>face.id===rightFaceId);
  assert.ok(leftFace,label+': missing '+leftFaceId);
  assert.ok(rightFace,label+': missing '+rightFaceId);
  assert.deepEqual(sharedFaceSignature(leftFace),sharedFaceSignature(rightFace),label);
  return [left,right];
};

test('opposing faces agree on all three axes: exact singular saddle and 6,000 random shared faces', () => {
  const next=makeRng(0x5a17face);
  let randomComparisons=0;

  for(const axisSpec of ADJACENCY_AXES) {
    const saddleValues=[1,-2,6,-3];
    const overrides=axisSpec.sharedFace.map((coord,index)=>[coord,saddleValues[index]]);
    const exactGrid=fillAdjacentGrid(axisSpec.dims,next,overrides);
    const [leftExact,rightExact]=assertSharedFaceAgreement(
      exactGrid,axisSpec,axisSpec.axis+'/exact-singular-saddle');
    assert.equal(leftExact.kind,'singular-boundary',axisSpec.axis+'/left singular');
    assert.equal(rightExact.kind,'singular-boundary',axisSpec.axis+'/right singular');

    for(let sample=0;sample<2000;sample++) {
      const grid=fillAdjacentGrid(axisSpec.dims,next);
      assertSharedFaceAgreement(grid,axisSpec,axisSpec.axis+'/sample='+sample);
      randomComparisons++;
    }
  }

  assert.equal(randomComparisons,6000);
});
