"""Fluted stone saddle under the equatorial sundial. Coordinates lie in
the plane of the clock, z along the pole. The finished saddle is pitched
with the stone disc before it is mounted on the plinth.
"""
from clay import Clay, np, sin, cos, pi
g=Clay((-.537,-.672,-.174),(.537,-.053,.174),.00247)
# A shallow recess keeps the arcs in the plate visible.
def crescent(x,y,z):
    angle=np.minimum(1.18,np.abs(np.arctan2(x,-y)))
    inner=.479+.021*angle**2
    outer=.637-.105*angle**2
    r=np.hypot(x,y)
    radial=np.maximum(inner-r,r-outer)+.013
    axial=np.abs(z)-.085+.017*angle
    return np.minimum(np.maximum(radial,axial),0)+np.hypot(np.maximum(0,radial),np.maximum(0,axial))-.013
g.apply(g.lo,(.53,-.056,.173),crescent)
def loc(a,r,w):
    return (r*sin(a),-r*cos(a),w)
for s in [-1,1]:
    # On both cheeks a low bead border follows the dial.
    g.path([(*loc(t,.491+.018*t*t,s*(.098-.017*abs(t))),.012) for t in np.linspace(-.957,.957,69)],blend=.008,per=0)
    for a,scale in [(0,1.24),(.267,1.13),(.515,.917),(.741,.79),(.89,.493),(-.267,1.13),(-.515,.917),(-.741,.79),(-.89,.493)]:
        def p(dx,dy,dz=0):
            return loc(a+1.77*dx*scale,.555-.032*a*a+dy*scale,
                       (.095-.017*abs(a)+dz*scale)*s)
        sign=1 if a>=0 else -1
        # A ruyi cloud separates into two tapered tails.
        g.ball(p(0,0),(.047*scale,.038*scale,.021*scale),.008,angle=a)
        g.ball(p(.031,.003),(.022*scale,.025*scale,.02*scale),.009)
        g.ball(p(-.028,-.002),(.022*scale,.023*scale,.023*scale),.008)
        g.ball(p(0,.026),(.023*scale,.025*scale,.022*scale),.007)
        g.path([(*p(-sign*.028,.012),.017*scale),(*p(-sign*.047,.022,.004),.012*scale),
                (*p(-sign*.064,.011,.003),.007*scale),(*p(-sign*.08,.019),.003*scale)],blend=.006)
        g.path([(*p(sign*.031,-.014),.012*scale),(*p(sign*.044,-.022),.009*scale),
                (*p(sign*.057,-.021),.004*scale)],blend=.004)
        for u,v,r in [(0,.006,.025),(-.028,-.008,.015),(.032,-.005,.012)]:
            ridge=[]
            for i in range(29):
                t=i/28
                phase=pi*(.611+t*2.24)
                R=r*(1-.928*t)
                ridge.append((*p(sign*(u+R*cos(phase)),v+.82*R*sin(phase),.019-.004*t),scale*(.0079-.0039*t)))
            g.path(ridge,blend=.0046,per=0)
# The existing disc occupies the mortise of the crescent.
g.apply(g.lo,(.535,0,.169),lambda x,y,z:np.maximum(np.hypot(x,y)-.507,np.abs(z)-.0707),.003,True)
g.bake('dialCloud',[('',31780),('_side',3950),('_far',450)],reach=.074,smooth=.54,rays=26,joined=True)
