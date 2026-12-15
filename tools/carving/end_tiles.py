"""Moulds for the first row of cover and pan tiles.
The x/y unit is the distance between the centres of adjacent barrels. The
end of the roof faces +z. Relief motifs are conjectural, drawn by hand.
"""
from clay import Clay, tau, sin, cos, np, curve, pi


def circle(g):
    g.bevel([(.2683*cos(tau*i/120), .2683*sin(tau*i/120)) for i in range(120)],
            .0225,.013,z=.252)
    for r,z,w in [(.256,.288,.024),(.253,.303,.017),(.226,.298,.0084),(.212,.289,.0052)]:
        def ring(x,y,h):
            return np.sqrt((np.sqrt(x*x+y*y)-r)**2+(h-z)**2)-w
        g.apply([-.289,-.289,.26],[.289,.289,.33],ring,.0091)
    g.ball((0,0,.279),(.241,.241,.0061),.004)


def petal(g,x,y,a,rad,wide=.022,h=.028,z=.291):
    sn,cs=sin(a),cos(a)
    u=x+rad*sn
    v=y+rad*cs
    g.ball((u,v,z),(wide,rad*1.03,h),.006,angle=-a)
    # A thin gouge along the returning centre of the blade.
    g.ball((u+.29*rad*sn,v+.29*rad*cs,z+h*1.14),
            (.0062,rad*.864,.0163),.0029,cut=True,angle=-a)


def flower(g):
    for i in range(10):
        a=tau*i/10
        for j in [0,1]:
            b=a+j*pi/10
            petal(g,.056*sin(b),.056*cos(b),b,.071-.003*j,.023+.006*j,.0186+j*.0112)
        g.ball((.191*sin(a),.191*cos(a),.288),.0084,.002)
    for r,z,w in [(.068,.29,.012),(.055,.312,.01)]:
        g.path([(r*cos(tau*i/44),r*sin(tau*i/44),z) for i in range(45)],w,per=0)
    g.ball((0,0,.295),(.0591,.0591,.029))
    for i in range(7):
        a=tau*i/7
        g.ball((.031*cos(a),.031*sin(a),.321),(.009,.009,.006),.002)
    g.ball((0,0,.321),.012,.004)


def dragon(g):
    # An open loop behind the head. Its tail curls back over the spine.
    p=[(-.034,-.01,.281,.026),(-.005,-.043,.276,.028),
       (-.062,-.124,.277,.028),(-.030,-.158,.272,.029),
       (.04,-.139,.276,.033),(.08,-.091,.28,.034),
       (.123,-.017,.283,.034),(.123,.051,.279,.032),
       (.072,.086,.278,.029),(-.016,.076,.281,.03),
       (-.052,.096,.289,.027),(-.02,.15,.282,.026),
       (.018,.142,.278,.018),(.009,.122,.277,.009),
       (-.027,.127,.276,.008),(-.077,.123,.279,.024),
       (-.117,.082,.278,.0175),(-.168,.063,.278,.006)]
    g.path(p,blend=.008,per=6)
    # Rows of overlapping scales. Their edges follow the curved backbone.
    samples=curve(p,11)
    arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(samples[:,:3],axis=0),axis=1))]
    for i,a in enumerate([0,.55,-.55,1.07,-1.07]):
        for h in np.arange(.037+(i+1)//2*.0086,arc[-1]-.019,.0169):
            j=min(len(arc)-2,np.searchsorted(arc,h))
            x,y,z,r=[np.interp(h,arc,t) for t in samples.T]
            dx,dy=np.diff(samples[j-1:j+2:2,:2],axis=0)[0]
            b=np.arctan2(dy,dx)
            X=x-sin(b)*r*sin(a)
            Y=y+cos(b)*r*sin(a)
            Z=z+r*cos(a)
            g.ball((X,Y,Z),(.0124,.0092,.00586),.0012,angle=b)
    # Four small legs with hooked claws.
    legs=[
        [(-.046,-.103),(-.104,-.129),(-.131,-.074)],
        [(.066,-.107),(.108,-.111),(.063,-.166)],
        [(.101,.06),(.121,.102),(.151,.061)],
        [(-.024,.126),(-.066,.14),(-.12,.113)]
    ]
    for row in legs:
        g.path([(x,y,.283) for x,y in row],[.022,.015,.011],.007)
        x,y=row[-1]
        a=np.arctan2(y-row[-2][1],x-row[-2][0])
        g.ball((x,y,.292),.011,.003)
        for i in range(-2,3):
            b=a+i*.873
            g.path([(x,y,.291,.0067),(x+.022*cos(b),y+.023*sin(b),.285,.0057),
                    (x+.029*cos(b+.39),y+.031*sin(b+.39),.286,.0022)],blend=.0027)
    g.ball((-.05,.001,.296),(.033,.027,.022))
    for s in [-1,1]:
        g.path([(-.059,s*.004,.311,.009),(-.021,s*.027,.307,.008),
                (.022,s*.033,.285,.006),(.044,s*.026,.283,.002)])
        g.path([(-.036,s*.025,.294),(-.003,s*.043,.29),(.012,s*.051,.283)],
               [.007,.006,.003])
        for i in range(3):
            g.path([(-.057,s*(.006+.004*i),.308),(-.031,s*.011,.312-.006*i),
                (.021,s*(.006+i*.009),.295),(.05,s*(.027+.004*i),.287)],
                [.006,.006,.004,.0021],blend=.0024)
    g.ball((-.078,.002,.297),(.039,.018,.015))
    g.ball((-.099,.007,.301),(.011,.014,.014))
    g.path([(-.053,-.01,.301),(-.071,-.029,.298),(-.099,-.022,.294)],.008)
    g.ball((-.06,.012,.316),.009,.004)
    g.ball((-.062,.014,.324),.0043,.002,cut=True)
    for i in [-1,1]:
        g.path([(-.079,.001,.31,.005),(-.122,i*.024,.289,.0058),
                (-.152,i*.016,.292,.004),(-.184,i*.022,.286,.001)])
    g.ball((-.165,0,.29),.014,.003)


def head(pattern,name):
    g=Clay((-.293,-.293,.204),(.293,.293,.35),.0024)
    circle(g)
    pattern(g)
    g.bake(name,[('',18200),('_side',2480),('_far',409)],.094,.5,rays=32,joined=True)


def leaf():
    # The centre is slightly hollow. The scalloped border has a lip at the
    # bottom to keep water from running back along the timbers.
    g=Clay((-.445,-.56,-.027),(.445,.151,.128),.0034)
    side=[(0,-.518),(.074,-.466),(.134,-.451),(.188,-.415),(.233,-.404),
          (.275,-.355),(.323,-.331),(.363,-.238),(.386,-.044),
          (.382,.104),(.258,.062),(.114,.033),(0,.028)]
    shape=side+[(-x,y) for x,y in side[1:-1][::-1]]
    g.bevel(shape,.031,.015,z=.035)
    for y,w,z,r in [(.0,1,.077,.014),(.034,.919,.081,.0083)]:
        g.path([(x*w,v+y*(.392-v),z) for x,v in shape+[shape[0]]],r,per=2)
    # Lotus and two sprays of trailing clouds.
    for s in [-1,1]:
        for i in range(1,4):
            petal(g,0,-.317,s*i*.359,.097+i*.0011,.025,.022,.083)
        g.path([(s*.004,-.316,.087,.009),(s*.108,-.295,.085,.014),
                (s*.184,-.215,.086,.018),(s*.256,-.203,.087,.013),
                (s*.276,-.249,.087,.013),(s*.241,-.266,.084,.012),
                (s*.238,-.242,.084,.008)],blend=.0037)
        g.path([(s*.067,-.354,.085),(s*.164,-.344,.087),
                (s*.203,-.299,.084),(s*.171,-.281,.086),
                (s*.169,-.307,.085)],.01)
        g.ball((s*.08,-.378,.088),(.046,.014,.01),angle=s*.42)
    petal(g,0,-.321,0,.128,.032,.024,.083)
    for i in range(-2,3):
        g.ball((.016*i,-.311-.003*i*i,.106),.009,.0023)
    g.ball((0,-.348,.089),(.056,.022,.017))
    g.ball((0,-.413,.087),(.019,.036,.016))
    g.bake('lotusDrip',[('',8660),('_side',1450),('_far',324)],.106,.59,rays=30,joined=True)


if __name__=='__main__':
    head(dragon,'coilEnd')
    head(flower,'lotusEnd')
    leaf()
