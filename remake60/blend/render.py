"""blender -b -P blend/render.py -- --shots 1-7 [--frames 1,5,9 | --per 6] [--w 480] [--spp 4] --out DIR [--save file.blend] [--skip]"""
import sys,os,json,argparse,time; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.join(HERE,'lib'),HERE]
import bpy
ap=argparse.ArgumentParser(); ap.add_argument('--shots',default=''); ap.add_argument('--film',default=''); ap.add_argument('--frames',default=''); ap.add_argument('--per',type=int,default=0); ap.add_argument('--w',type=int,default=1920); ap.add_argument('--spp',type=int,default=10); ap.add_argument('--out',default=''); ap.add_argument('--save',default=''); ap.add_argument('--skip',action='store_true'); ap.add_argument('--tracks',action='store_true'); ap.add_argument('--dump',default=''); ap.add_argument('--nocam',action='store_true'); ap.add_argument('--nomoc',action='store_true'); A=ap.parse_args(sys.argv[sys.argv.index('--')+1:])
def nums(s):
    o=[]
    for q in s.split(','):
        if '-' in q: a,b=q.split('-'); o+=range(int(a),int(b)+1)
        elif q: o.append(int(q))
    return o
ST=json.load(open(os.path.join(HERE,'shots.json')))
if A.film:
    import film; FJ,ST=film.load(A.film); A.nomoc=A.nocam=True
fr=nums(A.frames); sh=nums(A.shots) or sorted({next(n for n,(a,b) in enumerate(ST,1) if a<=f<=b) for f in fr})
def mist():
    s=bpy.context.scene; v=bpy.context.view_layer; v.use_pass_mist=True; v.use_pass_object_index=True; s.world.mist_settings.start=0; s.world.mist_settings.depth=100; s.world.mist_settings.falloff='INVERSE_QUADRATIC'
    s.use_nodes=True; nt=s.node_tree; nt.nodes.clear(); r=nt.nodes.new('CompositorNodeRLayers'); c=nt.nodes.new('CompositorNodeComposite'); o=nt.nodes.new('CompositorNodeOutputFile'); o.base_path=A.out; o.format.file_format='PNG'; o.format.color_mode='BW'; o.format.color_depth='16'; o.format.color_management='OVERRIDE'; o.format.view_settings.view_transform='Raw'; o.file_slots[0].path='m_####'; nt.links.new(r.outputs['Image'],c.inputs[0]); nt.links.new(r.outputs['Mist'],o.inputs[0]); q=nt.nodes.new('CompositorNodeOutputFile'); q.base_path=A.out; q.format.file_format='PNG'; q.format.color_mode='BW'; q.format.color_depth='8'; q.format.color_management='OVERRIDE'; q.format.view_settings.view_transform='Raw'; q.file_slots[0].path='i_####'; d=nt.nodes.new('CompositorNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=255; nt.links.new(r.outputs['IndexOB'],d.inputs[0]); nt.links.new(d.outputs[0],q.inputs[0])
import importlib
for n in sh:
    a,b=ST[n-1]; F=[f for f in fr if a<=f<=b] if fr else ([round(a+(b-a)*i/(A.per-1)) for i in range(A.per)] if A.per else list(range(a,b+1)))
    if A.skip: F=[f for f in F if not (os.path.exists(f'{A.out}/f_{f:04d}.png') and os.path.getsize(f'{A.out}/f_{f:04d}.png')>2000)]
    if not F and not A.save: continue
    t0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
    import toon; from anim import Shot; toon.render_setup(A.w,A.w*9//16,A.spp); toon.light_group(); toon.fog_group(); S=Shot(n,a,b); S.cam_obj(); fj=os.path.join(HERE,'fit.json'); FT=json.load(open(fj)) if os.path.exists(fj) else {}; S.fit={int(k):tuple(v) for k,v in FT.get(str(n),{}).items()} or None
    mj=os.path.join(HERE,'mocap',f's{n:02d}.json'); S.moc=json.load(open(mj)) if os.path.exists(mj) and not A.nomoc else {}
    kj=os.path.join(HERE,'cam',f'k_{n:02d}.json'); S.kcam={int(k):v for k,v in json.load(open(kj)).items()} if os.path.exists(kj) and not A.nocam else None
    pj=os.path.join(HERE,'place',f'p{n:02d}.json'); S.place=json.load(open(pj)) if os.path.exists(pj) and not A.nocam else {}
    pr=os.path.join(HERE,'place',f'ring_{n:02d}.json'); S.ring=json.load(open(pr)) if os.path.exists(pr) else None
    import arena; arena.SHOT=n; tj=os.path.join(HERE,'bowl_turn.json'); S.turn={int(k):v for k,v in json.load(open(tj)).get(str(n),{}).items()} if os.path.exists(tj) and not A.nocam else {}
    if A.film: S.kcam=None; S.moc=S.place=S.turn={}; S.ring=None; film.shot(S,FJ['shots'][n-1],FJ['lip'])
    else: mod=importlib.import_module('shots_'+('a' if n<=21 else 'b' if n<=39 else 'c' if n<=51 else 'd')); getattr(mod,f's{n:02d}')(S)
    s=bpy.context.scene; s.frame_start,s.frame_end=a,b
    if A.dump:   # rig and camera of every frame, input of the motion solver
        D={'n':n,'cam':{},'act':{}}
        for f in range(a,b+1):
            S.update(f); e,d,r,u=S._v; D['cam'][f]=[list(e),list(d),list(r),list(u),S._c['fov']]
            for x in S.act:
                if x.p.get('vis',True) is False: continue
                J=x.J; A_=D['act'].setdefault(x.name,dict(kind=x.kind,k=x.k,J=dict(hipz=J['hipz'],chest=list(J['chest']),sh=list(J['sh']),neck=list(J['neck']),ua=J['ua'],fa=J['fa'],hip=list(J['hip']),th=J['th'],sn=J['sn'],ank=J['ank'],headz=J['headz']),fr={})); q=x.q; g=lambda k_,d_: list(q[k_]) if q.get(k_) is not None else list(d_)
                A_['fr'][f]=dict(W=[list(w) for w in x.W],hip=g('hip',(0,0,0)),pelvis=g('pelvis',(0,0,0)),chest=g('chest',(0,0,0)),head=g('head',(0,0,0)),**{m+sd:g(m+sd,v_) for sd,sg in(('L',1),('R',-1)) for m,v_ in(('h',list(x.CM@__import__('mathutils').Vector((sg*.24,-.03,.71)))),('e',(sg*.8,1,-.5)),('f',(sg*.10,0,0,0,sg*12)),('k',(0,0,0)))})
        os.makedirs(A.dump,exist_ok=True); json.dump(D,open(f'{A.dump}/d_{n:02d}.json','w')); continue
    if A.save:
        for f in range(a,b+1): s.frame_set(f); S.update(f,True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(A.save.replace('%',f'{n:02d}')),compress=True); 
        if not A.out: continue
    if A.tracks or A.out:
        for f in range(a,b+1): S.update(f)
        os.makedirs(A.out,exist_ok=True); json.dump({'n':n,'pts':S.pts,'meta':S.meta},open(f'{A.out}/t_{n:02d}.json','w'))
    if A.tracks: continue
    mist(); t1=time.time()
    for f in F:
        s.frame_set(f); S.update(f); bpy.context.view_layer.update(); s.render.filepath=f'{A.out}/f_{f:04d}.png'; bpy.ops.render.render(write_still=True)
    print(f'SHOT {n} build {t1-t0:.1f}s frames {len(F)} avg {(time.time()-t1)/max(1,len(F)):.2f}s',flush=True)
