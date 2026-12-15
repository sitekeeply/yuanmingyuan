"""Small solid modelling tools used to cast the reliefs shipped in assets/.
Model axes are identical to the viewer. The usual web build needs no Python.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt
import struct
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.interpolate import CubicSpline
import subprocess

ROOT = Path(__file__).resolve().parents[2] / "assets"
tau = 2 * pi

def length(v):
    return np.linalg.norm(v, axis=-1)

def unit(v):
    return v / np.maximum(1e-12, length(v))[..., None]

def unit_normals(vertices, faces):
    a, b, c = vertices[faces].transpose(1,0,2)
    n = np.cross(b-a,c-a)
    nn = np.zeros_like(vertices)
    weighted = n / np.sqrt(np.maximum(1e-10, length(n)))[:,None]
    for i in range(3):
        np.add.at(nn,faces[:,i],weighted)
    return unit(nn)

def mix(a,b,t): return a + (b-a)*t

def curve(points, per=5):
    q = np.array(points)
    if len(q)<3: return q
    x = np.r_[0,np.cumsum(np.maximum(.0001,length(np.diff(q[:,:3],axis=0))))]
    spline = CubicSpline(x,q,bc_type='natural')
    return spline(np.interp(np.arange(per*(len(q)-1)+1)/per, np.arange(len(q)), x))

def pack(name, pts, faces, ao, edge):
    assert np.isfinite(pts).all() and np.isfinite(ao).all()
    lo=pts.min(axis=0)
    diff=np.maximum(pts.max(axis=0)-lo,1e-12)
    with (ROOT/(name+".rel")).open("wb") as out:
        out.write(struct.pack('<II6f',len(pts),len(faces),*lo,*diff))
        data=np.empty((len(pts),4),dtype='<u2')
        data[:,:3]=np.rint(65535*(pts-lo)/diff)
        data[:,3]=np.rint(255*np.clip(ao,0,1))+256*np.rint(255*np.clip(edge,0,1))
        data.tofile(out)
        faces.astype('<u2' if len(pts)<65536 else '<u4').tofile(out)
        print(name,len(pts),len(faces),out.tell()//1024,'KiB',flush=True)

class Clay:
    def __init__(self,lo,hi,step=.005):
        self.lo=np.float32(lo)
        self.step=step
        self.ranges=tuple(np.arange(a,b,step,dtype=np.float32) for a,b in zip(lo,hi))
        self.f=np.full([len(x) for x in self.ranges],.43,dtype=np.float32)

    def apply(self, lo, hi, fn, blend=0, cut=False):
        limit=self.step*2.1+max(.004,blend)
        lo=np.floor((np.asarray(lo)-limit-self.lo)/self.step).astype(int)
        hi=np.ceil((np.asarray(hi)+limit-self.lo)/self.step).astype(int)+1
        sl=tuple(slice(max(i,0),max(j,0)) for i,j in zip(lo,hi))
        coords=[q[s] for q,s in zip(self.ranges,sl)]
        target=self.f[sl]
        if not target.size: return
        d=fn(coords[0][:,None,None],coords[1][None,:,None],coords[2][None,None,:])
        if cut: d=-d
        if blend>1e-6:
            h=np.maximum(blend-np.abs(d-target),0)
        if cut: np.maximum(target,d,out=target)
        else: np.minimum(target,d,out=target)
        if blend>1e-6: target += (.25 if cut else -.25)/blend*h*h

    def ball(self, loc, radii, blend=.006, cut=False, angle=0, axis=2, power=2):
        cx,cy,cz=loc
        r=np.broadcast_to(radii,(3,))
        half=r.copy()
        j,k=(axis+1)%3,(axis+2)%3
        if angle:
            half[j]=half[k]=max(r[k],r[j])
        def sdf(x,y,z):
            p=[x-cx,y-cy,z-cz]
            if angle:
                p[j],p[k]=cos(angle)*p[j]+sin(angle)*p[k],-sin(angle)*p[j]+cos(angle)*p[k]
            v=[u/t for u,t in zip(p,r)]
            if power==2: return (np.sqrt(v[0]**2+v[1]**2+v[2]**2)-1)*min(r)
            return (sum(np.abs(u)**power for u in v)**(1/power)-1)*min(r)
        self.apply(loc-half,loc+half,sdf,blend,cut)

    def span(self, a, b, r0, r1=None, blend=.004, cut=False):
        a=np.array(a,float)
        b=np.array(b,float)
        d=b-a
        if r1 is None: r1=r0
        norm=np.dot(d,d)
        if norm<1e-10: return self.ball(a,max(r0,r1),blend,cut)
        def sdf(x,y,z):
            x,y,z=x-a[0],y-a[1],z-a[2]
            t=np.clip((x*d[0]+y*d[1]+z*d[2])/norm,0,1)
            return np.sqrt((x-d[0]*t)**2+(y-d[1]*t)**2+(z-d[2]*t)**2)-mix(r0,r1,t)
        self.apply(np.minimum(a-r0,b-r1),np.maximum(a+r0,b+r1),sdf,blend,cut)

    def path(self, points, r=None, blend=.003, cut=False, per=3):
        points=curve(points,per) if per else np.array(points)
        if r is None: rs=points[:,3]
        elif np.ndim(r)==0: rs=np.full(len(points),r)
        else: rs=np.interp(np.linspace(0,len(r)-1,len(points)),np.arange(len(r)),r)
        for i in range(len(points)-1):
            self.span(points[i,:3],points[i+1,:3],max(0,rs[i]),max(0,rs[i+1]),blend,cut)

    def stroke(self, points, normal, radius=.012, depth=.006, cut=True, reach=.094, per=6):
        """Engrave or raise a curved line along the existing outer skin.
        A directional search keeps the tool on the same fold of the surface.
        """
        path=np.asarray(curve(points,per))
        direction=unit(np.array(normal,float))
        offsets=np.arange(reach,-reach,-.6*self.step)
        coords=path[:,None,:3]+offsets[None,:,None]*direction
        sample=map_coordinates(self.f, np.moveaxis((coords-self.lo)/self.step,-1,0),
                               order=1,mode='constant',cval=1,prefilter=False)
        k=(sample<0).argmax(axis=1)
        t=np.arange(len(path))
        a,b=sample[t,k-1],sample[t,k]
        off=offsets[k]
        off+=.6*self.step*np.clip(-b/np.maximum(.0001,a-b),0.,1.)
        valid=k>0
        if valid.sum()<2:return
        h=(radius-depth)*(1 if cut else -1)
        center=path[valid,:3]+(off[valid]+h)[:,None]*direction
        self.path(center,radius,blend=min(.004,radius*.46),cut=cut,per=0)

    def bevel(self, polygon, depth, radius=.01, z=0, blend=0, cut=False):
        """Extrude an XY outline. Positive radius expands and rounds all edges."""
        p=np.array(polygon)
        a=p.min(axis=0)-radius
        b=p.max(axis=0)+radius
        def sdf(x,y,w):
            # Winding by odd-even crossings. Use just two dimensions until
            # adding the depth of the casting.
            d=np.full((len(x),y.shape[1],1),1e9,dtype=np.float32)
            inside=np.zeros_like(d,dtype=bool)
            for (x0,y0),(x1,y1) in zip(p,np.roll(p,1,axis=0)):
                dx,dy=x1-x0,y1-y0
                t=np.clip(((x-x0)*dx+(y-y0)*dy)/max(1e-12,dx*dx+dy*dy),0,1)
                d=np.minimum(d,(x0+dx*t-x)**2+(y0+dy*t-y)**2)
                if dy: inside^=((y0>y)!=(y1>y))&(x<(x0+dx*(y-y0)/dy))
            d=np.where(inside,-1.,1.)*np.sqrt(d)
            h=np.abs(w-z)-depth
            return np.minimum(np.maximum(d,h),0)+np.sqrt(np.maximum(d,0)**2+np.maximum(h,0)**2)-radius
        self.apply([*a,z-depth-radius],[*b,z+depth+radius],sdf,blend,cut)

    def bake(self, name, variants, reach=.23, smooth=.47, rays=26, joined=False):
        field=gaussian_filter(self.f,smooth,mode='nearest',truncate=2.5) if smooth else self.f
        for k in range(3):
            for i in (0,-1):
                if np.min(field.take(i,axis=k))<=0: print('Warning - clipped boundary',k,i,flush=True)
        verts,faces,_,_=marching_cubes(field,0,allow_degenerate=False)
        verts=verts.astype(float)*self.step+self.lo
        a,b,c=verts[faces].transpose(1,0,2)
        if np.einsum('ij,ij->',a,np.cross(b,c))<0: faces=faces[:,::-1].copy()
        del a,b,c
        for suffix,count in variants:
            if len(faces)>count:
                raw=struct.pack('<II',len(verts),count)+verts.astype('<f4').tobytes()+faces.astype('<u4').tobytes()
                script=Path(__file__).with_name("compress.mjs")
                out=subprocess.run(['node',str(script)],input=raw,stdout=subprocess.PIPE,check=True)
                selected,idx=np.unique(np.frombuffer(out.stdout,'<u4'),return_inverse=True)
                f=idx.reshape(-1,3)
                v=verts[selected]
            else: v,f=verts,faces
            if joined:
                from scipy.sparse import coo_matrix
                from scipy.sparse.csgraph import connected_components
                x,y,z = f.T
                a,b = np.r_[x,y,z],np.r_[y,z,x]
                graph=coo_matrix((np.ones(len(a)),(a,b)),shape=(len(v),len(v)))
                count,labels=connected_components(graph,directed=False)
                if count>1:
                    common=np.argmax(np.bincount(labels))
                    keep=labels[f[:,0]]==common
                    selected,idx=np.unique(f[keep],return_inverse=True)
                    v,f=v[selected],idx.reshape(-1,3)
            n=unit_normals(v,f)
            origin=((v-self.lo)/self.step).astype(np.float32)
            # Surface accessibility: fixed, low-discrepancy directions.
            # The short rays also capture lip, pupil and whisker recesses.
            samples=np.geomspace(1.9,max(2.1,reach/self.step),14)
            occlusion=np.zeros(len(v))
            weights=np.zeros(len(v))
            edge=np.zeros(len(v))
            for i in range(rays):
                h=(i+.5)*2/rays-1
                r=sqrt(1-h*h)
                q=np.float32([r*cos(2.399963*i),h,r*sin(2.399963*i)])
                w=np.maximum(0,(n*q).sum(axis=1))
                weights+=w
                hit=np.zeros(len(v))
                indexes=np.nonzero(w>.001)[0]
                for step in samples:
                    if not len(indexes): break
                    coords=(origin[indexes]+.652*n[indexes]+step*q).T
                    available=map_coordinates(field,coords,order=1,cval=.3)>0
                    hit[indexes[~available]]=1-.76*(step/samples[-1])
                    indexes=indexes[available]
                    if step<4: edge+=w*hit
                occlusion+=hit*w
            occ=occlusion/np.maximum(weights,1e-7)
            edge=np.clip(1-3*edge/np.maximum(weights,1e-7),0,1)
            ao=.088+.912*np.maximum(.003,1-occ)**2.31
            pack(name+suffix,v,f,ao,edge)
