"""Skeletons for close-ups where the automatic box failed: box given by hand in frame fractions, moved over time.
python3 scripts/08d_box.py shot actor f:x0,y0,x1,y1 [f:...]"""
import sys,json; n,a=int(sys.argv[1]),sys.argv[2]; B={int(z.split(':')[0]):list(map(float,z.split(':')[1].split(','))) for z in sys.argv[3:]}; sys.argv=[sys.argv[0],'render/dump']
import importlib.util,cv2,numpy as np
sp=importlib.util.spec_from_file_location('pose','scripts/08_pose.py'); P=importlib.util.module_from_spec(sp); sp.loader.exec_module(P)
fn=f'{P.OUT}/p_{n:02d}.json'; d=json.load(open(fn)); s,e=json.load(open('blend/shots.json'))[n-1]; X=sorted(B); c=[]
for f in range(s,e+1):
    b=[np.interp(f,X,[B[x][i] for x in X])*(1920,1080)[i%2] for i in range(4)]; k,q=P.run(cv2.imread(f'frames/f_{f:04d}.png'),[b])[0]; d.setdefault(a,{})[str(f)]=[[round(float(u),1),round(float(v),1),round(float(w),3)] for (u,v),w in zip(k,q)]; c.append(q[5:].mean())
json.dump(d,open(fn,'w')); print(n,a,'mean confidence %.2f'%np.mean(c))
import os; q=f'{P.OUT}/q_{n:02d}.json'
if os.path.exists(q): z=json.load(open(q)); z.pop(a,None); json.dump(z,open(q,'w'))
