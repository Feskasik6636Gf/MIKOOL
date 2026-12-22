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
        if ty=='t': d.rectangle((x,0,x+w,h),fill=H('#20264F')); d.text((x+w/2,60),'ALL STAR ARENA',font=f,fill=H('#E6E9F6'),anchor='mm')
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
    for t,x in(('VANCE',340),('VS',800),('HERO',1250)): d.text((x,168),t,font=f,fill=H('#F0C878'),anchor='mm')
    for t,x in(('00',370),(':',800),('00',1230)): d.text((x,560),t,font=g,fill=H('#FBF1D6'),anchor='mm')
    im.save(O+'score.png')
def mixc(a,b,t): a,b=np.array(a,float),np.array(b,float); return a*(1-t)+b*t
def vgrad(W,h,stops):
    y=np.linspace(0,1,h); c=np.stack([np.interp(y,[s for s,_ in stops],[H(k)[i] for _,k in stops]) for i in range(3)],1); return np.repeat(c[:,None],W,1)
def night_shop(name,top,mid,low,shelf,seed,W=1400,h=560):
    """glass front at night: glow, shelves with silhouettes, mullions, diagonal light rays"""
    r=np.random.default_rng(seed); a=vgrad(W,h,[(0,top),(.25,mid),(1,low)]); xx=np.linspace(0,1,W); glow=np.zeros((h,W))
    for c in (.17,.5,.83): glow+=np.exp(-((xx[None]-c)/.10)**2)*np.exp(-(np.linspace(0,1,h)[:,None]/.38)**2)
    a=a+glow[...,None]*np.array([46,40,24]); im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); S=H(shelf)
    for k,y in enumerate((150,255,360,465)):
        x=6
        while x<W:
            w=int(r.integers(12,38)); hh=int(r.integers(18,62)); 
            if r.random()<.86: d.rectangle((x,y-hh,x+w,y),fill=tuple(int(v*(1-.06*k)) for v in S))
            x+=w+int(r.integers(1,8))
        d.rectangle((0,y,W,y+7),fill=tuple(int(v*.72) for v in S))
    ov=Image.new('RGBA',(W,h),(0,0,0,0)); o=ImageDraw.Draw(ov); 
    for x,w in ((120,90),(260,34),(620,120),(800,30),(1150,80),(1270,26)): o.polygon([(x+230,0),(x+230+w,0),(x+w-40,h),(x-40,h)],fill=(255,240,220,34))
    im=Image.alpha_composite(im.convert('RGBA'),ov).convert('RGB'); d=ImageDraw.Draw(im); M=H('#1E1836')
    for k in range(9): x=int(k*W/8); d.rectangle((x-6,0,x+6,h),fill=M)
    d.rectangle((0,86,W,95),fill=M); d.rectangle((0,0,W,10),fill=M); d.rectangle((0,h-16,W,h),fill=M)
    for x in (int(W/2)-24,int(W/2)+18): d.rounded_rectangle((x,250,x+7,390),3,fill=H('#C9B59A'))
    im.save(O+name+'.png')
def nshops(): night_shop('ns_warm','#F2B873','#C98350','#6E4436','#5E3B35',1); night_shop('ns_amber','#FFD58A','#D99A55','#7A4C38','#6B4538',2); night_shop('ns_teal','#8FE0D2','#4C9C98','#234C5A','#2A5560',3); night_shop('ns_blue','#A9C4E8','#6C85B8','#353E6A','#3F4872',4)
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
def towers():
    for k,(w,seed) in enumerate((('#2C2752',1),('#241F48',2),('#332C5C',3))):
        r=np.random.default_rng(seed); W,h=1024,1024; im=Image.new('RGB',(W,h),H(w)); d=ImageDraw.Draw(im); n=12
        for j in range(n):
            for i in range(n):
                q=r.random(); c='#F6E08A' if q<.11 else '#F0A65E' if q<.23 else '#86B4F0' if q<.31 else ['#3B3568','#4A3F74','#57487E','#333A78'][r.integers(4)]; x,y=i*W/n+18,j*h/n+16; d.rectangle((x,y,x+50,y+54),fill=H(c)); 
                if q<.31: d.rectangle((x,y,x+50,y+16),fill=tuple(min(255,int(v*1.08)) for v in H(c)))
        im.save(O+f'tower{k}.png')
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
def day_shop(name,kind,W=1600,h=620,seed=1):
    r=np.random.default_rng(seed); pal={'market':[(0,'#FFE3AE'),(.4,'#E7AE80'),(1,'#8C5B62')],'bakery':[(0,'#FFE9B8'),(.5,'#F0BE86'),(1,'#A9705E')],'records':[(0,'#C89CF0'),(.5,'#9466CE'),(1,'#54408E')],'flora':[(0,'#FFDDB8'),(.5,'#EDA988'),(1,'#8E5C6A')],'cafe':[(0,'#FFE0A8'),(.5,'#DFA374'),(1,'#7E5360')]}[kind]
    a=vgrad(W,h,pal); xx=np.linspace(0,1,W); 
    for c in (.14,.38,.62,.86): a+=(np.exp(-((xx[None]-c)/.07)**2)*np.exp(-((np.linspace(0,1,h)[:,None]-.2)/.25)**2))[...,None]*np.array([40,36,22])
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im)
    if kind=='market':
        cols=['#C9503E','#E0A23C','#6E9E48','#3F8E92','#D9CBA0','#A9443E','#4C8260']
        for y in (170,270,370,470):
            x=8
            while x<W:
                c=H(cols[r.integers(len(cols))]); n=int(r.integers(2,6)); w=int(r.integers(26,40))
                for _ in range(n): d.rectangle((x,y-62,x+w-3,y),fill=tuple(int(v*(.80+.2*r.random())) for v in c)); d.rectangle((x+4,y-44,x+w-7,y-24),fill=tuple(min(255,int(v*1.25)) for v in c)); x+=w
                x+=int(r.integers(4,14))
            d.rectangle((0,y,W,y+10),fill=H('#A86E52'))
    elif kind=='records':
        for y in (300,420,520):
            for x in range(10,W,34): hh=int(r.integers(20,60)); d.rectangle((x,y-hh,x+26,y),fill=tuple(int(v*(.8+.3*r.random())) for v in H('#B79AE0')))
            d.rectangle((0,y,W,y+8),fill=H('#5D4596'))
        for x in (260,700,1240): d.ellipse((x-62,190,x+62,314),fill=H('#241C40')); d.ellipse((x-22,230,x+22,274),fill=H('#56D3D8')); d.ellipse((x-7,245,x+7,259),fill=H('#FFF')if 0 else (250,245,255))
    else:
        for y in (190,300,410,505):
            for x in range(14,W,30):
                if r.random()<.8: hh=int(r.integers(24,66)); w=int(r.integers(14,26)); d.rounded_rectangle((x,y-hh,x+w,y),5,fill=tuple(int(v) for v in mixc(pal and H(pal[2][1]),H(pal[1][1]),r.random()*.7)))
            d.rectangle((0,y,W,y+8),fill=tuple(int(v*.9) for v in H(pal[2][1])))
        if kind=='bakery': d.rounded_rectangle((90,150,330,430),8,fill=H('#2E4A5A')); f=ImageFont.truetype(FB,30); d.text((210,185),'SPECIALS',font=f,fill=H('#E8DDC0'),anchor='mm'); [d.rectangle((130,225+i*34,130+int(r.integers(80,160)),231+i*34),fill=H('#C9C2A8')) for i in range(5)]
    lamp=H('#2B2440')
    for x in (230,610,990,1370): d.line((x,0,x,80),fill=lamp,width=5); d.polygon([(x-34,112),(x+34,112),(x+14,78),(x-14,78)],fill=lamp); d.rectangle((x-30,112,x+30,118),fill=H('#FFF2C4'))
    ov=Image.new('RGBA',(W,h),(0,0,0,0)); o=ImageDraw.Draw(ov)
    for x,w in ((160,70),(700,110),(1180,60)): o.polygon([(x+200,0),(x+200+w,0),(x+w-30,h),(x-30,h)],fill=(255,240,225,28))
    im=Image.alpha_composite(im.convert('RGBA'),ov).convert('RGB'); d=ImageDraw.Draw(im); fr=H('#2F3A52')
    for k in range(5): x=int(k*W/4); d.rectangle((x-9,0,x+9,h),fill=fr)
    d.rectangle((0,0,W,12),fill=fr); d.rectangle((0,h-14,W,h),fill=fr); im.save(O+name+'.png')
def dshops(): [day_shop('ds_'+k,k,seed=i) for i,k in enumerate(('market','bakery','records','flora','cafe'))]
def facades(): facade('fac_night','#4A4068','#3A3158','#2A2348',['#F8DE8C','#F0B070','#E8906A','#FFE9A6'],3); facade('fac_day','#7E4F6E','#6A4262','#3A2A4E',['#F7D08A','#F2B078'],8,p=.30,sill='#A87890'); facade('fac_day2','#5E4468','#4E3A5C','#33284A',['#F7D08A','#F2B078'],9,p=.24,sill='#8E6E90')
def sky():
    """sunset sky: gradient + stepped cumulus shapes"""
    W,h=2048,1024; a=vgrad(W,h,[(0,'#7A5590'),(.30,'#B0688E'),(.55,'#EE8F84'),(.78,'#FFC08A'),(1,'#FFDFA0')]); r=np.random.default_rng(12); yy,xx=np.mgrid[0:h,0:W]
    im=Image.fromarray(a.astype('uint8')); 
    for lay,(col,y0,n,s) in enumerate((('#D07A92',330,26,90),('#F0967E',520,30,75),('#FFB889',680,30,60),('#FFD79C',800,26,46))):
        m=Image.new('L',(W,h),0); d=ImageDraw.Draw(m)
        for _ in range(n):
            x=r.integers(0,W); y=y0+r.normal(0,60)
            for k in range(9): q=s*(.35+.65*r.random()); xx0=x+(k-4)*s*.62; [d.ellipse((xx0+o-q,y-q*.62,xx0+o+q,y+q*.30),fill=255) for o in(0,W,-W)]
            [d.rectangle((x-s*3+o,y+s*.12,x+s*3+o,y+s*.3),fill=0) for o in(0,)]
        im.paste(Image.new('RGB',(W,h),H(col)),(0,0),m)
    im.save(O+'sky_sunset.png')
def bus():
    W,h=2400,620; im=Image.new('RGB',(W,h),H('#E2A128')); d=ImageDraw.Draw(im); nv=H('#22264C'); f=ImageFont.truetype(FB,118)
    d.rectangle((0,0,W,34),fill=H('#D8932A')); d.rectangle((0,34,W,300),fill=nv)
    d.rectangle((0,300,W,322),fill=H('#F3E8CF')); d.rectangle((0,322,W,348),fill=H('#F3E8CF')); d.rectangle((0,348,W,366),fill=H('#B5402E')); d.rectangle((0,520,W,538),fill=nv); d.rectangle((0,538,W,h),fill=H('#C98A22'))
    def win(x0,x1): 
        d.rounded_rectangle((x0,60,x1,282),14,fill=H('#2F6E86')); d.polygon([(x0+30,282),(x0+110,282),(x1-40,60),(x1-120,60)],fill=H('#5FA3B8')); d.rectangle((x0+6,66,x1-6,84),fill=H('#7FC0CE')); d.arc((x0+20,160,x1-20,330),180,360,fill=H('#4C8CA2'),width=14)
    xs=[(330,600),(630,900),(1380,1640),(1670,1930),(1960,2200),(2225,2380)]; [win(*x) for x in xs]
    for x0 in (60,930): d.rectangle((x0,48,x0+240 if x0==60 else x0+420,h-36),fill=H('#1D2146'))
    for x0,x1 in ((74,172),(188,286),(950,1130),(1150,1330)): d.rounded_rectangle((x0,70,x1,h-120),8,fill=H('#2C6A82')); d.polygon([(x0+10,h-130),(x0+45,h-130),(x1-10,80),(x1-45,80)],fill=H('#4F93A8')); d.rectangle((x0,h-112,x1,h-62),fill=H('#8C93B4'))
    for x0 in (60,930): d.rectangle((x0+10,h-50,(x0+230 if x0==60 else x0+410),h-38),fill=H('#FFC861'))
    d.rectangle((1430,378,2330,510),fill=nv); d.text((1880,446),'CITY TRANSIT',font=f,fill=H('#F7E6B4'),anchor='mm'); d.rectangle((340,378,900,510),fill=nv); f2=ImageFont.truetype(FB,72); d.text((620,446),'CITY TRANSIT',font=f2,fill=H('#F7E6B4'),anchor='mm')
    d.rectangle((1395,390,1402,500),fill=H('#A8701E')); d.rectangle((320,390,326,500),fill=H('#A8701E')); im.save(O+'bus_side.png')
    im=Image.new('RGB',(1000,1000),H('#E2A128')); d=ImageDraw.Draw(im); d.rectangle((40,20,960,130),fill=nv); d.text((500,78),'07 DOWNTOWN',font=ImageFont.truetype(FB,84),fill=H('#F7D98A'),anchor='mm'); d.rounded_rectangle((50,150,950,530),26,fill=nv); d.rounded_rectangle((70,168,490,512),16,fill=H('#2F6E86')); d.rounded_rectangle((510,168,930,512),16,fill=H('#2F6E86'))
    for x in (70,510): d.polygon([(x+40,512),(x+170,512),(x+380,168),(x+250,168)],fill=H('#5BA0B4')); d.line((x+80,505,x+260,330),fill=nv,width=11)
    im.save(O+'bus_front.png')
def roads(): asphalt('road_night','#3A3560','#5A4A80',2); asphalt('road_day','#6A4A70','#9A6078',3); asphalt('walk_night','#6E6288','#7A6A90',4,streak=(40,40)); asphalt('walk_day','#94707E','#A87A86',6,streak=(40,40)); asphalt('metal','#5A6CAE','#6A78B8',9,streak=(3,60))
def labels():
    im=Image.new('RGB',(512,130),H('#F6EDC2')); d=ImageDraw.Draw(im); heavy(d,(256,66),'PICKLES',150,H('#1F4A3A'),.62,im); im.save(O+'pickles.png')
    im=Image.new('RGB',(512,154),H('#0E4C54')); d=ImageDraw.Draw(im); heavy(d,(256,77),'MARKET',128,H('#FBE6B4'),.82,im); im.save(O+'market.png')
    r=np.random.default_rng(8); n=np.array(Image.fromarray((r.random((60,8))*255).astype('uint8')).resize((1024,512),Image.BICUBIC),float)/255; a=np.array(H('#E9A666'),float)*(.93+.11*n)[...,None]; a[::128]=H('#C98548'); a[1::128]=H('#C98548'); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+'counter.png')
    W,h=1200,520; im=Image.new('RGB',(W,h),H('#1B9FB1')); d=ImageDraw.Draw(im); f=ImageFont.truetype(FB,120); t=Image.new('RGBA',(W,200),(0,0,0,0)); ImageDraw.Draw(t).text((W/2,100),'DAILY  BREAD',font=f,fill=H('#F8EBCB'),anchor='mm'); t=t.resize((int(W*.92),215)); im.paste(t,(48,262),t)
    c=H('#F0A640'); d.rounded_rectangle((515,120,685,225),46,fill=c); [d.line((560+q*42,140,548+q*42,196),fill=H('#FBE6B4'),width=11) for q in range(3)]
    for k in range(3): y=135+k*34; d.rectangle((330+k*22,y,480,y+10),fill=H('#F8EBCB')); d.rectangle((720,y,870-k*22,y+10),fill=H('#F8EBCB'))
    im.save(O+'bread.png')
def heavy(d,xy,s,size,fill,k,im):
    """condensed heavy lettering: bold face squeezed sideways and thickened"""
    f=ImageFont.truetype(FB,size); w=int(f.getlength(s))+40; t=Image.new('L',(w,size*2),0); ImageDraw.Draw(t).text((w/2,size),s,font=f,fill=255,anchor='mm',stroke_width=max(2,size//22)); t=t.resize((int(w*k),int(size*2*1.12)),Image.LANCZOS); im.paste(Image.new('RGB',t.size,fill),(int(xy[0]-t.width/2),int(xy[1]-t.height/2)),t)
import sys; [globals()[n]() for n in(sys.argv[1:] or ['crowd','boards','fascia','floor','score','nshops','facades','towers','planks','dshops','sky','bus','roads','labels'])]
