"""New figures of the bell film: monks in robes, Brother June with his long beard, Mac Mercer in two outfits, his mother the captain, the old goat."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from build_rigs import *
def longbeard(q):
    g=.012; d=smin(ell(q,(0,-.040,.016),(.068+g,.066+g,.068+g)),ell(q,(0,-.095,.052),(.045,.040,.036)),.03)
    d=smin(d,cone(q,V(0,-.10,.060),V(0,-.27,.085),.052,.030),.03); d=smin(d,cone(q,V(0,-.26,.085),V(.012,-.36,.075),.030,.006),.03)
    d=d-.0035*np.sin(q[...,0]*150+q[...,1]*22)
    top=-.052+.62*np.abs(q[...,0])*(np.abs(q[...,0])>.03); d=np.maximum(d,q[...,1]-top); d=np.maximum(d,-ell(q,(0,-.055,.10),(.040,.021,.06))); return np.maximum(d,-.018-q[...,2])
def fullbeard(q):
    g=.016; d=smin(ell(q,(0,-.042,.016),(.068+g,.068+g,.068+g)),ell(q,(0,-.105,.052),(.052,.045,.040)),.03); d=d-.0035*np.sin(q[...,0]*140+q[...,1]*40)
    top=-.045+.62*np.abs(q[...,0])*(np.abs(q[...,0])>.03); d=np.maximum(d,q[...,1]-top); d=np.maximum(d,-ell(q,(0,-.055,.10),(.040,.021,.06))); return np.maximum(d,-.018-q[...,2])
def topknot(q):
    d=cap(q,.010,lambda q:np.where(q[...,2]>.01,.066-q[...,1]-.10*np.abs(q[...,0]),np.where(q[...,2]>-.03,.010-q[...,1],-.045-q[...,1]))); return smin(d,ell(q,(0,.135,-.035),(.030,.034,.030)),.012)-.002*np.sin(q[...,0]*130+q[...,1]*60)
def robe(s,end=.40,hem=.44,k=1.35,g=.026,skirt=None):
    y=s.shy; w=s.tr; top=[r for r in w if r[0]>=s.hipy-.01]; b=top[0]
    ext=[(hem-.04,b[1]*1.42,b[2]*1.62,b[3]),((hem+b[0])/2,b[1]*1.22,b[2]*1.32,b[3])]+top
    s2=Fig(**{**{k_:v for k_,v in s.__dict__.items() if k_ not in('B','names','hand','parts')},'tr':ext}); t=s2.sleeves(g,end,k,.045,folds=.003)
    def f(p):
        d=t(p,hem,wave=.012,neck=((0,y+.10,.06),(.075,.13,.13)),yt=y+.07)
        a=np.arctan2(p[...,2],p[...,0]); return d-.006*np.sin(a*9+p[...,1]*3)*np.clip((s.waisty-p[...,1])/.3,0,1)
    m=.44+s.shx; s.add('top',f,(-m,hem-.05,-.36),(m,y+.12,.40),.0085,TOR+['thighL','thighR'],.06,'top')
    def sash(p):
        d=np.maximum(np.abs(s.trunk(p,0)-g-.012)-.012,np.abs(p[...,1]-s.waisty+.02)-.052); n=np.zeros(3)
        z=np.linspace(0,.42,300); L=np.stack([z*0+.07,z*0+s.waisty-.02,z],-1); zz=z[np.where(s.trunk(L,0)<0)[0].max()]+g+.02
        d=smin(d,ell(p,(.07,s.waisty-.02,zz),(.045,.04,.03)),.01)
        for x,l in ((.055,.30),(.10,.24)): d=np.minimum(d,rbox(p,V(x,s.waisty-.05-l/2,zz+.012),(V(1,0,0),V(0,1,0),V(0,0,1)),(.026,l/2,.008),.006))
        return d
    s.add('sash',sash,(-.36,s.waisty-.42,-.36),(.36,s.waisty+.07,.44),.007,['hips','spine'],.05,'sash')
def monk():
    s=Fig(**MAN); head2(s,dict(jw=.056,cw=.028,nose=(.008,.0135),nk=.056,ear=1.2),(('crop',crop),('topknot',topknot),('beard',beard),('tash',tash),('longbeard',longbeard)))
    robe(s); trousers(s,.004,1.0); shoes(s); armparts(s,.36); s.save('monk')
def june():
    P={**ABEL,'headr':.150,'heady':1.850,'tr':[(a,b*1.06,c*(1.22 if a<1.3 else 1.08),d+(.02 if a<1.3 else 0)) for a,b,c,d in ABEL['tr']]}
    s=Fig(**P); head2(s,dict(jw=.070,cw=.036,nose=(.012,.0185),nk=.088,ear=1.1),(('longbeard',longbeard),('tash',tash),('topknot',topknot)))
    robe(s,.42,.50,1.28,.028); trousers(s,.004,1.0); shoes(s); armparts(s,.38); s.save('june')
def mac(kind):
    P={**ABEL,'headr':.146,'shx':.292,'ar':(.120,.098,.060),'hs':1.30,'lr':(.136,.100,.068),'tr':[(a,b*(1.10 if a>1.2 else 1.12),c*1.14,d+.006) for a,b,c,d in ABEL['tr']]}
    s=Fig(**P); s.lat=kind=='tank'; head2(s,dict(jw=.074,cw=.040,nose=(.008,.0175),nk=.098,ear=.9),(('slick',slick),('fullbeard',fullbeard),('tash',tash)))
    if kind=='tank':
        skintorso(s,.235,1.34); tank2(s,.93); armparts(s,.15); trousers(s)
        s.add('sash',lambda p:np.maximum(np.abs(s.trunk(p,0)-.032)-.012,np.abs(p[...,1]-1.06)-.060),(-.36,.96,-.32),(.36,1.16,.34),.0075,['hips','spine'],.05,'sash')
    else: shirt2(s,.56 if kind=='coat' else .40,.82,((0,1.655,.05),(.105,.10,.14)),k=1.14,g=.024 if kind=='coat' else .018); trousers(s); armparts(s,.52 if kind=='coat' else .38)
    shoes(s,.05); s.save('mac_'+kind)
def skip():
    G=dict(hipy=.86,waisty=.985,chesty=1.14,shy=1.325,shx=.162,necky=1.375,heady=1.560,headr=.134,ua=.265,fa=.235,ar=(.044,.037,.027),hipx=.084,th=.385,sn=.395,lr=(.088,.060,.044),hs=.94,fs=1.02)
    tr=[(.74,.13,.11,-.002),(.86,.172,.132,.0),(.985,.150,.118,.010),(1.10,.156,.120,.014),(1.20,.158,.124,.016),(1.30,.144,.092,0),(1.355,.09,.068,-.006),(1.41,.052,.054,-.006),(1.48,.048,.050,-.006)]
    s=Fig(**G,tr=tr); head2(s,dict(jw=.056,cw=.026,nose=(.008,.0125),nk=.046,ear=1.1),(('bun',bun),('cap',peak))); shirt2(s,.475,.72,((0,1.41,.040),(.062,.080,.10)),k=1.24,g=.022,flare=.022); trousers(s,.012,1.02); shoes(s,.05); armparts(s,.45); s.save('skip')
# ---------- the goat: one skin on its own small skeleton ----------
class Beast(Fig):
    def __init__(s): s.headr=.1; s.heady=.95; s.hs=1; s.fs=1; s.parts=[]; s.bones()
    def bones(s):
        B={}
        def b(n,par,p,q): B[n]=(par,np.array(p,float),np.array(q,float))
        b('body',None,(0,.66,-.05),(0,.70,.30)); b('neck','body',(0,.76,.36),(0,.98,.54)); b('head','neck',(0,1.0,.55),(0,.96,.78)); b('tail','body',(0,.80,-.46),(0,.90,-.58))
        for sd,x in (('L',1),('R',-1)):
            b('fu'+sd,'body',(x*.105,.60,.28),(x*.10,.34,.27)); b('fl'+sd,'fu'+sd,(x*.10,.34,.27),(x*.10,.03,.29))
            b('bu'+sd,'body',(x*.11,.62,-.34),(x*.115,.38,-.30)); b('bl'+sd,'bu'+sd,(x*.115,.38,-.30),(x*.11,.03,-.36))
        s.B=B; s.names=list(B)
def goat():
    s=Beast(); fur=lambda p:.010*np.sin(p[...,1]*38+np.sin(p[...,2]*31+p[...,0]*22)*2.2)
    def body(p):
        d=smin(ell(p,(0,.66,.18),(.185,.215,.26)),ell(p,(0,.67,-.22),(.180,.200,.28)),.08); d=smin(d,cone(p,V(0,.74,.32),V(0,.98,.53),.125,.085),.06)
        d=smin(d,np.maximum(ell(p,(0,.50,-.02),(.150,.13,.40)),-9),.05)-fur(p)*.9
        for x in (1,-1):
            d=smin(d,cone(p,V(x*.105,.60,.28),V(x*.10,.34,.27),.082,.046),.05); d=smin(d,cone(p,V(x*.10,.34,.27),V(x*.10,.07,.29),.040,.030),.03)
            d=smin(d,cone(p,V(x*.11,.62,-.34),V(x*.115,.38,-.30),.105,.050),.05); d=smin(d,cone(p,V(x*.115,.38,-.30),V(x*.11,.07,-.36),.044,.030),.03)
        return smin(d,cone(p,V(0,.80,-.46),V(0,.90,-.58),.040,.022),.03)
    L=['body','neck','head','tail']+[a+b for a in('fu','fl','bu','bl') for b in 'LR']
    s.add('body',body,(-.26,.03,-.68),(.26,1.14,.70),.0085,L,.07,'fur',.008)
    def head(p):
        d=smin(ell(p,(0,1.02,.60),(.082,.090,.105)),cone(p,V(0,.99,.66),V(0,.93,.81),.066,.048),.04)
        for x in (1,-1): d=smin(d,cone(p,V(x*.075,1.045,.545),V(x*.185,1.00,.51),.020,.010),.015)
        return d
    s.add('head',head,(-.24,.82,.44),(.24,1.14,.90),.006,['head'],.05,'face',.006)
    s.add('beard',lambda p:cone(p,V(0,.90,.76),V(0,.70,.76),.034,.004)-.003*np.sin(p[...,0]*200),(-.06,.67,.70),(.06,.95,.83),.005,['head'],.05,'beard',.005)
    def horns(p):
        d=np.full(p.shape[:-1],9.)
        for x in (1,-1):
            P=[V(x*.035,1.09,.585)]
            for i in range(1,8):
                u=i/7
                P.append(V(x*(.035+.10*u),1.09+.27*np.sin(u*2.2),.585-.30*u) if x>0 else V(x*(.035+.03*u+.20*max(0,u-.4)),1.09+.17*np.sin(u*3.4),.585-.10*u+.26*max(0,u-.45)))
            for i in range(7): d=np.minimum(d,cone(p,P[i],P[i+1],.031*(1-.115*i),.031*(1-.115*(i+1)))-.0016*np.sin(i*3+np.linalg.norm(p-P[i],axis=-1)*160))
        return d
    s.add('horns',horns,(-.26,1.04,.22),(.22,1.42,.84),.006,['head'],.05,'horn',.006)
    def hoof(p):
        d=np.full(p.shape[:-1],9.)
        for x in (1,-1):
            for z,xx in ((.295,.10),(-.36,.11)): d=np.minimum(d,np.maximum(cone(p,V(x*xx,.0,z+.012),V(x*xx,.075,z),.047,.034),np.maximum(-p[...,1],p[...,1]-.075)))
        return d
    s.add('hoof',hoof,(-.18,-.01,-.44),(.18,.10,.38),.0055,['flL','flR','blL','blR'],.02,'hoof',.006); s.save('goat')
if __name__=='__main__':
    J=dict(monk=monk,june=june,mtank=lambda:mac('tank'),mshirt=lambda:mac('shirt'),mcoat=lambda:mac('coat'),skip=skip,goat=goat); names=sys.argv[1:] or list(J); bad=0
    for i in range(0,len(names),4):
        ps=[os.fork() or (J[n](),os._exit(0)) for n in names[i:i+4]]; bad|=any(os.waitpid(p,0)[1] for p in ps)
    sys.exit(bool(bad))
