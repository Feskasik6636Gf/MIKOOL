import cv2
"""All textures are painted here from code (numpy/PIL): nothing is cut from the reference."""
import numpy as np, os; from PIL import Image, ImageDraw, ImageFont, ImageFilter
O='assets/tex/'; os.makedirs(O,exist_ok=True); rng=np.random.default_rng(7); H=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
FB='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
def crowd():
    """128 people x 64 rows: arms like a little boat, dark head with a light edge, stairs every 13 seats; nobody sits exactly in line"""
    W,Hh,c,h,K=4096,1152,32,18,2; im=Image.new('RGB',(W*K,Hh*K),H('#1E2150')); d=ImageDraw.Draw(im)
    pal=['#4356B8','#3A4AA6','#4F63C8','#343F92','#B23A5C','#C44A68','#8C3152','#C08A5A','#C6CEE6','#8FB2DC','#5A4C9C']; pr=np.array([.24,.20,.13,.13,.07,.05,.05,.025,.035,.03,.04]); pr/=pr.sum()
    for r in range(Hh//h):
        for k in range(W//c):
            if rng.random()<.07 or k%13==0 and k<W//c-2: continue
            z=rng.uniform(.80,1.06); x=(k+(.5 if r%2 else 0))*c+rng.uniform(-3,3); y=r*h+rng.uniform(-3,3); q=np.array(H(pal[rng.choice(len(pal),p=pr)]))*(.66+.44*rng.random()); q=tuple(int(min(255,v)) for v in q); li=tuple(int(v+(240-v)*.62) for v in q); dk=tuple(int(v*.45) for v in q); up=rng.uniform(4,9)
            for xo in((x,x-W) if x+c>W else (x,)):
                P=lambda L:[((xo+16+(a-16)*z)*K,(y+(b_-10)*z+10)*K) for a,b_ in L]
                d.polygon(P([(2,9),(5,8),(8,12),(24,12),(27,8),(30,9),(27,17),(23,19),(9,19),(5,17)]),fill=q); d.pieslice(P([(9,3),(23,19)]),180,360,fill=dk); d.arc(P([(9,3),(23,19)]),200,340,fill=q,width=2*K); d.rounded_rectangle(P([(12,9),(20,11)]),2*K//2,fill=li)
    for k in range(0,W//c-2,13):
        x=k*c; d.rectangle(((x+7)*K,0,(x+25)*K,Hh*K),fill=H('#1A1C46')); [d.rectangle(((x+9)*K,y*K,(x+23)*K,y*K+K),fill=H('#363C78')) for y in range(5,Hh,h//2)]
    im.resize((W,Hh),Image.LANCZOS).save(O+'crowd.png')
def led(a,x0,w,y0,y1,kind):
    """one lamp panel: sharp light edge on the left, two flat steps, glow at the right end"""
    B,D,G=[np.array(H(c),float) for c in((('#C82436','#98203A','#DDA2B4') if kind=='r' else ('#1C5AB2','#12448E','#86C4E6')))]; n=int(w); u=(np.arange(n)+.5)/n; c=np.where(u[:,None]<.45,B,D); g=np.clip((u-.76)/.24,0,1)**2; c=c*(1-g[:,None]*.85)+G*g[:,None]*.85; c[u<.022]=G; x=(int(x0)+np.arange(n))%a.shape[1]; a[y0:y1,x]=c[None]
def boards():
    """panels at the floor, a quarter of the ring: cream line, lamps and the name of the arena every 22.5 deg, light bars below"""
    W,h=6144,156; a=np.zeros((h,W,3),float); a[:]=H('#20265A'); x=0; T=[]
    for q,fill in enumerate(('bbrr','bbbb','rrbb','rrrr')):
        x=q*W/4; w=[512,*(np.array([(262,250),(270,242),(255,257),(248,264)][q]*2)*1.0)]; T.append((x,w[0])); x+=w[0]
        for t,ww in zip(fill,w[1:]): led(a,x,ww+1,12,122,t); x+=ww
    a[:7]=H('#F6EFE4'); a[7:12]=H('#1A1E48'); a[122:]=H('#1B1F4C'); im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); f=ImageFont.truetype(FB.replace('-Bold','-Regular'),54)
    for i,(x,w) in enumerate(T):
        t=Image.new('RGB',(int(w),102),H('#20265A')); q=ImageDraw.Draw(t); q.text((w/2,50),'ALL  STAR   ARENA',font=f,fill=H('#E9ECF6'),anchor='mm',stroke_width=1,stroke_fill=H('#E9ECF6')); im.paste(t,(int(x),14)); d.rectangle((x+w-22,12,x+w,121),fill=H('#B8283C'))
        for c in(x+w*.52,x+W/8+w*.5): d.rectangle((c-176,120,c+176,150),fill=H('#151A44')); d.rectangle((c-160,128,c+160,138),fill=H('#7FE2FA'))
    im.save(O+'boards.png')
def fascia():
    """balcony: wooden boards, cream edge, lamp ribbon, dark apron; every strip keeps its real height"""
    W,h=4096,256; a=np.zeros((h,W,3),float); a[:]=H('#201F4E'); r=np.random.default_rng(12); x=0; L=['#8A5A40','#6E4B42','#443A50','#B07845','#5A4654','#96633E','#503E4E','#A26C42']
    while x<W-6:
        w=int(r.choice([10,14,18,30,34,38,42])); g=int(r.choice([3,4,4,8])); a[10:112,x+g:min(W,x+g+w)]=H(L[r.integers(len(L))]); a[10:112,x+g+w-2:min(W,x+g+w)]=H('#1E1A34'); x+=w+g
    a[0:6]=H('#9C9AB8'); a[6:11]=H('#1D1C44'); a[112:121]=H('#26285C'); a[121:125]=H('#C8BCB4'); a[125:130]=H('#1D1F4C'); x=0; k=0; run=['r','r','r','b','b','r','b','b','b','r','r','b','b']
    while x<W: w=int(r.integers(118,150)); led(a,x,min(w,W-x)+0,130,186,run[k%len(run)]); x+=w; k+=1
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'fascia.png')
def floor():
    """arena floor 4096²: brushed streaks + markings; world size 56 m"""
    N=4096; b=np.array(H('#587AC4'),float); n=rng.random((N//2,N//64)); n=np.array(Image.fromarray((n*255).astype('uint8')).resize((N,N),Image.BICUBIC),float)/255; n2=np.array(Image.fromarray((rng.random((N//6,N//220))*255).astype('uint8')).resize((N,N),Image.BICUBIC),float)/255
    yy,xx=np.mgrid[0:N,0:N].astype(np.float32); r=np.hypot(xx-N/2,yy-N/2)/N*56; t=np.arctan2(yy-N/2,xx-N/2); k=.86+.16*n+.12*n2; a=b[None,None]*k[...,None]*(1.04-.010*r)[...,None]
    def ring(r0,w,c,al=1): m=np.clip((w/2-np.abs(r-r0))/.012+.5,0,1)*al; a[:]=a*(1-m[...,None])+np.array(H(c),float)*m[...,None]
    ring(3.2,.05,'#9DB8F0',.8); ring(9.0,.05,'#9DB8F0',.7); ring(9.25,.03,'#9DB8F0',.6); ring(16.2,.10,'#7FE6F5')
    m=(np.abs(r-16.75)<.30)&(((t*180/np.pi)*1.2+ (r-16.75)*2.2)%2<1.05); a[m]=H('#E58A78'); m=(np.abs(r-16.75)<.30)&~m; a[m]=a[m]*.62+np.array(H('#3A2F56'))*.38
    ring(20.5,.05,'#9DB8F0',.5)
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'arena_floor.png')
def score():
    W,h=1600,900; im=Image.new('RGB',(W,h),H('#191B3E')); d=ImageDraw.Draw(im); d.rounded_rectangle((26,26,W-26,h-26),18,outline=H('#8FC7FF'),width=9); d.rectangle((60,60,W-60,270),fill=H('#2A2458'))
    f=ImageFont.truetype(FB,150); g=ImageFont.truetype(FB,330)
    for t,x in(('VANCE',340),('VS',800),('HERO',1250)): d.text((x,168),t,font=f,fill=H('#F0C878'),anchor='mm')
    for t,x in(('00',370),(':',800),('00',1230)): d.text((x,560),t,font=g,fill=H('#FBF1D6'),anchor='mm')
    im.save(O+'score.png')
def mixc(a,b,t): a,b=np.array(a,float),np.array(b,float); return a*(1-t)+b*t
def vgrad(W,h,stops):
    y=np.linspace(0,1,h); c=np.stack([np.interp(y,[s for s,_ in stops],[H(k)[i] for _,k in stops]) for i in range(3)],1); return np.repeat(c[:,None],W,1)
def night_shop(name,top,topd,pool,mid,low,box,seed,W=1800,h=640,n=6):
    """glass front at night, measured on the original: lit strip on top, pools of light under the lamps, four shelves full of boxes, wide slanted bands of light"""
    r=np.random.default_rng(seed); yy,xx=np.mgrid[0:h,0:W].astype(float); T0=int(h*.215); C=lambda c:np.array(H(c),float); L=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]; pw=W/n
    a=L(C(mid),C(low),(yy-T0)/(h-T0)*1.05); g=np.exp(-(((xx/pw+.35)%1.62-.81)/.42)**2-((yy-T0)/105)**2); a=L(a,C(pool),g); t=L(C(top),C(topd),.5+.5*np.cos(xx/pw*2*np.pi*.62+seed)-.25*(yy/T0)); a=np.where((yy<T0)[...,None],t,a)
    k=np.zeros((h,W)); bx=C(box)
    for j,y in enumerate((317,404,490,576)):
        x=3
        while x<W:
            w=int(r.integers(43,52)); hh=28 if j==0 else int(r.choice((40,44,48,52,74,80),p=(.24,.22,.2,.14,.1,.1))); k[y-hh:y,x:x+w]=1; x+=w+5
        k[y:y+6]=1.45
    a=L(a,bx,k*.70)
    for x,w in((40,150),(470,175),(1010,150),(1480,190)): m=(xx>x+(h-yy)*.36)&(xx<x+w+(h-yy)*.36); a=np.where(m[...,None],a+(np.array([255,232,214])-a)*np.where(yy<T0,.30,.21)[...,None],a)
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); M=H('#201A3C')
    d.rectangle((0,T0-3,W,T0+14),fill=M); d.rectangle((0,T0-1,W,T0+7),fill=H('#4E4278'))
    for i in range(n+1): x=int(W*i/n); d.rectangle((x-8,0,x+8,h),fill=M)
    d.rectangle((0,0,W,7),fill=M); d.rectangle((0,h-12,W,h),fill=M)
    for x in(W//2-38,W//2+38): d.rounded_rectangle((x-6,338,x+6,470),4,fill=H('#A493A8'))
    im.save(O+name+'.png')
def nshops():
    for q in(('ns_warm','#FFE7A6','#D9B47C','#EC9A56','#B0703E','#75503A','#6E5C4A',1),('ns_amber','#FFEDB4','#E2BE80','#F2AA5E','#BC7E48','#7E583E','#76624C',2),('ns_teal','#AEFCEC','#74CDB8','#66A5B0','#3F7F84','#275866','#274A52',3),('ns_blue','#9CECFA','#6CC0DC','#8E8CD8','#5E5C98','#40406E','#3C4068',4),('ns_lilac','#D4E6FF','#9FB4EA','#9A98DC','#66659C','#47466E','#42456A',5),('ns_plum','#FFC27C','#D98C5C','#8482CC','#57548E','#3E3C68','#3A3C62',6)): night_shop(*q)
def brick(name,c,line,W=1024,h=1024,var=10,bw=64,bh=26,seed=5):
    r=np.random.default_rng(seed); im=Image.new('RGB',(W,h),H(line)); d=ImageDraw.Draw(im); C=np.array(H(c),float)
    for j in range(h//bh+1):
        for i in range(-1,W//bw+1): q=np.clip(C+r.normal(0,var),0,255).astype(int); x=i*bw+(bw//2 if j%2 else 0); d.rectangle((x+1,j*bh+1,x+bw-2,j*bh+bh-2),fill=tuple(int(v) for v in q))
    return im
def facade(name,wall,line,frame,lit,seed,cols=6,rows=3,W=1536,h=1024,p=.42,sill='#8A6E8E'):
    """upper floors: brick + framed windows; tile = cols x rows"""
    r=np.random.default_rng(seed); im=brick('',wall,line,W,h,6,40,16,seed); d=ImageDraw.Draw(im); cw,ch=W/cols,h/rows
    for j in range(rows):
        d.rectangle((0,int(j*ch),W,int(j*ch+14)),fill=H(sill))
        for i in range(cols):
            x0,y0=i*cw+cw*.22,j*ch+ch*.22; x1,y1=i*cw+cw*.80,j*ch+ch*.86; on=r.random()<p; c=H(lit[r.integers(len(lit))]) if on else H(['#2A2C58','#3A3A6E','#5B4A7E'][r.integers(3)])
            d.rectangle((x0-9,y0-9,x1+9,y1+9),fill=H(frame)); d.rectangle((x0,y0,x1,y1),fill=c); 
            if on: d.rectangle((x0,y0,x1,y0+(y1-y0)*.35),fill=tuple(min(255,int(v*1.12)) for v in c))
            else: d.polygon([(x0+20,y1),(x0+60,y1),(x1-10,y0),(x1-50,y0)],fill=tuple(int(v*1.18) for v in c))
            m=(x0+x1)/2; d.rectangle((m-4,y0,m+4,y1),fill=H(frame)); d.rectangle((x0,y0+(y1-y0)*.42,x1,y0+(y1-y0)*.42+7),fill=H(frame)); d.rectangle((x0-16,y1+9,x1+16,y1+22),fill=H(sill))
    im.save(O+name+'.png')
def fac_wall():
    """fine soft brick of the night blocks, tile 3.2 m"""
    im=brick('','#5E4C6C','#544462',512,512,5,34,21,11); a=np.asarray(im,float); r=np.random.default_rng(2); b=cv2.GaussianBlur(np.pad(r.normal(0,1,(512,512)),64,'wrap'),(0,0),22)[64:-64,64:-64]; a*=(1+.05*b/b.std())[...,None]; Image.fromarray(a.clip(0,255).astype('uint8')).save(O+'fac_wall.png')
def towers():
    for k,(w,seed) in enumerate((('#2C2752',1),('#241F48',2),('#332C5C',3))):
        r=np.random.default_rng(seed); W,h=1024,1024; im=Image.new('RGB',(W,h),H(w)); d=ImageDraw.Draw(im); n=12
        for j in range(n):
            for i in range(n):
                q=r.random(); c='#F6E08A' if q<.11 else '#F0A65E' if q<.22 else '#8AD4E4' if q<.31 else '#A85A78' if q<.36 else ['#3B3568','#4A3F74','#57487E','#333A78'][r.integers(4)]; x,y=i*W/n+18,j*h/n+16; d.rectangle((x,y,x+50,y+54),fill=H(c)); 
                if q<.31: d.rectangle((x,y,x+50,y+16),fill=tuple(min(255,int(v*1.08)) for v in H(c)))
        im.save(O+f'tower{k}.png')
    for k,(w,seed) in enumerate((('#2A2450',5),('#262048',6),('#2E2856',7))):   # blocks behind the parking lot: wider pitch, warm and light blue windows
        r=np.random.default_rng(seed); W=1024; im=Image.new('RGB',(W,W),H(w)); d=ImageDraw.Draw(im); n=12
        for j in range(n):
            for i in range(n):
                q=r.random(); c='#FFE98F' if q<.10 else '#FFB468' if q<.19 else '#8DB4FF' if q<.25 else ['#3A3468','#3B4A88','#53447C','#443A6C','#3E3A6E'][r.integers(5)]; x,y=i*W/n+17,j*W/n+15; d.rectangle((x,y,x+51,y+56),fill=H(c))
        im.save(O+f'towerl{k}.png')
    brick('','#5E3E58','#46304E',512,512,7,64,26,9).save(O+'brick_n.png')
def asphalt(name,base,spread,seed,W=1024,h=1024,streak=(3,40)):
    from scipy.ndimage import gaussian_filter as gf   # wraps, so the tile has no seams
    r=np.random.default_rng(seed)
    def n(a,b): q=gf(r.random((h,W)).astype('float32'),(a*.42,b*.42),mode='wrap'); return (q-q.mean())/q.std()
    k=1+.055*n(*streak)+.035*n(6,150)+.03*n(120,160); Image.fromarray(np.clip(np.array(H(base),float)*k[...,None]+np.array(H(spread),float)*n(150,150)[...,None]*.03,0,255).astype('uint8')).save(O+name+'.png')
def planks():
    r=np.random.default_rng(4); W,h=1024,1024; a=np.zeros((h,W,3)); 
    for j in range(8): a[j*128:(j+1)*128]=mixc(H('#5A5080'),H('#665A8C'),r.random())
    n=np.array(Image.fromarray((r.random((h//2,24))*255).astype('uint8')).resize((W,h),Image.BICUBIC),float)/255; a*= (.86+.22*n)[...,None]
    for j in range(8): a[j*128:j*128+5]=H('#3A3260')
    for x in (0,340,690): a[:,x:x+4]=H('#40376A')
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'planks.png')
def day_shop(name,kind,W=1800,h=620,seed=1,n=5):
    """shop window at sunset: muted back wall, lamps, shelves, thin dark frame"""
    r=np.random.default_rng(seed); q=lambda c,v=.10:tuple(int(np.clip(z*(1+r.uniform(-v,v)),0,255)) for z in H(c))
    pal={'market':[(0,'#C09074'),(.4,'#A87866'),(1,'#7A5660')],'bakery':[(0,'#E8BE90'),(.45,'#CFA07E'),(1,'#93685F')],'records':[(0,'#B48AE0'),(.5,'#8A60C4'),(1,'#54408E')],'flora':[(0,'#E4B496'),(.5,'#C9927E'),(1,'#86586A')],'cafe':[(0,'#E6B98A'),(.5,'#C48F6E'),(1,'#7E5360')]}[kind]
    a=vgrad(W,h,pal); xx=np.linspace(0,1,W); yy=np.linspace(0,1,h)[:,None]
    for c in(.1,.3,.5,.7,.9): a+=(np.exp(-((xx[None]-c)/.075)**2)*np.exp(-((yy-.24)/.24)**2))[...,None]*np.array([44,40,26])
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im)
    if kind=='market':
        cols=['#A8604C','#C08E50','#2F6C7C','#3F8A88','#C9AE88','#8E4A4E','#4F7F7A','#D09A5A']
        d.rectangle((0,0,150,h),fill=H('#7E444E')); [d.rectangle((g*34-(17 if t%2 else 0)+2,t*18+2,g*34+15,t*18+15),fill=q('#8E4E54',.06)) for t in range(35) for g in range(5)]
        for y in(150,235,320,405):
            x=170
            while x<W:
                c=cols[r.integers(len(cols))]; w=int(r.integers(16,27)); hh=int(r.integers(44,58)); d.rectangle((x,y-hh,x+w,y),fill=q(c)); d.rectangle((x,y-hh+10,x+w,y-hh+14),fill=q('#D8C09A',.05)) if r.random()<.4 else None; x+=w+(2 if r.random()<.9 else 14)
            d.rectangle((150,y,W,y+9),fill=H('#8FA0A0'))
        x=20
        while x<W:
            c=['#C8503E','#D9A43C','#7E9A4C','#D9A43C'][int(x/430)%4]; w=40; d.rounded_rectangle((x,h-120,x+w,h-60),6,fill=q(c,.05)); d.rectangle((x,h-104,x+w,h-82),fill=H('#E6CFA8')); d.rounded_rectangle((x-2,h-128,x+w+2,h-114),4,fill=q('#D9A43C',.05)); x+=w+int(r.integers(5,12))
        d.rectangle((0,h-62,W,h),fill=H('#8A5240')); d.rectangle((0,h-62,W,h-56),fill=H('#B87850'))
    elif kind=='records':
        for y in(330,430,530):
            for x in range(10,W,30): hh=int(r.integers(24,56)); d.rectangle((x,y-hh,x+22,y),fill=q('#9C7ACC',.16))
            d.rectangle((0,y,W,y+8),fill=H('#5D4596'))
        for x in(280,900,1480): d.ellipse((x-62,170,x+62,294),fill=H('#241C40')); d.ellipse((x-22,210,x+22,254),fill=H('#56D3D8')); d.ellipse((x-7,225,x+7,239),fill=H('#FAF5FF'))
    else:
        for y in(205,300,395,490):
            x=14
            while x<W: w=int(r.integers(14,30)); hh=int(r.integers(22,60)); r.random()<.8 and d.rounded_rectangle((x,y-hh,x+w,y),4,fill=tuple(int(v*.86) for v in mixc(H(pal[2][1]),H(pal[1][1]),.35+.35*r.random()))); x+=w+int(r.integers(4,14))
            d.rectangle((0,y,W,y+7),fill=tuple(int(v*.92) for v in H(pal[2][1])))
        d.rectangle((0,h-90,W,h),fill=tuple(int(v*.80) for v in H(pal[2][1])))
        if kind=='bakery':
            d.rounded_rectangle((60,110,300,430),8,fill=H('#2A4658')); f=ImageFont.truetype(FB,34); d.text((180,150),'SPECIALS',font=f,fill=H('#BFD0C4'),anchor='mm'); [d.rectangle((100,195+t*36,100+int(r.integers(80,160)),201+t*36),fill=H('#9FB0B0')) for t in range(6)]
    lamp=H('#2B3A4C')
    for c in(.1,.3,.5,.7,.9): x=int(W*c); d.line((x,0,x,92),fill=lamp,width=4); d.polygon([(x-44,128),(x+44,128),(x+15,90),(x-15,90)],fill=lamp); d.rectangle((x-38,128,x+38,135),fill=H('#FFE9B8'))
    a=np.asarray(im).astype(float)
    for x,w in((260,90),(980,130),(1560,70)): m=(np.arange(W)[None]>x+(1-yy)*h*.4)&(np.arange(W)[None]<x+w+(1-yy)*h*.4); a=np.where(m[...,None],a+(np.array([255,232,214])-a)*.12,a)
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); fr=H('#28384E')
    for t in range(n+1): x=int(t*W/n); d.rectangle((x-7,0,x+7,h),fill=fr)
    d.rectangle((0,0,W,12),fill=fr); d.rectangle((0,h-12,W,h),fill=fr); im.save(O+name+'.png')
def door():
    """brick bay with a glazed shop door"""
    W,h=520,700; im=brick('','#8E4C54','#6A3644',W,h,6,40,18,4); d=ImageDraw.Draw(im); tl=H('#245A66'); d.rectangle((170,60,500,h),fill=H('#1E3040')); d.rectangle((186,76,484,h),fill=tl); d.rectangle((214,110,456,470),fill=H('#7E6A70')); d.polygon([(240,470),(330,470),(456,230),(456,110),(430,110)],fill=H('#96808A')); d.rectangle((214,500,456,h-30),fill=H('#1C4A56')); d.rectangle((222,330,234,440),fill=H('#E0C088')); d.rectangle((0,0,16,h),fill=H('#E0A070')); d.rectangle((506,0,W,h),fill=H('#E0A070')); im.save(O+'ds_door.png')
def inside(name,kind,W=1400,h=560,seed=1):
    """back wall of a shop seen through the glass at sunset: warm light and faint shelves (market: full shelves)"""
    r=np.random.default_rng(seed); pal={'market':('#F2B890','#D99A80'),'bakery':('#F2C08C','#C98F6C'),'flora':('#F0B09C','#D08C86'),'records':('#A878D8','#6E48A8'),'cafe':('#EDB488','#B97C64')}[kind]; A,B=[np.array(H(c),float) for c in pal]
    yy=np.linspace(0,1,h)[:,None,None]; a=A+(B-A)*yy; a=np.repeat(a,W,1); xx=np.linspace(0,1,W)[None]
    for c in(.12,.37,.63,.88): a+=(np.exp(-((xx-c)/.075)**2)*np.exp(-((np.linspace(0,1,h)[:,None]-.42)/.24)**2))[...,None]*(np.array([26,26,30]) if kind=='records' else np.array([14,34,34]))
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); mx=lambda t:tuple(int(A[i]*(1-t)*.5+B[i]*(1-t)*.5+np.array(H('#4A3048' if kind!='records' else '#3A2468'))[i]*t) for i in range(3))
    if kind=='market':
        C=['#3F8E96','#E0774A','#8FA046','#B8465A','#3F7F98','#E58A50','#4F9AA0','#C8584E']; d.rectangle((70,120,W,h),fill=H('#D4917C'))
        for y in(215,305,395,485):
            x=86
            while x<W-10:
                c=C[r.integers(len(C))]; w=int(r.integers(30,44)); hh=int(r.integers(54,66)); b=H(c); d.rectangle((x,y-hh,x+w,y),fill=tuple(int(v*.94) for v in b)); d.rectangle((x+w-5,y-hh,x+w,y),fill=tuple(int(v*.78) for v in b)); x+=w+1
            d.rectangle((70,y,W,y+13),fill=H('#6E8CA0')); d.rectangle((70,y+9,W,y+13),fill=H('#4E6A84'))
        for x in(70,400,730,1060,1390): d.rectangle((x-6,120,x+6,h),fill=H('#5E7C92'))
    else:
        for y in(215,300,385,470):
            x=10
            while x<W:
                L=int(r.integers(150,300)); d.rectangle((x,y,x+L,y+6),fill=mx(.36)); q=x+6
                while q<x+L-20: w=int(r.integers(14,26)); hh=int(r.integers(20,56)); (r.random()<.66) and d.rectangle((q,y-hh,q+w,y),fill=mx(.16+.14*r.random())); q+=w+int(r.integers(4,12))
                x+=L+int(r.integers(20,70))
    im.save(O+name+'.png')
def insides(): [inside('in_'+k,k,seed=i+3) for i,k in enumerate(('market','bakery','flora','records','cafe'))]
def dbrick(): brick('','#A8505C','#8A3E50',512,512,9,58,26,14).save(O+'ds_brick.png')
def specials():
    im=Image.new('RGB',(300,420),H('#2C4560')); d=ImageDraw.Draw(im); d.text((150,52),'SPECIALS',font=ImageFont.truetype(FB,46),fill=H('#A8C4C8'),anchor='mm')
    for t,(a,b) in enumerate(((60,150),(60,190),(70,160),(60,200),(60,140),(60,180))): d.rectangle((a,120+t*46,b,128+t*46),fill=H('#8FB0B8')); d.rectangle((228,120+t*46,250,128+t*46),fill=H('#8FB0B8'))
    im.save(O+'specials.png')
def dshops(): [day_shop('ds_'+k,k,seed=i) for i,k in enumerate(('market','bakery','records','flora','cafe'))]; door()
def facades(): facade('fac_night','#4A4068','#3A3158','#2A2348',['#F8DE8C','#F0B070','#E8906A','#FFE9A6'],3); facade('fac_day','#7E4F6E','#6A4262','#3A2A4E',['#F7D08A','#F2B078'],8,p=.30,sill='#A87890'); facade('fac_day2','#5E4468','#4E3A5C','#33284A',['#F7D08A','#F2B078'],9,p=.24,sill='#8E6E90')
def _fbm(W,h,sx,sy,seed,oct_=6,gain=.55):
    """smooth noise built of enlarged random grids"""
    r=np.random.default_rng(seed); o=np.zeros((h,W)); t=0; am=1.
    for k in range(oct_):
        nx,ny=max(2,int(sx*2**k)),max(2,int(sy*2**k)); g=Image.fromarray((r.random((ny+3,nx+3))*255).astype('uint8')); o+=am*np.asarray(g.resize((W,h),Image.BICUBIC),float)/255; t+=am; am*=gain
    return o/t
def _sky(name,grad,cloud,edge,thr,seed,warp=150):
    """evening sky: big torn clouds with a thin bright rim"""
    W,h=2048,1024; a=vgrad(W,h,grad); c=vgrad(W,h,cloud); e=vgrad(W,h,edge); yy,xx=np.mgrid[0:h,0:W]; u=_fbm(W,h,5,3,seed+1)-.5; v=_fbm(W,h,5,3,seed+2)-.5; f=_fbm(W,h,6,4,seed,7,.50); X=np.clip(xx+u*warp*3,0,W-1).astype(int); Y=np.clip(yy+v*warp*2,0,h-1).astype(int); f=f[Y,X]
    q=np.interp(np.arange(h)/h,[0,.35,.7,1],thr)[:,None]; d=f-q; m=np.clip(d/.0035,0,1)[...,None]; w=.007+.010*_fbm(W,h,14,8,seed+4); k=(np.clip(1-np.abs(d-w*.4)/w,0,1)**.8*(.35+.65*_fbm(W,h,9,6,seed+5)*1.6).clip(0,1))[...,None]; sh=np.clip((d-.03)/.10,0,1)[...,None]
    o=a*(1-m)+(c*(1-.10*sh)+a*.10*sh)*m; o=o*(1-k)+e*k; Image.fromarray(o.clip(0,255).astype('uint8')).save(O+name+'.png')
def sky():
    _sky('sky_dusk',[(0,'#5E3A7C'),(.35,'#7E4688'),(.60,'#C8688E'),(.80,'#F59A90'),(.93,'#FFC89A'),(1,'#FFDCA0')],[(0,'#D8689C'),(.4,'#F274A2'),(.65,'#FA8C9E'),(.85,'#FDB094'),(1,'#FFD0A0')],[(0,'#F0A080'),(.4,'#FDAE78'),(.7,'#FFC27E'),(1,'#FFE0A0')],[.52,.50,.52,.56],21)
    _sky('sky_gold',[(0,'#E88A92'),(.35,'#F4A28E'),(.65,'#F8B694'),(1,'#FBCB9C')],[(0,'#F6A890'),(.4,'#F9C488'),(.7,'#FBD68C'),(1,'#FCDD98')],[(0,'#FFC890'),(.5,'#FFE08C'),(1,'#FFEBA0')],[.54,.50,.50,.52],34)
def shop():
    """tiles lit from above, soft contact shadow, pink sky behind the shop window"""
    W,h=768,512; a=vgrad(W,h,[(0,'#FBE6C0'),(.10,'#E9D8C2'),(.30,'#9DB6B8'),(.50,'#6E9CB0'),(1,'#5489A4')]); im=Image.fromarray(a.astype('uint8')); d=ImageDraw.Draw(im); r=np.random.default_rng(4); b=np.asarray(im,float)
    for j in range(9):
        y=j*57
        for i in range(-1,7): x=i*132+(66 if j%2 else 0); k=1+.05*(r.random()-.5); x0,x1=max(0,x),min(W,x+132); x1>x0 and b[y:y+57,x0:x1].__imul__(k); b[y:y+57,max(0,x):max(0,x)+2]*=.93
        b[y:y+2]*=.93
    Image.fromarray(b.clip(0,255).astype('uint8')).save(O+'mk_tiles.png'); _sky('sky_shop',[(0,'#F48E9A'),(.4,'#FB9FA2'),(.7,'#FFB79C'),(1,'#FFD9A0')],[(0,'#F9A6A6'),(.5,'#FFC0AC'),(1,'#FFE0B4')],[(0,'#FFC0B0'),(.6,'#FFD2B4'),(1,'#FFE8C0')],[.54,.52,.52,.54],55)
    yy,xx=np.mgrid[-1:1:128j,-1:1:128j]; q=np.clip(1-np.sqrt(xx**2+yy**2),0,1); q=q*q*(3-2*q); o=np.zeros((128,128,4),'uint8'); o[...,:3]=H('#3A2140'); o[...,3]=(q.clip(0,1)**.7*225).astype('uint8'); Image.fromarray(o).save(O+'soft.png')
def bus():
    W,h=2400,620; im=Image.new('RGB',(W,h),H('#CF8D2A')); d=ImageDraw.Draw(im); nv=H('#15172E'); gl=H('#2C5474'); lt=H('#6AA0D0')
    d.rectangle((0,0,W,18),fill=H('#B9BAD8')); d.rectangle((0,18,W,312),fill=nv); d.rectangle((0,322,W,374),fill=H('#D2C9B0')); d.rectangle((0,374,W,398),fill=H('#A4493A')); d.rectangle((0,560,W,584),fill=nv)
    m=Image.new('L',(W,h),0); q=ImageDraw.Draw(m)
    xs=((360,620),(640,930),(950,1240),(1260,1550),(1826,2080),(2100,2340)); [q.rounded_rectangle((a,44,b,294),12,fill=255) for a,b in xs]
    a=vgrad(W,h,[(0,'#2E5A80'),(.25,'#2C5678'),(.47,'#25405A'),(1,'#25405A')]); r=np.random.default_rng(3); yy,xx=np.mgrid[0:h,0:W]
    for k in range(230):   # the crowd mirrored in the lower half of the glass
        x,y=r.uniform(330,2360),r.uniform(150,290); rx,ry=r.uniform(5,13),r.uniform(8,24); o=np.hypot((xx[max(0,int(y-30)):int(y+30),max(0,int(x-16)):int(x+16)]-x)/rx,(yy[max(0,int(y-30)):int(y+30),max(0,int(x-16)):int(x+16)]-y)/ry)<1; a[max(0,int(y-30)):int(y+30),max(0,int(x-16)):int(x+16)][o]=H(('#38668E','#406A9C','#33608A')[k%3])
    g=Image.fromarray(a.clip(0,255).astype('uint8')); e=ImageDraw.Draw(g)
    for w_,c in((50,lt),): e.line([(x,170+92*np.sin(x/118.)) for x in range(300,W,6)],fill=c,width=w_,joint='curve')
    for x in(420,1010,1900): e.polygon([(x,300),(x+90,300),(x+190,40),(x+100,40)],fill=H('#3E76A2'))
    for a,b in xs: e.rectangle((a,104,b,112),fill=nv); e.polygon([(a+30,62),(b-24,82),(b-24,92),(a+30,72)],fill=H('#F0F7C4'))
    im.paste(g,(0,0),m)
    for x0,x1 in((46,318),(1572,1804)):
        d.rectangle((x0,30,x1,h-14),fill=nv); mid=(x0+x1)//2
        for a,b in((x0+14,mid-6),(mid+6,x1-14)): d.rounded_rectangle((a,54,b,h-110),8,fill=H('#20405A')); d.rounded_rectangle((a,h-260,b,h-110),8,fill=H('#1D3450')); d.line([(a+(b-a)*t_/10,300+46*np.sin(t_/10*2.2+(0 if a<mid-20 else 2.2))) for t_ in range(11)],fill=H('#3D6080'),width=48); d.rectangle((a,h-104,b,h-62),fill=H('#A9AECB'))
        d.rounded_rectangle((mid-34,54,mid+44,170),20,fill=H('#C4FBF6')); d.rectangle((mid-6,30,mid+6,h-62),fill=nv)
        d.rectangle((x0+10,h-46,x1-10,h-26),fill=H('#FFC24E'))
    d.rectangle((400,40,640,128),fill=nv); d.text((520,86),'07',font=ImageFont.truetype(FB,84),fill=H('#F4B43C'),anchor='mm')
    d.rectangle((800,412,1500,548),fill=nv); d.text((1150,482),'CITY TRANSIT',font=ImageFont.truetype(FB,104),fill=H('#F7EBC8'),anchor='mm')
    for x in(770,1530): d.rectangle((x-4,420,x+4,540),fill=H('#8E5A1C'))
    for k in range(5): d.rectangle((2240,424+k*24,2360,434+k*24),fill=H('#7A4E1E'))
    im.save(O+'bus_side.png')
    im=Image.fromarray(vgrad(1000,1000,[(0,'#C4872C'),(.46,'#B27828'),(.56,'#C08430'),(1,'#CF8D2A')]).clip(0,255).astype('uint8')); d=ImageDraw.Draw(im)   # nose: glass over the whole width up to the far edge, navy frame at the door side
    d.rectangle((0,0,978,456),fill=nv); d.rectangle((0,18,935,118),fill=H('#1A1830')); d.text((440,70),'07 DOWNTOWN',font=ImageFont.truetype(FB,88),fill=H('#F7D98A'),anchor='mm')
    g=Image.fromarray(vgrad(890,280,[(0,'#4F8CBC'),(.42,'#4680AC'),(.62,'#36648A'),(1,'#2C4E70')]).clip(0,255).astype('uint8')); e=ImageDraw.Draw(g); e.polygon([(0,112),(890,92),(890,150),(0,176)],fill=H('#6FB2DE'))
    for x in(60,250,470,700): e.polygon([(x,0),(x+46,0),(x+20,280),(x-30,280)],fill=H('#5A98C6'))
    rg=np.random.default_rng(4)
    for k in range(150): x,y,q=rg.uniform(0,890),rg.uniform(186,274),rg.uniform(4,11); e.ellipse((x-q,y-q*1.3,x+q,y+q*1.3),fill=H(('#38668E','#406A9C','#2E5878')[k%3]))
    im.paste(g,(0,132)); d.line((372,130,372,412),fill=nv,width=7)
    for x in(60,430): d.line((x+20,420,x+190,250),fill=H('#232B62'),width=18); d.line((x+120,330,x+235,170),fill=H('#232B62'),width=34)
    im.save(O+'bus_front.png')
def roads(): asphalt('road_night','#3A3560','#5A4A80',2); asphalt('road_day','#6A4A70','#9A6078',3); asphalt('walk_night','#6E6288','#7A6A90',4,streak=(40,40)); asphalt('walk_day','#94707E','#A87A86',6,streak=(40,40)); asphalt('metal','#5A6CAE','#6A78B8',9,streak=(3,60))
def labels():
    im=Image.new('RGB',(512,130),H('#F6EDC2')); d=ImageDraw.Draw(im); heavy(d,(256,66),'PICKLES',150,H('#1F4A3A'),.62,im); im.save(O+'pickles.png')
    im=Image.new('RGB',(512,154),H('#184156')); d=ImageDraw.Draw(im); heavy(d,(256,77),'MARKET',128,H('#F9DE98'),.82,im); im.save(O+'market.png')
    r=np.random.default_rng(8); n=np.array(Image.fromarray((r.random((60,8))*255).astype('uint8')).resize((1024,512),Image.BICUBIC),float)/255; a=np.array(H('#E9A666'),float)*(.93+.11*n)[...,None]; a[::128]=H('#C98548'); a[1::128]=H('#C98548'); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'counter.png')
    W,h=1200,520; im=Image.new('RGB',(W,h),H('#1B9FB1')); d=ImageDraw.Draw(im); f=ImageFont.truetype(FB,120); t=Image.new('RGBA',(W,200),(0,0,0,0)); ImageDraw.Draw(t).text((W/2,100),'DAILY  BREAD',font=f,fill=H('#F8EBCB'),anchor='mm'); t=t.resize((int(W*.92),215)); im.paste(t,(48,262),t)
    c=H('#F0A640'); d.rounded_rectangle((515,120,685,225),46,fill=c); [d.line((560+q*42,140,548+q*42,196),fill=H('#FBE6B4'),width=11) for q in range(3)]
    for k in range(3): y=135+k*34; d.rectangle((330+k*22,y,480,y+10),fill=H('#F8EBCB')); d.rectangle((720,y,870-k*22,y+10),fill=H('#F8EBCB'))
    im.save(O+'bread.png')
def lamps():
    """roof lamp panel: rows of round bulbs"""
    w,h=14,7; im=Image.new('RGB',(w*36,h*36),H('#7F8FC0')); d=ImageDraw.Draw(im); [d.ellipse((x*36+4,y*36+4,x*36+32,y*36+32),fill=H('#F6FFFA')) for x in range(w) for y in range(h)]; im.save(O+'lamps.png')
def glows():
    """soft light spots on the back walls of the shops"""
    y,x=np.mgrid[-1:1:128j,-1:1:128j]; a=np.clip(1-np.hypot(x,y),0,1)
    for n,c in(('warm','#FFF0A2'),('pink','#FFDCF6')): z=np.zeros((128,128,4),'uint8'); z[...,:3]=H(c); z[...,3]=255*(a*a*(3-2*a)); Image.fromarray(z).save(O+f'glow_{n}.png')
def heavy(d,xy,s,size,fill,k,im):
    """condensed heavy lettering: bold face squeezed sideways and thickened"""
    f=ImageFont.truetype(FB,size); w=int(f.getlength(s))+40; t=Image.new('L',(w,size*2),0); ImageDraw.Draw(t).text((w/2,size),s,font=f,fill=255,anchor='mm',stroke_width=max(2,size//22)); t=t.resize((int(w*k),int(size*2*1.12)),Image.LANCZOS); im.paste(Image.new('RGB',t.size,fill),(int(xy[0]-t.width/2),int(xy[1]-t.height/2)),t)
import sys; [globals()[n]() for n in(sys.argv[1:] or ['fac_wall','lamps','glows','crowd','boards','fascia','floor','score','nshops','facades','towers','planks','dshops','insides','specials','dbrick','sky','shop','bus','roads','labels'])]
