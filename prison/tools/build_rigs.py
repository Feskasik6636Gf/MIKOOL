"""New figures of the prison film (the old ones come from build_people.py): hero in four outfits, thin and strong; Abel; inmates; Boone; Lou; Tiny; Rosa."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from build_people import *
_add=Fig.add
def add(s,name,fn,lo,hi,res,*a,**k): return _add(s,name,fn,lo,hi,{.0025:.0033,.007:.0085,.0075:.009,.0076:.009,.0068:.0085}.get(res,res),*a,**k)   # lighter meshes: many people share a picture here
Fig.add=add
def feet(s):
    for sd in 'LR':
        an=s.B['foot'+sd][1]; x=1 if sd=='L' else -1
        def f(p,an=an,x=x):
            q=(p-V(an[0],0,0))/s.fs
            d=smin(ell(q,(0,.030,-.012),(.034,.034,.042)),ell(q,(0,.030,.060),(.042,.028,.055)),.04)
            d=smin(d,cone(q,V(0,.03,-.004),V(0,.17,-.006),.036,.046),.03)
            for i in range(5): d=smin(d,ell(q,(x*(-.030+.0155*i),.016,.128-.0035*i*i*.6-.004*i),(.0105 if i else .0135,.013,.018)),.006)
            return np.maximum(d,-q[...,1])*s.fs
        s.add('foot'+sd,f,(an[0]-.08*s.fs,-.01,-.09*s.fs),(an[0]+.08*s.fs,.17*s.fs,.18*s.fs),.004,['foot'+sd,'shin'+sd],.05,'foot',.005)
STRONG=dict(HERO,shx=.232,ar=(.070,.056,.037),lr=(.092,.074,.054),hs=1.08,tr=[(.68,.12,.10,0),(.76,.160,.112,-.004),(.86,.142,.098,0),(1.0,.182,.112,.006),(1.09,.198,.114,.002),(1.145,.165,.094,-.004),(1.185,.105,.078,-.004),(1.215,.078,.072,0),(1.30,.074,.070,0)])
def h2(name,kind,P):
    s=Fig(**P); st=P is STRONG
    if kind=='uni':
        t=s.sleeves(.024,.17,1.26,folds=.0026)
        def top(p):
            d=t(p,.690,flare=.024,neck=((0,1.225,.050),(.080,.105,.10)),yt=1.205)
            col=np.maximum(np.abs(sect(p,[(1.13,.150,.118,.004),(1.18,.108,.100,.004),(1.225,.096,.092,.0)],0))-.007,np.maximum(1.135-p[...,1],p[...,1]-1.215-.018*np.clip(-p[...,2]/.08,-1,1)))
            col=np.maximum(col,(p[...,1]-1.10)*.45*0+.034+(p[...,1]-1.135)*.45-np.abs(p[...,0])-np.where(p[...,2]>0,0,9)); return np.minimum(d,col)
        s.add('top',top,(-.48,.63,-.2),(.48,1.27,.2),.0064,TOR,.038,'top')
        tee=s.sleeves(.012,.10,1.1); s.add('tee',lambda p:tee(p,1.05,neck=((0,1.240,.012),(.086,.052,.088)),yt=1.212),(-.40,.93,-.15),(.40,1.25,.15),.006,TOR,.038,'tee')
        g=s.legs(.014,.115,.80,1.12,.014); armparts(s,.145)
    if kind=='tee':
        t=s.sleeves(.018,.155,1.18); s.add('top',lambda p:t(p,.715,flare=.018,neck=((0,1.235,.012),(.088,.06,.088)),yt=1.212),(-.46,.66,-.17),(.46,1.27,.17),.0065,TOR,.038,'top')
        g=s.legs(.008,.115,.78,1.08,.012); armparts(s,.13)
    if kind=='hood':
        t=s.sleeves(.024,.478,1.28,folds=.0026)
        def top(p):
            d=t(p,.735,flare=.012,neck=((0,1.250,.035),(.092,.070,.105)),yt=1.215)
            for sd in 'LR':
                sh=s.B['farm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a
                d=smin(d,np.maximum(s.arm(p,sd,.017,1.05),np.maximum(.17-u,u-.232)),.006)
            hood=smax(ell(p,(0,1.165,-.085),(.150,.075,.082)),-ell(p,(0,1.225,-.055),(.108,.060,.062)),.012)
            roll=np.maximum(np.abs(sect(p,[(1.13,.150,.115,-.004),(1.18,.122,.108,-.006),(1.225,.104,.100,-.010)],0))-.013,np.maximum(1.135-p[...,1],p[...,1]-1.222-.02*np.clip(-p[...,2]/.08,-1,1)))
            roll=np.maximum(roll,.012-np.abs(p[...,0])-np.where(p[...,2]>0,0,9)); return smin(smin(d,hood,.02),roll,.012)
        s.add('top',top,(-.64,.67,-.24),(.64,1.29,.21),.0068,TOR,.038,'top')
        g=s.legs(.008,.105,.80,1.08,.012); armparts(s,.45)
    if kind=='fight':
        # tank top: the trunk with deep armholes, bare arms and shoulders below it
        def skin(p):
            d=s.trunk(p,0)
            for sd,x in (('L',1),('R',-1)):
                sh=s.B['uarm'+sd][1]; d=smin(d,smin(s.arm(p,sd),cone(p,V(x*.08,s.shy-.02,0),sh,s.ar[0]*1.2,s.ar[0]*1.08),.03),.035)
                d=smax(d,(p-sh)@s.hand[sd][1]-.14)
            return np.maximum(d,np.maximum(.98-p[...,1],p[...,1]-1.21))
        s.add('body',skin,(-.42,.95,-.16),(.42,1.23,.16),.0058,TOR,.038,'skin',.0045)
        def tank(p):
            d=s.trunk(p,0)-.017-.010*np.clip((.86-p[...,1])/.15,0,1)
            for x in (-1,1): d=smin(d,cone(p,V(x*.105,1.14,0),V(x*.075,1.185,0),.042,.036),.02); d=smax(d,-cone(p,V(x*(s.shx+.030),1.13,-.4),V(x*(s.shx+.030),1.13,.4),.100,.100),.006)
            d=smax(d,-ell(p,(0,1.215,.02),(.080,.090,.12))); return np.maximum(d,np.maximum(.725+.006*np.sin(np.arctan2(p[...,2],p[...,0])*5)-p[...,1],p[...,1]-1.215))
        s.add('top',tank,(-.27,.69,-.18),(.27,1.24,.18),.0058,TOR,.038,'top')
        leg=s.legs(0,.055,.70,1.0,0); s.add('bare',lambda p:np.maximum(leg(p),p[...,1]-.60),(-.25,.03,-.16),(.25,.62,.16),.006,LEG,.055,'skin',.0045)
        g=s.legs(.030,.435,.80,1.10,.0)
        arm0=.125; armparts(s,arm0)
    neck(s,1.11,1.29); shoes(s,.03); feet(s)
    lo=.40 if kind=='fight' else .05; s.add('legs',g,(-.29,lo,-.20),(.29,.86,.20),.007,LEG,.055,'legs'); s.save(name)
SHY=1.54
ABEL=dict(hipy=.98,waisty=1.10,chesty=1.30,shy=SHY,shx=.272,necky=1.60,heady=1.835,headr=.146,ua=.33,fa=.29,ar=(.096,.078,.050),hs=1.24,fs=1.28,hipx=.112,th=.45,sn=.45,lr=(.124,.092,.064),
 tr=[(.84,.15,.12,0),(.98,.205,.155,0),(1.10,.190,.140,.004),(1.26,.232,.165,.012),(1.42,.262,.172,.012),(1.52,.215,.130,-.004),(1.585,.135,.100,-.006),(1.65,.094,.090,-.004),(1.75,.088,.088,0)])
MAN=dict(ADULT,heady=1.695,headr=.137,shx=.195,ar=(.056,.045,.032),hs=1.02,fs=1.16,tr=[(.80,.13,.10,0),(.93,.160,.115,0),(1.06,.146,.104,.002),(1.22,.166,.114,.006),(1.36,.168,.108,0),(1.44,.140,.088,-.004),(1.49,.085,.072,-.006),(1.54,.060,.062,-.006),(1.62,.058,.060,-.004)])
def head2(s,o,extra=()):
    y=s.heady; sc=s.headr/.112; o={**o,'sc':sc}
    s.add('head',lambda p:headf(s,p,o),(-.14*sc,y-.17*sc,-.14*sc),(.14*sc,y+.14*sc,.16*sc),.0045,['head'],.05,'face',.005)
    nk=o.get('nk',.060); s.add('neck',lambda p:np.maximum(cone(p,V(0,s.shy-.03,-.012),V(0,y-.05,-.006),nk,nk*.95),np.maximum(s.shy-.03-p[...,1],p[...,1]-y+.04)),(-.13,s.shy-.05,-.13),(.13,y,.13),.0045,['chest','neck','head'],.05,'skin',.0045)
    for n,f in extra: s.add(n,lambda p,f=f:f((p-V(0,y,.012))/sc)*sc,(-.21*sc,y-.24*sc,-.24*sc),(.21*sc,y+.24*sc,.21*sc),.005,['head'],.05,'cap' if n=='cap' else 'glasses' if n=='glasses' else 'hair',.0045)
crop=lambda q:cap(q,.010,lambda q:np.where(q[...,2]>.01,.060-q[...,1]-.10*np.abs(q[...,0]),np.where(q[...,2]>-.03,.004-q[...,1],-.052-q[...,1])))
def curls(q):
    d=cap(q,.026,lambda q:np.where(q[...,2]>.0,.062-q[...,1]-.10*np.abs(q[...,0]),np.where(q[...,2]>-.03,.008-q[...,1],-.06-q[...,1]))); return d-.008*np.sin(q[...,0]*115+1)*np.sin(q[...,1]*110)*np.sin(q[...,2]*115+2)
def slick(q):
    d=cap(q,.016,lambda q:np.where(q[...,2]>.0,.066-q[...,1]-.15*np.abs(q[...,0]),np.where(q[...,2]>-.03,-.004-q[...,1],-.07-q[...,1]))); d=smin(d,ell(q,(.018,.108,.040),(.058,.024,.045)),.02); return d-.0025*np.sin(q[...,0]*150+q[...,1]*40)
def mohawk(q):
    d=np.full(q.shape[:-1],9.)
    for i in range(7): a=-.5+i*.38; d=smin(d,cone(q,V(0,.02+.085*np.cos(a),-.02+.085*np.sin(-a)),V(0,.02+.155*np.cos(a),-.03+.150*np.sin(-a)),.018,.007),.01)
    return d
def bun(q): 
    d=cap(q,.015,lambda q:np.where(q[...,2]>.0,.070-q[...,1]-.35*np.abs(q[...,0]),np.where(q[...,2]>-.03,-.02-q[...,1],-.075-q[...,1]))); return smin(d,ell(q,(0,.10,-.085),(.042,.040,.040)),.01)-.002*np.sin(q[...,0]*130+q[...,1]*60)
def beard(q):
    g=.010; d=smin(ell(q,(0,-.040,.016),(.066+g,.064+g,.066+g)),ell(q,(0,-.092,.050),(.036,.030,.030)),.03)
    top=-.052+.62*np.abs(q[...,0])*(np.abs(q[...,0])>.03)*1.; d=np.maximum(d,q[...,1]-top); mouth=ell(q,(0,-.052,.10),(.030,.010,.05)); d=np.maximum(d,-mouth); return np.maximum(d,-.018-q[...,2])
def tash(q):
    d=np.full(q.shape[:-1],9.)
    for x in (-1,1): d=np.minimum(d,smin(cone(q,V(x*.006,-.042,.100),V(x*.044,-.052,.080),.012,.009),cone(q,V(x*.044,-.052,.080),V(x*.058,-.080,.066),.009,.004),.01))
    return d
def peak(q):
    d=cap(q,.018,lambda q:.055-q[...,1]); br=np.maximum(ell(q,(0,.066,.075),(.078,.012,.075)),.02-q[...,2]); top=ell(q,(0,.112,-.015),(.108,.024,.112)); return smin(np.minimum(d,br),top,.008)
def cropgrey(q):
    return smin(crop(q),ell(q,(0,.104,.0),(.055,.016,.07)),.02)
def trousers(s,g=.013,k=1.05): s.add('legs',s.legs(g,.10,s.waisty-.04,k,.012),(-.33,.06,-.23),(.33,s.waisty,.23),.0075,LEG,.055,'legs')
def skintorso(s,end,lo):
    def f(p):
        d=s.trunk(p,0)
        for sd,x in (('L',1),('R',-1)):
            sh=s.B['uarm'+sd][1]; d=smin(d,smax(smin(s.arm(p,sd),cone(p,V(x*.10,s.shy-.02,0),sh,s.ar[0]*1.15,s.ar[0]*1.06),.03),(p-sh)@s.hand[sd][1]-end),.03)   # only the arm is cut off, never the trunk under it
        for x in (-1,1): d=smin(d,ell(p,(x*.105,1.40,.115),(.105,.070,.060)),.025) if s.shx>.25 else d
        return np.maximum(d,np.maximum(lo-p[...,1],p[...,1]-s.shy-.10))
    s.add('body',f,(-.56,lo-.02,-.23),(.56,s.shy+.12,.24),.0070,TOR,.045,'skin',.005)
def tank2(s,lo):
    def f(p):
        d=s.trunk(p,0)-.012
        for x in (-1,1):
            if s.shx>.25: d=smin(d,ell(p,(x*.105,1.40,.118),(.126,.092,.080)),.025)
            d=smin(d,cone(p,V(x*.145,s.shy-.01,-.01),V(x*.105,s.shy+.045,-.01),.055,.045),.02); d=smax(d,-cone(p,V(x*(s.shx+.045),s.shy+.01,-.4),V(x*(s.shx+.045),s.shy+.01,.4),.140,.140),.006)
        d=smax(d,-ell(p,(0,s.shy+.10,.03),(.105,.150,.17))); return np.maximum(d,np.maximum(lo-p[...,1],p[...,1]-s.shy-.085))
    s.add('top',f,(-.34,lo-.02,-.23),(.34,s.shy+.10,.25),.0068,['hips','spine','chest','clavL','clavR'],.045,'top')
def shirt2(s,end,lo,neckc,k=1.16,g=.018,collar=True,flare=.014):
    t=s.sleeves(g,end,k,.045); y=s.shy
    def f(p):
        d=t(p,lo,flare=flare,neck=neckc,yt=y+.075)
        if collar:
            r=s.trunk(p,.016); col=np.maximum(np.abs(r)-.007,np.maximum(y+.02-p[...,1],p[...,1]-y-.085)); d=np.minimum(d,np.maximum(col,.016+(p[...,1]-y-.02)*.4-np.abs(p[...,0])-np.where(p[...,2]>0,0,9)))
        return d
    m=.44+s.shx; s.add('top',f,(-m,lo-.04,-.30),(m,y+.12,.34),.0076,TOR,.040,'top')
def abel(kind):
    s=Fig(**ABEL); s.lat=kind!='suit'; head2(s,dict(jw=.070,cw=.036,nose=(.010,.0175),nk=.088,ear=.9),(('hair',cropgrey),('beard',beard)))
    if kind=='tank': skintorso(s,.215,1.34); tank2(s,.93); armparts(s,.13); trousers(s)
    if kind=='bare':
        skintorso(s,.215,.96); armparts(s,.13); leg=s.legs(0,.06,.92,1.0,0); s.add('bare',lambda p:np.maximum(leg(p),p[...,1]-.74),(-.30,.04,-.2),(.30,.76,.2),.007,LEG,.055,'skin',.005)
        s.add('legs',s.legs(.030,.52,1.07,1.08,0),(-.34,.48,-.25),(.34,1.12,.25),.0075,LEG,.055,'legs')
    if kind=='suit':
        t=s.sleeves(.020,.575,1.10,.045)
        def coat(p):
            d=t(p,.80,flare=.022,neck=((0,1.66,.05),(.105,.12,.16)),yt=1.63)
            return np.maximum(d,-np.maximum(np.maximum(np.abs(p[...,0])-(.96-p[...,1])*.35,p[...,1]-.96),.02-p[...,2]))
        s.add('top',coat,(-.78,.76,-.27),(.78,1.67,.30),.0085,TOR,.045,'top')
        s.add('shirt',lambda p:np.maximum(s.trunk(p,.008),np.maximum(np.maximum(1.30-p[...,1],p[...,1]-1.655),np.abs(p[...,0])-.125)),(-.26,1.28,-.2),(.26,1.68,.25),.0065,TOR,.05,'shirt')
        trousers(s); armparts(s,.55)
    shoes(s,.03); s.save('abel_'+kind)
def con():
    s=Fig(**MAN); head2(s,dict(jw=.056,cw=.028,nose=(.008,.0135),nk=.056),(('crop',crop),('curls',curls),('slick',slick),('beard',beard),('tash',tash),('cap',peak)))
    shirt2(s,.19,.80,((0,1.53,.045),(.066,.085,.11))); trousers(s); shoes(s,.03); armparts(s,.17); s.save('con')
def longc():   # long sleeves: guards, reporter, doctor, owner
    s=Fig(**MAN); head2(s,dict(jw=.056,cw=.028,nose=(.008,.0135),nk=.056),(('crop',crop),('curls',curls),('slick',slick),('beard',beard),('tash',tash),('cap',peak)))
    shirt2(s,.515,.80,((0,1.53,.045),(.066,.085,.11)),k=1.14); trousers(s); shoes(s); armparts(s,.49); s.save('long')
def boone():
    s=Fig(**{**MAN,'shx':.215,'shy':1.46,'heady':1.715,'headr':.146,'ar':(.075,.062,.040),'lr':(.108,.076,.056),'hipx':.100,'hs':1.12,'tr':[(.78,.15,.13,.01),(.93,.215,.195,.03),(1.06,.238,.232,.055),(1.18,.232,.220,.048),(1.32,.212,.165,.018),(1.43,.175,.115,-.002),(1.50,.105,.088,-.006),(1.56,.076,.074,-.004),(1.64,.070,.070,-.002)]})
    head2(s,dict(jw=.070,cw=.036,nose=(.010,.0180),nk=.072,jowl=1),(('tash',tash),('slick',slick)))
    shirt2(s,.20,.80,((0,1.545,.045),(.080,.080,.11)),collar=False)
    AP=[(.60,.262,.236,.030),(.93,.258,.238,.034),(1.06,.268,.262,.055),(1.18,.262,.252,.048),(1.32,.240,.196,.020),(1.45,.20,.145,.0)]
    def apron(p):
        d=np.abs(sect(p,AP))-.008; w=.215-.095*np.clip((p[...,1]-1.16)/.06,0,1); d=np.maximum(d,np.abs(p[...,0])-w); d=np.maximum(d,np.maximum(.62-p[...,1],p[...,1]-1.41)); return np.maximum(d,.02-p[...,2])
    s.add('apron',apron,(-.29,.58,.0),(.29,1.44,.34),.0066,['hips','spine','chest'],.06,'apron')
    trousers(s,k=1.0); shoes(s); armparts(s,.18); s.save('boone')
def lou():
    s=Fig(**{**MAN,'shx':.158,'ar':(.043,.036,.026),'lr':(.074,.050,.040),'hs':1.0,'tr':[(.80,.11,.085,0),(.93,.135,.098,0),(1.06,.118,.090,.004),(1.22,.132,.096,.004),(1.36,.134,.092,0),(1.44,.112,.078,-.004),(1.49,.070,.062,-.008),(1.54,.050,.052,-.010),(1.62,.048,.050,-.008)]})
    def bald(q):
        d=cap(q,.011,lambda q:np.maximum(q[...,1]-.052,np.where(q[...,2]>.012,.9,np.where(q[...,2]>-.03,-.012-q[...,1],-.055-q[...,1]))))
        for i in range(4): d=np.minimum(d,cone(q,V(-.070,.060+.004*i,-.040+.020*i),V(.052,.106-.003*i,-.030+.020*i),.0045,.0028))
        return d
    def gl(q):
        d=np.full(q.shape[:-1],9.)
        for x in (-1,1):
            r=np.linalg.norm((q[...,:2]-np.array([x*.034,.009]))*np.array([1,1.1]),axis=-1); d=np.minimum(d,np.maximum(np.abs(r-.028)-.0034,np.abs(q[...,2]-.092)-.0035)); d=np.minimum(d,cone(q,V(x*.060,.014,.090),V(x*.088,.010,-.005),.003,.003))
        return np.minimum(d,cone(q,V(-.008,.016,.096),V(.008,.016,.096),.003,.003))
    head2(s,dict(jw=.048,cw=.022,nose=(.018,.0140),nk=.046,ear=1.5),(('bald',bald),('glasses',gl)))
    shirt2(s,.19,.80,((0,1.53,.040),(.058,.080,.10)),k=1.24); trousers(s); shoes(s); armparts(s,.17); s.save('lou')
def tiny():
    s=Fig(**{**ABEL,'headr':.128,'heady':1.80,'tr':[(a,b*1.13,c*1.18,d+.008) for a,b,c,d in ABEL['tr']],'ar':(.108,.086,.054)}); head2(s,dict(jw=.074,cw=.036,nose=(.006,.0165),nk=.094,ear=.8),(('mohawk',mohawk),))
    s.lat=1; skintorso(s,.215,1.34); tank2(s,.93); armparts(s,.13); trousers(s); shoes(s,.03); s.save('tiny')
def rosa(name,kind):
    G=dict(hipy=.86,waisty=.985,chesty=1.14,shy=1.325,shx=.155,necky=1.375,heady=1.560,headr=.132,ua=.265,fa=.235,ar=(.041,.034,.024),hipx=.080,th=.385,sn=.395,lr=(.080,.054,.040),hs=.90,fs=.98)
    tr=[(.74,.12,.10,-.004),(.86,.160,.116,-.006),(.985,.120,.090,0),(1.10,.132,.100,.008),(1.20,.140,.112,.016),(1.30,.136,.086,0),(1.355,.088,.066,-.006),(1.41,.050,.052,-.006),(1.48,.046,.048,-.006)]
    s=Fig(**G,tr=tr)
    def pony(q):
        d=cap(q,.015,lambda q:np.where(q[...,2]>.0,.066-q[...,1]-.30*np.abs(q[...,0]-.02),np.where(q[...,2]>-.03,-.015-q[...,1],-.07-q[...,1])))
        d=smin(d,cone(q,V(0,.075,-.10),V(0,.060,-.155),.028,.040),.012); d=smin(d,cone(q,V(0,.060,-.155),V(0,-.075,-.165),.042,.012),.02); return d-.0025*np.sin(q[...,0]*130+q[...,1]*50)
    head2(s,dict(jw=.050,cw=.020,nose=(-.001,.0095),nk=.043),(('pony',pony),('bun',bun)))
    shirt2(s,.47,.83,((0,1.41,.040),(.062,.080,.10)),k=1.18,collar=kind=='jacket',flare=.010)
    trousers(s,.010,1.0); shoes(s,.02); armparts(s,.445); s.save(name)
def girl7():   # Rosa at seven: the kid body with a pony tail and a dress
    def hair(q,p):
        d=cap(q,.016,lambda q:np.where(q[...,2]>.0,.064-q[...,1]-.25*np.abs(q[...,0]),np.where(q[...,2]>-.02,-.0-q[...,1],-.07-q[...,1])))
        d=smin(d,cone(q,V(0,.085,-.09),V(0,.085,-.140),.024,.036),.010); return smin(d,cone(q,V(0,.085,-.140),V(0,-.03,-.155),.038,.010),.02)-.002*np.sin(q[...,0]*130+q[...,1]*60)
    kid('girl7',{},hair)
if __name__=='__main__':
    J=dict(uni=lambda:h2('h_uni','uni',HERO),tee=lambda:h2('h_tee','tee',HERO),hood=lambda:h2('h_hood','hood',HERO),fight=lambda:h2('h_fight','fight',HERO),
      suni=lambda:h2('h_suni','uni',STRONG),stee=lambda:h2('h_stee','tee',STRONG),shood=lambda:h2('h_shood','hood',STRONG),sfight=lambda:h2('h_sfight','fight',STRONG),
      atank=lambda:abel('tank'),abare=lambda:abel('bare'),asuit=lambda:abel('suit'),con=con,long=longc,boone=boone,lou=lou,tiny=tiny,rosa=lambda:rosa('rosa','jacket'),nurse=lambda:rosa('nurse','plain'),girl7=girl7,girl=girl,boy=boy,eddie=eddie)
    names=sys.argv[1:] or list(J)
    from concurrent.futures import ProcessPoolExecutor
    bad=0
    for i in range(0,len(names),4):
        ps=[os.fork() or (J[n](),os._exit(0)) for n in names[i:i+4]]; bad|=any(os.waitpid(p,0)[1] for p in ps)
    sys.exit(bool(bad))
