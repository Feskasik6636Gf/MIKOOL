import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'lib'))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import toon; from actor import Actor
toon.render_setup(1500,800,16); s=bpy.context.scene; s.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#3C4A86'); toon.light_group()
h=Actor('hero'); r=Actor('rival')
for i,(a,p) in enumerate([(h,dict(pos=(-1.9,0,0),yaw=0,eye='calm',mouth='smirk')),(r,dict(pos=(.75,0,0),yaw=0,eye='angry',mouth='grit',hL=(.32,-.30,1.15),hR=(-.25,-.42,1.12),fL=(.2,-.1,0,0,25),fR=(-.16,.15,0,0,-20)))]): a.pose(p)
h2=Actor('hero','hero2'); h2.pose(dict(pos=(-.65,0,0),yaw=55,hL=(.18,-.50,1.22),sL='open',oL=((0,-.2,1),(0,-1,0)),fL=(.10,-.28,0),fR=(-.1,.22,0,20),eye='half',mouth='line',hip=(0,0,-.05)))
r2=Actor('rival','rival2'); r2.pose(dict(pos=(2.1,0,0),yaw=-60,hL=(.1,-.75,1.25),hR=(-.15,-.2,1.2),fL=(.1,-.35,0),fR=(-.1,.3,0,25),pelvis=(8,0,20),chest=(8,0,15),eye='angry',mouth='yell'))
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); co.location=(.1,-9,1.15); co.rotation_euler=(1.5708,0,0); c.lens=60; s.camera=co
s.render.filepath=sys.argv[-1]; bpy.ops.render.render(write_still=True)
