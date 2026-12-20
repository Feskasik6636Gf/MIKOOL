# s04 (10.8-12.2 s): "You know that truck."  Close-up of the hero's face, headlights glowing behind.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(4)
A.build_lake_env()
hero = A.make_hero((0, 0, 0), 0.0)
PP.pose(hero, "stand")
PP.set_expression(hero, "surprised")
truck = A.build_truck(loc=(0.0, 22.0, -0.7), rot=(0.18, 0, 0))
A.build_driver(truck)
head = A.bone_world(hero, "head", tail=False) + Vector((0, 0, 0.1))


def pos(u, f):
    return Vector((lerp(0.15, 0.05, u), lerp(-1.6, -0.95, ease(u)), head.z + 0.02))


def tgt(u, f):
    return Vector((0, 0, head.z + 0.01)) + shake(f, 0.004)


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: lerp(70, 90, ease(u)), fstop=2.0, focus_fn=lambda u, f: (Vector((0, 0, head.z)) - pos(u, f)).length)
finish(cam, look=A.DUSK, sun_dir=(0.15, 0.95, 0.10), energy=3.0, ambient=0.2, comp=dict(haze=0.0, glow=0.35, bloom=0.3, bloom_threshold=0.8))
