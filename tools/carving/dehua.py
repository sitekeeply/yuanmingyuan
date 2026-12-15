"""White-glazed devotional figure. Study after the 18th-century Dehua figure
in The Metropolitan Museum of Art (50.145.237, public-domain views). The
installation in Luojia Shengjing is an interpretation. Clay units are scaled
in the browser, including separate head and sea.
"""
import sys
from clay import Clay, sin, cos, pi, tau, np, mix
from offerings import face
from scipy.interpolate import CubicSpline

pair=(-1,1)
def head():
    g=Clay((-.22,.751,-.211),(.22,1.428,.239),.00172)
    face(g)
    # Wide coils of hair, swept back over the ears.
    g.ball((0,1.134,.011),(.14,.107,.142),.016,power=2.17)
    g.ball((0,1.228,.018),(.103,.041,.112),.015)
    for s in pair:
        for k in range(3):
            t=k*.012
            g.path([(s*.006,1.103+t,.134,.018),(s*(.065+t),1.113+t*.64,.117,.026),
                    (s*.126,1.086+t,.071,.023),(s*.126,1.087+t,-.049,.024),
                    (s*.071,1.103+t,-.124,.028),(0,1.14+t,-.125,.019)],blend=.008)
        for i in range(6):
            t=(i-2.5)*.006
            g.stroke([(s*.013,1.12+t,.159),(s*.063,1.126+t,.149),
                (s*.098,1.163+t,.119),(s*.1,1.193+t,.093)],(s*.566,.312,1),
                .00177,.00119)
        # The loop of hair passes through itself, held by a thin hairpin.
        g.ball((s*.038,1.286,.006),(.083,.066,.104),.011,angle=s*.48)
        for j in range(5):
            t=j*.012
            g.stroke([(s*.103,1.291+t,.027),(s*.051,1.263+t,.112),
                    (s*.006,1.238+t,.109),(-s*.057,1.247+t,.092)],
                    (0,.111,1),.002,.00188)
        g.ball((s*.104,1.279,-.008),(.019,.036,.021),.004)
    g.span((-.168,1.198,-.016),(.125,1.375,-.009),.008,.012,.0019)
    g.ball((.124,1.379,-.007),(.022,.013,.014),.004,angle=.492)
    # Filigree crest with an openwork petal at the centre.
    for i in range(9):
        t=(i-4.)/4
        g.ball((t*.05,1.192,.138-.033*t*t),.009,.0021)
    for i in range(5):
        t=(i-2.)/2
        h=1.233-.021*abs(t)
        g.path([(t*.026,1.184,.136),(t*.045-.013,h-.019,.132),
          (t*.054,h,.127),(t*.045+.014,h-.021,.127),(t*.026,1.184,.138)],.0051,.0019)
        g.ball((t*.054,h,.127),.0057,.0021)
    g.ball((0,1.202,.147),(.011,.014,.01),.004)
    g.bake('dehuaHead',[('',59968),('_side',8497),('_far',787)],reach=.073,smooth=.512,rays=28,joined=True)

def pedestal():
    g=Clay((-.417,-.04,-.399),(.417,.419,.418),.00238)
    g.ball((0,.114,0),(.291,.167,.288),.008,power=2.657)
    g.ball((0,.232,0),(.239,.102,.211),.052)
    g.ball((0,.278,0),(.172,.078,.159),.028)
    # The swell is composed of lobes finishing in a descending volute.
    # Individual incised wave lines continue down into the foot.
    for j in range(9):
        a0=tau*j/9
        sign=1 if j%3 else -1
        s,c=sin(a0),cos(a0)
        h=.193+.024*cos(1.891*j)
        def lift(t,r,v):
            return t*c+r*s,v,r*c-t*s
        g.ball(lift(.0,.242,h*.697),(.131,h*.74,.104),.029,angle=a0,axis=1)
        g.ball(lift(-sign*.019,.253,h),(.086,.089,.097),.023,angle=a0,axis=1)
        g.span(lift(.0,.217,.079),lift(-.018,.163,.282),.111,.072,.028)
        spiral=[]
        for i in range(62):
            t=i/61
            a=1.163+t*7.5
            r=.075*(1.-t*.929)
            spiral.append(lift(sign*(-.016+r*sin(a)),.298+.059*t,h+r*cos(a)))
        g.path(spiral,np.linspace(.036,.014,16),.012,per=0)
    for j in range(9):
        a0=tau*j/9
        sign=1 if j%3 else -1
        s,c=sin(a0),cos(a0)
        normal=s,.12,c
        h=.193+.024*cos(1.891*j)
        def lift(t,r,v):
            return t*c+r*s,v,r*c-t*s
        for k in range(13):
            line=[]
            r=.095-.0068*k
            theta=7.961
            for i in range(37):
                t=i/36
                a=.447+t*(theta-.447)
                f=r*(.145+.855*t)
                line.append(lift(sign*(-.016-f*sin(a)),.313,h+f*cos(a)))
            start=sign*(-.016-r*sin(theta))
            for i in range(1,27):
                t=i/26
                x=start+.073*t*t*sign
                y=(1.-t)*(h+r*cos(theta))+.017*t
                line.append(lift(x,.287,y))
            g.stroke(line,normal,.00284,.00212,True,reach=.118,per=1)
        g.ball(lift(-.016,.329,h),.031,.015)
    g.apply((-.42,-.06,-.42),(.42,.0,.42),lambda x,y,z:y,.003,True)
    g.bake('dehuaSea',[('',80322),('_side',6344),('_far',583)],reach=.084,smooth=.447,rays=26,joined=True)

def garment(g,profile,coat):
    """A skirt is narrower at the waist, asymmetric at the hem. Vary
    the folds with height, then finish their rims with a turned edge."""
    yy,cx,cz,radx,radz=np.float32(profile).T
    shape=CubicSpline(yy,np.stack((cx,cz,radx,radz),axis=1),bc_type='natural')
    def layer(x,y,z):
        cx,cz,a,b=shape(y.clip(yy[0],yy[-1])).astype('f4').transpose(3,0,1,2)
        u,v=(x-cx)/a,(z-cz)/b
        angle=np.arctan2(u,v)
        t=(y-yy[0])/(yy[-1]-yy[0])
        bend=angle+np.sin(1.7*angle-2.1*t)*.084-.283*t
        tail=np.exp(-np.maximum(t,0)*3.963)
        fold=.051*np.cos(9*bend)+.014*np.cos(18*bend-.394)+.027*np.cos(13*bend+1.3)
        cape=1.+fold*(tail+(.076 if coat else .304))
        if coat:
            trail=.135*np.maximum(.0,-np.cos(angle))**5
            hem=yy[0]+.028*np.sin(7*angle)+.022*np.cos(13*angle+.354)+.113*np.cos(angle)-trail
            cape+=.119*tail*np.sin(5*angle+.636)
            cape+=.076*np.maximum(.0,-np.cos(angle))**4*tail
            cape+=.084*np.exp(-((y-1.121+.13*np.sin(angle))/.113)**2)
        else:
            hem=yy[0]+.056*np.cos(6*angle-.82)+.019*np.sin(15*angle-3*t)
            cape+=.072*tail*np.sin(7*angle)
        cape+=.026*np.exp(-((y-hem-.009)/.016)**2)
        dist=(np.sqrt(u*u+v*v)-cape)*np.minimum(a,b)
        # Thin out the low edge where folds curl away from the underskirt.
        opening=np.minimum(.064-(y-hem),-(dist+.021))
        return np.maximum(np.maximum(dist,opening),np.maximum(hem-y, y-yy[-1]))
    low=float(yy[0])-(.302 if coat else .086)
    def level(y):return int(np.ceil((y-g.lo[1])/g.step))
    for n in range(level(low),level(yy[-1]+.041),24):
        if n<0:continue
        x,y,z=g.ranges
        sl=slice(n,n+24)
        patch=g.f[:,sl,:]
        dist=layer(x[:,None,None],y[sl][None,:,None],z[None,None,:])
        response=np.maximum(.009-np.abs(patch-dist),0)
        patch[:]=np.minimum(patch,dist)-.25/.009*response**2

def body():
    g=Clay((-.443,.161,-.471),(.432,1.928,.449),.00291)
    for s in pair:
        # One foot advances just beyond the skirt. The toes bear on the waves.
        x=.102*s
        y=.296+.012*s
        z=.099-.023*s
        g.ball((x,y,z),(.069,.051,.156),.011,angle=s*.287,axis=1)
        g.span((x,y,0),(x,.497,.028),.081,.069,.019)
        for j in range(5):
            u=x+(j-1.69)*.024*s
            g.path([(u,y+.012,z+.064,.017),(u,y-.011,z+.119-.005*j,.016),
              (u,y-.043,z+.161-.012*j,.019-.0017*j)],blend=.0034)
            g.ball((u,y-.037,z+.17-.012*j),(.013-.0012*j,.007,.012),.0017)
    garment(g,[(.356,0,-.007,.242,.207),(.48,.0,.0,.207,.183),
      (.716,.0,.003,.184,.147),(.919,.029,-.016,.168,.143),(1.11,.027,0,.178,.137)],False)
    # Six strings of beads and reliefs on the silk apron.
    for s in pair:
        for j in range(3):
            x=(.023+j*.073)*s
            y=.446+.023*j
            g.stroke([(x,y,.172),(x-.007*s,y+.135,.166),(x*.777,.741,.163)],
                     (s*.283,0,1),.005,.003,False,reach=.147)
            for k in range(13):
                a=y+.018*k
                p=x-s*.005*np.cos(24*a)
                g.stroke([(p-.0021,a,.164),(p+.0021,a,.164)],(s*.316,0,1),.0057,.006,False,reach=.149)
    garment(g,[(.622,.009,-.046,.281,.31),(.767,.013,-.023,.251,.216),
      (.981,.018,-.039,.215,.192),(1.212,.045,-.026,.226,.181),
      (1.432,.026,.018,.237,.176),(1.611,.025,.013,.236,.154),
      (1.701,.041,.019,.179,.133),(1.728,.053,.029,.091,.116)],True)
    g.ball((.034,1.537,.058),(.204,.171,.137),.041)
    g.ball((.046,1.713,.032),(.089,.123,.089),.026)
    # Raised collar runs behind the neck. Fold each lapel toward the chest.
    g.ball((.046,1.716,-.051),(.123,.083,.054),.019)
    for s in pair:
        g.path([(.052+s*.06,1.803,-.074,.044),(.044+s*.108,1.73,-.024,.041),
           (.045+s*.117,1.696,.068,.043),(.023+s*.114,1.623,.131,.036),
           (.014+s*.125,1.54,.156,.032),(-.073+s*.077,1.348,.168,.029)],blend=.018)
        g.stroke([(.046+s*.11,1.73,.0),(.043+s*.097,1.666,.116),
          (.039+s*.096,1.6,.173),(.028+s*.097,1.542,.182),(-.055+s*.088,1.394,.194)],
          (-s*.626,.212,1),.008,.0057,reach=.078,per=9)
    # Pearl pendant and a shallow ruyi collar on the chest.
    g.stroke([(-.08,1.607,.169),(-.027,1.594,.201),(.024,1.567,.201),
             (.085,1.594,.196),(.141,1.618,.17)],(0,.19,1),.005,.0059,False)
    for j in range(9):
        a=tau*j/9
        cx=.024+.023*cos(a);cy=1.57+.026*sin(a)
        g.stroke([(cx-.002,cy,.201),(cx+.001,cy,.201)],(0,0,1),.007,.0067,False)
    for h in [1.569,1.536,1.519]:
        g.stroke([(.021,h,.197),(.028,h,.197)],(0,0,1),.011,.0091,False)
    # The hands are covered. The two sleeves turn and spill downwards
    # at different depths. The fabric over the left arm overlaps the right.
    g.path([(-.116,1.612,.047,.094),(-.183,1.529,.059,.091),
            (-.209,1.38,.128,.105),(-.194,1.411,.207,.102),
            (-.143,1.473,.241,.087)],blend=.043)
    g.path([(.158,1.623,.023,.104),(.219,1.526,.047,.098),
       (.231,1.324,.094,.106),(.196,1.224,.128,.101),
       (.112,1.292,.222,.106),(-.005,1.389,.282,.108),
       (-.079,1.451,.291,.088)],blend=.046)
    # One sleeve hangs from the joined wrists to the hem. Its section
    # tapers at the lower edge. Each fluted ridge flares as it falls.
    rows=np.float32([
      [.681,-.198,.181,.032,.016],[.726,-.161,.169,.084,.056],
      [.842,-.15,.141,.083,.11],[1.042,-.14,.117,.089,.152],
      [1.264,-.135,.178,.086,.149],[1.454,-.127,.258,.082,.099],
      [1.496,-.128,.248,.049,.059]])
    curve=CubicSpline(rows[:,0],rows[:,1:],bc_type='natural')
    def sleeve(x,y,z):
        a,b,sx,sz=curve(y.clip(.681,1.496)).astype('f4').transpose(3,0,1,2)
        X=(x-a)/sx;Z=(z-b)/sz
        angle=np.arctan2(X,Z)
        hem=.709+.022*np.cos(5*angle)-.018*np.cos(3*angle)
        freq=angle+.292*(y-.841)
        folds=.082*np.cos(7*freq)+.039*np.cos(11*freq)
        dist=(np.sqrt(X*X+Z*Z)-1.-folds)*np.minimum(sx,sz)
        return np.maximum.reduce([dist,hem-y,np.broadcast_to(y-1.491,dist.shape)])
    g.apply((-.291,.632,-.099),(-.011,1.517,.414),sleeve,.019)
    g.ball((.068,1.174,.113),(.251,.194,.148),.057,angle=-.774)
    g.ball((.015,1.177,.16),(.151,.253,.132),.047,angle=.603)
    # Displace just the outer surface. The weight of the sleeve fans out
    # into long continuous folds over the forearm, below the elbow and
    # across the back. Each fold fades out before the next.
    def smooth(a,b,q):
        f=np.clip((q-a)/(b-a),0,1)
        return f*f*(3-2*f)
    for start in range(0,g.f.shape[1],14):
        slab=slice(start,start+14)
        v=g.f[:,slab,:]
        ix,iy,iz=np.nonzero(abs(v)<.046)
        x=g.ranges[0][ix]
        y=g.ranges[1][slab][iy]
        z=g.ranges[2][iz]
        a=np.arctan2(x-.028,z-.024)
        wave=np.zeros_like(a)
        def pleat(distance,depth,width=.011):
            q=distance/width
            return depth*(np.exp(-q*q)-.723*np.exp(-.41*(q-1.92)**2))
        def step(a,b,x):
            return smooth(a,b,x)*(1.-smooth(b+.16,b+.44,x))
        for i,(bottom,top,lower,start,end,depth) in enumerate([
            (-.08,1.509,1.243,-.527,1.373,.004),
            (-.12,1.446,1.163,-.552,1.657,.008),
            (-.146,1.389,1.092,-.638,2.198,.011),
            (-.139,1.331,.997,-.631,1.624,.014),
            (-.096,1.266,.824,-.513,1.619,.009),
            (-.065,1.179,.737,-.508,1.295,.012)]):
            f=smooth(start-.23,end,a)
            h=top*(1-f)+lower*f+.011*np.sin(a*4.913+i*.81)
            span=smooth(start-.042,start+.254,a)*(1.-smooth(end-.453,end+.517,a))*smooth(-.104,-.017,x)
            wave+=pleat(y-h,depth,.0095+.00087*i)*span
        for i in range(4):
            centre=-.163+.032*i-.159*(y-1.11)**2+.071*(y-1.209)+.009*np.sin(y*14+i*.486)
            amount=smooth(.688,.892,y)*(1.-smooth(1.369,1.503-i*.009,y))*smooth(.123,.197,z)
            wave+=pleat(x-centre,.00697,.00634)*amount
        for i in range(4):
            t=(y-1.311)/.406
            strength=smooth(1.352,1.448,y)*(1.-smooth(1.528,1.667,y))*smooth(.122,.158,z)
            wave+=pleat(x-(.141+.027*i+.083*(t-.435)),.006,.0061)*strength
        # Two distinct falls meet below the elbow.
        for i in range(4):
            t=(y-.684)/.536
            strength=smooth(.707,.786,y)*(1.-smooth(.926,1.136,y))*smooth(.052,.117,z)
            wave+=pleat(x-(-.031+.062*i*(1.-t)-.082*(t-.212)),.006,.00953)*strength
        # From the side and back, a plain mantle and a double border.
        for k in range(3):
            capeEdge=.858+.316*np.sin(a+1.1)+k*.027
            wave+=pleat(y-capeEdge,.005,.008)*smooth(1.278,2.091,abs(a))
        v[ix,iy,iz]+=wave
    g.bake('dehuaRobe',[('',116440),('_side',17692),('_far',1364)],reach=.102,smooth=.69,rays=32,joined=True)

if __name__=='__main__':
    for part in [head,pedestal,body]:
        if len(sys.argv)==1 or part.__name__ in sys.argv: part()
