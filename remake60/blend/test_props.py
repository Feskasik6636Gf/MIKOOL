import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'lib'))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import toon,props,math; from arena import camera,aim
toon.render_setup(1500,1000,6); s=bpy.context.scene; s.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#4A5488'); toon.light_group(); toon.set_light((-.35,-.6,.7)); c=s.collection; o=camera()
which=sys.argv[-1]; out=sys.argv[-2]
if which=='bus': b=props.bus(c); b.rotation_euler[2]=.6; aim(o,(1,-14,3),(0,0,1.6),46)
if which=='truck': b=props.truck(c); b.rotation_euler[2]=.6; aim(o,(1,-10,1.8),(0,0,1.6),42)
if which=='small':
    j,l=props.jar(c); j.location=(-.75,0,0); b=props.bag(c); b.location=(-.3,0,0); k=props.scooter(c); k.location=(.25,0,0); k.rotation_euler[2]=-.9; k=props.phone(c); k.location=(-.05,-.2,.2); k=props.cup(c); k.location=(-.53,-.1,0); k=props.heldrock(c); k.location=(.65,0,.25); k=props.car(c,'#D9A13A'); k.location=(0,8,0); k=props.car(c,'#3F62C8'); k.location=(3,8,0); aim(o,(0,-3,.45),(0,0,.36),34)
if which=='arena': a=props.tower(c); a[0].location=(-4,0,.5); a[1].rotation_euler[1]=.5; a[2].rotation_euler[1]=.7; props.crater(c); q=props.scoreboard(c,(3,14,6)); aim(o,(0,-13,4.5),(0,4,4),60)
s.render.filepath=out; bpy.ops.render.render(write_still=True)
