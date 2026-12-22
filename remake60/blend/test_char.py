import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'lib'))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import toon; from actor import Actor
toon.render_setup(1920,1700,12); s=bpy.context.scene; s.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#4A5488'); toon.light_group(); toon.set_light((-.35,-.6,.7))
P=[('hero',0,dict(mouth='line')),('hero',40,dict(hL=(.15,-.45,1.0),sL='open',eye='half')),('hero',180,{}),('rival',-25,dict(eye='angry',mouth='grit',hL=(.30,-.30,1.18),hR=(-.25,-.42,1.15))),('rival',-75,dict(eye='angry',mouth='yell',hL=(.1,-.6,1.2),hR=(-.15,-.2,1.2))),
('kid',-15,dict(mouth='frown',hL=(.10,-.30,.98),hR=(-.10,-.30,.98),sL='grip',sR='grip')),('old',20,dict(mouth='talk',hR=(-.22,-.35,1.15),sR='point')),('old',-60,dict(mouth='smile')),('woman',40,{}),('man',-30,{}),
('c0',0,dict(mouth='smile',eye='happy')),('c2',0,dict(mouth='smile',eye='happy')),('c3',0,dict(mouth='smile')),('c4',0,dict(mouth='oh')),('c6',0,dict(mouth='line'))]
for i,(k,y,p) in enumerate(P): a=Actor(k,f'{k}{i}'); r,q=divmod(i,5); a.pose(dict(pos=((q-2)*1.35,0,-r*2.2),yaw=y,**p))
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); co.location=(0,-20,-1.05); co.rotation_euler=(1.5708,0,0); c.lens=96; s.camera=co
s.render.filepath=sys.argv[-1]; bpy.ops.render.render(write_still=True)
