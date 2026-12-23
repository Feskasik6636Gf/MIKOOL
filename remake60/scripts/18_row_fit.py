"""Shot 37: fixed level camera behind the free row, its height and tilt per frame, solved from the seven heads, the bolts and the end of the deck (row units). python3 scripts/18_row_fit.py"""
import sys,math,numpy as np; sys.path.insert(0,'scripts'); from scipy.optimize import least_squares; from setfit import axes
W=6.4; HD={784:{4:(.315,-.01),3:(.372,.035),2:(.457,.07),1:(.522,.112),0:(.572,.153)},797:{6:(-.02,.14),5:(.133,.195),4:(.264,.245),3:(.332,.296),2:(.418,.312),1:(.493,.34),0:(.545,.373)}}
RD={784:{0:.0285,1:.031},797:{0:.0275,2:.0355,5:.0485}}; DT={784:[(.12,.29),(.235,.32),(.325,.34),(.40,.36)],797:[(.043,.70),(.165,.692),(.265,.688),(.347,.686)]}; EN={784:(.047,.25)}
K=1.1; OX,OY=1.25,4.8
def wp(q,i,P):   # row point -> world: height q[8+i], tilt about Y q[10+i]
    a=q[10+i]; x,y,z=P; return np.array((OX+K*(x*math.cos(a)+z*math.sin(a)),OY+K*y,q[8+i]+K*(-x*math.sin(a)+z*math.cos(a))))
def pr(q,i,P): t=math.exp(q[0]); d,r,u=axes(q[12+i],q[7],0); w=wp(q,i,P)-q[4:7]; z=max(w@d,.1); return .5+(w@r)/z/(2*t)*9/16,.5-(w@u)/z/(2*t),z
hx=lambda k:(-W/2+W*(k+.5)/7,-.02,1.40)
def fun(q):
    o=[.05*(q[0]+1.1),.02*(q[3]-1.04),.03*q[10],.03*q[11],.03*q[7],.1*(q[12]-q[13]),.02*(q[6]-1.7)]
    for i,(x,y,h) in enumerate(((.575,.945,.62),(.58,.838,0))):   # the hero stands on the floor, 2.12 m tall
        d,r,u=axes(q[12+i],q[7],0); t=math.exp(q[0]); g=(d-u*((y-.5)*2*t))[2]; D=q[6]/max(-g,.02)
        o.append(.15*math.log(D*(2*t)*.62/2.12))
    for i,f in enumerate((784,797)):
        for k,(x,y) in HD[f].items(): a=pr(q,i,hx(k)); o+=[(a[0]-x)*.6,(a[1]-y)*.4]
        for k,r in RD[f].items(): o.append((.29*K/(2*pr(q,i,hx(k))[2]*math.exp(q[0]))*9/16-r)*1.5)
        for j,(x,y) in enumerate(DT[f]): a=pr(q,i,(q[1]-q[2]*j,q[3],-.10)); o+=[(a[0]-x)*1.8,a[1]-y]
        if f in EN: a=pr(q,i,(3.23,q[3],.04)); o+=[(a[0]-EN[f][0])*1.8,a[1]-EN[f][1]]
    return np.array(o)
q=least_squares(fun,[-1.24,2.84,.675,1.07,7.2,10.9,1.65,.02,2.13,.78,0,0,math.radians(233),math.radians(233)],loss='soft_l1',f_scale=.02,max_nfev=800).x; t=math.exp(q[0])
print('eye',np.round(q[4:7],3),'el',round(math.degrees(q[7]),2),'fov',round(2*math.degrees(math.atan(t)),1),'dots x0 step y',np.round(q[1:4],3))
for i,f in enumerate((784,797)):
    print(f,'az',round(math.degrees(q[12+i]),2),'deck z',round(q[8+i],3),'tilt',round(math.degrees(q[10+i]),2),'end',np.round(pr(q,i,(-3.23,q[3],.04)),3)); print('  heads',[tuple(np.round(np.array(pr(q,i,hx(k))[:2])-p,3).tolist()) for k,p in HD[f].items()]); print('  dots',[tuple(np.round(np.array(pr(q,i,(q[1]-q[2]*j,q[3],-.10))[:2])-p,3).tolist()) for j,p in enumerate(DT[f])])
for i,x,y in((0,.575,.945),(1,.58,.838)): d,r,u=axes(q[12+i],q[7],0); ray=d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); s=-q[6]/ray[2]; print('hero foot',np.round(q[4:7]+ray*s,2),'depth',round(s,2))
