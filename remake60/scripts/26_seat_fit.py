"""Shots 34 and 38: camera in the space of the free row, solved from heads, hips, seats, the yellow edge and its bolts. python3 scripts/26_seat_fit.py [write]"""
import sys,math,json,numpy as np; sys.path.insert(0,'scripts'); from scipy.optimize import least_squares; from setfit import axes
W=6.4; X=lambda k:-W/2+W*(k+.5)/7; H={3:.55,4:-.18}; A=16/9
D={38:{806:dict(h={2:(.165,.41),3:(.382,.43),4:(.522,.395),5:(.765,.378),6:(.985,.395)},hip={2:.715,3:.715,4:.715,5:.715},r={2:.108,3:.111,4:.115,5:.120},gap={2.5:.303,3.5:.466,4.5:.652},top=(.25,.435),bot=(.25,.835)),
           812:dict(h={2:(.152,.395),3:(.38,.405),4:(.52,.375),5:(.775,.36)},hip={2:.72,3:.72,4:.72,5:.715},r={2:.113,3:.117,4:.117,5:.124},gap={2.5:.29,3.5:.468,4.5:.652},top=(.25,.43),bot=(.25,.835))},
   34:{728:dict(h={2:(.262,.405),3:(.485,.44),4:(.602,.41),5:(.767,.415),6:(.885,.41)},hip={2:.725,3:.69,4:.68,5:.655,6:.635},r={2:.122,3:.102,4:.093,5:.0905,6:.089},edge=[(.70,.971),(1.,.875)],bolt=[(.78,.99),(.88,.967),(.968,.945)]),
       735:dict(h={2:(.20,.435),3:(.452,.44),4:(.573,.385),5:(.757,.37),6:(.89,.37)},hip={2:.755,3:.695,4:.66,5:.61,6:.575},r={2:.126,3:.113,4:.102,5:.098,6:.089},edge=[(.70,.98),(1.,.845)],bolt=[(.968,.935)])}}
def pj(v,p): d,r,u=map(np.array,axes(*v[3:6])); q=np.array(p,float)-v[:3]; t=math.exp(v[6]); z=max(q@d,.05); return .5+(q@r)/(z*2*t*A),.5-(q@u)/(z*2*t),z
def fan(v,x,h):   # drawing: origin at the hip, moved towards the camera, h head radii above and s radii to the side
    B=np.array((x,-.02,.53)); n=v[:3]-B; L=np.linalg.norm(n); n/=L; up=np.array((0,0,1.)); u=up-n*(up@n); u/=np.linalg.norm(u); rt=np.cross(u,n); pu=min(.75,L*.25); k=.29*(L-pu)/L; return B+n*pu+(rt*h[0]+u*h[1])*k,k
def fun(q,S,rep=False):
    lt=q[0]; o=[.02*(lt+1.05)]; e={}
    for i,(f,d) in enumerate(S.items()):
        v=np.append(q[1+7*i:7+7*i],lt); g=lambda n,*w:(o.extend(w),e.__setitem__((f,n),np.round(w,3)))
        for k,(x,y) in d['h'].items(): p,s=fan(v,X(k),(H.get(k,0),3.0)); a=pj(v,p); g(f'h{k}',(a[0]-x)*A,a[1]-y); k in d['r'] and g(f'r{k}',(s/(a[2]*2*math.exp(lt))-d['r'][k])*1.5)
        for k,y in d['hip'].items(): a=pj(v,fan(v,X(k),(0,0))[0]); g(f'p{k}',.7*(a[1]-y))
        for k,x in d.get('gap',{}).items(): a=pj(v,(-W/2+W*(k+.5)/7,.62,.9)); g(f'g{k}',(a[0]-x)*A)
        for n,P in(('top',(X(2)+.40,.62,1.33)),('bot',(X(2)+.40,-.13,.38))):
            if n in d: a=pj(v,P); g(n,.8*(a[1]-d[n][1]))
        for x,y in d.get('edge',()): a,b=pj(v,(1.,-.79,.05)),pj(v,(3.2,-.79,.05)); g(f'e{x}',(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]+1e-6))-y)
        for j,(x,y) in enumerate(d.get('bolt',())): a=pj(v,(-W/2+W*(q[7+7*i]+j+.5)/12,-.785,-.055)); g(f'b{j}',(a[0]-x)*A,a[1]-y)
        o.append(.02*v[5])
    return e if rep else np.array(o)
import os
for n,S in D.items():
    for b0 in range(6,11) if n==34 else (0,):
        q0=[-1.05]+[w for f in S for w in((0,-5,1.6,.0 if n==38 else .5,.08,0,b0) )]; s=least_squares(fun,q0,args=(S,),loss='soft_l1',f_scale=.015,max_nfev=400); print(n,b0,round(s.cost,6),'fov',round(2*math.degrees(math.atan(math.exp(s.x[0]))),1),[s.x[1+7*i:7+7*i].round(3).tolist() for i in range(len(S))])
        if 'v' in sys.argv: print({k:v.tolist() for k,v in fun(s.x,S,True).items()})
