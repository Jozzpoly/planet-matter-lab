import json, sys
import numpy as np
from skimage import __version__ as skimage_version
from skimage.measure import marching_cubes

req=json.load(sys.stdin)
n=req['resolution']+1
values=np.asarray(req['values'],dtype=np.float64).reshape((n,n,n)) # z,y,x because source flattened x-fastest
h=float(req['h']); b=float(req['bounds'])
try:
    verts, faces, normals, vals = marching_cubes(values, level=0.0, spacing=(h,h,h), method='lewiner', allow_degenerate=False)
    # skimage returns z,y,x; convert to world x,y,z.
    world=np.empty_like(verts,dtype=np.float64)
    world[:,0]=-b+verts[:,2]
    world[:,1]=-b+verts[:,1]
    world[:,2]=-b+verts[:,0]
    out={
      'status':'ok','engine':f'scikit-image-{skimage_version}-lewiner',
      'vertices':world.tolist(),'triangles':faces.astype(int).tolist(),
    }
except (RuntimeError, ValueError) as e:
    out={'status':'no-surface','engine':f'scikit-image-{skimage_version}-lewiner','error':str(e),'vertices':[],'triangles':[]}
json.dump(out,sys.stdout,separators=(',',':'))
