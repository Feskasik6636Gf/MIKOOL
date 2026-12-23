"""2-D finish of the rendered frames: depth of field, motion blur, light, dust, sparks, captions.
python3 scripts/fx.py IN_DIR OUT_DIR [frames 1-60,70] [--jobs 4] [--skip]"""
import os,sys,json,math,argparse; os.environ.setdefault('OPENBLAS_NUM_THREADS','1')
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ST=json.load(open(ROOT+'/blend/shots.json')); LIKE=None; PRE=json.load(open(ROOT+'/style_preset.json'))['post']
FONT={'sans':ROOT+'/assets/fonts/LiberationSans-Bold.ttf','comic':ROOT+'/assets/fonts/Inter-BlackItalic.otf'}
HAZE=np.array(PRE['haze_color'],np.float32); DUST=np.array(PRE['dust_color'],np.float32)
LOOK={int(k):v for k,v in json.load(open(ROOT+'/blend/look.json')).items()} if os.path.exists(ROOT+'/blend/look.json') else {}   # blur and colour measured per shot
if os.environ.get('FILM'):   # a new film: its own shots, each with the look of a shot of the original
    _J=json.load(open(os.environ['FILM']+'/scenario.json')); _f=1; ST=[]; LIKE=[]
    for _s in _J['shots']: _n=max(2,round(_s['seconds']*_J.get('fps',30))); ST.append([_f,_f+_n-1]); _f+=_n; LIKE.append(_s.get('look') or dict(arena=13,night=31,shops=59,street=57,market=51)[_s['place']])
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lerpk(K,f):
    xs=[k for k,_ in K]; return tuple(float(np.interp(f,xs,v)) for v in zip(*[v for _,v in K])) if isinstance(K[0][1],tuple) else float(np.interp(f,xs,[v for _,v in K]))
def noise(seed=3,n=1024):
    r=np.random.default_rng(seed); o=np.zeros((n,n),np.float32); a=1.
    for k in(6,12,24,48,96): o+=a*cv2.resize(np.pad(r.random((k,k),np.float32),((0,1),(0,1)),'wrap'),(n,n),interpolation=cv2.INTER_CUBIC); a*=.62
    return (o-o.min())/(o.max()-o.min())
NZ=noise()
def gb(a,s):
    """gaussian blur that shrinks the picture first when the radius is large"""
    if s<.35: return a
    h,w=a.shape[:2]; k=max(1,min(8,int(s/3)))
    if k==1: return cv2.GaussianBlur(a,(0,0),s)
    b=cv2.resize(a,(max(2,w//k),max(2,h//k)),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(b,(0,0),s/k),(w,h),interpolation=cv2.INTER_LINEAR)
def line_blur(a,dx,dy):
    L=math.hypot(dx,dy)
    if L<1.5: return a
    h,w=a.shape[:2]; k=2 if L>14 else 1; b=cv2.resize(a,(w//k,h//k),interpolation=cv2.INTER_AREA) if k>1 else a; dx/=k; dy/=k; n=int(math.ceil(max(abs(dx),abs(dy))))|1; K=np.zeros((n,n),np.float32); c=n//2
    cv2.line(K,(int(round(c-dx/2)),int(round(c-dy/2))),(int(round(c+dx/2)),int(round(c+dy/2))),1.,1,cv2.LINE_AA); K/=K.sum(); b=cv2.filter2D(b,-1,K,borderType=cv2.BORDER_REPLICATE); return cv2.resize(b,(w,h),interpolation=cv2.INTER_LINEAR) if k>1 else b
R_=math.radians
def palette(x,T,R):
    """character colours -> measured colours: gain and offset per channel, then the rest for every flat colour (r g b dr dg db)"""
    y=np.clip(x*np.float32([t[0] for t in T])+np.float32([t[1] for t in T]),0,255)
    if not R: return y
    R=np.float32(R); k=np.stack([np.exp(-((np.float32(x)-r[:3])**2).sum(-1)/(2*16.**2)) for r in R],-1); return np.clip(y+(k@R[:,3:])/(k.sum(-1,keepdims=True)+.12),0,255)
class Frame:
    def __init__(s,d,f,sh=None,img=None):
        s.dir,s.f=d,f; s.n=sh or next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b); j=json.load(open(f'{d}/t_{s.n:02d}.json')); s.pts,s.meta=j['pts'],j['meta']; s.n=LIKE[s.n-1] if LIKE else s.n; i=cv2.imread(f'{d}/f_{f:04d}.png') if img is None else img
        s.im=cv2.cvtColor(i[:,:,:3],cv2.COLOR_BGR2RGB).astype(np.float32); s.H,s.W=s.im.shape[:2]; m=cv2.imread(f'{d}/m_{f:04d}.png',-1); m=m if m.ndim==2 else m[:,:,0]; s.z=np.maximum(100*(m.astype(np.float32)/65535)**2,.05); s.D,s.Hc=s.pts.get('cam',{}).get(str(f),(4.,2.))
        s.r=np.random.default_rng(f*7+1); s.yy,s.xx=np.mgrid[0:s.H,0:s.W].astype(np.float32); s.yy/=s.H; s.xx/=s.H
    def P(s,name,f=None):
        q=s.pts.get(name,{}); v=q.get(str(f or s.f)); 
        if v is None and q: k=min(q,key=lambda a:abs(int(a)-(f or s.f))); v=q[k]
        return None if v is None else (v[0]*s.W,v[1]*s.H,s.H/max(v[3],.05),v)
    def over(s,col,a): a=np.clip(a,0,1)[...,None]; s.im=s.im*(1-a)+np.asarray(col,np.float32)*a
    def add(s,col,a): s.im=255-(255-s.im)*(1-np.clip(a[...,None]*np.asarray(col,np.float32)/255,0,1))
    def strokes(s,L,col,blur=0,mode='add',gain=1.):
        """L: list of (points in px, width px, alpha)"""
        q=np.zeros((s.H,s.W),np.float32); sh=4
        for p,w,a in L: t=np.zeros((s.H,s.W),np.uint8) if len(L)<4 else None; tgt=t if t is not None else np.zeros((s.H,s.W),np.uint8); cv2.polylines(tgt,[np.round(np.asarray(p)*2**sh).astype(np.int32)],False,int(255*min(1,a)),max(1,int(round(w))),cv2.LINE_AA,sh); np.maximum(q,tgt.astype(np.float32)/255*min(1,w if w<1 else 1),out=q)
        if blur: q=np.maximum(q*.0,gb(q,blur))*gain
        (s.add if mode=='add' else s.over)(col,q)
    def spot(s,x,y,sx,sy,col,k,mode='add'):
        a=k*np.exp(-((s.xx*s.H-x)/sx)**2-((s.yy*s.H-y)/sy)**2); (s.add if mode=='add' else s.over)(col,a)
    def rim(s):
        """thin coloured light along the outline of every character: warm on the left, lavender on the right at sunset"""
        p=f'{s.dir}/i_{s.f:04d}.png'; R=PRE['rim']; R=next((v for v in R.values() if any(a<=s.n<=b for a,b in v['shots'])),None)
        if not R or not os.path.exists(p): return
        i=cv2.imread(p,-1); i=i if i.ndim==2 else i[:,:,0]; i=np.round(i.astype(np.float32)/(65535 if i.dtype==np.uint16 else 255)*255).astype(np.int32); u=s.H/1080; base=s.im.copy()
        for k in np.unique(i):
            if k==0 or k>200: continue
            m=(i==k); n=int(m.sum())
            if n<60*u*u: continue
            zc=float(np.median(s.z[m])); M=m.astype(np.float32); free=((s.z>zc+.12)&~m).astype(np.float32); h=float(np.ptp(np.nonzero(m.any(1))[0]))/s.H; g=min(1.6,max(.55,h/.62))**R.get('grow',.5)
            for dx,dy,c,a,b in R['edges']: q=cv2.warpAffine(M,np.float32([[1,0,dx*u*g],[0,1,dy*u*g]]),(s.W,s.H),flags=cv2.INTER_LINEAR); q=gb(q,b*u) if b else q; s.over(c,np.clip(q*free,0,1)*a)
    def grade(s):
        """colour of the set (not of the characters): spread and shift in Lab, the shift changes with the height in the picture"""
        L=LOOK.get(s.n)
        if not L or 'scale' not in L: return
        p=f'{s.dir}/i_{s.f:04d}.png'; i=cv2.imread(p,-1) if os.path.exists(p) else None; q=cv2.cvtColor(s.im/255,cv2.COLOR_RGB2LAB); B=np.ones((s.H,s.W),np.float32) if i is None else ((i if i.ndim==2 else i[:,:,0])==0).astype(np.float32); B=cv2.erode(B,np.ones((3,3))); B=gb(B,1.0*s.H/1080); w=B.sum()+1; Bk=B*(1-ss(86,95,q[...,0]))   # lamps stay white
        mu=[(q[...,c]*B).sum()/w for c in range(3)]; y=s.yy[:,0]; o=q.copy()
        for c in range(3): o[...,c]=mu[c]+(q[...,c]-mu[c])*L['scale'][c]+np.interp(y,[t[0] for t in L['shift']],[t[1+c] for t in L['shift']]).astype(np.float32)[:,None]
        o[...,0]=np.clip(o[...,0],0,100); o=np.clip(cv2.cvtColor(o.astype(np.float32),cv2.COLOR_LAB2RGB),0,1)*255; s.im=s.im*(1-Bk[...,None])+o*Bk[...,None]
    def tone(s):
        """colour of the characters: gain and offset per channel, measured per shot"""
        t=LOOK.get(s.n,{}).get('tone'); p=f'{s.dir}/i_{s.f:04d}.png'
        if not t or not os.path.exists(p): return
        i=cv2.imread(p,-1); M=((i if i.ndim==2 else i[:,:,0])>0).astype(np.float32); M=gb(M,.6*s.H/1080)[...,None]; q=M[...,0]>.002; s.im[q]=s.im[q]*(1-M[q])+palette(s.im[q],*t)*M[q]
    def swipe(s):
        """two see-through wedges behind a flying fist: base across the wrist, tip on the upper arm"""
        for n in [n for n in s.pts if n.startswith('sm_') and n.endswith('_w')]:
            q,e=s.pts[n].get(str(s.f)),s.pts[n[:-1]+'s'].get(str(s.f))
            if not q or not e: continue
            w=np.array([q[0]*s.W,q[1]*s.H]); d=np.array([e[0]*s.W,e[1]*s.H])-w; L=math.hypot(*d); m=s.H/q[3]
            if L<1: continue
            d/=L; p=np.array([-d[1],d[0]]); p=p if p[1]>0 else -p; L=min(max(L*.80,.34*m),.62*m); a=np.zeros((s.H,s.W),np.uint8)
            for c in(-.066,.070): k=np.array([w+d*.02*m+p*(c-.033)*m,w+d*.02*m+p*(c+.033)*m,w+d*L+p*(c*.35)*m]); cv2.fillPoly(a,[np.round(k*16).astype(np.int32)],255,cv2.LINE_AA,4)
            s.over((170,128,226),a.astype(np.float32)/255*.52)
    # ---- lens
    def motion(s,mb):
        dx,dy,a,b=mb[:4]
        if not a<=s.f<=b: return
        e=min(1,(s.f-a+1)/3,(b-s.f+1)/3+.34); u=s.H/1080*e*PRE['motion_blur']; k=mb[4] if len(mb)>4 else 1.45; M=ss(s.D*k-.25,s.D*k+.25,s.z); M=cv2.erode(M,np.ones((3,3))); A=line_blur(np.dstack([s.im*M[...,None],M]),dx*u*2,dy*u*2); B=A[...,:3]/np.maximum(A[...,3:],1e-3); s.im=s.im*(1-M[...,None])+B*M[...,None]
    def dof(s,k):
        p=s.pts.get('focus',{}).get(str(s.f)); zf,Hf=(p[2],p[3]) if p else (s.D,s.Hc)
        if zf<=0: return
        ap=PRE['aperture']*k; zz=np.where(s.z>zf+.6,s.z-.6,np.where(s.z<zf*.45,zf-(zf*.45-s.z)*.45,zf)); c=ap*(zz-zf)/s.z/Hf*s.H*.42; tol=.018*s.H*.0+.9*s.H/1080
        I=cv2.imread(f'{s.dir}/i_{s.f:04d}.png',-1) if not s.meta.get('dofall') and os.path.exists(f'{s.dir}/i_{s.f:04d}.png') else None
        if I is not None: c=np.where((I if I.ndim==2 else I[:,:,0])>0,0,c)   # the drawn characters are always sharp
        near=c<-tol; mx=LOOK.get(s.n,{}).get('max',PRE['dof_max'])*s.H; sg=np.clip(np.abs(c)-tol,0,mx)
        M=(c>tol).astype(np.float32); M=cv2.erode(M,np.ones((3,3)))
        if M.any():
            out=s.im; lo=0; im=s.im; res=s.im.copy()
            for l in(mx/6,mx/3,mx*.62,mx):
                A=gb(np.dstack([im*M[...,None],M]),l); B=A[...,:3]/np.maximum(A[...,3:],1e-3); t=np.clip((sg-lo)/(l-lo),0,1)[...,None]; res=res*(1-t)+B*t; lo=l
            s.im=im*(1-M[...,None])+res*M[...,None]
        if near.mean()>.002:
            N=near.astype(np.float32); l=float(np.percentile(sg[near],60)); A=gb(np.dstack([s.im*N[...,None],N]),l); a=np.clip(A[...,3:]*1.0,0,1); B=A[...,:3]/np.maximum(A[...,3:],1e-3); s.im=s.im*(1-a)+B*a
    def bloom(s):
        q=cv2.resize(s.im,(480,270),interpolation=cv2.INTER_AREA); t=PRE['bloom_threshold']; b=np.clip(q-t,0,255)*255/(255-t); b=cv2.GaussianBlur(b,(0,0),3)*.6+cv2.GaussianBlur(b,(0,0),12)*.5
        if s.meta.get('flare') or s.n in(1,3,4,42,43,47,49): c=np.clip(q-222,0,33)*7.7; b+=cv2.GaussianBlur(cv2.blur(c,(34,1)),(0,0),.7)*1.1
        b=np.clip(cv2.resize(b,(s.W,s.H),interpolation=cv2.INTER_LINEAR)*PRE['bloom'],0,255); s.im=255-(255-s.im)*(255-b)/255
    # ---- light and energy
    def glow(s,name,orange=False):
        q=s.pts.get(name,{}).get(str(s.f))
        if not q: return
        x,y,m=q[0]*s.W,q[1]*s.H,s.H/q[3]; k=q[4] if len(q)>4 else 1; k*=1+.08*math.sin(s.f*2.1)
        for c,r,g in(((255,96,20),.20,.55),((255,190,60),.085,.95),((255,250,225),.045,1.3)) if orange else (((150,110,255),.17,.55),((190,170,255),.075,.75),((245,245,255),.030,1.15)): s.spot(x,y,r*m,r*m,c,k*g)
        s.meta.get('spark')!='arm' and s.spot(x,y,(.5 if orange else .32)*m,.012*m,(255,150,60) if orange else (170,150,255),k*.45)
    def curl(s,a,b,amp,rg,n=14):
        a,b=np.array(a,float),np.array(b,float); d=b-a; pn=np.array([-d[1],d[0]]); t=np.linspace(0,1,n); o=sum(rg.normal()*np.sin(np.pi*k*t+rg.random()*6)/k for k in(1,2,3)); o=o*np.sin(np.pi*t*.92+.05)*amp; return a+t[:,None]*d+o[:,None]*pn
    def arc(s,a,b,amp,rg,n=18):
        a,b=np.array(a,float),np.array(b,float); d=b-a; pn=np.array([-d[1],d[0]]); t=np.linspace(-.08,1.08,n); o=(rg.normal()*np.sin(np.pi*np.clip(t,0,1))+.35*rg.normal()*np.sin(2*np.pi*t))*amp; return a+t[:,None]*d+o[:,None]*pn
    def spark(s,kind):
        b0=s.im.copy(); s._spark(kind); p=f'{s.dir}/i_{s.f:04d}.png'
        if kind=='arm' and os.path.exists(p): i=cv2.imread(p,-1); m=gb(((i if i.ndim==2 else i[:,:,0])>0).astype(np.float32),1.5*s.H/1080)[...,None]; s.im=b0+(s.im-b0)*(.30+.70*m)   # the light runs inside the sleeve
    def _spark(s,kind):
        s.glow('spark',True); q=s.P('spark')
        if q is None or str(s.f) not in s.pts['spark']: return
        rg=np.random.default_rng(s.f//2*13); x,y,m=q[:3]; L=[]; u=s.H/1080
        if kind=='chest':
            g_=float(np.interp(s.f,(899,901,903,909,911,912),(0,.35,.8,.8,1.25,1.3)))
            for i in range(13): a=rg.random()*6.28; r=(.03+.055*rg.random())*m*g_; g_>.1 and L.append((s.curl((x,y),(x+r*math.cos(a),y+r*math.sin(a)),.12,rg),1.5*u,.8))
        elif 'en_s' in s.pts:
            S_,E_,H_,C_=[np.array(s.P(n)[:2]) for n in('en_s','en_e','en_h','en_c')]; e=(s.f-913)/12
            s.spot(x,y,.46*m,.46*m,(255,70,20),.20)
            for i in range(7 if e<.4 else 0): a=rg.random()*6.28; r=(.05+.10*rg.random())*m; L.append((s.arc((x,y),(x+r*math.cos(a),y+r*math.sin(a)),.5,rg),2.2*u,.7))
            for A,B,n in((C_,S_,4 if e<.35 else 0),(S_,E_,4 if .2<e<.65 else 0),(E_,H_,4 if e>.4 else 0)):
                for i in range(n): L.append((s.arc(A+rg.normal(size=2)*.03*m,B+rg.normal(size=2)*.03*m,.26,rg),3.4*u,.9))
        if L: s.strokes(L,(255,170,50),3*u,gain=2.2); s.strokes(L,(255,225,130))
    def sparks(s,p,t,n=34,seed=1,v=.42,L=.10,col=(255,196,90),w=2.6,decay=9.,keep=1.):
        """golden dashes flying out of a point; t frames after the hit"""
        rg=np.random.default_rng(seed); x,y=p[:2]; H=s.H; o=[]
        for i in range(n):
            a=rg.random()*6.283; q=v*(.35+rg.random()); r=q*(1-math.exp(-t/4.))*1.6*H; l=L*(.4+rg.random())*H*math.exp(-t/7); g=.0022*t*t*H; c,sn=math.cos(a),math.sin(a); al=math.exp(-t/decay)*keep*(.6+.4*rg.random())*1.4
            if al>.08: o.append((np.array([(x+c*r,y+sn*r+g),(x+c*(r+l),y+sn*(r+l)+g*1.06)]),w*H/1080,al))
        if o: s.strokes(o,col,mode='over'); s.strokes(o,(255,150,50),4*H/1080,gain=1.2)
    def burst(s,f0,name,kind='fire'):
        t=s.f-f0; p=s.P(name,f0)
        if p is None or t<0 or t>30: return
        x,y=p[:2]; H=s.H; rg=np.random.default_rng(f0)
        if kind=='star':   # flat star over the badge, its long rays grow while it fades
            q=s.P(name); t-=1
            if q is None: return
            x,y=q[:2]
            if 0<=t<=3:
                al=(.95,.70,.42,.18)[t]; g=1+.28*t
                for d,l,w in((79,.27,.020),(108,.245,.018),(-9,.27,.022),(-91,.27,.018),(32,.13,.022),(140,.12,.020),(165,.10,.018),(195,.10,.020),(222,.125,.020),(250,.10,.016),(-45,.13,.020),(55,.10,.016)):
                    r=R_(d); c,sn=math.cos(r),-math.sin(r); L=l*H*(g if l>.2 else 1.); w*=H; m=np.zeros((s.H,s.W),np.uint8); cv2.fillPoly(m,[np.round(np.array([(x-sn*w,y+c*w),(x+c*L,y+sn*L),(x+sn*w,y-c*w)])*16).astype(np.int32)],255,cv2.LINE_AA,4); s.over((236,214,128),m.astype(np.float32)/255*al*.9)
                m=np.zeros((s.H,s.W),np.uint8); cv2.circle(m,(int(x*16),int(y*16)),int(.062*H*16),255,-1,cv2.LINE_AA,4); s.over((244,238,214),m.astype(np.float32)/255*al)
            if 0<=t<=14: s.sparks((x,y),t+1,16,f0,.46,.07,(236,226,180),2.0,8.)
            return
        if t<=2:
            o=[(np.array([(x,y),(x+math.cos(a)*r,y+math.sin(a)*r)]),(3.2,2.4,2.0)[t]*H/1080,(.95,.65,.4)[t]) for a,r in((rg.random()*6.283,(.05+.17*rg.random())*H*(1+.25*t)) for _ in range((70,34,12)[t]))]; s.spot(x,y,.10*H,.10*H,(255,140,40),1.0-.35*t); s.strokes(o,(255,176,60),mode='over')
        s.sparks((x,y),t+1,54,f0+1,.46,.16,w=4.4)
    def ring(s,f0,name):
        t=s.f-f0; p=s.P(name,f0)
        if p is None or not 0<=t<=2: return
        r=(.29,.73,1.25)[t]*s.H; d=np.hypot(s.xx*s.H-p[0],s.yy*s.H-p[1])-r; s.add((255,250,240),(np.exp(-(d/(.028*s.H))**2)*.50+np.exp(-(d/(.085*s.H))**2)*.30)*(1,.85,.0)[t])
    def pulse(s,K):
        """light running under the skin: soft blue halo and a white core, only on the character"""
        p=f'{s.dir}/i_{s.f:04d}.png'; i=cv2.imread(p,-1) if os.path.exists(p) else None; i=None if i is None else (i if i.ndim==2 else i[:,:,0]); b=s.im.copy()
        for n,k in K.items():
            q=s.P('pl_'+n); k=float(np.interp(s.f,sorted(map(int,k)),[v for _,v in sorted((int(a),v) for a,v in k.items())]))
            if q is None or k<=.01: continue
            x,y,m,_=q; s.spot(x,y,.40*m,.40*m,(40,120,215),.34*k); s.spot(x,y,.17*m,.17*m,(110,150,255),.55*k); s.spot(x,y,.062*m,.062*m,(130,225,255) if n=='wr' else (240,246,255),1.15*k)
        if i is not None: M=gb((i>0).astype(np.float32),1.5*s.H/1080)[...,None]; M=M*.92+.08; s.im=b*(1-M)+s.im*M
    def kick(s,a,b,K):
        """chips flying from under the back foot"""
        X_=sorted(map(int,K)); q=[float(np.interp(s.f,X_,[(K.get(k) or K[str(k)])[i] for k in X_]))*(s.W,s.H)[i] for i in(0,1)]; t=s.f-a; z=float(np.interp(s.f,(56,60),(1,.35)))
        if not a<=s.f<=b: return
        rg=np.random.default_rng(a); H=s.H; im=Image.fromarray(np.clip(s.im,0,255).astype(np.uint8)); d=ImageDraw.Draw(im)
        for j in range(64):
            an=-.12-rg.random()*1.15; v=(.035+.085*rg.random())*(1 if t<2 else .92); r=(.02+v*(t+.6)*1.6)*H*z; X=q[0]+r*math.cos(an)*1.25; Y=q[1]+r*math.sin(an)*.62+.0016*t*t*H; l=(.010+.026*rg.random())*H*(1.25 if t<2 else .8)*z; w_=.18*l+1; u=np.array([math.cos(an),math.sin(an)*.7]); n=np.array([-u[1],u[0]]); c=np.array((X,Y)); d.polygon([tuple(c+u*l),tuple(c-u*l*.5+n*w_),tuple(c-u*l*.5-n*w_)],fill=((214,214,232),(226,196,120),(150,164,214))[j%3])
        s.im=np.asarray(im,np.float32)
    def shards2d(s,f0,x0=.5):
        t=s.f-f0
        if not 0<=t<=9: return
        rg=np.random.default_rng(f0); im=Image.fromarray(np.clip(s.im,0,255).astype(np.uint8)); d=ImageDraw.Draw(im); H=s.H
        for i in range(46):
            x=(x0+rg.normal()*.13)*s.W; vx=rg.normal()*.022; vy=-.030-rg.random()*.045; X=x+vx*t*s.W; Y=(1.0+vy*t+.0042*t*t)*H; a=rg.random()*6.28+t*.5; r=(.018+.040*rg.random())*H; k=.18+.22*rg.random(); d.polygon([(X+r*math.cos(a),Y+r*math.sin(a)),(X+r*k*math.cos(a+2.2),Y+r*k*math.sin(a+2.2)),(X+r*k*math.cos(a-2.2),Y+r*k*math.sin(a-2.2))],fill=((44,42,74),(92,90,130),(232,206,160))[i%3])
        s.im=np.asarray(im,np.float32)
    def flyoff(s,f0,name):
        """the rival is out of the picture in one frame: purple streaks towards the upper right corner, light wave running away over the floor"""
        t=s.f-f0; p=s.P(name,f0-1)
        if p is None or not 0<=t<=2: return
        W,H=s.W,s.H; rg=np.random.default_rng(3)
        if t==0:
            o=[]
            for i in range(11): k=(i+rg.random()*.6)/11; a=np.array((p[0]+(.02+.10*rg.random())*W,p[1]-(.02+.10*k)*H)); o.append((np.array([a,(W*(1.02),H*(-.10+.40*k))]),(5+9*rg.random())*H/1080,.42+.2*rg.random()))
            s.strokes(o,(150,128,214),mode='over')
        y=(.775,.715,.690)[t]+.010*np.cos((s.xx/s.xx.max()-.5)*3); d=s.yy-y; s.add((255,246,250),(np.exp(-(d/.006)**2)*.85+np.exp(-(d/.020)**2)*.35)*(1,.75,.45)[t]*(.55+.45*np.cos((s.xx/s.xx.max()-.45)*2.4)))
    def whitefloor(s,k,y0=.76,th=(38,78),c=(250,250,246)):
        l=s.im.mean(2); s.over(c,k*ss(y0,.95,s.yy)*ss(*th,l)*(1-ss(60,120,s.im[...,0]-s.im[...,1])))
    def floorwave(s,f0,name):
        t=s.f-f0; p=s.P(name,f0)
        if p is None or not 0<=t<=13: return
        x,y=p[:2]; r=float(np.interp(t,(0,4,11,13),(.50,.77,1.42,1.65)))*s.H; X,Y=s.xx*s.H,s.yy*s.H; d=np.hypot(X-x,Y-y)-r; a=1-ss(10,13.5,np.float32(t)); s.add((236,226,255),a*(np.exp(-(d/(.0035*s.H))**2)*.95+np.exp(-(d/(.012*s.H))**2)*.45))
        R=(.55+.16*t)*s.H; q=np.hypot((X-x)/R,(Y-y)/(R*.16)); s.add((255,190,130),np.exp(-((q-1)/.05)**2)*max(0,1-t/6)*(Y>y)*1.0)
    # ---- dust
    def tex(s,sx,sy,ox=0,oy=0): return cv2.remap(NZ,((s.xx*sx+ox)*1024%1024).astype(np.float32),((s.yy*sy+oy)*1024%1024).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    def cloud(s,p,t,life=16,w=.30,h=.055,k=.85,drift=.012,g0=0):
        if not 0<=t<=life: return
        g=g0+(1-g0)*(1-math.exp(-(t+1)/3.)); a=k*min(1,(t+1)/2)*(1-t/life)**.8; x,y=p[0]+drift*t*s.H,p[1]-.004*t*s.H; W,Hh=w*g*s.H,h*(.7+.5*g)*s.H; d=((s.xx*s.H-x)/W)**2+((s.yy*s.H-y)/Hh)**2; n=s.tex(.9,1.6,x/s.H*.0+.1,.3); s.over(DUST,a*np.exp(-d*(1.55-n*1.1)))
    def trail(s,f0,name,f1):
        t=s.f-f0; p=s.P(name)
        if p is None or t<2: return
        x,y=p[0]/s.H,p[1]/s.H; q=np.clip(s.xx-x,0,9); top=y-(.035+.12*np.minimum(q,1.3))*min(1,t/9.)-.03*s.tex(.7,.2,.013*t); a=ss(0,.16,q)*ss(0,.05,s.yy-top)*(1-ss(y+.01,y+.05,s.yy)); n=.72+.42*s.tex(1.6,2.2,-.02*t,0); s.over((168,132,128),a*n*.86*min(1,t/7.))
    def lat(s,n,o):
        """square value noise that repeats 8 times"""
        y=s.yy; g=np.random.default_rng(o).random((8,8)).astype(np.float32); u,v=(s.xx*n+o*.3)%8,(y*n+o*.7)%8; w=lambda t:t*t*(3-2*t); i,j=u.astype(int),v.astype(int); a,b=w(u-i),w(v-j); G=lambda q,r:g[r%8,q%8]; return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b
    def fine(s):
        """five octaves on one square lattice, the corners of the squares stay visible as in the original"""
        return s.lat(10.4,1)*.26+s.lat(20.8,2)*.24+s.lat(41.6,3)*.20+s.lat(83.2,4)*.17+s.lat(166.4,5)*.13
    def bank(s,q):
        """thick low dust running in from the right; q=[(frame, tip x, top at the right edge, bottom at the right edge, height of the tip)] in parts of the picture"""
        if not q[0][0]<=s.f<=q[-1][0]: return
        tip,top,bot,ty=(lerpk([(z[0],z[i]) for z in q],s.f) for i in range(1,5)); x=s.xx*9/16; k=np.clip((x-tip)/(1-tip),0,1); n=(s.fine()-.5)*1.25
        yt=ty+(top-ty)*k**.55+n*.05; yb=ty+(bot-ty)*np.minimum(1,k*2.2)**.6; tip-=.05; yt-=.03; yb=yb+.015; a=ss(-.02,.24,x-tip+n*.16)*ss(yt-.06,yt+.06,s.yy+n*.07)*(1-ss(yb-.045,yb+.035,s.yy+n*.05)); c=np.array((139,115,129),np.float32)+n[...,None]*np.array((92,74,56),np.float32)-(s.yy[...,None]-.55)*np.array((45,34,6),np.float32); s.over(c,np.clip(a*.97*(1+.3*n),0,.97))
    def fogwall(s,k,kh,low=9.):
        """dust standing behind the hero (k) and in front of him (kh); colour and thickness by height measured on the original, squares of the noise .135 of the height"""
        Y=(0,.1,.3,.45,.6,.75,.9,1); C=((190,138,106),(184,131,104),(150,116,110),(139,113,120),(127,107,123),(114,97,122),(101,88,119),(97,85,117)); A=(.06,.22,.62,.84,.95,.985,.995,1); y=s.yy; y1=y[:,0]
        n=(s.fine()-.5)*1.25; amp=np.interp(y1,(0,.3,.6,1),(1.1,.95,.55,.30)).astype(np.float32)[:,None]; n=n*amp*1.5
        c=np.stack([np.interp(y1,Y,[q[i] for q in C]) for i in range(3)],-1).astype(np.float32)[:,None]+n[...,None]*np.array((62,48,34),np.float32); a=np.interp(y1,Y,A).astype(np.float32)[:,None]; a=a*(1-.35*(1-ss(.0,.5,s.xx))*(1-ss(.35,.6,y)))*(1-ss(low-.05,low+.05,y))
        i=cv2.imread(f'{s.dir}/i_{s.f:04d}.png',-1) if os.path.exists(f'{s.dir}/i_{s.f:04d}.png') else None; m=np.zeros((s.H,s.W),np.float32) if i is None else ((i if i.ndim==2 else i[:,:,0])>0).astype(np.float32); m=gb(m,.8*s.H/1080)
        s.over(c,np.clip(a*k*(1+.9*n),0,1)*(1-m)+np.clip(kh*(.30+1.15*y)*(1+1.2*n),0,.97)*m)
    def fog(s,k):
        n=s.tex(1.9,1.9,-.004*s.f,.002*s.f); a=k*(ss(-.25,.62,s.yy)*.86+.14)*(.80+.34*n); c=(150,118,124)+(n[...,None]-.5)*np.array((46,30,22),np.float32)+np.array((26,14,2),np.float32)*(1-s.yy[...,None]); s.over(c,a)
    # ---- lines
    def speed(s,a,b,mb=None):
        if not a<=s.f<=b: return
        dx,dy=(mb[0],mb[1]) if mb else (1,0); L=math.hypot(dx,dy) or 1; dx,dy=dx/L,dy/L; rg=np.random.default_rng(s.f//2+99); o=[]; H=s.H
        for i in range(15):
            x,y=(.30+.68*rg.random())*s.W,(.10+.82*rg.random())*H; l=(.10+.36*rg.random())*H; c=.03*rg.normal()*H; X=np.linspace(0,1,8); X=X+(s.f%2)*.12; o.append((np.stack([x+dx*l*X-dy*c*X*X,y+dy*l*X+dx*c*X*X],1),(1.1+1.6*rg.random())*H/1080,.25+.4*rg.random()))
        k=s.im.copy(); s.strokes(o,(225,225,245),mode='over'); M=ss(s.D*1.05,s.D*1.2,s.z)[...,None]; s.im=k*(1-M)+s.im*M
    def sparkle(s,names):
        for i,n in enumerate(names):
            p=s.pts.get(n,{}).get(str(s.f))
            if not p or p[2]<=0 or not(-.1<p[0]<1.1 and -.1<p[1]<1.1): continue
            x,y=p[0]*s.W,p[1]*s.H; k=.75+.25*math.sin(s.f*.5+i*2); s.local(x,y,.11,lambda X,Y:(np.exp(-(X/.032)**2-(Y/.0022)**2)+np.exp(-(X/.0022)**2-(Y/.018)**2)*.7+np.exp(-(X*X+Y*Y)/.007**2))*k,(222,232,255))
    def local(s,x,y,r,fn,col):
        H=s.H; a,b,c,d=max(0,int(x-r*H)),min(s.W,int(x+r*H)),max(0,int(y-r*H)),min(H,int(y+r*H))
        if a>=b or c>=d: return
        A=fn((s.xx[c:d,a:b]*H-x)/H,(s.yy[c:d,a:b]*H-y)/H)[...,None]; s.im[c:d,a:b]=255-(255-s.im[c:d,a:b])*(1-np.clip(A*np.asarray(col,np.float32)/255,0,1))
    def ripple(s,L):
        for f0,n in L:
            t=s.f-f0; p=s.P(n,f0)
            if p is None or not 0<=t<=16: continue
            for k in(0,5):
                if t>k: R=(.03+.022*(t-k))*s.H; q=np.hypot(s.xx*s.H-p[0],(s.yy*s.H-p[1])/.22)/R; s.add((220,215,255),np.exp(-((q-1)/(.10))**2)*.42*(1-t/17))
    def drops(s,L):
        for f0,n in L:
            t=s.f-f0; p=s.P(n,f0)
            if p is not None and 0<=t<=14: s.sparks(p,t,16,f0,.10,.018,(220,225,255),2.,8.)
    # ---- eye window
    def eyecut(s,a,b,opacity,src,eye=None):
        """the memory seen inside the eye: another rendered frame shown through the eye shape"""
        k=lerpk(opacity,s.f)
        if k<=0: return
        A,B=s.P('eyeA'),s.P('eyeB'); x0,x1=min(A[0],B[0]),max(A[0],B[0]); w=max(8,x1-x0); cx=(x0+x1)/2; cr=((s.im[...,0]>225)&(s.im[...,1]>205)&(s.im[...,2]>150)).astype(np.float32); X=s.xx*s.H; ym=(A[1]+B[1])/2; cr*=((X>x0-.12*w)&(X<x1+.12*w)&(abs(s.yy*s.H-ym)<.42*w)); m=cv2.GaussianBlur(cr,(0,0),1.2*s.H/1080+.3)
        if cr.sum()<20: return
        ys=(s.yy*s.H)[cr>0]; cy=(ys.min()+ys.max())/2; i=Frame(s.dir,src).im if os.path.exists(f'{s.dir}/m_{src:04d}.png') else s.im; i=i+(255-i)*.06; z=1.32*w/s.W; M=np.float32([[z,0,cx-.117*w-z*s.W*.48],[0,z,cy+.04*w-z*s.H*.65]]); i=cv2.warpAffine(i,M,(s.W,s.H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE); i=i*.93+np.array((214,226,214),np.float32)*.07; s.im=s.im*(1-m[...,None]*k)+i*m[...,None]*k; s._eye=(m,cx,cy,w)
    def glass(s,a,b):
        if not a<=s.f<=b: return
        t=s.f-a; H=s.H; W=s.W; q=np.linspace(0,1,24); y=.17+.05*math.sin(t*1.3); m,cx,cy,w=getattr(s,'_eye',(None,W/2,H/2,W)); z=min(1.,w/W*1.05) if m is not None else 1.; T=lambda p:np.stack([cx+(p[:,0]-W/2)*z,cy+(p[:,1]-H/2)*z],1); k0=s.im.copy()
        arc=T(np.stack([q*W*1.1-.05*W,(y+.10*(q-.42)**2*2)*H],1)); s.strokes([(arc,7*z*H/1080,.42)],(255,255,250),9*z*H/1080,gain=.7); hx=(.38+.10*t)%1.0; s.spot(cx+(hx-.5)*W*z,cy+(y+.02-.5)*H*z,.17*H*z,.030*H*z,(255,255,250),.85)
        for u,v in((.62+.03*t,.30),(.70+.03*t,.18)): d=T(np.stack([(u+.30*q)*W,(.16+q*.86)*H],1)); s.strokes([(d,16*z*H/1080,v)],(255,255,250),10*z*H/1080)
        if m is not None: s.im=k0*(1-m[...,None])+s.im*m[...,None]
    def cream(s,k): d=np.hypot((s.xx*s.H/s.W-.5)*1.25,(s.yy-.5)*1.05); s.over((255,240,214),k*ss(.38,.80,d))
    # ---- captions
    def draw(s,fn):
        k=2; l=Image.new('RGBA',(s.W*k,s.H*k),(0,0,0,0)); fn(ImageDraw.Draw(l),s.H*k); a=cv2.resize(np.asarray(l,np.float32),(s.W,s.H),interpolation=cv2.INTER_AREA); s.im=s.im*(1-a[...,3:]/255)+a[...,:3]*a[...,3:]/255
    def text(s,d,xy,t,size,fill,font='sans',anchor='lm',sp=0): d.text(xy,t,font=ImageFont.truetype(FONT[font],max(4,int(size))),fill=fill,anchor=anchor)
    def live(s):
        def fn(d,H): W=H*16/9; d.rounded_rectangle((.034*W,.053*H,.123*W,.111*H),.010*H,fill=(232,36,62,255)); r=.005*H; d.ellipse((.047*W-r,.082*H-r,.047*W+r,.082*H+r),fill='white'); s.text(d,(.055*W,.083*H),'LIVE',.043*H,'white')
        s.draw(fn)
    def lower(s,a='ALL-STAR ARENA',b='VANCE   vs   HERO'):
        def fn(d,H): W=H*16/9; d.rectangle((.035*W,.772*H,.373*W,.832*H),fill=(255,182,60,255)); d.rectangle((.035*W,.834*H,.447*W,.920*H),fill=(27,17,52,255)); s.text(d,(.050*W,.803*H),a,.049*H,(30,18,50,255)); s.text(d,(.050*W,.878*H),b,.072*H,(255,244,214,255))
        s.draw(fn)
    def bubble(s,b):
        if not b['a']<=s.f<=b['b']: return
        t=s.f-b['a']; k=min(1,.55+.18*t) if b.get('pop',1) else 1; T=b['t']; full=T[-1][1]; shown=''
        if b.get('at_f'): shown=full[:sum(1 for q in b['at_f'] if s.f>=q)]
        elif b.get('cps'): shown=full[:max(1,int((s.f-T[0][0])*b['cps'])+1)]
        else:
            for f,x in T: shown=x if s.f>=f else shown
        if '|' not in full and (b.get('cps') or b.get('at_f')): w=full.split(' '); full=' '.join(w[:-1])+'|'+w[-1]; n=len(shown); shown=full[:n]
        cx,cy=b['at']; hw,hh=b['size']; tl=b['tail']
        if tl=='mouth': p=s.P('mouth'); r=p[2]*.30; kx,ky=b.get('tip',(-1.12,.03)); tip=(p[0]/s.W+r/s.W*kx,p[1]/s.H+(ky if ky>0 else ky*r/s.H))
        else: tip=tl
        def fn(d,H):
            W=H*16/9; X,Y=cx*W,cy*H; q=np.linspace(0,2*np.pi,160,endpoint=False); e=b.get('round',.62); c,sn=np.cos(q),np.sin(q); px=X+hw*W*k*np.sign(c)*np.abs(c)**e; py=Y+hh*H*k*np.sign(sn)*np.abs(sn)**e; body=list(zip(px,py)); ang=math.atan2((tip[1]*H-Y)/hh/H,(tip[0]*W-X)/hw/W); g=b.get('tw',.16)
            def edge(a): c,sn=math.cos(a),math.sin(a); return (X+hw*W*k*.94*math.copysign(abs(c)**e,c),Y+hh*H*k*.94*math.copysign(abs(sn)**e,sn))
            tail=[edge(ang-g),(tip[0]*W,tip[1]*H),edge(ang+g)]; o=.0042*H
            for poly,cl in((body,(22,16,24,255)),(tail,(22,16,24,255))): d.polygon(poly,fill=cl); d.line(poly+[poly[0]],fill=cl,width=int(2*o),joint='curve')
            for poly in(body,tail): d.polygon(poly,fill=(255,255,255,255))
            L=full.split('|'); sz=b.get('fs',.0722)*H*k; ft=ImageFont.truetype(FONT['comic'],int(sz)); lh=sz*1.10; y0=Y-lh*(len(L)-1)/2; left=len(shown)
            if b.get('at_f'):   # every new letter lands big and settles in two frames
                n=0
                for i,l in enumerate(L):
                    x0=X-d.textlength(l,font=ft)/2
                    for j,ch in enumerate(l):
                        t0=b['at_f'][n]; n+=1
                        if s.f<t0: continue
                        g=(1.30,1.12)[s.f-t0] if s.f-t0<2 and T[0][0]<=t0 else 1.; w0=d.textlength(l[:j],font=ft); w1=d.textlength(l[:j+1],font=ft); d.text((x0+(w0+w1)/2,y0+i*lh+sz*.36),ch,font=ImageFont.truetype(FONT['comic'],int(sz*g)) if g>1 else ft,fill=(18,12,20,255),anchor='ms')
                    n+=1
                return
            for i,l in enumerate(L):
                vis=l[:max(0,left)]; left-=len(l)+1; x0=X-d.textlength(l,font=ft)/2; d.text((x0,y0+i*lh),vis,font=ft,fill=(18,12,20,255),anchor='lm')
        s.draw(fn)
    def phone(s,a,b):
        K={1:(.150,.150,.850,.870),6:(.127,.127,.872,.875),10:(.056,.056,.942,.945),12:(.012,.012,.988,.988),13:(0,0,1,1)}
        if not a<=s.f<=b: return
        xs=sorted(K); x0,y0,x1,y1=[float(np.interp(s.f,xs,[K[k][i] for k in xs])) for i in range(4)]; W,H=s.W,s.H; scr=cv2.resize(s.im,(int((x1-x0)*W),int((y1-y0)*H)),interpolation=cv2.INTER_AREA); bg=cv2.resize(s.im,None,fx=1.25,fy=1.25)[int(H*.125):int(H*.125)+H,int(W*.125):int(W*.125)+W]; s.im=gb(bg,.018*H)*.20+np.array((6,6,14),np.float32); z=(x1-x0)/.70
        def fr(d,Hk): w=Hk*16/9; q=(x0*w-.028*w*z,y0*Hk-.024*Hk*z,x1*w+.028*w*z,y1*Hk+.026*Hk*z); d.rounded_rectangle(q,.020*Hk*z,fill=(9,9,16,255),outline=(168,164,206,255),width=max(1,int(.0045*Hk))); d.ellipse((x0*w-.018*w*z,.5*Hk-.012*Hk*z,x0*w-.007*w*z,.5*Hk+.008*Hk*z),fill=(36,34,56,255))
        s.draw(fr); X,Y=int(x0*W),int(y0*H); s.im[Y:Y+scr.shape[0],X:X+scr.shape[1]]=scr
        def th(d,Hk):
            w=Hk*16/9
            for c,t in((x0-.024*z,y0+.565*z*.99),(x1+.022*z,y0+.515*z)): d.rounded_rectangle(((c-.031*z)*w,t*Hk,(c+.031*z)*w,(t+.33*z)*Hk),.028*w*z,fill=(66,50,72,255),outline=(24,18,30,255),width=max(1,int(.005*Hk)))
        s.draw(th)
    def crowd2d(s,a):
        """dark heads, a raised phone and a microphone in front of the arena"""
        h,w=a.shape[:2]; o=(s.f-1)*.050; k=(12,11,22); H=h
        for x,y,r in((.905,.765,.115),(.165,.935,.085),(.775,.945,.060),(.60,1.01,.05),(.40,1.03,.06)): cv2.circle(a,(int(x*w),int((y+o)*H)),int(r*H),k,-1,cv2.LINE_AA); cv2.circle(a,(int(x*w),int((y+o)*H)),int(r*H),(44,40,70),max(1,int(.004*H)),cv2.LINE_AA)
        x,y=.785,.655+o; cv2.circle(a,(int(x*w),int(y*H)),int(.036*H),k,-1,cv2.LINE_AA); cv2.line(a,(int(x*w),int(y*H)),(int((x+.012)*w),int((y+.30)*H)),k,max(2,int(.034*H)),cv2.LINE_AA)
        x,y=.155,.64+o; cv2.rectangle(a,(int((x-.024)*w),int((y-.075)*H)),(int((x+.024)*w),int((y+.075)*H)),k,-1); cv2.rectangle(a,(int((x-.020)*w),int((y-.066)*H)),(int((x+.020)*w),int((y+.066)*H)),(84,120,214),-1); cv2.circle(a,(int(x*w),int((y+.03)*H)),max(1,int(.007*H)),(230,60,70),-1,cv2.LINE_AA)
    def negative(s,p):
        l=gb(s.im.mean(2),.8*s.H/1080); th=np.full_like(l,86.); m=(l>th).astype(np.float32); m[(s.im[...,0]-s.im[...,1]>70)&(s.im[...,1]<90)]=0; rg=np.random.default_rng(5); d=np.hypot(s.xx*s.H-p[0],s.yy*s.H-p[1])/s.H; an=np.arctan2(s.yy*s.H-p[1],s.xx*s.H-p[0]); tb=np.interp(an,np.linspace(-math.pi,math.pi,64),np.abs(rg.normal(size=64))*.045); m=np.maximum(m,(d<.21+tb)); s.im=np.where(m[...,None]>.5,np.array((255,243,206),np.float32),np.array((17,12,38),np.float32))
    # ---- all together
    def run(s):
        m=s.meta; f=s.f
        if 'starflash' in m and m['starflash'][0]<=f<=m['starflash'][1] and s.P('star'):
            a,b=m['starflash']; p=s.P('star'); k=(.55,1,1.05,1.1,.9,.6,.3)[min(6,f-a)]; L=.040*k; s.local(p[0],p[1],.12,lambda X,Y:np.clip(np.clip(1-np.abs(X)/L,0,1)*np.exp(-(Y/(.0045*np.clip(1-np.abs(X)/L,.02,1)))**2)+np.clip(1-np.abs(Y)/(1.6*L),0,1)*np.exp(-(X/(.0045*np.clip(1-np.abs(Y)/(1.6*L),.02,1)))**2)+np.exp(-(X*X+Y*Y)/.007**2),0,1)+.25*np.exp(-(X*X+Y*Y)/.02**2)*k,(244,244,250))
        if 'negative' in m and f==m['negative']: s.bloom(); s.negative(s.P('hit')); return s.out()
        s.grade(); s.tone(); s.rim()
        if 'mb' in m: s.motion(m['mb'])
        k=LOOK.get(s.n,{}).get('dof',m.get('dof'))
        if k: s.dof(k)
        if 'speed' in m: s.speed(*m['speed'],m.get('mb'))
        s.bloom()
        for n in m.get('shine',[]): s.glow(n)
        if 'pulse' in m: s.pulse(m['pulse'])
        if 'kick' in m: s.kick(*m['kick'])
        if 'glow' in s.pts and 'shine' not in m: s.glow('glow')
        if 'spark' in m: s.spark(m['spark'])
        if s.n==2: s.whitefloor(lerpk([(61,.80),(62,.85),(63,1),(64,.80),(65,.62),(67,.38),(70,.22),(77,.05)],f),.70,(38,78),lerpk([(61,(170,198,246)),(62,(186,206,246)),(63,(250,250,246)),(64,(214,214,240)),(65,(180,190,240)),(70,(130,150,235))],f))
        if s.n==2 and f>=63: s.sparks(s.P('hit') if 'hit' in s.pts else (.485*s.W,.40*s.H),max(0,f-63)+1,26,63,.16,.05,w=1.8)
        if 'paledust' in m: 
            a,b=m['paledust']
            if a<=f<=b: s.whitefloor(lerpk([(a,1),(943,1),(944,.9),(946,.75)],f),.66,(62,92),lerpk([(943,(250,250,246)),(944,(216,220,244)),(946,(172,200,246))],f)); s.shards2d(942,.52)
        if 'flyoff' in m: s.flyoff(*m['flyoff'])
        if 'ringwave' in m: s.ring(*m['ringwave'])
        if 'burst' in m: s.burst(*m['burst'])
        if 'sparklines' in m:
            a,b,n=m['sparklines']; s.sparks(s.P(n),max(0,f-a)+1,46,a,.55,.15,decay=12.) if a<=f<=b else None
        if 'floorwave' in m: s.floorwave(*m['floorwave'])
        if 'sparkle' in m: s.sparkle(m['sparkle'])
        if 'ripple' in m: s.ripple(m['ripple']); s.drops(m['ripple'])
        for f0,n,*q in m.get('dust',[]): s.P(n,f0) and s.cloud(s.P(n,f) if q and s.P(n,f) else s.P(n,f0),f-f0,**(dict(w=q[0],h=q[1],k=1.0,g0=.55) if q else {}))
        for f0,n,r in m.get('puffs',[]): p=s.P(n,f0); s.cloud(p,f-f0,9,r*p[2]/s.H*1.5,r*p[2]/s.H*.55,.9,.006)
        if 'puff' in m:
            a,b,n=m['puff']; p=s.P(n)
            if a<=f<=b and p: k=math.sin(math.pi*min(1,(f-a+1)/(b-a+2)))**.5; s.spot(p[0]+.012*(f-a)*s.H,p[1],.115*s.H,.034*s.H,(255,238,214),.95*k,'over')
        if 'trail' in m: s.trail(*m['trail'],0)
        if 'bank' in m: s.bank(m['bank'])
        s.swipe()
        if 'dustfull' in m: a,b=m['dustfull']; f>=a and s.fog(.75*(f-a+1)/(b-a+1))
        if 'fogdust' in m: 
            if len(m['fogdust'][0])>2: q=m['fogdust']; s.fogwall(lerpk([(z[0],z[1]) for z in q],f),lerpk([(z[0],z[2]) for z in q],f),q[0][3] if len(q[0])>3 else 9.); m=dict(m,fogdust=[(0,0)])
            k=lerpk([tuple(q) for q in m['fogdust']],f); e=m['fogdust'][-1][0]; k*=max(0,1-max(0,f-e)/8); k>.02 and s.fog(k)
        if 'eyecut' in m: s.eyecut(*m['eyecut'],[(1049,.05),(1050,.18),(1051,.32),(1053,.70),(1056,.95)],1059)
        if 'eyeopen' in m and f>=1061: s.eyecut(1061,1066,[(1061,.92),(1062,.85),(1063,.72),(1064,.45),(1066,0)],1059)
        if m.get('shine_glass') and 1057<=f<=1060: s.cream(.8 if f<1060 else .55)
        for q in([m['shine_glass']] if 'shine_glass' in m else [])+([(1053,1056)] if 'eyecut' in m else []): s.glass(*q)
        h=[(q,.29) for q in m.get('flash',())]+[(q,{940:.62,976:.58}.get(q,.29)) for q in m.get('haze',())]
        for f0,k in h:
            t=f-f0
            if 0<=t<=9: s.over(HAZE,np.float32(k*(.78 if k<.4 else .68)**t))
        if 'phone' in m and s.f<=9: s.crowd2d(s.im)
        if 'live' in m and m['live'][0]<=f<=m['live'][1]: s.live()
        if 'lower' in m and m['lower'][0]<=f<=m['lower'][1]: s.lower()
        if 'bubble' in m: s.bubble(m['bubble'])
        if 'phone' in m: s.phone(*m['phone'])
        return s.out()
    def out(s): return cv2.cvtColor(np.clip(s.im+.5,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR)
def one(a):
    d,o,f,skip=a; q=f'{o}/f_{f:04d}.png'
    if skip and os.path.exists(q) and os.path.getsize(q)>2000: return 0
    if not os.path.exists(f'{d}/f_{f:04d}.png'): return 0
    i=Frame(d,f).run(); cv2.imwrite(q+'.tmp.png',i,[cv2.IMWRITE_PNG_COMPRESSION,3]); os.replace(q+'.tmp.png',q); return 1
if __name__=='__main__':
    ap=argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('frames',nargs='?',default=''); ap.add_argument('--jobs',type=int,default=4); ap.add_argument('--skip',action='store_true'); A=ap.parse_args(); os.makedirs(A.out,exist_ok=True); F=[]
    for q in A.frames.split(',') if A.frames else []: a,*b=q.split('-'); F+=range(int(a),int((b or [a])[0])+1)
    F=F or [int(x[2:6]) for x in sorted(os.listdir(A.src)) if x.startswith('f_') and x.endswith('.png') and len(x)==10]
    from multiprocessing import Pool
    with Pool(A.jobs) as p: n=sum(p.imap_unordered(one,[(A.src,A.out,f,A.skip) for f in F],2))
    print('fx frames',n)
