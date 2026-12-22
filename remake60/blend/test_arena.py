import sys,os,time; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'lib'))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import toon,arena; from actor import Actor
out,spp=sys.argv[-2],int(sys.argv[-1]); toon.render_setup(1920,1080,spp,denoise='dn' in out); toon.light_group(); s=bpy.context.scene
C=arena.build(); cam=arena.camera(); h=Actor('hero'); r=Actor('rival'); bh=arena.blob('bh',C,.45); br=arena.blob('br',C,.55)
def go(nm,hp,rp,eye,tgt,fov,roll=0):
    for a,p,b in((h,hp,bh),(r,rp,br)):
        a.arm.hide_render=False
        for o in a.col.objects: o.hide_render=p is None and True
        b.hide_render=p is None
        if p: a.pose(p); b.location=(p['pos'][0],p['pos'][1],.006)
        else:
            for o in a.H.values(): o.hide_render=True
    arena.aim(cam,eye,tgt,fov,roll); s.render.filepath=f'{out}_{nm}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('TIME',nm,round(time.time()-t,2))
hold=dict(pos=(0,0),yaw=18,hL=(.10,-.36,1.02),sL='open',oL=((-.1,-.9,.45),(0,.3,1)),eye='half',mouth='smirk',head=(4,0,0))
go('a_f190',hold,None,(-.15,-2.45,1.70),(.05,0,1.40),42)
go('b_f216',dict(pos=(-.75,0),yaw=72,hL=(.25,-.50,1.12),sL='open',hR=(-.2,-.12,.82),fL=(.09,-.18,0),fR=(-.09,.18,0,8),hip=(0,.02,-.05),eye='calm',mouth='line',pelvis=(-6,0,0)),
   dict(pos=(.75,.0),yaw=-72,hL=(.06,-.30,1.24),hR=(-.02,-.36,1.30),fL=(.12,.26,0,14),fR=(-.10,-.30,0),hip=(0,-.03,-.08),pelvis=(6,0,0),eye='angry',mouth='grit',head=(-4,0,0)),(0,-6.2,1.15),(0,0,1.16),44,-2)
go('c_f126',None,dict(pos=(.2,0,9.5),yaw=-25,hL=(.10,-.25,1.72),hR=(-.12,-.15,1.78),fL=(.12,.05,.42,30),fR=(-.10,.42,.10,50),pelvis=(8,0,0),eye='angry',mouth='grit'),(-.6,-5.6,8.0),(.2,0,11.5),58,8)
