// @ts-check
export const sphereShellSignedDistance=(p,r,t)=>Math.abs(Math.hypot(p.x,p.y,p.z)-r)-t*.5;
export const tunneledSphereSignedDistance=(p,r,tr)=>Math.max(Math.hypot(p.x,p.y,p.z)-r,-(Math.hypot(p.y,p.z)-tr));
export const sphereWithCavitiesSignedDistance=(p,r,cavities)=>{let u=Infinity;for(const c of cavities)u=Math.min(u,Math.hypot(p.x-c.center[0],p.y-c.center[1],p.z-c.center[2])-c.radius);return Math.max(Math.hypot(p.x,p.y,p.z)-r,-u);};
export const shellAnalyticVolume=(r,t)=>{const o=r+t*.5,i=r-t*.5;if(!(i>0))throw new Error('Invalid shell.');return 4/3*Math.PI*(o**3-i**3);};
