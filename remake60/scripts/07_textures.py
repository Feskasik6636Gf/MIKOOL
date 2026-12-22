"""All textures are painted here from code (numpy/PIL): nothing is cut from the reference."""
import numpy as np, os; from PIL import Image, ImageDraw, ImageFont, ImageFilter
O='assets/tex/'; os.makedirs(O,exist_ok=True); rng=np.random.default_rng(7); H=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
FB='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
def crowd():
    W,Hh=4096,1024; c=32; im=Image.new('RGB',(W*2//2,Hh),H('#1E2148')); d=ImageDraw.Draw(im)
    pal=['#33407F','#3D55A8','#2B3468','#4A4E86','#8E3247','#B23A44','#6E7BB8','#A9B4DC','#2A2D5C','#4F3B66','#D8DDF0']; pr=np.array([.22,.20,.17,.13,.065,.045,.10,.02,.05,.03,.004]); pr/=pr.sum()
    for r in range(Hh//c):
        for k in range(W//c):
            x=k*c+(c//2 if r%2 else 0); y=r*c; q=H(pal[rng.choice(len(pal),p=pr)]); s=.8+.35*rng.random(); q=tuple(min(255,int(v*s)) for v in q)
            for xo in((x,x-W) if x+c>W else (x,)): d.rounded_rectangle((xo+2,y+15,xo+c-3,y+c-1),7,fill=q); d.ellipse((xo+9,y+3,xo+c-10,y+17),fill=tuple(int(v*.55) for v in q) if rng.random()<.6 else tuple(min(255,int(v*1.15)) for v in q))
        d.rectangle((0,r*c+c-3,W,r*c+c-1),fill=H('#1A1E45'))
    im=im.filter(ImageFilter.GaussianBlur(1.1)); im.save(O+'crowd.png')
def boards():
    W,h=4096,128; im=Image.new('RGB',(W,h),H('#1C2350')); d=ImageDraw.Draw(im); f=ImageFont.truetype(FB,58); x=0; k=0
    seg=[('t',520),('b',430),('r',250),('t',520),('b',300),('r',160),('b',250),('t',520),('r',430),('b',380)]; tot=sum(s for _,s in seg)
    for ty,w in seg:
        w=w*W/tot
        if ty=='t': d.rectangle((x,0,x+w,h),fill=H('#20264F')); d.text((x+w/2,60),'GRAND DOME',font=f,fill=H('#E6E9F6'),anchor='mm')
        else:
            a=np.zeros((h,int(w)+1,3)); c=np.array(H('#2459B8' if ty=='b' else '#C8283A'),float); u=np.linspace(0,1,int(w)+1); g=.55+.55*np.clip(1-np.abs((u*3.0%1)-.5)*2.4,0,1)**2; a[:]=c*g[None,:,None]; im.paste(Image.fromarray(np.clip(a,0,255).astype('uint8')),(int(x),0))
        x+=w
    d.rectangle((0,0,W,7),fill=H('#8FB4FF')); d.rectangle((0,h-9,W,h),fill=H('#0F1130'))
    for q in range(0,W,410): d.rectangle((q+40,h-20,q+220,h-13),fill=H('#6FE3F2'))
    im.save(O+'boards.png')
def fascia():
    W,h=2048,96; a=np.zeros((h,W,3),float); a[:]=H('#241F3E')
    for x in range(0,W,16):
        c=np.array(H(['#8A5A3E','#A86C42','#6E4A3E','#C07C46','#5C4348'][rng.integers(5)]),float); a[10:58,x+2:x+14]=c
    a[2:9]=H('#D7A26A'); a[58:62]=H('#171A3C')
    x=0
    while x<W: w=int(rng.integers(90,260)); a[62:92,x:x+w]=H(['#2354B4','#B32639','#2C6FD0','#1D3E8C'][rng.integers(4)]); x+=w
    Image.fromarray(a.astype('uint8')).save(O+'fascia.png')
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
    for t,x in(('BOLT',330),('VS',800),('YOU',1270)): d.text((x,168),t,font=f,fill=H('#F0C878'),anchor='mm')
    for t,x in(('00',370),(':',800),('00',1230)): d.text((x,560),t,font=g,fill=H('#FBF1D6'),anchor='mm')
    im.save(O+'score.png')
import sys; [globals()[n]() for n in(sys.argv[1:] or ['crowd','boards','fascia','floor','score'])]
