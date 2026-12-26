"""Складки одеяла: один раз считаем ткань и сохраняем в data/odeyalo.npz.  blender -b --factory-startup --python scripts/odeyalo.py"""
import bpy, bmesh, numpy as np, os, math, sys
from mathutils import Matrix, Vector as V
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'odeyalo.npz'); BX, NU, NV = .35, 130, 100; out = {}
KIDS = [(-.05, .97, -.9), (.74, 1.0, .8)]                               # x, рост-множитель, куда согнуты колени
def ell(c, r, rot=0.):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=1); me = bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('e', me); bpy.context.collection.objects.link(o); o.location = c; o.scale = r; o.rotation_euler = (0, 0, rot); return o
def col(o, th=.012): m = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = th; o.collision.cloth_friction = 45; o.collision.damping = .6
ONE = sys.argv[-1] if sys.argv[-1] in ('teplo', 'holod') else ''
for name, top, fat in [q for q in (('teplo', 1.36, 1.0), ('holod', 1.22, 1.22)) if not ONE or q[0] == ONE]:
    [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects)]; s = bpy.context.scene; s.frame_set(1)
    bpy.ops.mesh.primitive_cube_add(size=1); q = bpy.context.object; q.scale = (1.62, 1.86, .24); q.location = (BX, 1.05, .40); bpy.ops.object.transform_apply(scale=True, location=False); b = q.modifiers.new('b', 'BEVEL'); b.width = .06; b.segments = 4; col(q)
    bpy.ops.mesh.primitive_plane_add(size=6); col(bpy.context.object)
    EL = []
    for x, k, d in KIDS:
        z = .52; col(ell((x, 1.12, z + .13), (.125 * fat, .27 * k, .155 * fat))); col(ell((x + .02 * d, .84, z + .115), (.125, .20 * k, .135 * fat))); col(ell((x + .10 * d, .64, z + .085), (.085, .22, .095), .55 * d)); col(ell((x + .07 * d, .40, z + .07), (.075, .22, .08), -.35 * d)); col(ell((x + .04 * d, .20, z + .06), (.065, .10, .07)))
    me = bpy.data.meshes.new('od'); U, W = np.meshgrid(np.linspace(-1.16, 1.16, NU), np.linspace(-.20, top, NV), indexing='ij'); Z = np.full(U.shape, .545)
    for h in [h for h in bpy.data.objects if h.name.startswith('e')]:
        c0, r0 = h.location, h.scale; a0 = h.rotation_euler.z; dx, dy = U + BX - c0.x, W - c0.y; dx, dy = dx * math.cos(a0) + dy * math.sin(a0), -dx * math.sin(a0) + dy * math.cos(a0); q0 = 1 - (dx / (r0.x + .04)) ** 2 - (dy / (r0.y + .04)) ** 2; Z = np.maximum(Z, np.where(q0 > 0, c0.z + (r0.z + .03) * np.sqrt(np.clip(q0, 0, 1)), 0))
    for _ in range(3): Z[1:-1, 1:-1] = np.maximum(Z[1:-1, 1:-1], (Z[2:, 1:-1] + Z[:-2, 1:-1] + Z[1:-1, 2:] + Z[1:-1, :-2]) / 4)
    Z += .014 * np.sin(U * 13 + W * 7) + .010 * np.sin(W * 23 - U * 9); i = np.arange(NU * NV).reshape(NU, NV); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    me.from_pydata(np.stack([U + BX, W, Z], -1).reshape(-1, 3).tolist(), [], f.tolist()); o = bpy.data.objects.new('od', me); bpy.context.collection.objects.link(o); vg = o.vertex_groups.new(name='pin'); vg.add([int(i[a, NV - 1]) for a in range(NU) if abs(U[a, 0]) < .80], 1.0, 'REPLACE'); c = o.modifiers.new('cl', 'CLOTH'); st = c.settings; st.vertex_group_mass = 'pin'; st.pin_stiffness = 1.5; st.quality = 6; st.mass = .55; st.tension_stiffness = 22; st.compression_stiffness = 12; st.shear_stiffness = 8; st.bending_stiffness = 1.6; st.air_damping = 1.5; c.collision_settings.collision_quality = 3; c.collision_settings.distance_min = .012; c.collision_settings.use_self_collision = False; c.point_cache.frame_end = 42
    for fr in range(1, 43): s.frame_set(fr)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; a = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', a); out[name] = a.reshape(NU, NV, 3).astype(np.float32); print('FRAME', name, a.reshape(-1, 3).min(0), a.reshape(-1, 3).max(0), flush=True)
np.savez_compressed(R.replace('odeyalo', 'odeyalo_' + ONE) if ONE else R, **{k: v.astype(np.float16) if ONE else v for k, v in out.items()})
