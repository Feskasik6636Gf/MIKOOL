"""пробные кадры «Два дома. Одна ночь»: blender -b --python scripts/proba.py -- ИМЕНА ВЫХОД ШИРИНА СЭМПЛЫ"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from selo import *
from detskaya import Komnata
from kadr import *
SH = {}
def shot(f): SH[f.__name__] = f; return f
@shot
def svet(s, c): s.dark(0); look(c, -14, 9, 40, (0, 6, 4.6), 34)
@shot
def volna(s, c): s.dark(66); look(c, -14, 9, 40, (0, 6, 4.6), 34)
@shot
def dva(s, c): s.dark(300); look(c, 9, 7, 33, (0, 1, 4.6), 36)
@shot
def teplo(s, c): s.dark(300); look(c, 9, 13, 33, (0, 1, 4.6), 36); s.teplo(True)
def kot(): from kotly import Kotly; komn_(); return Kotly()
def komn_():
    w = bpy.context.scene.world; bg = [n for n in w.node_tree.nodes if n.type == 'BACKGROUND']; bg[0].inputs[0].default_value = (.20, .32, .70, 1); bg[0].inputs[1].default_value = .05; bpy.context.scene.view_settings.exposure = .8
def komn():
    w = bpy.context.scene.world; bg = [n for n in w.node_tree.nodes if n.type == 'BACKGROUND']; bg[0].inputs[0].default_value = (.20, .32, .70, 1); bg[0].inputs[1].default_value = .05; bpy.context.scene.view_settings.exposure = .8; return Komnata()
@shot
def k_chas(s, c): s.set(0, .4, 19, 1.0, .35); look(c, 6, 14, .95, (TX_ + .02, 1.80, .80), 38)
@shot
def k_grad(s, c): s.set(0, .4, 14, 1.0, .5); look(c, -8, 4, .95, (TX_ + .02, 1.95, 1.12), 40)
@shot
def k_holod(s, c): s.set(0, 1.2, 9, 3.0, .9); look(c, -14, 31, 2.35, (.36, 1.42, .74), 40)
@shot
def k_teplo(s, c): s.set(1, 1.2, 21, 3.0); look(c, -14, 31, 2.35, (.36, 1.42, .74), 40)
TX_ = -.88
@shot
def b_do(s, c): s.set(.3, 1); look(c, 0, 3, 3.0, (0, 0, 1.42), 42)
@shot
def b_posle(s, c): s.set(.5, 0); look(c, 0, 3, 2.8, (0, 0, 1.42), 42)
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; t = time.time(); cam = setup(int(a[2]), int(a[3])); s = komn() if a[0].startswith('k_') else kot() if a[0].startswith('b_') else Selo(); print('BUILD', round(time.time() - t, 1), len(bpy.data.objects), flush=True)
    for n in a[0].split(','): (None if n[:2] in ('k_', 'b_') else s.teplo(False)); t = time.time(); SH[n](s, cam); bpy.context.scene.render.filepath = f'{a[1]}/{n}.png'; bpy.ops.render.render(write_still=True); print('FRAME', n, round(time.time() - t, 1), flush=True)
