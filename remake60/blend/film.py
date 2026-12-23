"""New films in the same style: every shot is described in films/NAME/scenario.json (see README.md), this file turns it into a 3D scene."""
import json,math,os,bpy
from mathutils import Vector as V, Matrix
import toon, props
from anim import *
R=math.radians
VIEW=dict(wide=(4.6,.95,.58,36),full=(2.35,.84,.52,31),medium=(1.40,1.16,.52,27),close=(.84,1.42,.50,23),detail=(.46,1.45,.50,18))   # height of the frame in people units, height of the aim, its place in the frame, lens
ANGLE=dict(eye=2,low=-9,high=15,top=62); SIDE=dict(front=0,left=-35,right=35)
PLACE=dict(   # look: shot of the original whose colour, blur and light edge are used; spot and camera direction; size of the people
 arena=dict(look=13,o=(0,0),az=8,ks=1.0),night=dict(look=31,o=(-65.6,2.9),az=-47,ks=1.41),shops=dict(look=59,o=(-1.6,6.4),az=90,ks=1.456),street=dict(look=57,o=(-1.4,-9.0),az=12,ks=1.456),market=dict(look=51,o=(-.10,.30),az=6,ks=1.30))
FIST=P(GUARD,hL=(.05,-.34,1.16),hR=(-.15,-.46,1.10),eL=(1,.1,-.9),eR=(-1,.2,-.9))
def load(d):
    """scenario -> (shots, first and last frame of every shot)"""
    J=json.load(open(os.path.join(d,'scenario.json'))); f=1; T=[]
    for s in J['shots']: n=max(2,round(s['seconds']*J.get('fps',30))); T.append([f,f+n-1]); f+=n
    lp=os.path.join(d,'lip.json'); J['lip']={int(k):v for k,v in json.load(open(lp)).items()} if os.path.exists(lp) else {}; return J,T
def scene(S,place):
    q=PLACE[place]
    if place=='arena': import shots_a as m; S.rim='#C98E5E'; m.base(S,crater=False)
    elif place=='night': import shots_b as m; m.street(S); S.ks=q['ks']
    elif place=='market':
        import market; S.rim='#C98E5E'; S.ks=q['ks']; S.A=market.build(); S.on(lambda f:S.put(S.A['hs'],vis=False)); S.on(lambda f:S.put(S.A['js'],vis=False))
    else: import shots_d as m; m.street(S,lit=None,left=place=='street')
    S.camK=q['ks']; return q
def pose(do,f,a,b,k,eye,mouth):
    """named actions; k is the size of the wave of the small movements"""
    t=(f-a)/30; w=math.sin(t*2*math.pi*.55); p=dict(STAND)
    if do=='walk': p=walk(t*.95)
    elif do=='run': p=run(t*1.55)
    elif do=='sit': p=dict(SIT)
    elif do=='guard': p=P(FIST,hip=(0,0,-.05+.012*math.sin(t*9)))
    elif do=='punch': p=keyed({a:P(FIST,chest=(8,0,24),hR=(-.20,-.16,1.12)),a+5:P(chest=(8,0,34),hR=(-.26,.02,1.10)),a+8:P(chest=(14,0,-30),hR=(-.02,-.74,1.24)),a+13:P(chest=(14,0,-28)),a+22:P(chest=(8,0,0),hR=(-.15,-.46,1.10))},f)
    elif do=='point': p=P(STAND,hR=(-.22,-.62,1.24),eR=(-1,.2,-.8),sR='point',oR=((.05,-1,.06),(0,.1,1)),chest=(3,0,-8))
    elif do=='wave': p=P(STAND,hR=(-.42+.10*math.sin(t*11),-.12,1.62),eR=(-1,.3,-.4),sR='open',oR=((.25*math.sin(t*11),-.1,1),(0,1,0)))
    elif do=='shrug': u=min(1,t*3); p=P(STAND,hL=(.24+.20*u,-.10-.18*u,.71+.36*u),hR=(-.24-.20*u,-.10-.18*u,.71+.36*u),sL='open',sR='open',oL=((.6,-.8,.1),(0,.1,-1)),oR=((-.6,-.8,.1),(0,.1,-1)),head=(-4*u,0,9*u))
    elif do=='think': p=P(STAND,hR=(-.07,-.29,1.15),eR=(-.8,.1,-1),hL=(-.06,-.24,1.00),eL=(1,.1,-.6),head=(6,8*w*.3,5))
    elif do=='talk': g=math.sin(t*5.1)*.5+math.sin(t*3.3+1)*.5; p=P(STAND,hR=(-.27,-.34-.05*g,1.02+.10*g),eR=(-1,.3,-.7),sR='open',oR=((-.2,-1,.25),(-.2,-.2,-1)),hL=(.25,-.10,.76),head=(3*g,3*w,4*g),chest=(2,0,-4*g))
    elif do=='hands_up': p=P(STAND,hL=(.30,-.06,1.84),hR=(-.30,-.06,1.84),sL='open',sR='open',eL=(1,.2,-.2),eR=(-1,.2,-.2))
    if do not in('walk','run','punch','sit'): h=p.get('hip',(0,0,0)); p=P(p,hip=(h[0]+.010*w,h[1],h[2]-.008+.008*math.cos(t*3.4)))   # nobody stands perfectly still
    p['eye']=eye; p['mouth']=mouth
    if (f*7+int(k*97))%101<3 and eye in('calm','open','half'): p['eye']='blink'
    return p
def shot(S,spec,lip):
    q=scene(S,spec['place']); c=spec.get('camera',{}); a,b=S.a,S.b; az=q['az']+SIDE.get(c.get('side','front'),0); K=q['ks']; o=q['o']; A={}
    def G(x,d): r_=R(az); x*=K; d*=K; return (o[0]+x*math.cos(r_)+d*math.sin(r_),o[1]-x*math.sin(r_)+d*math.cos(r_),0.0)
    rng=lambda v,f:(v[0]+(v[1]-v[0])*(f-a)/max(1,b-a)) if isinstance(v,list) else v
    for i,(who,e) in enumerate(spec['actors'].items()):
        def fn(f,e=e,i=i,who=who):
            v=lip.get(f,0) if e.get('speaks') else 0; m=e.get('mouth','line'); m='open' if v>.34 else 'talk' if v>.10 else m
            p=P(pose(e.get('do','stand'),f,a,b,.37*(i+1),e.get('eye','calm'),m),pos=G(rng(e.get('x',0),f),rng(e.get('d',0),f)),yaw=rng(e.get('turn',0),f)-az)
            if e.get('holds'): p.update(hL=(.20,-.30,1.00),eL=(1,.4,-.5),sL='grip',oL=((-.3,-1,.1),(1,-.3,.1)))
            return p
        kind=e.get('who',who); x=S.actor(kind,fn=fn,name=who); A[who]=x
        if e.get('holds') in('jar','bag'):
            import shots_d as D
            if e['holds']=='jar': j,_=props.jar(S.col); D.hold(S,j,x,k=.92)
            else:
                j=props.bag(S.col)
                def up(f,j=j,x=x): z=x.palm('L',(0,.05,0)).translation; S.put(j,mat=Matrix.Translation(z)@D.facing(S)@Matrix.Translation(V((0,-.10,-.30))*K)); S.put(j,scale=K)
                S.on(up)
    H,z,y,fov=VIEW[c.get('view','medium')]; H=c.get('height',H); on=c.get('on') or list(A); on=[on] if isinstance(on,str) else on
    tall=lambda n:A[n].k/K*(1 if A[n].kind!='kid' else 1.05)
    def aim(f): L=[spec['actors'][n] for n in on]; x=sum(rng(e.get('x',0),f) for e in L)/len(L); d=sum(rng(e.get('d',0),f) for e in L)/len(L); g=G(x,d); return (g[0],g[1],z*K*max(tall(n) for n in on))
    H*=max(tall(n) for n in on) if len(on)==1 else 1
    at=c.get('at',[.70 if spec.get('bubble') and len(on)==1 else .5,y]); mv=c.get('move','drift'); s0,s1=dict(push=(1.10,.86),pull=(.86,1.12)).get(mv,(1.015,.985)); dx=dict(pan_left=.07,pan_right=-.07).get(mv,0)
    base=dict(P=aim,az=az,el=ANGLE.get(c.get('angle','eye'),2) if isinstance(c.get('angle','eye'),str) else c['angle'],fov=c.get('lens',fov),roll=c.get('roll',0))
    S.camera({a:dict(base,H=H*s0,at=(at[0]-dx,at[1])),b:dict(base,H=H*s1,at=(at[0]+dx,at[1]))},lin=mv in('push','pull','pan_left','pan_right'))
    S.meta=dict(dof=1.0); S.on(lambda f:S.track('focus',aim(f)))
    if c.get('shake'): S.meta['shake']=[(a+int(30*t_),float(k_),7) for t_,k_ in c['shake']]
    B=spec.get('bubble')
    if B:
        who=A[B['by']]; S.on(lambda f:S.track('mouth',who.pt('head',(0,.10,0)))); L=B['text'].split('|'); f0=a+int(30*B.get('from',.15))
        hw,hh=max(map(len,L))*.0172+.032,.040+.045*len(L); m=(a+b)//2; S.look(m); box={}
        for n,x in A.items():   # heads in the picture: the bubble must not cover them
            e=spec['actors'][n]; g=G(rng(e.get('x',0),m),rng(e.get('d',0),m)); hx,hy,_,fh=S.proj((g[0],g[1],1.47*x.k)); box[n]=(hx,hy,.30*x.k/fh*9/16,.30*x.k/fh)
        hx,hy,w_,h_=box[B['by']]; fit=lambda x,y:(min(1-hw-.02,max(hw+.02,x)),min(1-hh-.03,max(hh+.03,y)))
        def cost(q): return sum(max(0,hw+w-abs(q[0]-x))*max(0,hh+h-abs(q[1]-y)) for x,y,w,h in box.values())+.02*math.hypot(q[0]-hx,q[1]-hy)
        C={'left':(fit(hx-w_-hw,hy-.10-hh),(-1.12,.03)),'right':(fit(hx+w_+hw,hy-.10-hh),(1.12,.03)),'over':(fit(hx,hy-h_-hh-.05),(0,-.9))}; side=min(C,key=lambda k:cost(C[k][0])); auto,tip=C[side]
        S.meta['bubble']=dict(t=[(f0,B['text'])],cps=B.get('cps',22),a=f0,b=b,at=tuple(B.get('at',auto)),size=(hw,hh),tail='mouth',tip=tip,italic=1)
