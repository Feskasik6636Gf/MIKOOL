"""half.py RAW_DIR OUT : half-size copy of raw frames, for quick calibration"""
import sys,os,glob,cv2,shutil
from multiprocessing import Pool
D,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True)
def one(p):
    o=f'{O}/{os.path.basename(p)}'
    if os.path.exists(o): return
    if not p.endswith('.png'): shutil.copy(p,o); return
    i=cv2.imread(p,-1); cv2.imwrite(o,cv2.resize(i,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA if os.path.basename(p)[0]=='f' else cv2.INTER_NEAREST))
if __name__=='__main__':
    with Pool(4) as p: p.map(one,[q for q in glob.glob(D+'/*') if os.path.isfile(q)])
