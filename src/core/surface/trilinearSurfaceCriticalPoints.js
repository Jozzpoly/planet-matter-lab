// @ts-check

// Track C / MC33 corner convention:
// [F000,F010,F110,F100,F001,F011,F111,F101].
const CORNER_COORDINATES = Object.freeze([
  Object.freeze([0,0,0]), Object.freeze([0,1,0]),
  Object.freeze([1,1,0]), Object.freeze([1,0,0]),
  Object.freeze([0,0,1]), Object.freeze([0,1,1]),
  Object.freeze([1,1,1]), Object.freeze([1,0,1]),
]);
const CORNER_INDEX = new Map(CORNER_COORDINATES.map((point,index)=>[point.join(''),index]));
const PAPER_CORNER_COORDINATES = Object.freeze([
  Object.freeze([0,0,0]), Object.freeze([1,0,0]),
  Object.freeze([0,1,0]), Object.freeze([1,1,0]),
  Object.freeze([0,0,1]), Object.freeze([1,0,1]),
  Object.freeze([0,1,1]), Object.freeze([1,1,1]),
]);
const PROJECTIONS = Object.freeze([
  Object.freeze({axis:'x',uAxis:1,vAxis:2,wAxis:0}),
  Object.freeze({axis:'y',uAxis:2,vAxis:0,wAxis:1}),
  Object.freeze({axis:'z',uAxis:0,vAxis:1,wAxis:2}),
]);
const EPSILON = Number.EPSILON;
const ROOT_ERROR_FACTOR = 128;
const RESIDUAL_ERROR_FACTOR = 512;

const makeUnresolved = (reason,extra={}) => ({
  kind:'unresolved',reason,projections:[],criticalPoints:[],outsideCellCandidates:[],...extra,
});

const makeCoefficients = (normalizedValues,projection) => {
  const ordered = PAPER_CORNER_COORDINATES.map(([u,v,w])=>{
    const point=[0,0,0];
    point[projection.uAxis]=u;
    point[projection.vAxis]=v;
    point[projection.wAxis]=w;
    return normalizedValues[CORNER_INDEX.get(point.join(''))];
  });
  const [f0,f1,f2,f3,f4,f5,f6,f7]=ordered;
  return {
    a:f0-f1-f2+f3,b:-f0+f1,c:-f0+f2,d:f0,
    e:f0-f1-f2+f3-f4+f5+f6-f7,
    f:-f0+f1+f4-f5,g:-f0+f2+f4-f6,h:f0-f4,
  };
};

const solveQuadratic = ({a,b,c},label) => {
  const coefficientScale=Math.max(Math.abs(a),Math.abs(b),Math.abs(c));
  if(!(coefficientScale>0)||!Number.isFinite(coefficientScale)){
    return {kind:'unresolved',reason:label+'-critical-equation-is-identically-zero'};
  }
  const A=a/coefficientScale,B=b/coefficientScale,C=c/coefficientScale;
  const coefficientError=ROOT_ERROR_FACTOR*EPSILON;
  if(Math.abs(A)<=coefficientError){
    if(Math.abs(B)<=coefficientError){
      if(Math.abs(C)<=coefficientError){
        return {kind:'unresolved',reason:label+'-critical-equation-has-continuum-of-roots'};
      }
      return {kind:'no-real-roots',roots:[]};
    }
    return {kind:'linear-root',roots:[-C/B]};
  }
  const left=B*B,right=4*A*C;
  const discriminant=left-right;
  const discriminantError=ROOT_ERROR_FACTOR*EPSILON*(Math.abs(left)+Math.abs(right));
  if(Math.abs(discriminant)<=discriminantError){
    return {kind:'unresolved',reason:label+'-critical-equation-has-repeated-or-ill-conditioned-root',discriminant,discriminantError};
  }
  if(discriminant<0)return {kind:'no-real-roots',roots:[],discriminant};
  const squareRoot=Math.sqrt(discriminant);
  const minusNumerator=-B-squareRoot,plusNumerator=-B+squareRoot;
  const branchError=ROOT_ERROR_FACTOR*EPSILON*(Math.abs(B)+squareRoot);
  if(Math.abs(minusNumerator)<=branchError||Math.abs(plusNumerator)<=branchError){
    return {kind:'unresolved',reason:label+'-critical-root-is-ill-conditioned',discriminant,discriminantError};
  }
  return {
    kind:'two-real-roots',
    roots:[minusNumerator/(2*A),plusNumerator/(2*A)],
    discriminant,
  };
};

const evaluateProjectionCandidate = (coefficients,projection,u,v,branch) => {
  const {a,b,c,d,e,f,g,h}=coefficients;
  const numerator=a*u*v+b*u+c*v+d;
  const denominator=e*u*v+f*u+g*v+h;
  const denominatorScale=Math.abs(e*u*v)+Math.abs(f*u)+Math.abs(g*v)+Math.abs(h);
  const denominatorError=RESIDUAL_ERROR_FACTOR*EPSILON*denominatorScale;

  if(Math.abs(denominator)<=denominatorError){
    const numeratorScale=Math.abs(a*u*v)+Math.abs(b*u)+Math.abs(c*v)+Math.abs(d);
    const numeratorError=RESIDUAL_ERROR_FACTOR*EPSILON*numeratorScale;
    if(Math.abs(numerator)<=numeratorError){
      const localStart=[0,0,0],localEnd=[0,0,0];
      localStart[projection.uAxis]=u;localStart[projection.vAxis]=v;localStart[projection.wAxis]=0;
      localEnd[projection.uAxis]=u;localEnd[projection.vAxis]=v;localEnd[projection.wAxis]=1;
      const insideCell=localStart.every(value=>value>=0&&value<=1)&&localEnd.every(value=>value>=0&&value<=1);
      return {
        kind:insideCell?'in-cell-anchor-line-candidate':'outside-cell-anchor-line-candidate',
        axis:projection.axis,branch,fixedCoordinates:{u,v},varyingAxis:projection.axis,
        localSegment:[localStart,localEnd],
        residuals:{numerator:Math.abs(numerator),denominator:Math.abs(denominator)},
        confidence:'floating-near-zero; requires exact or interval confirmation',
      };
    }
    return {kind:'no-finite-graph-point'};
  }

  const w=numerator/denominator;
  if(!Number.isFinite(w))return {kind:'unresolved',reason:'projection-critical-point-w-is-not-finite'};
  const fValue=numerator-w*denominator;
  const fScale=Math.abs(numerator)+Math.abs(w*denominator);
  const fU=a*v+b-w*(e*v+f);
  const fUScale=Math.abs(a*v)+Math.abs(b)+Math.abs(w*(e*v+f));
  const fV=a*u+c-w*(e*u+g);
  const fVScale=Math.abs(a*u)+Math.abs(c)+Math.abs(w*(e*u+g));
  const residualTolerance=RESIDUAL_ERROR_FACTOR*EPSILON;
  const residuals={field:Math.abs(fValue),uStationarity:Math.abs(fU),vStationarity:Math.abs(fV)};
  if(residuals.field>residualTolerance*Math.max(fScale,Number.MIN_VALUE)
    ||residuals.uStationarity>residualTolerance*Math.max(fUScale,Number.MIN_VALUE)
    ||residuals.vStationarity>residualTolerance*Math.max(fVScale,Number.MIN_VALUE)){
    return {kind:'unresolved',reason:'projection-critical-point-failed-residual-check',residuals};
  }
  const localCoordinates=[0,0,0];
  localCoordinates[projection.uAxis]=u;
  localCoordinates[projection.vAxis]=v;
  localCoordinates[projection.wAxis]=w;
  const insideCell=localCoordinates.every(value=>value>=0&&value<=1);
  const nearBoundary=localCoordinates.some(value=>Math.min(Math.abs(value),Math.abs(value-1))<=1e-10);
  return {
    kind:insideCell?'inside-cell':'outside-cell',
    axis:projection.axis,branch,u,v,w,localCoordinates,
    normalDerivative:-denominator,residuals,
    ...(nearBoundary?{nearBoundary:true}:{}),
  };
};

const analyzeOneProjection = (normalizedValues,projection) => {
  const coefficients=makeCoefficients(normalizedValues,projection);
  const {a,b,c,d,e,f,g,h}=coefficients;
  const uEquation={
    a:a*f-e*b,
    b:a*h+c*f-e*d-g*b,
    c:c*h-g*d,
  };
  const vEquation={
    a:a*g-e*c,
    b:a*h+b*g-e*d-f*c,
    c:b*h-f*d,
  };
  const uRoots=solveQuadratic(uEquation,projection.axis+'-u');
  const vRoots=solveQuadratic(vEquation,projection.axis+'-v');
  if(uRoots.kind==='unresolved'||vRoots.kind==='unresolved'){
    return {
      kind:'unresolved',axis:projection.axis,
      reason:uRoots.reason??vRoots.reason,uEquation,vEquation,uRoots,vRoots,
    };
  }
  if(uRoots.kind==='no-real-roots'&&vRoots.kind==='no-real-roots'){
    return {kind:'no-real-critical-points',axis:projection.axis,uEquation,vEquation};
  }
  if(uRoots.roots.length!==vRoots.roots.length){
    return {kind:'unresolved',axis:projection.axis,
      reason:'paired-projection-equations-have-different-root-counts',uRoots,vRoots};
  }
  const criticalPoints=[],outsideCellCandidates=[],anchorLineCandidates=[];
  for(let index=0;index<uRoots.roots.length;index++){
    const candidate=evaluateProjectionCandidate(coefficients,projection,uRoots.roots[index],vRoots.roots[index],index);
    if(candidate.kind==='unresolved'){
      return {kind:'unresolved',axis:projection.axis,reason:candidate.reason,candidate};
    }
    if(candidate.kind==='no-finite-graph-point')continue;
    if(candidate.kind==='inside-cell')criticalPoints.push(candidate);
    else if(candidate.kind==='in-cell-anchor-line-candidate')anchorLineCandidates.push(candidate);
    else outsideCellCandidates.push(candidate);
  }
  const kind=criticalPoints.length>0&&anchorLineCandidates.length>0?'critical-structure'
    :criticalPoints.length>0?'critical-points'
    :anchorLineCandidates.length>0?'anchor-lines':'no-in-cell-critical-points';
  return {kind,axis:projection.axis,uEquation,vEquation,criticalPoints,anchorLineCandidates,outsideCellCandidates};
};

/**
 * Find stationary points of the trilinear zero surface when represented as a
 * graph along each coordinate axis. Each projection has at most two regular
 * critical points; all three projections therefore expose up to six candidates.
 *
 * Candidate diagnostic only: no boundary-loop grouping, topology proof,
 * triangulation, or complete treatment of degenerate critical strata.
 *
 * @param {number[]} values Eight finite corner values in Track C / MC33 order.
 */
export const analyzeTrilinearSurfaceCriticalPoints = (values) => {
  if(!Array.isArray(values)||values.length!==8||!values.every(Number.isFinite)){
    throw new Error('Trilinear critical-point analysis requires eight finite corner values.');
  }
  const scale=Math.max(...values.map(Math.abs));
  if(scale===0){
    return {kind:'coincident-cell',reason:'the complete trilinear cell is identically on the isovalue',
      scale,projections:[],criticalPoints:[],outsideCellCandidates:[]};
  }
  if(!Number.isFinite(scale))return makeUnresolved('corner-value-normalization-failed');
  const normalizedValues=values.map(value=>value/scale);
  if(normalizedValues.some((value,index)=>value===0&&values[index]!==0)){
    return makeUnresolved('corner-dynamic-range-exceeds-float64',{scale});
  }
  const projections=PROJECTIONS.map(projection=>analyzeOneProjection(normalizedValues,projection));
  const unresolvedProjections=projections.filter(projection=>projection.kind==='unresolved');
  if(unresolvedProjections.length>0){
    return {
      kind:'unresolved',reason:'one-or-more-projection-critical-point-equations-are-unresolved',
      scale,projections,unresolvedAxes:unresolvedProjections.map(projection=>projection.axis),
      criticalPoints:projections.flatMap(projection=>projection.criticalPoints??[]),
      anchorLineCandidates:projections.flatMap(projection=>projection.anchorLineCandidates??[]),
      outsideCellCandidates:projections.flatMap(projection=>projection.outsideCellCandidates??[]),
    };
  }
  const criticalPoints=projections.flatMap(projection=>projection.criticalPoints??[]);
  const anchorLineCandidates=projections.flatMap(projection=>projection.anchorLineCandidates??[]);
  const outsideCellCandidates=projections.flatMap(projection=>projection.outsideCellCandidates??[]);
  const kind=criticalPoints.length>0&&anchorLineCandidates.length>0?'critical-structure'
    :criticalPoints.length>0?'critical-points'
    :anchorLineCandidates.length>0?'anchor-lines':'no-in-cell-critical-points';
  return {
    kind,scale,projections,criticalPoints,anchorLineCandidates,outsideCellCandidates,
    projectionCriticalPointCount:criticalPoints.length,
    projectionAnchorLineCandidateCount:anchorLineCandidates.length,
    interiorGrouping:'not-classified',
  };
};
