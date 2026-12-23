"""Night street: cameras + dimensions from hand-read points (scripts/street_pts.txt). python3 scripts/15_night_fit.py [shots]"""
import sys,math,numpy as np; sys.path.insert(0,'scripts'); from setfit import *
SH={k:i for i,k in enumerate('MVACKOT')}
TH=dict(br1=(0,.4),bx1=(-10,2.),by1=(2.6,1.),br2=(-.2,.4),bx2=(-10,2.),by2=(2.6,1.),br3=(-.2,.4),bx3=(-10,2.),by3=(2.6,1.),br4=(0,.4),bx4=(-9.5,2.),by4=(2.6,1.),s=(1.7,.4),so=(.22,.05),sy=(.655,.15),st=(4.53,.2),sb=(3.81,.2),no=(.30,.05),ny=(.30,.1),nt=(3.32,.2),nb=(.82,.4),po=(.95,.15),pz=(1.85,.2),py=(.40,.15),ky=(4.52,.5),kz=(.145,.02),r1=(-2.3,.6),r2=(-2.0,.6),wo=(.28,.05),wt=(3.52,.1),ay=(1.42,.2),az=(3.10,.2),sw=(.25,.12),bt=(3.51,.4),bb=(2.73,.3),bf=(.25,.12),px=(2.6,.5),pn=(-1.2,.4),pf=(1.2,.4),pt=(2.55,.4),pb=(.10,.05),w0=(.45,.4),w1=(1.45,.4),wb=(.95,.4),wz=(2.35,.4),o0=(-1.39,.4),o1=(-.61,.4),ob=(.875,.4),oz=(2.225,.4),ux=(-15.8,1.),uy=(4.2,.6),uz=(3.30,.4),tr=(2.12,.3),gz=(0,.3),cz=(.20,.05))
def point(n,t):
    g=lambda k:t[k]
    if n=='kerb': return (N,g('ky'),g('gz')+g('kz'))
    if n=='rl1': return (N,g('r1'),g('gz'))
    if n=='rl2': return (N,g('r2'),g('gz'))
    if n=='wtop': return (N,8.5-.02,g('wt'))
    if n=='awn': return (N,8.5-g('ay'),g('az'))
    if n=='sbl': return (N,8.5-g('sy'),g('sb'))
    if n=='stl': return (N,8.5-g('sy'),g('st'))
    if n=='us': return (g('ux'),g('uy'),g('uz'))
    j=n[-1] if n[-2:-1]=='@' else '1'; n=n.split('@')[0]; p=n.split('.'); al=g('br'+j); c_,s_=math.cos(al),math.sin(al); W=lambda x,y,z:(g('bx'+j)+c_*x-s_*y,g('by'+j)+s_*x+c_*y,z)   # shelter: the reference moves it between the frames, so it has its own place and turn in each of them
    if n in('fp','bp'): return W(-g('px'),g('pn') if n=='fp' else g('pf'),N)
    if p[0]=='bs': return W((-1 if p[1][0]=='l' else 1)*(g('px')+g('sw')),g('pn')-g('bf'),g('bt') if p[1][1]=='t' else g('bb'))
    if p[0] in('pn','pf'): return W(-g('px'),g(p[0]),g('pt') if p[1]=='t' else g('gz'))
    if p[0]=='rb': return W(g('px'),g('pf'),g('gz'))
    if p[0]=='wp': return W(g('w0') if p[1][0]=='l' else g('w1'),g('pf')-.03,g('wz') if p[1][1]=='t' else g('wb'))
    if p[0]=='op': return W(g('o0') if p[1][0]=='l' else g('o1'),g('pf')-.03,g('oz') if p[1][1]=='t' else g('ob'))
    if p[1] in('tc','tr'): return (-9.6-10.6*(SH[p[0]]+.5)+(g('tr') if p[1]=='tr' else 0),8.5-g('sy'),(g('st')+g('sb'))/2)
    p=n.split('.'); i=SH[p[0]]; x0=-9.6-10.6*(i+1); x1=x0+10.6; l=p[1][1:2]=='l'; s=1 if l else -1; a=x0 if l else x1; t_=len(p)>2 and p[2]=='t'
    if p[1][0]=='s': return (a+s*g('so'),8.5-g('sy'),g('st') if t_ else g('sb'))
    if p[1][0]=='n': return (a+s*g('no'),8.5-g('ny'),g('nt') if t_ else g('nb'))
    if p[1][0]=='w': return (a+s*g('wo'),8.5-.02,g('wt'))
    if p[1][0]in'cm': z=g('pz')+g('cz'); return (a+(1 if p[1][1]=='l' else -1)*g('po'),8.5-g('py'),z if p[1][0]=='c' else 2*g('gz')-z)
    if p[1][0]=='p': return (a+s*g('po'),8.5-g('py'),g('pz'))
O=load('scripts/street_pts.txt')
SIDE={25:(-20,-35),30:(-55,-65),29:(-42,-30),31:(-42,-30),32:(0,8)}
def start(n,f,v,t):
    xs=[point(k,t)[0] for k,_,_ in O[f]]; xs=[x for x in xs if not math.isnan(x)]; c=np.mean(xs); return [np.array([c-math.tan(math.radians(a))*(5.5-y),y,z,math.radians(a),0,0,-1.1]) for a in SIDE.get(n,(-25,-10,5,20)) for y in((-5,-1.5) if n not in(29,31) else (-1,2)) for z in(.5,2)]
t,C=fit(TH,point,'scripts/street_pts.txt',[int(a) for a in sys.argv[1:]] or list(range(25,33)),start,ground=lambda t:t['gz'],dims='analysis/street_dims.json',lt0=-1.13,
  extra=actor_terms({542:('rival',.61,.80),549:('rival',.68,.88),557:('rival',.607,.80),582:('hero',.49,.615),592:('hero',.565,.68),613:('hero',.475,.835),622:('hero',.507,.838)},{611:'hero',626:'hero',637:'hero',674:'rival',622:'hero',613:'hero'},lambda t:t['gz']))
# the set keeps its ground at z=0: lift the solved cameras by the fitted ground level
for n,k in C.items():
    for c in k.values(): c['eye'][2]=round(c['eye'][2]-t['gz'],4)
    json.dump(k,open(f'blend/cam/k_{n:02d}.json','w'))
import os; os.makedirs('blend/place',exist_ok=True)
def q(j,f,n,k):   # pushed away from the camera by k and enlarged by the same: same picture, but the rival stands in front of the back panel
    e=np.array(C[n][str(f)]['eye']); p=e+(np.array([t['bx'+j],t['by'+j],0])-e)*k; return [round(float(v),4) for v in p]+[round(math.cos(t['br'+j]/2),5),0,0,round(math.sin(t['br'+j]/2),5)]
json.dump({'busstop':dict(keys={'542':q('1',542,25,1.12),'549':q('2',549,25,1.12),'557':q('3',557,25,1.12)},scale=1.12)},open('blend/place/p25.json','w')); json.dump({'busstop':dict(keys={'674':q('4',674,32,1.25)},scale=1.25)},open('blend/place/p32.json','w'))
