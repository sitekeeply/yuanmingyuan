"""Carved stone drains on the three water terraces of Fanghu.

Modelled from side, three-quarter and plan photographs in the park's
2017 archaeology feature. The two exposed forelegs are for returns only.
Z points away from the building. Relief is chased into the same stone.
"""
from clay import Clay, sin, cos, pi, tau, np
import sys

def scroll(g,s,x,y,z,R,rings=3.7):
    g.ball((s*x,y,z),(R*.82,R,R*1.12),.013)
    lines=[]
    for i in range(86):
        t=i/85
        r=R*(.057+.886*t)
        a=(t-1)*rings*tau+pi*.151
        lines.append((s*x,y+r*sin(a),z+1.17*r*cos(a)))
    g.stroke(lines,(s,0,0),R*.081,R*.075,reach=.119,per=1)

def muzzle(g):
    # The rounded muzzle ends in an overhanging rolled nose. The two
    # volutes are returned edges of the same carved stone drum.
    g.ball((0,.012,.561),(.113,.089,.149),.029,power=2.45)
    g.ball((0,.069,.643),(.119,.114,.094),.019,power=2.21)
    g.ball((0,.125,.626),(.099,.083,.087),.027)
    for s in [-1,1]:
        g.ball((s*.093,.099,.644),(.038,.096,.095),.014,power=2.81)
        vol=[]
        for j in range(66):
            t=j/65
            a=pi*(1.11-t*2.475)
            radius=.008+.079*t
            vol.append((s*.126,.097+sin(a)*radius,.641+cos(a)*radius,.019-.006*t))
        g.path(vol,blend=.007,per=0)
        g.ball((s*.125,.094,.646),(.019,.037,.036),.011)
        seam=[]
        for j in range(48):
            f=j/47
            a=pi*(1.057-f*2.241)
            R=.027+.070*f
            seam.append((s*.126,.097+sin(a)*R,.641+cos(a)*R))
        g.stroke(seam,(s,0,0),.0065,.0087,per=1)
        # Ridge from the turned lip to the swollen cheek.
        g.path([(s*.083,-.014,.682,.026),(s*.116,-.018,.634,.017),
             (s*.117,.016,.584,.016),(s*.133,.003,.532,.014),
             (s*.161,.015,.467,.009),(s*.163,-.003,.439,.004)],blend=.008)
        g.stroke([(s*.12,.001,.634),(s*.12,.029,.578),(s*.116,.017,.53),
                  (s*.147,.027,.471),(s*.154,.012,.441)],(s,0,0),.0039,.0046)
        # The nostril is a rounded lobe with a small, hooked recess.
        # On the front of the nose a raised band folds into the volutes.
        for m in range(3):
            pts=[(s*(.021*j-.003),.006+.0152*m+.014*sin(j*.935),.704) for j in range(6)]
            g.stroke(pts,(0,0,1),.0054,.0031,reach=.114,cut=False)
        g.ball((s*.052,.084,.723),(.047,.049,.033),.013,power=2.28)
        g.path([(s*.045,.061,.753,.007),(s*.058,.079,.756,.012),
              (s*.072,.086,.751,.008),(s*.084,.079,.746,.003)],blend=.0043,cut=True)
        g.path([(s*.017,.155,.695,.008),(s*.027,.126,.725,.008),
            (s*.064,.113,.745,.009),(s*.087,.089,.745,.007)],blend=.0031)
        for j in range(4):
            x=.033+j*.021
            g.stroke([(s*x,.211,.68),(s*(x+.017),.202,.644),(s*(x+.008),.19,.598)],
                (0,1,0),.0031,.0037)
        # Paired eyebrow-scale spirals on the forehead.
        g.stroke([(s*.026,.187,.593),(s*.032,.165,.555),(s*.011,.181,.52),
            (s*.059,.169,.506),(s*.066,.162,.489)],(0,1,0),.0053,.0046,reach=.119)

def jaw(g):
    g.ball((0,-.091,.46),(.126,.103,.18),.029,power=2.63)
    g.ball((0,-.094,.61),(.102,.068,.074),.023,power=2.17)
    # Continuous lip seam, cut beyond the cheeks into the interior.
    g.ball((0,-.056,.574),(.209,.03,.122),.007,True,power=2.58)
    g.ball((0,-.054,.452),(.166,.036,.052),.011,True)
    g.path([(0,-.06,.711,.03),(0,-.058,.636,.042),(0,-.046,.552,.053),
        (0,-.029,.427,.044),(0,-.015,.252,.035),(0,.017,-.159,.035)],blend=.006,cut=True)
    for s in [-1,1]:
        # Rounded incisors with a forward canine. The dark space is an
        # opening through the mouth, visible between the pairs of teeth.
        for j in range(3):
            z=.467-.025*j
            g.ball((s*.119,-.054,z),(.019,.035,.015),.004,power=3.24)
        g.path([(s*.104,-.017,.581,.019),(s*.106,-.047,.573,.014),
                (s*.101,-.071,.561,.004)],blend=.005)
        g.path([(s*.099,-.104,.509,.011),(s*.101,-.058,.531,.006)],blend=.005)
        g.path([(s*.075,-.114,.639,.021),(s*.11,-.095,.587,.018),
            (s*.129,-.086,.491,.017),(s*.148,-.111,.41,.013)],blend=.009)
        for j in range(6):
            f=j/5
            g.stroke([(s*(.007+.065*f),-.184,.545),(s*(.022+.066*f),-.18,.461),
                (s*(.018+.073*f),-.154,.39),(s*(.033+.086*f),-.164,.292),
                (s*(.043+.067*f),-.17,.225)],(0,-1,0),.0031,.0034,reach=.11)
    g.ball((0,-.151,.589),(.073,.036,.049),.016)
    g.stroke([(-.055,-.175,.59),(0,-.199,.565),(.055,-.175,.59)],(0,-1,0),.005,.0053)

def features(g,s):
    # Bulging eye between an incised double rim and a low sloping brow.
    g.ball((s*.132,.066,.458),(.073,.069,.081),.013,True)
    g.ball((s*.115,.071,.44),(.067,.052,.063),.008)
    g.ball((s*.151,.075,.459),(.046,.044,.047),.006)
    # Raised iris with a recessed ring. The pupil faces the viewer
    # just ahead of the corner of the brow.
    normal=np.array([s*.762,-.056,.645])
    U=np.array([s*-.645,0,.762])
    V=np.cross(normal,U)
    ctr=np.array([s*.151,.075,.459])
    def loop(r,z):
        values=[]
        for a in np.arange(0,tau+.175,.156):
            values.append(ctr+normal*z+r*(1.063*U*cos(a)+.899*V*sin(a)))
        return values
    g.path(loop(.024,.039),.00378,.00206,True,per=0)
    g.path(loop(.016,.045),.0046,.0023,False,per=0)
    g.ball(ctr+normal*.047,(.013,.012,.014),.003)
    lid=[(s*.112,.079,.524,.01),(s*.164,.039,.491,.012),
         (s*.166,.027,.438,.012),(s*.158,.054,.385,.008)]
    g.path(lid,blend=.0051)
    g.stroke([(s*.144,.039,.528),(s*.162,.024,.48),(s*.166,.017,.445),
               (s*.15,.038,.399)],(s,.017,0),.0046,.0049)
    g.path([(s*.088,.087,.529,.014),(s*.138,.106,.496,.022),
            (s*.168,.118,.446,.031),(s*.164,.113,.389,.022),
            (s*.166,.124,.31,.014),(s*.163,.105,.274,.008)],blend=.014)
    for i in range(4):
        r=i*.0071+.003
        g.stroke([(s*.127,.114-r,.504),(s*.176,.139-r,.454),(s*.165,.131-r,.422),
                (s*.171,.105-r,.388),(s*.172,.121-r,.342)],
                (s,.247,0),.0034,.0044,reach=.123)
    g.path([(s*.161,.072,.387,.026),(s*.201,.093,.344,.037),
          (s*.209,.117,.263,.039),(s*.215,.154,.202,.006)],blend=.016)
    g.path([(s*.243,.086,.352,.011),(s*.245,.104,.315,.023),
        (s*.246,.117,.264,.009)],blend=.005,cut=True)
    g.path([(s*.225,.078,.345,.009),(s*.232,.077,.305,.008),(s*.24,.098,.266,.008),
                (s*.222,.143,.219,.005)],blend=.006)
    g.path([(s*.227,.102,.347,.011),(s*.228,.091,.332,.008),(s*.223,.099,.309,.006)],blend=.003)
    # Back-swept, paired ridges flank the water runnel.
    g.path([(s*.06,.137,.461,.023),(s*.071,.153,.391,.028),
       (s*.085,.149,.278,.026),(s*.075,.145,.167,.023),
       (s*.087,.141,.064,.026),(s*.089,.118,.018,.008)],blend=.011)
    g.path([(s*.086,.151,.183,.016),(s*.116,.174,.168,.016),
       (s*.129,.168,.155,.013)],blend=.009)
    for j in range(4):
        f=j/3
        g.stroke([(s*(.094+.036*f),.148,.35),(s*(.126+.021*f),.137,.283),
          (s*(.103+.039*f),.153,.211),(s*(.116+.041*f),.131,.127)],(s*.39,1,0),.0034,.0036)
    # Flowing lines gather into three curls of decreasing size.
    for y,z,r in [(.024,.314,.051),(-.048,.311,.047),(-.111,.303,.038)]:
        scroll(g,s,.172,y,z,r)
        for j in range(4):
            m=y+(j-1.5)*.009
            g.stroke([(s*.189,m-.003,z+.033),(s*.177,m+.009,z+.062),
               (s*.153,m-.012,z+.092),(s*.153,m-.009,z+.115)],(s,0,0),.0034,.0038)
    for j in range(11):
        m=.00875*j-.039
        g.stroke([(s*.153,m,.272),(s*.166,m-.017,.222),
           (s*.152,m+.006,.163),(s*.161,m-.009,.086)],(s,0,0),.0032,.0033)

def foot(g,s):
    # Legs on diagonal drains are carved around a backing of folded scales.
    g.ball((s*.159,-.029,.123),(.056,.12,.136),.029,power=2.07)
    g.path([(s*.199,.093,.061,.06),(s*.223,.096,.142,.051),
            (s*.239,.001,.205,.049),(s*.232,-.072,.199,.051),
            (s*.227,-.078,.152,.046),(s*.211,-.015,.117,.033),
            (s*.204,.044,.069,.031)],blend=.012)
    for row in range(6):
        for j in range(3):
            y=.089-row*.028
            z=.126+j*.047-(row%2)*.023
            g.stroke([(s*.241,y,z-.025),(s*.256,y-.016,z-.009),(s*.258,y-.017,z+.004),
                 (s*.234,y,z+.017)],(s,.034,.121),.0032,.0037,reach=.098)
    for j in range(4):
        y=.043-j*.028
        g.path([(s*.216,y,.091,.017),(s*.223,y+.011,.058,.019),
            (s*.231,y+.005,.014,.021),(s*.24,y+.004,-.026,.016),
            (s*.216,y-.017,-.053,.012),(s*.188,y-.027,-.067,.004)],blend=.003)
        g.stroke([(s*.231,y+.008,.036),(s*.228,y,.029),(s*.229,y-.009,.035)],
            (s,0,0),.0039,.0046,reach=.086)
    g.path([(s*.225,.05,.106,.019),(s*.24,.035,.085,.017),(s*.232,-.01,.067,.014),
            (s*.224,-.077,.072,.013)],blend=.01)
    scroll(g,s,.232,.129,.12,.043)
    g.path([(s*.232,.103,.168,.016),(s*.242,.131,.146,.009),
        (s*.238,.169,.192,.004)],blend=.005)

def drain(corner):
    # The rectangular tenon is buried in the fascia. All measurements
    # are model dimensions in metres, inferred from the photographs.
    g=Clay((-.313,-.235,-.197),(.313,.235,.787),.00194)
    g.ball((0,-.011,.048),(.158,.151,.213),.019,power=5.85)
    g.ball((0,-.007,.265),(.173,.165,.233),.036,power=2.56)
    g.ball((0,.02,.413),(.152,.135,.145),.038,power=2.51)
    g.ball((0,-.093,.33),(.166,.092,.19),.025)
    muzzle(g)
    jaw(g)
    for s in [-1,1]:
        features(g,s)
        # Wavy ridges of the muzzle and the raised upper eyelid.
        g.path([(s*.098,.098,.519,.011),(s*.146,.095,.514,.013),
                (s*.179,.091,.493,.018),(s*.189,.096,.461,.013),
                (s*.18,.101,.417,.018),(s*.165,.097,.391,.012)],blend=.0077)
        for k in range(3):
            f=.0073*k
            g.stroke([(s*.157,.091+f,.511),(s*.198,.102+f,.471),
                    (s*.194,.115+f,.428),(s*.18,.104+f,.391),
                    (s*.17,.116+f,.34)],(s,.15,.06),.0034,.0039,reach=.093)
        for k in range(4):
            y=.008*k
            g.stroke([(s*.142,.019-y,.583),(s*.146,.027-y,.556),
                (s*.163,.023-y,.527),(s*.16,.032-y,.496),
                (s*.137,.023-y,.464)],(s,0,0),.0037,.0041)
        for k in range(4):
            y=.0085*k
            g.stroke([(s*.157,.007-y,.442),(s*.159,.001-y,.419),
                (s*.18,-.021-y,.391),(s*.172,-.012-y,.357)],
                (s,0,0),.0038,.0044)
        if corner: foot(g,s)
    g.stroke([(0,.16,.489),(0,.157,.332),(0,.16,.18),(0,.162,.025)],
         (0,1,0),.024,.027)
    g.bake('elbow' if corner else 'spout',[('',99736 if corner else 73638),
         ('_side',5341),('_far',623)],reach=.156,rays=35,smooth=.308,joined=True)

if __name__=='__main__':
    if len(sys.argv)==1 or 'head' in sys.argv:drain(False)
    if len(sys.argv)==1 or 'corner' in sys.argv:drain(True)
