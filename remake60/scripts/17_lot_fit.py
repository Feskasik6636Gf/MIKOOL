"""Parking lot with the three walls: cameras of shots 22-24 + places of cars and walls. python3 scripts/17_lot_fit.py [shots]"""
import sys,math,json,numpy as np; sys.path.insert(0,'scripts'); from setfit import *
SD=json.load(open('analysis/street_dims.json')); S=SD['s']
TH=dict(S=(-6.9, 0.4),D=(-3.9, 0.4),Y=(-0.8, 0.4),B=(2.2, 0.4),G=(5.2, 0.4),R=(8.9, 0.5),cl=(0.87, 0.05),lz=(0.88, 0.1),pz=(0.7, 0.1),cy=(6.0, 0.4),w0=(13.6, 0.8),w1=(6.6, 0.6),w2=(3.4, 0.6),wf=(0.36, 0.3),zt=(2.04, 0.2),zb=(1.5, 0.2),ex=(15.1, 0.8),ey=(10.0, 0.8),es=(1.02, 0.1),ez=(2.05, 0.2),dy=(3.0, 1.0),dx=(12.6, 1.0),dp=(3.0, 0.4),dl=(2.2, 0.3),**{'y'+k:(0,.5) for k in 'DBGR'})
ROW=(18.2,4.1,2.77)   # front edge of the free row at rest
def point(n,t):
    if n in('rl1','rl2'): return (N,SD['r'+n[2]],0)
    if n[0]=='d' and n[-1] in 'se' and len(n)==3: return (t['dx']+int(n[1])*t['dp']+(t['dl'] if n[2]=='e' else 0),t['dy'],0)
    if n[:2]=='e:': return (t['ex']+float(n[2:])*t['es'],t['ey'],t['ez'])
    if n[-2:]=='@4':
        al=SD['br4']; x,z=SD[('w' if n[0]=='w' else 'o')+('0' if n[3]=='l' else '1')],SD[('w' if n[0]=='w' else 'o')+('z' if n[4]=='t' else 'b')]-SD['gz']; y=SD['pf']-.03; return (SD['bx4']+math.cos(al)*x-math.sin(al)*y,SD['by4']+math.sin(al)*x+math.cos(al)*y,z)
    a,b=n.split('.')
    if a[0]=='r': k=int(a[1]); return (ROW[0]+(3.52 if b=='r' else -3.52),ROW[1]+1.485*k,ROW[2]+.79*k)
    if b in('tl','tr'): return (t[a]+(.925 if b=='tr' else -.925),t['cy']+t.get('y'+a,0)+.94,1.74)
    if n in('w0.rt','w0.rb'): return (t['w0']+.31,N,t['z'+n[-1]])
    if a[0]=='w': return (t[a],N if b[0]=='f' else t['wf'],0 if b=='ng' else N if b=='n' else t['z'+b[1]])
    return (t[a]+dict(l=-1,r=1,p=0)[b]*t['cl'],t['cy']+t.get('y'+a,0),t['pz'] if b=='p' else t['lz'])
O=load('scripts/lot_pts.txt'); W32=json.load(open('blend/cam/k_32.json'))
def start(n,f,v,t):
    if n==33: return [np.array([18+x,y,z,math.radians(a),math.radians(el),0,-.95]) for x in(0,4,8) for y in(-3,0) for z in(6,9) for a in(-50,-25) for el in(35,)]
    if n==39: return [np.array([x,y,1.4,math.radians(a),0,0,-.8]) for x in(3,8,12) for y in(-6,-2) for a in(25,45,60)]
    if n==35: return [np.array([x,y,1.8,math.radians(-10),math.radians(-14),0,-1.1]) for x in(5,8) for y in(-7,-5)]
    X=[point(k,t)[0] for k,_,_ in O[f]]; X=[x for x in X if not math.isnan(x)]; c=np.mean(X) if X else 9
    if n==22: return [np.array([c+dx,y,z,math.radians(a),0,0,-1.1]) for dx in(3,6) for y in(-3,0) for z in(1.2,) for a in(-60,-40)]
    if n==32 and f>699: return [np.array([x,y,z,math.radians(a),math.radians(el),0,-1.13]) for x in(17,20) for y in(-6,-3) for z in(2.2,) for a in(-10,0,10) for el in(-2,)]
    if n==32 and f>690: return [np.array([x,y,z,math.radians(a),0,0,-1.13]) for x in(4,9,13) for y in(-8,-4) for z in(2.2,) for a in(5,20,35)]
    return [np.array([c-math.tan(math.radians(a))*(4.9-y),y,z,math.radians(a),0,0,l]) for a in(-15,5,20,35) for y in((-6,-3) if n<32 else (-9,-4)) for z in(1.,1.8) for l in(-1.1,)]
CT={482:('rival',.70,.97),493:('rival',.505,.81),498:('rival',.598,.748),509:('rival',.62,.775),520:('rival',.658,.943),680:('rival',.42,.79),697:('rival',.45,.845),700:('rival',.492,.89),707:('rival',.483,.905),713:('rival',.487,.90),754:('hero',.468,.834),765:('hero',.469,.80),775:('hero',.466,.858),824:('hero',.455,.79),834:('hero',.555-.09,.825)}
part=sys.argv[1]; ex=actor_terms(CT,{},lambda t:0,name=None,s=S)
if part=='lot': t,C=fit({k:v for k,v in TH.items() if k[0]!='e' and k not in('dy','dx','dp','dl')},point,'scripts/lot_pts.txt',[22,23,24,32,35,36],start,dims='analysis/lot_dims.json',lt0=-1.13,extra=ex,keep=lambda f:f<690 or 745<f<800)
elif part=='stand':   # the close frames give the dimensions of the stand
    L=json.load(open('analysis/lot_dims.json')); T2={k:v for k,v in TH.items() if k[0]=='e' or k in('dy','dx','dp','dl')}; T2.update({k:(L[k],.1) for k in('w0','zt','zb')}); t,C=fit(T2,point,'scripts/lot_pts.txt',[32],start,dims='analysis/stand_dims.json',lt0=-1.13,extra=ex,keep=lambda f:697<=f<=713)
elif part=='more':   # shots from above, under the flying row, running to the arena
    L=json.load(open('analysis/lot_dims.json')); L.update(json.load(open('analysis/stand_dims.json'))); D={k:(v,.002) for k,v in L.items()}
    fit(D,point,'scripts/lot_pts.txt',[33],start,lt0=-.95,extra=ex); O5={**json.load(open('blend/cam/k_35.json'))}; t,C5=fit(D,point,'scripts/lot_pts.txt',[35],start,lt0=-1.13,extra=ex,keep=lambda f:f==742); O5.update(C5[35]); json.dump(dict(sorted(O5.items())),open('blend/cam/k_35.json','w')); t,C=fit(D,point,'scripts/lot_pts.txt',[39],start,lt0=-.8,extra=ex)
else:   # the flight to the stand, everything else is known
    L=json.load(open('analysis/lot_dims.json')); L.update(json.load(open('analysis/stand_dims.json'))); t,C=fit({k:(v,.002) for k,v in L.items()},point,'scripts/lot_pts.txt',[32],start,lt0=-1.13,extra=ex,keep=lambda f:690<f<700)
if 32 in C: q=dict(W32); q.update(C[32]); json.dump(dict(sorted(q.items(),key=lambda a:int(a[0]))),open('blend/cam/k_32.json','w'))
