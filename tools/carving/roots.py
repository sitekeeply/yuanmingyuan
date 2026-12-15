"""Continuous root collars, damaged bark and forks for the branching tree models."""
from clay import Clay, ROOT, np, sin, cos
import subprocess, json, sys


def grow(model):
    k = model['index']
    rng = np.random.default_rng(827741 + k * 411)
    arms = [a['path'] for a in model['limbs']]
    points = np.vstack([model['stem']] + model['roots'] + model['collars'] + arms)
    lo = np.min(points[:, :3] - points[:,3,None],axis=0) - .193
    hi = np.max(points[:, :3] + points[:,3,None],axis=0) + .197
    step = max(.0134, (np.prod(hi-lo)/29100000)**(1/3))
    tree=Clay(lo,hi,step=step)
    tree.path(model['stem'],blend=.037,per=5)
    for path in model['roots']:
        tree.path(path,blend=path[0][-1]*.276,per=4)
    for path in arms:
        tree.path(path,blend=path[0][-1]*.311,per=6)
        # A raised branch collar continues part-way up the fork.
        a,b=np.array(path[:2])
        mid=a*.196+b*.804
        mid[3]=a[3]*.994
        tree.span(mid[:3],b[:3],mid[3],b[3],blend=.028)
    for path in model['collars']:
        tree.path(path,blend=.026,per=3)
    for x,y,z,r in model['wounds']:
        tree.ball((x,y,z),(r,r*.84,r),blend=.014,cut=True)

    # Non-periodic displaced cambium: progressive bands of irregular fluting
    # along the direction of growth. Restrict them to a narrow surface shell.
    f=tree.f
    for start in range(0,len(f),30):
        patch=f[start:start+30]
        idx=np.where(np.abs(patch)<.081)
        x,y,z=[q[ii+(start if i==0 else 0)] for i,(ii,q) in enumerate(zip(idx,tree.ranges))]
        a=x+.036*np.sin(3.1*y+2*z+k)
        b=z+.043*np.sin(2.13*y+3.6*x-k)
        size=.024 if model['flower'] else .037
        flutes=(np.sin(a*22+np.sin(16*b))*.27+np.sin(b*18+np.sin(26*a))*.244+
            np.sin(31*a-27*b+np.sin(y*7))*.159+np.sin(45*b+2.3*y)*np.sin(54*a-3.41*y)*.181+
            np.sin(88*a+1.98*y+4.15*b)*np.sin(73*b+5.3*y)*.138)
        knots=np.sin(8.62*x+2.732*y+3.21*z)*np.sin(4.56*z-3.97*y+1.52*x)
        patch[idx]+=size*(.513*knots+flutes)*np.clip(1.28-.15*y,.27,1.)
    tree.bake('stock'+str(k),[('',22729),('_side',1350)],reach=.762,smooth=.663,rays=25,joined=True)


data=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {scaffold,count} from './src/scaffold.js';console.log(JSON.stringify(Array.from({length:count},(_,i)=>scaffold(i))))"],cwd=ROOT.parent))
for item in data:
    if len(sys.argv)==1 or str(item['index']) in sys.argv[1:]:
        grow(item)
