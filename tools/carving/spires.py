"""Four upright limestone forms for the slopes behind Zhengda Guangming.
Long axial bedding, erosion between beds and finer transverse fractures.
"""
from clay import Clay, np, sin, cos
from scipy.ndimage import gaussian_filter, zoom, label
import sys

def spire(i):
    rng=np.random.default_rng(5373+i*1356)
    g=Clay((-.219,-.223,-.207),(.226,1.118,.224),.00351)
    # A blunt irregular rock blade; the main joint is nearly vertical.
    x,y,z=[p.reshape(tuple(-1 if j==n else 1 for j in range(3))) for n,p in enumerate(g.ranges)]
    u=x+.014*np.sin(y*7+i*.4)+y*(i-1.7)*.021
    v=z+.009*np.sin(y*4-i)+y*.013*cos(i)
    thickness=.071+.008*i
    waist=1.+.086*np.sin(6.*y+i*3.21)+.026*np.sin(20.*y+i*.47)-y*.091
    waist*=1.+.14*np.maximum(0,1.-4*y)-.43*np.maximum(0,10*y-9)
    field=((abs(u/(thickness*1.02))**3.24+abs(v/(thickness*.79))**3.24)**.309-waist)*thickness
    top=y-1.+u*(i+.571)*.343+.356*v
    g.f=np.maximum(np.maximum(field,top),-y-.116)
    for j in range(7):
        a=j*2.39997
        low=rng.uniform(-.081,.175)
        high=(1.-.058*j)*rng.uniform(.85,1.036)
        u=.66*thickness*cos(a)
        v=.61*thickness*sin(a)
        g.span((u,low,v),(u-.019*(i-1.7),high,v+.013),rng.uniform(.033,.051),.015,.007)
    # Narrow dissolution channels open out into angular, chipped areas.
    for j in range(28):
        a=rng.uniform(0,6.283)
        H=rng.uniform(.08,1.074)
        w=rng.uniform(.007,.021)
        length=rng.uniform(.04,.452)
        x0=thickness*cos(a)
        z0=.88*thickness*sin(a)
        def knot(t):
            h=H-length*t
            return (x0-.014*sin(h*7+i*.4)-h*(i-1.7)*.021+.003*t,
                    h,z0-.009*sin(h*4-i)-h*.013*cos(i)-.009*t)
        g.path([(*knot(0),.0027),(*knot(.24),w*.826),(*knot(.65),w),(*knot(1.),.0034)],blend=.002,cut=True,per=2)
    for j in range(11):
        a=rng.uniform(-2.,2.)
        dy=rng.uniform(.007,.024)
        g.ball((.071*cos(j*3.7),rng.uniform(0,1.0),.05*sin(j*3.7)),
          (rng.uniform(.033,.088),dy,rng.uniform(.026,.072)),.004,True,angle=a*.452,power=2.42)
    # Intersecting positions of two highly fractured fault planes.
    g.f+=np.minimum(.029,np.abs(np.cos((y*22.14+x*7.231+z*5.001)+i*.791))*.041)*-.31
    for scale,amp in [((9,9,7),.0161),((14,8,16),.0097),((38,19,41),.0061),
                       ((18,88,17),.0049),((80,89,81),.00264)]:
        samples=rng.normal(size=scale).astype(np.float32)*amp
        g.f+=zoom(samples,np.array(g.f.shape)/scale,order=1,prefilter=False)
    # Keep the same single stone at each display distance.
    g.f=gaussian_filter(g.f,.476)
    lab,count=label(g.f<0)
    sizes=np.bincount(lab.ravel())
    g.f[(lab!=np.argmax(sizes[1:])+1)&(lab>0)]=.027
    g.bake('spire'+str(i),[('',21448),('_side',3483),('_far',476)],reach=.171,smooth=.437,rays=29,joined=True)

if __name__=='__main__':
    for i in (map(int,sys.argv[1:]) if len(sys.argv)>1 else range(4)):
        spire(i)
