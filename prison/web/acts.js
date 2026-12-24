// Pose library. Every number is written for the hero (shoulder 1.13 m); act() in film.js rescales it to whoever plays it. +z is where the figure looks, its left is +x.
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+((b[i]??v)-v)*k):a+(b-a)*k;
export const E={lin:x=>x,in:x=>x*x*x,out:x=>1-(1-x)**3,io:x=>x*x*(3-2*x),back:x=>1+2.2*(x-1)**3+1.2*(x-1)**2,hold:x=>x<1?0:1,q:x=>x*x};
export const K=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]);return mix(k[i-1][1],k[i][1],E[k[i][2]||'io'](u));}return k[k.length-1][1];};
export const REST={fing:[.35,.42,.48,.55],fk:[1,1,.7],thumb:[.05,.2,.2,0]},GRIP={fing:[1.15,1.2,1.25,1.3],fk:[1,1.1,.8],thumb:[.45,.6,.5,.3]},OPEN={fing:[.10,.08,.1,.16],fk:[1,1,.7],thumb:[-.15,.05,.05,0]},POINT={fing:[.05,1.4,1.45,1.5],fk:[1,1.1,.8],thumb:[.5,.6,.6,.4]},FIST={fing:[1.45,1.5,1.5,1.5],fk:[1,1.12,.75],thumb:[.55,.75,.75,.55]};
const S=(f)=>({armL:f(1),armR:f(-1)});
const one=(s,a)=>({['arm'+s]:a});export const X=s=>s==='L'?1:-1;
/** a hand somewhere: hand('R',[x,y,z],along,palm,fingers) in body space; at('R',[world]) for a point of the world */
export const hand=(s,p,along=[0,.1,1],palm=[-X(s),0,0],f=REST,pole)=>one(s,{p,along,palm,...f,...(pole?{pole}:{})});
export const at=(s,wp,along,palm,f=GRIP,pole)=>one(s,{wp,along:along||[0,.1,1],palm:palm||[-X(s),0,0],...f,...(pole?{pole}:{})});
export const hang=x=>({p:[x*.265,.665,.05],along:[x*.05,-1,.18],palm:[-x,0,.1],pole:[x*.35,-.2,-1],...REST});
export const stand={hips:[0,0,0],hipsR:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0],...S(hang),footL:{p:[.105,.07,0],yaw:.22,pitch:0},footR:{p:[-.105,.07,0],yaw:-.22,pitch:0}};
export const guard=(t=0,b=1)=>({hips:[0,-.055+.018*b*Math.sin(t*9),0],chest:[.10,-.12,0],head:[.02,.08,0],armL:{p:[.12,1.19,.31],along:[-.1,.75,.6],palm:[-.9,-.1,-.3],pole:[.5,-1,-.1],...FIST},armR:{p:[-.13,1.13,.24],along:[.1,.8,.5],palm:[.9,-.1,-.3],pole:[-.5,-1,-.1],...FIST},footL:{p:[.11,.07,.17],yaw:.15},footR:{p:[-.12,.07,-.17],yaw:-.6}});
export const wind=(s='R')=>{const x=X(s);return{...guard(0,0),chest:[.05,x*.75,0],spine:[0,x*.25,0],hips:[0,-.09,-.05],['arm'+s]:{p:[x*.36,1.12,-.12],along:[x*.1,.2,1],palm:[-x,0,0],pole:[x,-.2,-.6],...FIST}};};
export const punch=(s='R',y=1.16)=>{const x=X(s);return{...guard(0,0),chest:[.10,-x*.65,0],spine:[.10,-x*.25,0],hips:[0,-.08,.10],['arm'+s]:{p:[x*.10,y,.48],along:[0,0,1],palm:[0,-1,0],pole:[x*.6,-1,0],...FIST},['foot'+(s==='L'?'L':'R')]:{p:[x*.11,.10,-.14],yaw:-x*-.1,pitch:.6}};};
export const push={chest:[.18,0,0],spine:[.12,0,0],hips:[0,-.06,.06],...S(x=>({p:[x*.12,1.12,.46],along:[0,.85,.5],palm:[0,-.3,1],pole:[x,-.6,0],...OPEN})),footL:{p:[.11,.07,.26],yaw:.1},footR:{p:[-.11,.07,-.18],yaw:-.4,pitch:.2}};
export const cheer=(t=0,s=0)=>({hips:[0,.03*Math.abs(Math.sin(t*8+s)),0],head:[-.12,0,.05*Math.sin(t*8+s)],...S(x=>({p:[x*(.32+.02*Math.sin(t*8+s)),1.57,.06],along:[x*.2,1,0],palm:[0,0,1],pole:[x,0,-.2],...OPEN}))});
export const HIPS=S(x=>({p:[x*.225,.83,.03],along:[-x*.5,-.6,.3],palm:[-x,0,0],pole:[x,0,-.5],...REST}));
export const crossed={armL:{p:[-.09,1.02,.25],along:[-1,.12,.05],palm:[0,-.2,-1],pole:[1,-.8,0],...REST},armR:{p:[.10,.95,.27],along:[1,.1,0],palm:[0,-.2,-1],pole:[-1,-.8,0],...REST}};
export const shrug=k=>S(x=>({p:mix([x*.265,.665,.05],[x*.40,.98,.22],k),along:mix([x*.05,-1,.18],[x,.15,.4],k),palm:mix([-x,0,.1],[0,1,.1],k),pole:[x*.3,-1,-.4],...OPEN}));
export const chin=hand('R',[-.05,1.24,.27],[.2,.95,-.1],[.3,0,-1],POINT,[-.4,-1,0]);
export const lap=S(x=>({p:[x*.11,.80,.27],along:[-x*.3,-.2,1],palm:[0,-1,0],pole:[x,-.3,-.6],...REST}));
export const belly=S(x=>({p:[x*.10,.92,.22],along:[-x,.1,.2],palm:[0,0,-1],pole:[x,-.4,-.3],...REST}));
export const nose=S(x=>({p:[x*.055,1.40,.26],along:[-x*.3,1,-.1],palm:[-x*.3,0,-1],pole:[x,-.6,0],...REST}));
export const kneel={hips:[0,-.37,0],footL:{p:[.11,.07,.26],yaw:.1,pole:[.2,.3,1]},footR:{p:[-.10,.08,-.34],yaw:-.1,pitch:1.15,pole:[0,-.25,1]}};
export const squat={hips:[0,-.30,-.05],spine:[.35,0,0],chest:[.15,0,0],head:[-.35,0,0],footL:{p:[.14,.07,.08],yaw:.4},footR:{p:[-.14,.07,.08],yaw:-.4}};
/** arms and legs thrown about in the air */
export const flail=(t,s=0,k=1)=>({chest:[-.1,.2*Math.sin(t*9+s),0],head:[-.15,.1*Math.sin(t*7+s),0],armL:{p:[.42,1.28+.18*k*Math.sin(t*13+s),.10+.18*k*Math.cos(t*13+s)],along:[1,.4,.3],palm:[0,-1,.2],pole:[0,-1,-.4],...OPEN},armR:{p:[-.42,1.26+.18*k*Math.sin(t*12+s+2),.10+.18*k*Math.cos(t*12+s+2)],along:[-1,.4,.3],palm:[0,-1,.2],pole:[0,-1,-.4],...OPEN},footL:{p:[.16,.22+.12*k*Math.sin(t*11+s),.18+.2*k*Math.cos(t*11+s)],yaw:.2,pitch:.5},footR:{p:[-.15,.18+.12*k*Math.sin(t*11+s+3),-.05+.2*k*Math.cos(t*11+s+3)],yaw:-.2,pitch:.6}});
/** turned sideways: a narrow target */
export const side=(k=1,d=1)=>({hips:[-.10*d*k,-.09*k,-.04*k],hipsR:[0,-d*1.0*k,0],spine:[0,-d*.25*k,-.12*d*k],chest:[.02,-d*.25*k,0],head:[0,d*1.2*k,0],armL:{p:mix([.12,1.19,.31],[.10,1.05,.28],k),along:[-.1,.75,.6],palm:[-.9,-.1,-.3],pole:[.5,-1,-.1],...FIST},armR:{p:[-.13,1.10,.24],along:[.1,.8,.5],palm:[.9,-.1,-.3],pole:[-.5,-1,-.1],...FIST},footL:{p:[.13,.07,.16],yaw:.15-d*.6*k},footR:{p:[-.13,.07,-.15],yaw:-.6-d*.6*k}});
export const duck={hips:[0,-.30,.02],spine:[.55,0,0],chest:[.30,0,0],head:[-.5,0,0],armL:{p:[.12,1.17,.26],along:[-.1,.8,.5],palm:[-.9,0,-.3],pole:[.5,-1,0],...FIST},armR:{p:[-.13,1.15,.24],along:[.1,.8,.5],palm:[.9,0,-.3],pole:[-.5,-1,0],...FIST},footL:{p:[.13,.07,.20],yaw:.2},footR:{p:[-.13,.07,-.18],yaw:-.5,pitch:.3}};
export const stagger=k=>({hipsR:[0,0,0],spine:[-.25*k,0,.08*k],chest:[-.30*k,.2*k,.1*k],head:[-.45*k,.15*k,.2*k],hips:[0,-.05*k,-.06*k],armL:{p:[.42,1.0,.18],along:[1,.1,.4],palm:[0,-1,0],...OPEN},armR:{p:[-.38,1.06,.24],along:[-1,.2,.4],palm:[0,-1,0],...OPEN},footL:{p:[.12,.07,.20],yaw:.2,pitch:-.25*k},footR:{p:[-.13,.07,-.24],yaw:-.4}});
const PI=Math.PI;
/** planted feet; d = metres walked in hero units */
export const walk=(d,St=.40,lift=.09,arm=1)=>{const r={};for(const [s,o,x] of [['L',0,.075],['R',.5,-.075]]){const c=d/(2*St)+o,n=Math.floor(c),f=c-n,z0=(n-o+.25)*2*St;let z=z0,y=0,p=0;if(f>.5){const u=(f-.5)*2;z=z0+E.io(u)*2*St;y=Math.sin(u*PI)*lift;p=.5*Math.sin(u*PI*2)*(u<.5?1:.7);}r['foot'+s]={p:[x,.07+y,z-d],yaw:0,pitch:p};}const a=Math.sin(d/(2*St)*2*PI-PI*.5);r.hips=[0,-.022-.012*Math.cos(d/St*2*PI),0];r.chest=[.04,.10*a*arm,0];for(const x of [1,-1]){const q=-x*a*arm;r[x>0?'armL':'armR']={p:[x*.25,.69+.05*Math.abs(q),.06+.20*q],along:[0,-1,.2+.7*q],palm:[-x,0,0],pole:[x*.3,-.1,-1],...REST};}return r;};
export const run=(t,s=0,v=11,lean=.24)=>{const q=Math.sin(t*v+s),c=Math.cos(t*v+s);const A=(x,q)=>({p:[x*(.24-.06*q),.98+.16*q,.10+.30*q],along:[-x*.2,.3+.4*q,1],palm:[-x,0,0],pole:[x*.4,-.3,-1],...FIST});return{spine:[lean,.12*q,0],chest:[0,.12*q,0],head:[-lean*.8,-.1*q,0],hips:[0,.045*Math.abs(c)-.06,0],armL:A(1,-q),armR:A(-1,q),footL:{p:[.08,.08+.24*Math.max(0,c),.40*q],pitch:.8*Math.max(0,-q)},footR:{p:[-.08,.08+.24*Math.max(0,-c),-.40*q],pitch:.8*Math.max(0,q)}};};
const lp=(a,b,k)=>a===undefined?b:b===undefined?a:typeof a==='number'?a+(b-a)*k:Array.isArray(a)?a.map((v,i)=>v+((b[i]??v)-v)*k):Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(q=>[q,lp(a[q],b[q],k)]));
/** between two poses; arms are blended where the hands really are */
export const blend=(a,b,k)=>{a={...stand,...a};b={...stand,...b};if(k<=0)return a;if(k>=1)return b;const r={};for(const q of new Set([...Object.keys(a),...Object.keys(b)])){if(q==='armL'||q==='armR')r[q]={mix:[a[q],b[q],k]};else if(typeof a[q]==='string'||typeof b[q]==='string')r[q]=k<.5?a[q]:b[q];else r[q]=lp(a[q]??(q==='tip'?[0,0,0]:undefined),b[q]??(q==='tip'?[0,0,0]:undefined),k);}return r;};
/** key poses: [[time,pose,ease]...] */
export const seq=(t,k)=>{if(t<=k[0][0])return{...stand,...k[0][1]};for(let i=1;i<k.length;i++)if(t<k[i][0])return blend(k[i-1][1],k[i][1],E[k[i][2]||'io']((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return{...stand,...k[k.length-1][1]};};
const yawTo=(a,b)=>Math.atan2(b[0]-a[0],b[b.length-1]-a[a.length-1]);export {yawTo};
/** walk from a to b (x,z) between t0 and t1, then stand; k = size of the walker against the hero */
export const go=(t,t0,t1,a,b,o={})=>{const u=cl((t-t0)/(t1-t0)),L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=o.k||1,e=o.e?E[o.e](u):u,p=[mix(a[0],b[0],e),o.y||0,mix(a[1],b[1],e)],yaw=o.yaw??yawTo(a,b);if(o.run)return{...(u>0&&u<1?run(t,0,o.v||11):stand),at:p,yaw};const w=walk(e*L/k,o.St||.40,.09,o.arm??1);const n=u<=0?1:u>=1?cl((t-t1)/.22):0;const q=n>0?blend(w,stand,u<=0?1:E.io(n)):w;return{...q,at:p,yaw};};
