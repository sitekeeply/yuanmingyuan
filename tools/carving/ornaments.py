"""Marble swags, bellflowers and the inverted shell on the western fountain."""
from clay import Clay, sin, cos, pi, tau, np
from sys import argv

def swag():
    g=Clay((-.497,-.917,-.091),(.497,.917,.32),.00376)
    g.path([(0,.647,.003,.079),(0,.271,.027,.091),(0,.044,.044,.093),
            (0,-.291,.026,.064),(0,-.721,.026,.028)],blend=.013)
    def bud(y,s,scale=1):
        x=s*.022
        g.ball((x,y,.094),(.068*scale,.081*scale,.053*scale),.01)
        for i in range(8):
            a=tau*i/8+.042
            g.ball((x+.081*scale*cos(a),y+.085*scale*sin(a),.083),
                   (.081*scale,.043*scale,.047*scale),.006,angle=a)
            g.span((x+.052*scale*cos(a),y+.052*scale*sin(a),.112),
                   (x+.143*scale*cos(a),y+.153*scale*sin(a),.111),.007,.012,.003,True)
        g.ball((x,y,.148),.029*scale,.003)
    for s in [-1,1]:
        g.path([(s*.026,.599,.037,.086),(s*.251,.629,.046,.065),
                (s*.327,.711,.057,.051),(s*.281,.791,.049,.061),
                (s*.233,.74,.054,.034)],blend=.013)
        g.path([(s*.044,.521,.052,.079),(s*.246,.552,.042,.042),
                (s*.306,.592,.041,.021)],blend=.016)
        g.path([(s*.086,.578,.033,.066),(s*.026,.744,.033,.046),
                (.0,.844,.036,.034)],blend=.007)
        for j in range(4):
            y=.423-.265*j
            k=1-.132*j
            pts=[(s*.018,y+.13,.027,.071),(s*.233*k,y+.049,.021,.086*k),
                   (s*.278*k,y-.053,.041,.087*k),(s*.326*k,y-.192,.046,.059*k),
                   (s*.421*k,y-.199,.024,.042*k),(s*.426*k,y-.124,.021,.031*k)]
            g.path(pts,blend=.017)
            g.path([(s*.278*k,y-.041,.037,.048*k),
                   (s*.153*k,y-.132,.063,.044*k),
                   (s*.107*k,y-.25,.047,.023*k)],blend=.019)
            g.stroke([v[:3] for v in pts[:-1]],(0,0,1),.014,.013,reach=.128)
        for j in range(3):
            g.ball((s*(.096-.027*j),-.564-.061*j,.04),(.042,.106,.048),.007,angle=-s*.32)
    for j in range(4):bud(.409-.274*j,0,1.13-.143*j)
    g.ball((0,-.737,.04),(.072,.097,.065),.008)
    g.ball((0,-.839,.051),.037,.003)
    from scipy.ndimage import binary_fill_holes
    g.f[binary_fill_holes(g.f<0)& (g.f>=0)]=-.005
    g.bake('swag',[('',23790),('_side',3430),('_far',479)],reach=.161,rays=24)

if __name__=='__main__':
    if len(argv)==1 or 'swag' in argv:swag()
