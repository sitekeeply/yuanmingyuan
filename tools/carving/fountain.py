"""Individual cast and carved ornaments of the fountain courts."""
from clay import Clay, sin, cos, pi, tau, np, sqrt
from sys import argv

def mascaron():
    # A bronze lion's mask, made in one casting with a water passage.
    g = Clay((-1.05,-1.08,-.23),(1.05,1.16,.99),.0061)
    g.ball((0,.035,.084),(.561,.695,.254))
    g.ball((0,.112,.283),(.469,.54,.366),.07)
    g.ball((0,-.176,.384),(.347,.342,.24),.07)
    g.ball((0,-.431,.498),(.251,.159,.22),.036)
    # Locks, worked all round in successive rings. The inner ring turns
    # the other way. Fine sulci are cut into the raised face of each lock.
    forward=(0,0,1)
    hair=[]
    for j in range(3):
        n=[24,19,15][j]
        for i in range(n):
            a=tau*(i+.073*j)/n+.081*sin(i*5.83)
            def make(t,shift):
                b=a+.083*shift+.051*sin(a*4)+(-1)**j*(.151*sin(6.24*t)+.163*t)
                r=.376+.581*t-.107*j*t+.046*sin(6*a)*t
                x=.928*r*cos(b)
                h=.022+r*sin(b)
                z=.052+.122*j+.088*cos(t*2.)+.073*sin(a*4.+2.66*t)
                w=(.135-.011*j)*(.996+.072*cos(3*a))*(1-.88*t**3)
                return (x,h,z,w)
            g.path([make(t,0) for t in [0,.24,.49,.68,.847,1]],blend=.024)
            if j>0:hair.append([[*make(t,0)[:3]] for t in [.312,.5,.676,.831,.931]])
    for path in hair:
        g.stroke(path,forward,.018,.012,reach=.187,per=5)
    # Ears, eye sockets, heavy folded rims and brows.
    for s in [-1,1]:
        g.ball((.467*s,.408,.29),(.168,.214,.132),.014,angle=-s*.617)
        g.ball((.472*s,.444,.394),(.108,.153,.087),.016,cut=True,angle=-s*.604)
        g.path([(.395*s,.334,.383,.047),(.475*s,.412,.379,.051),
            (.516*s,.51,.374,.023)],blend=.022)
        g.ball((.225*s,.049,.465),(.196,.163,.167),.043)
        g.ball((.185*s,.184,.591),(.172,.109,.106),.028,cut=True,angle=s*.271)
        g.ball((.174*s,.178,.557),(.089,.068,.064),.009)
        g.ball((.164*s,.177,.622),(.036,.033,.014),.004,True)
        g.ball((.155*s,.183,.613),.013,.003)
        upper=[(.057*s,.15,.612,.028),(.164*s,.216,.628,.023),
               (.249*s,.232,.598,.022),(.32*s,.225,.52,.018)]
        lower=[(.069*s,.157,.608,.018),(.133*s,.114,.614,.022),
               (.223*s,.136,.601,.017),(.31*s,.201,.546,.014)]
        g.path(upper,blend=.012)
        g.path(lower,blend=.01)
        g.path([(.014*s,.249,.61,.071),(.148*s,.293,.589,.096),
                (.298*s,.359,.475,.081),(.351*s,.329,.423,.039)],blend=.022)
        g.path([(.036*s,.387,.591,.039),(.168*s,.444,.524,.061),
            (.256*s,.503,.419,.032)],blend=.027)
        for j in range(3):
            g.stroke([(.241*s,.153,.6),(.308*s,.145+j*.046,.593),
              (.399*s,.127+j*.074,.481)],forward,.012,.0094,reach=.149)
        # Nose root, whisker pads, corners of the mouth.
        g.path([(.093*s,.106,.575,.069),(.186*s,.038,.547,.079),
                (.308*s,-.071,.464,.081),(.295*s,-.222,.452,.066)],blend=.029)
        g.ball((.247*s,-.203,.543),(.095,.175,.107),.031,angle=s*.168)
        g.ball((.121*s,-.103,.631),(.176,.144,.158),.037,angle=-s*.32)
        g.ball((.068*s,.018,.741),(.117,.073,.063),.021,angle=.127*s)
        g.path([(.121*s,-.196,.703,.063),(.204*s,-.19,.663,.057),
                (.239*s,-.272,.595,.041),(.205*s,-.37,.601,.047),
                (.132*s,-.423,.669,.041),(.03*s,-.434,.691,.046)],blend=.021)
    g.ball((0,.121,.626),(.119,.22,.116),.029,angle=-.231,axis=0)
    g.ball((0,.024,.742),(.147,.077,.089),.017)
    g.ball((0,-.019,.787),(.092,.066,.045),.011)
    for s in [-1,1]:
        g.ball((s*.103,.016,.803),(.046,.024,.043),.006,True,angle=.4*s)
        g.path([(s*.073,.018,.827,.012),(s*.124,.063,.805,.014),
                (s*.159,.055,.769,.018)],blend=.007)
        g.stroke([(.022*s,.271,.684),(.07*s,.39,.589),(.19*s,.463,.516)],
                 forward,.014,.013,reach=.095)
        for i in range(4):
            for j in range(3):
                g.stroke([(.075*s+.041*i*s,-.07-j*.035,.76),
                  (.091*s+.041*i*s,-.065-j*.035,.76)],forward,
                  .0085,.007,reach=.146,per=2)
    # The bore is bored through the throat, centred at -0.29m.
    g.ball((0,-.301,.682),(.19,.121,.229),.013,True)
    g.span((0,-.295,-.21),(0,-.295,.927),.092,.086,.007,True)
    g.stroke([(0,-.041,.829),(0,-.131,.772),(0,-.198,.732)],forward,
             .016,.014,reach=.179)
    for s in [-1,1]:
        g.path([(.163*s,-.182,.704,.037),(.175*s,-.273,.695,.021),
                (.151*s,-.343,.676,.008)],blend=.006)
        g.path([(.115*s,-.418,.669,.03),(.123*s,-.37,.693,.017),
                (.12*s,-.334,.702,.007)],blend=.004)
        for i in range(5):
            x=s*(i+.51)*.039
            g.stroke([(x,-.439,.686),(x*.937,-.511,.641),
                      (x*.79+.039*s,-.581,.519)],forward,.011,.009,reach=.113)
    g.bake('mascaron',[('',39000),('_side',8496),('_far',1354)],reach=.426,rays=30)

if __name__=='__main__':
    if len(argv)==1 or 'mascaron' in argv:mascaron()
