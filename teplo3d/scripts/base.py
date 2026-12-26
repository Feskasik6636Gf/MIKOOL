"""Общее для «Куда уходит тепло»: помощники берём из krysha3d, ассеты — свои и оттуда же."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); K3 = os.path.join(os.path.dirname(ROOT), 'krysha3d'); sys.path.insert(0, os.path.join(K3, 'scripts'))
import common
from common import *
from house import multi
from lab import maths, ramp, proto, hide
ROOT = os.path.dirname(HERE); OWN, OLD = os.path.join(ROOT, 'assets'), os.path.join(K3, 'assets'); common.A = OWN


def own(f, *a, **k): common.A = OWN; return f(*a, **k)
def old(f, *a, **k):
    common.A = OLD
    try: return f(*a, **k)
    finally: common.A = OWN


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def fbm(X, Y, s=1.0, seed=0., o=3):
    """плавный шум 0..1 по массивам координат"""
    out = np.array([noise.fractal(V((x * s + seed, y * s - seed, seed * .37)), 1.0, 2.0, o) for x, y in zip(np.ravel(X), np.ravel(Y))]); return np.clip(out.reshape(np.shape(X)) * .55 + .5, 0, 1)


def grid_mesh(name, nu, nv, m, smooth=True):
    """сетка nu×nv, координаты потом кладём через setg"""
    i = np.arange(nu * nv).reshape(nu, nv); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); return mesh(name, np.zeros((nu * nv, 3)).tolist(), f.tolist(), m, smooth)
def setg(o, P): o.data.vertices.foreach_set('co', np.asarray(P, np.float32).reshape(-1)); o.data.update()
def attr(o, n, a):
    q = o.data.attributes.get(n) or o.data.attributes.new(n, 'FLOAT', 'POINT'); q.data.foreach_set('value', np.asarray(a, np.float32).ravel())


def flat(name, col, a=1.0, es=1.0, attrn=None):
    """светящийся полупрозрачный материал: стрелки, свечение чердака"""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = es
    v = N.new('ShaderNodeValue'); v.name = 'A'; v.outputs[0].default_value = a; f = v.outputs[0]
    if attrn: at = N.new('ShaderNodeAttribute'); at.attribute_name = attrn; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; K.new(at.outputs['Fac'], mu.inputs[0]); K.new(f, mu.inputs[1]); f = mu.outputs[0]
    K.new(f, mx.inputs[0]); K.new(t.outputs[0], mx.inputs[1]); K.new(e.outputs[0], mx.inputs[2]); K.new(mx.outputs[0], o.inputs[0]); return m
def alpha(m, a): m.node_tree.nodes['A'].outputs[0].default_value = a
