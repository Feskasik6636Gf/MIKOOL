// Things shared by the chapters: the rope of the bell, carrying barrels, hauling, sideways running, passers-by.
export default c=>{const {V,T,P,pr,on,hw,bw,headAt,rope,hand,at,stand,blend,mix,cl,E,K,ovl,P3,O,pxm,REST,GRIP,OPEN,POINT,FIST,thing,walk,run,put,toon,solid,sets,puff,act}=c;const PI=Math.PI;c.PI=PI;const BY=P.BY,PZ=P.PZ;c.PZ=PZ;
for(const k of ['big','pink','duck','worn'])thing('b_'+k,()=>P.barrel(k));thing('b_worn2',()=>P.barrel('worn'));
/** both hands on the rope; k 0 loose … 1 everything he has */
c.hold=(k=0)=>blend({...stand,...hand('L',[.045,1.07,.35],[-.3,.45,1],[-1,0,.1],GRIP,[.6,-1,0]),...hand('R',[-.045,.93,.31],[.3,.45,1],[1,0,.1],GRIP,[-.6,-1,0])},{...stand,hips:[0,-.17,-.20],spine:[-.26,0,0],chest:[-.16,0,0],head:[.06,0,0],...hand('L',[.04,1.05,.50],[-.2,.35,1],[-1,0,.1],GRIP,[.7,-1,0]),...hand('R',[-.04,.95,.40],[.2,.35,1],[1,0,.1],GRIP,[-.7,-1,0]),footL:{p:[.14,.07,.22],yaw:.35,pitch:-.12},footR:{p:[-.14,.07,.10],yaw:-.35}},k);
c.clap=(sw=0)=>[0,BY+5.1-5.25*Math.cos(sw),-5.25*Math.sin(sw)];
/** the rope from the clapper through the hands to the ground; without a figure it just hangs */
c.brope=(F,{sw=0,sl=.25,tail=1,cur=null}={})=>{const a=c.clap(sw);if(!F){rope([a,[a[0]+.02,1.2,a[2]+.05],[.03,.06,a[2]+.12],[.25,.04,a[2]+.75],[-.1,.04,a[2]+1.3]],.045);return;}const l=hw(F,'L',.075),r=hw(F,'R',.075);const m=[(a[0]+l[0])/2,(a[1]+l[1])/2-sl,(a[2]+l[2])/2];const y0=F.wrap.position.y;const q=[a,m,l,r];if(tail)q.push([r[0]-.10,Math.max(y0+.05,.05)+.0,r[2]+.30],[r[0]+.25,.05,r[2]+1.0],[r[0]-.2,.05,r[2]+1.6]);rope(q,.040);};
/** a barrel under each hand; far: how low the handle hangs */
c.carry=(F,k,sc=1,o={})=>{const H=(k==='pink'||k==='worn'?.27+.08:.50+.15)*sc;for(const s of o.only||['L','R']){const p=hw(F,s,.09);pr('b_'+k+'#'+s+F.key,[p[0]+(o.dx||0)*(s==='L'?1:-1),Math.max(p[1]-H,o.fl??-99),p[2]],[o.tx||0,F.yaw,(o.tz||0)*(s==='L'?1:-1)],sc);}};
c.CARRY={armL:{p:[.31,.80,.06],along:[.05,-1,.18],palm:[-1,0,.1],pole:[.5,-.2,-1],...GRIP},armR:{p:[-.31,.80,.06],along:[-.05,-1,.18],palm:[1,0,.1],pole:[-.5,-.2,-1],...GRIP}};
c.CARRYUP={armL:{p:[.36,.98,.10],along:[.1,-1,.18],palm:[-1,0,.1],pole:[.8,.1,-.6],...GRIP},armR:{p:[-.36,.98,.10],along:[-.1,-1,.18],palm:[1,0,.1],pole:[-.8,.1,-.6],...GRIP}};
/** leaning into a load that hangs on the waist */
c.haul=(t,v=5,k=1)=>{const q=Math.sin(t*v),z=Math.cos(t*v);return{spine:[.62*k,.10*q,0],chest:[.10,.10*q,0],head:[-.62*k,0,0],hips:[0,-.13+.02*Math.abs(z),.05],armL:{p:[.22,.72,.42-.12*q],along:[-.1,.2,1],palm:[-1,0,0],pole:[.6,-.5,-1],...FIST},armR:{p:[-.22,.72,.42+.12*q],along:[.1,.2,1],palm:[1,0,0],pole:[-.6,-.5,-1],...FIST},footL:{p:[.12,.07+.05*Math.max(0,z),.10+.24*q],yaw:.1,pitch:.35},footR:{p:[-.12,.07+.05*Math.max(0,-z),.10-.24*q],yaw:-.1,pitch:.35}};};
c.TWO=(y=1.05,z=.36,w=.13,f=OPEN)=>({armL:{p:[w,y,z],along:[-.2,.2,1],palm:[-.3,.9,0],pole:[.7,-1,0],...f},armR:{p:[-w,y,z],along:[.2,.2,1],palm:[.3,.9,0],pole:[-.7,-1,0],...f}});
c.UP2=(y=1.70,w=.22)=>({armL:{p:[w,y,.05],along:[0,1,0],palm:[0,.3,1],pole:[1,0,-.2],...OPEN},armR:{p:[-w,y,.05],along:[0,1,0],palm:[0,.3,1],pole:[-1,0,-.2],...OPEN}});
c.PT=(s,p,al)=>hand(s,p,al||p.map((v,i)=>v-[0,1.13,0][i]),[s==='L'?-.3:.3,-1,0],POINT);
c.CRY=c.nose;
/** a sign of strain on the forehead */
c.vein=(F,t,s=1)=>{const h=headAt(F);ovl(()=>{const [x,y,z]=P3([h[0],h[1],h[2]]);if(z>1)return;const m=pxm(h)*(F.wrap.scale.x||1)*(F.root.scale.x||1)*s;O.save();O.translate(x+.115*m,y-.125*m);O.scale(m*(1+.08*Math.sin(t*22)),m*(1+.08*Math.sin(t*22)));O.lineCap='round';for(const [cc,w] of [['#0d0a17',.030],['#d9302a',.016]]){O.strokeStyle=cc;O.lineWidth=w;O.beginPath();for(let i=0;i<4;i++){O.save();O.rotate(i*PI/2+.2);O.moveTo(.012,.045);O.quadraticCurveTo(.014,.014,.045,.012);O.restore();}O.stroke();}O.restore();});};
/** drops of sweat flying off a head */
c.sweat=(F,t,n=5)=>{const h=headAt(F);for(let i=0;i<n;i++){const u=(t*1.6+i/n)%1,a=i*2.4+Math.floor(t*1.6+i/n);pr('drop#s'+F.key+i,[h[0]+Math.cos(a)*(.22+.35*u),h[1]+.16+.45*u-.8*u*u,h[2]+Math.sin(a)*(.22+.35*u)],[0,0,0],.34*(1-.5*u));}};
/** shout lines / letters drawn by hand beside something */
c.say=(s,p,t,t0,{d=.9,px=.30,col='#fff6d6',rot=-.08,dy=0}={})=>{const u=(t-t0)/d;if(u<0||u>1)return;ovl(()=>{const [x,y,z]=P3(p);if(z>1)return;const k=E.back(cl(u*5))*(1-cl((u-.8)/.2));if(k<=0)return;const m=pxm(p);O.save();O.translate(x,y-(dy+.12*u)*m);O.rotate(rot);O.scale(k,k);O.font=`400 ${px*m}px Anton,sans-serif`;O.textAlign='center';O.lineJoin='round';O.lineWidth=px*m*.20;O.strokeStyle='#0d0a17';O.strokeText(s,0,0);O.fillStyle=col;O.fillText(s,0,0);O.restore();});};
/** quiet life in the background: people who walk along and carry something */
c.pass=(F,t,a,b,T_=9,o=0,ex={})=>{const u=((t+o)%T_)/T_,L=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=F.k*(F.s0||1)*(ex.s||1);act(F,{...walk(u*L/k),at:[mix(a[0],b[0],u),ex.y||0,mix(a[1],b[1],u)],yaw:c.yawTo(a,b),...ex},ex.face||'calm');};
/** running along the harbor wall: u along it, y height of the feet, v pace */
c.wrun=(F,t,u,y,o={})=>{const w=P.wall(u,y),f=o.stop?{...stand}:run(t,0,o.v||12,.30);return act(F,{...f,...o.pose,at:w.p,yaw:w.yaw+(o.dy||0),tip:[0,0,(o.lean??1.22)],piv:0,s:o.s||1},o.face||'angry');};
c.stp=z=>-z*P.SR/P.SD;
};
export const more=c=>{const {pr,hw,V,hit,ring,puff,mix,cl,E,GRIP,OPEN,act,hand,inHand,say,PI}=c;
/** something soft held in both hands */
c.hug=(F,n='rabbit',s=1,o={})=>{const a=hw(F,'L',.06),b=hw(F,'R',.06);return pr(n,[(a[0]+b[0])/2,(a[1]+b[1])/2+(o.y??-.10),(a[2]+b[2])/2],[0,F.yaw+(o.yaw||0),o.r||0],s*.82);};
/** the bell sounds: rings of sound around it */
c.gong=(t,t0,k=1)=>{for(let i=0;i<3;i++)ring([0,4.6,1.6],t,t0+i*.28,7*k,3);};
/** snow coming off the roofs */
c.slide=(t,t0)=>{const u=t-t0;if(u<0||u>2.6)return;for(let i=0;i<44;i++){const d=(i*.37)%1.3,v=u-d;if(v<0)continue;const x=-13+((i*7.3)%26),z=Math.abs(x)>7?-3+((i*3.1)%8):-9.2;const y=4.2-4.2*v*v;if(y<.05){if(v<1.7)puff([x,.1,z],.45,(v-1)/.7,i,'#ffffff','#c9d4ee');continue;}pr('snowb#'+i,[x,y,z+v*.6],[i+v,i,0],.30+.25*((i*3)%4)/3);}};
c.thing('snowb',()=>c.P.boulder(4,.42,{c1:'#fbfcff',c2:'#dfe6f6',moss:0}));

c.dig=(t,o=0,v=4.2)=>{const u=(Math.sin(t*v+o)+1)/2;return{hips:[0,-.10-.06*u,.02],spine:[.30+.38*u,.15*Math.sin(t*v+o),0],head:[-.15,0,0],footL:{p:[.13,.07,.20],yaw:.2},footR:{p:[-.13,.07,-.16],yaw:-.4},armL:{p:mix([.10,1.02,.30],[.02,.70,.52],u),along:[-.3,-.6,.8],palm:[-.4,-.6,-.5],pole:[.8,-.6,0],...GRIP},armR:{p:mix([-.24,1.18,.12],[-.14,.98,.30],u),along:[.3,-.6,.8],palm:[.4,.4,.6],pole:[-.8,-.4,-.3],...GRIP}};};
c.shov=(F,n='shovel')=>{const l=V(...hw(F,'L',.08)),r=V(...hw(F,'R',.08)),d=r.clone().sub(l).normalize();const o=pr(n,[0,0,0]);const p=l.clone().addScaledVector(d,-.42);o.position.copy(p);o.quaternion.setFromUnitVectors(V(0,1,0),d);o.scale.setScalar(1.05);return o;};
c.quack=(t,t0,p,o={})=>say('QUACK!',p,t,t0,{px:.24,col:'#ffd23e',d:1.0,...o});
c.truck=(z,ry=0,rx=0,y=0)=>{const o=pr('truck',[0,y,z],[rx,ry,0]);(o.userData.w||[]).forEach(w=>w.rotation.x=z/.54);return o;};
const wifeA=(F,t,p,yaw,f,o={})=>{act(F,{at:p,yaw,...hand('R',[-.10,1.14,.25],[.25,1,-.15],[.6,0,-1],GRIP,[-.6,-1,0]),...hand('L',[.30,1.20+.10*Math.sin(t*6),.26],[.5,.9,.3],[-.3,0,1],OPEN),head:[-.06,.1*Math.sin(t*3),0],...o},f);inHand(F,'R','mic',[.07,0,.02],[0,0,-PI/2]);};c.wifeA=wifeA;
};
