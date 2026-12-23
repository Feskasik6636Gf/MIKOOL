"""Street parts shared by the night street (along X, facades face -Y) and the sunset street (along Y, facades face -X)."""
import bpy, math, random
from mathutils import Vector as V, Matrix
import toon, geo, props
from toon import toon as T, emit
from props import Mesh, TEX, tx, empty
from arena import text
R=math.radians
FN='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
def etx(n): return emit('et_'+n,tex=TEX+n+'.png')
def shop(col,x0,w,name,sign_col,glass,awn=None,border=None,day=False,fac='fac_night',depth=9.0,H=13.5,sgn_bg=None,parent=None,post=None,rows=None):
    """one shop front from x0 to x0+w at y=0, facing -Y"""
    e=parent; m=Mesh(); pil=T('pil_d' if day else 'pil_n','#5A2E48' if day else '#1C1838','#9A84B0'); trim=T('trim_d' if day else 'trim_n','#1F5A62' if day else '#241F48','#8E86B8'); bg=T(sgn_bg or ('sg_d' if day else 'sg_n'),sgn_bg or ('#1B4A5C' if day else '#171433'),'#9A90B8'); bd=emit('bd_'+(border or sign_col),border or sign_col,1.05)
    z0,z1=(.75,3.35) if day else (.25,3.90); g_=.28 if day else .541
    m.quad((x0+g_,-.02,z0),(x0+w-g_,-.02,z0),(x0+w-g_,-.02,z1),(x0+g_,-.02,z1),etx(glass)); m.box((x0+w/2,-.06 if day else .01,z0/2),(w,.24 if day else .146,z0),trim)
    if day: [m.box((a,-.14,1.8),(.46,.42,3.6),pil) for a in(x0,x0+w)]
    else:   # half of the brick pillar, dark post with the neon tube
        br=[emit('nbr%d'%i,c) for i,c in enumerate(('#6E4C6C','#644466','#7A526C'))]; nl=emit('nbr_l','#523456')
        for a,g in((x0,1),(x0+w,-1)):
            m.box((a+.09*g,-.17,2.55),(.18,.34,5.1),nl); m.box((a+.36*g,-.23,1.95),(.37,.54,3.90),pil); m.box((a+.357*g,-.525,2.327),(.062,.055,2.11),bd)
            for k in range(20): z=.13+.255*k; m.quad((a+.012*g*(k%2),-.345,z-.115),(a+.18*g,-.345,z-.115),(a+.18*g,-.345,z+.115),(a+.012*g*(k%2),-.345,z+.115),br[(k*7+(g>0))%3]); m.quad((a+.183*g,-.02,z-.115),(a+.183*g,-.335,z-.115),(a+.183*g,-.335,z+.115),(a+.183*g,-.02,z+.115),br[(k*5)%3])
    if day: [m.box((a+.27*g,-.34,1.8),(.05,.05,3.5),emit('dtrim','#E9A878')) for a,g in((x0,1),(x0+w,-1))]
    zs=4.4375 if not day else 4.15; hs=1.0; m.box((x0+w/2,-.42 if day else -.27,zs),(w-.30 if day else w-.80,.44,hs),bg)
    if not day:
        for z in(zs-.39,zs+.39): m.box((x0+w/2,-.50,z),(w-1.024,.02,.066),bd)
        for a in(x0+.545,x0+w-.545): m.box((a,-.50,zs),(.066,.02,.845),bd)
        lg=T('ledge_n','#5A5294','#8E86B8')
        if not awn:   # neon strip, lilac ledge and square bulbs of the shops without an awning
            m.box((x0+w/2,-.64,3.955),(w-.62,.05,.085),bd); m.box((x0+w/2,-.42,4.00),(w-.62,.40,.10),trim); m.box((x0+w/2,-.36,3.77),(w-.62,.62,.30),lg); n_=int((w-1)/1.12); [m.box((x0+.72+(w-1.44)*i/n_,-.70,3.71),(.135,.07,.135),emit('sqb','#FFF3AC',1.05)) for i in range(n_+1)]
        else: m.box((x0+w/2,-.40,3.87),(w-.40,.44,.30),T('aw_trim','#3C3E78','#8E86B8'))
    else: m.box((x0+w/2,-.655,zs+hs/2-.05),(w-.36,.02,.032),emit('dneon','#C4DCA4')); m.box((x0+w/2,-.66,zs-hs/2+.06),(w-.36,.02,.032),emit('dneon','#C4DCA4'))
    if awn:
        n=int(w/.42); a0,a1=[emit('aw_'+c,c) for c in awn]; b0,b1=[emit('awb_'+c,props_dark(c)) for c in awn]
        for i in range(n):
            u,v_=x0+.15+(w-.3)*i/n,x0+.15+(w-.3)*(i+1)/n; q=(a0,a1)[i%2]; h=0 if day else .37; l=0 if day else .03; m.quad((u,-1.42,3.18+h+l),(v_,-1.42,3.18+h+l),(v_,-.60,3.60+h-l*8),(u,-.60,3.60+h-l*8),q); m.quad((u,-1.42,2.98+h),(v_,-1.42,2.98+h),(v_,-1.42,3.18+h+l),(u,-1.42,3.18+h+l),(b0,b1)[i%2])
    if fac and rows: floors(m,x0,w,H,rows)
    elif fac: rep=w/14; F0=4.55 if day else 5.05; m.quad((x0,.02,F0),(x0+w,.02,F0),(x0+w,.02,H),(x0,.02,H),etx(fac),((0,0),(rep,0),(rep,(H-F0)/11.5),(0,(H-F0)/11.5))); m.box((x0+w/2,-.10,H+.12),(w,.5,.34),trim); m.box((x0+w/2,-.06,F0+.07),(w,.30,.16),trim)
    o=m.obj('shop_'+name,col,e,recalc=False)
    t=text(name,.94 if not day else .78,emit('st_'+sign_col,sign_col,1.1),col,(x0+w*(.44 if not day else .5),-.51 if not day else -.668,zs-.01),(R(90),0,0),sp=1.12 if not day else (1.0 if 'CORNER' in name else 1.12)); t.parent=e; return o
def floors(m,x0,w,H,rows,seed=0):
    """upper floors of a night block at y=0: brick wall, recessed windows with blinds, lilac sills, cornice of two strips; rows = strings of y(ellow) s(almon) n(avy) p(urple), capital = blind down"""
    F0=5.05; T0=lambda j:5.32+2.62*j; rep=w/3.2; wl=etx('fac_wall'); fr=emit('fw_fr','#211B38'); sl=emit('fw_sl','#A98ABA'); sd=emit('fw_sd','#6E5A88'); bl=emit('fw_bl','#383254'); bh=emit('fw_bh','#5C5478'); C={'y':'#FFDB84','s':'#D28E76','n':'#2B3060','p':'#5D528C'}
    m.quad((x0,.02,F0),(x0+w,.02,F0),(x0+w,.02,H),(x0,.02,H),wl,((0,0),(rep,0),(rep,(H-F0)/3.2),(0,(H-F0)/3.2)))
    for j,row in enumerate(rows):
        z0=T0(j); z1=z0+1.90
        for i,c in enumerate(row):
            a=x0+w/2+1.84*(i-(len(row)-1)/2)-.75; b=a+1.50; m.quad((a-.03,-.012,z0),(b+.03,-.012,z0),(b+.03,-.012,z1+.03),(a-.03,-.012,z1+.03),fr)
            u,v,zz=a+.075,b-.075,z1-.05; m.quad((u,-.020,z0+.03),(v,-.020,z0+.03),(v,-.020,zz),(u,-.020,zz),emit('fw_'+c.lower(),C[c.lower()]))
            if c.isupper(): m.quad((u,-.026,zz-.56),(v,-.026,zz-.56),(v,-.026,zz),(u,-.026,zz),bl); m.quad((u,-.028,zz-.585),(v,-.028,zz-.585),(v,-.028,zz-.56),(u,-.028,zz-.56),bh)
            k=(a+b)/2; e1=zz-.56 if c.isupper() else zz; m.quad((k-.035,-.032,z0+.03),(k+.035,-.032,z0+.03),(k+.035,-.032,e1),(k-.035,-.032,e1),fr); m.quad((u,-.032,z0+.36),(v,-.032,z0+.36),(v,-.032,z0+.42),(u,-.032,z0+.42),fr)
            m.box((b+.045,-.09,(z0+z1)/2),(.09,.20,z1-z0),fr); m.box((k,-.15,z0-.06),(1.74,.30,.13),sl); m.box((k,-.145,z0-.135),(1.74,.29,.02),sd)
    nv=emit('fw_nv','#33355E'); m.box((x0+w/2,-.10,H-.62),(w,.24,.34),nv)
    for g,q in((0,.34),(-.33,.26)): m.box((x0+w/2,-q/2,H+.02+g),(w+.1,q,.11),sl if g==0 else sd); m.box((x0+w/2,-q/2+.03,H-.13+g),(w+.06,q-.06,.20),fr)
def props_dark(c,k=.72): return '#'+''.join(f'{int(int(c[i:i+2],16)*k):02X}' for i in(1,3,5))
def poster(col,x,y,z,c,parent=None,yaw=0,w=.58,h=.87,name='poster',s=1):
    m=Mesh(); a,b=c; m.box((0,0,0),(w+.10,.06,h+.10),T('pst_f','#1C1838','#8E86B8')); m.quad((-w/2,-.034,-h/2),(w/2,-.034,-h/2),(w/2,-.034,h/2),(-w/2,-.034,h/2),emit('ps_'+a,a)); m.add([(.152*math.cos(t),-.037,.211+.152*math.sin(t)) for t in [2*math.pi*k/24 for k in range(24)]],[list(range(24))],emit('ps_'+b,b))
    for k in range(4): u,z_=.12+.025*k,-.076-k*.079; m.quad((-u,-.037,z_-.022),(u,-.037,z_-.022),(u,-.037,z_+.022),(-u,-.037,z_+.022),emit('ps_ln','#2A1F48'))
    o=m.obj(name,col,parent,recalc=False); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler[2]=R(yaw); return o
def plant(col,x,y,s=1,seed=0,day=False,parent=None,z=0):
    rd=random.Random(seed); m=Mesh(); ax=.5*(s/1.7)**.0
    if day: pt=T('pot_d','#9C5560','#9A84B0'); g=[T(f'lf{i}{day}',c,'#7F8FB8') for i,c in enumerate(('#2F9C86','#3FB696','#237A78'))]; m.lathe((0,0,0),(0,0,1),[(0,.20),(.42,.28),(.43,.31),(.52,.31)],pt,14); n,ll,lw=15,(.45,.78),1.
    else:
        g=[emit(f'lfn{i}',c) for i,c in enumerate(('#2F7A90','#4B9FA6','#27607E','#79C2AC'))]; pc=[emit('potn%d'%i,c) for i,c in enumerate(('#4C3A66','#5E4470','#6C4668','#7C4C66'))]; n,ll,lw=13,(.30,.56),1.15; P=lambda k,r,z:V((r*math.cos(R(22.5+45*k)),r*math.sin(R(22.5+45*k)),z))
        for k in range(8):
            c=pc[max(0,min(3,int(1.6+2.0*math.cos(R(45+45*k)))))]
            for (z0,r0),(z1,r1) in(((0,.225),(.40,.285)),((.40,.315),(.47,.315))): m.quad(P(k,r0,z0),P(k+1,r0,z0),P(k+1,r1,z1),P(k,r1,z1),c)
        m.add([P(k,.315,.47) for k in range(8)],[list(range(8))],emit('soil','#2A2142'))
    for k in range(n):
        a=rd.random()*6.28; t=rd.uniform(.12,.95 if day else 1.05); L=rd.uniform(*ll); d=V((math.cos(a)*math.sin(t),math.sin(a)*math.sin(t),math.cos(t))); sd=V((-math.sin(a),math.cos(a),0))*lw; b=V((0,0,.50 if day else .45)); u=b+d*L*.45
        if day: m.add([b-sd*.04,b+sd*.04,u+sd*.075,b+d*L,u-sd*.075],[[0,1,2,4],[4,2,3]],g[k%3])
        else: [m.add([b,b+sd*.04*q,u+sd*.078*q,b+d*L],[[0,1,2,3]],g[(k+j)%4]) for j,q in enumerate((1,-1))]
    o=m.obj('plant',col,parent,recalc=False); o.location=(x,y,z); o.scale=(s,)*3; return o
def lamp(col,x,y,face=(0,-1),day=False,h=5.6,parent=None):
    d=V((face[0],face[1],0)); d=d/max(d.length,.01); a=math.atan2(face[1],face[0]); M=Matrix.Rotation(a,3,'Z'); m=Mesh()
    if not day:   # dark base, blue pole, light arm leaning over the road, big yellow panel
        m.box((0,0,1.66),(.34,.34,3.32),T('lamp_b','#1F1C3C','#8E86B8')); m.cyl((0,0,0),(0,0,6.22),.09,T('lamp_u','#34376A','#8E86B8'),10); ar=emit('lamp_ar','#BE9AAC'); m.cyl((0,0,6.18),d*1.55+V((0,0,6.88)),.062,ar,8)
        m.box(d*2.0+V((0,0,6.96)),(1.05,.46,.13),emit('lamp_t','#C9A98A'),M); m.box(d*2.0+V((0,0,6.885)),(1.02,.44,.05),emit('lamp_y','#FFE58C',1.25),M); c0=d*1.75+V((0,0,6.8)); m.quad(c0+V((-1.15,.35,-1.15)),c0+V((1.15,.35,-1.15)),c0+V((1.15,.35,1.15)),c0+V((-1.15,.35,1.15)),emit('lamp_halo',k=.62,tex=TEX+'glow_warm.png',alpha=True)); o=m.obj('lamp',col,parent,recalc=False); o.location=(x,y,0); return o
    p=T('lamp_pd','#2B2748','#9A84B0'); m.cyl((0,0,0),(0,0,h),.075,p,10); m.box((0,0,.35),(.28,.28,.7),p); d=V((face[0],face[1],0)); m.cyl((0,0,h-.05),d*1.15+V((0,0,h+.18)),.045,p,8)
    a=math.atan2(face[1],face[0]); M=Matrix.Rotation(a,3,'Z'); m.box(d*1.35+V((0,0,h+.18)),(.95,.34,.12),p,M); m.box(d*1.35+V((0,0,h+.105)),(.86,.28,.05),emit('lamp_y','#FFE08A',1.25),M); o=m.obj('lamp',col,parent); o.location=(x,y,0); return o
def bulbs(col,a,b,sag=.7,n=14,c='#FFE9A8',parent=None,r=.05,sq=False):
    a,b=V(a),V(b); m=Mesh(); w=emit('wire'+str(sq),'#2A2C54' if sq else '#1A1632'); y=emit('bulb'+c,c,1.3); P=[a.lerp(b,i/n)+V((0,0,-sag*4*(i/n)*(1-i/n))) for i in range(n+1)]
    for i in range(n):
        m.cyl(P[i],P[i+1],.013,w,5,cap=False)
        if sq: m.box(P[i]+V((0,0,-.10)),(.035,.035,.10),w); m.box(P[i]+V((0,0,-.22)),(.13,.13,.17),emit('bulbq','#FFEFA6',1.1))
        else: m.ball(P[i]+V((0,0,-.09)),r,y,8)
    return m.obj('bulbs',col,parent)
def bollard(col,x,y,parent=None): m=Mesh(); p=T('boll','#2C3166','#8E86B8'); m.cyl((0,0,0),(0,0,1.12),.10,p,10); m.cyl((0,0,.94),(0,0,1.03),.106,emit('boll_y','#FFC83E'),10); m.cyl((0,0,1.12),(0,0,1.15),.088,p,10); o=m.obj('bollard',col,parent); o.location=(x,y,0); return o
def hydrant(col,x,y,s=1.0):
    """ten-sided column with a double cap, two nozzles at the sides and a ring near the ground"""
    m=Mesh(); r=T('hyd','#9C4A52','#A86A7A'); o_=T('hyd_o','#AE5C4C','#B87A80'); m.cyl((0,0,0),(0,0,.92),.172,r,10)
    for z0,z1,q in((.17,.245,.205),(.84,.96,.205),(.965,1.03,.200)): m.cyl((0,0,z0),(0,0,z1),q,o_,10)
    for g in(-1,1): m.cyl((g*.15,0,.645),(g*.285,0,.645),.085,r,10)
    o=m.obj('hydrant',col,None,recalc=True); o.location=(x,y,.30); o.scale=(s,)*3; o.rotation_euler[2]=R(12); return o
def board(col,x,y,yaw=10,s=1.41):
    m=Mesh(); f=T('cb_f','#8A5A44','#9A84B0'); k=emit('cb_k','#262338'); w=emit('cb_w','#D8D2E0'); rx=Matrix.Rotation(R(-9),3,'X'); P=lambda a,z,q=0:rx@V((a,-.02-q,z)); m.box(P(0,.52),(.62,.05,1.0),f,rx); m.box(P(0,.54,.026),(.52,.01,.84),k,rx)
    for i in range(5): m.box(P(-.04+.03*(i%2),.82-i*.13,.034),(.30-.05*(i%3),.006,.026),w,rx)
    m.box((0,.20,.45),(.5,.04,.92),f,Matrix.Rotation(R(12),3,'X')); o=m.obj('board',col); o.scale=(s,)*3; o.location=(x,y,.29); o.rotation_euler[2]=R(yaw); return o
def bench(col,x,y,s=1.0): m=Mesh(); w=T('bn_w','#7A5668','#A88EB8'); d=T('tk_n','#1B1C3C','#8E86B8'); [m.box((0,-.17+.17*k,.455),(2.87,.145,.055),w) for k in range(3)]; [m.box((a,0,.215),(.11,.46,.43),d) for a in(-1.05,1.05)]; m.box((0,.05,.36),(2.0,.08,.09),d); o=m.obj('bench',col); o.scale=(s,)*3; o.location=(x,y,.30); return o
def tlight(col,x,y,on='r',sign='UNION ST',parent=None):
    m=Mesh(); p=T('lamp_p','#262350','#8E86B8'); m.cyl((0,0,0),(0,0,4.9),.064,T('lamp_u','#34376A','#8E86B8'),12); m.box((0,-.16,4.45),(.44,.32,1.22),T('tl_b','#1A1734','#8E86B8'),bev=.05)
    for k,(c,d) in enumerate((('#FF5A44','#4A2A3A'),('#FFC23C','#4A3A32'),('#3CE0A0','#22403E'))): m.cyl((0,-.32,4.83-.38*k),(0,-.345,4.83-.38*k),.145,emit('tl_'+(c if 'rya'.index('r')==k and on=='r' else d),c if k==0 and on=='r' else d,1.1),18)
    m.box((-.60,-.13,2.63),(1.50,.10,.41),T('us_f','#2F8C78','#8E9CB8')); m.box((-.60,-.185,2.63),(1.40,.02,.33),T('us_g','#22675F','#8E9CB8')); o=m.obj('tlight',col,parent); o.location=(x,y,0); t=text(sign,.335,emit('us_t','#F4F4E8'),col,(-.60,-.20,2.63),(R(90),0,0)); t.parent=o; o.scale=(1.32,)*3; return o
def tower(col,x,y,w,d,h,k=0,yaw=0,s=26.0):
    """apartment block; footprint w x d, window texture tile s metres"""
    m=Mesh(); a,b=w/2,d/2; mt=etx(f'tower{k}'); u,v_,z=w/s,d/s,h/s
    m.quad((-a,-b,0),(a,-b,0),(a,-b,h),(-a,-b,h),mt,((0,0),(u,0),(u,z),(0,z))); m.quad((a,b,0),(-a,b,0),(-a,b,h),(a,b,h),mt,((0,0),(u,0),(u,z),(0,z))); m.quad((a,-b,0),(a,b,0),(a,b,h),(a,-b,h),mt,((.3,0),(.3+v_,0),(.3+v_,z),(.3,z))); m.quad((-a,b,0),(-a,-b,0),(-a,-b,h),(-a,b,h),mt,((.6,0),(.6+v_,0),(.6+v_,z),(.6,z))); m.box((0,0,h+.3),(w+.5,d+.5,.6),emit('tw_top','#1C1838')); o=m.obj('tower',col,recalc=False); o.location=(x,y,0); o.rotation_euler[2]=R(yaw); return o
WC={'Y':'#FFE98F','O':'#FFB468','L':'#8DB4FF','B':'#3E4F92','P':'#5C4A84','d':'#46396E','-':'#2F2858','R':'#A8405E'}
def mapped(col,x0,x1,y,depth,h,cx,px,cz,pz,rows,ww,wh,base='#2A2450',side='#3C3C7C',seed=1):
    """block with its windows as they are in the reference: rows from the lowest up, letters of WC; rows and columns beyond the map are drawn at random"""
    rd=random.Random(seed); m=Mesh(); bs=emit('tb_'+base,base); sd=emit('tb_'+side,side); m.quad((x0,y,0),(x1,y,0),(x1,y,h),(x0,y,h),bs)
    for x in(x0,x1): m.quad((x,y,0),(x,y+depth,0),(x,y+depth,h),(x,y,h),sd)
    m.quad((x0,y,h),(x1,y,h),(x1,y+depth,h),(x0,y+depth,h),bs); i0=math.ceil((x0+ww*.6-cx)/px); i1=math.floor((x1-ww*.6-cx)/px)
    for j in range(int((h-cz)/pz)):
        for i in range(i0,i1+1):
            q=rows[j][i] if j<len(rows) and 0<=i<len(rows[j]) else rd.choices('YOLBPd-',(9,9,6,18,18,20,20))[0]; X,Z=cx+i*px,cz+j*pz
            m.quad((X-ww/2,y-.03,Z-wh/2),(X+ww/2,y-.03,Z-wh/2),(X+ww/2,y-.03,Z+wh/2),(X-ww/2,y-.03,Z+wh/2),emit('tw_'+q,WC[q]))
    return m.obj('tower_m',col,recalc=False)
def plane(col,x0,y0,x1,y1,z,mat,name='plane'):
    me=bpy.data.meshes.new(name); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.materials.append(mat); o=bpy.data.objects.new(name,me); col.objects.link(o); return o
