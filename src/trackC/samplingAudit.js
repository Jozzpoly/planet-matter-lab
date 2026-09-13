import { deterministicSamplePoints } from '../core/sampling.js';
import { interpolateCellWorld } from './trilinear.js';

function clampCellIndex(i, resolution) { return Math.max(0, Math.min(resolution - 1, i)); }

export function buildScalarLattice(scene, resolution) {
  if (!Number.isInteger(resolution) || resolution < 4) throw new Error('invalid resolution');
  const b=scene.bounds, h=(2*b)/resolution;
  const values=new Float64Array((resolution+1)**3);
  const idx=(i,j,k)=>i+(resolution+1)*(j+(resolution+1)*k);
  for(let k=0;k<=resolution;k++)for(let j=0;j<=resolution;j++)for(let i=0;i<=resolution;i++){
    values[idx(i,j,k)]=scene.scalar([-b+i*h,-b+j*h,-b+k*h]);
  }
  return { bounds:b, resolution, h, values, idx };
}

export function interpolateLattice(lattice, p) {
  const {bounds:b,resolution,h,values,idx}=lattice;
  const i=clampCellIndex(Math.floor((p[0]+b)/h),resolution);
  const j=clampCellIndex(Math.floor((p[1]+b)/h),resolution);
  const k=clampCellIndex(Math.floor((p[2]+b)/h),resolution);
  const origin=[-b+i*h,-b+j*h,-b+k*h];
  const cell={
    '000':values[idx(i,j,k)],'100':values[idx(i+1,j,k)],'010':values[idx(i,j+1,k)],'110':values[idx(i+1,j+1,k)],
    '001':values[idx(i,j,k+1)],'101':values[idx(i+1,j,k+1)],'011':values[idx(i,j+1,k+1)],'111':values[idx(i+1,j+1,k+1)],
  };
  return interpolateCellWorld(cell,origin,h,p);
}

export function samplingAudit(scene, resolution, sampleCount=4096) {
  const lattice=buildScalarLattice(scene,resolution);
  const points=deterministicSamplePoints(scene.bounds,sampleCount);
  let signDisagreements=0, absErrorSum=0, maxAbsError=0;
  const bands=[0.25,0.5,1].map((multiple)=>({multiple,count:0,signDisagreements:0}));
  for(const p of points){
    const truth=scene.scalar(p), approx=interpolateLattice(lattice,p), err=Math.abs(truth-approx);
    absErrorSum+=err; if(err>maxAbsError)maxAbsError=err;
    const disagreement=(truth<=0)!==(approx<=0); if(disagreement)signDisagreements++;
    for(const band of bands) if(Math.abs(truth)<=band.multiple*lattice.h){band.count++;if(disagreement)band.signDisagreements++;}
  }
  return {sceneId:scene.id,transformId:scene.transform.id,resolution,h:lattice.h,sampleCount,signDisagreements,signDisagreementRate:signDisagreements/sampleCount,meanAbsScalarError:absErrorSum/sampleCount,maxAbsScalarError:maxAbsError,bands:bands.map((b)=>({...b,rate:b.count?b.signDisagreements/b.count:0}))};
}


export function probeSegmentFields(scene,resolution,a,b,sampleCount=1001){
  const lattice=buildScalarLattice(scene,resolution);
  let analyticNegative=0,trilinearNegative=0,minAnalytic=Infinity,maxAnalytic=-Infinity,minTrilinear=Infinity,maxTrilinear=-Infinity;
  for(let n=0;n<sampleCount;n++){
    const t=sampleCount===1?0:n/(sampleCount-1);
    const p=a.map((x,i)=>x+(b[i]-x)*t);
    const analytic=scene.scalar(p), trilinear=interpolateLattice(lattice,p);
    minAnalytic=Math.min(minAnalytic,analytic);maxAnalytic=Math.max(maxAnalytic,analytic);
    minTrilinear=Math.min(minTrilinear,trilinear);maxTrilinear=Math.max(maxTrilinear,trilinear);
    if(analytic<0)analyticNegative++; if(trilinear<0)trilinearNegative++;
  }
  return {resolution,h:lattice.h,sampleCount,analyticNegative,trilinearNegative,minAnalytic,maxAnalytic,minTrilinear,maxTrilinear};
}
