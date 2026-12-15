"""Five circular apertures through the stone spheres of Santan Yinyue.
Only the hollow belly is distance-sculpted. The coursing, base, gallery,
cap and finial are turned separately to preserve sharp arrises."""
from clay import Clay, sin, cos, pi, tau, np

def hollow():
    g=Clay((-.473,.274,-.473),(.473,1.194,.473),.00292)
    g.ball((0,.735,0),(.401,.391,.401),.002,power=2)
    g.ball((0,.735,0),(.311,.31,.311),.003,True)
    def tube(a,t):
        x,y,z=t
        return (x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a))
    for i in range(5):
        a=i*tau/5
        # Ring mouldings, a chamfer and a thin curl on each side.
        def ring(R,h): return [tube(a,(R*cos(t),.742+R*sin(t),h)) for t in np.linspace(0,tau,72)]
        g.path(ring(.118,.384),.0163,.0074,per=0)
        g.path(ring(.138,.374),.0066,.003,per=0)
        g.span(tube(a,(0,.742,.207)),tube(a,(0,.742,.455)),.102,.105,.003,True)
        for s in (-1,1):
            p=[]
            for t in np.linspace(0,1,47):
                d=.045*(1.-t)+.006
                y=.721+.051*sin(6.9*t)*(1.-t)
                x=s*(.174-d*cos(t*6.9))
                z=np.sqrt(.4**2-(y-.735)**2-x*x)
                p.append(tube(a,(x,y,z)))
            g.path(p,.0071,.0029,per=0)
        for s in (-1,1):
            p=[]
            for t in np.linspace(-1,1,87):
                b=a+t*pi/5
                h=(.192+.034*cos(pi*t)+.009*cos(3*pi*t))*s
                r=.399*np.sqrt(1.-(h/.391)**2)
                p.append((sin(b)*r,.735+h,r*cos(b)))
            g.path(p,.0082,.0049,per=0)
            g.path([(x,y-.012*s,z) for x,y,z in p],.0051,.0041,True,per=0)
    for s in (-1,1):
        for i in range(19):
            p=[]
            for t in np.linspace(-1,1,28):
                b=(i+t*.487)*tau/19
                h=(.249-.082*abs(t)**1.38)*s
                r=.4*np.sqrt(1-(h/.391)**2)
                p.append((sin(b)*r,.735+h,r*cos(b)))
            g.path(p,.0053,.003,True,per=0)
    g.bake('fiveWindows',[('',55929),('_side',9284),('_far',1251)],reach=.119,smooth=.361,rays=32,joined=True)

if __name__=='__main__': hollow()
