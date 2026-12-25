// The storm: the ship on its course, the tugboats, the tow lines, the radio.
export default c=>{const {act,pr,inHand,puff,rope,K,stand,HIPS,hand,GRIP,PI,P,V,thing}=c;
const sea=P.waveH;const SC=.68;
thing('ship',()=>P.cargo());thing('gladS',()=>P.gladys(0));thing('tugA',()=>P.tug2('#c8483c'));thing('tugB',()=>P.tug2('#e2b13c'));
/** where the ship is: x, z, heading */
c.shipAt=t=>({x:K(t,[[650,-62],[676,-34],[711,-16],[752,-6],[780,14],[798,26],[812,36],[830,45],[834,52],[838.4,84,'lin'],[842,112,'lin']]),z:K(t,[[650,26],[711,20],[780,10],[798,-4],[812,-14],[834,-21.5],[842,-22.3]]),yaw:K(t,[[650,PI*1.02],[711,PI*.98],[757,PI*.95],[783,PI*.86],[797.2,PI*.80],[799.2,PI*.70],[804,PI*.67],[806,PI*.57],[830,PI*.54],[834.5,PI*.50]])});
c.ship=(t,o={})=>{const s={...c.shipAt(t),...o};const y=.45*sea(s.x,s.z,t)-.3+(s.up||0);const g=pr('ship',[s.x,y,s.z],[.018*Math.sin(t*.9)+(s.pitch||0),s.yaw,.03*Math.sin(t*.7)],SC);g.updateMatrixWorld(true);c.sh=g;c.bowS=g.localToWorld(V(0,9.6,47)).toArray();c.stern=g.localToWorld(V(0,9.0,-46)).toArray();return g;};
c.glad=(t,x,z,yaw,o={})=>{const y=sea(x,z,t);const g=pr(o.n||'gladS',[x,y+(o.dy||0),z],[.10*Math.sin(t*1.3)+(o.pitch||0),yaw,.12*Math.sin(t*1.1+1)+(o.roll||0)],o.s||1);if(g.userData.lit)g.userData.lit(1);g.updateMatrixWorld(true);if(!o.n)c.bt=g;for(let i=0;i<3;i++)puff(g.localToWorld(V((i-1)*1.4,.2,3.6-i)).toArray(),.8,(t*1.4+i/3)%1,i,'#eef6fa','#9fb8cc');return g;};
c.line=(a,b,sag=1.5,r=.09)=>rope([a,[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2],b],r);
/** Gladys on the stern line, pulling the back of the ship; dir: which way she steams */
c.gstern=(t,dir,D=16,o={})=>{const s=c.stern;const x=s[0]+Math.sin(dir)*D,z=s[2]+Math.cos(dir)*D;const g=c.glad(t,x,z,dir,o);c.line(s,g.localToWorld(V(0,1.45,-4.4)).toArray(),.5);c.gp=[x,1.4,z];return g;};
c.mumB=(F,t,f,o={})=>act(F,{at:c.bt.localToWorld(V(.60,1.98,.30)).toArray(),yaw:c.bt.rotation.y+PI/2+.1,...stand,spine:[.52,0,0],chest:[.28,0,0],head:[-.55,0,0],...hand('R',[-.24,1.28,.42],[.6,-.1,.7],[0,-1,0],GRIP),...hand('L',[.13,1.36,.26],[-.2,1,.1],[-.5,0,-1],GRIP),...o},f);
c.radio=(F,s='L')=>inHand(F,s,'radioT',[.07,.02,.01],[0,0,s==='L'?0:PI],1.3);
thing('rk',()=>P.boulder(3,1));
};
