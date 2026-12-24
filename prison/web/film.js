// The prison film. Beats: one continuous piece of acting each, cut into shots by the voice.
import {T,V,G,SUN,makeRenderer,toon,solid,put} from './engine.js';import {PEEPS} from './peeps.js';import * as P from './places.js';import * as A from './acts.js';import * as sets from './sets.js';
const {cl,mix,E,K,stand}=A;{const P=CanvasRenderingContext2D.prototype,a=P.arc;P.arc=function(x,y,r,...z){return a.call(this,x,y,Math.max(0,r)||0,...z);};}
const q=new URLSearchParams(location.search);export const FPS=30,END=802.743;const SS=+(q.get('ss')||1),W=1920,H=1080;
const words=await (await fetch('/voice/words.json')).json();const near=x=>words.reduce((b,a)=>Math.abs(a[1]-x)<Math.abs(b[1]-x)?a:b);
const R=makeRenderer(Math.round(W*SS),Math.round(H*SS));R.domElement.style.display='none';const out=document.createElement('canvas');out.width=W;out.height=H;out.id='out';document.body.prepend(out);const O=out.getContext('2d');O.imageSmoothingQuality='high';
let cam,scene,ovl=[],T0=0;const P3=v=>{const a=V(...v).project(cam);return[(a.x*.5+.5)*W,(-a.y*.5+.5)*H,a.z];};
// ---------- pools: places, people, things. Everything is taken off the stage before each picture and put back by the beat ----------
const places={},people={},things={},used=[];
function place(n){if(!places[n]){const [k,...a]=n.split(':');const g=P[k](...a),s=new T.Scene();s.add(g);places[n]={s,g,U:g.userData};}return places[n];}
async function person(n){if(!people[n]){const F=await PEEPS[n.split('#')[0]]();const u=F.man.bones.find(b=>b[0]==='uarmL'),h=F.man.bones.find(b=>b[0]==='hips'),f=F.man.bones.find(b=>b[0]==='footL');F.k=u[3]/1.13;F.sh=[u[2],u[3]];F.hy=h[3];F.fy=f[3];const l=F.man.bones,B=n=>l.find(b=>b[0]===n);F.al=(V(...B('uarmL').slice(2,5)).distanceTo(V(...B('uarmL').slice(5,8)))+V(...B('farmL').slice(2,5)).distanceTo(V(...B('farmL').slice(5,8))))/.5;F.key=n;people[n]=F;}return people[n];}
const LOC={};export const thing=(n,f)=>{LOC[n]=f;};
function get(n){if(!things[n]){const k=n.split('#')[0];const g=new T.Group();g.add((LOC[k]||P[k])());g.userData=g.children[0].userData;things[n]=g;}return things[n];}
/** a thing in the world */
const pr=(n,p,r=[0,0,0],s=1)=>{const o=get(n);scene.add(o);used.push(o);o.position.set(...p);o.rotation.set(r[0],r[1],r[2],'YXZ');Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);return o;};
/** a thing on a bone; .hand: x along the fingers, z out of the palm */
const on=(F,b,n,p=[0,0,0],r=[0,0,0],s=1)=>{const o=pr(n,p,r,s);F.bones[b].add(o);return o;};
const inHand=(F,s,n,[a,z,c]=[.07,0,.03],r=[0,0,0],sc=1)=>{const x=s==='L'?1:-1,Ax=V(x*.70711,-.70711,0),C=V(-x*.70711,-.70711,0),Y=C.clone().cross(Ax);const o=pr(n,[0,0,0],r,sc);const k=o.userData._h||(o.userData._h=new T.Group());k.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Ax,Y,C));k.position.copy(Ax).multiplyScalar(a).addScaledVector(V(0,0,1),z).addScaledVector(C,c);k.add(o);F.bones['hand'+s].add(k);k.visible=true;return o;};
const hw=(F,s,d=.07)=>{const x=s==='L'?1:-1;F.root.updateMatrixWorld(true);return F.bones['hand'+s].localToWorld(V(x*.70711*d,-.70711*d,0)).toArray();};
const bw=(F,b,o=[0,0,0])=>{F.wrap.updateMatrixWorld(true);return F.bones[b].localToWorld(V(...o)).toArray();};
const headAt=F=>bw(F,'head',[0,F.man.heady-F.bones.head.userData.r.y,0]);
// ---------- faces ----------
export const M={calm:{},smile:{mouth:.9},laugh:{mouth:1,gape:.75,eh:.07},angry:{mood:.9,mouth:-.5,eh:.08},grit:{mood:1,grit:1,eh:.075},sad:{mood:-.7,mouth:-.6},wow:{gape:.6,eh:.15,bup:.07},worry:{mood:-.55,mouth:-.35},soft:{mouth:.5,mood:-.35,eh:.085},shut:{open:0},hard:{mood:.6,mouth:-.15,eh:.08},cry:{mood:-.8,mouth:.5,tear:1,eh:.09},dizzy:{open:.35,mood:-.4,gape:.3}};
/** mouth moves only while the voice says a word */
const talk=t=>{const k=near(t);return t>=k[1]-.03&&t<k[2]+.03?.25+.5*Math.abs(Math.sin(t*17)):0;};
let nT=0;
function act(F,p={},face){if(!F.wrap.parent||F.wrap.parent!==scene)scene.add(F.wrap);used.push(F.wrap);const k=F.k,Q={...stand,...p},s=p.s||1;const a=Q.at||[0,0,0],pos=a.length<3?[a[0],0,a[1]]:a;let tip=Q.tip||null,y=pos[1];
  if(Q.lie!==undefined){tip=[-Math.PI/2+(Q.tip?.[0]||0),0,Q.tip?.[2]||0];y=Q.lie+.115*k-.85*k;}if(Q.lieF!==undefined){tip=[Math.PI/2,0,0];y=Q.lieF+.115*k-.85*k;}
  const pv=tip?(Q.piv??.85)*k*s:0;F.wrap.position.set(pos[0],y+pv,pos[2]);F.wrap.rotation.set(tip?tip[0]:0,Q.yaw||0,tip?tip[2]:0,'YXZ');if(tip&&tip[1])F.wrap.rotateY(tip[1]);F.wrap.scale.setScalar(1);F.wrap.updateMatrixWorld(true);F.yaw=Q.yaw||0;
  const sd=(F.key.charCodeAt(0)+F.key.length)*1.7,t=T0,br=.014*Math.sin(t*2.1+sd);const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const arm=(a,x)=>a.mix?{mix:[arm(a.mix[0],x),arm(a.mix[1],x),a.mix[2]]}:a.wp?a:a.fp?{...a,p:a.fp.map(v=>v*k)}:{...a,rel:true,p:[(a.p[0]-x*.2)*F.al,(a.p[1]-1.13)*F.al,a.p[2]*F.al]};
  const ft=f=>({...f,p:[f.p[0]*k*.95,F.fy+(f.p[1]-.07)*k,f.p[2]*k]});let hips=Q.hips.map(v=>v*k),fL=Q.footL,fR=Q.footR;
  if(Q.sit!==undefined){hips=[0,(Q.sit-pos[1])/s+.085*k-F.hy,0];if(!p.footL)fL={p:[.12,.07,.40],yaw:.1};if(!p.footR)fR={p:[-.12,.07,.40],yaw:-.1};}
  F.pose({pos:V(0,-pv,0),yaw:0,scale:s,hips,hipsR:Q.hipsR,spine:Q.spine,chest:add(Q.chest,[br,0,0]),neck:Q.neck,head:add(Q.head,[-br*.5,.02*Math.sin(t*.9+sd),.012*Math.sin(t*1.3+sd)]),armL:arm(Q.armL,1),armR:arm(Q.armR,-1),footL:ft(fL),footR:ft(fR)});
  for(const s in F.reach||{})if(F.reach[s]>1.03&&!Q.over&&window.CHK)window.CHK.push(`${F.key}${s} ${F.reach[s].toFixed(2)}`);
  const bl=((t+sd)%3.7)<.11;if(F.den)F.den.set(false);if(F.hero){F.hurt=p.hurt?1:0;const sh=p.shoes||[1,1];F.shoes(sh[0],sh[1]);const f=Array.isArray(face)?face:[face||'calm'];F.face(bl&&['calm','bored','worried','smile','angry'].includes(f[0])?'blink':f[0],f[1]);}
  else{const f=typeof face==='string'||!face?M[face||'calm']:{...(M[face.m]||{}),...face,m:undefined};F.face(bl&&f.open===undefined?{...f,open:0}:f);}return F;}
// ---------- drawn things on top ----------
function puff(p,r,age,seed,c1='#ead9bd',c2='#c3a98b'){if(age<0||age>1)return;ovl.push(()=>{const [x,y,z]=P3(p);if(z>1)return;r*=pxm(p);const k=E.out(cl(age*1.5)),a=1-cl((age-.35)/.65);if(a<=0)return;const n=7,L=[];for(let i=0;i<n;i++){const h=Math.sin(seed*12.9+i*78.2)*43758.5,u=h-Math.floor(h),an=i/n*6.283+u*.8;L.push([x+Math.cos(an)*r*k*(.45+.75*u),y-Math.abs(Math.sin(an))*r*k*(.25+.35*u)-r*.35*age,r*(.30+.34*u)*(.35+.65*k)*Math.sqrt(a)]);}
  O.save();O.fillStyle='rgba(40,28,60,.75)';for(const l of L){O.beginPath();O.arc(l[0],l[1],l[2]+3,0,7);O.fill();}O.fillStyle=c2;for(const l of L){O.beginPath();O.arc(l[0],l[1],l[2],0,7);O.fill();}O.beginPath();for(const l of L){O.moveTo(l[0]+l[2],l[1]);O.arc(l[0],l[1],l[2],0,7);}O.clip();O.fillStyle=c1;for(const l of L){O.beginPath();O.arc(l[0]-l[2]*.22,l[1]-l[2]*.30,l[2]*.86,0,7);O.fill();}O.restore();});}
/** pixels of one metre at a point */
const pxm=p=>{const d=cam.position.distanceTo(V(...p));return H/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(.2,d));};
/** dust kicked up from a spot between t0 and t0+d */
const dust=(t,t0,p,r=.5,n=4,d=.7,c1,c2)=>{for(let i=0;i<n;i++)puff([p[0]+Math.sin(i*2.4)*r*.7*cl((t-t0)*4),p[1]+.05,p[2]+Math.cos(i*2.4)*r*.7*cl((t-t0)*4)],r*(.6+.3*((i*7)%3)/2),(t-t0-i*.02)/d,i*7+t0,c1,c2);};
/** the star of a blow */
const star=(p,t,t0,sc=1,c='#ffd45a')=>{const u=(t-t0)/.26;if(u<0||u>1)return;ovl.push(()=>{const [x,y,z]=P3(p);if(z>1)return;const m=pxm(p)*sc;O.save();O.translate(x,y);O.rotate(.3);for(const [k,cc] of [[1.22,'#0d0a17'],[1,c],[.55,'#fff6e0']]){O.fillStyle=cc;O.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=(i%2?.16:.34+.12*((i*5)%3)/2)*k*(.5+.7*E.out(u))*(1-u*.6);O.lineTo(Math.cos(a)*r*m,Math.sin(a)*r*m);}O.closePath();O.fill();}O.lineCap='round';for(let j=0;j<10;j++){const a=j*.628+.2,r0=(.34+.5*u)*m,r1=r0+.22*m*(1-u);for(const [c,w] of [['#0d0a17',.05],['#fff6d6',.026]]){O.strokeStyle=c;O.lineWidth=w*m*(1-u);O.beginPath();O.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);O.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);O.stroke();}}O.restore();});};
/** noise arcs around a knock, a squeak, a bell */
const ring=(p,t,t0,sc=1,n=3)=>{const u=(t-t0)/.40;if(u<0||u>1)return;ovl.push(()=>{const [x,y,z]=P3(p);if(z>1)return;const m=pxm(p)*sc;O.save();O.lineCap='round';for(let i=0;i<n;i++){const r=(.12+i*.10+u*.28)*m;for(let j=0;j<4;j++){const a=j*1.57+.35+i*.45,L=.55+.25*Math.sin(j*5+i);for(const [c,wd] of [['#0d0a17',.040],['#fff6d6',.024]]){O.strokeStyle=c;O.lineWidth=wd*(1-u)*m*(1-i*.18);O.beginPath();O.arc(x,y,r,a,a+L);O.stroke();}}}O.restore();});};
/** the trail of a fast fist or foot: pts(u) in the world, u0..u1 */
const streak=(pts,u0,u1,wd=.07,cols=['#0d0a17','#fff6e0','#12a89d'])=>ovl.push(()=>{O.save();const n=24;cols.forEach((cc,j)=>{O.fillStyle=cc;const L=[],Q=[];for(let i=0;i<=n;i++){const u=mix(u0,u1,i/n),p=P3(pts(u)),q=P3(pts(u+.01));if(p[2]>1)continue;const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=wd*pxm(pts(u))*Math.sin(Math.min(1,i/n*1.1)*Math.PI*.5)*[1.3,1,.4][j];L.push([p[0]-dy/l*w,p[1]+dx/l*w]);Q.push([p[0]+dy/l*w,p[1]-dx/l*w]);}O.beginPath();L.forEach(a=>O.lineTo(a[0],a[1]));Q.reverse().forEach(a=>O.lineTo(a[0],a[1]));O.closePath();O.fill();});O.restore();});
/** stars going round a dizzy head */
const dizzy=(F,t,n=4)=>{const h=headAt(F);for(let i=0;i<n;i++){const a=t*4.2+i*6.283/n;pr('dz#'+i,[h[0]+Math.cos(a)*.34,h[1]+.27+.03*Math.sin(t*6+i),h[2]+Math.sin(a)*.34],[0,t*5,0]);}};
LOC.dz=()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.022:.052;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false});g.translate(0,0,-.006);return solid(g,toon('c=uC1;',{c1:'#ffd23e',glow:.8}),.005);};
// ---------- camera ----------
const SZ={ecu:[.34,0,26],cu:[.72,.02,28],mcu:[1.02,.16,30],med:[1.42,.38,32],knee:[1.9,.62,34],full:[2.5,.92,36],wide:[4.3,.95,42],xw:[8,.9,50],xxw:[15,.8,54]};
const anchor=(sp,opt)=>{const [who]=sp.split(':');if(who==='@'){const p=typeof opt.at==='function'?opt.at():opt.at;return{h:V(...p),b:V(...p),y:0};}const N=who.split('+').map(n=>cur.F[n]||cur.things[n]);const z=N.map(F=>F.bones?{h:V(...headAt(F)),b:V(...bw(F,'hips')),y:F.yaw}:{h:F.getWorldPosition(V(0,0,0)),b:F.getWorldPosition(V(0,0,0)),y:0});if(z.length===1)return z[0];const av=k=>z.reduce((a,b)=>a.add(b[k]),V(0,0,0)).multiplyScalar(1/z.length);const d=z[z.length-1].b.clone().sub(z[0].b);return{h:av('h'),b:av('b'),y:Math.atan2(-d.z,d.x),pair:1};};   // for a pair: camera at 0 sees the first one on the left
const RAD=Math.PI/180;
function aim(s,t){const o=s.o,sz=SZ[s.size]||SZ.med,run=x=>{stage(s.b,x);return anchor(s.sp,o);};if(!s.an){const a=run(s.t0+.001),b=o.lock?a:run(Math.max(s.t0,s.t1-.034));s.an=[a,b];}const u=cl((t-s.t0)/(s.t1-s.t0));let a;
  if(o.tr){a=anchor(s.sp,o);a.y=mix(s.an[0].y,s.an[0].y,1);}else{const [p,r]=s.an;a={h:p.h.clone().lerp(r.h,u),b:p.b.clone().lerp(r.b,u),y:p.y};}
  const e=t-s.t0,n=s.n%2?1:-1,to=o.to?E[o.ez||'io'](u):0;const az=(s.az+(o.to?(o.to[0]-s.az)*to:(o.orb??n*3)*e))*RAD+(o.w?0:a.y),el=(s.el+(o.to?(o.to[1]-s.el)*to:0))*RAD,z=(o.to?mix(1,o.to[2]??1,to):Math.exp(-(o.push??(n>0?.05:.035))*e));
  const f=o.f||sz[2],D=(o.z||sz[0])*z/(2*Math.tan(f*RAD/2));const tg=a.h.clone().lerp(a.b,o.lo??sz[1]);tg.y+=o.y||0;const c=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(D).add(tg);c.y=Math.max(o.min??.14,c.y);
  const rt=V(Math.cos(az),0,-Math.sin(az)),h=(o.z||sz[0])*z;if(o.sx){const m=rt.clone().multiplyScalar(-o.sx*h*1.78);tg.add(m);c.add(m);}
  let k=[0,0];for(const q of HITS){const u=t-q.t;if(u>=0&&u<.4&&q.a){const m=q.a*(1-u/.4)**2;k[0]+=m*Math.sin(u*95);k[1]+=m*Math.cos(u*113);}}tg.addScaledVector(rt,k[0]*h*.05);tg.y+=k[1]*h*.05;c.y+=k[1]*h*.03;
  if(!s.hide&&!o.keep){s.hide=true;s.hid=s.hid||new Set();const names=s.sp.split(':')[0].split('+'),own=names.map(n=>cur.F[n]).filter(Boolean),pts=own.length?own.map(F=>V(...headAt(F))):[a.h.clone()];if(own.length===1&&(o.lo??sz[1])>.3)pts.push(V(...bw(own[0],'chest')));scene.updateMatrixWorld(true);const rc=new T.Raycaster();
    for(const p of pts){const d=p.clone().sub(c),L=d.length();d.normalize();for(const [k,F] of Object.entries(cur.F)){if(own.includes(F)||!F.wrap.parent)continue;const h=V(...headAt(F)),b=V(...bw(F,'hips'));for(let i=0;i<=8;i++){const q=h.clone().lerp(b,i/6),m=cl(q.clone().sub(c).dot(d),0,L-.25);const w=c.clone().addScaledVector(d,m).distanceTo(q);if(m<L-.24&&m>=0&&w<(F.hero&&i<3?.25:.17*F.k)+.30*(1-m/L)&&(own.length<2||m<L*.6))s.hid.add('F:'+k);}}
      rc.set(c,d);rc.far=own.length?L-.22:L*.6;rc.near=0;const g=place(s.b.pl).g;for(const root of scene.children){if(Object.values(cur.F).some(F=>F.wrap===root))continue;for(const h of rc.intersectObject(root,true)){if(h.object.userData.ink||h.object.isInstancedMesh||!h.object.visible)continue;if(h.face){const N=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(Math.abs(N.y)>.8&&h.point.y<.3)continue;}let vis=true,q=h.object;while(q){if(!q.visible)vis=false;q=q.parent;}if(!vis)continue;q=h.object;while(q.parent&&q.parent!==g&&q.parent!==scene)q=q.parent;if(q===g)continue;if(q.children.length>60&&q.parent===g&&0)continue;s.hid.add(q);}}}
    if(s.hid.size&&window.WHO)console.warn('HID',s.n,s.t0.toFixed(1),[...s.hid].map(q=>typeof q==='string'?q:(Object.keys(things).find(k=>things[k]===q)||'set'+place(s.b.pl).g.children.indexOf(q))).join(' '));}
  if(cur.U.crowd&&!o.keep)cur.U.crowd.userData.cut(s,c,s.sp[0]==='@'?[a.h]:s.sp.split(':')[0].split('+').map(n=>cur.F[n]).filter(Boolean).flatMap(F=>[V(...headAt(F)),V(...bw(F,'hips'))]),Object.values(cur.F).filter(F=>F.wrap.parent).map(F=>V(...bw(F,'hips'))));
  if(s.hid)for(const q of s.hid){const ob=typeof q==='string'?cur.F[q.slice(2)]?.wrap:q;if(ob&&ob.visible){ob.visible=false;hidden.push(ob);}}
  if(o.whip){const w=o.whip*(1-E.out(cl(e/.24)));tg.addScaledVector(rt,w*h*1.6);}
  cam=new T.PerspectiveCamera(f,W/H,.04,1600);const ro=(o.roll||0)+(o.rs||0)*e;cam.up.set(Math.sin(ro),Math.cos(ro),0);cam.position.copy(c);cam.lookAt(tg);cam.updateMatrixWorld();SUN.size=o.sun||cl(h*1.25+1.4,2.4,26);SUN.center.copy(tg);scene.background&&0;if(o.gy===undefined)SUN.center.y=Math.min(tg.y,1.6);}
// ---------- beats ----------
const beats=[],shots=[],HITS=[],DRAWN=[];let cur;
/** a blow (or any sound that needs a frame): time, kind, shake */
export const hit=(t,kind,a=0,o={})=>{HITS.push({t,kind,a,...o});return t;};
const W2=x=>near(x)[1];
function beat(pl,cast,list,fn,o={}){const b={pl,cast:cast.split(' ').filter(Boolean).map(c=>c.includes('=')?c.split('='):[c,c]),fn,o,i:beats.length};beats.push(b);for(const [x,spec,az=20,el=5,op={}] of list){const k=near(x);if(!op.free&&Math.abs(k[1]-x)>.45)throw Error('no word at '+x+' nearest '+k);const size=spec.split(':')[1];shots.push({t0:op.free?x:Math.max(0,k[1]-2/FPS),sp:spec,size,az,el,o:op,b,angle:`${spec.split(':')[0]} ${az} ${el}`});}return b;}
const hidden=[];function clear(){for(const o of hidden)o.visible=true;hidden.length=0;for(const o of used){if(o.userData._h)o.userData._h.removeFromParent();o.removeFromParent();}used.length=0;}
function stage(b,t){clear();ovl=[];T0=t;const p=place(b.pl);scene=p.s;cur={F:{},things:{},b};for(const [k,n] of b.cast)cur.F[k]=people[n];const U=p.U;cur.U=U;if(!scene.background)scene.background=new T.Color();let L=U.look;if(U.mood)L=U.mood(b.o.mood||'day')||L;cur.L=b.o.look||L;scene.background.set(cur.L.haze);if(U.set&&b.o.left!==undefined)U.set(b.o.left);if(U.reset)U.reset();if(U.crane)U.crane.visible=!!b.o.crane;if(U.tick)U.tick(t);if(U.crowd){const e=typeof b.o.crowd==='function'?b.o.crowd(t):b.o.crowd??.08;U.crowd.userData.tick(t,e);}
  b.fn(t,cur.F,U,cur.things);}
/** two flat pictures at the frame of a big blow: the striker and the one who is hit, torn strokes flying from the contact */
const big=(t,a,v,p,o={})=>{DRAWN.push({f:Math.round(t*FPS),a,v,p,...o});};
const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const TX=tmp.getContext('2d');
function brush(x,y,a,len,wd,c,rnd){O.save();O.translate(x,y);O.rotate(a);O.fillStyle=c;O.beginPath();const n=14,top=[],bot=[];O.moveTo(0,0);for(let i=1;i<=n;i++){const u=i/n,w=wd*(u<.66?u/.66:1-(u-.66)*.9)*.5,j=(rnd()-.5)*wd*.35;top.push([u*len,-w+j]);bot.push([u*len,w+j*.6]);}for(const p of top)O.lineTo(...p);for(const p of bot.reverse())O.lineTo(p[0]-len/n*.3,p[1]);O.closePath();O.fill();O.restore();}
const flat=new T.MeshBasicMaterial();
function layer(F,col,line){const hid=[];const keep=new Set();F.wrap.traverse(o=>keep.add(o));scene.traverse(o=>{if(o.isMesh&&o.visible&&!keep.has(o)){o.visible=false;hid.push(o);}});flat.color.set('#ffffff');scene.overrideMaterial=flat;const bg=scene.background;scene.background=null;R.setClearColor(0,0);R.setClearAlpha(0);R.clear();R.render(scene,cam);scene.overrideMaterial=null;scene.background=bg;hid.forEach(o=>o.visible=true);
  const tint=c=>{TX.globalCompositeOperation='source-over';TX.clearRect(0,0,W,H);TX.drawImage(R.domElement,0,0,W,H);TX.globalCompositeOperation='source-in';TX.fillStyle=c;TX.fillRect(0,0,W,H);};if(line){tint(line);for(let i=0;i<14;i++)O.drawImage(tmp,Math.cos(i*.449)*8,Math.sin(i*.449)*8);}tint(col);O.drawImage(tmp,0,0);}
function drawn(D,i){const bg=['#1d2131','#d9cab0'][i],fg=['#d9cab0','#1d2131'][i],cream='#f4e6c8';let s=77;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};O.fillStyle=bg;O.fillRect(0,0,W,H);const p=typeof D.p==='function'?D.p(cur.F):D.p;const [cx,cy]=P3(p);const mid=i?'#b9a78c':'#343a52';for(let j=0;j<8;j++)brush(cx,cy,j*.785+rnd()*.7,H*(1.0+rnd()*.6),150+rnd()*170,mid,()=>.5);
  for(let j=0;j<36;j++){const an=rnd()*6.283,r=60+rnd()*160;brush(cx+Math.cos(an)*r,cy+Math.sin(an)*r,an+(rnd()-.5)*.1,H*(.3+rnd()*.7),1.6,fg,rnd);}
  if(D.v&&cur.F[D.v])layer(cur.F[D.v],cream,i?'#1d2131':null);if(D.a&&cur.F[D.a])layer(cur.F[D.a],i?'#1d2131':'#0c0e18',i?null:cream);
  for(let j=0;j<46;j++){const an=rnd()*6.283,r=95+rnd()*120,wd=rnd()<.14?30+rnd()*12:3+rnd()*5;brush(cx+Math.cos(an)*r,cy+Math.sin(an)*r,an+(rnd()-.5)*.12,H*(.2+rnd()*.7)*(rnd()<.5?.5:1),wd,rnd()<.8?(i?'#1d2131':cream):mid,rnd);}
  for(const [k,c] of [[1.35,i?'#1d2131':cream],[1.15,bg],[1,i?'#c8323a':'#fff6d6']]){O.fillStyle=c;O.beginPath();[1,.42,.72,.36,1.15,.40,.65,.45,.95,.36,.8,.4,1.05,.38].forEach((r,j)=>{const an=j/14*6.283+.3;O.lineTo(cx+Math.cos(an)*r*88*k,cy+Math.sin(an)*r*88*k);});O.closePath();O.fill();}}
// ---------- chapters ----------
/** start of a word at or after a time */
const wd=(x,a=0,end=0)=>{const k=words.find(q=>q[1]>=a-.02&&q[0].toLowerCase().replace(/[^a-z0-9$']/g,'')===x);if(!k)throw Error('word '+x+' after '+a);return k[1+end];};
const ctx={...A,sets,cur:()=>cur,wd,place,E,K,beat,hit,big,act,pr,on,inHand,hw,bw,headAt,puff,dust,star,ring,streak,dizzy,talk,M,T,V,G,toon,solid,put,P,W2,thing,words,ovl:f=>ovl.push(f),P3,O,W,H,pxm,people};
for(const c of (q.get('ch')||'a1,a2,a3,a4,a5,a6,a7,a8').split(','))(await import('./'+c+'.js')).default(ctx);
shots.sort((a,b)=>a.t0-b.t0);shots.forEach((s,i)=>{s.n=i;s.t1=i+1<shots.length?shots[i+1].t0:END;});HITS.sort((a,b)=>a.t-b.t);
export const shotAt=t=>{let i=0;while(i+1<shots.length&&shots[i+1].t0<=t+1e-6)i++;return i;};
// places where a pose changes from one picture to the next inside a shot: the bodies are carried over in seven pictures instead
const SOFT=[3375,4728,6021,6594,6639,7360,8326,12841,17712,17748,17784,17810,18019,18181,20448,22617,22668,23157,23193],SN=7,EARLY=[18417,19140,19874];   // EARLY: the new pose has to be there on time (a blow), so the way to it is shown before
function stageSoft(b,t,f){const j=SOFT.find(j=>f>=j&&f<j+SN&&shotAt(j/FPS)===shotAt(t)),n=EARLY.find(j=>f<j&&f>=j-5&&shotAt(j/FPS)===shotAt(t));if(j===undefined&&n===undefined)return stage(b,t);
  const each=(fn)=>{for(const [n,F] of Object.entries(cur.F))if(F.bones){fn(n+'.root',F.root);for(const [k,o] of Object.entries(F.bones))fn(n+k,o);}};
  stage(b,(n?n:j-1)/FPS);const old={};each((k,o)=>old[k]=[o.quaternion.clone(),o.position.clone()]);stage(b,t);const u=n?(n-f)/6:(f-j+1)/(SN+1),e=u*u*(3-2*u);
  each((k,o)=>{if(old[k]){o.quaternion.copy(old[k][0].slerp(o.quaternion,e));o.position.copy(old[k][1].lerp(o.position,e));}});scene.updateMatrixWorld(true);}
window.renderFrame=async f=>{const t=f/FPS,s=shots[shotAt(t)];for(const [,n] of s.b.cast)await person(n);O.setTransform(1,0,0,1,0,0);O.globalAlpha=1;window.CHK=null;if(!s.an||!s.ch){s.ch=1;stage(s.b,s.t0);aim(s,s.t0);if(!s.o?.keep)for(const q of [.35,.7,.97]){const tq=s.t0+(s.t1-s.t0)*q;s.hide=false;stage(s.b,tq);aim(s,tq);}}window.CHK=[];G.uTime.value=t;stageSoft(s.b,t,f);const D=DRAWN.find(d=>f>=d.f&&f<d.f+2);aim(s,t);
  if(window.CHK.length&&!window.QUIET)console.warn('REACH',f,window.CHK.join(', '));const L=cur.L;SUN.dir.set(...L.sun).normalize();G.uKey.value.set(L.key);G.uShadeTint.value.setRGB(...L.shade);G.uHaze.value.set(L.haze);G.uHazeR.value.set(...L.hz);G.uAmb.value.set(L.amb);if(window.DRY)return;
  if(D){drawn(D,f-D.f);return;}R.shot(scene,cam);O.drawImage(R.domElement,0,0,W,H);for(const o of ovl)o();};
window.LOST=()=>R.getContext().isContextLost();window.KILL=()=>R.getContext().getExtension('WEBGL_lose_context').loseContext();
window.SHOTS=shots.map((s,i)=>({i,t0:s.t0,t1:s.t1,scene:s.b.pl,beat:s.b.i,size:s.size,angle:s.angle}));window.HITS=HITS;window.DONE=1;
