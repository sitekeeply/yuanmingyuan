"""Stone ornaments for the palace stairs, garden terraces and bridges."""
from clay import Clay, np, sin, cos, tau, pi, sqrt, unit
from chi import drain
import sys


def column():
    g=Clay((-.155,-.03,-.155),(.155,.42,.155),.00138)
    def ring(y,R,r):
        g.path([(R*sin(a),y,R*cos(a)) for a in np.linspace(0,tau,89)],r,.002,per=0)
    def face(u,y,h):
        return np.array([h*sin(u),y,h*cos(u)])
    def curl(u,y,R,sign):
        # Cloud whorls return into the outline of the cylindrical capital.
        p=[]
        for i in range(30):
            t=i/29
            a=.24+t*2.44*pi
            r=(1-.947*t)*R
            p.append((*face(u+sign*r*9*cos(a),y+r*.731*sin(a),.101+.002*t),.0092-.0057*t))
        g.path(p,blend=.003,per=0)
        g.path([(*face(u+sign*R*9,y,.103),.0084),
                   (*face(u+sign*R*12,y+R*.69,.104),.0066),
                   (*face(u+sign*R*17,y+R*.68,.101),.0029)],
                   blend=.0025)
        g.path([(*face(u-sign*R*4,y-R*.313,.103),.006),
                   (*face(u-sign*R*12,y-R*.81,.103),.0054),
                   (*face(u-sign*R*16,y-R*.96,.101),.0026)],blend=.0026)
    # A domed cap and lotus petals top the drum.
    def drum(x,y,z):
        h=np.abs(y-.174)-.166
        d=np.sqrt(x*x+z*z)-.101
        return np.maximum(d,h)-.002
    g.apply([-.108,0,-.108],[.108,.358,.108],drum)
    g.ball((0,.341,0),(.107,.037,.107),.006)
    ring(.018,.106,.009)
    ring(.342,.102,.007)
    g.ball((0,.374,0),(.021,.008,.021),.002)
    for i in range(12):
        a=i*tau/12
        g.path([(*face(a,.377,.014),.004),(*face(a,.371,.054),.008),(*face(a,.353,.095),.012),
                (*face(a,.326,.103),.009)],blend=.003)
    for j in range(8):
        for i in range(12):
            a=(i+(j%2)*.5+.17*cos(i*18.63+j*6))*tau/12
            curl(a,.044+.0387*j+.008*cos(3*a+j),.022+.006*cos(7*a+j),1 if cos(a*3-j*7)>.1 else -1)
    # Winding body of the ascending dragon. Its belly touches the drum.
    def center(t):
        return -.21+6.8*t,.049+.226*t+.038*sin(9*t),.109
    track=[]
    for t in np.linspace(0,1,91):
        u,y,h=center(t)
        track.append((*face(u,y,h),.009+.011*sqrt(t)))
    g.path(track,blend=.003,per=0)
    for t in np.linspace(.071,.98,52):
        u,y,h=center(t)
        r=.006+.013*sqrt(t)
        g.path([face(u+.051,y-r,h+.0038),face(u+.008,y-.44*r,h+.932*r),
            face(u+.023,y+.48*r,h+.956*r),face(u+.091,y+r,h+.004)],.0027,.001,True)
    for t,side in [(.35,1),(.53,-1),(.725,1),(.947,-1)]:
        u,y,h=center(t)
        g.path([(*face(u,y,h),.011),(*face(u-.084,y+.031*side,h+.003),.009),
                (*face(u+.272,y+.042*side,h+.001),.007)],blend=.0016)
        for s in range(-2,3):
            g.path([(*face(u+.257,y+.041*side,h+.002),.005),
                    (*face(u+.42,y+.046*side+.007*s,h+.003),.0038),
                    (*face(u+.443,y+.055*side+.008*s,h),.002)],blend=.001)
    g.ball((.027,.274,.114),(.043,.03,.02),.005,angle=.32)
    g.path([(.037,.296,.117),(.061,.293,.105),(.083,.316,.09)],.006,.002)
    g.path([(.06,.294,.114),(.059,.307,.111)],.004,.001)
    g.ball((.008,.265,.125),(.029,.014,.013),.005)
    g.ball((-.016,.267,.125),(.016,.012,.011),.003)
    g.ball((.027,.28,.132),.009,.003)
    g.ball((.026,.28,.14),.003,.001,True)
    g.path([(.006,.287,.129),(.025,.294,.128),(.046,.278,.122)],.004,.001)
    g.path([(-.025,.254,.124),(-.006,.247,.126),(.028,.251,.121)],.006,.001)
    for j in range(4):
        g.path([(.039,.277-.006*j,.126),(.059,.261-.004*j,.116),
                (.066+.007*j,.287-.011*j,.096)],.004,.001)
    # Side crests, moustache, lower streamers and a pearl.
    g.path([(.027,.284,.128,.014),(.038,.303,.119,.014),(.068,.321,.091,.004)])
    g.path([(.042,.281,.121,.009),(.063,.3,.099,.007),(.093,.303,.079,.005)])
    g.path([(-.017,.259,.123,.006),(-.04,.272,.119,.005),(-.06,.25,.102,.004),
            (-.085,.254,.088,.002)])
    g.path([(-.009,.257,.125,.004),(.009,.236,.128,.008),(.037,.225,.119,.008),
            (.006,.21,.122,.005),(-.004,.224,.122,.002)])
    g.ball((-.056,.279,.101),.017,.003)
    g.bake('capital',[('',28842),('_side',2638),('_far',221)],reach=.043,rays=24)

if __name__=='__main__':
    if len(sys.argv)==1 or 'column' in sys.argv: column()
    if len(sys.argv)==1 or 'drain' in sys.argv:
        drain(False)
        drain(True)
