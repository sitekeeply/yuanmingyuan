"""Modelling study of the south pool at Xieqiqu.

Local +z points towards the head. Measurements of the surviving curled
stone fish are a guide, including the width of the snout. Individual
incisions and the bronze flocks are interpretations of the old print.
"""
import sys
from math import radians
from scipy.interpolate import CubicSpline
from clay import Clay, sin, cos, pi, tau, np, sqrt, curve, unit


def fish():
    g = Clay((-.55,-.11,-.92),(.55,.96,.92),.00354)
    # A bent, tapering trunk. The inner side of the last loop is undercut.
    spine = np.array([
        [.46,.389,.321,.336],[.36,.354,.371,.315],[.17,.314,.393,.297],
        [.00,.294,.403,.293],[-.271,.271,.36,.254],[-.498,.262,.235,.176],
        [-.628,.33,.177,.143],[-.684,.459,.145,.119],
        [-.681,.562,.128,.109],[-.619,.628,.129,.109],
        [-.49,.673,.135,.11],[-.32,.671,.143,.108],
        [-.172,.611,.138,.079],[-.125,.569,.082,.044]
    ])
    sections=CubicSpline(np.arange(len(spine)),spine,bc_type='natural')
    def frame(t):
        z,y,w,r=sections(t)
        dz,dy,*_=sections(t,1)
        a,b=unit(np.array([dy,-dz]))
        return np.array([0,y,z]),np.array([0,b,a]),w,r
    # Closely spaced ellipsoids are used only in the two tight turns.
    # Where nearly straight, use a cubic section with straight generators.
    rows=sections(np.linspace(0,6,7))[::-1]
    radial=CubicSpline(rows[:,0],rows[:,1:],bc_type='natural')
    def core(x,y,z):
        u=np.clip(z,-.628,.46)
        m,w,r=np.moveaxis(radial(u),-1,0).astype(np.float32)
        return (np.sqrt((x/w)**2+((y-m)/r)**2+((z-u)/(.892*r))**2)-1.)*r
    g.apply((-.45,-.04,-.794),(.45,.79,.772),core)
    for t in np.linspace(5.96,13,86):
        (cx,cy,cz),_,w,r=frame(t)
        g.ball((0,cy,cz),(w,r,r),.005)
    g.ball((0,.488,.503),(.342,.321,.294),.084,power=2.42)
    g.ball((0,.529,.344),(.351,.182,.221),.057,angle=-.291,axis=0)
    # Map the curved sections into two opposing families of lenticular
    # scales. Cut the entire network in one pass, so the tool doesn't
    # successively deepen the same incision at the corners of a scale.
    from scipy.spatial import cKDTree
    along=np.linspace(0,13,3664)
    centers=sections(along)[:,:2]
    tangent=sections(along,1)[:,:2]
    normals=unit(np.column_stack((tangent[:,1],-tangent[:,0])))
    widths=sections(along)[:,2:]
    distances=np.r_[0,np.cumsum(np.linalg.norm(np.diff(centers,axis=0),axis=1))]
    grid=cKDTree(centers)
    Y,Z=np.meshgrid(*g.ranges[1:],indexing='ij')
    yz=np.stack((Z,Y),-1)
    _,idx=grid.query(yz)
    # Points in the return of the tail can be closer to the thin tail
    # centreline than to the belly. Compare distances to the skin there.
    _,trunk=cKDTree(centers[:1679]).query(yz)
    body=np.linalg.norm(yz-centers[trunk],axis=-1)/widths[trunk,1]
    body_priority=(idx>2170)&(body<1.071)&(trunk<1623)
    idx[body_priority]=trunk[body_priority]
    # Use a linear interpolation on the tangent to avoid coordinate steps.
    diff=yz-centers[idx]
    t=(diff*unit(tangent)[idx]).sum(-1)
    v=(diff*normals[idx]).sum(-1)
    s=distances[idx]+t
    a=along[idx]
    px,py,pz=np.nonzero(np.abs(g.f)<.025)
    for start in range(0,len(px),166667):
        xx,iy,iz=[w[start:start+166667] for w in (px,py,pz)]
        d=s[iy,iz]
        x=g.ranges[0][xx]
        m=a[iy,iz]
        w,r=widths[idx[iy,iz]].T
        angle=np.arctan2(x/w,v[iy,iz]/r)
        # The inner return under the tail is left smooth.
        visible=np.minimum((m-.968-.54*np.abs(angle))*2.57,(2.44+.264*np.clip(m-4,0,2)-np.abs(angle))*4)
        gain=np.clip(visible,0,1)*np.clip((12.981-m)*2.91,0,1)
        z=d*8.161+.082*np.cos(14*angle)
        b=angle*(7/pi)+.044*np.sin(z*6.283)
        cross=np.mod(z+b,1.)-.5
        reverse=np.mod(z-b,1.)-.5
        u=cross+reverse
        h=cross-reverse
        edge=1.-np.abs(u)-np.abs(h)
        # A rolled lip, gently domed face and long tapered back to each plate.
        width=.081+.027*np.clip((m-6)*.7,0,1)
        relief=(.0059+.0076*edge)*(.95+1.058*u)
        relief+=.0041*np.exp(-((edge-.119)/.099)**2)*(1.+u)
        relief-=.0071*np.exp(-(edge/width)**2)
        scale=1.-.43*np.clip((m-5.46)*.711,0,1)
        g.f[xx,iy,iz]-=(gain*scale*relief).astype(np.float32)
    # Gills, cheek grooves, pleated fins and the two staring eyes.
    for s in (-1,1):
        normal=(s,0,0)
        def trace(points,rad=.012,depth=.008,incise=True,d=.37):
            g.stroke([(s*d,y,z) for z,y in points],normal,rad,depth,incise,reach=.318)
        def line(points,radius=.017,high=.012,d=.36):
            trace(points,radius,high,False,d)
        g.ball((s*.297,.461,.374),(.119,.188,.221),.017,power=2.37)
        g.ball((s*.361,.461,.244),(.057,.112,.139),.018)
        line([(.512,.588),(.524,.489),(.503,.398),(.463,.342),(.334,.319),(.252,.342),(.184,.31),(.109,.33)],.021,.027)
        trace([(.533,.604),(.543,.477),(.521,.378),(.461,.32),(.321,.297),(.244,.321),(.168,.296),(.114,.314)])
        line([(.43,.51),(.442,.401),(.387,.438),(.334,.408),(.291,.439),(.195,.408),(.145,.362)])
        line([(.402,.528),(.337,.569),(.282,.531),(.196,.503),(.141,.501)],.021,.018)
        trace([(.445,.478),(.408,.48),(.353,.465),(.325,.45)],.014,.01)
        trace([(.51,.594),(.459,.578),(.399,.588),(.321,.596),(.199,.533)],.013,.011)
        line([(.397,.61),(.366,.681),(.319,.679),(.275,.64),(.191,.578),(.104,.556)],.026,.025)
        g.ball((s*.408,.511,.39),(.046,.067,.067),.015)
        g.ball((s*.438,.515,.392),(.039,.045,.046),.006)
        g.ball((s*.479,.52,.399),(.012,.019,.017),.003,cut=True)
        trace([(.451,.533),(.411,.572),(.35,.572),(.319,.546)],.009,.009)
        # A ridged pectoral fin swept backwards along the belly.
        g.ball((s*.339,.21,.049),(.129,.199,.251),.023,angle=-.475,axis=0,power=2.73)
        for j in range(7):
            t=j/6.
            start=.161-.02*j
            line([(start,.291),(.174-.026*j,.186+.074*t),
                  (.222-.246*t,.081+.145*t),(.215-.374*t,.028+.211*t)],.022,.017)
        trace([(.272,.19),(.244,.228),(.173,.239),(.079,.261),(-.054,.315),(-.144,.287)],.016,.011)
        for j in range(5):
            h=j*.0371
            line([(-.266,.069+h),(-.389,.091+h),(-.522,.147+h),(-.627,.19+h)],.017,.019,.257)
        line([(-.152,.604),(-.267,.723),(-.434,.778),(-.522,.769),(-.679,.689),(-.749,.567)],.013,.014,.011)
    # Scalloped folds wrapping around the lower face.
    for j in range(3):
        for s in (-1,1):
            path=[]
            for t in np.linspace(0,1,20):
                a=t*2.062
                y=.666-.351*t-j*.092+.013*cos(t*7*pi)
                path.append((s*.328*sin(a),y,.536+.256*cos(a)))
            for l in range(0,18,3):
                a=(l+1.5)*2.062/19
                v=(s*sin(a),0,cos(a))
                g.stroke(path[l:l+5],v,.018,.012,False,.165)
                g.stroke([(x,y-.023,z) for x,y,z in path[l:l+5]],v,.011,.008,True,.165)
    # An open bowl and a bore, rather than water emerging through solid stone.
    g.ball((0,.744,.598),(.207,.094,.211),.023,power=2.34)
    for j in range(3):
        g.path([((.207+j*.003)*sin(a),.837-.049*j+.017*sin(a*4+.34)-j*.008*cos(a*2),.603+.211*cos(a))
                for a in np.linspace(0,tau,45)],.033-j*.0025,.009,per=1)
    g.ball((0,.904,.604),(.166,.122,.154),.017,cut=True)
    g.span((0,.696,.604),(0,.948,.604),.072,.081,cut=True)
    g.bake('fantail',[('',115224),('_side',17821),('_far',1730)],.31,.471,34,True)


def bird(short):
    g=Clay((-.316,-.141,-.614),(.316,1.106,.743),.00285)
    g.ball((0,.162,.006),(.207,.184,.371),.052,angle=.093,axis=0)
    g.ball((0,.194,.216),(.172,.156,.168),.054)
    g.ball((0,.208,-.178),(.148,.122,.292),.043,angle=.246,axis=0)
    for i in range(-4,5):
        w=i/4.
        g.span((w*.031,.223,-.197),(w*.032,.31-w*w*.038,-.528+w*w*.046),.084-abs(w)*.018,.015,blend=.009)
    if short:
        g.path([(0,.181,.249,.123),(0,.273,.262,.103),(0,.374,.232,.071),(0,.458,.262,.081)],blend=.029)
        y,z=.446,.285
    else:
        g.path([(0,.193,.205,.144),(0,.387,.285,.096),(0,.535,.227,.071),
                (0,.654,.16,.062),(0,.803,.205,.059),(0,.871,.299,.073)],blend=.032)
        y,z=.866,.304
    g.ball((0,y,z),(.096,.109,.132),.028,angle=-.16,axis=0)
    g.ball((0,y+.024,z+.084),(.077,.078,.092),.027)
    g.ball((0,y+.043,z+.172),(.061,.037,.127),.02,angle=-.199,axis=0,power=2.76)
    g.ball((0,y+.071,z+.12),(.04,.033,.052),.016)
    g.ball((0,y+.006,z+.177),(.054,.027,.12),.01,angle=-.181,axis=0)
    g.ball((0,y+.019,z+.255),(.065,.011,.107),.003,True,angle=-.18,axis=0)
    for s in (-1,1):
        g.ball((s*.088,y+.027,z+.046),(.016,.022,.021),.004)
        g.ball((s*.098,y+.026,z+.047),(.014,.013,.014),.002)
        g.ball((s*.052,y+.073,z+.19),(.009,.007,.015),.002,True)
        g.stroke([(s*.074,y+.036,z+.073),(s*.091,y+.054,z+.041),(s*.091,y+.048,z+.008),(s*.091,y+.024,z-.02)],(s,0,0),.007,.006,False,.085)
        g.ball((s*.149,.184,-.098),(.08,.124,.289),.026,angle=.152,axis=0)
        g.ball((s*.13,.239,-.161),(.064,.084,.26),.018,angle=.302,axis=0)
        for j in range(8):
            a=j/7
            loc=(s*(.189-.053*a),.143+.117*a,-.066-.074*a)
            tip=(s*(.151-.098*a),.287+.116*a,-.397-.061*a)
            g.span(loc,tip,.038,.01,.006)
            g.stroke([loc,(s*.167,.222+.096*a,-.252),tip],(s,.18,0),.005,.004,True,.117)
        for j in range(4):
            for i in range(5):
                zc=.147-i*.05-j*.029
                yc=.123+j*.046
                g.stroke([(s*.18,yc+.031,zc),(s*.18,yc+.015,zc-.027),
                          (s*.18,yc-.006,zc-.016),(s*.18,yc-.007,zc+.018)],(s,0,0),.006,.005,True,.166)
        for j in range(4):
            g.stroke([(s*.196,.193-.012*j,.27),(s*.196,.13-.014*j,.172),
                      (s*.193,.082-.013*j,.085),(s*.195,.069-.011*j,-.104)],(s,-.32,.35),.008,.006,True,.226)
    g.bake('mallard' if short else 'greylag',[('',24520),('_side',4984),('_far',703)],.193,.503,22,True)


def birds():
    for short in (True,False):
        bird(short)


def ram():
    g=Clay((-.442,-.073,-.823),(.442,1.301,1.076),.00431)
    g.ball((0,.539,-.085),(.222,.259,.523),.077)
    g.ball((0,.597,.247),(.193,.263,.232),.074)
    g.path([(0,.593,.267,.222),(0,.728,.397,.157),(0,.873,.432,.136),
            (0,.934,.492,.109)],blend=.063)
    g.path([(0,.672,-.466,.071),(0,.657,-.607,.078),(0,.532,-.672,.067),
            (0,.421,-.722,.023)],blend=.039)
    for s in (-1,1):
        g.ball((s*.113,.471,-.402),(.126,.245,.184),.043,angle=-.21,axis=0)
        g.ball((s*.115,.517,.242),(.081,.212,.173),.048)
        a=s*.065
        g.path([(s*.147,.487,-.391,.113),(s*.166,.355,-.39,.079),
                (s*.154,.252,-.51+a,.052),(s*.164,.113,-.493+a,.036),(s*.17,.054,-.463+a,.041)],blend=.014)
        g.path([(s*.131,.539,.278,.086),(s*.131,.367,.302-a,.061),(s*.154,.289,.29-a,.05),
                (s*.153,.119,.265-a,.033),(s*.159,.054,.271-a,.042)],blend=.015)
        for x,z in ((s*.166,-.438+a),(s*.159,.298-a)):
            g.ball((x,.029,z),(.05,.041,.066),.009,angle=.253,axis=0,power=3.)
            g.ball((x,.023,z+.046),(.006,.052,.027),.002,True)
        # Long overlapping locks around the shoulder and the belly.
        for j in range(5):
            for k in range(9):
                z=-.514+.111*k+.031*(j%2)
                y=.375+.077*j-.018*sin(j*4+k)
                q=.041+.014*sin((k+j*4)*1.91)
                pts=[]
                for t in np.linspace(0,5.11,12):
                    a=t*1.091+j*1.337
                    r=q*(1.-.164*t)
                    pts.append((s*.174,y+r*cos(a),z+r*sin(a)))
                g.stroke(pts,(s,(y-.542)*2.42,0),.018,.014,False,.184,2)
    g.ball((0,.97,.56),(.164,.169,.19),.071,angle=.187,axis=0)
    g.ball((0,.949,.687),(.115,.122,.174),.037,angle=.117,axis=0)
    g.ball((0,.942,.808),(.092,.069,.075),.019,angle=-.18,axis=0,power=2.3)
    g.ball((0,.866,.704),(.085,.068,.144),.015,angle=-.226,axis=0)
    g.span((0,.838,.637),(0,.706,.621),.067,.019,.018)
    g.ball((0,.913,.857),(.08,.02,.089),.004,True,angle=-.12,axis=0)
    for s in (-1,1):
        g.ball((s*.077,.961,.842),(.019,.02,.022),.006,True)
        g.ball((s*.133,1.,.66),(.033,.034,.04),.005)
        g.ball((s*.157,1.,.671),(.02,.021,.019),.003)
        g.stroke([(s*.16,1.005,.705),(s*.16,1.045,.661),(s*.15,1.04,.605),
                  (s*.165,1.003,.581)],(s,.17,.21),.018,.017,False,.117)
        g.span((s*.145,.968,.519),(s*.328,.894,.388),.056,.017,.016)
        g.ball((s*.331,.921,.402),(.071,.019,.051),.007,True,angle=-s*.631)
        # A spiral whose bore opens towards the cheek, ringed at the roots.
        def whorl(t):
            a=1.033+tau*1.061*t
            r=.183*(1.-.722*t)
            return [s*(.118+.209*t**.698),1.012+r*sin(a),.476+r*cos(a),.069-.034*t-.027*t**4]
        g.path([whorl(t) for t in np.linspace(.0,1,48)],blend=.006,per=1)
        for t in np.linspace(.022,.957,20):
            x,y,z,r=whorl(t)
            g.ball((x,y,z),r*1.081,.005)
    g.bake('ram',[('',44572),('_side',8464),('_far',1266)],.275,.46,28,True)


if __name__=='__main__':
    for f in (fish,ram,birds):
        if len(sys.argv)<2 or f.__name__ in sys.argv:f()
