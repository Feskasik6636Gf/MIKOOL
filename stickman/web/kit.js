// Short words for staging used by every chapter after the first one
import {glass,clear as glassMesh} from './sets1.js';
export default c=>{const {T,V,E,K,O,W,H,P3,S,cl,mix,add,breathe,lp,place,hold,vis,ovl,put,toon,solid,OPEN,GRIP,REST,POINT,FIST,DOWN,puff,act,hide,makePerson,seat}=c;
/** stand somewhere and breathe; o overrides any part of the pose */
c.still=(f,t,p,yaw,o={},sc=1)=>{vis(f.root,true);const P=place(f,p,yaw,sc);f.pose({...P,...DOWN,chest:[breathe(t,p[0]*3+p[2]),0,0],...o});return P;};
/** a hand at a point of the world */
// (resolved inside pose(), when the figure already stands where this frame wants it)
c.at=(f,s,p,o={})=>{const x=s==='L'?1:-1;return{['arm'+s]:{wp:p,pole:[x,-.7,-.2],along:[0,.2,1],palm:[0,-1,0],...REST,...o}};};
c.UP={armL:{dir:[.6,.7,.3],fore:[.25,1,.2],...OPEN},armR:{dir:[-.6,.7,.3],fore:[-.25,1,.2],...OPEN}};
c.HIPS={armL:{p:[.20,.86,.04],pole:[1,.0,-.5],along:[-.5,-.6,.3],palm:[-1,0,0],...REST},armR:{p:[-.20,.86,.04],pole:[-1,.0,-.5],along:[.5,-.6,.3],palm:[1,0,0],...REST}};
c.shrug=k=>({clavL:0,armL:{dir:mix([.24,-1,.05],[.55,-.7,.3],k),fore:mix([.10,-1,.25],[.9,.25,.5],k),along:mix([0,-1,.2],[1,.1,.4],k),palm:mix([-1,0,0],[0,1,.2],k),...OPEN},armR:{dir:mix([-.24,-1,.05],[-.55,-.7,.3],k),fore:mix([-.10,-1,.25],[-.9,.25,.5],k),along:mix([0,-1,.2],[-1,.1,.4],k),palm:mix([1,0,0],[0,1,.2],k),...OPEN}});
/** legs and swinging arms of a walk that has covered d metres */
c.stride=(d,St=.40,k=1,sc=1)=>{const w=c.walk(d/sc,St,.10*k);return{...w,armL:{dir:[.22,-1,-.55*w.sw*k],fore:[.10,-.9,.35-.5*w.sw*k]},armR:{dir:[-.22,-1,.55*w.sw*k],fore:[-.10,-.9,.35+.5*w.sw*k]}};};
c.runs=(t,s=0,v=11)=>{const q=Math.sin(t*v+s);return{spine:[.22,.12*q,0],head:[-.12,-.1*q,0],hips:[0,.03*Math.abs(q)-.05,0],armL:{dir:[.25,-.7,-.9*q],fore:[-.1,.5,1]},armR:{dir:[-.25,-.7,.9*q],fore:[.1,.5,1]},footL:{p:[.09,.09+.24*Math.max(0,Math.cos(t*v+s)),.42*q],pitch:.7*Math.max(0,-q)},footR:{p:[-.09,.09+.24*Math.max(0,-Math.cos(t*v+s)),-.42*q],pitch:.7*Math.max(0,q)}};};
/** a coloured trail drawn along a path: pts(u) in the world */
c.streak=(pts,u0,u1,wd,cols=['#0d0a17','#2f6fd0','#8fc4ff'])=>ovl(()=>{O.save();O.lineCap='round';const n=36;cols.forEach((cc,j)=>{for(const o of j?[0]:[0]){O.fillStyle=cc;const L=[],R=[];for(let i=0;i<=n;i++){const u=mix(u0,u1,i/n),p=P3(pts(u)),q=P3(pts(u+.01));if(p[2]>1)continue;const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=wd(u,i/n)*[1.25,1,.35][j];L.push([p[0]-dy/l*w,p[1]+dx/l*w]);R.push([p[0]+dy/l*w,p[1]-dx/l*w]);}O.beginPath();L.forEach((a,i)=>O[i?'lineTo':'moveTo'](a[0],a[1]));R.reverse().forEach(a=>O.lineTo(a[0],a[1]));O.closePath();O.fill();}});O.restore();});
c.smoke=(p,t,seed,r=60,n=5,rate=1.1,spread=.35,rise=1.1,c1='#7d7684',c2='#4e4658')=>{for(let i=0;i<n;i++){const u=((t*rate+i/n+seed*.37)%1);puff([p[0]+Math.sin(i*2.4+seed)*spread*(.3+u),p[1]+u*rise,p[2]+Math.cos(i*3.1+seed)*spread*.6],r*(.6+.8*u),u*.92,i*7+seed+Math.floor(t*rate+i/n)*3,c1,c2);}};
/** a line of words like a small sign; only where the voice needs one */
c.lit=(m,hex,g)=>{m.children[0].material.uniforms.uC1.value.set(hex);if(g!==undefined)m.children[0].material.uniforms.uGlow.value=g;};
c.dream=(col='#fff6e0',a=.9)=>ovl(()=>{const g=O.createRadialGradient(W/2,H/2,H*.48,W/2,H/2,H*1.02);g.addColorStop(0,'rgba(255,246,224,0)');g.addColorStop(1,col);O.save();O.globalAlpha=a;O.fillStyle=g;O.fillRect(0,0,W,H);O.restore();});
c.glassMesh=glassMesh;
// people who come back again and again
c.eddieB=(face={})=>makePerson('eddie',face,{cloth:['#d9782c','#2b3354','#b45f1f','#3f4a63','#66749a',3]});
c.flores=async()=>{const f=await makePerson('mayor',{brow:'#3b2a2a'},{hair:['#3b2a2a','#5a4240'],cloth:['#e4d6b4','#c8483c','#5a4a42'],skin:'#b57a52',ss:'#7b4c50'});for(const n in f.parts)if(/chain/.test(n))hide(f.parts[n]);const ap=solid(new T.CylinderGeometry(.262,.285,.62,40,1,true,-1.15,2.3),toon('c=uC1;c=mix(c,uC1*.75,aa(abs(r.y+.12)-.004));c=mix(c,INK,ln(r.y-.29,.004));',{c1:'#3f8a5a'}),.006);ap.children[0].material.side=T.DoubleSide;ap.scale.z=.74;ap.position.set(0,.02,.015);f.bones.spine.add(ap);return f;};
c.eds=1.30;   // Eddie at eighteen
};
