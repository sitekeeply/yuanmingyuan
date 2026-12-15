"""Carved capital with a bell, two registers of leaves and corner volutes."""
from clay import Clay, sin, cos, pi, tau, sqrt, np

def capital():
    g=Clay((-1.951,-.23,-1.951),(1.951,2.617,1.951),.0121)
    def turned(profile):
        R=max(r for y,r in profile)+.132
        for (y,r),(Y,R2) in zip(profile,profile[1:]):
            def field(x,h,z):
                radius=r+(R2-r)*(h-y)/(Y-y)
                return np.maximum(np.sqrt(x*x+z*z)-radius,np.abs(h-.5*(y+Y))-.5*(Y-y)-.021)
            g.apply([-R,y-.041,-R],[R,Y+.041,R],field,.012)
    turned([(-.064,.828),(.011,.873),(.068,.947),(.167,.967),(.206,.902),
      (.231,.857),(.377,.846),(.931,.887),(1.521,.999),(1.93,1.167),
      (1.959,1.246),(2.083,1.321),(2.104,1.391),(2.18,1.392)])
    for row in [0,1]:
        for j in range(8):
            a=(j+.5*row)*tau/8
            def P(x,t,d=0,r=None):
                h=(.407 if row else .205)+t*(1.282 if row else .851)-.071*t**6
                radius=(.817 if row else .918)+.24*t+(.374 if row else .247)*t**4+d
                p=(x*cos(a)+sin(a)*radius,h,-x*sin(a)+cos(a)*radius)
                return p if r is None else (*p,r)
            # Midrib and overhanging tip, the lobes retreat behind the rib.
            g.path([P(0,0,0,.151),P(0,.368,0,.187),
               P(0,.633,0,.172),P(0,.841,0,.179),
               P(0,.971,0,.146),P(0,.944,.149,.094),P(0,.846,.247,.046)],blend=.031)
            g.path([P(0,.041,.134,.031),P(0,.471,.184,.052),
               P(0,.746,.176,.048),P(0,.934,.147,.029)],blend=.012)
            for s in [-1,1]:
                for i in range(4):
                    t=.178+.168*i
                    k=.89+.136*sin(i*1.7+.22)
                    g.path([P(0,t-.091,.012,.078),
                            P(.131*s,t-.033,.027,.104),
                            P(.23*s*k,t+.066,.011,.086),
                            P(.386*s*k,t+.089,.016,.048),
                            P(.394*s*k,t+.177,-.039,.021)],blend=.027)
                    g.path([P(.199*s,t+.043,.034,.062),
                           P(.214*s*k,t+.133,.013,.069),
                           P(.297*s*k,t+.191,.004,.024)],blend=.017)
                    g.path([P(.043*s,t-.058,.167),P(.117*s,t+.009,.146),
                            P(.27*s*k,t+.089,.09)],.024,.009,True)
    # Scrolls turn out below the abacus and wind back into an eye.
    for k in range(4):
        a=k*pi*.5
        def Q(x,y,z,r=None):
            p=(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a))
            return p if r is None else (*p,r)
        for s in [-1,1]:
            g.path([Q(s*.387,1.011,.82,.132),Q(s*.461,1.468,1.084,.103),
                    Q(s*.677,1.941,1.161,.137),Q(s*1.179,2.146,1.277,.16)],blend=.051)
            g.path([Q(s*.131,1.342,1.,.067),Q(s*.064,1.722,1.15,.131),
                    Q(s*.243,2.,1.247,.116),Q(s*.419,1.964,1.336,.072),
                    Q(s*.39,1.849,1.374,.048)],blend=.026)
            g.ball(Q(s*1.111,1.869,1.176),(.466,.439,.271),.05)
            g.ball(Q(s*1.081,1.856,1.439),(.311,.302,.094),.012,True)
            g.ball(Q(s*1.113,1.888,1.386),(.121,.119,.172),.018)
            pts=[]
            for i in range(33):
                t=i/32
                angle=pi*.63-t*pi*2.764
                r=.433-.341*t
                pts.append(Q(s*(1.116+r*cos(angle)),1.886+r*sin(angle),1.395+.059*t,.086-.05*t))
            g.path(pts,blend=.021,per=1)
        # Acanthus blossoms below the square top.
        g.ball(Q(0,2.187,1.378),.132,.017)
        for i in range(8):
            a1=tau*i/8
            g.ball(Q(.171*sin(a1),2.181+.171*cos(a1),1.316),.106,.016)
    from scipy.ndimage import binary_fill_holes, label
    solid=binary_fill_holes(g.f<0)
    g.f[solid & (g.f>=0)]=-.008
    groups,n=label(solid)
    if n>1:g.f[(groups!=0) & (groups!=(1+np.argmax(np.bincount(groups.ravel())[1:])))]=.014
    g.bake('corinthian',[('',29584),('_side',3630),('_far',433)],reach=.592,rays=27,joined=True)

if __name__=='__main__':capital()
