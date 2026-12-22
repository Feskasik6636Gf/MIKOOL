"""Arena shots: tiers and LED boards of the reference -> size of the bowl and the camera of every frame.
python3 scripts/11_arena_cam.py points shots... | set | cam shots..."""
import sys,json,os,cv2,numpy as np,math
PO='analysis/pose'; HR=dict(hero=.205*.74,rival=.205*.78*1.27)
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
PH=torch.linspace(-80,80,41)*math.pi/180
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
    b=o[0]['tier']<.12 and (len(o)==1 and o[0]['thick']>24 or len(o)>1 and o[0]['thick']>1.6*o[1]['thick']); return [(k if b else None if False else k+1,q) for k,q in enumerate(o)]
CR={9:[(193,.80,.955),(199,.814,1.0),(205,.82,1.02)],10:[(211,.81,1.0),(221,.876,1.0),(230,.87,.93)],11:[(234,.87,1.0),(245,.80,1.0),(256,1.02,1.05)],12:[(258,.711,.72),(262,.74,.75),(268,.778,.82),(275,.85,.875),(283,.96,.93)],13:[(290,.93,.87),(303,1.0,1.0),(311,1.05,1.08)],
    15:[(331,.51,.91),(338,.48,.93),(345,.485,.93)],16:[(353,.479,.826),(360,.488,.86),(368,.52,.945),(377,.667,.855),(397,.666,.847)],17:[(399,1.12,1.03),(415,1.15,1.0)],18:[(423,.765,.848),(431,.75,.835),(450,.76,.84)],21:[(469,1.15,1.0),(475,1.05,.93)]}   # middle of the crater, read off the pictures
HW={9: {193: 0.367, 205: 0.367}, 10: {211: 0.357, 221: 0.36}, 12: {258: 0.255, 262: 0.27, 268: 0.285, 275: 0.3, 283: 0.36}, 13: {290: 0.415}, 15: {331: 0.332, 338: 0.33, 345: 0.331}, 16: {353: 0.12, 360: 0.141, 377: 0.193, 397: 0.218}, 18: {423: 0.287, 431: 0.256, 450: 0.285}}   # half width of the crater in frame widths
RCR=1.40
PAR={2:dict(smooth=8.),12:dict(smooth=3.)}
ONE=dict(R=11.0)
def fit2(O,init,S=None,free=True,it=900,smooth=0,pri=1.,keep=None,fr=()):
    """O: per frame (labelled curves, heads, feet, floor ring). Unknown: camera of every frame and (free) the bowl"""
    F=len(O); S=S or dict(SET0,Rz=11.); Rb,hb,q1,q2,Rz=[tt(x).clone().requires_grad_(free) for x in(S['Rb'],S['hb'],[S['R'][0],S['R'][1]-S['R'][0],0.],[S['z'][0],S['z'][1]-S['z'][0],0.],S['Rz'])]; K5=torch.arange(5.); law=lambda q:q[0]+q[1]*K5+q[2]*K5*K5
    Rk,zk=tt(S['R']),tt(S['z']); eye,el,ro,lt=[tt(init[k]).clone() for k in('eye','el','ro','lt')]; az=tt(init['az']); lt0=lt.clone(); e0=eye.clone(); elk,rok=el.clone(),ro.clone(); blind=tt([0. if (o[0] or o[3]) else 1. for o in O])
    for i,(L_,_,_,g) in enumerate(O):
        if L_:
            k,q=L_[0]; ro[i]=float(np.arctan(np.mean([z['c'][1] for _,z in L_]))); el[i]=math.atan((.5-q['c'][0])*2*math.exp(lt[i]))+(.03 if k==0 else -.15)
        elif g: ro[i]=float(np.arctan(g[1])); el[i]=math.atan((.5-g[0])*2*math.exp(lt[i]))+.08
    if keep is not None: el,ro=tt(keep[0]).clone(),tt(keep[1]).clone()
    [x.requires_grad_(True) for x in(eye,el,ro,lt)]
    pt=[(i,k,x+.889,q['c'][0]+q['c'][1]*x+q['c'][2]*x*x,1/len(L_)) for i,(L_,_,_,_) in enumerate(O) for k,q in L_ if k<=5 for x in XS]+[(i,6,x+.889,g[0]+g[1]*x+g[2]*x*x,1.) for i,(_,_,_,g) in enumerate(O) if g for x in XS]; pt=tt(pt if pt else np.zeros((0,5))); ii,kk=pt[:,0].long(),pt[:,1].long()
    fs=[(i,HR[a],o[1][a][2],*o[2][a]) for i,o in enumerate(O) for a in o[2] if a in o[1]]; fs=tt(fs if fs else np.zeros((0,6))); if_=fs[:,0].long()
    cr=[(int(np.argmin([abs(f-x) for x in fr])),*c) for f,*c in CR.get(init.get('n'),[])] if len(fr) else [(i,*c) for i,(n,f) in enumerate(init.get('T',[])) for ff,*c in CR.get(n,[]) if abs(ff-f)<=1]; cr=tt(cr if cr else np.zeros((0,3))); ic=cr[:,0].long(); hw=[(int(np.argmin([abs(f-x) for x in fr])),w) for f,w in HW.get(init.get('n'),{}).items()] if len(fr) else [(i,w) for i,(n,f) in enumerate(init.get('T',[])) for ff,w in HW.get(n,{}).items() if abs(ff-f)<=1]; hw=tt(hw if hw else np.zeros((0,2))); iw=hw[:,0].long()
    opt=torch.optim.Adam([dict(params=[eye],lr=.04),dict(params=[el,ro],lr=.005),dict(params=[lt],lr=.005)]+([dict(params=[Rb,hb,q1,q2,Rz],lr=.03)] if free else [])); rob=lambda x,s:(torch.sqrt(1+(x/s)**2)-1)
    for k in range(it):
        opt.zero_grad(); Rk,zk=(law(q1),law(q2)) if free else (Rk,zk); t=torch.exp(lt); X,Y=rings((eye,az,el,ro,t),torch.cat([Rb[None],Rk,Rz[None]]),torch.cat([hb[None]/2,zk,Rz[None]*0])); e=interp(pt[:,2],X[ii,kk],Y[ii,kk])-pt[:,3]; L=(rob(e,.004)*pt[:,4]).sum()*1.5
        d,r,u=basis(az,el,ro)
        if len(fs):   # the lowest foot stands on the floor; how far away it is follows from the size of the head
            tf=t[if_]; h=fs[:,1]/fs[:,2]; zc=h/(2*tf); w=eye[if_]+d[if_]*zc[:,None]+r[if_]*((fs[:,3]-.5*A)*h)[:,None]-u[if_]*((fs[:,4]-.5)*h)[:,None]; L=L+(rob(w[:,2]-.08,.08)*fs[:,5]).sum()*2.0*pri
        if len(cr):
            q=-eye[ic]; zc=(q*d[ic]).sum(-1).clamp(min=.5); h=2*zc*t[ic]; L=L+(rob(.5*A+(q*r[ic]).sum(-1)/h-cr[:,1]*A,.05)+rob(.5-(q*u[ic]).sum(-1)/h-cr[:,2],.03)).sum()*30*pri
        if len(hw): zc=(-eye[iw]*d[iw]).sum(-1).clamp(min=.5); L=L+rob(torch.log(RCR/(2*zc*t[iw])*9/16/hw[:,1]),.08).sum()*12*pri
        L=L+((lt-lt0)**2).sum()*8*pri+((eye-e0)**2*torch.tensor([.004,.004,.02])).sum()*pri+(torch.relu(eye[:,:2].norm(dim=-1)-17)**2).sum()*2+(torch.relu(.17-eye[:,2])**2).sum()*4000
        L=L+(blind*((el-elk)**2+(ro-rok)**2+4*(lt-lt0)**2)).sum()*60+(blind[:,None]*(eye-e0)**2).sum()*.05
        if free: L=L+(torch.relu(1.5-(Rk[1:]-Rk[:-1]))**2).sum()+(torch.relu(2-(zk[1:]-zk[:-1]))**2).sum()+(Rb-22)**2*.02+(hb-1.1)**2*4+(q1[2]**2+q2[2]**2)*4
        if smooth and F>2: a=lambda x:((x[2:]-2*x[1:-1]+x[:-2])**2).sum(); L=L+smooth*(a(eye)*6+a(el)*600+a(ro)*600+a(lt)*500+((eye[1:]-eye[:-1])**2).sum()*.05)
        L.backward(); opt.step()
        if k==int(it*.7): [g.__setitem__('lr',g['lr']*.2) for g in opt.param_groups]
    e=e.detach().abs().numpy()*1080; er=[{int(k):round(float(np.median(e[(ii.numpy()==i)&(kk.numpy()==k)])),1) for k in np.unique(kk.numpy()[ii.numpy()==i])} for i in range(F)]; rd=lambda x:[round(float(v),2) for v in x.detach()]
    return dict(eye=eye.detach().numpy(),el=el.detach().numpy(),ro=ro.detach().numpy(),lt=lt.detach().numpy(),az=np.array(init['az'])),dict(Rb=round(Rb.item(),2),hb=round(hb.item(),2),R=rd(Rk),z=rd(zk),Rz=round(Rz.item(),2)),er
Z_={}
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
    for n in sh:
        fn=f'blend/cam/k_{n:02d}.json'; os.path.exists(fn) and os.remove(fn); K0=json.load(open(f'render/dump0/d_{n:02d}.json'))['cam']; T=[(n,f) for f in sorted(D[n]) if str(f) in K0]; O=[obs2(n,f,D) for _,f in T]; I=dict(start(T),n=n); fr=[f for _,f in T]; m=np.mean([len(o[0])+bool(o[3]) for o in O])
        if m<.4: print(n,'nothing to hold on to - keyed camera stays',flush=True); continue
        pa=PAR.get(n,{}); sm_=pa.get('smooth',1.); c,_,er=fit2(O,I,S,free=False,it=600,smooth=sm_,fr=fr)
        O2=O if n==2 else names(O,c,S)
        c,_,er=fit2(O2,dict(I,eye=c['eye'],lt=c['lt']),S,free=False,it=800,smooth=sm_,keep=(c['el'],c['ro']),fr=fr); v=[x for e in er for x in e.values()]; ok=np.median(v)<9
        print(n,'' if ok else 'BAD -> keyed','lines/frame %.1f'%m,'px med %.1f p90 %.1f'%(np.median(v),np.percentile(v,90)),'el',np.degrees(c['el'][[0,-1]]).round(1),'roll',np.degrees(c['ro'][[0,-1]]).round(1),'fov',np.degrees(2*np.arctan(np.exp(c['lt'][[0,-1]]))).round(1),'eye',c['eye'][0].round(2),c['eye'][-1].round(2),flush=True)
        if ok: json.dump({str(f):dict(eye=[round(float(x),4) for x in c['eye'][i]],az=round(float(c['az'][i]),5),el=round(float(c['el'][i]),5),ro=round(float(c['ro'][i]),5),lt=round(float(c['lt'][i]),5)) for i,(_,f) in enumerate(T)},open(fn,'w'))
if __name__=='__main__' and sys.argv[1]=='still':   # one good frame, the others keep it; tilt follows the measured lines
    n,f0=int(sys.argv[2]),int(sys.argv[3]); S=json.load(open('blend/arena_set.json')); D=load([n]); c,_,er=fit2([obs2(n,f0,D)],dict(start([(n,f0)]),n=n),S,free=False,it=1500,fr=[f0]); print(n,f0,er,'el %.1f fov %.1f'%(math.degrees(c['el'][0]),2*math.degrees(math.atan(math.exp(c['lt'][0])))),c['eye'][0].round(2)); o={}
    for f in sorted(D[n]):
        q=[z['c'][1] for z in curves(np.array(D[n][f],float))[0]]; ro=float(np.arctan(np.median(q[1:] if len(q)>1 else q))) if q else 0
        o[f]=ro
    from scipy.ndimage import median_filter,gaussian_filter1d
    X=sorted(o); R=gaussian_filter1d(median_filter([o[x] for x in X],3,mode='nearest'),1.,mode='nearest'); json.dump({str(f):dict(eye=[round(float(x),4) for x in c['eye'][0]],az=round(float(c['az'][0]),5),el=round(float(c['el'][0]),5),ro=round(float(r),5),lt=round(float(c['lt'][0]),5)) for f,r in zip(X,R)},open(f'blend/cam/k_{n:02d}.json','w')); print(np.degrees(R).round(1))
