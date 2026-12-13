// @ts-check
import { extractTrilinearPlaneSegments } from '../core/surface/trilinearPlaneSection.js';
import { analyzeSectionTopology, extractTrianglePlaneSegments } from '../core/surface/topologySection.js';
import { measureCircleContourAgreement } from '../core/surface/sectionCircleMetrics.js';
import { createCaveCameraPreset } from '../core/world/CaveCameraPresets.js';

const RAY_VERTEX = `#version 300 es
precision highp float;
out vec2 vUv;
void main(){
  vec2 p = gl_VertexID == 0 ? vec2(-1.0,-1.0) : (gl_VertexID == 1 ? vec2(3.0,-1.0) : vec2(-1.0,3.0));
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p,0.0,1.0);
}`;

const RAY_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
in vec2 vUv;
out vec4 outColor;
uniform sampler3D uField;
uniform vec3 uCamera;
uniform vec3 uForward;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uGridOrigin;
uniform vec3 uGridMax;
uniform vec2 uResolution;
uniform float uAspect;
uniform float uFovScale;
uniform float uCellSize;
uniform float uRadius;
uniform float uTunnelRadius;
uniform float uNear;
uniform float uFar;
uniform int uVertexResolution;
uniform int uMode;
uniform bool uClipEnabled;
uniform float uClipX;
uniform float uClipSign;

float analyticDistance(vec3 p){
  float host = length(p) - uRadius;
  float tunnelAir = uTunnelRadius - length(p.yz);
  return max(host,tunnelAir);
}

float fieldDistance(vec3 p){
  vec3 q = (p-uGridOrigin)/uCellSize;
  vec3 qClamped = clamp(q,vec3(0.0),vec3(float(uVertexResolution-1)));
  ivec3 base = ivec3(floor(qClamped));
  base = clamp(base,ivec3(0),ivec3(uVertexResolution-2));
  vec3 f = clamp(qClamped-vec3(base),0.0,1.0);
  ivec3 p000=base;
  ivec3 p100=base+ivec3(1,0,0);
  ivec3 p010=base+ivec3(0,1,0);
  ivec3 p110=base+ivec3(1,1,0);
  ivec3 p001=base+ivec3(0,0,1);
  ivec3 p101=base+ivec3(1,0,1);
  ivec3 p011=base+ivec3(0,1,1);
  ivec3 p111=base+ivec3(1,1,1);
  float c000=texelFetch(uField,p000,0).r;
  float c100=texelFetch(uField,p100,0).r;
  float c010=texelFetch(uField,p010,0).r;
  float c110=texelFetch(uField,p110,0).r;
  float c001=texelFetch(uField,p001,0).r;
  float c101=texelFetch(uField,p101,0).r;
  float c011=texelFetch(uField,p011,0).r;
  float c111=texelFetch(uField,p111,0).r;
  float x00=mix(c000,c100,f.x);
  float x10=mix(c010,c110,f.x);
  float x01=mix(c001,c101,f.x);
  float x11=mix(c011,c111,f.x);
  return mix(mix(x00,x10,f.y),mix(x01,x11,f.y),f.z);
}

float sceneDistance(vec3 p){ return uMode==0 ? analyticDistance(p) : fieldDistance(p); }

bool intersectSphereBound(vec3 ro,vec3 rd,out float tNear,out float tFar){
  float bound=uRadius+uCellSize*1.35;
  float b=dot(ro,rd);
  float c=dot(ro,ro)-bound*bound;
  float h=b*b-c;
  if(h<0.0)return false;
  float root=sqrt(h);
  tNear=-b-root;tFar=-b+root;
  return tFar>=max(tNear,0.0);
}

void main(){
  vec2 screen=vUv*2.0-1.0;
  vec3 rd=normalize(uForward + uRight*(screen.x*uAspect*uFovScale) + uUp*(screen.y*uFovScale));
  float tNear,tFar;
  if(!intersectSphereBound(uCamera,rd,tNear,tFar)){
    vec3 bg=mix(vec3(0.010,0.018,0.026),vec3(0.025,0.042,0.055),clamp(vUv.y,0.0,1.0));
    gl_FragDepth=1.0; outColor=vec4(bg,1.0); return;
  }
  float previousT=max(tNear,0.0);
  float previousD=sceneDistance(uCamera+rd*previousT);
  bool found=false;
  vec3 hit=vec3(0.0);
  for(int i=0;i<512;i++){
    float adaptiveStep=clamp(abs(previousD)*0.48,uCellSize*0.18,uCellSize*0.78);
    float nextT=previousT+adaptiveStep;
    if(nextT>tFar) break;
    float nextD=sceneDistance(uCamera+rd*nextT);
    if((previousD<=0.0 && nextD>=0.0)||(previousD>=0.0 && nextD<=0.0)){
      float lo=previousT;
      float hi=nextT;
      float dlo=previousD;
      for(int j=0;j<6;j++){
        float mid=(lo+hi)*0.5;
        float dm=sceneDistance(uCamera+rd*mid);
        if((dlo<=0.0 && dm<=0.0)||(dlo>=0.0 && dm>=0.0)){lo=mid;dlo=dm;}else{hi=mid;}
      }
      float hitT=(lo+hi)*0.5;
      vec3 candidate=uCamera+rd*hitT;
      bool clipped=uClipEnabled && ((candidate.x-uClipX)*uClipSign>0.0);
      if(!clipped){hit=candidate;found=true;break;}
      previousT=hitT+adaptiveStep*0.35;
      previousD=sceneDistance(uCamera+rd*previousT);
    }else{
      previousT=nextT;
      previousD=nextD;
    }
  }
  if(!found){
    vec3 bg=mix(vec3(0.010,0.018,0.026),vec3(0.025,0.042,0.055),clamp(vUv.y,0.0,1.0));
    gl_FragDepth=1.0; outColor=vec4(bg,1.0); return;
  }
  float e=uCellSize*0.18;
  vec3 n;
  if(uMode==0){
    n=normalize(vec3(
      analyticDistance(hit+vec3(e,0,0))-analyticDistance(hit-vec3(e,0,0)),
      analyticDistance(hit+vec3(0,e,0))-analyticDistance(hit-vec3(0,e,0)),
      analyticDistance(hit+vec3(0,0,e))-analyticDistance(hit-vec3(0,0,e))));
  }else{
    n=normalize(vec3(
      fieldDistance(hit+vec3(e,0,0))-fieldDistance(hit-vec3(e,0,0)),
      fieldDistance(hit+vec3(0,e,0))-fieldDistance(hit-vec3(0,e,0)),
      fieldDistance(hit+vec3(0,0,e))-fieldDistance(hit-vec3(0,0,e))));
  }
  vec3 lightDir=normalize(vec3(-0.45,0.72,0.58));
  float diffuse=max(dot(n,lightDir),0.16);
  float fresnel=pow(1.0-max(dot(n,-rd),0.0),2.3);
  vec3 base=uMode==0?vec3(0.22,0.56,0.54):vec3(0.38,0.49,0.66);
  vec3 color=base*(0.34+0.72*diffuse)+vec3(0.20,0.48,0.55)*fresnel*0.34;
  float viewDistance=max(dot(hit-uCamera,uForward),uNear);
  float ndcDepth=(uFar+uNear)/(uFar-uNear)-(2.0*uFar*uNear)/((uFar-uNear)*viewDistance);
  gl_FragDepth=clamp(ndcDepth*0.5+0.5,0.0,1.0);
  outColor=vec4(color,1.0);
}`;

const GEOMETRY_VERTEX = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aNormal;
uniform mat4 uViewProjection;
out vec3 vWorld;
out vec3 vNormal;
void main(){vWorld=aPosition;vNormal=aNormal;gl_Position=uViewProjection*vec4(aPosition,1.0);}`;

const GEOMETRY_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNormal;
out vec4 outColor;
uniform bool uClipEnabled;
uniform float uClipX;
uniform float uClipSign;
uniform vec3 uColor;
void main(){
  if(uClipEnabled && ((vWorld.x-uClipX)*uClipSign>0.0)) discard;
  vec3 n=normalize(vNormal);
  float diffuse=max(dot(n,normalize(vec3(-0.45,0.72,0.58))),0.18);
  float rim=pow(1.0-abs(dot(n,normalize(vec3(0.0,0.0,1.0)))),2.0)*0.10;
  outColor=vec4(uColor*(0.38+0.72*diffuse)+vec3(rim),1.0);
}`;

const SIMPLE_VERTEX = `#version 300 es
precision highp float;
in vec3 aPosition;
uniform mat4 uViewProjection;
uniform float uPointSize;
void main(){gl_Position=uViewProjection*vec4(aPosition,1.0);gl_PointSize=uPointSize;}`;

const SIMPLE_FRAGMENT = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec4 uColor;
uniform bool uRoundPoint;
void main(){if(uRoundPoint){vec2 p=gl_PointCoord*2.0-1.0;if(dot(p,p)>1.0)discard;}outColor=uColor;}`;

const CAP_VERTEX = `#version 300 es
precision highp float;
in vec3 aPosition;
uniform mat4 uViewProjection;
uniform float uClipX;
out vec3 vWorld;
void main(){vWorld=vec3(uClipX,aPosition.y,aPosition.z);gl_Position=uViewProjection*vec4(vWorld,1.0);}`;

const CAP_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
in vec3 vWorld;
out vec4 outColor;
uniform sampler3D uField;
uniform vec3 uGridOrigin;
uniform float uCellSize;
uniform int uVertexResolution;
float fieldDistance(vec3 p){
  vec3 q=clamp((p-uGridOrigin)/uCellSize,0.0,float(uVertexResolution-1));
  ivec3 base=clamp(ivec3(floor(q)),ivec3(0),ivec3(uVertexResolution-2));
  vec3 f=clamp(q-vec3(base),0.0,1.0);
  float c000=texelFetch(uField,base,0).r;
  float c100=texelFetch(uField,base+ivec3(1,0,0),0).r;
  float c010=texelFetch(uField,base+ivec3(0,1,0),0).r;
  float c110=texelFetch(uField,base+ivec3(1,1,0),0).r;
  float c001=texelFetch(uField,base+ivec3(0,0,1),0).r;
  float c101=texelFetch(uField,base+ivec3(1,0,1),0).r;
  float c011=texelFetch(uField,base+ivec3(0,1,1),0).r;
  float c111=texelFetch(uField,base+ivec3(1,1,1),0).r;
  float x00=mix(c000,c100,f.x),x10=mix(c010,c110,f.x);
  float x01=mix(c001,c101,f.x),x11=mix(c011,c111,f.x);
  return mix(mix(x00,x10,f.y),mix(x01,x11,f.y),f.z);
}
void main(){
  float d=fieldDistance(vWorld);
  if(d>0.0)discard;
  float edge=1.0-smoothstep(uCellSize*0.025,uCellSize*0.10,abs(d));
  vec3 base=vec3(0.055,0.20,0.24);
  vec3 edgeColor=vec3(0.16,0.50,0.53);
  outColor=vec4(mix(base,edgeColor,edge*0.42),1.0);
}`;

const compileShader = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to allocate WebGL shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Unknown shader compilation error.';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
};

const createProgram = (gl, vertexSource, fragmentSource) => {
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to allocate WebGL program.');
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || 'Unknown program link error.';
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
};

const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const scale = (a,s) => [a[0]*s,a[1]*s,a[2]*s];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normalize = (a) => {const n=Math.hypot(...a)||1;return [a[0]/n,a[1]/n,a[2]/n];};
const drainGlErrors = (gl) => {
  const names = new Map([
    [gl.INVALID_ENUM, 'INVALID_ENUM'],
    [gl.INVALID_VALUE, 'INVALID_VALUE'],
    [gl.INVALID_OPERATION, 'INVALID_OPERATION'],
    [gl.OUT_OF_MEMORY, 'OUT_OF_MEMORY'],
    [gl.CONTEXT_LOST_WEBGL, 'CONTEXT_LOST_WEBGL'],
  ]);
  const errors = [];
  for (let index = 0; index < 16; index += 1) {
    const code = gl.getError();
    if (code === gl.NO_ERROR) break;
    errors.push({
      code,
      hex: '0x' + code.toString(16),
      name: names.get(code) ?? 'UNKNOWN_WEBGL_ERROR',
    });
  }
  return errors;
};


const lookAtView = (eye, target, preferredUp=[0,1,0]) => {
  const forward = normalize(sub(target,eye));
  let rightVector = cross(forward,preferredUp);
  if (Math.hypot(...rightVector)<1e-5) {
    const fallback=Math.abs(forward[2])<0.9?[0,0,1]:[1,0,0];
    rightVector=cross(forward,fallback);
  }
  const right=normalize(rightVector);
  const up = normalize(cross(right,forward));
  const view = new Float32Array(16);
  view[0]=right[0];view[1]=up[0];view[2]=-forward[0];view[3]=0;
  view[4]=right[1];view[5]=up[1];view[6]=-forward[1];view[7]=0;
  view[8]=right[2];view[9]=up[2];view[10]=-forward[2];view[11]=0;
  view[12]=-dot(right,eye);view[13]=-dot(up,eye);view[14]=dot(forward,eye);view[15]=1;
  return {view,forward,right,up};
};

const perspective = (fovY, aspect, near, far) => {
  const f=1/Math.tan(fovY/2);
  const out=new Float32Array(16);
  out[0]=f/aspect;out[5]=f;out[10]=(far+near)/(near-far);out[11]=-1;out[14]=(2*far*near)/(near-far);
  return out;
};

const multiply4 = (a,b) => {
  const out=new Float32Array(16);
  for(let col=0;col<4;col++)for(let row=0;row<4;row++){
    out[col*4+row]=a[row]*b[col*4]+a[4+row]*b[col*4+1]+a[8+row]*b[col*4+2]+a[12+row]*b[col*4+3];
  }
  return out;
};

const toWorldSegments = (segments, x) => {
  const output=new Float32Array(segments.length/4*6);
  for(let i=0,j=0;i<segments.length;i+=4,j+=6){
    output[j]=x;output[j+1]=segments[i];output[j+2]=segments[i+1];
    output[j+3]=x;output[j+4]=segments[i+2];output[j+5]=segments[i+3];
  }
  return output;
};

const analyticContours = (x, radius, tunnelRadius) => {
  const outer=Math.sqrt(Math.max(0,radius*radius-x*x));
  if(outer<=tunnelRadius||Math.abs(x)>=radius)return new Float32Array();
  const output=[];
  for(const r of [outer,tunnelRadius]){
    const count=192;
    for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2,b=(i+1)/count*Math.PI*2;
      output.push(x,Math.cos(a)*r,Math.sin(a)*r,x,Math.cos(b)*r,Math.sin(b)*r);
    }
  }
  return new Float32Array(output);
};

export const buildMeshData = (positions) => {
  const output=new Float32Array(positions.length/9*18);
  // j advances only as the six interleaved floats are written for each vertex.
  for(let i=0,j=0;i<positions.length;i+=9){
    const a=[positions[i],positions[i+1],positions[i+2]];
    const b=[positions[i+3],positions[i+4],positions[i+5]];
    const c=[positions[i+6],positions[i+7],positions[i+8]];
    const n=normalize(cross(sub(b,a),sub(c,a)));
    for(const p of [a,b,c]){output[j++]=p[0];output[j++]=p[1];output[j++]=p[2];output[j++]=n[0];output[j++]=n[1];output[j++]=n[2];}
  }
  return output;
};


const buildUnitCapsuleData = (longitudeSegments=16,hemisphereSegments=8,halfSegmentRatio=0.68/0.22) => {
  const rings=[];
  for(let index=0;index<=hemisphereSegments;index++){
    const angle=-Math.PI/2+(Math.PI/2)*index/hemisphereSegments;
    rings.push({centerY:-halfSegmentRatio,angle});
  }
  for(let index=0;index<=hemisphereSegments;index++){
    const angle=(Math.PI/2)*index/hemisphereSegments;
    rings.push({centerY:halfSegmentRatio,angle});
  }
  const output=[];
  const vertex=(ring,longitude)=>{
    const theta=2*Math.PI*longitude/longitudeSegments;
    const radial=Math.cos(ring.angle);
    const nx=radial*Math.cos(theta),ny=Math.sin(ring.angle),nz=radial*Math.sin(theta);
    return {position:[nx,ring.centerY+ny,nz],normal:[nx,ny,nz]};
  };
  const emit=(a,b,c)=>{
    for(const entry of [a,b,c])output.push(...entry.position,...entry.normal);
  };
  for(let ring=0;ring<rings.length-1;ring++){
    for(let longitude=0;longitude<longitudeSegments;longitude++){
      const next=(longitude+1)%longitudeSegments;
      const a=vertex(rings[ring],longitude);
      const b=vertex(rings[ring+1],longitude);
      const c=vertex(rings[ring+1],next);
      const d=vertex(rings[ring],next);
      emit(a,b,c);emit(a,c,d);
    }
  }
  return new Float32Array(output);
};

const buildUnitSphereData = (longitudeSegments=16,latitudeSegments=10) => {
  const output=[];
  const point=(latitude,longitude)=>{
    const y=Math.sin(latitude);
    const ring=Math.cos(latitude);
    return [ring*Math.cos(longitude),y,ring*Math.sin(longitude)];
  };
  const emit=(p)=>{
    output.push(p[0],p[1],p[2],p[0],p[1],p[2]);
  };
  for(let latitude=0;latitude<latitudeSegments;latitude++){
    const a=-Math.PI/2+Math.PI*latitude/latitudeSegments;
    const b=-Math.PI/2+Math.PI*(latitude+1)/latitudeSegments;
    for(let longitude=0;longitude<longitudeSegments;longitude++){
      const c=2*Math.PI*longitude/longitudeSegments;
      const d=2*Math.PI*(longitude+1)/longitudeSegments;
      const p00=point(a,c),p01=point(a,d),p10=point(b,c),p11=point(b,d);
      emit(p00);emit(p10);emit(p11);
      emit(p00);emit(p11);emit(p01);
    }
  }
  return new Float32Array(output);
};

const createBoundaryPoints = (grid) => {
  const out=[];const n=grid.vertexResolution;const threshold=grid.cellSize*0.78;
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const value=grid.value(x,y,z);
    if(Math.abs(value)>threshold)continue;
    const p=grid.vertexPosition(x,y,z);out.push(p.x,p.y,p.z);
  }
  return new Float32Array(out);
};

export class PlanetVolumeViewport {
  /** @param {HTMLCanvasElement} canvas @param {ReturnType<import('../core/planetSpecimen.js').createPlanetSpecimen>} specimen */
  constructor(canvas,specimen){
    this.canvas=canvas;this.specimen=specimen;this.gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:true,powerPreference:'high-performance'});
    if(!this.gl)throw new Error('WebGL2 context is unavailable.');
    const debugRenderer=this.gl.getExtension('WEBGL_debug_renderer_info');
    this.rendererName=String(debugRenderer
      ? this.gl.getParameter(debugRenderer.UNMASKED_RENDERER_WEBGL)
      : this.gl.getParameter(this.gl.RENDERER) || 'WebGL2 renderer');
    this.softwareRenderer=/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(this.rendererName);
    this.meshOnly=specimen.metadata.viewerProfile==='cave-inspect-v0';this.renderDiagnosticsEnabled=false;
    this.mode=this.meshOnly?'mesh':'field';this.clipEnabled=false;this.clipX=specimen.metadata.radius*0.3;this.clipSign=1;this.showSamples=false;this.probePoint=null;
    this.presenceView=false;this.pawnState=null;this.pawnUnitData=null;
    this.target=Array.isArray(specimen.metadata.initialTarget)?[...specimen.metadata.initialTarget]:[0,0,0];
    this.distance=specimen.metadata.initialDistance??specimen.metadata.radius*2.5;
    this.yaw=specimen.metadata.initialYaw??0.78;this.pitch=specimen.metadata.initialPitch??0.26;this.drag=null;
    this.near=0.03;this.far=specimen.metadata.radius*12;this.lastRenderDiagnostics=null;
    this.createPrograms();this.createBuffers();this.createFieldTexture();this.createGeometry();
    this.sectionBuffers=this.meshOnly?null:this.updateSection(this.clipX);
    this.resizeObserver=new ResizeObserver(()=>this.draw());this.resizeObserver.observe(canvas);
    this.bindInput();this.draw();
  }

  createPrograms(){
    const gl=this.gl;
    this.rayProgram=createProgram(gl,RAY_VERTEX,RAY_FRAGMENT);
    this.geometryProgram=createProgram(gl,GEOMETRY_VERTEX,GEOMETRY_FRAGMENT);
    this.simpleProgram=createProgram(gl,SIMPLE_VERTEX,SIMPLE_FRAGMENT);
    this.capProgram=createProgram(gl,CAP_VERTEX,CAP_FRAGMENT);
    this.rayVao=gl.createVertexArray();
    this.meshBuffer=gl.createBuffer();this.simpleBuffer=gl.createBuffer();this.capBuffer=gl.createBuffer();this.probeBuffer=gl.createBuffer();this.pawnBuffer=gl.createBuffer();
    this.lineBuffers={truth:gl.createBuffer(),field:gl.createBuffer(),mesh:gl.createBuffer()};
    this.fieldTexture=gl.createTexture();
  }

  createBuffers(){
    const gl=this.gl;gl.bindVertexArray(this.rayVao);gl.bindVertexArray(null);
  }

  createFieldTexture(){
    const gl=this.gl;const {grid,metadata}=this.specimen;const r=grid.vertexResolution;
    const values=Float32Array.from(grid.values);
    gl.bindTexture(gl.TEXTURE_3D,this.fieldTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);
    gl.texImage3D(gl.TEXTURE_3D,0,gl.R32F,r,r,r,0,gl.RED,gl.FLOAT,values);
    const uploadError=gl.getError();
    gl.bindTexture(gl.TEXTURE_3D,null);
    if(uploadError!==gl.NO_ERROR)throw new Error(`3D scalar texture upload failed (WebGL error 0x${uploadError.toString(16)}).`);
    this.gpuFieldBytes=values.byteLength;
    this.vertexResolution=r;
    this.gridOrigin=[metadata.gridOrigin.x,metadata.gridOrigin.y,metadata.gridOrigin.z];
    this.gridMax=[metadata.gridMax.x,metadata.gridMax.y,metadata.gridMax.z];
  }

  createGeometry(){
    const gl=this.gl;const {mesh,grid}=this.specimen;
    this.pawnUnitData=buildUnitSphereData(16,10);
    this.pawnCapsuleUnitData=buildUnitCapsuleData(16,8,0.68/0.22);
    this.meshData=buildMeshData(mesh.positions);this.meshVertexCount=this.meshData.length/6;
    gl.bindBuffer(gl.ARRAY_BUFFER,this.meshBuffer);gl.bufferData(gl.ARRAY_BUFFER,this.meshData,gl.STATIC_DRAW);
    this.meshBoundaryPoints=createBoundaryPoints(grid);this.samplePointCount=this.meshBoundaryPoints.length/3;
    gl.bindBuffer(gl.ARRAY_BUFFER,this.simpleBuffer);gl.bufferData(gl.ARRAY_BUFFER,this.meshBoundaryPoints,gl.STATIC_DRAW);
    const y0=this.gridOrigin[1],z0=this.gridOrigin[2],y1=this.gridMax[1],z1=this.gridMax[2];
    this.capVertices=new Float32Array([0,y0,z0,0,y1,z0,0,y1,z1,0,y0,z0,0,y1,z1,0,y0,z1]);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.capBuffer);gl.bufferData(gl.ARRAY_BUFFER,this.capVertices,gl.STATIC_DRAW);
  }

  clampCameraTarget(target){
    const limit=this.specimen.metadata.radius*10;
    return target.map((value)=>Math.max(-limit,Math.min(limit,value)));
  }

  bindInput(){
    this.canvas.addEventListener('contextmenu',(event)=>event.preventDefault());
    this.canvas.addEventListener('pointerdown',(event)=>{
      this.canvas.focus();this.drag={x:event.clientX,y:event.clientY,button:event.button,shift:event.shiftKey};
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener('pointermove',(event)=>{
      if(!this.drag)return;const dx=event.clientX-this.drag.x,dy=event.clientY-this.drag.y;
      if(this.drag.button===2||this.drag.shift){
        if(this.presenceView){
          this.distance=Math.max(0.65,Math.min(this.specimen.metadata.radius*3,this.distance*Math.exp(dy*0.006)));
        }else{
          const camera=this.camera();const amount=this.distance*0.0017;
          this.target=this.clampCameraTarget(add(this.target,add(scale(camera.right,-dx*amount),scale(camera.up,dy*amount))));
        }
      }else{
        this.yaw-=dx*0.006;this.pitch=Math.max(-1.35,Math.min(1.35,this.pitch+dy*0.006));
      }
      this.drag.x=event.clientX;this.drag.y=event.clientY;this.draw();
    });
    const end=()=>{const changed=Boolean(this.drag);this.drag=null;if(changed&&!this.presenceView)this.canvas.dispatchEvent(new CustomEvent('pml:viewchange'));};
    this.canvas.addEventListener('pointerup',end);this.canvas.addEventListener('pointercancel',end);
    this.canvas.addEventListener('wheel',(event)=>{event.preventDefault();this.distance=Math.max(this.presenceView?0.65:0.35,Math.min(this.presenceView?this.specimen.metadata.radius*3:this.specimen.metadata.radius*10,this.distance*Math.exp(event.deltaY*0.001)));this.draw();if(!this.presenceView)this.canvas.dispatchEvent(new CustomEvent('pml:viewchange'));},{passive:false});
    window.addEventListener('keydown',(event)=>{
      if(this.presenceView)return;
      if(!['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'].includes(event.code))return;
      if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||event.target instanceof HTMLButtonElement)return;
      event.preventDefault();const camera=this.camera();const step=this.specimen.metadata.cellSize*0.65;
      if(event.code==='KeyW')this.target=add(this.target,scale(camera.forward,step));
      if(event.code==='KeyS')this.target=add(this.target,scale(camera.forward,-step));
      if(event.code==='KeyA')this.target=add(this.target,scale(camera.right,-step));
      if(event.code==='KeyD')this.target=add(this.target,scale(camera.right,step));
      if(event.code==='KeyQ')this.target=add(this.target,scale(camera.up,-step));
      if(event.code==='KeyE')this.target=add(this.target,scale(camera.up,step));
      this.target=this.clampCameraTarget(this.target);
      this.draw();this.canvas.dispatchEvent(new CustomEvent('pml:viewchange'));
    });
  }

  camera(){
    if(this.presenceView&&this.pawnState){
      const pawn=this.pawnState;
      const up=normalize(pawn.up);
      const forward=normalize(sub(pawn.forward,scale(up,dot(pawn.forward,up))));
      const right=normalize(cross(forward,up));
      const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
      const horizontal=add(scale(forward,-Math.cos(this.yaw)*cp),scale(right,Math.sin(this.yaw)*cp));
      const target=add(pawn.position,scale(up,pawn.radius*0.25));
      const offset=scale(add(horizontal,scale(up,sp)),this.distance);
      const position=add(target,offset);
      const basis=lookAtView(position,target,up);
      return {position,target,forward:basis.forward,right:basis.right,up:basis.up};
    }
    const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
    const offset=[Math.sin(this.yaw)*cp*this.distance,sp*this.distance,Math.cos(this.yaw)*cp*this.distance];
    const position=add(this.target,offset);const basis=lookAtView(position,this.target);
    return {position,target:[...this.target],forward:basis.forward,right:basis.right,up:basis.up};
  }

  viewProjection(){
    const camera=this.camera();const rect=this.canvas.getBoundingClientRect();const aspect=Math.max(0.1,rect.width/Math.max(1,rect.height));
    const projection=perspective(Math.PI/4,aspect,this.near,this.far);const view=lookAtView(camera.position,camera.target??this.target,camera.up).view;
    return {matrix:multiply4(projection,view),camera,aspect};
  }

  getCameraState(){return {yaw:this.yaw,pitch:this.pitch,distance:this.distance,target:[...this.target]};}
  setCameraState(state){
    const values=[state?.yaw,state?.pitch,state?.distance,...(Array.isArray(state?.target)?state.target:[])];
    if(values.length!==6||values.some((value)=>!Number.isFinite(value)))throw new Error('Camera pose must contain six finite values.');
    const radius=this.specimen.metadata.radius;
    if(Math.abs(state.yaw)>1e6||state.pitch< -1.53||state.pitch>1.53||state.distance<0.35||state.distance>radius*10
      ||state.target.some((value)=>Math.abs(value)>radius*10))throw new Error('Camera pose is outside the supported range.');
    this.yaw=state.yaw;this.pitch=state.pitch;this.distance=state.distance;this.target=[...state.target];this.draw();
  }
  setMode(mode){if(this.meshOnly&&!['field','mesh'].includes(mode))throw new Error('CAVE-001 Inspect supports stored field or its disposable mesh projection.');this.mode=mode;this.draw();}
  setPresenceMode(enabled){
    this.presenceView=Boolean(enabled);
    this.drag=null;
    if(this.presenceView){this.yaw=0;this.pitch=0.20;this.distance=3.4;}
    this.draw();
  }
  setPawnState(state){this.pawnState=state;this.draw();}
  setClip(enabled,x=this.clipX,sign=this.clipSign){if(this.meshOnly){this.clipEnabled=false;this.draw();return null;}this.clipEnabled=enabled;this.clipX=x;this.clipSign=sign;this.updateSection(x);this.draw();return this.sectionBuffers;}
  setSamples(enabled){this.showSamples=enabled;this.draw();}
  
  pointOnClipPlaneFromClient(clientX,clientY){
    const rect=this.canvas.getBoundingClientRect();
    if(!(rect.width>0)||!(rect.height>0))return null;
    const camera=this.camera();
    const ndcX=((clientX-rect.left)/rect.width)*2-1;
    const ndcY=1-((clientY-rect.top)/rect.height)*2;
    const fovScale=Math.tan(Math.PI/8);
    const aspect=rect.width/rect.height;
    const direction=normalize(add(camera.forward,add(
      scale(camera.right,ndcX*aspect*fovScale),
      scale(camera.up,ndcY*fovScale),
    )));
    if(Math.abs(direction[0])<1e-7)return null;
    const distance=(this.clipX-camera.position[0])/direction[0];
    if(!Number.isFinite(distance)||distance<0)return null;
    const point=add(camera.position,scale(direction,distance));
    return {x:this.clipX,y:point[1],z:point[2]};
  }

  setProbe(point){
    this.probePoint=point?new Float32Array([point.x,point.y,point.z]):null;
    if(this.probePoint){
      const gl=this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER,this.probeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,this.probePoint,gl.DYNAMIC_DRAW);
    }
    this.draw();
  }

  setCameraPose(position,target){
    const offset=sub(position,target);
    const distance=Math.hypot(...offset);
    const radius=this.specimen.metadata.radius;
    if(!Number.isFinite(distance)||distance<0.35||distance>radius*10
      ||!position.every(Number.isFinite)||!target.every(Number.isFinite)){
      throw new Error('Camera pose is outside the supported range.');
    }
    this.target=[...target];
    this.distance=distance;
    this.yaw=Math.atan2(offset[0],offset[2]);
    this.pitch=Math.asin(Math.max(-1,Math.min(1,offset[1]/distance)));
    this.draw();
  }

  outsideView(){
    if(this.meshOnly){this.caveView('exterior');return;}
    this.target=[0,0,0];this.distance=this.specimen.metadata.radius*2.5;this.yaw=0.78;this.pitch=0.26;this.draw();
  }
  tunnelView(){
    if(this.meshOnly){this.caveView('chamber');return;}
    this.target=[5.0,0.40,0.20];this.distance=5.0;this.yaw=-Math.PI/2;this.pitch=0;this.clipEnabled=false;this.draw();
  }
  caveView(preset='chamber'){
    if(!this.meshOnly||!Array.isArray(this.specimen.metadata.radialDirection)||!Array.isArray(this.specimen.metadata.chamberCenter))return null;
    const pose=createCaveCameraPreset(this.specimen.metadata,preset);
    this.clipEnabled=false;
    this.setCameraPose(pose.position,pose.target);
    return pose;
  }

  updateSection(x){
    if(this.meshOnly)return null;
    const {metadata,grid,mesh}=this.specimen;const safeX=Math.max(this.gridOrigin[0]+metadata.cellSize*0.01,Math.min(this.gridMax[0]-metadata.cellSize*0.01,x));
    const tolerance=metadata.cellSize*1e-5;
    const field=extractTrilinearPlaneSegments(grid,{axis:'x',coordinate:safeX,tolerance});
    const candidate=extractTrianglePlaneSegments(mesh.positions,{axis:'x',coordinate:safeX,tolerance});
    const truthOuterRadius=Math.sqrt(Math.max(0,metadata.radius**2-safeX**2));
    const truthCount=Math.abs(safeX)<metadata.radius&&truthOuterRadius>metadata.tunnelRadius?2:0;
    const truthCircles=truthCount===2
      ? [{center:[0,0],radius:truthOuterRadius},{center:[0,0],radius:metadata.tunnelRadius}]
      : [];
    const fieldTopology=analyzeSectionTopology(field.segments,tolerance);
    const meshTopology=analyzeSectionTopology(candidate.segments,tolerance);
    this.sectionBuffers={
      truth:analyticContours(safeX,metadata.radius,metadata.tunnelRadius),
      field:toWorldSegments(field.segments,safeX),
      mesh:toWorldSegments(candidate.segments,safeX),
      fieldCount:field.segmentCount,
      meshCount:candidate.segmentCount,
      truthCount,
      fieldTopology,
      meshTopology,
      fieldAgreement:measureCircleContourAgreement(field.segments,truthCircles),
      meshAgreement:measureCircleContourAgreement(candidate.segments,truthCircles),
    };
    const gl=this.gl;
    for(const key of ['truth','field','mesh']){gl.bindBuffer(gl.ARRAY_BUFFER,this.lineBuffers[key]);gl.bufferData(gl.ARRAY_BUFFER,this.sectionBuffers[key],gl.DYNAMIC_DRAW);}
    this.clipX=safeX;
    return this.sectionBuffers;
  }

  useProgram(program){this.gl.useProgram(program);return program;}
  uniform(program,name){return this.gl.getUniformLocation(program,name);}
  setGridUniforms(program){
    const gl=this.gl;gl.uniform3fv(this.uniform(program,'uGridOrigin'),this.gridOrigin);gl.uniform1f(this.uniform(program,'uCellSize'),this.specimen.metadata.cellSize);gl.uniform1i(this.uniform(program,'uVertexResolution'),this.vertexResolution);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,this.fieldTexture);gl.uniform1i(this.uniform(program,'uField'),0);
  }
  setClipUniforms(program){const gl=this.gl;gl.uniform1i(this.uniform(program,'uClipEnabled'),this.clipEnabled?1:0);gl.uniform1f(this.uniform(program,'uClipX'),this.clipX);gl.uniform1f(this.uniform(program,'uClipSign'),this.clipSign);}
  setMatrix(program,matrix){this.gl.uniformMatrix4fv(this.uniform(program,'uViewProjection'),false,matrix);}

  drawRaySurface(camera,aspect){
    const gl=this.gl;const p=this.useProgram(this.rayProgram);gl.bindVertexArray(this.rayVao);
    gl.uniform3fv(this.uniform(p,'uCamera'),camera.position);gl.uniform3fv(this.uniform(p,'uForward'),camera.forward);gl.uniform3fv(this.uniform(p,'uRight'),camera.right);gl.uniform3fv(this.uniform(p,'uUp'),camera.up);
    gl.uniform2f(this.uniform(p,'uResolution'),this.canvas.width,this.canvas.height);gl.uniform1f(this.uniform(p,'uAspect'),aspect);gl.uniform1f(this.uniform(p,'uFovScale'),Math.tan(Math.PI/8));
    gl.uniform3fv(this.uniform(p,'uGridOrigin'),this.gridOrigin);gl.uniform3fv(this.uniform(p,'uGridMax'),this.gridMax);gl.uniform1f(this.uniform(p,'uCellSize'),this.specimen.metadata.cellSize);
    gl.uniform1f(this.uniform(p,'uRadius'),this.specimen.metadata.radius);gl.uniform1f(this.uniform(p,'uTunnelRadius'),this.specimen.metadata.tunnelRadius);
    gl.uniform1f(this.uniform(p,'uNear'),this.near);gl.uniform1f(this.uniform(p,'uFar'),this.far);gl.uniform1i(this.uniform(p,'uVertexResolution'),this.vertexResolution);
    gl.uniform1i(this.uniform(p,'uMode'),this.mode==='truth'?0:1);this.setClipUniforms(p);this.setGridUniforms(p);
    gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
  }

  drawMesh(matrix,frame,diagnosticsEnabled=this.renderDiagnosticsEnabled){
    const gl=this.gl;const p=this.useProgram(this.geometryProgram);this.setMatrix(p,matrix);this.setClipUniforms(p);gl.uniform3f(this.uniform(p,'uColor'),0.65,0.48,0.30);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.meshBuffer);const stride=6*4;
    const pos=gl.getAttribLocation(p,'aPosition'),normal=gl.getAttribLocation(p,'aNormal');
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,stride,0);
    gl.enableVertexAttribArray(normal);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,stride,3*4);
    if(!diagnosticsEnabled){
      gl.drawArrays(gl.TRIANGLES,0,this.meshVertexCount);
      gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(normal);
      return;
    }

    const inspectAttribute=(location)=>({
      location,
      enabled:Boolean(gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_ENABLED)),
      size:gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_SIZE),
      type:gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_TYPE),
      normalized:Boolean(gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_NORMALIZED)),
      stride:gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_STRIDE),
      bufferMatchesMesh:gl.getVertexAttrib(location,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)===this.meshBuffer,
      offset:gl.getVertexAttribOffset(location,gl.VERTEX_ATTRIB_ARRAY_POINTER),
    });
    const readUniform=(name)=>{
      const location=this.uniform(p,name);
      if(location===null)return null;
      const value=gl.getUniform(p,location);
      return value&&typeof value.length==='number'?Array.from(value):value;
    };
    const positionAttribute=inspectAttribute(pos);
    const normalAttribute=inspectAttribute(normal);
    const actualMatrix=readUniform('uViewProjection');
    const actualClipEnabled=readUniform('uClipEnabled');
    const actualClipX=readUniform('uClipX');
    const actualClipSign=readUniform('uClipSign');
    const actualColor=readUniform('uColor');
    const boundArrayBuffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    const boundVertexArray=gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    const currentProgram=gl.getParameter(gl.CURRENT_PROGRAM);
    const bufferBytes=gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE);
    const setupErrors=drainGlErrors(gl);
    gl.drawArrays(gl.TRIANGLES,0,this.meshVertexCount);
    const drawErrors=drainGlErrors(gl);
    const readPixelWidth=Math.min(3,frame.width);
    const readPixelHeight=Math.min(3,frame.height);
    const readPixelX=Math.max(0,Math.min(frame.width-readPixelWidth,Math.floor(frame.width/2)-Math.floor(readPixelWidth/2)));
    const readPixelY=Math.max(0,Math.min(frame.height-readPixelHeight,Math.floor(frame.height/2)-Math.floor(readPixelHeight/2)));
    const centrePixels=new Uint8Array(readPixelWidth*readPixelHeight*4);
    gl.readPixels(readPixelX,readPixelY,readPixelWidth,readPixelHeight,gl.RGBA,gl.UNSIGNED_BYTE,centrePixels);
    const pixelReadErrors=drainGlErrors(gl);
    const pixelSamples=[];
    for(let offset=0;offset<centrePixels.length;offset+=4)pixelSamples.push(Array.from(centrePixels.subarray(offset,offset+4)));
    const centrePixelIndex=(Math.floor(readPixelHeight/2)*readPixelWidth+Math.floor(readPixelWidth/2))*4;
    gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(normal);
    const cleanupErrors=drainGlErrors(gl);
    const matrixMatches=Array.isArray(actualMatrix)&&actualMatrix.length===matrix.length
      &&actualMatrix.every((value,index)=>Math.abs(value-matrix[index])<=1e-6);
    this.lastRenderDiagnostics={
      mode:this.mode,
      renderer:this.rendererName,
      softwareRenderer:this.softwareRenderer,
      contextLost:gl.isContextLost(),
      camera:{
        position:[...frame.camera.position],
        target:[...frame.camera.target],
        forward:[...frame.camera.forward],
        right:[...frame.camera.right],
        up:[...frame.camera.up],
        yaw:this.yaw,
        pitch:this.pitch,
        distance:this.distance,
      },
      projection:{
        aspect:frame.aspect,
        near:this.near,
        far:this.far,
        canvasPixels:[frame.width,frame.height],
        devicePixelRatio:frame.devicePixelRatio,
        viewProjection:Array.from(matrix),
        shaderUniformViewProjection:actualMatrix,
        shaderMatrixMatchesCpu:matrixMatches,
      },
      mesh:{
        triangles:this.specimen.mesh.triangleCount,
        vertexCount:this.meshVertexCount,
        expectedVertexCount:this.specimen.mesh.triangleCount*3,
        bufferBytes,
        expectedBufferBytes:this.meshData.byteLength,
        arrayBufferMatchesMesh:boundArrayBuffer===this.meshBuffer,
      },
      attributes:{
        position:positionAttribute,
        normal:normalAttribute,
      },
      glState:{
        currentProgramMatches:currentProgram===this.geometryProgram,
        defaultVertexArrayBound:boundVertexArray===null,
        depthTest:gl.isEnabled(gl.DEPTH_TEST),
        depthFunction:gl.getParameter(gl.DEPTH_FUNC),
        depthWrite:gl.getParameter(gl.DEPTH_WRITEMASK),
        cullFace:gl.isEnabled(gl.CULL_FACE),
        frontFace:gl.getParameter(gl.FRONT_FACE),
        scissorTest:gl.isEnabled(gl.SCISSOR_TEST),
        blend:gl.isEnabled(gl.BLEND),
        colorWrite:Array.from(gl.getParameter(gl.COLOR_WRITEMASK)),
        viewport:Array.from(gl.getParameter(gl.VIEWPORT)),
        framebufferBound:gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null,
      },
      clipping:{
        enabled:this.clipEnabled,
        x:this.clipX,
        sign:this.clipSign,
        shaderEnabled:actualClipEnabled,
        shaderX:actualClipX,
        shaderSign:actualClipSign,
      },
      uniforms:{color:actualColor},
      framebufferReadback:{
        x:readPixelX,
        y:readPixelY,
        width:readPixelWidth,
        height:readPixelHeight,
        centreRGBA:Array.from(centrePixels.subarray(centrePixelIndex,centrePixelIndex+4)),
        pixelSamples,
      },
      errors:{
        beforeFrame:frame.errorsBeforeFrame,
        beforeDraw:frame.errorsBeforeDraw,
        afterSetup:setupErrors,
        afterDraw:drawErrors,
        afterPixelRead:pixelReadErrors,
        afterAttributeCleanup:cleanupErrors,
      },
      drawCall:{primitive:'TRIANGLES',first:0,count:this.meshVertexCount},
    };
  }

  drawCap(matrix){
    const gl=this.gl;const p=this.useProgram(this.capProgram);this.setMatrix(p,matrix);gl.uniform1f(this.uniform(p,'uClipX'),this.clipX);this.setGridUniforms(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.capBuffer);const pos=gl.getAttribLocation(p,'aPosition');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.TRIANGLES,0,6);gl.disableVertexAttribArray(pos);
  }

  drawLines(matrix,key,color,width=1.5){
    const data=this.sectionBuffers[key];if(!data||data.length===0)return;
    const gl=this.gl;const p=this.useProgram(this.simpleProgram);this.setMatrix(p,matrix);gl.uniform1f(this.uniform(p,'uPointSize'),1);gl.uniform4fv(this.uniform(p,'uColor'),color);gl.uniform1i(this.uniform(p,'uRoundPoint'),0);
    const buffer=this.lineBuffers[key];gl.bindBuffer(gl.ARRAY_BUFFER,buffer);const pos=gl.getAttribLocation(p,'aPosition');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
    gl.lineWidth(width);gl.drawArrays(gl.LINES,0,data.length/3);gl.disableVertexAttribArray(pos);
  }

  drawProbe(matrix){
    if(!this.probePoint)return;
    const gl=this.gl;const p=this.useProgram(this.simpleProgram);this.setMatrix(p,matrix);
    gl.depthMask(false);
    gl.uniform1f(this.uniform(p,'uPointSize'),11);
    gl.uniform4f(this.uniform(p,'uColor'),1.0,0.72,0.34,1.0);
    gl.uniform1i(this.uniform(p,'uRoundPoint'),1);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.probeBuffer);
    const pos=gl.getAttribLocation(p,'aPosition');
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.POINTS,0,1);
    gl.disableVertexAttribArray(pos);
    gl.depthMask(true);
  }

  drawPawn(matrix){
    if(!this.presenceView||!this.pawnState||!this.pawnUnitData)return;
    const pawn=this.pawnState;
    const isCapsule=Number.isFinite(pawn.halfSegmentLength)&&pawn.halfSegmentLength>0;
    const localData=isCapsule?this.pawnCapsuleUnitData:this.pawnUnitData;
    const worldData=new Float32Array(localData.length);
    if(isCapsule){
      const up=normalize(pawn.up);
      const forward=normalize(sub(pawn.forward,scale(up,dot(pawn.forward,up))));
      const right=normalize(cross(forward,up));
      for(let i=0;i<localData.length;i+=6){
        const x=localData[i],y=localData[i+1],z=localData[i+2];
        const nx=localData[i+3],ny=localData[i+4],nz=localData[i+5];
        worldData[i]=pawn.position[0]+(right[0]*x+up[0]*y+forward[0]*z)*pawn.radius;
        worldData[i+1]=pawn.position[1]+(right[1]*x+up[1]*y+forward[1]*z)*pawn.radius;
        worldData[i+2]=pawn.position[2]+(right[2]*x+up[2]*y+forward[2]*z)*pawn.radius;
        const normal=normalize(add(add(scale(right,nx),scale(up,ny)),scale(forward,nz)));
        worldData[i+3]=normal[0];worldData[i+4]=normal[1];worldData[i+5]=normal[2];
      }
    }else{
      for(let i=0;i<localData.length;i+=6){
        worldData[i]=pawn.position[0]+localData[i]*pawn.radius;
        worldData[i+1]=pawn.position[1]+localData[i+1]*pawn.radius;
        worldData[i+2]=pawn.position[2]+localData[i+2]*pawn.radius;
        worldData[i+3]=localData[i+3];
        worldData[i+4]=localData[i+4];
        worldData[i+5]=localData[i+5];
      }
    }
    const gl=this.gl;const p=this.useProgram(this.geometryProgram);
    this.setMatrix(p,matrix);this.setClipUniforms(p);
    gl.uniform3f(this.uniform(p,'uColor'),0.98,0.57,0.20);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.pawnBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,worldData,gl.DYNAMIC_DRAW);
    const stride=6*4;
    const pos=gl.getAttribLocation(p,'aPosition'),normal=gl.getAttribLocation(p,'aNormal');
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,stride,0);
    gl.enableVertexAttribArray(normal);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,stride,3*4);
    gl.drawArrays(gl.TRIANGLES,0,worldData.length/6);
    gl.disableVertexAttribArray(pos);gl.disableVertexAttribArray(normal);
  }

  drawSamples(matrix){
    if(!this.showSamples||!this.samplePointCount)return;
    const gl=this.gl;const p=this.useProgram(this.simpleProgram);this.setMatrix(p,matrix);gl.uniform1f(this.uniform(p,'uPointSize'),3);gl.uniform4f(this.uniform(p,'uColor'),0.68,0.80,0.82,0.62);gl.uniform1i(this.uniform(p,'uRoundPoint'),1);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.simpleBuffer);const pos=gl.getAttribLocation(p,'aPosition');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.POINTS,0,this.samplePointCount);gl.disableVertexAttribArray(pos);
  }

  draw(){
    const gl=this.gl;
    const diagnosticsEnabled=this.renderDiagnosticsEnabled;
    const errorsBeforeFrame=diagnosticsEnabled?drainGlErrors(gl):[];
    const rect=this.canvas.getBoundingClientRect();const devicePixelRatio=window.devicePixelRatio||1;
    const dpr=this.softwareRenderer?Math.min(0.55,devicePixelRatio):Math.min(1.35,devicePixelRatio);
    const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
    if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height;}
    gl.viewport(0,0,width,height);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0.012,0.020,0.029,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const view=this.viewProjection();
    const errorsBeforeDraw=diagnosticsEnabled?drainGlErrors(gl):[];
    const frame=diagnosticsEnabled
      ? {camera:view.camera,aspect:view.aspect,width,height,devicePixelRatio,errorsBeforeFrame,errorsBeforeDraw}
      : null;
    if(this.mode==='mesh'){
      this.drawMesh(view.matrix,frame,diagnosticsEnabled);
    }else{
      this.drawRaySurface(view.camera,view.aspect);
      this.lastRenderDiagnostics=diagnosticsEnabled?{
        mode:this.mode,
        renderer:this.rendererName,
        softwareRenderer:this.softwareRenderer,
        contextLost:gl.isContextLost(),
        camera:{
          position:[...view.camera.position],
          target:[...view.camera.target],
          forward:[...view.camera.forward],
          right:[...view.camera.right],
          up:[...view.camera.up],
          yaw:this.yaw,
          pitch:this.pitch,
          distance:this.distance,
        },
        projection:{aspect:view.aspect,near:this.near,far:this.far,canvasPixels:[width,height],devicePixelRatio},
        errors:{beforeFrame:errorsBeforeFrame,beforeDraw:errorsBeforeDraw,afterDraw:drainGlErrors(gl)},
      }:null;
    }
    if(this.clipEnabled){this.drawCap(view.matrix);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);this.drawLines(view.matrix,'truth',[0.44,0.84,0.70,1],2);this.drawLines(view.matrix,'field',[0.40,0.70,0.95,1],1.7);this.drawLines(view.matrix,'mesh',[0.94,0.65,0.36,1],1.5);gl.depthMask(true);}
    this.drawPawn(view.matrix);
    this.drawProbe(view.matrix);
    this.drawSamples(view.matrix);
    if(diagnosticsEnabled){
      if(this.lastRenderDiagnostics?.errors)this.lastRenderDiagnostics.errors.afterFrame=drainGlErrors(gl);
      this.canvas.dispatchEvent(new CustomEvent('pml:renderdiagnostics',{detail:this.lastRenderDiagnostics}));
    }
  }

  setRenderDiagnosticsEnabled(enabled){
    const next=Boolean(enabled);
    if(next===this.renderDiagnosticsEnabled)return;
    this.renderDiagnosticsEnabled=next;
    this.lastRenderDiagnostics=null;
    if(next)this.draw();
  }

  getRenderDiagnostics(){return this.lastRenderDiagnostics;}

  getStats(){return {samplePoints:this.samplePointCount,meshTriangles:this.specimen.mesh.triangleCount,meshVertexCount:this.meshVertexCount,meshBufferBytes:this.meshData.byteLength,gpuFieldBytes:this.gpuFieldBytes,renderer:this.rendererName,softwareRenderer:this.softwareRenderer,section:this.sectionBuffers};}
}
