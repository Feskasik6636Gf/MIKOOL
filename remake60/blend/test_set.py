import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'lib'))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import toon,importlib; from arena import camera,aim
name,view,out,w=sys.argv[-4],int(sys.argv[-3]),sys.argv[-2],int(sys.argv[-1])
toon.render_setup(w,w*9//16,6); toon.light_group(); toon.fog_group(); m=importlib.import_module(name); m.build(); o=camera()
V={'night':[((-30,-7,1.8),(-31,9,2.6),64),((14,-8,1.7),(13.5,9,2.6),64),((1.5,-5.5,2.0),(-.8,3,1.9),64),((-55,-2.5,1.3),(-68,6,2.5),62),((36,-9,1.8),(36,6,3.0),60)],'sunset':[((-3,-14,1.8),(-.5,10,2.0),60),((-5,3,1.6),(8,2,2.4),62),((-.5,6,2.6),(2.5,30,1.0),58),((0,-8,1.0),(-1,20,1.6),44)],'market':[((0,-3.2,1.55),(0,1,1.35),48)]}[name][view]
aim(o,*V); bpy.context.scene.render.filepath=out; bpy.ops.render.render(write_still=True)
