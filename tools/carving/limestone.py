"""Organic, perforated limestone. Masses vary from narrow pinnacles to
broad rocks with several intersecting channels."""
from clay import Clay, np, cos, sin
from scipy.ndimage import zoom, label, gaussian_filter

def rock(i):
    rng = np.random.default_rng(64813+i*719)
    g=Clay((-.594,-.288,-.436),(.59,1.281,.433),.00575)
    if i==0:
        spine=[(-.082,.026,.182,.18),(.019,.144,.25,.158),
          (-.069,.293,.222,.154),(-.113,.42,.21,.153),
          (-.035,.618,.196,.162),(.075,.752,.249,.155),(.099,.926,.16,.126)]
        holes=[(-.046,.452,.105,.152),(.113,.765,.097,.078),(.008,.218,.076,.068),
               (-.185,.359,.049,.088),(.154,.583,.039,.058),(-.097,.719,.04,.063)]
    elif i==1:
        spine=[(0,.009,.207,.176),(.03,.123,.262,.157),(.105,.298,.193,.183),
          (.024,.492,.177,.185),(-.063,.649,.231,.178),(-.026,.779,.174,.132),
          (-.119,.88,.175,.154),(-.207,.961,.119,.094),(.027,.957,.107,.081)]
        holes=[(.103,.39,.092,.129),(-.065,.201,.052,.049),
               (-.086,.647,.092,.077),(.029,.907,.059,.061),(-.172,.859,.055,.074)]
    else:
        spine=[(0,.023,.299,.156),(.093,.256,.254,.167),(-.135,.229,.171,.141),
               (-.232,.437,.177,.116),(.175,.439,.171,.174),(.019,.517,.193,.156),
               (-.013,.681,.268,.178),(.149,.803,.184,.141),(-.119,.881,.183,.14),
               (-.065,.925,.15,.13)]
        holes=[(-.021,.426,.134,.158),(-.227,.272,.068,.093),(.183,.73,.064,.119),
               (-.048,.8,.092,.097),(-.271,.483,.057,.112),(.087,.214,.056,.036),(-.131,.61,.034,.063)]
    for x,y,w,r in spine:
        g.ball((x,y,0),(w,rng.uniform(.113,.182),r),.048,angle=rng.uniform(-.56,.76))
    for j in range(79):
        x,y,w,r=spine[rng.integers(len(spine))]
        t=rng.uniform(0,6.283)
        d=rng.uniform(.027,.074)
        g.ball((x+cos(t)*w*.926,y+rng.uniform(-.079,.078),r*sin(t)*.946),
              (d,d*rng.uniform(.73,1.92),d*rng.uniform(.63,1.631)),.024,angle=rng.uniform(-.871,1.311))
    for x,y,w,h in holes:
        g.ball((x,y,0),(w,h,.336),.028,True,angle=rng.uniform(-.633,.563))
    # Sideways erosion at the intersections of adjacent fault lines.
    for j in range(114):
        x,y,w,r=spine[rng.integers(len(spine))]
        t=rng.uniform(0,6.283)
        d=rng.uniform(.018,.062)
        g.ball((x+cos(t)*w*rng.uniform(.67,1.13),y+rng.uniform(-.134,.123),r*sin(t)),
              (d,d*rng.uniform(.773,1.97),d*rng.uniform(.71,1.956)),.019,True,angle=rng.uniform(-.58,1.104))
    for scale,amp in [((8,12,8),.021),((16,23,16),.017),((33,41,32),.0098),((74,89,67),.0056),((128,147,118),.0027)]:
        samples=rng.normal(size=scale).astype(np.float32)*amp
        g.f+=zoom(samples,np.array(g.f.shape)/scale,order=1,prefilter=False)
    g.f=gaussian_filter(g.f,.71)
    components,num=label(g.f<0)
    sizes=np.bincount(components.flatten())
    main=np.argmax(sizes[1:])+1
    g.f[(components!=main)&(components>0)]=.027
    g.bake('lake'+str(i),[('',26784),('_side',3184),('_far',622)],reach=.173,rays=32)
for i in range(3): rock(i)
