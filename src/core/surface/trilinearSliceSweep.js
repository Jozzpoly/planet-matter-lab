// @ts-check

import { classifyBilinearFace } from './bilinearFaceTopology.js';

// Track C / MC33 corner convention:
// [F000,F010,F110,F100,F001,F011,F111,F101].
const CORNER_COORDINATES = Object.freeze([
  Object.freeze([0,0,0]), Object.freeze([0,1,0]),
  Object.freeze([1,1,0]), Object.freeze([1,0,0]),
  Object.freeze([0,0,1]), Object.freeze([0,1,1]),
  Object.freeze([1,1,1]), Object.freeze([1,0,1]),
]);
const CORNER_INDEX = new Map(CORNER_COORDINATES.map((point,index)=>[point.join(''),index]));
const PROJECTIONS = Object.freeze([
  Object.freeze({axis:'x',uAxis:1,vAxis:2,wAxis:0}),
  Object.freeze({axis:'y',uAxis:2,vAxis:0,wAxis:1}),
  Object.freeze({axis:'z',uAxis:0,vAxis:1,wAxis:2}),
]);
const SLICE_CORNERS = Object.freeze([[0,0],[1,0],[1,1],[0,1]]);
const EPSILON = Number.EPSILON;
const ROOT_ERROR_FACTOR = 128;
const EVENT_MERGE_TOLERANCE = 512 * EPSILON;

const FLOAT64_VIEW = new DataView(new ArrayBuffer(8));
const FRACTION_MASK = (1n << 52n) - 1n;
const HIDDEN_BIT = 1n << 52n;

const exactBinaryParts = (value) => {
  FLOAT64_VIEW.setFloat64(0,value,false);
  const bits=FLOAT64_VIEW.getBigUint64(0,false);
  const negative=(bits>>63n)!==0n;
  const exponentBits=Number((bits>>52n)&0x7ffn);
  const fraction=bits&FRACTION_MASK;
  if(exponentBits===0x7ff)throw new Error('Exact discriminant requires finite coefficients.');
  if(exponentBits===0)return {significand:(negative?-1n:1n)*fraction,exponent:-1074};
  return {
    significand:(negative?-1n:1n)*(HIDDEN_BIT|fraction),
    exponent:exponentBits-1023-52,
  };
};

const addDyadic = (left,right) => {
  if(left.significand===0n)return right;
  if(right.significand===0n)return left;
  const exponent=Math.min(left.exponent,right.exponent);
  return {
    significand:
      (left.significand<<BigInt(left.exponent-exponent))
      +(right.significand<<BigInt(right.exponent-exponent)),
    exponent,
  };
};
const negateDyadic = value => ({significand:-value.significand,exponent:value.exponent});
const subtractDyadic = (left,right) => addDyadic(left,negateDyadic(right));
const multiplyDyadic = (left,right) => ({
  significand:left.significand*right.significand,
  exponent:left.exponent+right.exponent,
});
const dyadicSign = value => value.significand>0n?1:value.significand<0n?-1:0;

const exactSlicePolynomial = (values,projection) => {
  const lower=SLICE_CORNERS.map(([u,v])=>{
    const point=pointForSlice(projection,u,v,0);
    return exactBinaryParts(values[CORNER_INDEX.get(point.join(''))]);
  });
  const upper=SLICE_CORNERS.map(([u,v])=>{
    const point=pointForSlice(projection,u,v,1);
    return exactBinaryParts(values[CORNER_INDEX.get(point.join(''))]);
  });
  const delta=upper.map((value,index)=>subtractDyadic(value,lower[index]));
  const [a,b,c,d]=lower;
  const [da,db,dc,dd]=delta;
  const q0=subtractDyadic(multiplyDyadic(a,c),multiplyDyadic(b,d));
  const q1=subtractDyadic(
    addDyadic(multiplyDyadic(a,dc),multiplyDyadic(c,da)),
    addDyadic(multiplyDyadic(b,dd),multiplyDyadic(d,db)),
  );
  const q2=subtractDyadic(multiplyDyadic(da,dc),multiplyDyadic(db,dd));
  const discriminant=subtractDyadic(
    multiplyDyadic(q1,q1),
    {significand:4n*q2.significand*q0.significand,exponent:q2.exponent+q0.exponent},
  );
  return {
    q0Sign:dyadicSign(q0),
    q1Sign:dyadicSign(q1),
    q2Sign:dyadicSign(q2),
    discriminantSign:dyadicSign(discriminant),
  };
};

const unresolved = (axis,reason,extra={}) => ({
  kind:'unresolved',axis,reason,projectionCandidates:[],interiorSaddles:[],
  outsideSaddles:[],edgeEvents:[],intervals:[],...extra,
});

const canonicalCoordinate = value => Object.is(value,-0)?0:value;
const pointForSlice = (projection,u,v,w) => {
  const point=[0,0,0];
  point[projection.uAxis]=u;
  point[projection.vAxis]=v;
  point[projection.wAxis]=w;
  return point.map(canonicalCoordinate);
};

const readSlice = (values,projection,w) => {
  const lower=[];
  const upper=[];
  for(const [u,v] of SLICE_CORNERS){
    const lowerPoint=pointForSlice(projection,u,v,0);
    const upperPoint=pointForSlice(projection,u,v,1);
    lower.push(values[CORNER_INDEX.get(lowerPoint.join(''))]);
    upper.push(values[CORNER_INDEX.get(upperPoint.join(''))]);
  }
  const delta=lower.map((value,index)=>upper[index]-value);
  return {
    lower,upper,delta,
    values:lower.map((value,index)=>value+delta[index]*w),
  };
};

const topologySignature = (face) => ({
  kind:face.kind,
  geometry:face.geometry??null,
  pairs:face.segmentPairs.map(pair=>[...pair].sort((a,b)=>a-b).join(':')).sort(),
  contourComponentCount:face.contourComponentCount??null,
  branchCount:face.branchCount??null,
});

const classifySlice = (values,projection,w) => classifyBilinearFace(readSlice(values,projection,w).values);

const solveQuadratic = (q0,q1,q2,axis,exactPolynomial) => {
  const scale=Math.max(Math.abs(q0),Math.abs(q1),Math.abs(q2));
  if(!(scale>0)||!Number.isFinite(scale)){
    return {kind:'unresolved',reason:'slice-saddle-polynomial-is-identically-zero'};
  }
  let c=q0/scale;
  let b=q1/scale;
  const a=q2/scale;

  if(exactPolynomial.q2Sign===0){
    if(exactPolynomial.q1Sign===0){
      return exactPolynomial.q0Sign===0
        ? {kind:'unresolved',reason:'slice-saddle-polynomial-is-identically-zero'}
        : {kind:'no-real-roots',roots:[]};
    }
    if(q1===0)return {kind:'unresolved',reason:'linear-slice-saddle-coefficient-underflow'};
    const root=-c/b;
    if(!Number.isFinite(root))return {kind:'unresolved',reason:'linear-slice-saddle-root-is-not-finite'};
    return {kind:'linear',roots:[{value:root,error:ROOT_ERROR_FACTOR*EPSILON*(1+Math.abs(root))}]};
  }
  if(q2===0)return {kind:'unresolved',reason:'quadratic-slice-saddle-coefficient-underflow'};
  if(exactPolynomial.q1Sign===0)b=0;
  if(exactPolynomial.q0Sign===0)c=0;

  const left=b*b;
  const right=4*a*c;
  const discriminant=left-right;
  const exactSign=exactPolynomial.discriminantSign;
  const error=ROOT_ERROR_FACTOR*EPSILON*(Math.abs(left)+Math.abs(right));

  if(exactSign===0){
    const value=-b/(2*a);
    return {kind:'repeated',roots:[{value,error:ROOT_ERROR_FACTOR*EPSILON*(1+Math.abs(value))}]};
  }
  if(exactSign<0)return {kind:'no-real-roots',roots:[]};
  if(!(discriminant>error)){
    return {
      kind:'unresolved',
      reason:'slice-saddle-discriminant-is-positive-but-ill-conditioned',
      discriminant,discriminantError:error,exactDiscriminantSign:exactSign,
    };
  }

  const squareRoot=Math.sqrt(discriminant);
  const signedRoot=b>=0?squareRoot:-squareRoot;
  const stableNumerator=-0.5*(b+signedRoot);
  if(stableNumerator===0){
    return {kind:'unresolved',reason:'slice-saddle-root-formula-cancelled'};
  }
  const roots=[stableNumerator/a,c/stableNumerator].sort((leftRoot,rightRoot)=>leftRoot-rightRoot);
  return {
    kind:'two-real-roots',
    roots:roots.map(value=>{
      const residual=Math.abs(a*value*value+b*value+c);
      const derivative=Math.abs(2*a*value+b);
      if(!Number.isFinite(value)||derivative<=ROOT_ERROR_FACTOR*EPSILON){
        return {value,error:Infinity,unresolved:true};
      }
      return {
        value,
        error:residual/derivative+ROOT_ERROR_FACTOR*EPSILON*(1+Math.abs(value)),
      };
    }),
  };
};

const evaluateSaddleCandidate = (values,projection,slice,w,rootError,axis,rootKind) => {
  const [s0,s1,s2,s3]=slice.values;
  const eta=s0-s1-s3+s2;
  const etaScale=Math.abs(s0)+Math.abs(s1)+Math.abs(s2)+Math.abs(s3);
  if(Math.abs(eta)<=ROOT_ERROR_FACTOR*EPSILON*etaScale){
    const faceClassification=classifyBilinearFace(slice.values);
    if(faceClassification.kind==='degenerate-boundary'||faceClassification.kind==='coincident-face'){
      return {
        kind:'degenerate-slice',
        axis,w,rootError,
        faceClassification,
        reason:'determinant-root-coincides-with-an-exact-zero-slice-stratum',
      };
    }
    if(faceClassification.kind==='unresolved'){
      return {
        kind:'unresolved',
        axis,w,rootError,
        reason:'near-zero-mixed-coefficient-slice-is-not-classifiable',
        faceClassification,
      };
    }
    return {
      kind:'noncritical-determinant-root',
      axis,w,rootError,
      reason:'zero-mixed-coefficient-has-no-finite-interior-saddle',
      faceClassification,
    };
  }

  const u=(s0-s3)/eta;
  const v=(s0-s1)/eta;
  if(!Number.isFinite(u)||!Number.isFinite(v)){
    return {kind:'unresolved',axis,reason:'slice-saddle-coordinates-are-not-finite',w,rootError};
  }

  const basis=[
    (1-u)*(1-v),
    u*(1-v),
    u*v,
    (1-u)*v,
  ];
  const field=slice.values.reduce((sum,value,index)=>sum+value*basis[index],0);
  const derivativeW=slice.delta.reduce((sum,value,index)=>sum+value*basis[index],0);
  const derivativeU=(1-v)*(s1-s0)+v*(s2-s3);
  const derivativeV=(1-u)*(s3-s0)+u*(s2-s1);
  const residualScale=Math.max(1,...slice.values.map(Math.abs));
  const residuals={
    field:Math.abs(field)/residualScale,
    derivativeU:Math.abs(derivativeU)/residualScale,
    derivativeV:Math.abs(derivativeV)/residualScale,
  };
  if(Math.max(residuals.field,residuals.derivativeU,residuals.derivativeV)>1e-9){
    return {kind:'unresolved',axis,reason:'slice-saddle-failed-trilinear-residual-check',w,u,v,residuals};
  }

  const localCoordinates=pointForSlice(projection,u,v,w);
  const [d0,d1,d2,d3]=slice.delta;
  const etaSlope=d0-d1-d3+d2;
  const numeratorUSlope=d0-d3;
  const numeratorVSlope=d0-d1;
  const etaSquared=eta*eta;
  const derivativeUByW=(numeratorUSlope*eta-(s0-s3)*etaSlope)/etaSquared;
  const derivativeVByW=(numeratorVSlope*eta-(s0-s1)*etaSlope)/etaSquared;
  const coordinateErrors=[
    ROOT_ERROR_FACTOR*EPSILON*(1+Math.abs(localCoordinates[projection.uAxis]))
      +Math.abs(derivativeUByW)*rootError,
    ROOT_ERROR_FACTOR*EPSILON*(1+Math.abs(localCoordinates[projection.vAxis]))
      +Math.abs(derivativeVByW)*rootError,
    ROOT_ERROR_FACTOR*EPSILON*(1+Math.abs(w))+rootError,
  ];
  const outside=localCoordinates.some((value,index)=>value < -coordinateErrors[index] || value > 1+coordinateErrors[index]);
  const onBoundary=localCoordinates.some((value,index)=>
    Math.abs(value)<=coordinateErrors[index] || Math.abs(value-1)<=coordinateErrors[index]);
  const strictInside=!outside&&!onBoundary;
  const fwTolerance=ROOT_ERROR_FACTOR*EPSILON*Math.max(1,...slice.delta.map(Math.abs));
  const etaPerDerivative=derivativeW!==0?-eta/derivativeW:null;
  const morse=Number.isFinite(etaPerDerivative)&&Math.abs(derivativeW)>fwTolerance;
  const candidateKind=outside?'outside-cell-saddle':strictInside
    ?morse
      ?rootKind==='repeated'?'degenerate-height-critical-point':'interior-morse-saddle'
      :'degenerate-volume-critical-point'
    :'boundary-saddle';

  return {
    kind:candidateKind,
    axis,
    w,u,v,
    localCoordinates,
    coordinateErrors,
    rootError,
    rootMultiplicity:rootKind==='repeated'?2:1,
    sliceSaddleValue:0,
    mixedCoefficient:eta,
    normalDerivative:derivativeW,
    heightHessianOffDiagonal:etaPerDerivative,
    morseIndex:morse&&rootKind!=='repeated'?1:null,
    residuals,
  };
};

const collectEdgeEvents = (slice,projection,axis) => {
  const events=[];
  const boundaryStrata=[];
  for(let corner=0;corner<4;corner++){
    const lower=slice.lower[corner];
    const upper=slice.upper[corner];
    const [u,v]=SLICE_CORNERS[corner];
    const lowerPoint=pointForSlice(projection,u,v,0);
    const upperPoint=pointForSlice(projection,u,v,1);

    if(lower===0&&upper===0){
      boundaryStrata.push({
        kind:'coincident-vertical-edge',
        corner,
        endpoints:[lowerPoint,upperPoint],
      });
      continue;
    }
    if(lower===0){
      boundaryStrata.push({kind:'isovalue-cell-corner',point:lowerPoint,corner});
      continue;
    }
    if(upper===0){
      boundaryStrata.push({kind:'isovalue-cell-corner',point:upperPoint,corner});
      continue;
    }
    if(Math.sign(lower)===Math.sign(upper))continue;

    const w=lower/(lower-upper);
    if(!Number.isFinite(w)||w<=0||w>=1)continue;
    events.push({
      kind:'vertical-edge-crossing',
      axis,
      w,
      corner,
      localCoordinates:pointForSlice(projection,u,v,w),
      verticalEdge:[lowerPoint,upperPoint],
    });
  }
  return {events,boundaryStrata};
};

/**
 * Independently decompose one cube-trilinear cell into cross-sectional events
 * for one coordinate sweep. For fixed w, the continuous trilinear interpolant
 * restricts to a bilinear face; its contour topology can change only at a
 * vertical-edge zero or a zero of the bilinear saddle determinant.
 *
 * This is a diagnostic event decomposition, not an interior component resolver.
 *
 * @param {number[]} values Eight finite corner values in Track C / MC33 order.
 * @param {'x'|'y'|'z'} axis Sweep axis.
 */
export const analyzeTrilinearSliceSweep = (values,axis) => {
  if(!Array.isArray(values)||values.length!==8||!values.every(Number.isFinite)){
    throw new Error('Trilinear slice sweep requires eight finite corner values.');
  }
  const projection=PROJECTIONS.find(candidate=>candidate.axis===axis);
  if(!projection)throw new Error('Slice sweep axis must be x, y, or z.');

  const scale=Math.max(...values.map(Math.abs));
  if(scale===0){
    return {
      kind:'coincident-cell',axis,reason:'the full trilinear cell lies on the isovalue',
      projectionCandidates:[],interiorSaddles:[],outsideSaddles:[],edgeEvents:[],intervals:[],
    };
  }

  const normalized=values.map(value=>value/scale);
  if(normalized.some((value,index)=>value===0&&values[index]!==0)){
    return unresolved(axis,'corner-value-dynamic-range-exceeds-float64',{scale});
  }

  const slice=readSlice(normalized,projection,0);
  const delta=slice.delta;
  const [a,b,c,d]=slice.lower;
  const [da,db,dc,dd]=delta;

  // q(w)=F00(w)F11(w)-F10(w)F01(w), the bilinear saddle determinant.
  const exactPolynomial=exactSlicePolynomial(values,projection);
  let q0=a*c-b*d;
  let q1=a*dc+c*da-b*dd-d*db;
  let q2=da*dc-db*dd;
  if(exactPolynomial.q0Sign===0)q0=0;
  if(exactPolynomial.q1Sign===0)q1=0;
  if(exactPolynomial.q2Sign===0)q2=0;
  if((exactPolynomial.q0Sign!==0&&q0===0)
    ||(exactPolynomial.q1Sign!==0&&q1===0)
    ||(exactPolynomial.q2Sign!==0&&q2===0)){
    return unresolved(axis,'slice-saddle-polynomial-coefficient-underflow',{
      scale,exactPolynomial,quadratic:{q0,q1,q2},
    });
  }
  const roots=solveQuadratic(q0,q1,q2,axis,exactPolynomial);
  if(roots.kind==='unresolved'){
    return unresolved(axis,roots.reason,{scale,quadratic:{q0,q1,q2},rootDiagnostics:roots});
  }

  const projectionCandidates=[];
  const noncriticalDeterminantRoots=[];
  const degenerateSlices=[];
  const unresolvedCandidates=[];
  for(const root of roots.roots){
    if(root.unresolved){
      unresolvedCandidates.push(root);
      continue;
    }
    const candidateSlice=readSlice(normalized,projection,root.value);
    const candidate=evaluateSaddleCandidate(normalized,projection,candidateSlice,root.value,root.error,axis,roots.kind);
    if(candidate.kind==='unresolved')unresolvedCandidates.push(candidate);
    else if(candidate.kind==='noncritical-determinant-root')noncriticalDeterminantRoots.push(candidate);
    else if(candidate.kind==='degenerate-slice')degenerateSlices.push(candidate);
    else projectionCandidates.push(candidate);
  }

  const edgeResult=collectEdgeEvents(slice,projection,axis);
  // A determinant root outside the unit cube is a projection diagnostic, not
  // an event in this cell's sweep domain. Keep it visible without allowing it
  // to reorder the [0,1] interval partition.
  const inCellDegenerateSlices=degenerateSlices.filter(event=>event.w>=0&&event.w<=1);
  const outOfCellDegenerateSlices=degenerateSlices.filter(event=>event.w<0||event.w>1);
  const eventLevels=[
    ...edgeResult.events.map(event=>event.w),
    ...inCellDegenerateSlices
      .filter(event=>event.w>0&&event.w<1)
      .map(event=>event.w),
    ...projectionCandidates
      .filter(candidate=>candidate.w>0&&candidate.w<1)
      .map(candidate=>candidate.w),
  ].sort((left,right)=>left-right);

  const mergedLevels=[];
  for(const level of eventLevels){
    const previous=mergedLevels[mergedLevels.length-1];
    if(previous===undefined||Math.abs(level-previous)>EVENT_MERGE_TOLERANCE*Math.max(1,Math.abs(level),Math.abs(previous))){
      mergedLevels.push(level);
    }
  }

  const levels=[0,...mergedLevels,1];
  const intervals=[];
  for(let index=0;index<levels.length-1;index++){
    const start=levels[index];
    const end=levels[index+1];
    if(!(end>start))continue;
    const fractions=[0.25,0.5,0.75];
    const samples=fractions.map(fraction=>{
      const w=start+(end-start)*fraction;
      const signature=topologySignature(classifySlice(normalized,projection,w));
      return {fraction,w,...signature};
    });
    const first=JSON.stringify(samples[0]&&{
      kind:samples[0].kind,geometry:samples[0].geometry,
      pairs:samples[0].pairs,contourComponentCount:samples[0].contourComponentCount,
      branchCount:samples[0].branchCount,
    });
    const sampledTopologyConsistent=samples.every(sample=>JSON.stringify({
      kind:sample.kind,geometry:sample.geometry,pairs:sample.pairs,
      contourComponentCount:sample.contourComponentCount,branchCount:sample.branchCount,
    })===first);
    intervals.push({
      start,end,samples,
      probeFractions:fractions,
      sampledTopologyConsistent,
    });
  }

  const interiorSaddles=projectionCandidates.filter(candidate=>candidate.kind==='interior-morse-saddle');
  const outsideSaddles=projectionCandidates.filter(candidate=>candidate.kind==='outside-cell-saddle');
  const boundarySaddles=projectionCandidates.filter(candidate=>candidate.kind==='boundary-saddle');
  const degenerateVolumeCriticalPoints=projectionCandidates.filter(candidate=>candidate.kind==='degenerate-volume-critical-point');
  const hasUnstableInterval=intervals.some(interval=>!interval.sampledTopologyConsistent||interval.samples.some(sample=>sample.kind==='unresolved'));
  const kind=unresolvedCandidates.length>0||hasUnstableInterval?'unresolved'
    :edgeResult.boundaryStrata.length>0||inCellDegenerateSlices.length>0||boundarySaddles.length>0||degenerateVolumeCriticalPoints.length>0
      ?'stratified-sweep':'slice-sweep-diagnostic';

  return {
    kind,axis,scale,
    quadratic:{q0,q1,q2,rootKind:roots.kind},
    projectionCandidates,
    noncriticalDeterminantRoots,
    degenerateSlices,
    outOfCellDegenerateSlices,
    interiorSaddles,
    outsideSaddles,
    boundarySaddles,
    degenerateVolumeCriticalPoints,
    unresolvedCandidates,
    edgeEvents:edgeResult.events,
    boundaryStrata:edgeResult.boundaryStrata,
    eventLevels:mergedLevels,
    intervals,
    samplingLimitations:'Three interior probes per interval are consistency checks, not a formal proof of topology constancy over the full open interval.',
    // The sweep records how slice topology evolves; it does not yet join the
    // resulting strips to the global face loops of the cube boundary.
    boundaryLoopGrouping:'not-classified',
  };
};

export const analyzeTrilinearSliceSweeps = (values) => {
  const axes=PROJECTIONS.map(projection=>analyzeTrilinearSliceSweep(values,projection.axis));
  return {
    axes,
    interiorSaddleCount:axes.reduce((sum,result)=>sum+result.interiorSaddles.length,0),
    unresolvedAxisCount:axes.filter(result=>result.kind==='unresolved').length,
  };
};
