// @ts-check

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
const FLOAT64_VIEW = new DataView(new ArrayBuffer(8));
const FRACTION_MASK = (1n << 52n) - 1n;
const HIDDEN_BIT = 1n << 52n;

const abs = value => value < 0n ? -value : value;
const gcd = (left,right) => {
  let a=abs(left),b=abs(right);
  while(b!==0n){const remainder=a%b;a=b;b=remainder;}
  return a;
};
const gcdMany = values => values.reduce((result,value)=>gcd(result,value),0n);

const rational = (numerator,denominator=1n) => {
  if(denominator===0n)throw new Error('Rational denominator must not be zero.');
  let n=numerator,d=denominator;
  if(d<0n){n=-n;d=-d;}
  const divisor=gcd(n,d)||1n;
  return {numerator:n/divisor,denominator:d/divisor};
};
const compareRational = (left,right) => {
  const difference=left.numerator*right.denominator-right.numerator*left.denominator;
  return difference<0n?-1:difference>0n?1:0;
};
const midpoint = (left,right) => rational(
  left.numerator*right.denominator+right.numerator*left.denominator,
  2n*left.denominator*right.denominator,
);
const rationalText = value => ({
  numerator:value.numerator.toString(),
  denominator:value.denominator.toString(),
});
const rationalToNumber = value => {
  const numerator=value.numerator;
  const denominator=value.denominator;
  if(numerator===0n)return 0;
  const negative=(numerator<0n)!==(denominator<0n);
  const n=abs(numerator),d=abs(denominator);
  const nBits=n.toString(2).length;
  const dBits=d.toString(2).length;
  const nShift=Math.max(0,nBits-53);
  const dShift=Math.max(0,dBits-53);
  const nTop=Number(n>>BigInt(nShift));
  const dTop=Number(d>>BigInt(dShift));
  const mantissa=nTop/dTop;
  const exponent=nShift-dShift;
  if(exponent>1023)return negative?-Infinity:Infinity;
  if(exponent< -1075)return negative?-0:0;
  if(exponent===-1075){
    const rounded=mantissa>1?Number.MIN_VALUE:0;
    return negative?-rounded:rounded;
  }
  const approximation=mantissa*Math.pow(2,exponent);
  return negative?-approximation:approximation;
};

const exactBinaryParts = value => {
  FLOAT64_VIEW.setFloat64(0,value,false);
  const bits=FLOAT64_VIEW.getBigUint64(0,false);
  const negative=(bits>>63n)!==0n;
  const exponentBits=Number((bits>>52n)&0x7ffn);
  const fraction=bits&FRACTION_MASK;
  if(exponentBits===0x7ff)throw new Error('Exact event polynomial requires finite values.');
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
const dyadicRatio = (numerator,denominator) => {
  if(denominator.significand===0n)throw new Error('Cannot form a ratio with zero denominator.');
  let n=numerator.significand,d=denominator.significand;
  const exponent=numerator.exponent-denominator.exponent;
  if(exponent>=0)n<<=BigInt(exponent);
  else d<<=BigInt(-exponent);
  return rational(n,d);
};

const pointForSlice = (projection,u,v,w) => {
  const point=[0,0,0];
  point[projection.uAxis]=u;
  point[projection.vAxis]=v;
  point[projection.wAxis]=w;
  return point;
};
const sliceCornerValues = (values,projection,w) => SLICE_CORNERS.map(([u,v])=>{
  const point=pointForSlice(projection,u,v,w);
  return values[CORNER_INDEX.get(point.join(''))];
});

const exactPolynomial = (values,projection) => {
  const lower=sliceCornerValues(values,projection,0).map(exactBinaryParts);
  const upper=sliceCornerValues(values,projection,1).map(exactBinaryParts);
  const delta=upper.map((value,index)=>subtractDyadic(value,lower[index]));
  const [a,b,c,d]=lower;
  const [da,db,dc,dd]=delta;
  const q0=subtractDyadic(multiplyDyadic(a,c),multiplyDyadic(b,d));
  const q1=subtractDyadic(
    addDyadic(multiplyDyadic(a,dc),multiplyDyadic(c,da)),
    addDyadic(multiplyDyadic(b,dd),multiplyDyadic(d,db)),
  );
  const q2=subtractDyadic(multiplyDyadic(da,dc),multiplyDyadic(db,dd));
  const dyadics=[q0,q1,q2];
  const nonzero=dyadics.filter(item=>item.significand!==0n);
  if(nonzero.length===0)return {kind:'identically-zero',coefficients:[0n,0n,0n]};
  const commonExponent=Math.min(...nonzero.map(item=>item.exponent));
  let coefficients=dyadics.map(item=>item.significand===0n
    ?0n
    :(item.significand<<BigInt(item.exponent-commonExponent)));
  const divisor=gcdMany(coefficients)||1n;
  coefficients=coefficients.map(value=>value/divisor);
  let [C,B,A]=coefficients;
  if(A===0n&&B===0n)return {kind:'constant',coefficients:[0n,0n,C],orientation:1};
  // Root isolation uses a positive leading coefficient. Retain the removed
  // sign separately because q(w)'s sign, unlike its roots, is topological data.
  let orientation=1;
  if(A<0n){A=-A;B=-B;C=-C;orientation=-1;}
  return {kind:A===0n?'linear':'quadratic',coefficients:[A,B,C],orientation};
};

const evaluatePolynomialNumerator = (polynomial,x) => {
  const [A,B,C]=polynomial.coefficients;
  const n=x.numerator,d=x.denominator;
  return A*n*n+B*n*d+C*d*d;
};
const signBigInt = value => value<0n?-1:value>0n?1:0;

const integerSquareRoot = value => {
  if(value<0n)throw new Error('Square root of a negative integer.');
  if(value<2n)return value;
  const bitLength=value.toString(2).length;
  let estimate=1n<<BigInt(Math.ceil(bitLength/2));
  for(;;){
    const next=(estimate+value/estimate)>>1n;
    if(next>=estimate)return estimate;
    estimate=next;
  }
};

const refineIrrationalRoot = root => {
  const middle=midpoint(root.lower,root.upper);
  const middleSign=signBigInt(evaluatePolynomialNumerator(root.polynomial,middle));
  if(middleSign===0)throw new Error('A non-rational root isolator reached a rational root.');
  if(middleSign===root.lowerSign){
    root.lower=middle;
    root.lowerSign=middleSign;
  }else{
    root.upper=middle;
    root.upperSign=middleSign;
  }
};

const compareIrrationalRootToRational = (root,value) => {
  for(let iteration=0;iteration<8192;iteration++){
    if(compareRational(root.upper,value)<=0)return -1;
    if(compareRational(root.lower,value)>=0)return 1;
    const atValue=signBigInt(evaluatePolynomialNumerator(root.polynomial,value));
    if(atValue===0)throw new Error('An irrational polynomial root equals a rational event.');
    // Tighten the certified isolating interval to this exact rational event.
    // The simple root is on the side where the polynomial changes sign.
    if(atValue===root.lowerSign){
      root.lower=value;
      root.lowerSign=atValue;
      return 1;
    }
    if(atValue===root.upperSign){
      root.upper=value;
      root.upperSign=atValue;
      return -1;
    }
    throw new Error('Rational event sign is inconsistent with the isolating interval.');
  }
  throw new Error('Could not separate an algebraic root from a rational event.');
};

const rootCompareRational = (root,value) => root.kind==='rational'
  ?compareRational(root.value,value)
  :compareIrrationalRootToRational(root,value);

const isolatePolynomialRoots = polynomial => {
  if(polynomial.kind==='identically-zero')return {kind:'identically-zero',roots:[]};
  const [A,B,C]=polynomial.coefficients;
  if(polynomial.kind==='constant')return {kind:'no-roots',roots:[]};
  if(polynomial.kind==='linear'){
    return {kind:'linear',roots:[{kind:'rational',value:rational(-C,B)}]};
  }
  const discriminant=B*B-4n*A*C;
  if(discriminant<0n)return {kind:'no-real-roots',discriminant,roots:[]};
  if(discriminant===0n){
    return {kind:'repeated',discriminant,roots:[{kind:'rational',value:rational(-B,2n*A),multiplicity:2}]};
  }
  const squareRoot=integerSquareRoot(discriminant);
  if(squareRoot*squareRoot===discriminant){
    const roots=[
      {kind:'rational',value:rational(-B-squareRoot,2n*A)},
      {kind:'rational',value:rational(-B+squareRoot,2n*A)},
    ].sort((left,right)=>compareRational(left.value,right.value));
    return {kind:'two-rational-roots',discriminant,roots};
  }
  const ratioCeiling=(value,denominator)=>(value+denominator-1n)/denominator;
  const bound=1n+ratioCeiling((abs(B)>abs(C)?abs(B):abs(C)),A);
  const left=rational(-bound),right=rational(bound),vertex=rational(-B,2n*A);
  const leftRoot={
    kind:'irrational',index:0,polynomial,lower:left,upper:vertex,
    lowerSign:signBigInt(evaluatePolynomialNumerator(polynomial,left)),
    upperSign:signBigInt(evaluatePolynomialNumerator(polynomial,vertex)),
  };
  const rightRoot={
    kind:'irrational',index:1,polynomial,lower:vertex,upper:right,
    lowerSign:signBigInt(evaluatePolynomialNumerator(polynomial,vertex)),
    upperSign:signBigInt(evaluatePolynomialNumerator(polynomial,right)),
  };
  if(leftRoot.lowerSign===0||leftRoot.upperSign===0||rightRoot.lowerSign===0||rightRoot.upperSign===0){
    throw new Error('Unexpected rational endpoint in an irrational root isolator.');
  }
  return {kind:'two-irrational-roots',discriminant,roots:[leftRoot,rightRoot]};
};

const classifyRootDomain = root => {
  const zero=rational(0n),one=rational(1n);
  if(rootCompareRational(root,zero)<0)return 'outside-below';
  if(rootCompareRational(root,one)>0)return 'outside-above';
  if(rootCompareRational(root,zero)===0)return 'boundary-start';
  if(rootCompareRational(root,one)===0)return 'boundary-end';
  return 'interior';
};

const rootDescriptor = root => root.kind==='rational'
  ?{kind:'rational',value:rationalText(root.value),approximation:rationalToNumber(root.value),multiplicity:root.multiplicity??1}
  :{kind:'irrational',index:root.index,lower:rationalText(root.lower),upper:rationalText(root.upper)};

const createEdgeEvents = (values,projection) => {
  const lower=sliceCornerValues(values,projection,0).map(exactBinaryParts);
  const upper=sliceCornerValues(values,projection,1).map(exactBinaryParts);
  const events=[];
  const strata=[];
  for(let index=0;index<4;index++){
    const a=lower[index],b=upper[index];
    const [u,v]=SLICE_CORNERS[index];
    if(dyadicSign(a)===0&&dyadicSign(b)===0){
      strata.push({kind:'coincident-sweep-edge',corner:index,u,v});
      continue;
    }
    if(dyadicSign(a)===0){
      strata.push({kind:'isovalue-corner',corner:index,endpoint:'start'});
      continue;
    }
    if(dyadicSign(b)===0){
      strata.push({kind:'isovalue-corner',corner:index,endpoint:'end'});
      continue;
    }
    if(dyadicSign(a)===dyadicSign(b))continue;
    const denominator=subtractDyadic(a,b);
    const value=dyadicRatio(a,denominator);
    events.push({kind:'edge-crossing',corner:index,u,v,root:{kind:'rational',value}});
  }
  return {events,strata};
};

const compareRoots = (left,right) => {
  if(left.kind==='rational'&&right.kind==='rational')return compareRational(left.value,right.value);
  if(left.kind==='irrational'&&right.kind==='irrational'){
    if(left.polynomial!==right.polynomial)throw new Error('Cannot order unrelated irrational roots.');
    return left.index-right.index;
  }
  if(left.kind==='irrational')return rootCompareRational(left,right.value);
  return -rootCompareRational(right,left.value);
};

const serializeEvent = (event,domainClass) => ({
  kinds:[...event.kinds].sort(),
  domainClass,
  root:rootDescriptor(event.root),
  sources:event.sources,
});

/**
 * Builds an exact event ordering for one trilinear cell sweep.
 * Coefficients are exact integers derived from the binary64 inputs. Rational
 * edge events and rational determinant roots are compared exactly; irrational
 * roots carry disjoint rational isolating intervals. This is an analysis
 * primitive and does not yet replace the legacy sweep partition.
 */
export const analyzeTrilinearSweepEventOrder = (values,axis) => {
  if(!Array.isArray(values)||values.length!==8||!values.every(Number.isFinite)){
    throw new Error('Trilinear sweep event ordering requires eight finite corner values.');
  }
  const projection=PROJECTIONS.find(candidate=>candidate.axis===axis);
  if(!projection)throw new Error('Sweep axis must be x, y, or z.');
  const polynomial=exactPolynomial(values,projection);
  const rootSet=isolatePolynomialRoots(polynomial);
  const edgeResult=createEdgeEvents(values,projection);
  const zero=rational(0n),one=rational(1n);
  const events=[
    {root:{kind:'rational',value:zero},kinds:new Set(['cell-boundary']),sources:[]},
    {root:{kind:'rational',value:one},kinds:new Set(['cell-boundary']),sources:[]},
  ];
  const outsideRootRecords=[];
  const determinantRootRecords=[];
  for(let index=0;index<rootSet.roots.length;index++){
    const root=rootSet.roots[index];
    const domainClass=classifyRootDomain(root);
    const record={domainClass,root};
    determinantRootRecords.push(record);
    if(domainClass==='outside-below'||domainClass==='outside-above'){
      outsideRootRecords.push(record);
      continue;
    }
    events.push({root,kinds:new Set(['determinant-root']),sources:[{kind:'q-root',index}]});
  }
  for(const edge of edgeResult.events){
    events.push({
      root:edge.root,
      kinds:new Set(['edge-crossing']),
      sources:[{kind:'sweep-edge',corner:edge.corner}],
    });
  }
  events.sort((left,right)=>compareRoots(left.root,right.root));

  // Array.sort is not required to compare every pair. Explicitly separate each
  // irrational determinant root from every rational event so its published
  // isolating interval is certified disjoint from all rational neighbors.
  for(const event of events){
    if(event.root.kind!=='irrational')continue;
    for(const other of events){
      if(other.root.kind==='rational'){
        compareIrrationalRootToRational(event.root,other.root.value);
      }
    }
  }

  const merged=[];
  for(const event of events){
    const previous=merged[merged.length-1];
    if(previous&&compareRoots(previous.root,event.root)===0){
      for(const kind of event.kinds)previous.kinds.add(kind);
      previous.sources.push(...event.sources);
    }else{
      merged.push({
        root:event.root,
        kinds:new Set(event.kinds),
        sources:[...event.sources],
      });
    }
  }

  const orderedEvents=merged.map(event=>{
    const comparisonToZero=compareRoots(event.root,{kind:'rational',value:zero});
    const comparisonToOne=compareRoots(event.root,{kind:'rational',value:one});
    const domainClass=comparisonToZero===0?'boundary-start'
      :comparisonToOne===0?'boundary-end':'interior';
    return serializeEvent(event,domainClass);
  });
  const splitEventCount=orderedEvents.filter(event=>event.domainClass==='interior').length;
  return {
    kind:polynomial.kind==='identically-zero'?'identically-zero-event-polynomial':'exact-event-order',
    axis,
    polynomial:{
      degree:polynomial.kind==='quadratic'?2:polynomial.kind==='linear'?1:0,
      coefficients:polynomial.coefficients.map(value=>value.toString()),
      qSignMultiplier:polynomial.orientation??1,
      rootKind:rootSet.kind,
      ...(rootSet.discriminant===undefined?{}:{discriminant:rootSet.discriminant.toString()}),
    },
    // Serialize only after root isolators have been refined against all
    // rational edge events; every public root view must carry the same bounds.
    determinantRoots:determinantRootRecords.map(record=>({
      domainClass:record.domainClass,
      root:rootDescriptor(record.root),
    })),
    outsideRoots:outsideRootRecords.map(record=>({
      domainClass:record.domainClass,
      root:rootDescriptor(record.root),
    })),
    edgeEvents:edgeResult.events.map(event=>({
      kind:event.kind,corner:event.corner,u:event.u,v:event.v,root:rootDescriptor(event.root),
    })),
    boundaryStrata:edgeResult.strata,
    orderedEvents,
    splitEventCount,
    intervalCount:polynomial.kind==='identically-zero'?null:splitEventCount+1,
    orderingMethod:'exact-rational-comparison+quadratic-root-isolation',
  };
};


const rationalFromText = value => rational(BigInt(value.numerator),BigInt(value.denominator));
const eventRootBounds = root => root.kind==='rational'
  ?[rationalFromText(root.value),rationalFromText(root.value)]
  :[rationalFromText(root.lower),rationalFromText(root.upper)];

const polynomialSignAt = (polynomial,value) =>
  signBigInt(evaluatePolynomialNumerator(polynomial,value)*BigInt(polynomial.orientation??1));

const firstDyadicStrictlyAbove = (value,bits) => {
  const scale=1n<<BigInt(bits);
  const scaled=value.numerator*scale;
  const floor=scaled/value.denominator;
  return rational(floor+1n,scale);
};
const firstDyadicStrictlyBelow = (value,bits) => {
  const scale=1n<<BigInt(bits);
  const scaled=value.numerator*scale;
  const ceil=(scaled+value.denominator-1n)/value.denominator;
  return rational(ceil-1n,scale);
};

const witnessBetweenEvents = (leftEvent,rightEvent) => {
  const left=leftEvent.root;
  const right=rightEvent.root;
  if(left.kind==='rational'&&right.kind==='rational'){
    return midpoint(rationalFromText(left.value),rationalFromText(right.value));
  }
  if(left.kind==='rational'&&right.kind==='irrational'){
    const leftValue=rationalFromText(left.value);
    for(let bits=1;bits<=65536;bits*=2){
      const candidate=firstDyadicStrictlyAbove(leftValue,bits);
      if(rootCompareRational(right,candidate)>0)return candidate;
    }
    throw new Error('Could not isolate a rational witness before the irrational right event.');
  }
  if(left.kind==='irrational'&&right.kind==='rational'){
    const rightValue=rationalFromText(right.value);
    for(let bits=1;bits<=65536;bits*=2){
      const candidate=firstDyadicStrictlyBelow(rightValue,bits);
      if(rootCompareRational(left,candidate)<0)return candidate;
    }
    throw new Error('Could not isolate a rational witness after the irrational left event.');
  }
  const leftUpper=rationalFromText(left.upper);
  const rightLower=rationalFromText(right.lower);
  const separation=compareRational(leftUpper,rightLower);
  if(separation>0)throw new Error('Adjacent irrational root isolators overlap.');
  return separation===0?leftUpper:midpoint(leftUpper,rightLower);
};

const exactAffineSignAt = (lowerValue,upperValue,witness) => {
  const lower=exactBinaryParts(lowerValue);
  const upper=exactBinaryParts(upperValue);
  const delta=subtractDyadic(upper,lower);
  if(lower.significand===0n&&delta.significand===0n)return 0;
  const exponent=Math.min(
    lower.significand===0n?delta.exponent:lower.exponent,
    delta.significand===0n?lower.exponent:delta.exponent,
  );
  const lowerInteger=lower.significand===0n
    ?0n
    :lower.significand<<BigInt(lower.exponent-exponent);
  const deltaInteger=delta.significand===0n
    ?0n
    :delta.significand<<BigInt(delta.exponent-exponent);
  return signBigInt(lowerInteger*witness.denominator+deltaInteger*witness.numerator);
};

const classifyBilinearSignSignature = (cornerSigns,determinantSign) => {
  if(cornerSigns.some(sign=>sign===0)){
    return {kind:'unresolved',reason:'slice-corner-is-zero-inside-open-slab'};
  }
  if(determinantSign===0){
    return {kind:'unresolved',reason:'slice-determinant-is-zero-inside-open-slab'};
  }
  const crossings=[];
  for(let edge=0;edge<4;edge++){
    if(cornerSigns[edge]!==cornerSigns[(edge+1)%4])crossings.push(edge);
  }
  if(crossings.length===0){
    return {kind:'empty',segmentPairs:[],contourComponentCount:0,branchCount:0};
  }
  if(crossings.length===2){
    return {
      kind:'single-arc',
      segmentPairs:[[crossings[0],crossings[1]]],
      contourComponentCount:1,
      branchCount:0,
    };
  }
  if(crossings.length===4){
    return {
      kind:'two-arcs',
      segmentPairs:determinantSign>0?[[0,1],[2,3]]:[[3,0],[1,2]],
      contourComponentCount:2,
      branchCount:0,
    };
  }
  return {kind:'unresolved',reason:'unexpected-bilinear-crossing-count',crossings};
};

/**
 * Certifies the regular bilinear contour signature throughout every open
 * interval between exact sweep events. The event set contains every root of
 * the four affine slice-corner functions and every root of q(w), so exact
 * signs at one rational witness are invariant over each open slab.
 *
 * Singular/persistent strata are returned explicitly, never regularized.
 */
export const analyzeTrilinearSweepSlabSignatures = (values,axis) => {
  if(!Array.isArray(values)||values.length!==8||!values.every(Number.isFinite)){
    throw new Error('Trilinear sweep slab analysis requires eight finite corner values.');
  }
  const projection=PROJECTIONS.find(candidate=>candidate.axis===axis);
  if(!projection)throw new Error('Sweep axis must be x, y, or z.');
  const eventOrder=analyzeTrilinearSweepEventOrder(values,axis);
  if(eventOrder.kind==='identically-zero-event-polynomial'){
    return {
      kind:'unresolved',
      axis,
      reason:'identically-zero-event-polynomial',
      eventOrder,
      slabs:[],
    };
  }
  const persistentEdge=eventOrder.boundaryStrata.find(stratum=>stratum.kind==='coincident-sweep-edge');
  if(persistentEdge){
    return {
      kind:'unresolved',
      axis,
      reason:'persistent-zero-sweep-edge',
      eventOrder,
      slabs:[],
    };
  }
  const polynomial=exactPolynomial(values,projection);
  const rootSet=isolatePolynomialRoots(polynomial);
  const internalEvents=eventOrder.orderedEvents.map(event=>{
    const determinantSource=event.sources.find(source=>source.kind==='q-root');
    let root;
    if(determinantSource){
      root=rootSet.roots[determinantSource.index];
      if(!root)throw new Error('Ordered determinant event has no matching exact root.');
    }else if(event.root.kind==='rational'){
      root={kind:'rational',value:rationalFromText(event.root.value)};
    }else{
      throw new Error('An irrational ordered event has no determinant-root identity.');
    }
    return {...event,root};
  });
  const slabs=[];
  for(let index=0;index<internalEvents.length-1;index++){
    const leftEvent=internalEvents[index];
    const rightEvent=internalEvents[index+1];
    let witness;
    try{
      witness=witnessBetweenEvents(leftEvent,rightEvent);
    }catch(error){
      return {
        kind:'unresolved',
        axis,
        reason:'rational-slab-witness-failed',
        detail:String(error?.message??error),
        eventOrder,
        slabs,
      };
    }
    if(compareRational(witness,rational(0n))<=0||compareRational(witness,rational(1n))>=0){
      return {
        kind:'unresolved',
        axis,
        reason:'slab-witness-outside-open-unit-cell',
        eventOrder,
        slabs,
      };
    }
    const lower=sliceCornerValues(values,projection,0);
    const upper=sliceCornerValues(values,projection,1);
    const cornerSigns=lower.map((value,corner)=>exactAffineSignAt(value,upper[corner],witness));
    const determinantSign=polynomialSignAt(polynomial,witness);
    const signature=classifyBilinearSignSignature(cornerSigns,determinantSign);
    const certified=signature.kind!=='unresolved';
    slabs.push({
      index,
      fromEvent:index,
      toEvent:index+1,
      witness:rationalText(witness),
      cornerSigns,
      determinantSign,
      crossingEdges:cornerSigns.map((sign,edge)=>sign!==cornerSigns[(edge+1)%4]?edge:null).filter(edge=>edge!==null),
      signature,
      status:certified?'certified':'unresolved',
      proof:'all four affine corner functions and q(w) are root-free on this open slab; their exact signs at the rational witness are therefore invariant throughout it',
    });
  }
  const unresolvedCount=slabs.filter(slab=>slab.status==='unresolved').length;
  return {
    kind:unresolvedCount===0?'certified-slab-signatures':'partially-unresolved',
    axis,
    eventOrder,
    slabCount:slabs.length,
    unresolvedSlabCount:unresolvedCount,
    slabs,
    scope:'This certifies bilinear slice contour signatures along one sweep axis; it does not certify 3D surface connected components or event transition adjacency.',
  };
};
