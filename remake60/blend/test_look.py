import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'lib'))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import toon; from actor import Actor
toon.render_setup(1800,1500,16); s=bpy.context.scene; s.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#4A5488'); toon.light_group(); toon.set_light((-.35,-.6,.7)); toon.set_cam((0,1,0),(1,0,0),(0,0,1))
P=[('hero',38,dict(mouth='line',hL=(.24,-.10,.72),hR=(-.20,-.16,.74),face=(22,0))),('hero',0,dict(hL=(.15,-.45,1.0),sL='open',eye='half')),('hero',75,dict(face=(-8,0))),('rival',-38,dict(eye='angry',mouth='line',hL=(.26,-.30,1.46),hR=(-.25,-.42,1.45))),('kid',-15,dict(mouth='frown',hL=(.10,-.30,.98),hR=(-.10,-.30,.98),sL='grip',sR='grip')),('old',20,dict(mouth='talk',hR=(-.22,-.35,1.15),sR='point'))]
for i,(k,y,p) in enumerate(P): a=Actor(k,f'{k}{i}'); r,q=divmod(i,3); a.pose(dict(pos=((q-1)*1.25,0,-r*2.05),yaw=y,**p))
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); co.location=(0,-20,-.22); co.rotation_euler=(1.5708,0,0); c.lens=170; s.camera=co
s.render.filepath=sys.argv[-1]; bpy.ops.render.render(write_still=True)
