"""Body key points of every character in every reference frame (local only -> analysis/pose/p_NN.json).
python3 scripts/08_pose.py DUMP_DIR shots...   (DUMP_DIR: render.py --dump, gives the boxes and names)"""
import sys,json,os,cv2,numpy as np,torch
from transformers import VitPoseForPoseEstimation, AutoProcessor
torch.set_num_threads(int(os.environ.get('TH','1'))); N='usyd-community/vitpose-plus-base'; D=sys.argv[1]; REF=os.environ.get('REF','frames'); OUT=os.environ.get('OUT','analysis/pose'); os.makedirs(OUT,exist_ok=True)
pr=AutoProcessor.from_pretrained(N); md=VitPoseForPoseEstimation.from_pretrained(N).eval()
SKIP=('fan',)
def joints(a,q):
    """rough 3-D points of the rig for the first box"""
    J=a['J']; W=np.array(q['W']); h=np.array(q['hip']); P=[np.array([0,0,z])+h for z in(J['hipz'],1.2,J['headz']+.28)]+[np.array([g*.24,0,J['headz']])+h for g in(1,-1)]+[np.array(q[k][:3]) for k in('hL','hR','fL','fR')]
    return [(W@np.append(p,1))[:3] for p in P]
def proj(c,p,W=1920,H=1080):
    e,d,r,u=[np.array(v) for v in c[:4]]; q=p-e; z=q@d; h=2*max(z,.05)*np.tan(np.radians(c[4])/2); return (.5+q@r/(h*W/H))*W,(.5-q@u/h)*H
def run(im,boxes):
    B=[[b[0],b[1],b[2]-b[0],b[3]-b[1]] for b in boxes]; i=pr(cv2.cvtColor(im,cv2.COLOR_BGR2RGB),boxes=[B],return_tensors='pt')
    with torch.no_grad(): o=md(**i,dataset_index=torch.zeros(len(B),dtype=torch.long))
    return [(r['keypoints'].numpy(),r['scores'].numpy()) for r in pr.post_process_pose_estimation(o,boxes=[B])[0]]
def grow(b,m,W=1920,H=1080):
    w,h=b[2]-b[0],b[3]-b[1]; w,h=max(w,h*.35,40),max(h,w*.35,40); cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2; return [max(0,cx-w*(.5+m)),max(0,cy-h*(.5+m)),min(W,cx+w*(.5+m)),min(H,cy+h*(.5+m))]
for n in sys.argv[2:]:
    n=int(n); d=json.load(open(f'{D}/d_{n:02d}.json')); names=[a for a in d['act'] if not a.startswith(SKIP)]; out={a:{} for a in names}
    for f in d['cam']:
        im=cv2.imread(f'{REF}/f_{int(f):04d}.png')
        if im is None: continue
        H,W=im.shape[:2]
        if W!=1920: im=cv2.resize(im,(1920,1080))
        na=[a for a in names if f in d['act'][a]['fr']]; bx=[]
        for a in na:
            p=np.array([proj(d['cam'][f],q) for q in joints(d['act'][a],d['act'][a]['fr'][f])]); b=[*p.min(0),*p.max(0)]; bx.append(grow(b,.16))
        ok=[i for i,b in enumerate(bx) if b[2]-b[0]>24 and b[3]-b[1]>24]
        if not ok: continue
        r=run(im,[bx[i] for i in ok]); b2=[]
        for k,s in r: g=s>.4; q=k[g] if g.sum()>=5 else None; b2.append(grow([*q.min(0),*q.max(0)],.17) if q is not None else None)
        go=[j for j,b in enumerate(b2) if b and b[2]-b[0]>24 and b[3]-b[1]>24]
        if go:
            r2=run(im,[b2[j] for j in go])
            for j,x in zip(go,r2):
                if x[1][5:].mean()>=r[j][1][5:].mean()-.03: r[j]=x
        for i,(k,s) in zip(ok,r): out[na[i]][f]=[[round(float(x),1),round(float(y),1),round(float(c),3)] for (x,y),c in zip(k,s)]
    json.dump(out,open(f'{OUT}/p_{n:02d}.json','w')); print(n,{a:len(v) for a,v in out.items()},flush=True)
