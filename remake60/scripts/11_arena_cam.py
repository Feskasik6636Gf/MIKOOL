"""Arena shots: tiers and LED boards of the reference -> size of the bowl and the camera of every frame.
python3 scripts/11_arena_cam.py points shots... | set | cam shots..."""
import sys,json,os,cv2,numpy as np,math
PO='analysis/pose'; HR=dict(hero=.205*.74,rival=.205*.83*1.22)
def points(f):
    """[(x,y_top_of_led,y_bottom,kind)] in frame heights: kind 0 boards, 1 balcony strip"""
    im=cv2.imread(f'frames/f_{f:04d}.png'); h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H_,S_,V_=h[...,0],h[...,1],h[...,2]
    br=((H_>5)&(H_<19)&(S_>75)&(V_>85)&(V_<215)).astype(np.uint8); br=cv2.morphologyEx(br,cv2.MORPH_CLOSE,np.ones((5,31),np.uint8)); br=cv2.morphologyEx(br,cv2.MORPH_OPEN,np.ones((5,25),np.uint8))
    rd=((H_<6)|(H_>172))&(S_>165)&(V_>120); bl=(H_>104)&(H_<116)&(S_>190)&(V_>95); led=np.zeros(H_.shape,np.uint8)
    for m in(rd,bl): led|=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,21),np.uint8))
    n,l,st,ce=cv2.connectedComponentsWithStats(led,connectivity=8); o=[]
    for i in range(1,n):
        x,y,w,hh,a=st[i]
        if a<70 or hh>95 or (w<1.1*hh and hh>24): continue
        c=l[y:y+hh,x:x+w]==i
        for q in range(3,w-2,max(6,w//4)):
            r=np.nonzero(c[:,q])[0]
            if len(r)<2: continue
            t,b=y+r[0],y+r[-1]+1; up=br[max(0,t-34):t,min(1919,x+q-12):x+q+12]; o.append([float(x+q)/1080,float(t)/1080,float(b)/1080,1 if up.size and up.mean()>.18 else 0,int(b-t)])
    return o
def load(sh):
    D={}
    for n in sh: D.setdefault(n,{})
    for n in sh:
        p=f'{PO}/a_{n:02d}.json'
        if os.path.exists(p): D[n]={int(k):v for k,v in json.load(open(p)).items()}
    return D
if __name__=='__main__':
    if sys.argv[1]=='points':
        ST=json.load(open('blend/shots.json'))
        for n in map(int,sys.argv[2:]):
            a,b=ST[n-1]; fr=sorted({a,b,*range(a,b+1,2)}); json.dump({f:points(f) for f in fr},open(f'{PO}/a_{n:02d}.json','w')); print(n,len(fr),flush=True)
import torch
torch.set_num_threads(1); A=16/9; tt=lambda x:torch.tensor(np.array(x),dtype=torch.float32)
def obs(n,f,D):
    """tier points (characters cut out), head sizes and feet of one frame"""
    P=np.array(D[n].get(f,[]),float).reshape(-1,5); pf=f'{PO}/p_{n:02d}.json'; hf=f'{PO}/h_{n:02d}.json'; kp=json.load(open(pf)) if os.path.exists(pf) else {}; hd=json.load(open(hf)) if os.path.exists(hf) else {}; heads={}; feet={}
    for a in('hero','rival'):
        k=kp.get(a,{}).get(str(f)); g=hd.get(a,{}).get(str(f))
        if k:
            k=np.array(k); q=k[k[:,2]>.35]
            if len(q) and len(P): w=.10*(q[:,1].max()-q[:,1].min())/1080+.02; x0,y0=q[:,:2].min(0)/1080; x1,y1=q[:,:2].max(0)/1080; m=(P[:,0]>x0-2*w)&(P[:,0]<x1+2*w)&(P[:,1]>y0-3.2*w)&(P[:,1]<y1+w); P=P[~m]
            ft=[k[i] for i in(15,16) if k[i,2]>.6 and k[i,1]<1050]
            if ft: b=max(ft,key=lambda z:z[1]); feet[a]=[b[0]/1080,b[1]/1080]
        if g and not g['edge']: heads[a]=[g['c'][0]/1080,g['c'][1]/1080,g['r']/1080]
    return P,heads,feet
def basis(az,el,ro):
    s,c=torch.sin,torch.cos; o=torch.zeros_like(el); d=torch.stack([s(az)*c(el),c(az)*c(el),-s(el)],-1); r=torch.stack([c(az),-s(az),o],-1); u=torch.linalg.cross(r,d); ca,sa=c(ro)[...,None],s(ro)[...,None]; return d,r*ca+u*sa,u*ca-r*sa
PH=torch.linspace(-86,86,61)*math.pi/180
def rings(cam,R,z):
    """picture curves of rings; cam: eye(3) az el roll t(tan half fov) per frame -> x,y [F,K,N]"""
    e,az,el,ro,t=cam; d,r,u=basis(az,el,ro); a=PH[None,:]+az[:,None]*0; F=len(az); K=len(R); dirx=torch.sin(az[:,None]+PH[None]); diry=torch.cos(az[:,None]+PH[None]); X=R[None,:,None]*dirx[:,None]; Y=R[None,:,None]*diry[:,None]; Z=z[None,:,None].expand_as(X); q=torch.stack([X,Y,Z],-1)-e[:,None,None]; zc=(q*d[:,None,None]).sum(-1).clamp(min=.3); h=2*zc*t[:,None,None]; return .5*A+(q*r[:,None,None]).sum(-1)/h,.5-(q*u[:,None,None]).sum(-1)/h
def interp(x,xs,ys):
    """x [P], xs, ys [P,N] increasing in x"""
    i=torch.searchsorted(xs.detach().contiguous(),x[:,None].contiguous()).clamp(1,xs.shape[1]-1); g=lambda a,j:a.gather(1,j)[:,0]; x0,x1,y0,y1=g(xs,i-1),g(xs,i),g(ys,i-1),g(ys,i); w=((x-x0)/(x1-x0).clamp(min=1e-4)).clamp(-.5,1.5); return y0+(y1-y0)*w
SET0=dict(Rb=22.,hb=1.25,R=[27.5,32.9,38.3,43.7,49.1],z=[5.2,10.3,15.4,20.5,25.6])
def fit(frames,O,init,S=None,free=True,it=900,smooth=0,verbose=False,pri=1.):
    """frames [(n,f)], O observations, init: dict of arrays eye az el ro t"""
    F=len(frames); S=S or SET0; Rb,hb,Rk,zk=[tt(S[k]).clone().requires_grad_(free) for k in('Rb','hb','R','z')]; eye,el,ro,lt=[tt(init[k]).clone().requires_grad_(True) for k in('eye','el','ro','lt')]; az=tt(init['az']); e0,el0,ro0,lt0=[x.detach().clone() for x in(eye,el,ro,lt)]
    p1=[(i,*p[:3]) for i,o in enumerate(O) for p in o[0] if p[3]==1 and p[4]<30]; p0=[(i,*p[:3]) for i,o in enumerate(O) for p in o[0] if p[3]==0]; p1,p0=[tt(p if p else np.zeros((0,4))) for p in(p1,p0)]; i1,i0=p1[:,0].long(),p0[:,0].long(); n1=torch.bincount(i1,minlength=F).float().clamp(min=6)[i1]; n0=torch.bincount(i0,minlength=F).float().clamp(min=6)[i0]
    hs=[(i,HR[a],*o[1][a],*init['pos'][i][a]) for i,o in enumerate(O) for a in o[1] if a in init['pos'][i]]; fs=[(i,*o[2][a],*init['pos'][i][a]) for i,o in enumerate(O) for a in o[2] if a in init['pos'][i]]; hs=tt(hs if hs else np.zeros((0,8))); fs=tt(fs if fs else np.zeros((0,6))); ih,if_=hs[:,0].long(),fs[:,0].long()
    opt=torch.optim.Adam([dict(params=[eye],lr=.05),dict(params=[el,ro],lr=.006),dict(params=[lt],lr=.006)]+([dict(params=[Rb,hb,Rk,zk],lr=.02)] if free else [])); rob=lambda x,s:(torch.sqrt(1+(x/s)**2)-1)
    for k in range(it):
        opt.zero_grad(); t=torch.exp(lt); cam=(eye,az,el,ro,t); X,Y=rings(cam,torch.cat([Rb[None],Rb[None],Rk]),torch.cat([hb[None]*0,hb[None],zk])); L=0; tau=.03*max(.12,1-k/it*1.4)
        if len(p1):
            ds=torch.stack([interp(p1[:,1],X[i1,j],Y[i1,j])-(p1[:,2]+p1[:,3])/2 for j in range(2,2+len(Rk))],-1); w=torch.softmax(-ds.abs()/tau,-1); L=L+((w*rob(ds,.006)).sum(-1)/n1).sum()*10
        if len(p0): L=L+(rob(interp(p0[:,1],X[i0,1],Y[i0,1])-p0[:,2],.006)/n0).sum()*4+(rob(interp(p0[:,1],X[i0,0],Y[i0,0])-p0[:,3],.008)/n0).sum()*3
        d,r,u=basis(az,el,ro)
        if len(hs):   # distance to the character from the size of the head
            q=torch.stack([hs[:,5],hs[:,6],hs[:,7]],-1)-eye[ih]; zc=(q*d[ih]).sum(-1).clamp(min=.3); h=2*zc*t[ih]; L=L+rob(torch.log(hs[:,1]/h/hs[:,4]),.05).sum()*6*pri+rob(.5*A+(q*r[ih]).sum(-1)/h-hs[:,2],.10).sum()*.6*pri
        if len(fs):
            q=torch.stack([fs[:,3],fs[:,4],torch.full((len(fs),),.08)],-1)-eye[if_]; zc=(q*d[if_]).sum(-1).clamp(min=.3); h=2*zc*t[if_]; L=L+rob(.5-(q*u[if_]).sum(-1)/h-fs[:,2],.02).sum()*3*pri
        L=L+((lt-lt0)**2).sum()*4*pri+((el-el0)**2).sum()*2*pri+((ro-ro0)**2).sum()*2*pri+((eye-e0)**2).sum()*.004*pri+(torch.relu(.17-eye[:,2])**2).sum()*4000
        if free: L=L+(torch.relu(3-(Rk[1:]-Rk[:-1]))**2).sum()+(torch.relu(2-(zk[1:]-zk[:-1]))**2).sum()+(Rb-22)**2*.02
        if smooth and F>2:
            a=lambda x:((x[2:]-2*x[1:-1]+x[:-2])**2).sum(); L=L+smooth*(a(eye)*6+a(el)*600+a(ro)*600+a(lt)*500)
        L.backward(); opt.step()
        if k==int(it*.7): [g.__setitem__('lr',g['lr']*.25) for g in opt.param_groups]
    with torch.no_grad():
        e1=np.full(F,np.nan); e0_=np.full(F,np.nan)
        if len(p1): q=ds.abs().min(-1)[0].numpy()*1080; e1=np.array([np.median(q[i1.numpy()==i]) if (i1.numpy()==i).any() else np.nan for i in range(F)])
        if len(p0): q=(interp(p0[:,1],X[i0,1],Y[i0,1])-p0[:,2]).abs().numpy()*1080; e0_=np.array([np.median(q[i0.numpy()==i]) if (i0.numpy()==i).any() else np.nan for i in range(F)])
    return dict(eye=eye.detach().numpy(),el=el.detach().numpy(),ro=ro.detach().numpy(),lt=lt.detach().numpy(),az=np.array(init['az'])),dict(Rb=float(Rb),hb=float(hb),R=[round(float(x),2) for x in Rk],z=[round(float(x),2) for x in zk]),e1,e0_
def start(frames):
    """my keyed cameras and character places as the first guess"""
    I={k:[] for k in('eye','az','el','ro','lt','pos')}; C={}
    for n,f in frames:
        d=C.setdefault(n,json.load(open(f'render/dump0/d_{n:02d}.json'))); e,dd,r,u,fv=d['cam'][str(f)]; dd,r,u=map(np.array,(dd,r,u)); el=math.asin(-dd[2]); az=math.atan2(dd[0],dd[1]); r0=np.array([math.cos(az),-math.sin(az),0]); u0=np.cross(r0,dd); ro=math.atan2(r@u0,r@r0); I['eye'].append(e); I['az'].append(az); I['el'].append(el); I['ro'].append(ro); I['lt'].append(math.log(math.tan(math.radians(fv)/2))); pos={}
        for a in('hero','rival'):
            q=d['act'].get(a,{}).get('fr',{}).get(str(f))
            if q: W=np.array(q['W']); h=np.array(q['hip']); p=(W@np.array([h[0],h[1],1.45+h[2]*.8,1]))[:3]; pos[a]=[float(x) for x in p]
        I['pos'].append(pos)
    return I
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from arena_curves import curves
XS=np.linspace(-.80,.80,9)
def label(o):
    """boards are clearly thicker than the strip above them; without boards the lowest curve is a balcony (index unknown -> None)"""
    if not o: return []
    b=o[0]['tier']<.12 and (len(o)==1 and o[0]['thick']>24 or len(o)>1 and o[0]['thick']>1.6*o[1]['thick'])
    if b: return [(k,q) for k,q in enumerate(o)]
    return [(k+1,q) for k,q in enumerate(o)]
CR={9:[(193,.80,.955),(199,.814,1.0),(205,.82,1.02)],10:[(211,.81,1.0),(221,.876,1.0),(230,.87,.93)],11:[(234,.87,1.0),(245,.80,1.0),(256,1.02,1.05)],12:[(258,.711,.72),(262,.74,.75),(268,.778,.82),(275,.85,.875),(283,.96,.93)],13:[(285,.79,.83),(287,.835,.845),(290,.93,.87),(303,1.0,1.0),(311,1.05,1.08)],
    15:[(331,.51,.91),(338,.48,.93),(345,.485,.93)],16:[(353,.479,.826),(360,.488,.86),(368,.52,.945),(377,.667,.855),(397,.666,.847)],17:[(399,1.12,1.03),(415,1.15,1.0)],18:[(423,.765,.848),(431,.75,.835),(450,.76,.84)],21:[(469,1.15,1.0),(475,1.05,.93)],47:[(947,.165,.775),(955,.165,.777),(962,.165,.785)]}   # middle of the crater, read off the pictures
HW={47:{947:.0475,955:.0475,962:.0475},9: {193: 0.367, 205: 0.367}, 10: {211: 0.357, 221: 0.36}, 12: {258: 0.255, 262: 0.27, 268: 0.285, 275: 0.3, 283: 0.36}, 13: {285: .31, 287: .345, 290: 0.415}, 15: {331: 0.332, 338: 0.33, 345: 0.331}, 16: {353: 0.12, 360: 0.141, 377: 0.193, 397: 0.218}, 18: {423: 0.287, 431: 0.256, 450: 0.285}}   # half width of the crater in frame widths
RCR=1.40
FIRST={5:{121:4,123:4,125:4,127:3,129:2,131:1}}   # which balcony is the lowest one seen
LP={5: {121: [(0.0, 0.3333), (0.3175, 0.5556), (0.6349, 0.6825), (1.0159, 0.7333), (1.3968, 0.6984), (1.7714, 0.5873)], 125: [(0.0063, 0.0952), (0.254, 0.254), (0.6349, 0.3968), (1.0159, 0.4825), (1.3968, 0.454), (1.7714, 0.3492)], 129: [(0.3651, 0.0095), (0.7143, 0.0952), (1.0159, 0.1238), (1.2698, 0.1111), (1.6508, 0.0317)]}, 4: {110: [(0.2978, 0.1491), (0.5167, 0.3947), (0.9108, 0.5351), (1.3049, 0.4474), (1.6114, 0.2061), (1.7209, 0.0175)]}}   # lamp ring of the roof
PAR={**{},2:dict(smooth=8.),12:dict(smooth=3.),43:dict(smooth=25.),44:dict(smooth=12.),45:dict(smooth=30.),47:dict(smooth=300.),19:dict(smooth=10.),14:dict(smooth=6.),41:dict(smooth=6.),21:dict(smooth=10.),4:dict(smooth=6.),48:dict(smooth=6.),50:dict(smooth=4.)}
MC={44:{913:{0:[(0,.505),(.1,.48),(.8,.28),(.9,.25)],6:[(0,.725),(.1,.685),(.2,.64),(.75,.455),(.9,.425)]},919:{0:[(0,.44),(.1,.43),(.2,.42),(.9,.335)],6:[(0,.635),(.1,.61),(.2,.585),(.9,.475),(1,.46)]},925:{0:[(0,.355),(.1,.362),(.3,.375),(.93,.42)],6:[(0,.525),(.2,.535),(.3,.54)]}},
    45:{926:{0:[(0,.58),(.5,.525),(.95,.47)],1:[(0,.16),(.4,.133),(.7,.10),(.95,.045)]},929:{0:[(0,.462),(.5,.415),(.95,.358)]},932:{0:[(0,.46),(.25,.44),(.53,.39),(.93,.335)]}},
    4:{101:{0:[(0,.985),(.3,.963),(.45,.945),(.9,.89)],1:[(0,.757),(.15,.765),(.35,.768),(.6,.73),(.75,.705)],2:[(.05,.58),(.2,.605),(.3,.62),(.7,.565)],3:[(0,.43),(.15,.475),(.3,.51)],4:[(.05,.335),(.2,.39),(.3,.42)],7:[(.17,.02),(.3,.095),(.4,.11),(.5,.105),(.6,.075)]},
       103:{1:[(.02,.905),(.2,.925),(.4,.935),(.6,.92),(.7,.90)],2:[(.1,.75),(.2,.775),(.4,.80),(.6,.78),(.7,.755)],3:[(.05,.61),(.2,.665),(.3,.69),(.5,.695),(.6,.68)],4:[(0,.475),(.1,.53),(.2,.575),(.35,.615),(.5,.62),(.65,.59)],7:[(0,.04),(.1,.155),(.2,.26),(.3,.325),(.4,.355),(.5,.355),(.7,.26),(.8,.17),(.9,.05)]},
       105:{1:[(0,.965),(.1,.985)],2:[(.05,.785),(.2,.845),(.35,.88),(.5,.885),(.65,.865)],3:[(0,.61),(.1,.675),(.2,.73),(.3,.77),(.45,.79),(.6,.785)],4:[(0,.52),(.1,.595),(.2,.66),(.3,.695),(.45,.715),(.6,.70)],7:[(.05,.11),(.1,.19),(.2,.32),(.3,.41),(.4,.455),(.5,.47),(.6,.445),(.7,.385),(.8,.285),(.9,.155)]},
       107:{2:[(0,.77),(.1,.84),(.2,.885),(.3,.915),(.45,.925),(.6,.93)],3:[(0,.605),(.1,.695),(.2,.75),(.3,.80),(.45,.83),(.55,.83)],4:[(0,.525),(.1,.61),(.2,.68),(.3,.735),(.45,.765),(.55,.765),(.93,.64)],7:[(.05,.085),(.1,.155),(.2,.325),(.3,.44),(.4,.50),(.5,.52),(.6,.505),(.7,.45),(.8,.355),(.9,.22),(1,.04)]},
       110:{4:[(0,.50),(.1,.63),(.2,.715),(.3,.775),(.4,.80),(.9,.74),(1,.685)],3:[(0,.67),(.1,.765),(.2,.835),(.3,.88),(.4,.90)],7:[(.05,.02),(.2,.33),(.3,.44),(.4,.51),(.55,.545),(.7,.47),(.8,.39),(.9,.27),(1,.12)]},120:{4:[(0,.49),(.1,.62),(.2,.71),(.3,.77),(.9,.755),(1,.70)],7:[(.08,.04),(.2,.27),(.3,.41),(.4,.49),(.55,.54),(.7,.49),(.8,.40),(.9,.28),(1,.14)]}}}   # lines read off by eye: ring number (0 boards, 1-5 balconies, 6 floor ring, 7 roof lamps) -> points
_b=lambda **k:[(dict(TL=(-6.235,20.,11.415),TR=(6.235,20.,11.415),BL=(-6.235,20.,4.745),BR=(6.235,20.,4.745))[a],p) for a,p in k.items()]
PT={48:{963:_b(TL=(.185,.06),TR=(.955,.115),BR=(.93,.95),BL=(.145,.805)),967:_b(TL=(.18,.075),TR=(.945,.11),BR=(.93,.935),BL=(.145,.815)),971:_b(TL=(.185,.10),TR=(.945,.11),BR=(.915,.925),BL=(.145,.82)),975:_b(TL=(.18,.10),TR=(.93,.095),BR=(.925,.91),BL=(.15,.82)),979:_b(TL=(.175,.125),TR=(.915,.075),BR=(.92,.895),BL=(.155,.83)),983:_b(TL=(.175,.14),TR=(.89,.07),BR=(.91,.87),BL=(.16,.835)),987:_b(TL=(.18,.165),TR=(.875,.07),BR=(.895,.85),BL=(.17,.835)),994:_b(TL=(.19,.20),TR=(.84,.07),BR=(.88,.82),BL=(.175,.835))}}   # known world points (scoreboard corners) -> picture
MC[48]={963:{1:[(0,.585),(.97,.74)],2:[(0,.24),(.1,.255),(.975,.33)]},967:{1:[(0,.605),(.1,.61),(.975,.735)],2:[(0,.25),(.15,.28),(.975,.325)]},975:{1:[(0,.63),(.1,.635),(.97,.72)],2:[(0,.30),(.97,.32)],3:[(.03,.055),(.95,.045)]},983:{1:[(0,.685),(.4,.69),(.95,.695)],2:[(0,.38),(.45,.385),(.95,.325)],3:[(0,.167),(.95,.075)]},987:{1:[(0,.715),(.5,.69),(.96,.63)],2:[(0,.43),(.5,.38),(.93,.30)],3:[(0,.225)]},994:{1:[(0,.77),(.5,.74),(.97,.64)],2:[(0,.505),(.5,.46),(.95,.287)],3:[(0,.33),(.4,.274),(.95,.04)],4:[(0,.175),(.35,.14)]}}
MC[47]={f:{0:[(0,.73),(.3,.735),(.6,.735),(.95,.738)],1:[(0,.565),(.2,.584),(.4,.586),(.6,.574),(.72,.56)],2:[(0,.43),(.2,.462),(.4,.47),(.6,.452),(.73,.425)],3:[(0,.30),(.2,.345),(.4,.36),(.6,.34),(.73,.31)],4:[(0,.205),(.2,.25),(.4,.265),(.6,.24),(.75,.195)]} for f in(947,955,962)}
MC[3]={79:{0:[(.03,.865),(.12,.855),(.22,.845)],1:[(.03,.385),(.1,.383),(.2,.37)]},84:{0:[(.02,.86),(.12,.85),(.2,.845)],1:[(.05,.415),(.12,.41),(.2,.405)]},90:{0:[(.03,.888),(.12,.882),(.19,.875)],1:[(.03,.452),(.12,.455),(.17,.455)],2:[(.03,.088),(.13,.105),(.27,.125)]},
95:{0:[(.05,.93),(.13,.925),(.19,.925)],1:[(.03,.50),(.12,.507),(.18,.515)],2:[(.04,.145),(.13,.17),(.24,.205)]},98:{1:[(.02,.73),(.06,.735)],2:[(.04,.18),(.12,.215)]},99:{1:[(.02,.755)],2:[(.01,.235)]}}
MC[1]={2:{0:[(.30,.66),(.414,.629),(.529,.607),(.643,.60),(.786,.614),(.843,.629),(.957,.66)],1:[(.029,.603),(.171,.564),(.357,.536),(.571,.51),(.786,.486),(.971,.486)],2:[(.029,.464),(.214,.457),(.386,.443),(.557,.429),(.786,.379),(.971,.307)],7:[(.214,.136),(.4,.179),(.571,.164),(.7,.107)]},
8:{0:[(.216,.638),(.352,.605),(.5,.584),(.6,.58),(.685,.584),(.784,.596),(.858,.611),(.969,.651)],1:[(.0185,.531),(.191,.506),(.377,.485),(.549,.469),(.784,.451),(.957,.444)],2:[(.031,.389),(.253,.389),(.377,.383),(.549,.364),(.784,.315),(.969,.259)],7:[(.253,.056),(.4,.068),(.56,.043)]},
13:{0:[(.02,.565),(.2,.545),(.38,.525),(.47,.52),(.72,.53),(.88,.555),(.97,.57)],1:[(.05,.40),(.2,.395),(.4,.385),(.52,.38),(.85,.345),(.95,.335)],2:[(.05,.235),(.2,.255),(.35,.255),(.5,.24),(.9,.175)]},
15:{0:[(.03,.51),(.13,.505),(.22,.493),(.33,.49),(.43,.487),(.72,.505),(.78,.51),(.94,.54)],1:[(.05,.32),(.2,.32),(.35,.32),(.5,.315),(.93,.27)],2:[(.05,.145),(.2,.165),(.35,.165),(.5,.155)]},
18:{0:[(.05,.515),(.2,.52),(.33,.53),(.46,.545),(.78,.575),(.86,.585),(.95,.595)],1:[(.1,.30),(.3,.32),(.37,.325)],2:[(.2,.12),(.3,.15),(.4,.165)]},
20:{0:[(.02,.605),(.1,.61),(.18,.615),(.33,.63),(.42,.645),(.7,.685),(.8,.70),(.9,.72)],1:[(.05,.38),(.2,.40),(.3,.415),(.88,.41)],2:[(.1,.17),(.2,.195)]},
22:{0:[(.02,.685),(.12,.70),(.24,.715),(.37,.74),(.62,.775),(.70,.785),(.80,.80),(.95,.825)],1:[(.03,.45),(.12,.465),(.2,.475),(.45,.50)],2:[(.05,.215),(.15,.25)]},
25:{0:[(.01,.84),(.2,.87),(.34,.885),(.73,.935),(.83,.945),(.95,.96)],1:[(.05,.565),(.15,.585),(.25,.60),(.35,.605)],2:[(.05,.325),(.13,.345)]},
30:{0:[(.02,.91),(.1,.915),(.2,.925),(.35,.94),(.65,.965),(.75,.975),(.9,.985)],1:[(.05,.61),(.2,.635),(.35,.64)],2:[(.03,.355),(.1,.38)]},
36:{0:[(.02,.965),(.1,.96),(.2,.96),(.3,.955),(.64,.965),(.73,.97),(.95,.97)],1:[(.02,.625),(.12,.65),(.2,.652),(.36,.645)],2:[(.03,.38),(.1,.40)]},
42:{0:[(.03,.995),(.15,.985),(.28,.97),(.35,.96),(.6,.945),(.7,.93),(.78,.925),(.88,.92),(.97,.90)],1:[(.03,.695),(.15,.685),(.25,.67),(.56,.615)],2:[(.03,.45),(.12,.45)]},
48:{0:[(.1,.98),(.18,.965),(.28,.95),(.35,.94),(.6,.885),(.68,.875),(.74,.865),(.83,.845),(.97,.80)],1:[(.05,.70),(.12,.69),(.2,.675),(.37,.645),(.58,.585),(.75,.51)],2:[(.03,.475),(.1,.465),(.2,.445)]},
52:{0:[(.03,.94),(.1,.93),(.22,.92),(.35,.91),(.53,.885),(.69,.865),(.83,.85),(.95,.835)],1:[(.03,.70),(.1,.69),(.2,.68),(.35,.655),(.6,.605),(.68,.585),(.78,.56),(.9,.525)],2:[(.05,.505),(.13,.50),(.22,.495)]},
54:{0:[(.03,.86),(.12,.865),(.25,.865),(.42,.86),(.6,.85),(.7,.845),(.92,.84)],1:[(.05,.635),(.2,.655),(.35,.655),(.65,.635),(.75,.62),(.85,.60),(.97,.575)],2:[(.05,.475),(.12,.495)]},
56:{0:[(.02,.76),(.13,.77),(.24,.775),(.32,.78),(.48,.80),(.6,.805),(.77,.82),(.93,.835)],1:[(.02,.565),(.35,.61),(.6,.615),(.67,.61),(.8,.585),(.9,.57)]},
58:{0:[(.02,.64),(.1,.655),(.2,.675),(.28,.69),(.37,.705),(.58,.735),(.7,.755),(.87,.785),(.97,.80)],1:[(.05,.46),(.1,.475),(.35,.54),(.43,.555),(.8,.555),(.9,.54),(.97,.53)]},
60:{0:[(.02,.805),(.15,.80),(.28,.795),(.4,.785),(.5,.775),(.62,.765),(.7,.765),(.92,.75)],1:[(.03,.545),(.1,.55)],2:[(.03,.325),(.1,.345),(.17,.35)]}}
MC[46]={933:{0:[(.05,.783),(.5,.722),(.95,.663)],1:[(.05,.447),(.3,.433),(.55,.405),(.83,.36),(.95,.337)],2:[(.05,.165),(.3,.176),(.5,.166),(.85,.122)]},936:{0:[(.05,.788),(.53,.724),(.95,.67)],1:[(.05,.452),(.3,.438),(.55,.41),(.85,.363)],2:[(.05,.168),(.3,.18),(.5,.17),(.85,.125)]},
    939:{0:[(.1,.775),(.5,.73),(.95,.675)],1:[(.05,.44),(.2,.44),(.42,.433),(.8,.373),(.95,.345)],2:[(.05,.165),(.2,.17),(.35,.17),(.8,.11),(.95,.08)],6:[(.3,.812),(.5,.793),(.95,.757)]},941:{0:[(.03,.703),(.45,.692),(.83,.678)],6:[(.1,.79),(.5,.785),(.95,.768)]},
    943:{0:[(.1,.635),(.27,.64),(.72,.635),(.95,.63)],1:[(.05,.285),(.2,.30),(.42,.31),(.8,.30),(.95,.285)],6:[(.05,.73),(.3,.735),(.6,.73),(.95,.725)]},946:{0:[(.05,.565),(.2,.58),(.45,.59),(.6,.60),(.8,.615),(.97,.63)],1:[(.05,.255),(.2,.28),(.35,.30),(.6,.31),(.85,.31),(.95,.305)],6:[(.05,.675),(.3,.69),(.6,.70),(.95,.715)]}}
MC[43]={897:{0:[(0,.36),(.25,.325),(.6,.262),(.95,.194)],6:[(0,.61),(.2,.55),(.6,.46),(.95,.393)]},903:{0:[(0,.37),(.28,.366),(.6,.357),(.95,.347)],6:[(0,.595),(.25,.567),(.7,.54),(.95,.53)]},909:{0:[(0,.41),(.3,.415),(.55,.43),(.72,.445),(.95,.467)],1:[(.2,.045),(.5,.07),(.9,.073)],6:[(0,.61),(.2,.61),(.7,.625),(.95,.638)]},912:{0:[(0,.42),(.3,.437),(.7,.475),(.95,.50)],1:[(.25,.058),(.55,.093),(.9,.108)],6:[(0,.613),(.2,.62),(.7,.645),(.95,.665)]}}
ONE=dict(R=11.0)
def fit2(O,init,S=None,free=True,it=900,smooth=0,pri=1.,keep=None,fr=()):
    """O: per frame (labelled curves, heads, feet, floor ring). Unknown: camera of every frame and (free) the bowl"""
    F=len(O); S=S or dict(SET0,Rz=11.); Rb,hb,q1,q2,Rz=[tt(x).clone().requires_grad_(free) for x in(S['Rb'],S['hb'],[S['R'][0],S['R'][1]-S['R'][0],0.],[S['z'][0],S['z'][1]-S['z'][0],0.],S['Rz'])]; K5=torch.arange(5.); law=lambda q:q[0]+q[1]*K5+q[2]*K5*K5
    Rk,zk=tt(S['R']),tt(S['z']); eye,el,ro,lt=[tt(init[k]).clone() for k in('eye','el','ro','lt')]; az=tt(init['az']); lt0=lt.clone(); e0=eye.clone(); elk,rok=el.clone(),ro.clone(); lamp_={ff for n in([init['n']] if 'n' in init else []) for ff in LP.get(n,{})}; blind=tt([0. if init.get('n') in MC or (o[0] or o[3] or (len(fr) and fr[i] in lamp_)) else 1. for i,o in enumerate(O)])
    for i,(L_,_,_,g) in enumerate(O):
        if L_:
            k,q=L_[0]; ro[i]=float(np.arctan(np.mean([z['c'][1] for _,z in L_]))); el[i]=math.atan((.5-q['c'][0])*2*math.exp(lt[i]))+(.03 if k==0 else -.15)
        elif g: ro[i]=float(np.arctan(g[1])); el[i]=math.atan((.5-g[0])*2*math.exp(lt[i]))+.08
    if keep is not None: el,ro=tt(keep[0]).clone(),tt(keep[1]).clone()
    [x.requires_grad_(True) for x in(eye,el,ro,lt)]; pw=[(fr.index(f),*X_,*x_) for f,L_ in PT.get(init.get('n'),{}).items() if len(fr) and f in fr for X_,x_ in L_]; pw=tt(pw if pw else np.zeros((0,6))); ipw=pw[:,0].long(); az0=az.clone(); az=az.clone().requires_grad_(len(pw)>0)
    pt=[(i,k,x+.889,q['c'][0]+q['c'][1]*x+q['c'][2]*x*x,1/len(L_)) for i,(L_,_,_,_) in enumerate(O) for k,q in L_ if k<=5 for x in XS]+[(i,6,x+.889,g[0]+g[1]*x+g[2]*x*x,1.) for i,(_,_,_,g) in enumerate(O) if g for x in XS]+[(i,7,x,y,.8) for i,(n,f) in enumerate([(init['n'],f) for f in fr] if 'n' in init else init.get('T',[])) for ff,V_ in LP.get(n,{}).items() if n not in MC and (abs(ff-f)<=1 and ff%2==f%2 or ff==f) for x,y in V_]+[(i,k_,x*16/9,y,9/len(P_)) for i,(n_,f) in enumerate([(init['n'],f) for f in fr] if 'n' in init else init.get('T',[])) for k_,P_ in MC.get(n_,{}).get(f,{}).items() for x,y in P_]; Rl=tt(S.get('Rl',24.)).clone().requires_grad_('lamp' in init); zl=tt(S.get('zl',33.)).clone().requires_grad_('lamp' in init); pt=tt(pt if pt else np.zeros((0,5))); ii,kk=pt[:,0].long(),pt[:,1].long()
    fs=[(i,HR[a],o[1][a][2],*o[2][a]) for i,o in enumerate(O) for a in o[2] if a in o[1]]; fs=tt(fs if fs else np.zeros((0,6))); if_=fs[:,0].long()
    cr=[(int(np.argmin([abs(f-x) for x in fr])),*c) for f,*c in CR.get(init.get('n'),[])] if len(fr) else [(i,*c) for i,(n,f) in enumerate(init.get('T',[])) for ff,*c in CR.get(n,[]) if abs(ff-f)<=1]; cr=tt(cr if cr else np.zeros((0,3))); ic=cr[:,0].long(); hw=[(int(np.argmin([abs(f-x) for x in fr])),w) for f,w in HW.get(init.get('n'),{}).items()] if len(fr) else [(i,w) for i,(n,f) in enumerate(init.get('T',[])) for ff,w in HW.get(n,{}).items() if abs(ff-f)<=1]; hw=tt(hw if hw else np.zeros((0,2))); iw=hw[:,0].long()
    opt=torch.optim.Adam([dict(params=[eye],lr=.04),dict(params=[el,ro],lr=.005),dict(params=[lt],lr=.005)]+([dict(params=[az],lr=.005)] if len(pw) else [])+([dict(params=[Rb,hb,q1,q2,Rz],lr=.03)] if free else [])+([dict(params=[Rl,zl],lr=.05)] if 'lamp' in init else [])); rob=lambda x,s:(torch.sqrt(1+(x/s)**2)-1)
    for k in range(it):
        opt.zero_grad(); Rk,zk=(law(q1),law(q2)) if free else (Rk,zk); t=torch.exp(lt); X,Y=rings((eye,az,el,ro,t),torch.cat([Rb[None],Rk,Rz[None],Rl[None]]),torch.cat([hb[None]/2,zk,Rz[None]*0,zl[None]])); e=interp(pt[:,2],X[ii,kk],Y[ii,kk])-pt[:,3]; L=(rob(e,.004)*pt[:,4]).sum()*1.5+(torch.relu(18-Rl)**2+torch.relu(zl-45)**2)*.5
        d,r,u=basis(az,el,ro)
        if len(fs):   # the lowest foot stands on the floor; how far away it is follows from the size of the head
            tf=t[if_]; h=fs[:,1]/fs[:,2]; zc=h/(2*tf); w=eye[if_]+d[if_]*zc[:,None]+r[if_]*((fs[:,3]-.5*A)*h)[:,None]-u[if_]*((fs[:,4]-.5)*h)[:,None]; L=L+(rob(w[:,2]-.08,.08)*fs[:,5]).sum()*2.0*pri
        if len(cr):
            q=-eye[ic]; zc=(q*d[ic]).sum(-1).clamp(min=.5); h=2*zc*t[ic]; L=L+(rob(.5*A+(q*r[ic]).sum(-1)/h-cr[:,1]*A,.05)+rob(.5-(q*u[ic]).sum(-1)/h-cr[:,2],.03)).sum()*30*pri
        if len(pw): q=pw[:,1:4]-eye[ipw]; zc=(q*d[ipw]).sum(-1).clamp(min=.5); h=2*zc*t[ipw]; L=L+(rob(.5*A+(q*r[ipw]).sum(-1)/h-pw[:,4]*A,.006)+rob(.5-(q*u[ipw]).sum(-1)/h-pw[:,5],.006)).sum()*8+((az[2:]-2*az[1:-1]+az[:-2])**2).sum()*600
        if len(hw): zc=(-eye[iw]*d[iw]).sum(-1).clamp(min=.5); L=L+rob(torch.log(RCR/(2*zc*t[iw])*9/16/hw[:,1]),.08).sum()*12*pri
        L=L+((lt-lt0)**2).sum()*8*pri+((eye-e0)**2*torch.tensor([.004,.004,.02])).sum()*pri+(torch.relu(eye[:,:2].norm(dim=-1)-17)**2).sum()*2+(torch.relu(.17-eye[:,2])**2).sum()*4000
        L=L+(blind*((el-elk)**2+(ro-rok)**2+4*(lt-lt0)**2)).sum()*60+(blind[:,None]*(eye-e0)**2).sum()*.05
        for g_ in init.get('tie',[]): L=L+((eye[g_]-eye[g_].mean(0))**2).sum()*300+((lt[g_]-lt[g_].mean())**2).sum()*init.get('tl',0)
        if free: L=L+(torch.relu(1.5-(Rk[1:]-Rk[:-1]))**2).sum()+(torch.relu(2-(zk[1:]-zk[:-1]))**2).sum()+(Rb-22)**2*.02+(hb-1.1)**2*4+(q1[2]**2+q2[2]**2)*4
        if smooth and F>2: a=lambda x:((x[2:]-2*x[1:-1]+x[:-2])**2).sum(); L=L+smooth*(a(eye)*6+a(el)*600+a(ro)*600+a(lt)*500+((eye[1:]-eye[:-1])**2).sum()*.05)
        L.backward(); opt.step()
        if k==int(it*.7): [g.__setitem__('lr',g['lr']*.2) for g in opt.param_groups]
    e=e.detach().abs().numpy()*1080; er=[{int(k):round(float(np.median(e[(ii.numpy()==i)&(kk.numpy()==k)])),1) for k in np.unique(kk.numpy()[ii.numpy()==i])} for i in range(F)]; rd=lambda x:[round(float(v),2) for v in x.detach()]
    return dict(eye=eye.detach().numpy(),el=el.detach().numpy(),ro=ro.detach().numpy(),lt=lt.detach().numpy(),az=az.detach().numpy()),dict(Rb=round(Rb.item(),2),hb=round(hb.item(),2),R=rd(Rk),z=rd(zk),Rz=round(Rz.item(),2),Rl=round(Rl.item(),2),zl=round(zl.item(),2)),er
Z_={}; init_={}
def obs2(n,f,D):
    """curves, head sizes, lowest foot (or the lowest knee plus a shin when the feet are out of the picture), floor ring"""
    P,h,ft=obs(n,f,D); pf=f'{PO}/p_{n:02d}.json'; kp=json.load(open(pf)) if os.path.exists(pf) else {}; feet={}
    for a in('hero','rival'):
        k=kp.get(a,{}).get(str(f))
        if not k or a not in h: continue
        k=np.array(k); an=[k[i] for i in(15,16) if k[i,2]>.6 and k[i,1]<1050]
        if an: b=max(an,key=lambda z:z[1]); feet[a]=[b[0]/1080,b[1]/1080,1.]
        else:
            kn=[k[i] for i in(13,14) if k[i,2]>.6 and k[i,1]<1065]
            if kn: b=max(kn,key=lambda z:z[1]); feet[a]=[b[0]/1080,b[1]/1080+dict(hero=2.39,rival=2.16)[a]*.93*h[a][2],.5]
    if n not in Z_: q=f'{PO}/z_{n:02d}.json'; Z_[n]=json.load(open(q)) if os.path.exists(q) else {}
    g=Z_[n].get(str(f)); g=g[:3] if g and g[2]>-.005 and g[3]>=10 else None
    q=label(curves(P)[0])
    if n in MC:   # only the hand-read lines
        m=MC[n].get(f,{}); k=min((k for k in m if k<6),default=None); q=[]; g=None
        if k is not None: X_=np.array(m[k]); init_[(n,f)]=(k,np.polyfit(X_[:,0]*16/9-.889,X_[:,1],1))
    f1=FIRST.get(n,{}).get(f)
    if f1: q=[(f1+k,z) for k,(_,z) in enumerate(q)]
    if n==2 and f>62: q=[(k+(1 if q[0][0]==0 else 0),z) for k,z in q]   # the bus hides the boards here
    return q,h,feet,g
def names(O,c,S):
    """names of the curves again, now by the nearest ring of the solved cameras"""
    with torch.no_grad(): X,Y=rings((tt(c['eye']),tt(c['az']),tt(c['el']),tt(c['ro']),torch.exp(tt(c['lt']))),tt([S['Rb']]+S['R']),tt([S['hb']/2]+S['z']))
    O2=[]
    for i,(L_,h,ft,g) in enumerate(O):
        q=[]
        for k,z in L_:
            e=[float(np.median(np.abs(np.interp(XS+.889,X[i,j].numpy(),Y[i,j].numpy())-(z['c'][0]+z['c'][1]*XS+z['c'][2]*XS**2)))) for j in range(6)]; j=int(np.argmin(e))
            if e[j]<.045 and j not in[a for a,_ in q] and not(j==0 and z['tier']>.12): q.append((j,z))
        O2.append((q,h,ft,g))
    return O2
if __name__=='__main__' and sys.argv[1]=='set':
    D=load(range(1,49)); T=[(9,193),(9,205),(10,221),(10,231),(11,245),(16,361),(16,377),(16,395),(18,431),(18,445),(7,171),(8,185),(15,338),(17,408),(13,291),(13,303)]
    T=[(n,f if f in D[n] else f+1) for n,f in T]; O=[obs2(n,f,D) for n,f in T]; I=dict(start(T),T=T); S0=dict(Rb=25.48,hb=1.1,R=[29.82,34.13,38.49,42.9,47.36],z=[5.81,11.44,16.97,22.37,27.66],Rz=11.); c,_,er=fit2(O,I,S0,free=False,it=1200)
    for _ in range(2): O=names(O,c,S0); c,S0,er=fit2(O,dict(I,eye=c['eye'],lt=c['lt']),S0,it=1300,keep=(c['el'],c['ro']))
    S=S0; print(S); json.dump(S,open('blend/arena_set.json','w'))
    for i,(n,f) in enumerate(T): print(n,f,'px',er[i],'el %.1f roll %.1f fov %.1f eye'%(math.degrees(c['el'][i]),math.degrees(c['ro'][i]),2*math.degrees(math.atan(math.exp(c['lt'][i])))),c['eye'][i].round(2),'feet',O[i][2].keys())
if __name__=='__main__' and sys.argv[1]=='cam':
    S=json.load(open('blend/arena_set.json')); sh=list(map(int,sys.argv[2:])); D=load(sh); os.makedirs('blend/cam',exist_ok=True)
    for n in sh: D.setdefault(n,{})
    for n in sh:
        fn=f'blend/cam/k_{n:02d}.json'; os.path.exists(fn) and os.remove(fn); K0=json.load(open(f'render/dump0/d_{n:02d}.json'))['cam']; T=[(n,f) for f in sorted({*D[n],*MC.get(n,{})} if n!=4 else MC[n]) if str(f) in K0]; O=[obs2(n,f,D) for _,f in T]; I=dict(start(T),n=n); I['az']=[0.]*len(T) if n in PT else I['az']; I['eye']=[[0,-2,5.]]*len(T) if n in PT else I['eye']; I['lt']=[math.log(.35)]*len(T) if n in PT else I['lt']; fr=[f for _,f in T]; m=np.mean([len(o[0])+bool(o[3]) for o in O])
        if n in MC:   # start angles from the hand-read lines
            m=9; X_=[f for f in fr if (n,f) in init_]; t_=np.exp(np.array(I['lt'])); el_=[math.atan((.5-init_[(n,f)][1][1])*2*t_[fr.index(f)])+(.03 if init_[(n,f)][0]==0 else -.15*init_[(n,f)][0]) for f in X_]; I['keep']=(np.interp(fr,X_,el_),np.interp(fr,X_,[math.atan(init_[(n,f)][1][0]) for f in X_]))
        if m<.4: print(n,'nothing to hold on to - keyed camera stays',flush=True); continue
        pa=PAR.get(n,{}); sm_=pa.get('smooth',1.); c,_,er=fit2(O,I,S,free=False,it=600,smooth=sm_,fr=fr,keep=I.get('keep'))
        O2=O if n in(2,5) or n in MC else names(O,c,S)
        c,_,er=fit2(O2,dict(I,eye=c['eye'],lt=c['lt'],az=c['az']),S,free=False,it=2200 if n in PT else 800,smooth=sm_,keep=(c['el'],c['ro']),fr=fr); v=[x for e in er for x in e.values()]; ok=np.median(v)<9
        print(n,'' if ok else 'BAD -> keyed','lines/frame %.1f'%m,'px med %.1f p90 %.1f'%(np.median(v),np.percentile(v,90)),'el',np.degrees(c['el'][[0,-1]]).round(1),'roll',np.degrees(c['ro'][[0,-1]]).round(1),'fov',np.degrees(2*np.arctan(np.exp(c['lt'][[0,-1]]))).round(1),'eye',c['eye'][0].round(2),c['eye'][-1].round(2),flush=True)
        if ok: json.dump({str(f):dict(eye=[round(float(x),4) for x in c['eye'][i]],az=round(float(c['az'][i]),5),el=round(float(c['el'][i]),5),ro=round(float(c['ro'][i]),5),lt=round(float(c['lt'][i]),5)) for i,(_,f) in enumerate(T)},open(fn,'w'))
if __name__=='__main__' and sys.argv[1]=='still':   # one good frame, the others keep it; tilt follows the measured lines
    n,f0=int(sys.argv[2]),int(sys.argv[3]); S=json.load(open('blend/arena_set.json')); D=load([n]); c,_,er=fit2([obs2(n,f0,D)],dict(start([(n,f0)]),n=n),S,free=False,it=1500,fr=[f0]); print(n,f0,er,'el %.1f fov %.1f'%(math.degrees(c['el'][0]),2*math.degrees(math.atan(math.exp(c['lt'][0])))),c['eye'][0].round(2)); o={}
    for f in sorted(D[n]):
        q=[z['c'][1] for z in curves(np.array(D[n][f],float))[0]]; ro=float(np.arctan(np.median(q[1:] if len(q)>1 else q))) if q else 0
        o[f]=ro
    from scipy.ndimage import median_filter,gaussian_filter1d
    X=sorted(o); R=gaussian_filter1d(median_filter([o[x] for x in X],3,mode='nearest'),1.,mode='nearest'); json.dump({str(f):dict(eye=[round(float(x),4) for x in c['eye'][0]],az=round(float(c['az'][0]),5),el=round(float(c['el'][0]),5),ro=round(float(r),5),lt=round(float(c['lt'][0]),5)) for f,r in zip(X,R)},open(f'blend/cam/k_{n:02d}.json','w')); print(np.degrees(R).round(1))

if __name__=='__main__' and sys.argv[1]=='lamp':   # roof lamps: ring size and height from shot 4 (camera on a tripod) and shot 5
    S=json.load(open('blend/arena_set.json')); D=load([4,5]); T=[(4,f) for f in MC[4]]+[(5,125),(5,127),(5,129),(5,131),(5,133)]; O=[obs2(n,f,D) for n,f in T]; I=dict(start(T),T=T,lamp=1,tie=[list(range(len(MC[4])))],tl=60)
    for i,(n,f) in enumerate(T):
        if n==4: k,q=init_[(n,f)]; I['eye'][i]=[0,-3,1.]; I['lt'][i]=math.log(.55); I['ro'][i]=math.atan(q[0])*.5
    kp=(np.array([-.3-.1*i if T[i][0]==4 else I['el'][i] for i in range(len(T))]),np.array([0. if T[i][0]==4 else I['ro'][i] for i in range(len(T))])); I['lt']=np.array(I['lt'])
    best=None
    for ey in((0,-3,1.),(0,-10,.6)):
        for i,(n,f) in enumerate(T):
            if n==4: I['eye'][i]=list(ey)
        c,S2,er=fit2(O,I,S,free=False,it=2500,keep=kp); q=np.mean([v for e in er for v in e.values()]); print(ey,'mean px %.2f'%q,S2['Rl'],S2['zl'],flush=True)
        if best is None or q<best[0]: best=(q,c,S2,er)
    q,c,S2,er=best
    for i,(n,f) in enumerate(T): print(n,f,er[i],'el %.1f ro %.1f fov %.1f'%(math.degrees(c['el'][i]),math.degrees(c['ro'][i]),2*math.degrees(math.atan(math.exp(c['lt'][i])))),c['eye'][i].round(2))
    S['Rl'],S['zl']=S2['Rl'],S2['zl']; print(S); json.dump(S,open('blend/arena_set.json','w')); json.dump({str(f):dict(eye=[round(float(x),4) for x in c['eye'][i]],az=round(float(c['az'][i]),5),el=round(float(c['el'][i]),5),ro=round(float(c['ro'][i]),5),lt=round(float(c['lt'][i]),5)) for i,(n,f) in enumerate(T) if n==4},open('blend/cam/k_04.json','w'))
