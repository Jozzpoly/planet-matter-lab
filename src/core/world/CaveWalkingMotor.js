// @ts-check

const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const subtract=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const length=(a)=>Math.hypot(a[0],a[1],a[2]);
const normalize=(a,label='Vector')=>{
  const magnitude=length(a);
  if(!(magnitude>1e-10)||!Number.isFinite(magnitude))throw new Error(label+' must be finite and non-zero.');
  return scale(a,1/magnitude);
};
const point=(p)=>({x:p[0],y:p[1],z:p[2]});
const vector=(v,label)=>{
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw new Error(label+' must contain three finite components.');
  return [...v];
};
const moveTowards=(current,target,maxDelta)=>{
  const delta=subtract(target,current);
  const magnitude=length(delta);
  return magnitude<=maxDelta||magnitude===0?[...target]:add(current,scale(delta,maxDelta/magnitude));
};

export const CAVE_WALKER_BODY=Object.freeze({
  radius:0.22,
  halfSegmentLength:0.68,
  spawnClearance:0.035,
  maxSpeed:3.0,
  acceleration:18,
  braking:20,
  jumpSpeed:4.4,
  maximumFallSpeed:7.5,
  supportProbeDistance:0.10,
});

/**
 * Spawn an upright finite capsule on the inner chamber floor. Orientation is
 * established from the authored chamber frame, never from a field gradient.
 */
export const createCaveWalker=(metadata,options={})=>{
  const radial=normalize(vector(metadata?.radialDirection,'Cave radial direction'));
  const forward=normalize(vector(metadata?.tangentUp,'Cave tangent forward'));
  const right=normalize(vector(metadata?.tangentRight,'Cave tangent right'));
  const center=vector(metadata?.chamberCenter,'Cave chamber centre');
  const halfExtents=vector(metadata?.chamberHalfExtents,'Cave chamber half-extents');
  const cornerRadius=metadata?.chamberCornerRadius;
  if(!(cornerRadius>0)||!Number.isFinite(cornerRadius))throw new Error('Cave chamber corner radius must be positive.');
  const radius=options.radius??CAVE_WALKER_BODY.radius;
  const halfSegmentLength=options.halfSegmentLength??CAVE_WALKER_BODY.halfSegmentLength;
  const clearance=options.spawnClearance??CAVE_WALKER_BODY.spawnClearance;
  if(!(radius>0)||!Number.isFinite(radius)||!(halfSegmentLength>=0)||!Number.isFinite(halfSegmentLength)
    ||!(clearance>0)||!Number.isFinite(clearance))throw new Error('Invalid cave walker dimensions or spawn clearance.');

  const floorLocalOffset=-(halfExtents[2]+cornerRadius);
  const capsuleCentreOffset=floorLocalOffset+halfSegmentLength+radius+clearance;
  const position=add(center,scale(radial,capsuleCentreOffset));
  return Object.freeze({
    position:Object.freeze(position),
    velocity:Object.freeze([0,0,0]),
    verticalSpeed:0,
    forward:Object.freeze(forward),
    up:Object.freeze(radial),
    right:Object.freeze(right),
    radius,
    halfSegmentLength,
    grounded:false,
    collisionStatus:'spawned',
    lastQueryStatus:'not-queried',
    collisionAuthority:'approximate-stored-trilinear-reference',
  });
};

const isFootSupportWitness=(result,startCenter,up,displacement,halfSegmentLength,radius)=>{
  const witness=result?.witness;
  if(!witness?.position||!Number.isFinite(witness.time))return false;
  const centerAt=add(startCenter,scale(up,displacement*witness.time));
  const relative=[
    witness.position.x-centerAt[0],
    witness.position.y-centerAt[1],
    witness.position.z-centerAt[2],
  ];
  return dot(relative,up)<=-halfSegmentLength-radius*0.25;
};

const sweep=(query,walker,start,end)=>{
  const result=query.querySweptCapsule({
    startCenter:point(start),
    endCenter:point(end),
    upStart:walker.up,
    upEnd:walker.up,
    radius:walker.radius,
    halfSegmentLength:walker.halfSegmentLength,
  });
  if(result.world?.id!==query.world.id||result.world?.revision!==query.world.revision){
    return {status:'unresolved',reason:'Swept query returned a different world identity or revision.'};
  }
  return result;
};

/**
 * Advance one deterministic fixed step.
 *
 * Locomotion is tangent to the authored chamber floor. Gravity and movement
 * are swept separately so a downward support contact does not cancel safe
 * lateral motion. Support is a short downward capsule sweep; it is not guessed
 * from the field gradient. Any unresolved sweep stops the affected movement.
 */
export const stepCaveWalker=(walker,query,input={},deltaSeconds=1/60)=>{
  if(!(deltaSeconds>0)||deltaSeconds>0.05||!Number.isFinite(deltaSeconds))throw new Error('Cave walker requires a fixed step in (0, 0.05] seconds.');
  if(!query||typeof query.querySweptCapsule!=='function'||typeof query.sampleGravity!=='function'||!query.world){
    throw new Error('Cave walker requires revision-bound swept-capsule and gravity queries.');
  }
  const forwardInput=clamp(input.forward??0,-1,1);
  const strafeInput=clamp(input.strafe??0,-1,1);
  if(!Number.isFinite(forwardInput)||!Number.isFinite(strafeInput))throw new Error('Cave walker input must be finite.');

  const gravity=query.sampleGravity(point(walker.position));
  if(gravity.status!=='resolved'||!Array.isArray(gravity.acceleration)||gravity.acceleration.length!==3
    ||!gravity.acceleration.every(Number.isFinite)){
    return Object.freeze({...walker,grounded:walker.grounded,collisionStatus:'unresolved-gravity',lastQueryStatus:gravity.status});
  }

  const up=normalize(walker.up);
  const forward=normalize(subtract(walker.forward,scale(up,dot(walker.forward,up))));
  const right=normalize(walker.right??[
    forward[1]*up[2]-forward[2]*up[1],
    forward[2]*up[0]-forward[0]*up[2],
    forward[0]*up[1]-forward[1]*up[0],
  ]);
  let direction=add(scale(forward,forwardInput),scale(right,strafeInput));
  if(length(direction)>1)direction=normalize(direction);

  const currentHorizontal=subtract(walker.velocity,scale(up,dot(walker.velocity,up)));
  const targetHorizontal=scale(direction,CAVE_WALKER_BODY.maxSpeed);
  const hasInput=length(direction)>1e-8;
  let horizontalVelocity=moveTowards(
    currentHorizontal,
    targetHorizontal,
    (hasInput?CAVE_WALKER_BODY.acceleration:CAVE_WALKER_BODY.braking)*deltaSeconds,
  );
  let position=[...walker.position];
  let collisionStatus=walker.collisionStatus;
  let lastQueryStatus='not-needed';
  let horizontalMoved=false;

  const horizontalDelta=scale(horizontalVelocity,deltaSeconds);
  if(length(horizontalDelta)>1e-8){
    const result=sweep(query,walker,position,add(position,horizontalDelta));
    lastQueryStatus=result.status;
    if(result.status==='clear'){
      position=add(position,horizontalDelta);
      horizontalMoved=true;
      collisionStatus='moving';
    }else if(result.status==='blocked'){
      horizontalVelocity=[0,0,0];
      collisionStatus='wall-blocked';
    }else{
      return Object.freeze({...walker,velocity:Object.freeze([0,0,0]),grounded:walker.grounded,
        collisionStatus:'unresolved-horizontal',lastQueryStatus:result.status});
    }
  }

  let grounded=Boolean(walker.grounded);
  let verticalSpeed=walker.verticalSpeed??0;
  const jumpRequested=Boolean(input.jump)&&grounded;

  if(jumpRequested){
    grounded=false;
    verticalSpeed=CAVE_WALKER_BODY.jumpSpeed;
    collisionStatus='jumping';
  }

  if((grounded&&horizontalMoved)||(!grounded&&!jumpRequested&&verticalSpeed<=0)){
    const probeDistance=CAVE_WALKER_BODY.supportProbeDistance;
    const supportEnd=subtract(position,scale(up,probeDistance));
    const support=sweep(query,walker,position,supportEnd);
    lastQueryStatus=support.status;
    if(support.status==='blocked'){
      if(isFootSupportWitness(support,position,up,-probeDistance,walker.halfSegmentLength,walker.radius)){
        grounded=true;
        verticalSpeed=0;
        if(collisionStatus==='moving'||collisionStatus==='spawned')collisionStatus='grounded';
      }else if(walker.grounded&&horizontalMoved){
        return Object.freeze({...walker,velocity:Object.freeze([0,0,0]),grounded:true,
          collisionStatus:'unresolved-support',lastQueryStatus:'blocked-without-foot-witness'});
      }else{
        grounded=false;
        collisionStatus='blocked-without-support';
      }
    }else if(support.status==='clear'){
      grounded=false;
    }else{
      return Object.freeze({...walker,velocity:Object.freeze([0,0,0]),grounded:walker.grounded,
        collisionStatus:'unresolved-support',lastQueryStatus:support.status});
    }
  }

  if(grounded&&!jumpRequested){
    verticalSpeed=0;
  }else{
    verticalSpeed=clamp(verticalSpeed+dot(gravity.acceleration,up)*deltaSeconds,
      -CAVE_WALKER_BODY.maximumFallSpeed,CAVE_WALKER_BODY.jumpSpeed);
    if(Math.abs(verticalSpeed)>1e-8){
      const verticalDelta=scale(up,verticalSpeed*deltaSeconds);
      const verticalResult=sweep(query,walker,position,add(position,verticalDelta));
      lastQueryStatus=verticalResult.status;
      if(verticalResult.status==='clear'){
        position=add(position,verticalDelta);
        collisionStatus=verticalSpeed<0?'falling':'rising';
      }else if(verticalResult.status==='blocked'){
        if(verticalSpeed<0&&isFootSupportWitness(verticalResult,position,up,verticalSpeed*deltaSeconds,walker.halfSegmentLength,walker.radius)){
          grounded=true;
          collisionStatus='grounded';
        }else{
          grounded=false;
          collisionStatus=verticalSpeed<0?'blocked-without-support':'ceiling-blocked';
        }
        verticalSpeed=0;
      }else{
        return Object.freeze({...walker,position:Object.freeze(position),velocity:Object.freeze([0,0,0]),
          verticalSpeed:0,grounded:false,collisionStatus:'unresolved-vertical',lastQueryStatus:verticalResult.status});
      }
    }
  }

  const velocity=add(horizontalVelocity,scale(up,verticalSpeed));
  if(grounded&&collisionStatus==='moving')collisionStatus='grounded';
  return Object.freeze({
    ...walker,
    position:Object.freeze(position),
    velocity:Object.freeze(velocity),
    verticalSpeed,
    grounded,
    collisionStatus,
    lastQueryStatus,
  });
};
