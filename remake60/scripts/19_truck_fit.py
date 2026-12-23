"""Shots 52-54, 65 and 73: cameras solved from points of the bread truck itself (truck space: front -Y, floor z 0), then moved into the street. python3 scripts/19_truck_fit.py"""
import sys,json,math,numpy as np; sys.path.insert(0,'scripts'); from scipy.optimize import least_squares; from setfit import resid,ST
G=dict(hlR=(-.905,-2.64,1.18),hlL=(.905,-2.64,1.18),plate=(0,-2.78,.58),badge=(0,-2.68,1.33),stR=(-1.14,-2.57,1.56),stL=(1.14,-2.57,1.56),fhub=(-1.18,-1.60,.43),rhub=(-1.18,2.05,.43),fhubL=(1.18,-1.60,.43),boxft=(-1.21,-1.02,3.05),boxrt=(-1.21,3.08,3.05),boxrb=(-1.21,3.08,.99),wheel=(.5,-1.93,1.93),seR=(-.52,-1.30,2.45),seL=(.52,-1.30,2.45),tyT=(-1.18,-1.60,.86),tyB=(-1.18,-1.60,0),tyF=(-1.18,-2.03,.43),tyK=(-1.18,-1.17,.43),mirR=(-1.31,-2.6,2.05),mirL=(1.31,-2.6,2.05),**{f'l{k}':(-.8+.4*k,-2.40,2.99) for k in range(5)})
O={1130:'fhub .447 .615 rhub .325 .59 boxft .398 .262 boxrt .293 .318 boxrb .297 .535 hlR .51 .52 hlL .622 .512 plate .575 .60 badge .57 .50',
1152:'fhub .405 .625 rhub .19 .605 boxft .343 .105 boxrt .152 .20 boxrb .155 .52 hlR .52 .48 hlL .645 .475 plate .605 .615 badge .597 .46',
1160:'hlR .355 .685 hlL .675 .71 badge .525 .655 plate .52 .895 l0 .368 .12 l1 .445 .133 l2 .523 .15 l3 .602 .163 l4 .673 .175 stR .318 .56 stL .715 .60',
1180:'stR .012 .87 stL .90 .87 wheel .623 .51 seR .315 .265 seL .58 .285 mirL .945 .47 badge .475 .995',
1192:'fhub .53 .465 rhub .165 .53 tyT .53 .215 tyB .54 .735',
1204:'fhub .572 .425 tyT .575 .10 tyB .58 .835 tyK .385 .45 tyF .795 .42'}
TX=-1.66; YK={52:({1123:33.0,1156:24.0}),53:({1157:44,1186:30}),54:({1187:26,1205:17})}
def obs(s): w=s.split(); return [(G[w[i]],float(w[i+1]),float(w[i+2])) for i in range(0,len(w),3)]
C={}
for f,s in O.items():
    n=next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b); ob=obs(s); b=None
    for az in((35,60) if n in(52,54) else (0,12)):
        for D in(2.5,6,12):
            for h in(.6,1.6):
                a=math.radians(az); x0=[-D*math.sin(a),-2-D*math.cos(a),h,a,0,0,-1.0]; q=least_squares(lambda v:np.concatenate([resid(v,ob),[.03*(v[6]+1.05),.02*v[5],.05*max(0,.12-v[2])]]),x0,loss='soft_l1',f_scale=.02,max_nfev=300)
                if b is None or q.cost<b.cost: b=q
    v=b.x; r=np.hypot(*(resid(v,ob).reshape(-1,2)*1080).T); K=YK[n]; (a,ya),(z,yz)=sorted(K.items()); Y=ya+(yz-ya)*(f-a)/(z-a)
    print(n,f,'px',round(r.mean(),1),'worst',s.split()[3*int(r.argmax())],round(r.max()),'eye',np.round(v[:3],2),'az el ro',np.round(np.degrees(v[3:6]),1),'fov',round(2*math.degrees(math.atan(math.exp(v[6]))),1))
    C.setdefault(n,{})[f]=dict(eye=[round(float(v[0]+TX),4),round(float(v[1]+Y),4),round(float(v[2]),4)],az=round(float(v[3]),5),el=round(float(v[4]),5),ro=round(float(v[5]),5),lt=round(float(v[6]),5))
for n,k in C.items(): json.dump({str(f):v for f,v in k.items()},open(f'blend/cam/k_{n}.json','w'))
