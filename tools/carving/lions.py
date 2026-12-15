"""Gilded brass gate lions. Positive Z faces the approach to the gate."""
from clay import Clay, np, sin, cos, tau, pi, sqrt, unit
import sys

# Rounded, incised scrolls differ in radius along the nape and cheeks.
def tuft(g, origin, direction, radius, rotation=0, sign=1, groove=True):
    n=unit(np.array(direction,float))
    x=unit(np.cross(n,[.01,1,.1] if abs(n[1])<.9 else [.02,.11,1]))
    y=np.cross(n,x)
    center=origin+n*(radius*.116)
    g.ball(center,radius,.014)
    if groove:
        track=[]
        for i in range(51):
            t=i/50
            a=rotation+sign*t*3.671*pi
            w=.974-.897*t
            p=center+radius*(w*(cos(a)*x+sin(a)*y)+sqrt(1-w*w)*n)
            track.append((*p,.115*radius*(1-.349*t)))
        g.path(track,blend=.0028,cut=True,per=0)
    return center

def mouth(g):
    # Carve a deep hollow behind the sawtooth lips. The lip has several
    # folded ridges. Incisors, tongue and canines remain separate.
    g.ball((0,1.566,.804),(.408,.12,.324),.023,True,angle=-.066,axis=0,power=2.34)
    g.ball((0,1.479,.666),(.188,.045,.168),.011)
    g.path([(0,1.499,.59),(0,1.521,.685),(0,1.506,.797)],.009,.003,True)
    for s in [-1,1]:
        g.path([(s*.282,1.545,.724,.091),(s*.337,1.612,.659,.093),
                (s*.333,1.661,.642,.063)],blend=.02,cut=True)
        # Lips and sharp corners of the mouth.
        def bow(z,i):
            return [(0,1.693+z,.972+i,.021),(s*.104,1.676+z,.959+i,.026),
                    (s*.214,1.7+z,.897+i,.029),(s*.283,1.694+z,.847+i,.024),
                    (s*.365,1.737+z,.739+i,.028),(s*.389,1.803+z,.688+i,.009)]
        g.path(bow(-.021,-.014),blend=.009)
        g.path(bow(.021,.003),blend=.01)
        g.path(bow(.047,-.019),blend=.017)
        # Waved whiskers, thick at their root and sharp at the tip.
        g.path([(s*.028,1.791,.974,.034),(s*.105,1.749,.969,.034),
               (s*.179,1.781,.942,.048),(s*.231,1.8,.876,.041),(s*.309,1.775,.82,.052),
               (s*.378,1.816,.718,.032),(s*.342,1.838,.691,.018)],blend=.011,per=6)
        for r in [0,.039]:
            g.path([(s*.044,1.723+r,.992,.009),(s*.111,1.706+r,.984,.008),
                   (s*.221,1.739+r,.916,.011),(s*.289,1.735+r,.86,.009),
                   (s*.36,1.772+r,.746,.01)],blend=.003,cut=True)
        g.path([(0,1.465,.859,.024),(s*.078,1.459,.864,.027),
                (s*.174,1.434,.836,.03),(s*.222,1.458,.812,.032),
                (s*.249,1.516,.781,.029),(s*.321,1.529,.736,.026),
                (s*.374,1.624,.688,.035),(s*.343,1.693,.701,.019)],blend=.012,per=6)
        g.path([(0,1.426,.851,.021),(s*.085,1.417,.854,.021),
                (s*.176,1.391,.836,.022),(s*.247,1.423,.815,.019),
                (s*.278,1.487,.788,.023),(s*.341,1.499,.736,.023),
                (s*.409,1.594,.685,.021),(s*.365,1.712,.702,.012)],blend=.014,per=6)
        g.path([(s*.159,1.707,.855,.052),(s*.163,1.649,.863,.045),
                (s*.171,1.609,.878,.031),(s*.166,1.554,.884,.007)],blend=.006)
        g.path([(s*.161,1.662,.906,.006),(s*.169,1.608,.906,.007),
                (s*.168,1.568,.898,.004)],blend=.003,cut=True)
        g.path([(s*.195,1.423,.786,.03),(s*.191,1.503,.804,.021),
                (s*.18,1.541,.821,.004)],blend=.005)
    for i in range(-2,3):
        x=i*.05
        g.ball((x,1.676-.004*abs(i),.887-.005*i*i),(.025,.049,.034),.004,power=3.36)
        g.ball((x,1.46,.827-.004*i*i),(.026,.027,.021),.005,power=2.41)

def head(g):
    g.ball((0,1.867,.308),(.447,.447,.428),.078,power=2.187)
    g.ball((0,1.471,.534),(.344,.189,.31),.063)
    g.ball((0,1.389,.667),(.252,.101,.184),.024)
    g.ball((0,1.741,.71),(.326,.133,.263),.034,power=2.31)
    for s in [-1,1]:
        g.ball((s*.279,1.632,.525),(.163,.226,.181),.048)
        g.ball((s*.154,1.757,.847),(.171,.074,.109),.037)
        g.ball((s*.3,1.783,.55),(.133,.147,.154),.029)
    mouth(g)
    # Broad nose and perforated nostrils.
    g.ball((0,1.899,.715),(.119,.156,.118),.031)
    g.ball((0,1.838,.878),(.116,.086,.12),.018)
    g.ball((0,1.786,.965),(.076,.056,.047),.014,power=2.28)
    for s in [-1,1]:
        g.ball((s*.089,1.841,.886),(.07,.061,.086),.018)
        g.ball((s*.102,1.841,.951),(.034,.027,.055),.009,True,angle=.221*s)
        g.path([(s*.031,1.754,.996),(s*.069,1.767,.973),(s*.074,1.823,.951)],.011,.005,True)
        # Recessed eyes. Eyelids sit just beneath the large rolled brows.
        g.ball((s*.202,1.915,.697),(.166,.104,.146),.018,True,angle=s*.19)
        g.ball((s*.207,1.918,.649),(.092,.089,.093),.012)
        g.ball((s*.185,1.91,.735),(.043,.044,.019),.005)
        g.ball((s*.182,1.91,.748),(.018,.021,.021),.004,True)
        for j in [0,1]:
            g.path([(s*.087,1.865-j*.025,.712,.017),(s*.159,1.837-j*.025,.699,.013),
                    (s*.234,1.842-j*.025,.673,.017),(s*.329,1.91-j*.031,.592,.009)],blend=.008)
        g.path([(0,2.022,.715,.043),(s*.113,2.003,.731,.052),
               (s*.226,2.042,.675,.074),(s*.318,2.023,.62,.069),
               (s*.369,1.983,.574,.041)],blend=.012)
        for j,(x,y,z,r) in enumerate([(.083,1.994,.752,.054),(.185,2.029,.728,.067),(.294,2.036,.662,.072),(.365,1.983,.602,.057)]):
            tuft(g,(s*x,y,z),(s*x,.16,1),r,1.71-j*.86,(-1)**j*s)
        for j in range(3):
            g.stroke([(s*.038,2.072+j*.024,.703),(s*.128,2.107+j*.021,.652),
                   (s*.259,2.109+j*.014,.611),(s*.361,2.057+j*.02,.545)],(s*.317,.236,1),.009,.005)
        g.stroke([(s*.025,1.856,.989),(0,1.907,.958),(s*.065,1.884,.938)],
                 (0,.277,1),.012,.007)
    for j in range(2):
        y=1.921+.042*j
        g.stroke([(-.041,y+.019,.792),(0,y,.799),(.041,y+.02,.797)],(0,.12,1),.009,.005)

def ears(g):
    for s in [-1,1]:
        # Upturned ear, cupped interior and returned lip. The thick root
        # penetrates the outer shell of the mane.
        g.path([(s*.379,2.053,.341,.107),(s*.46,2.115,.31,.084),
                (s*.514,2.109,.313,.063)],blend=.019)
        g.ball((s*.496,2.094,.35),(.137,.202,.069),.017,angle=s*.525)
        g.ball((s*.511,2.082,.386),(.112,.161,.057),.011,True,angle=s*.541)
        g.path([(s*.392,2.081,.423,.027),(s*.385,2.206,.411,.033),
                (s*.426,2.273,.396,.021),(s*.505,2.239,.385,.026),
                (s*.593,2.12,.377,.021),(s*.633,1.989,.351,.012),
                (s*.563,1.919,.356,.016),(s*.503,1.949,.402,.026)],blend=.011,per=8)
        g.path([(s*.418,2.056,.379,.035),(s*.49,2.068,.373,.019),
                (s*.498,2.122,.359,.007)],blend=.006)

def engraving(g):
    # Engraved concentric scrolls and the narrow creases around the lips.
    for s in [-1,1]:
        for j,(cx,cy,cz,r) in enumerate([(.08,1.992,.799,.047),(.186,2.024,.794,.064),
                                    (.299,2.032,.73,.065),(.361,1.984,.663,.049),
                                    (.39,1.351,.751,.089)]):
            track=[]
            for t in np.linspace(0,1,31):
                angle=pi*(.243+2.63*t)+pi*.773*j
                track.append((s*(cx+r*(1-.922*t)*cos(angle)),cy+r*(1-.922*t)*sin(angle),cz))
            g.stroke(track,(s*.03,0,1),.0089,.0094,True,.082,per=2)
        for j in range(2):
            g.stroke([(s*.021,1.725+j*.039,1.007),(s*.096,1.706+j*.039,.989),
                     (s*.216,1.736+j*.039,.924),(s*.278,1.726+j*.039,.87),
                     (s*.364,1.77+j*.039,.744)],(s*.13,-.08,1.),.009,.0071)
            g.stroke([(s*.037,1.44-j*.026,.873),(s*.083,1.436-j*.026,.866),
                      (s*.179,1.413-j*.026,.846),(s*.218,1.44-j*.026,.835),
                      (s*.269,1.501-j*.026,.828),(s*.326,1.515-j*.026,.743)],
                     (s*.23,0,1),.008,.0061)
        for j in range(4):
            g.stroke([(s*.057,2.03+j*.031,.767),(s*.171,2.082+j*.023,.686),
                    (s*.245,2.078+j*.027,.646)],(s*.08,.29,1),.009,.0053)

def mane(g):
    g.ball((0,1.819,.123),(.505,.421,.486),.078)
    # The scalloped rows wrap around to the nape, graduated toward the ears.
    for j in range(4):
        n=[4,9,13,11][j]
        wide=[.151,.294,.419,.456][j]
        y=[2.227,2.159,2.031,1.879][j]
        for i in range(n):
            a=(i+.5*(j%2))*tau/n+.033*sin(j*71+i)
            if j>=2 and cos(a)>.206: continue
            R=.117+.014*cos(7*i+3*j)
            tuft(g,[wide*sin(a),y,.096+wide*cos(a)],(sin(a),max(.18,1.37-.426*j),cos(a)),
                 R,i*.46+j,1 if sin(a)>.0 else -1)
    for i in range(10):
        a=1.111+4.06*i/9
        x=sin(a);z=cos(a)
        side=1 if x>=0 else -1
        # Long locks narrow to pointed scrolls above the collar.
        for j in range(2):
            rx=.484+.043*j
            y=1.769-.21*j
            start=.119+.53*z
            p=(rx*x,y,start)
            g.path([(*p,.121),((rx+.03)*x,y-.079,start+.033*z,.121),
                ((rx+.036)*x,y-.179,start+.103*z,.084)],blend=.024)
            tuft(g,[(rx+.003)*x,y-.167,start+.136*z],(x,.19,z),
                 .104+.017*sin(a),a*3.77+1.8,side)
            if j==1:
                g.stroke([((rx+.114)*x,y,start+.09*z),
                     ((rx+.133)*x-.047*z,y-.064,start+.088*z+.047*x),
                     ((rx+.155)*x-.058*z,y-.12,start+.111*z+.058*x)],
                    (x,0,z),.013,.008)

def paws(g,x,y,z,scale,angle=0):
    w=scale
    g.ball((x,y+.126*w,z),np.array([.199,.103,.187])*w,.029,angle=angle,axis=0)
    for i in [-1.5,-.5,.5,1.5]:
        X=x+.103*w*i
        Z=z+w*(.117-.022*i*i)
        g.ball((X,y+.136*w,Z),np.array([.063,.068,.109])*w,.016,angle=angle,axis=0)
        g.ball((X,y+.122*w,Z+.053*w),np.array([.056,.049,.063])*w,.006)
        g.path([(X,y+.119*w,Z+.069*w,.042*w),(X+i*.005*w,y+.083*w,Z+.122*w,.035*w),
                (X+i*.014*w,y+.008*w,Z+.159*w,.007*w)],blend=.004)
        g.path([(X-.047*w,y+.129*w,Z+.073*w),(X,y+.155*w,Z+.098*w),
                (X+.047*w,y+.129*w,Z+.073*w)],.011*w,.004)
        g.path([(X-.043*w,y+.146*w,Z+.054*w),(X,y+.174*w,Z+.076*w),
                (X+.043*w,y+.146*w,Z+.054*w)],.008*w,.003,True)
        g.path([(X,y+.125*w,Z+.135*w),(X+i*.007*w,y+.08*w,Z+.158*w),
                (X+i*.012*w,y+.033*w,Z+.162*w)],.006*w,.002,True)
    g.ball((x,y+.048*w,z-.057*w),np.array([.137,.061,.109])*w,.021)

def braid(g):
    # Rolled sash under the jaw. Two large bosses over the shoulders,
    # with flame shaped tufts and smaller scrolls up to the ears.
    for s in [-1,1]:
        g.path([(s*.222,1.369,.633,.072),(s*.31,1.277,.681,.071),
                (s*.402,1.294,.684,.069),(s*.469,1.393,.61,.077),
                (s*.534,1.432,.495,.056),(s*.566,1.482,.337,.023)],blend=.023,per=7)
        tuft(g,(s*.394,1.354,.655),(s*.3,-.21,1),.102,.415,s)
        for j in range(3):
            g.stroke([(s*.392,1.242+j*.013,.706),(s*.468,1.322+j*.012,.655),
                     (s*.524,1.367+j*.02,.57),(s*.581,1.431+j*.024,.424)],
                     (s*.35,-.426,1),.008,.005)
        for j in range(6):
            x=.387+.042*cos(j*2.354)
            y=1.477+.07*j
            z=.517+.029*cos(j)
            tuft(g,(s*x,y,z),(s,.03,.951),.049+.017*(j%2),.15+j,s)

def bands(g):
    # Copper bands follow the curved upper surfaces of both forelegs.
    for s in [-1,1]:
        y=.402 if s<0 else 0
        z=.752 if s<0 else .606
        v=np.array([.0,.78,-.626])
        u=np.array([.0,.626,.78])
        middle=np.array([.45*s,.197+y,z-.058])
        end=np.array([.443*s,.818,.386])
        def at(a,t):
            p=middle+(end-middle)*t
            p[0]+=.147*sin(a)
            p+=u*.18*cos(a)
            return p
        for a in [-.81,.81]:
            g.stroke([at(a,t) for t in [.1,.4,.67,.893]],u,.014,.011,False,.117)
        for t in np.linspace(.177,.829,6):
            g.stroke([at(a,t-.034*cos(a)) for a in np.linspace(-.763,.763,8)],u,.012,.01,False,.122,per=2)
        for j in range(5):
            t=.114+.188*j
            p=middle+(end-middle)*t
            p+=np.array([s*.142,-.008,-.063])
            tuft(g,p,(s,-.034,.15),.054+.014*sin(3*t),t*pi,s)

def jewels(g):
    def ring(R,H,D,r):
        g.path([(R*sin(a),H-.163*cos(a),.14+D*cos(a)) for a in np.linspace(0,tau,93)],
               r,.008,per=0)
    ring(.604,1.296,.632,.052)
    ring(.618,1.231,.649,.057)
    ring(.603,1.169,.639,.038)
    ring(.617,1.153,.654,.019)
    ring(.639,1.306,.656,.016)
    for j in range(32):
        a=(j+.5)*tau/32
        p=np.array([.684*sin(a),1.239-.163*cos(a),.14+.717*cos(a)])
        g.ball(p,.019,.007)
        for k in range(6):
            b=k*tau/6
            p1=p+.033*np.array([cos(a)*cos(b),sin(b),-sin(a)*cos(b)])-.019*np.array([sin(a),0,cos(a)])
            g.ball(p1,.02,.006)
    for j in range(-4,5):
        a=.343*j
        x,y,z=.684*sin(a),1.107-.162*cos(a),.161+.719*cos(a)
        g.span((x,y+.067,z),(x*.901,y+.134,z-.092*cos(a)),.037,.029,.006)
        g.ball((x,y+.06,z),(.041,.059,.049),.004)
        g.ball((x,y+.006,z),(.069,.033,.067),.006)
        x+=.046*sin(a)
        z+=.053*cos(a)
        if j%2==0:
            g.path([(x,y-.046,z,.077),(x,y-.123,z,.083),
                    (x,y-.214,z,.051),(x,y-.306,z+.014,.006)],blend=.009)
            for a in np.linspace(0,tau,15)[:-1]:
                g.path([(x+.075*sin(a),y-.031,z+.075*cos(a),.0074),
                     (x+.081*sin(a),y-.118,z+.081*cos(a),.0081),
                     (x+.054*sin(a),y-.203,z+.054*cos(a),.0076),
                     (x+.032*sin(a),y-.247,z+.005+.032*cos(a),.0051)],blend=.004,cut=True)
        else:
            g.ball((x,y-.091,z),.101,.007)
            g.path([(x+.101*sin(a),y-.094,z+.101*cos(a)) for a in np.linspace(0,tau,35)],.011,.004,per=0)
            g.path([(x-.08,y-.128,z+.054),(x-.059,y-.158,z+.065),
                  (x,y-.183,z+.058),(x+.059,y-.158,z+.065),(x+.08,y-.128,z+.054)],.014,.005,True)
            g.ball((x,y-.2,z),.021,.004)

def lion():
    g=Clay((-.819,-.063,-1.18),(.819,2.467,1.164),.00544)
    # Seated rump, haunches, spine and a broad arched chest.
    g.ball((0,.692,-.249),(.402,.618,.526),.076,angle=.49,axis=0)
    g.ball((0,1.043,.164),(.431,.486,.513),.084)
    g.ball((0,1.441,.151),(.422,.422,.469),.078)
    g.ball((0,.359,-.489),(.46,.368,.419),.087)
    for s in [-1,1]:
        g.ball((s*.411,.352,-.437),(.238,.366,.41),.044)
        g.ball((s*.412,.513,-.316),(.244,.279,.351),.058,angle=.217,axis=0)
        g.path([(s*.447,.31,-.519,.188),(s*.467,.163,-.456,.157),
                (s*.521,.118,-.244,.112)],blend=.04)
        paws(g,s*.543,.0,-.142,.824)
        tuft(g,[s*.602,.304,-.437],(s,0,-.1),.092,.311,s)
        for j in [0,1]:
            g.stroke([(s*.535,.137+j*.043,-.56),(s*.644,.219+j*.048,-.321),
                 (s*.635,.439+j*.031,-.16)],(s,-.046,.081),.017,.011)
        g.ball((s*.41,1.02,.151),(.20,.281,.292),.063,angle=-.38,axis=0)
        y=.402 if s<0 else 0
        z=.752 if s<0 else .606
        g.path([(s*.404,1.112,.211,.22),(s*.44,.827,.311,.148),
                (s*.44,.539+.478*y,.453,.139),(s*.448,.171+y,z-.041,.129)],blend=.052)
        paws(g,s*.453,y,z,1.)
    # Swept tail at the back with three tufts.
    g.path([(-.139,.226,-.668,.124),(-.34,.262,-.866,.074),
            (-.228,.539,-.878,.078),(.039,.576,-.835,.093),
            (.149,.481,-.869,.108),(.046,.286,-.952,.131)],blend=.027)
    for i in range(3):
        tuft(g,[(i-1)*.115+.051,.229+.064*cos(i),-.962],(.06,-.07,-1),.12,.21*i)
    bands(g)
    jewels(g)
    head(g)
    mane(g)
    braid(g)
    ears(g)
    engraving(g)
    g.f[:,:15,:]=np.maximum(g.f[:,:15,:],-.005-g.ranges[1][:15][None,:,None])
    g.bake('lion',[('',223000),('_side',41300),('_far',2960)],reach=.376,smooth=.791,rays=32,joined=True)

if __name__=='__main__':
    if len(sys.argv)==1 or 'lion' in sys.argv: lion()

def ball():
    g=Clay((-.241,-.041,-.242),(.242,.47,.242),.0024)
    o=np.array([0,.203,0])
    g.ball(o,.202)
    # Braided spheres with flower bosses at the twelve intersections.
    d=(1+sqrt(5))*.5
    nodes=[unit(np.roll([0,s,d*t],k)) for s in (-1,1) for t in (-1,1) for k in range(3)]
    for i,n in enumerate(nodes):
        A=unit(np.cross(n,[.27,.83,.49]))
        B=np.cross(n,A)
        g.ball(o+n*.2,.024,.002)
        def point(a,r):return unit(n+r*(cos(a)*A+sin(a)*B))
        for j in range(5):
            a=pi*2*j/5
            g.path([o+.201*point(a-.26,.064),o+.202*point(a-.317,.214),
                  o+.201*point(a,.283),o+.202*point(a+.317,.214),o+.201*point(a+.26,.064)],.009,.002)
        for j,b in enumerate(nodes[:i]):
            if np.dot(n,b)<.398:continue
            v=unit(np.cross(n,b))
            for s in [-1,1]:
                g.path([o+.202*unit(n*(1.-t)+t*b+s*v*.061) for t in np.linspace(.184,.816,9)],
                 .009,.002)
            g.ball(o+.204*unit(n+b),.013,.003)
    g.bake('brocadeball',[('',21810),('_side',3742),('_far',390)],reach=.063)

def cub():
    g=Clay((-.301,-.074,-.355),(.284,.562,.427),step=.00251)
    g.ball((0,.15,-.062),(.133,.13,.192),.037,angle=.456,axis=0)
    g.ball((0,.222,.023),(.134,.138,.143),.032)
    g.ball((-.038,.319,.128),(.142,.138,.142),.032)
    for i in range(13):
        t=(i+.343)*tau/13
        p=np.array([-.032+.123*sin(t),.32+.137*cos(t),.088])
        g.ball(p,.051,.009)
        g.ball(p-[.011,-.013,.058],.045,.011)
        g.ball(p+[0,.0,.041],.026,.006)
    g.ball((-.044,.254,.196),(.107,.041,.108),.017)
    g.ball((-.045,.303,.229),(.098,.039,.102),.017)
    g.ball((-.043,.324,.281),(.046,.036,.047),.007)
    g.ball((-.046,.268,.299),(.104,.017,.062),.003,True)
    for s in [-1,1]:
        x=s*.094
        g.ball((x,.102,-.139),(.081,.11,.112),.016)
        g.ball((x*1.459,.037,-.082),(.058,.039,.082),.018)
        g.path([(x,.22,.048,.051),(x*1.64,.17,.064,.034),(x*1.7,.18,.142,.039)],blend=.013)
        g.ball((x*1.71,.181,.17),(.048,.041,.035),.006)
        for j in [-1,0,1]:
            g.ball((x*1.713+.027*j,.167,.199),(.016,.024,.03),.004)
            g.ball((x*1.445+.03*j,.029,-.013),(.018,.034,.028),.004)
        u=-.041+s*.067
        g.ball((u,.362,.249),(.061,.038,.044),.005,True)
        g.ball((u,.358,.241),.036,.006)
        g.ball((u,.357,.274),.011,.002,True)
        g.span((-.04+s*.021,.369,.269),(-.041+s*.119,.409,.192),.021,.024)
        g.ball((-.043+s*.131,.389,.155),(.044,.066,.031),.006,angle=-s*.71)
        g.ball((-.04+s*.132,.392,.184),(.026,.042,.032),.007,True,angle=-s*.71)
        g.ball((-.042+s*.032,.322,.32),.012,.001,True)
        g.path([(-.04+s*.011,.284,.323),(-.04+s*.057,.279,.302),
                (-.04+s*.098,.282,.268),(-.04+s*.117,.32,.243)],.009,.003)
    g.path([(.041,.116,-.199,.036),(.087,.156,-.251,.027),(.112,.211,-.239,.019),
            (.144,.247,-.202,.027),(.128,.211,-.179,.025)],blend=.008)
    g.bake('cub',[('',20836),('_side',3646),('_far',505)],reach=.084)

if __name__=='__main__' and (len(sys.argv)==1 or 'toys' in sys.argv):
    ball()
    cub()
