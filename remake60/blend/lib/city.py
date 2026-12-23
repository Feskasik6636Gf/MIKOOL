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
def shop(col,x0,w,name,sign_col,glass,awn=None,border=None,day=False,fac='fac_night',depth=9.0,H=13.5,sgn_bg=None,parent=None,post=None):
    """one shop front from x0 to x0+w at y=0, facing -Y"""
    e=parent; m=Mesh(); pil=T('pil_d' if day else 'pil_n','#5A2E48' if day else '#1C1838','#9A84B0'); trim=T('trim_d' if day else 'trim_n','#1F5A62' if day else '#241F48','#8E86B8'); bg=T(sgn_bg or ('sg_d' if day else 'sg_n'),sgn_bg or ('#1B4A5C' if day else '#171433'),'#9A90B8'); bd=emit('bd_'+(border or sign_col),border or sign_col,1.05)
    z0,z1=(.75,3.35) if day else (.33,3.98)
    m.quad((x0+.28,-.02,z0),(x0+w-.28,-.02,z0),(x0+w-.28,-.02,z1),(x0+.28,-.02,z1),etx(glass)); m.box((x0+w/2,-.06,z0/2),(w,.24,z0),trim)
    for a in(x0,x0+w): m.box((a,-.14,1.8),(.46,.42,3.6),pil) if day else m.box((a,-.22,2.05),(.46,.52,4.1),pil)
    if not day: [m.box((a+.36*g,-.64,2.39),(.055,.055,2.11),bd) for a,g in((x0,1),(x0+w,-1))]
    else: [m.box((a+.27*g,-.34,1.8),(.05,.05,3.5),emit('dtrim','#E9A878')) for a,g in((x0,1),(x0+w,-1))]
    zs=4.51 if not day else 4.15; hs=1.0; m.box((x0+w/2,-.42,zs),(w-.30 if day else w-.80,.44,hs),bg)
    if not day:
        for z in(zs-.43,zs+.43): m.box((x0+w/2,-.655,z),(w-.95,.02,.045),bd)
        for a in(x0+.475,x0+w-.475): m.box((a,-.655,zs),(.045,.02,.90),bd)
        if not awn: m.box((x0+w/2,-.60,3.90),(w-.30,.05,.055),bd); m.box((x0+w/2,-.40,3.98),(w-.30,.40,.10),trim)   # neon strip of the shops without an awning
    else: m.box((x0+w/2,-.655,zs+hs/2-.05),(w-.36,.02,.032),emit('dneon','#C4DCA4')); m.box((x0+w/2,-.66,zs-hs/2+.06),(w-.36,.02,.032),emit('dneon','#C4DCA4'))
    if awn:
        n=int(w/.42); a0,a1=[emit('aw_'+c,c) for c in awn]; b0,b1=[emit('awb_'+c,props_dark(c)) for c in awn]
        for i in range(n):
            u,v_=x0+.15+(w-.3)*i/n,x0+.15+(w-.3)*(i+1)/n; q=(a0,a1)[i%2]; h=0 if day else .37; m.quad((u,-1.42,3.18+h),(v_,-1.42,3.18+h),(v_,-.60,3.60+h),(u,-.60,3.60+h),q); m.quad((u,-1.42,2.98+h),(v_,-1.42,2.98+h),(v_,-1.42,3.18+h),(u,-1.42,3.18+h),(b0,b1)[i%2])
    if fac: rep=w/14; F0=4.55 if day else 5.05; m.quad((x0,.02,F0),(x0+w,.02,F0),(x0+w,.02,H),(x0,.02,H),etx(fac),((0,0),(rep,0),(rep,(H-F0)/11.5),(0,(H-F0)/11.5))); m.box((x0+w/2,-.10,H+.12),(w,.5,.34),trim); m.box((x0+w/2,-.06,F0+.07),(w,.30,.16),trim)
    o=m.obj('shop_'+name,col,e,recalc=False)
    t=text(name,.84 if not day else .78,emit('st_'+sign_col,sign_col,1.1),col,(x0+w/2,-.665 if not day else -.668,zs-.01),(R(90),0,0),sp=1.12 if not day else (1.0 if 'CORNER' in name else 1.12)); t.parent=e; return o
def props_dark(c,k=.72): return '#'+''.join(f'{int(int(c[i:i+2],16)*k):02X}' for i in(1,3,5))
def poster(col,x,y,z,c,parent=None,yaw=0,w=.62,h=1.0,name='poster',s=1):
    m=Mesh(); a,b=c; m.box((0,0,0),(w+.09,.06,h+.09),T('pst_f','#1C1838','#8E86B8')); m.quad((-w/2,-.034,-h/2),(w/2,-.034,-h/2),(w/2,-.034,h/2),(-w/2,-.034,h/2),emit('ps_'+a,a)); m.add([(.17*math.cos(t),-.037,.20+.17*math.sin(t)) for t in [2*math.pi*k/24 for k in range(24)]],[list(range(24))],emit('ps_'+b,b))
    for k in range(4): m.quad((-.18+.03*k,-.037,-.12-k*.085),(.18-.03*k,-.037,-.12-k*.085),(.18-.03*k,-.037,-.085-k*.085),(-.18+.03*k,-.037,-.085-k*.085),emit('ps_ln','#2A1F48'))
    o=m.obj(name,col,parent,recalc=False); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler[2]=R(yaw); return o
def plant(col,x,y,s=1,seed=0,day=False,parent=None):
    rd=random.Random(seed); m=Mesh(); pt=T('pot_d' if day else 'pot_n','#9C5560' if day else '#4C3E6E','#9A84B0'); g=[T(f'lf{i}{day}',c,'#7F8FB8') for i,c in enumerate(('#2F9C86','#3FB696','#237A78') if day else ('#2C7284','#3A8C98','#235C74'))]
    m.lathe((0,0,0),(0,0,1),[(0,.20),(.42,.28),(.43,.31),(.52,.31)],pt,14)
    for k in range(15):
        a=rd.random()*6.28; t=rd.uniform(.12,.95); L=rd.uniform(.45,.78); d=V((math.cos(a)*math.sin(t),math.sin(a)*math.sin(t),math.cos(t))); sd=V((-math.sin(a),math.cos(a),0)); b=V((0,0,.50)); u=b+d*L*.45; m.add([b-sd*.04,b+sd*.04,u+sd*.075,b+d*L,u-sd*.075],[[0,1,2,4],[4,2,3]],g[k%3])
    o=m.obj('plant',col,parent,recalc=False); o.location=(x,y,0); o.scale=(s,)*3; return o
def lamp(col,x,y,face=(0,-1),day=False,h=5.6,parent=None):
    m=Mesh(); p=T('lamp_p','#262350','#8E86B8') if not day else T('lamp_pd','#2B2748','#9A84B0'); m.cyl((0,0,0),(0,0,h),.075,p,10); m.box((0,0,.35),(.28,.28,.7),p); d=V((face[0],face[1],0)); m.cyl((0,0,h-.05),d*1.15+V((0,0,h+.18)),.045,p,8)
    a=math.atan2(face[1],face[0]); M=Matrix.Rotation(a,3,'Z'); m.box(d*1.35+V((0,0,h+.18)),(.95,.34,.12),p,M); m.box(d*1.35+V((0,0,h+.105)),(.86,.28,.05),emit('lamp_y','#FFE08A',1.25),M); o=m.obj('lamp',col,parent); o.location=(x,y,0); return o
def bulbs(col,a,b,sag=.7,n=14,c='#FFE9A8',parent=None,r=.05):
    a,b=V(a),V(b); m=Mesh(); w=emit('wire','#1A1632'); y=emit('bulb'+c,c,1.3); P=[a.lerp(b,i/n)+V((0,0,-sag*4*(i/n)*(1-i/n))) for i in range(n+1)]
    for i in range(n): m.cyl(P[i],P[i+1],.013,w,5,cap=False); m.ball(P[i]+V((0,0,-.09)),r,y,8)
    return m.obj('bulbs',col,parent)
def bollard(col,x,y,parent=None): m=Mesh(); p=T('boll','#23245A','#8E86B8'); m.cyl((0,0,0),(0,0,1.02),.10,p,14); m.cyl((0,0,.74),(0,0,.90),.106,emit('boll_y','#F6C23C'),14); m.ball((0,0,1.02),.10,p,14); o=m.obj('bollard',col,parent,.010); o.location=(x,y,0); return o
def hydrant(col,x,y,s=1.45):
    m=Mesh(); r=T('hyd','#A8483E','#9A84B0'); m.cyl((0,0,0),(0,0,.06),.17,r,14); m.cyl((0,0,.06),(0,0,.58),.115,r,14); m.cyl((0,0,.58),(0,0,.64),.15,r,14); m.ball((0,0,.64),(.125,.125,.12),r,14); m.cyl((-.20,0,.42),(.20,0,.42),.05,r,10); m.cyl((0,-.18,.42),(0,0,.42),.06,r,10); o=m.obj('hydrant',col,None,.008); o.location=(x,y,.14); o.scale=(s,)*3; return o
def board(col,x,y,yaw=10,s=1.41):
    m=Mesh(); f=T('cb_f','#8A5A44','#9A84B0'); k=emit('cb_k','#262338'); w=emit('cb_w','#D8D2E0'); rx=Matrix.Rotation(R(-9),3,'X'); P=lambda a,z,q=0:rx@V((a,-.02-q,z)); m.box(P(0,.52),(.62,.05,1.0),f,rx); m.box(P(0,.54,.026),(.52,.01,.84),k,rx)
    for i in range(5): m.box(P(-.04+.03*(i%2),.82-i*.13,.034),(.30-.05*(i%3),.006,.026),w,rx)
    m.box((0,.20,.45),(.5,.04,.92),f,Matrix.Rotation(R(12),3,'X')); o=m.obj('board',col); o.scale=(s,)*3; o.location=(x,y,.12); o.rotation_euler[2]=R(yaw); return o
def bench(col,x,y,s=1.3): m=Mesh(); w=T('bn_w','#6E4A5A','#9A84B0'); d=T('tk_n','#1B2246','#8E86B8'); [m.box((0,-.05+.16*k,.46),(1.7,.13,.05),w) for k in range(3)]; [m.box((a,.1,.22),(.07,.42,.44),d) for a in(-.7,.7)]; o=m.obj('bench',col); o.scale=(s,)*3; o.location=(x,y,.12); return o
def tlight(col,x,y,on='r',sign='UNION ST',parent=None):
    m=Mesh(); p=T('lamp_p','#262350','#8E86B8'); m.cyl((0,0,0),(0,0,4.9),.085,p,12); m.box((0,-.16,4.45),(.44,.32,1.22),T('tl_b','#1A1734','#8E86B8'),bev=.05)
    for k,(c,d) in enumerate((('#FF5A44','#4A2A3A'),('#FFC23C','#4A3A32'),('#3CE0A0','#22403E'))): m.cyl((0,-.32,4.83-.38*k),(0,-.345,4.83-.38*k),.145,emit('tl_'+(c if 'rya'.index('r')==k and on=='r' else d),c if k==0 and on=='r' else d,1.1),18)
    m.box((0,-.13,2.40),(1.50,.06,.37),T('us_g','#1D6E5E','#8E9CB8')); o=m.obj('tlight',col,parent); o.location=(x,y,0); t=text(sign,.25,emit('us_t','#F4F4E8'),col,(0,-.165,2.40),(R(90),0,0)); t.parent=o; o.scale=(1.32,)*3; return o
def tower(col,x,y,w,d,h,k=0,yaw=0,s=26.0):
    """apartment block; footprint w x d, window texture tile s metres"""
    m=Mesh(); a,b=w/2,d/2; mt=etx(f'tower{k}'); u,v_,z=w/s,d/s,h/s
    m.quad((-a,-b,0),(a,-b,0),(a,-b,h),(-a,-b,h),mt,((0,0),(u,0),(u,z),(0,z))); m.quad((a,b,0),(-a,b,0),(-a,b,h),(a,b,h),mt,((0,0),(u,0),(u,z),(0,z))); m.quad((a,-b,0),(a,b,0),(a,b,h),(a,-b,h),mt,((.3,0),(.3+v_,0),(.3+v_,z),(.3,z))); m.quad((-a,b,0),(-a,-b,0),(-a,-b,h),(-a,b,h),mt,((.6,0),(.6+v_,0),(.6+v_,z),(.6,z))); m.box((0,0,h+.3),(w+.5,d+.5,.6),emit('tw_top','#1C1838')); o=m.obj('tower',col,recalc=False); o.location=(x,y,0); o.rotation_euler[2]=R(yaw); return o
def plane(col,x0,y0,x1,y1,z,mat,name='plane'):
    me=bpy.data.meshes.new(name); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.materials.append(mat); o=bpy.data.objects.new(name,me); col.objects.link(o); return o
