"""Pierced limestone panels, buds and posts at Quyuan Fenghe.

The proportions and outline of the ornament refer to the 39th painting.
The carving within that outline is interpretive. The panel is sculpted
flat so the viewer can set different rakes at all of its abutments.
"""
from clay import Clay, np, sin, cos, pi, tau
import sys

def panel():
    g=Clay((-.903,-.348,-.119),(.903,.348,.119),.00251)
    def strap(path,r,blend=.012):
        # Mill the body of a scroll, followed by a pair of narrower fillets
        # on the two exposed faces. Leave the hollows completely open.
        for z in [-.016,.016]:
            g.path([(x,y,z) for x,y in path],r,blend)
        for s in [-1,1]:
            g.path([(x,y,.049*s) for x,y in path],.0099,.006)

    for s in [-1,1]:
        # The stalk of the blossom grows out of an inverted pair of leaves.
        strap([(0,.271),(.019*s,.164),(.056*s,.039),(.157*s,-.089),
          (.091*s,-.203),(.116*s,-.256),(.226*s,-.29)],.0364)
        strap([(.047*s,-.053),(.108*s,-.173),(.264*s,-.226),
          (.352*s,-.131),(.323*s,-.057),(.257*s,-.056),(.251*s,-.109)],.0354)
        # Mirrored acanthus. Each return is tangent to one side of the frame.
        strap([(.832*s,.16),(.716*s,.106),(.562*s,-.068),(.511*s,-.171),
          (.408*s,-.203),(.332*s,-.156)],.041)
        strap([(.784*s,-.291),(.642*s,-.254),(.602*s,-.193),(.647*s,-.15),
          (.709*s,-.187)],.0331)
        strap([(.821*s,-.169),(.761*s,-.089),(.727*s,.029)],.038)
        strap([(.416*s,.297),(.536*s,.239),(.621*s,.13),(.606*s,-.008)],.0379)
        strap([(.132*s,.01),(.231*s,.093),(.321*s,.115),
          (.397*s,.048),(.392*s,-.065),(.478*s,-.092),
          (.528*s,-.022),(.483*s,.015)],.0372)
        strap([(.325*s,.11),(.349*s,.177),(.283*s,.233),
               (.208*s,.213),(.184*s,.151)],.0318)
        for x,y,angle in [(.198,.075,.777),(.489,.251,2.47),(.557,.222,2.04),
                          (.545,-.079,1.104),(.363,-.195,.58),(.242,-.234,.256),
                          (.68,.148,.688),(.139,-.249,-.386),(.76,-.112,-1.06)]:
            # Leaflets flare and turn back towards the edges of the scroll.
            for q in [-1,1]:
                g.ball([x*s,y,.031*q],[.108,.035,.029],.013,angle=angle*s)
                v=(cos(angle)*s,sin(angle))
                g.stroke([(x*s-v[0]*.078,y-v[1]*.078,.054*q),
                          (s*x+.012*v[1]*s,y-.012*v[0]*s,.061*q),
                          (s*x+.083*v[0],y+.083*v[1],.047*q)],
                          [0,0,q],.0086,.0077)
        for x,y in [(.253,-.1),(.191,.162),(.494,.012),(.697,-.18)]:
            g.ball([s*x,y,0],[.036,.036,.066],.008)
            for q in [-1,1]:g.ball([s*x,y,q*.062],[.013,.013,.014],.008)
        for x,y in [(.174,-.218),(.298,.214),(.638,-.212),(.614,.146)]:
            for q in [-1,1]:
                g.ball([s*x,y,q*.051],[.028,.019,.012],.005)
    for s in [-1,1]:
        g.ball((0,.012,.023*s),(.114,.109,.049),.01)
        for i in range(9):
            a=i*tau/9+.33
            g.ball((.09*cos(a),.016+.09*sin(a),.052*s),
                (.074,.033,.023),.006,angle=a)
            g.stroke([(r*cos(a),.016+r*sin(a),.061*s) for r in (.056,.118,.141)],
                     (0,0,s),.008,.006)
        g.ball((0,.016,.066*s),(.058,.058,.031),.004)
        for j in range(9):
            g.ball((.038*cos(tau*j/9),.016+.038*sin(tau*j/9),.089*s),.011,.004)
    g.bake('lotusPierce',[('',46400),('_side',7732),('_far',974)],
           reach=.183,rays=27,smooth=.563,joined=True)

def finial():
    # Hollow vase with a ring of projecting, folded petals.
    g=Clay((-.136,-.028,-.136),(.136,.358,.136),.00135)
    def face(a,r,y):
        return r*cos(a),y,r*sin(a)
    for y,r,R in [(.009,.079,.013),(.029,.067,.012),(.077,.05,.012),
                  (.193,.069,.008),(.216,.054,.009),(.237,.032,.007)]:
        g.path([face(t,r,y) for t in np.linspace(0,tau,67)],R,.003,per=0)
    g.ball((0,.051,0),(.064,.073,.064),.005)
    g.span((0,.05,0),(0,.177,0),.042,.069,.009)
    for i in range(8):
        a=i*tau/8
        p=[(*face(a,r,y),w) for r,y,w in [(.017,.033,.025),(.06,.012,.013),
             (.07,.034,.013),(.036,.064,.013)]]
        g.path(p,blend=.003)
        # Angled ribs, pierced across the body.
        g.path([(*face(a,.049,.074),.018),(*face(a+.19,.083,.11),.022),
              (*face(a+.31,.092,.152),.027),(*face(a+.372,.066,.19),.013)],blend=.006)
        g.path([(*face(a,.061,.078),.007),(*face(a+.19,.104,.109),.006),
              (*face(a+.31,.119,.152),.009),(*face(a+.372,.071,.193),.003)],blend=.002)
        # Upper lobe of the bud.
        a+=.399
        g.path([(*face(a,.039,.217),.02),(*face(a,.04,.26),.018),
                (*face(a,.021,.288),.011),(*face(a,.004,.309),.007)],blend=.003)
    g.ball((0,.234,0),(.049,.08,.049),.008)
    for a in np.linspace(0,pi,5)[:-1]:
        r=.017
        g.path([(*face(a+pi,.12,.147),r),(*face(a+pi,.047,.144),r+.004),
                (*face(a,.001,.143),r+.004),(*face(a,.124,.147),r)],blend=.004,cut=True)
    g.ball((0,.311,0),(.022,.024,.022),.004)
    g.bake('lotusUrn',[('',15810),('_side',2397),('_far',238)],reach=.079,rays=24,smooth=.474,joined=True)

def post():
    # An open central shaft with continuous corner ribs. The post's two
    # axial slots allow the through-cut to be seen in both directions.
    g=Clay((-.14,-.048,-.14),(.14,.682,.14),.00198)
    for s in [-1,1]:
        for t in [-1,1]:
            g.span([.067*s,.0,.067*t],[.067*s,.641,.067*t],.0314,.0256,.005)
            g.span([.086*s,.0,.086*t],[.086*s,.65,.086*t],.011,.009,.003)
    for y,r,h in [(.018,.107,.018),(.059,.093,.015),(.58,.092,.014),(.61,.105,.015),(.638,.109,.012)]:
        g.bevel([(-r,-h+y),(r,-h+y),(r,h+y),(-r,h+y)],r,.006)
    for j in range(4):
        a=j*pi*.5
        def point(x,y,r):
            return r*cos(a)-x*sin(a),y,r*sin(a)+x*cos(a)
        for s in [-1,1]:
            for t in [-1,1]:
                p=[point(x*s,.322+t*y,.072-.017*y) for x,y in [
                    (0,.012),(.053,.079),(.054,.158),(.014,.202),(0,.263)]]
                g.path(p,.019,.005)
                g.path([point(x*s,.322+t*y,.091) for x,y in
                   [(0,.009),(.054,.078),(.054,.156),(.014,.202)]],.006,.003)
        for t in [-1,1]:
            g.ball(point(0,.322+.233*t,.073),(.027,.046,.026),.006)
        for i in range(7):
            p=i*tau/7
            g.ball(point(.041*cos(p),.322+.046*sin(p),.08),(.019,.026,.019),.004)
        g.ball(point(0,.322,.089),(.037,.037,.037),.007)
        g.ball(point(0,.322,.123),(.016,.016,.016),.003,True)
    g.bake('lotusPost',[('',15400),('_side',2800),('_far',491)],
           reach=.146,rays=24,smooth=.573,joined=True)

if __name__=='__main__':
    for name,fn in [('panel',panel),('finial',finial),('post',post)]:
        if len(sys.argv)==1 or name in sys.argv:fn()
