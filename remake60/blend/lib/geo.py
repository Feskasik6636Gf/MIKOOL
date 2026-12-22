"""Small mesh kit: every builder returns (verts, faces, weights) lists in rest pose, `Part` collects them into one mesh."""
import bpy, math
from mathutils import Vector, Matrix
class Part:
    def __init__(s): s.v=[];s.f=[];s.m=[];s.w=[];s.mats=[];s.sm=[]
    def add(s,v,f,mat,w,smooth=True):
        """w: bone name | list of {bone:weight} per vertex"""
        o=len(s.v); s.v+=[tuple(p) for p in v]; s.f+=[[i+o for i in q] for q in f]
        if mat not in s.mats: s.mats.append(mat)
        s.m+=[s.mats.index(mat)]*len(f); s.sm+=[smooth]*len(f); s.w+=[{w:1.0}]*len(v) if isinstance(w,str) else list(w)
    def build(s,name,arm=None,col=None,recalc=True):
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); 
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set('material_index',s.m); me.polygons.foreach_set('use_smooth',s.sm); me.update()
        ob=bpy.data.objects.new(name,me); (col or bpy.context.scene.collection).objects.link(ob)
        if recalc:
            import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
        if arm:
            G={}
            for i,w in enumerate(s.w):
                for b,x in w.items():
                    if x>0: G.setdefault((b,round(x,3)),[]).append(i)
            for (b,x),ids in G.items(): (ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)).add(ids,x,'REPLACE')
            md=ob.modifiers.new('arm','ARMATURE'); md.object=arm; ob.parent=arm
        return ob
def loft(rings,cap=True):
    n=len(rings[0]); v=[p for r in rings for p in r]; f=[]
    for i in range(len(rings)-1):
        for j in range(n): f.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    if cap: f.append(list(range(n))[::-1]); f.append([(len(rings)-1)*n+j for j in range(n)])
    return v,f
def sring(c,a,b,ax,ay,n=24,e=1.0):
    """superellipse ring, e<1 squarer"""
    out=[]
    for j in range(n):
        t=2*math.pi*j/n; ct,st=math.cos(t),math.sin(t)
        out.append(Vector(c)+Vector(ax)*(a*math.copysign(abs(ct)**e,ct))+Vector(ay)*(b*math.copysign(abs(st)**e,st)))
    return out
def tube(P,Q,prof,n=16,up=(0,0,1),e=1.0,flat=1.0):
    """prof: [(t,r)] along P→Q"""
    P,Q=Vector(P),Vector(Q); d=(Q-P); y=d.normalized(); u=Vector(up)
    if abs(u.dot(y))>.95: u=Vector((0,1,0))
    a=y.cross(u).normalized(); b=a.cross(y)
    return [sring(P+d*t,r,r*flat,a,b,n,e) for t,r in prof]
def round_prof(L,r,k=4,r1=None):
    """capsule-like profile in relative t for length L"""
    r1=r1 or r; pr=[]
    for i in range(k+1):
        a=math.pi/2*i/k; pr.append(((r*(1-math.cos(a)))/L if L else 0,max(r*math.sin(a),r*.03)))
    for i in range(k+1):
        a=math.pi/2*(1-i/k); pr.append((1-(r1*(1-math.cos(a)))/L,max(r1*math.sin(a),r1*.03)))
    return pr
def sellipsoid(c,r,e1=.9,e2=.9,nu=32,nv=18):
    v=[];f=[]; s=lambda x,e: math.copysign(abs(x)**e,x)
    for i in range(1,nv):
        p=-math.pi/2+math.pi*i/nv
        for j in range(nu):
            t=2*math.pi*j/nu; v.append((c[0]+r[0]*s(math.cos(p),e1)*s(math.cos(t),e2),c[1]+r[1]*s(math.cos(p),e1)*s(math.sin(t),e2),c[2]+r[2]*s(math.sin(p),e1)))
    for i in range(nv-2):
        for j in range(nu): f.append([i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j])
    v+= [(c[0],c[1],c[2]-r[2]),(c[0],c[1],c[2]+r[2])]; a,b=len(v)-2,len(v)-1
    for j in range(nu): f.append([a,(j+1)%nu,j]); f.append([b,(nv-2)*nu+j,(nv-2)*nu+(j+1)%nu])
    return v,f
def box(c,s,rot=None,bev=0):
    x,y,z=[k/2 for k in s]; R=rot or Matrix.Identity(3); C=Vector(c)
    if not bev:
        v=[C+R@Vector((a*x,b*y,d*z)) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
        return v,[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
    bev=min(bev,x,y,z); V=[];F=[]   # chamfered box
    idx={}
    for a in(-1,1):
        for b in(-1,1):
            for d in(-1,1):
                for k,p in enumerate(((a*x,b*(y-bev),d*(z-bev)),(a*(x-bev),b*y,d*(z-bev)),(a*(x-bev),b*(y-bev),d*z))): idx[(a,b,d,k)]=len(V); V.append(C+R@Vector(p))
                F.append([idx[(a,b,d,0)],idx[(a,b,d,1)],idx[(a,b,d,2)]])
    for q in(-1,1):
        F.append([idx[(q,b,d,0)] for b,d in((-1,-1),(1,-1),(1,1),(-1,1))]); F.append([idx[(a,q,d,1)] for a,d in((-1,-1),(1,-1),(1,1),(-1,1))]); F.append([idx[(a,b,q,2)] for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
        for p in(-1,1):
            F.append([idx[(q,p,-1,0)],idx[(q,p,1,0)],idx[(q,p,1,1)],idx[(q,p,-1,1)]]); F.append([idx[(q,-1,p,0)],idx[(q,1,p,0)],idx[(q,1,p,2)],idx[(q,-1,p,2)]]); F.append([idx[(-1,q,p,1)],idx[(1,q,p,1)],idx[(1,q,p,2)],idx[(-1,q,p,2)]])
    return V,F
def ribbon(S,path,w,off=.0035):
    """S(u,v)->(point,normal); path in (u,v); w width"""
    pts=[S(*p) for p in path]; v=[];f=[]
    for i,(p,n) in enumerate(pts):
        q=pts[min(i+1,len(pts)-1)][0]-pts[max(i-1,0)][0]; s=q.normalized().cross(n).normalized()
        tp=min(1,.35+1.3*min(i,len(pts)-1-i)/max(1,(len(pts)-1)/2)); 
        v+=[p+n*off+s*w*tp/2,p+n*off-s*w*tp/2]
        if i: f.append([2*i-2,2*i-1,2*i+1,2*i])
    return v,f
