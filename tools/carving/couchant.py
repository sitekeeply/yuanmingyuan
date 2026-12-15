"""The two reclining water-beasts at the north end of Huanghuazhen.

The sculpture is an interpretation, with the decorative language and mane
of the stone lions outside the southern gate. The forepaws are spread out
in front of the chest, leaving the back free to carry a vase.
"""
from clay import Clay, np, tau, cos, sin
from lions import tuft, paws, head, mane

def beast():
    g=Clay((-.87,.859,-2.011),(.87,2.538,1.237),.00683)
    g.ball((0,1.333,-.658),(.489,.412,.912),.087)
    g.ball((0,1.369,-.083),(.533,.467,.585),.051)
    g.ball((0,1.351,-1.142),(.523,.446,.542),.083)
    for s in [-1,1]:
        # The folded haunch, rear hock and hind foot.
        g.ball((s*.401,1.281,-1.192),(.298,.334,.426),.069)
        g.ball((s*.494,1.331,-1.021),(.229,.332,.327),.079,angle=-s*.23)
        g.path([(s*.423,1.158,-1.269,.189),(s*.51,1.084,-.932,.137),
                (s*.537,1.081,-.678,.123)],blend=.039)
        paws(g,.514*s,.955,-.611,.859)
        tuft(g,[s*.644,1.346,-1.113],(s,.328,-.126),.109,-s*.774,s)
        for j in [0,1]:
            g.stroke([(s*.697,1.17+.031*j,-1.38),(s*.659,1.197+.029*j,-1.225),
                      (s*.647,1.169+.031*j,-.953)],(s,.109,.03),.018,.011)
        g.ball((s*.398,1.311,.025),(.221,.326,.308),.049)
        # A bend just below the elbow, then forward to the toes.
        g.path([(s*.39,1.557,.077,.177),(s*.432,1.281,.133,.189),
            (s*.451,1.155,.332,.169),(s*.457,1.109,.711,.14)],blend=.049)
        paws(g,s*.459,.956,.818,1.064)
        for j in [-1,0,1]:
            g.stroke([(s*(.448+j*.034),1.293,.354),
                (s*(.459+j*.048),1.272,.5),(s*(.462+j*.055),1.221,.672)],(0,1,.044),.015,.008)
        for j in range(8):
            a=tau*j/8
            g.ball((s*.456+sin(a)*.137,1.098+.143*cos(a),.673+.028*sin(a)),.042,.013)
        # Crossed ribbons around the saddle on the back.
        for k in [-1,1]:
            g.path([(s*.511,1.178,-.818+.304*k,.038),
                    (s*.521,1.404,-.818+.271*k,.046),
                    (s*.424,1.633,-.818+.211*k,.041),
                    (s*.171,1.733,-.818+.162*k,.046)],blend=.018)
        g.ball((s*.506,1.397,-.811),(.094,.131,.134),.027)
        for i in range(8):
            a=tau*i/8
            g.ball((s*.565,1.391+.124*sin(a),-.811+.125*cos(a)),(.043,.069,.053),.014)
    g.path([(-.116,1.307,-1.508,.151),(-.197,1.146,-1.647,.11),(-.034,1.139,-1.717,.108),
            (.291,1.262,-1.606,.11),(.482,1.404,-1.491,.099),(.424,1.518,-1.616,.121),
            (.113,1.504,-1.682,.126)],blend=.036)
    for i in range(3):
        tuft(g,[.181-.102*i,1.54+.054*sin(i),-1.692-.043*i],(.06,.221,-1),.122,.223*i)
    head(g)
    mane(g)
    for s in [-1,1]:
        for j in range(3):
            g.stroke([(s*.107,2.005+.024*j,.749),(s*.216,2.036+.023*j,.746),
                     (s*.307,2.012+.026*j,.668)],(s*.28,.051,1.),.013,.0075)
            g.stroke([(s*.37,1.741+j*.026,.673),(s*.331,1.753+j*.027,.714),
                    (s*.373,1.854+j*.032,.655)],(s*.68,.0,1.),.013,.008)
    g.f[:,:37,:]=np.maximum(g.f[:,:37,:],.952-g.ranges[1][:37][None,:,None])
    g.lo[1]-=.952
    g.bake('couchant',[('',78420),('_side',14320),('_far',1630)],reach=.317,smooth=.616,rays=33,joined=True)

if __name__=='__main__':
    beast()
