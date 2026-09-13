import json,sys
import numpy as np
from skimage import __version__ as skimage_version
from skimage.measure import marching_cubes

# MC33 corner order: 0=000,1=010,2=110,3=100,4=001,5=011,6=111,7=101
LEX_INDEX={(0,0,0):0,(0,1,0):1,(1,1,0):2,(1,0,0):3,(0,0,1):4,(0,1,1):5,(1,1,1):6,(1,0,1):7}

def trilinear(v,x,y,z):
    s=0.0
    for (ix,iy,iz),n in LEX_INDEX.items():
        s += v[n]*(x if ix else 1-x)*(y if iy else 1-y)*(z if iz else 1-z)
    return s

def original_edge_id(p,tol=2e-5):
    x,y,z=p;x0=abs(x)<tol;x1=abs(x-1)<tol;y0=abs(y)<tol;y1=abs(y-1)<tol;z0=abs(z)<tol;z1=abs(z-1)<tol
    if x0 and z0:return '0'
    if y1 and z0:return '1'
    if x1 and z0:return '2'
    if y0 and z0:return '3'
    if x0 and z1:return '4'
    if y1 and z1:return '5'
    if x1 and z1:return '6'
    if y0 and z1:return '7'
    if x0 and y0:return '8'
    if x0 and y1:return '9'
    if x1 and y1:return 'A'
    if x1 and y0:return 'B'
    return None

def component_signature(v,n):
    q=np.linspace(0,1,n); arr=np.empty((n,n,n),float)
    for kz,z in enumerate(q):
      for jy,y in enumerate(q):
       for ix,x in enumerate(q):arr[kz,jy,ix]=trilinear(v,x,y,z)
    verts,faces,_,_=marching_cubes(arr,0.0,spacing=(1/(n-1),)*3,method='lewiner',allow_degenerate=False)
    verts=verts[:,[2,1,0]] # z,y,x -> x,y,z
    uses={};adj=[set() for _ in range(len(faces))]
    for ti,t in enumerate(faces):
      for a,b in ((int(t[0]),int(t[1])),(int(t[1]),int(t[2])),(int(t[2]),int(t[0]))):uses.setdefault(tuple(sorted((a,b))),[]).append(ti)
    for us in uses.values():
      if len(us)==2:a,b=us;adj[a].add(b);adj[b].add(a)
    seen=set();out=[]
    for seed in range(len(faces)):
      if seed in seen:continue
      stack=[seed];tids=[]
      while stack:
        ti=stack.pop()
        if ti in seen:continue
        seen.add(ti);tids.append(ti);stack.extend(adj[ti]-seen)
      ts=set(tids); bedges=[e for e,us in uses.items() if sum(u in ts for u in us)==1]
      badj={}
      for a,b in bedges:badj.setdefault(a,[]).append(b);badj.setdefault(b,[]).append(a)
      unused={tuple(sorted(e)) for e in bedges};loops=[]
      while unused:
        a,b=next(iter(unused));start=a;cur=a;prev=None;vids=[a]
        while True:
          opts=[w for w in badj[cur] if tuple(sorted((cur,w))) in unused]
          if not opts:break
          nxt=next((w for w in opts if w!=prev),opts[0]);unused.remove(tuple(sorted((cur,nxt))));prev,cur=cur,nxt
          if cur==start:break
          vids.append(cur)
        toks=sorted(set(t for t in (original_edge_id(verts[i]) for i in vids) if t))
        loops.append(''.join(toks))
      V={int(i) for ti in tids for i in faces[ti]};E={e for e,us in uses.items() if any(u in ts for u in us)};chi=len(V)-len(E)+len(tids);bcount=len(loops);genus=(2-bcount-chi)/2
      out.append({'loops':sorted(loops),'chi':int(chi),'genus':float(genus)})
    return sorted(out,key=lambda c:json.dumps(c['loops']))

req=json.load(sys.stdin); resolutions=req.get('resolutions',[17,33,65]); result={}
for name,v in req['fixtures'].items():result[name]={str(n):component_signature(v,n) for n in resolutions}
json.dump({'engine':f'scikit-image-{skimage_version}-lewiner-refinement','resolutions':resolutions,'fixtures':result},sys.stdout,separators=(',',':'))
