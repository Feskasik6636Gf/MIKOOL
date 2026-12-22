"""Shop interior: counter in front (top z=.98), hero stands behind it at y=0 facing -Y."""
import bpy, math, random
from mathutils import Vector as V, Matrix
import toon, props
from toon import toon as T, emit
from props import Mesh, empty, tx, TEX
from city import *
def build():
    c=bpy.data.collections.new('MARKET'); bpy.context.scene.collection.children.link(c); A={'col':c}; Y=1.9
    te=T('mk_t','#157A84','#8E8AB4'); td=T('mk_d','#0F5866','#8E8AB4'); wd=T('mk_w','#E09A55','#B08898',thr=-.3); w2=T('mk_w2','#B8703C','#B08898'); hd=emit('mk_h','#F7C244'); nv=T('mk_n','#142A48','#8E8AB4'); ln=emit('mk_l','#4FB6BC')
    m=Mesh(); m.quad((-6,Y+.5,0),(0.62,Y+.5,0),(0.62,Y+.5,4),(-6,Y+.5,4),emit('mk_wall','#5FA7AC')); m.quad((3.6,Y+.5,0),(6,Y+.5,0),(6,Y+.5,4),(3.6,Y+.5,4),emit('mk_wall','#5FA7AC')); m.quad((.6,Y+.5,0),(3.6,Y+.5,0),(3.6,Y+.5,1.25),(.6,Y+.5,1.25),emit('mk_wall','#5FA7AC'))
    tl=[emit(f'tile{k}',q) for k,q in enumerate(('#79BFC0','#6BB3B6','#86C9C6'))]; rd=random.Random(3)
    for i in range(24):
        for j in range(9): x=-5.2+i*.25+(.125 if j%2 else 0); (x<.45) and m.quad(*[(x+a,Y+.49,1.20+j*.135+b) for a,b in((0,0),(.24,0),(.24,.125),(0,.125))],rd.choice(tl))
    m.box((0,Y+.18,1.10),(12,.68,.09),wd,bev=.02); m.box((0,Y+.22,.52),(12,.56,1.06),nv)
    for k in range(12): x=-5.2+.90*k; m.box((x,Y-.075,.80),(.84,.05,.44),te,bev=.02); m.box((x,Y-.11,.90),(.30,.03,.035),hd,bev=.01); m.box((x,Y-.075,.32),(.84,.05,.46),te,bev=.02)
    for k in range(3): x=-1.35+.80*k; m.box((x,Y+.25,2.92),(.78,.5,1.15),te,bev=.03); m.box((x,Y-.012,2.92),(.66,.03,1.02),td,bev=.02); m.box((x+.10,Y-.04,2.46),(.26,.03,.035),hd,bev=.01)
    m.quad((-1.7,Y+.1,2.32),(.55,Y+.1,2.32),(.55,Y+.1,2.36),(-1.7,Y+.1,2.36),emit('mk_led','#FFF0C0',1.2)); m.obj('mk_back',c)
    # window with the street
    w=Mesh(); w.quad((.5,5.6,.9),(5.4,5.6,.9),(5.4,5.6,4.2),(.5,5.6,4.2),emit('mk_sky',tex=TEX+'sky_sunset.png'),((.1,.1),(.5,.1),(.5,.75),(.1,.75)))
    for x,h,ww in((.7,2.0,.5),(1.3,2.35,.6),(1.95,2.05,.6),(2.7,2.45,.8),(3.5,2.2,.7),(4.3,2.5,.8)):
        w.box((x,5.4,h/2),(ww,.1,h),emit('mk_b1','#D8899A')); [w.box((x-ww/2+.12+.15*i,5.33,h-.18-.2*j),(.07,.01,.10),emit('mk_b2','#F7C49A')) for i in range(int(ww/.17)) for j in range(4)]
    for x in(.62,1.95,3.3): w.box((x,Y+.45,2.4),(.085,.12,2.4),nv)
    w.box((2.0,Y+.42,1.22),(2.9,.2,.10),wd)
    for k in range(14): a=.60+k*.21; w.quad((a,Y+.05,2.62),(a+.21,Y+.05,2.62),(a+.21,Y+.30,3.05),(a,Y+.30,3.05),emit('mk_aw'+str(k%2),('#F08A4A','#FFF0D0')[k%2]))
    w.obj('mk_win',c,recalc=False)
    # tins on the back counter
    for k,(x,q) in enumerate(((-.62,'#E07A3E'),(-.38,'#2FA9B0'),(-.14,'#8A5AA8'),(-3.0,'#E07A3E'),(-2.76,'#2FA9B0'),(-2.52,'#8A5AA8'))):
        t=Mesh(); t.lathe((x,Y-.02,1.145),(0,0,1),[(0,.092),(.26,.092)],T('tin'+q,q,'#9A84B0'),20); t.lathe((x,Y-.02,1.405),(0,0,1),[(0,.098),(.035,.098)],nv,20); t.box((x,Y-.118,1.27),(.10,.012,.10),emit('mk_lab','#FFF0D0'),bev=.0); t.obj('tin',c,None,.007)
    # product shelf on the left with the MARKET sign
    s=Mesh(); X=-1.52; ys=.95; s.box((X,ys+.30,1.55),(1.40,.08,2.6),td); 
    for g in(-1,1): s.box((X+g*.70,ys+.05,1.55),(.06,.52,2.6),te)
    cs=('#F0776A','#F2A03C','#84C84E','#4FB6C8','#A070C8')
    for r,z in enumerate((.98,1.36,1.74,2.12)):
        s.box((X,ys+.03,z),(1.40,.52,.05),ln); s.box((X,ys-.235,z-.02),(1.42,.02,.09),te)
        for q in(-.45,.0,.45): s.box((X+q,ys-.25,z-.02),(.17,.012,.055),hd)
        for i in range(7):
            q=cs[(i//2+r*2)%5]; x=X-.57+.19*i; s.lathe((x,ys-.12,z+.026),(0,0,1),[(0,.062),(.012,.070),(.16,.070),(.185,.052),(.20,.052)],T('pj'+q,q,'#A890B0'),14); s.lathe((x,ys-.12,z+.226),(0,0,1),[(0,.058),(.035,.058)],hd,14); s.box((x,ys-.193,z+.105),(.075,.012,.075),emit('mk_lab','#FFF0D0')); s.box((x,ys-.20,z+.105),(.034,.006,.034),T('pj'+q,q,'#A890B0'))
    s.obj('mk_shelf',c,None,.007); g=Mesh(); g.box((X-.02,ys-.28,2.62),(1.46,.16,.40),T('mk_sg','#0E4C54','#8E8AB4'),bev=.05); [g.box((X-.02,ys-.365,2.62+q),(1.34,.012,.018),ln) for q in(-.165,.165)]; g.obj('mk_sign',c,None,.012)
    t=Mesh(); t.quad((X-.42,ys-.372,2.50),(X+.38,ys-.372,2.50),(X+.38,ys-.372,2.74),(X-.42,ys-.372,2.74),emit('mk_mt',tex=TEX+'market.png')); t.obj('mk_mt',c,recalc=False)
    M=lambda c0,k,d=(0,0,0):Matrix.Translation(V(c0)+V(d))@Matrix.Scale(k,4)@Matrix.Translation(-V(c0))
    for n in('mk_shelf','mk_sign','mk_mt'): o=bpy.data.objects[n]; o.matrix_basis=M((-.82,ys,2.12),1.37,(0 if n=='mk_shelf' else .16,0,-.32 if n=='mk_shelf' else -.68))@o.matrix_basis
    # counter, register, crate
    k=Mesh(); k.quad((-4,-1.4,.98),(4,-1.4,.98),(4,-.17,.98),(-4,-.17,.98),emit('mk_ct',tex=TEX+'counter.png'),((0,0),(2,0),(2,.6),(0,.6))); k.box((0,-.16,.94),(8,.03,.08),w2); k.box((0,-.8,.45),(8,1.2,.9),nv); k.obj('mk_counter',c)
    r=Mesh(); b=T('rg_b','#2FB8C0','#8E8AC0'); n=T('rg_n','#17213F','#8E8AB4'); X=1.12; yy=-.55; r.box((X,yy,1.02),(.82,.56,.10),n,bev=.03); r.box((X,yy+.05,1.14),(.76,.44,.17),b,bev=.04); r.poly([(X-.36,yy-.20,1.20),(X-.36,yy+.18,1.20),(X-.36,yy+.18,1.31)],(.72,0,0),b); r.box((X-.10,yy+.12,1.38),(.09,.07,.26),n); r.box((X-.10,yy+.08,1.63),(.62,.10,.34),n,bev=.05); r.box((X-.10,yy+.02,1.63),(.52,.02,.25),T('rg_s','#0E3A48','#8E8AB4'),bev=.01)
    for i in range(6):
        for j in range(3): r.box((X-.25+.10*i,yy-.13+.09*j,1.235+.026*j),(.078,.066,.03),emit('rg_k','#FFF4DC'))
    r.box((X+.30,yy+.10,1.42),(.18,.02,.26),emit('rg_p','#FFF4DC')); [r.box((X+.30,yy+.085,1.48-.04*i),(.12,.006,.010),emit('rg_l','#B09AA0')) for i in range(5)]
    o1=r.obj('mk_reg',c,None,.011); o2=text('$ 2.99',.155,emit('rg_t','#A8F5B8',1.15),c,(X-.10,yy+.008,1.625),(R(90),0,0))
    for o in(o1,o2): o.matrix_basis=M((1.12,-.55,.98),.70,(-.14,0,0))@o.matrix_basis
    q=Mesh(); X=-1.28; yy=-.72
    for i in range(3): q.box((X,yy-.30,1.05+.13*i),(.80,.035,.115),w2); [q.box((X+g*.40,yy,1.05+.13*i),(.035,.60,.115),w2) for g in(1,-1)]
    for g in(1,-1): q.box((X+g*.37,yy-.33,1.18),(.07,.03,.42),T('mk_w3','#9A5A34','#B08898')); [q.ball((X+g*.37,yy-.35,1.05+.13*i),.013,nv,8) for i in range(3)]
    for i in range(18): a=i%5; q.ball((X-.30+.155*a+.05*((i//5)%2),yy-.18+.14*(i//5),1.34+.075*math.sin(i*2.1)+.05*(i//5)),.095,T('fr_y','#F6B63A','#C08A98',.3) if i%3 else T('fr_o','#F08A2E','#C08A98',.3),12)
    o=q.obj('mk_crate',c,None,.011); o.matrix_basis=M((-1.28,-.72,.98),.86,(.20,0,-.02))@o.matrix_basis; toon.set_light((-.40,-.65,.65),'#FFF6EC'); toon.set_fog('#F0A08C',50,120,0); bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#F0B090'); return A
