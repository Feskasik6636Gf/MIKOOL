// Welt für Countdown: Sets, Requisiten, Partikel, Overlays, Bewegungshelfer. Der Skill selbst bleibt unverändert.
import * as T from 'three';
import {INK,clamp,lerp,ease,hash,noise,shade,rng} from '/studio/util.js';
import {SETS,P,S,box,cyl,ball,plane,mesh,mat,glow,tex,grp,at,blob} from '/studio/sets.js';

// ---------- Bewegungshelfer
export const keysFrom=(t0,t1,dt,fn)=>{const o=[];for(let t=t0;t<t1;t+=dt)o.push({t,pop:dt,ease:'lin',...fn(t)});return o;};
export const merge=(...a)=>a.flat().filter(Boolean).map((k,i)=>[k,i]).sort((x,y)=>x[0].t-y[0].t||x[1]-y[1]).map(x=>x[0]);
// Reden mit den Händen: neue Geste alle 0.3 s
const GEST=[{hL:[-33,-50],hR:[34,-58],gL:'open',gR:'open',lean:5},{hL:[-26,-42],hR:[36,-48],gL:'point',gR:'open',lean:-6},{hL:[-36,-60],hR:[27,-42],gL:'open',gR:'open',lean:7},{hL:[-30,-46],hR:[35,-66],gL:'open',gR:'point',lean:-3,lift:2}];
export const talk=(t0,t1,seed=0,dt=.3)=>{const o=[];let i=seed;for(let t=t0;t<t1;t+=dt)o.push({t,pop:.2,...GEST[i++%GEST.length]});return o;};
export const run=(t0,t1,o={})=>merge([{t:t0,feet:'walk',pace:o.pace||21,pop:.08}],keysFrom(t0,t1,.05,t=>({jump:Math.abs(Math.sin(t*(o.pace||21)/2))*(o.h||.07),lean:(o.lean||0)+Math.sin(t*(o.pace||21))*3})));
export const shiver=(t0,t1,a=2,f=60)=>keysFrom(t0,t1,.04,t=>({lean:Math.sin(t*f)*a}));
// Kamerafahrt auf einem Bogen: c Mittelpunkt, [Radius, Höhe, Winkel Grad]
export const arc=(c,A,B,d,o={})=>{const n=12,e=ease[o.ease||'io'],k=[];for(let i=0;i<=n;i++){const u=e(i/n),r=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u),a=lerp(A[2],B[2],u)*Math.PI/180;
  k.push({t:d*i/n,ease:'lin',pos:[c[0]+Math.sin(a)*r,y,c[2]+Math.cos(a)*r],at:[c[0],lerp(o.at?.[0]??c[1],o.at?.[1]??c[1],u),c[2]],fov:lerp(o.fov?.[0]??44,o.fov?.[1]??o.fov?.[0]??44,u),roll:lerp(o.roll?.[0]??0,o.roll?.[1]??0,u)});}return k;};

// ---------- Zahlen über dem Kopf
export const count=(list,o={})=>(g,q)=>{let e=null;for(const k of list)if(q.t>=k[0])e=k;if(!e||!e[1])return;
  const age=q.t-e[0],sz=o.s||1;let s=typeof e[1]==='function'?e[1](q.t):e[1];const roll=e[2]||0;s=s.replace(/#/g,(m,i)=>Math.floor(hash(Math.floor(q.t*12.5)*3.7+i*7)*10));
  if(age<roll){const f=Math.floor(q.t*25);s=s.replace(/\d/g,(m,i)=>Math.floor(hash(f*3.1+i*7+(o.seed||0)*13.7)*10));}
  const hot=/^00:0\d$/.test(s),z=1+.42*Math.max(0,1-age/.2)+(hot?.05*Math.sin(q.t*22):0);
  g.save();g.translate(0,q.shY-20.5+(o.y??-37)+Math.sin(q.t*4)*.8);g.scale(z*sz,z*sz);g.rotate(Math.sin(q.t*3)*.035);g.font='800 11px Poppins';const w=g.measureText(s).width+13;
  g.shadowColor=hot?'#ff4a20':'#ffb020';g.shadowBlur=26;g.beginPath();g.roundRect(-w/2,-9,w,18,9);const l=g.createLinearGradient(0,-9,0,9);l.addColorStop(0,hot?'#ff8a5c':'#ffe56b');l.addColorStop(1,hot?'#e8391f':'#ffb91f');g.fillStyle=l;g.fill();g.shadowBlur=0;
  g.strokeStyle=INK;g.lineWidth=1.6;g.stroke();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(-w/2+7,-6.4);g.lineTo(w/2-12,-6.4);g.stroke();
  g.fillStyle=hot?'#fff':INK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,.8);
  if(age<.35){g.globalAlpha=1-age/.35;g.strokeStyle='#fff3b0';g.lineWidth=1.5;for(let i=0;i<10;i++){const a=i*.628,r0=w*.45+age*34;g.beginPath();g.moveTo(Math.cos(a)*r0*1.1,Math.sin(a)*r0*.7);g.lineTo(Math.cos(a)*(r0+5)*1.1,Math.sin(a)*(r0+5)*.7);g.stroke();}}
  g.restore();};
export const all=(...f)=>(g,q)=>f.forEach(x=>x&&x(g,q));

// ---------- Texturen
const board=()=>tex(1264,488,(g,W,H)=>{g.fillStyle='#23604d';g.fillRect(0,0,W,H);const r=rng(4);for(let i=0;i<40;i++){g.fillStyle=`rgba(255,255,255,${r()*.05})`;g.save();g.translate(r()*W,r()*H);g.rotate(r()-.5);g.fillRect(0,0,240*r(),36);g.restore();}
  g.fillStyle='#fdfbe8';g.strokeStyle='#fdfbe8';g.font='700 78px Poppins';g.fillText('Textaufgaben',50,104);g.lineWidth=5;g.beginPath();g.moveTo(50,124);g.quadraticCurveTo(320,138,590,120);g.stroke();
  g.font='600 46px Poppins';g.fillText('a² + b² = c²',56,200);g.fillStyle='#ffd257';g.fillText('Zeit = Weg : Tempo',56,272);g.fillStyle='#9fe3ff';g.fillText('S. 42, Nr. 1 bis 7',56,344);g.fillStyle='#fdfbe8';g.fillText('27 · 3 = 81',56,420);
  g.lineWidth=6;g.beginPath();g.moveTo(760,400);g.lineTo(1080,400);g.lineTo(760,170);g.closePath();g.stroke();g.strokeRect(760,366,34,34);g.fillStyle='#ff9a7a';g.font='700 48px Poppins';g.fillText('a',716,300);g.fillText('b',900,456);g.fillText('c',938,262);
  g.strokeStyle='#ffd257';g.beginPath();g.arc(1150,110,62,0,7);g.stroke();for(let i=0;i<9;i++){const a=i*.7;g.beginPath();g.moveTo(1150+Math.cos(a)*76,110+Math.sin(a)*76);g.lineTo(1150+Math.cos(a)*98,110+Math.sin(a)*98);g.stroke();}});
const poster=(k)=>tex(300,390,(g,W,H)=>{const c=[['#1f8fa3','#ffd257'],['#e8512a','#fff1d6'],['#7a3fa8','#9fe3ff'],['#2f9a68','#ffe08a'],['#2b57c4','#ffb7a0']][k%5];g.fillStyle='#fff6e2';g.fillRect(0,0,W,H);g.fillStyle=c[0];g.fillRect(16,16,W-32,H-32);g.fillStyle=c[1];g.strokeStyle=c[1];g.lineWidth=9;
  if(k%5===0){g.beginPath();g.arc(150,160,86,0,7);g.stroke();for(const a of[.4,1,1.6]){g.beginPath();g.ellipse(150,160,86*Math.abs(Math.cos(a)),86,0,0,7);g.stroke();}g.fillRect(64,155,172,9);}
  if(k%5===1){for(let i=0;i<5;i++)g.fillRect(56+i*40,290-[60,120,90,170,210][i],28,[60,120,90,170,210][i]);}
  if(k%5===2){g.beginPath();g.arc(150,170,34,0,7);g.fill();for(const a of[0,1.05,2.1]){g.beginPath();g.ellipse(150,170,108,38,a,0,7);g.stroke();}}
  if(k%5===3){g.beginPath();g.moveTo(150,60);g.bezierCurveTo(270,120,250,250,150,300);g.bezierCurveTo(50,250,30,120,150,60);g.fill();g.strokeStyle=c[0];g.beginPath();g.moveTo(150,90);g.lineTo(150,310);g.stroke();}
  if(k%5===4){g.font='800 150px Poppins';g.textAlign='center';g.fillText('π',150,230);}
  g.fillRect(60,330,180,14);});
const LEAF=()=>new T.SphereGeometry(1,14,10);

// ---------- Klassenzimmer
export function klasse(){const r=SETS.classroom(),g=r.root,cs=['#e0762a','#2f77c4','#2f9a68','#e0a92e'],cx=[-2.4,-.8,.8,2.4];
  [...g.children].filter(o=>o.isGroup&&Math.abs(o.position.y-.72)<.001).forEach(o=>g.remove(o));
  g.add(plane(3.16,1.22,mat(board()),[-.4,1.76,-2.645]),box(3.3,.05,.12,'#a86c30',[-.4,1.06,-2.6]));
  for(let i=0;i<5;i++)g.add(box(.09,.022,.03,['#fff','#ffd257','#ff9a7a','#9fe3ff','#fff'][i],[-1.4+i*.17,1.1,-2.57],{rot:[0,i*.4,0]}));g.add(box(.2,.06,.09,'#7a4a2c',[.7,1.11,-2.57]));
  // dritte Reihe, Rückwand
  g.add(plane(7,2.6,mat(S.rough(7,2.6,'#a9a8b4')),[0,0,4],{rot:[-Math.PI/2,0,0]}));
  for(let i=0;i<4;i++)g.add(at(P.desk(cs[(i+2)%4]),cx[i],0,2.1),at(P.chair(cs[(i+3)%4],.42),cx[i],0,2.55,Math.PI));
  g.add(plane(7,3,mat(S.wall(7,3,{top:'#d9d5cc',low:'#7fae98',ink:'#d9d5cc',pat:'none',rail:1.05})),[0,1.5,4.4],{rot:[0,Math.PI,0]}),box(7,.05,.04,'#f2e2cc',[0,1.05,4.37],{cast:false}));
  for(let i=0;i<9;i++)g.add(box(.44,1.5,.34,cs[i%4],[-3+i*.46,.75,4.2]),box(.03,.12,.03,'#fff1d6',[-2.86+i*.46,.85,4.02]),box(.24,.02,.02,shade(cs[i%4],-.3),[-3+i*.46,1.25,4.02]),box(.24,.02,.02,shade(cs[i%4],-.3),[-3+i*.46,1.2,4.02]));
  g.add(at(P.door('#c8402c'),2.2,0,4.34,Math.PI));for(let i=0;i<5;i++)g.add(plane(.5,.65,mat(poster(i)),[-2.9+i*.72,2.15,4.36],{rot:[0,Math.PI,(hash(i)-.5)*.08]}));
  // Vorderwand: Poster, Uhr, Wimpel, Pult
  for(let i=0;i<4;i++)g.add(plane(.46,.6,mat(poster(i+1)),[1.75+i*.5,1.95,-2.64],{rot:[0,0,(hash(i+9)-.5)*.07]}));
  g.add(cyl(.24,.24,.05,'#2b57c4',[-2.75,2.35,-2.65],{rot:[Math.PI/2,0,0]}),cyl(.2,.2,.06,'#fff7e4',[-2.75,2.35,-2.645],{rot:[Math.PI/2,0,0]}));for(let i=0;i<12;i++)g.add(box(.014,.04,.01,INK,[-2.75+Math.sin(i*.5236)*.165,2.35+Math.cos(i*.5236)*.165,-2.61],{rot:[0,0,-i*.5236],cast:false}));
  const tri=new T.Shape();tri.moveTo(-.1,0);tri.lineTo(.1,0);tri.lineTo(0,-.22);const tg=new T.ShapeGeometry(tri);for(let i=0;i<26;i++){const x=-3.3+i*.264;g.add(mesh(tg,mat(['#e8512a','#f2b632','#35a39a','#7a3fa8','#2b57c4'][i%5],{side:2}),[x,2.86-Math.sin(((i%9)/8)*Math.PI)*.12,-2.6],{cast:false}));}
  g.add(at(P.diner(1.15,.55,.74,'#c98742'),2.15,0,-1.85),box(.3,.05,.22,'#d8412f',[2,.8,-1.85]),box(.27,.05,.2,'#2b57c4',[2.02,.85,-1.85],{rot:[0,.3,0]}),cyl(.05,.045,.11,'#fff6e6',[2.45,.83,-1.8]),ball(.055,'#d8312f',[2.3,.82,-1.7]),cyl(.006,.006,.05,'#5a3a1c',[2.3,.89,-1.7]));
  g.add(at(P.plant(1.15,5,'#2b57c4'),-3.05,0,-2.2),at(P.plant(.8,8,'#e0762a'),3.1,0,-1.55));
  const gl=grp(cyl(.09,.11,.04,'#7a4a2c',[0,.02,0]),cyl(.012,.012,.12,'#7a4a2c',[0,.09,0]),ball(.15,mat(tex(256,128,(q)=>{q.fillStyle='#2f86c9';q.fillRect(0,0,256,128);const r=rng(12);q.fillStyle='#58b04a';for(let i=0;i<11;i++){q.beginPath();q.ellipse(r()*256,20+r()*88,14+r()*22,8+r()*14,r()*3,0,7);q.fill();}})),[0,.27,0]));g.add(at(gl,2.65,1.03,-2.5));
  for(const z of[-1.2,1.1,3.2])for(const x of[-1.7,1.7])g.add(box(1.3,.05,.2,glow('#fff6dc'),[x,2.96,z],{cast:false}),box(1.38,.03,.28,'#e6e2da',[x,2.98,z],{cast:false}));
  // Kram auf den Tischen
  [-.6,.75,2.1].forEach((z,j)=>cx.forEach((x,i)=>{const h=k=>hash(i*5+j*17+k);g.add(box(.26,.012,.19,'#fffaf0',[x-.1+h(1)*.1,.732,z+.06],{rot:[0,(h(2)-.5)*.5,0]}),box(.26,.014,.19,cs[(i+j)%4],[x-.1+h(1)*.1+.13,.731,z+.05],{rot:[0,(h(3)-.5)*.5,0]}));
    if(h(4)>.35)g.add(cyl(.035,.03,.1,cs[(i+j+1)%4],[x+.36,.78,z-.1]),cyl(.006,.006,.16,'#f2b632',[x+.35,.84,z-.1],{rot:[.15,0,.2]}),cyl(.006,.006,.16,'#d8412f',[x+.37,.84,z-.09],{rot:[-.1,0,-.2]}));
    if(h(6)>.5)g.add(cyl(.032,.032,.2,['#35a39a','#ee7a35','#7a3fa8'][Math.floor(h(7)*3)],[x-.42,.83,z-.08]),cyl(.018,.018,.04,'#fff',[x-.42,.95,z-.08]));
    if(h(8)>.45)g.add(at(P.bag(['#d9a420','#c8402c','#2b8a5b','#7a3fa8'][Math.floor(h(9)*4)]),x+.62*(h(10)>.5?1:-1)*.8,0,z+.3,h(11)*2));}));
  return r;}

// ---------- Schulhof mit Erkerfenster im ersten Stock
export function hof(){const r=SETS.yard(),g=r.root;const br=mat(S.brick(13,3.2));
  g.add(box(13,3.2,1,br,[-1,4.7,-5.2],{r:0}),box(13.6,.22,1.7,'#d8502c',[-1,6.35,-5.1]));for(let i=0;i<5;i++)if(i!==2)g.add(at(P.window(1.3,1.2),-6+i*2.5,4.75,-4.67));
  // Erker: davor Brüstung, damit man nur den Oberkörper sieht
  g.add(plane(2,1.7,mat('#3a2a6a'),[-1,4.85,-4.66]),box(2.3,1.02,.14,mat(S.brick(2.3,1.02)),[-1,3.5,-4.12],{r:0}),box(.14,1.02,.6,'#c9592c',[-2.08,3.5,-4.4],{r:0}),box(.14,1.02,.6,'#c9592c',[.08,3.5,-4.4],{r:0}),box(2.5,.1,.3,'#fff4e0',[-1,4.05,-4.1]),box(2.5,.12,.75,'#d8502c',[-1,5.75,-4.35]),box(.1,1.7,.1,'#fff4e0',[-2.08,4.9,-4.15]),box(.1,1.7,.1,'#fff4e0',[.08,4.9,-4.15]),box(2.3,.14,.7,'#b04a24',[-1,2.95,-4.35]));
  for(let i=0;i<3;i++)g.add(plane(.4,.5,mat(poster(i+1)),[-1.65+i*.62,5.05,-4.64]));
  // Rasen mit Mähstreifen
  g.add(plane(13,3.1,mat(tex(1300,310,(q,W,H)=>{for(let x=0;x<W;x+=65){q.fillStyle=(x/65)%2?'#5cae3f':'#6cbf4a';q.fillRect(x,0,65,H);}const r=rng(3);for(let i=0;i<7000;i++){q.fillStyle=r()<.5?'rgba(30,90,20,.35)':'rgba(210,255,140,.3)';q.fillRect(r()*W,r()*H,2,5);}})),[0,.014,-2.55],{rot:[-Math.PI/2,0,0]}),box(13,.05,.08,'#e9e2d2',[0,.025,-1]));
  const lg=LEAF(),q=rng(5);for(let i=0;i<46;i++){const m=mesh(lg,mat(['#4f9c3a','#69b84a','#ffd257','#fff'][i%4<2?i%2:(q()<.5?2:3)]),[-6+q()*12,.05,-3.9+q()*2.7],{cast:false});const s=i%4<2?.05:.028;m.scale.set(s,s*1.3,s);g.add(m);}
  g.add(at(P.bush('#4aa63c'),-4.4,0,-3.9),at(P.bush('#3c9a38'),2.2,0,-4.2));
  const bin=grp(cyl(.17,.14,.55,'#2f77c4',[0,.28,0]),cyl(.185,.185,.05,'#24589a',[0,.56,0]));g.add(at(bin,-3,0,-.7),at(P.bag('#c8402c'),-1.1,0,-3.95,.4));
  return r;}

// ---------- Requisiten
const hedge=()=>{const g=grp(box(1.7,.85,.7,'#2f7d34',[0,.42,0],{r:.12})),r=rng(8),lg=LEAF();for(let i=0;i<230;i++){const s=.055+r()*.06,f=r();const x=(r()-.5)*1.8,y=.05+r()*.95,z=f<.65?.34+r()*.06:(r()-.5)*.7;const m=mesh(lg,mat(shade('#3f9a35',(r()-.45)*.45)),[x,f<.65?y:.86+r()*.1,z]);m.scale.set(s,s*.55,s*.8);m.rotation.set(r()*3,r()*3,r()*3);g.add(m);}g.add(blob(2.4,1.3,0,.1,.5));return g;};
export const katze=(g,open,blink)=>{g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=15;const G='#9aa0b4',D='#6d7390';
  g.fillStyle=G;g.beginPath();g.ellipse(256,440,118,120,0,0,7);g.stroke();g.fill();
  for(const s of[-1,1]){g.beginPath();g.moveTo(256+s*50,150);g.lineTo(256+s*150,52);g.lineTo(256+s*164,205);g.closePath();g.fillStyle=G;g.stroke();g.fill();g.beginPath();g.moveTo(256+s*92,142);g.lineTo(256+s*138,92);g.lineTo(256+s*144,168);g.closePath();g.fillStyle='#f3a3b5';g.fill();}
  g.beginPath();g.ellipse(256,240,166,140,0,0,7);g.fillStyle=G;g.stroke();g.fill();g.save();g.clip();g.strokeStyle=D;g.lineWidth=17;for(const x of[-34,0,34]){g.beginPath();g.moveTo(256+x,90);g.lineTo(256+x*.8,152);g.stroke();}for(const s of[-1,1])for(const y of[232,272]){g.beginPath();g.moveTo(256+s*180,y);g.lineTo(256+s*122,y+6);g.stroke();}g.fillStyle='#eceef6';g.beginPath();g.ellipse(256,318,74,56,0,0,7);g.fill();g.restore();
  g.strokeStyle=INK;g.fillStyle=INK;for(const s of[-1,1]){const x=256+s*68;if(blink){g.lineWidth=12;g.beginPath();g.moveTo(x-30,238);g.quadraticCurveTo(x,256,x+30,238);g.stroke();}else{g.beginPath();g.ellipse(x,240,31,37,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-9,226,12,0,7);g.arc(x+11,256,6,0,7);g.fill();g.fillStyle=G;g.beginPath();g.moveTo(x-44,184);g.lineTo(x+44,184);g.lineTo(x+s*44,196);g.lineTo(x-s*44,232);g.closePath();g.fill();g.fillStyle=INK;}
    g.lineWidth=15;g.beginPath();g.moveTo(x-s*36,218);g.lineTo(x+s*34,190);g.stroke();g.lineWidth=6;for(const k of[-1,0,1]){g.beginPath();g.moveTo(256+s*92,306+k*13);g.lineTo(256+s*196,298+k*26);g.stroke();}}
  g.fillStyle='#f27f97';g.beginPath();g.moveTo(240,286);g.lineTo(272,286);g.lineTo(256,302);g.closePath();g.fill();g.lineWidth=5;g.stroke();
  if(open){g.beginPath();g.ellipse(256,336,30,30,0,0,7);g.fillStyle=INK;g.fill();g.fillStyle='#f0627a';g.beginPath();g.ellipse(256,352,18,12,0,0,7);g.fill();g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.moveTo(256+s*20,314);g.lineTo(256+s*10,314);g.lineTo(256+s*14,328);g.fill();}}else{g.lineWidth=8;g.beginPath();g.moveTo(226,336);g.quadraticCurveTo(242,318,256,326);g.quadraticCurveTo(270,318,286,336);g.stroke();}
  for(const s of[-1,1]){g.beginPath();g.ellipse(256+s*62,470,38,32,0,0,7);g.fillStyle='#eceef6';g.lineWidth=12;g.stroke();g.fill();}
  g.fillStyle='#4aa63c';g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.ellipse(300,108,34,15,-.5,0,7);g.stroke();g.fill();};
const catTex=(open,blink)=>tex(512,512,g=>katze(g,open,blink));
const bits=(n,cols,geo,o={})=>{const g=grp(),ms=cols.map(c=>o.glow?glow(c):mat(c,{side:2}));for(let i=0;i<n;i++){const m=mesh(geo,ms[i%ms.length],[0,0,0],{cast:!!o.cast,recv:false});m.visible=false;g.add(m);}return g;};
export const props={
  klasse_uhr:()=>grp(grp(box(.012,.15,.01,'#e8412c',[0,.06,0],{cast:false})),grp(box(.02,.1,.01,INK,[0,.05,-.004],{cast:false}))),
  ladder:()=>{const g=grp();for(const x of[-.3,.3]){g.add(box(.055,1.5,.055,'#e39a35',[x,.75,.02],{rot:[-.09,0,0]}),box(.05,1.45,.05,'#b56f22',[x,.72,-.3],{rot:[.17,0,0]}),box(.09,.06,.1,'#d8412f',[x,.03,.1]));}
    for(let i=0;i<4;i++)g.add(box(.62,.045,.15,'#f3bd5c',[0,.13+i*.14,.09-i*.012]));g.add(box(.62,.04,.05,'#e39a35',[0,1.45,-.09]),box(.02,.02,.5,'#8a8799',[-.3,.7,-.12]),box(.02,.02,.5,'#8a8799',[.3,.7,-.12]));return g;},
  beamer:()=>{const c=grp();for(let i=0;i<9;i++)c.add(cyl(.013,.013,.09,'#2d2b55',[Math.sin(i*.6)*.05,-.07-i*.075,0],{rot:[0,0,Math.cos(i*.6)*.5]}));c.add(box(.05,.09,.03,'#f2b632',[.02,-.78,0]));c.position.set(.2,-.06,.1);
    return grp(cyl(.03,.03,1,'#8a8799',[0,.55,0]),box(.52,.19,.4,'#eceaf2',[0,0,0],{r:.05}),box(.5,.03,.38,'#c8c4d6',[0,-.09,0]),cyl(.085,.085,.05,'#2d2b55',[-.12,0,.21],{rot:[Math.PI/2,0,0]}),cyl(.06,.06,.06,'#7fb0ff',[-.12,0,.215],{rot:[Math.PI/2,0,0]}),ball(.014,glow('#ff3a20'),[.18,.03,.205]),...[0,1,2,3].map(i=>box(.1,.008,.01,'#8a8799',[.12,-.05+i*.022,.2])),c);},
  pen:()=>grp(cyl(.02,.02,.24,'#2f77c4',[0,0,0]),mesh(new T.ConeGeometry(.02,.05,16),mat('#f2d59a'),[0,-.145,0],{rot:[Math.PI,0,0]}),cyl(.021,.021,.03,'#c9ccd6',[0,.12,0]),cyl(.019,.019,.03,'#ef6a8a',[0,.15,0])),
  sparks:(n=26)=>bits(n,['#ffe56b','#fff8d0','#ff9a2e'],new T.BoxGeometry(.016,.016,.05),{glow:1}),
  papers:(n=22)=>bits(n,['#fffaf0','#fff1d6','#dff0ff'],new T.PlaneGeometry(.21,.29),{cast:1}),
  motes:(n=40)=>bits(n,['#fff3c4'],new T.SphereGeometry(.006,6,5),{glow:1}),
  grass:(n=60)=>bits(n,['#5cae3f','#86d05a','#3f8a2c'],new T.BoxGeometry(.015,.05,.008)),
  leaves:(n=26)=>bits(n,['#3f9a35','#69b84a','#2f7d34'],new T.SphereGeometry(.04,8,5)),
  smoke:(n=12)=>bits(n,['#e9e6f2','#c8c4d6'],new T.SphereGeometry(.1,14,10)),
  coins:(n=10)=>bits(n,['#ffcb3a','#f2a51e'],new T.CylinderGeometry(.045,.045,.012,20),{cast:1}),
  bag:()=>grp(box(.4,.42,.2,'#2f77c4',[0,.22,0],{r:.09}),box(.3,.2,.09,'#1f57a0',[0,.15,.11],{r:.04}),box(.26,.02,.02,'#ffd257',[0,.22,.155]),box(.03,.07,.02,'#ffd257',[.1,.19,.165]),box(.34,.02,.02,'#ffd257',[0,.36,.095]),box(.05,.3,.04,'#ffd257',[-.21,.2,.02],{rot:[0,0,.12]}),box(.05,.3,.04,'#ffd257',[.21,.2,.02],{rot:[0,0,-.12]}),mesh(new T.TorusGeometry(.055,.015,8,20),mat('#ffd257'),[0,.45,0]),cyl(.035,.035,.025,'#e8412c',[-.1,.32,.105],{rot:[Math.PI/2,0,0]})),
  stuhl:()=>P.chair('#e0762a',.42),
  mower:()=>{const g=grp(box(.62,.2,.42,'#d8312f',[0,.24,0],{r:.07}),box(.5,.05,.36,'#a81f22',[0,.13,0]),cyl(.12,.14,.14,'#3a3558',[.03,.41,0]),cyl(.1,.1,.03,'#f2b632',[.03,.49,0]),box(.3,.26,.34,'#3a3558',[-.42,.33,0],{r:.06}),box(.1,.05,.05,'#8a8799',[.3,.33,.14]));
    for(const x of[-.22,.24])for(const z of[-.24,.24])g.add(cyl(.105,.105,.06,'#241f3e',[x,.105,z],{rot:[Math.PI/2,0,0]}),cyl(.05,.05,.065,'#f2b632',[x,.105,z],{rot:[Math.PI/2,0,0]}));
    for(const z of[-.16,.16])g.add(cyl(.016,.016,.62,'#8a8799',[-.6,.5,z],{rot:[0,0,.95]}));g.add(cyl(.02,.02,.36,'#241f3e',[-.85,.68,0],{rot:[Math.PI/2,0,0]}),blob(1.2,.9,0,0,.5));return g;},
  fluegel:()=>{const f=(s)=>{const w=grp(box(.94,1.5,.05,'#fff4e0',[s*.47,0,0]),plane(.36,.62,glow('#bfe4fb'),[s*.27,.35,.03]),plane(.36,.62,glow('#bfe4fb'),[s*.69,.35,.03]),plane(.36,.62,glow('#a5d6f5'),[s*.27,-.35,.03]),plane(.36,.62,glow('#a5d6f5'),[s*.69,-.35,.03]));w.position.x=-s*.98;return w;};return grp(f(1),f(-1));},
  hedge, cat:()=>{const a=[[0,0],[1,0],[0,1]].map(([o,b])=>mat(catTex(o,b),{transparent:true,alphaTest:.3,side:2}));const m=mesh(new T.PlaneGeometry(.5,.5),a[0],[0,.25,0],{cast:false});m.userData.a=a;return grp(m);}
};

// ---------- Bewegung der Requisiten (t = Zeit im Shot)
const each=(o,f)=>o.children.forEach(f);
export const M={
  clock:(o,t)=>{o.children[0].rotation.z=-(Math.floor(t*2)/2+ease.out(clamp((t*2)%1*4))/2)*1.05;o.children[1].rotation.z=2;},
  motes:(o,t)=>each(o,(m,i)=>{m.visible=true;m.position.set(-2.6+hash(i)*5.2+Math.sin(t*.5+i)*.16,.5+hash(i+50)*2+Math.sin(t*.7+i*2)*.1,-2.2+hash(i+90)*4);}),
  sparks:(p,t0=0,t1=99)=>(o,t)=>each(o,(m,i)=>{const T0=.42+hash(i)*.25,c=t*1/T0+hash(i+5),u=c%1,n=Math.floor(c),st=t-u*T0;m.visible=st>=t0&&st<t1;const a=hash(i*3+n)*6.28,v=.5+hash(i+n*7)*1,vy=.5+hash(i*2+n)*1.6,s=u*T0;m.position.set(p[0]+Math.cos(a)*v*s,p[1]+vy*s-4.2*s*s,p[2]+Math.sin(a)*v*s*.5+.1);m.rotation.set(a,a*2,u*9);m.scale.setScalar(1.1*(1-u)+.2);}),
  burst:(p,t0,o2={})=>(o,t)=>each(o,(m,i)=>{const s=t-t0-(o2.spread||0)*hash(i+31);m.visible=s>=0;if(s<0)return;const a=hash(i)*6.28,v=(o2.v||1.6)*(.4+hash(i+9)*.9),q=(1-Math.exp(-2.4*s))/2.4,y=p[1]+(o2.up||2.4)*(.5+hash(i+3)*.8)*q*1.4-(o2.g||.75)*s*s;
    m.position.set(p[0]+Math.cos(a)*v*q+Math.sin(s*3+i)*(o2.sway??.1),Math.max(o2.floor??.03,y),p[2]+Math.sin(a)*v*q*(o2.dz??.7));m.scale.setScalar((o2.size||1)*clamp(s/.22+.1));const k=y>(o2.floor??.03)?1:0;m.rotation.set(k*(s*(4+hash(i)*5)+i)+(1-k)*-1.5,k*(s*3+i*2),k*Math.sin(s*5+i)+i);}),
  spray:(fn,o2={})=>(o,t)=>each(o,(m,i)=>{const L=o2.life||.6,c=t/L+hash(i),u=c%1,n=Math.floor(c),s=u*L,st=t-s;m.visible=st>=(o2.t0??-9)&&st<(o2.t1??99);const p=fn(st),a=(hash(i+n*3)-.5)*1.4;m.position.set(p[0]+(o2.dx??-1.4)*(.5+hash(i*2+n))*s,p[1]+(o2.vy??2)*(.4+hash(i+n))*s-4*s*s,p[2]+Math.sin(a)*1.6*s);m.rotation.set(i+s*14,s*11,i);m.scale.setScalar(o2.size||1);}),
  puff:(p,t0)=>(o,t)=>each(o,(m,i)=>{const s=t-t0-i*.03;m.visible=s>=0&&s<.9;m.position.set(p[0]+(hash(i)-.5)*.5*s*2,p[1]+s*(.6+hash(i+2)*.7),p[2]+(hash(i+4)-.5)*.3);m.scale.setScalar(Math.max(.01,(1+hash(i)*1.2)*Math.sin(clamp(s/.9)*3.14)));}),
  cat:(t0,o2={})=>(o,t)=>{const m=o.children[0],s=t-t0,open=(o2.meow||[]).some(([a,b])=>t>=a&&t<b);m.material=m.userData.a[open?1:(t*.9%1.6<.1?2:0)];m.position.y=.25+(open?.02*Math.sin(t*50):0);o.rotation.z=Math.sin(t*5)*.05;o.scale.setScalar((o2.s||1)*(open?1.08:1));}
};

// ---------- Overlays
const smear=(g,W,H,st,dx,dy,n=9)=>{const m=st.mid.getContext('2d');m.globalCompositeOperation='copy';m.drawImage(st.out,0,0);for(let i=1;i<=n;i++){const k=(i/n-.5)*2;g.globalAlpha=1/(i+1);g.drawImage(st.mid,dx*k,dy*k);}g.globalAlpha=1;};
export const overlays={
  // Wischer am Anfang (in) oder Ende eines Shots
  wipe:(g,W,H,t,o,sh,st)=>{const d=o.d||.16,u=clamp(t/d),k=o.out?u*u:(1-u)**2;if(k<.02)return;const m=st.mid.getContext('2d');m.globalCompositeOperation='copy';m.drawImage(st.out,0,0);const off=(o.out?-1:1)*k*W*.35*(o.x??1),oy=(o.out?-1:1)*k*H*.4*(o.y??0);g.drawImage(st.mid,off,oy);if(off>0)g.drawImage(st.mid,0,0,2,H,0,0,off,H);if(off<0)g.drawImage(st.mid,W-2,0,2,H,W+off,0,-off+1,H);if(oy>0)g.drawImage(st.mid,0,0,W,2,0,0,W,oy);if(oy<0)g.drawImage(st.mid,0,H-2,W,2,0,H+oy,W,-oy+1);smear(g,W,H,st,k*W*.12*(o.x??1),k*H*.12*(o.y??0));},
  zoomblur:(g,W,H,t,o,sh,st)=>{const u=1-clamp(t/(o.d||.2));if(u<.03)return;const m=st.mid.getContext('2d');m.globalCompositeOperation='copy';m.drawImage(st.out,0,0);for(let i=1;i<=8;i++){const s=1+u*.022*i;g.globalAlpha=1/(i+1);g.drawImage(st.mid,W/2-W*s/2,H/2-H*s/2,W*s,H*s);}g.globalAlpha=1;},
  // Große Zahl knallt ins Bild
  num:(g,W,H,t,o)=>{const u=clamp(t/.13),s=lerp(3.4,1,ease.out(u))*(1+t*.12),jit=t<.3?Math.sin(t*120)*(.3-t)*H*.06:0;g.translate(o.x*W+jit,o.y*H-jit*.6);if(t>.05&&t<.45){const r=ease.out((t-.05)/.4);g.globalAlpha=1-r;g.strokeStyle='#fff3b0';g.lineWidth=H*.022*(1-r)+1;g.beginPath();g.arc(0,0,H*(.13+r*.34),0,7);g.stroke();}
    g.globalAlpha=u;g.rotate((o.rot??-.09)+Math.sin(t*9)*.02);g.scale(s,s);g.font=`800 ${H*(o.size||.4)}px Poppins`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.fillStyle='rgba(43,9,106,.45)';g.fillText(o.text,H*.014,H*.03);g.strokeStyle=INK;g.lineWidth=H*.05;g.strokeText(o.text,0,0);const l=g.createLinearGradient(0,-H*.16,0,H*.16);l.addColorStop(0,'#fff0a0');l.addColorStop(.5,'#ffc428');l.addColorStop(1,'#ff6a1e');g.fillStyle=l;g.fillText(o.text,0,0);},
  // Schnelle Linien aus einer Richtung
  dash:(g,W,H,t,o)=>{const f=Math.floor(t*25);g.strokeStyle='rgba(255,255,255,.8)';g.lineCap='round';for(let i=0;i<16;i++){const y=hash(i+f*3)*H,x=hash(i*7+f)*W,l=W*(.08+hash(i+f)*.22);if(Math.abs(y-H/2)<H*.2)continue;g.lineWidth=H*(.002+hash(i)*.006);g.beginPath();if(o.v){g.moveTo(y*W/H,x*H/W);g.lineTo(y*W/H,x*H/W+l*.6);}else{g.moveTo(x,y);g.lineTo(x+l,y);}g.stroke();}},
  // Eigene Arme im Bild (Ich-Perspektive)
  arms:(g,W,H,t,o)=>{const u=ease.out(clamp(t/(o.d||.5))),k=H/1080,b=Math.sin(t*24)*26*(1-u*.6);for(const s of[-1,1]){const x0=W/2+s*W*.42,y0=H*1.12,x1=W/2+s*lerp(W*.33,W*.13,u),y1=lerp(H*.98,H*.6,u)+s*b*k;const a=Math.atan2(y1-y0,x1-x0);g.lineCap='round';g.strokeStyle=INK;g.lineWidth=212*k;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='#ff6a10';g.lineWidth=190*k;g.stroke();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=30*k;g.beginPath();g.moveTo(x0+s*24*k,y0);g.lineTo(x1+s*30*k,y1+30*k);g.stroke();
      g.save();g.translate(x1,y1);g.rotate(a);g.scale(k,k);g.lineWidth=12;g.strokeStyle=INK;for(const[q,l]of[[-.5,150],[-.16,190],[.18,186],[.5,150]]){g.lineCap='round';g.beginPath();g.moveTo(80,q*110);g.lineTo(80+Math.cos(q)*l,q*110+Math.sin(q)*l*.6);g.lineWidth=74;g.strokeStyle=INK;g.stroke();g.lineWidth=52;g.strokeStyle='#ffd9bd';g.stroke();}g.beginPath();g.moveTo(40,-s*60*-1);g.lineTo(110,s*140);g.lineWidth=76;g.strokeStyle=INK;g.stroke();g.lineWidth=54;g.strokeStyle='#ffd9bd';g.stroke();g.beginPath();g.ellipse(72,0,92,86,0,0,7);g.lineWidth=20;g.strokeStyle=INK;g.stroke();g.fillStyle='#ffd9bd';g.fill();g.beginPath();g.roundRect(-46,-104,56,208,24);g.lineWidth=20;g.stroke();g.fillStyle='#e05500';g.fill();g.restore();}},
  shine:(g,W,H,t,o)=>{const u=clamp(t/.55);if(u>=1)return;const r=H*.17*Math.sin(u*Math.PI);g.translate(o.x*W,o.y*H);g.rotate(u*1.6);g.fillStyle='#fffbe0';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.16:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.fill();},
  schweiss:(g,W,H,t,o)=>{for(let i=0;i<4;i++){const u=(t*1.6+i*.27)%1,x=(o.x+(i-1.5)*.11)*W,y=(o.y+u*u*.3)*H,r=H*.017*(1-u*.4);g.globalAlpha=1-u;g.beginPath();g.moveTo(x,y-r*2);g.quadraticCurveTo(x+r*1.6,y+r,x,y+r);g.quadraticCurveTo(x-r*1.6,y+r,x,y-r*2);g.fillStyle='#9fdcff';g.strokeStyle=INK;g.lineWidth=H*.004;g.fill();g.stroke();}}
};

// ---------- Wettliste, Vollbild
export const inserts={
  liste:(g,W,H,t,sh)=>{const l=g.createLinearGradient(0,0,W,H);l.addColorStop(0,'#c98742');l.addColorStop(1,'#8a4f24');g.fillStyle=l;g.fillRect(0,0,W,H);for(let i=0;i<9;i++){g.fillStyle=`rgba(60,20,20,${.06+hash(i)*.08})`;g.fillRect(0,hash(i+3)*H,W,H*.012);}
    const k=H/1080,z=lerp(1.02,1.3,ease.io(clamp(t/sh.dur)));g.translate(W/2,H/2);g.rotate(lerp(-.09,.03,ease.io(clamp(t/sh.dur))));g.scale(k*z,k*z);g.translate(lerp(60,-60,clamp(t/sh.dur)),lerp(40,-30,clamp(t/sh.dur)));
    g.fillStyle='rgba(40,10,40,.35)';g.fillRect(-520,-410,1080,860);g.fillStyle='#fffaf0';g.fillRect(-540,-430,1080,860);g.strokeStyle='#cfd8f0';g.lineWidth=3;for(let y=-330;y<430;y+=62){g.beginPath();g.moveTo(-540,y);g.lineTo(540,y);g.stroke();}g.strokeStyle='#f2a3a3';g.beginPath();g.moveTo(-440,-430);g.lineTo(-440,430);g.stroke();
    g.fillStyle=INK;g.font='800 82px Poppins';g.textAlign='left';g.fillText('Krügers Haare',-405,-300);g.strokeStyle='#e8412c';g.lineWidth=9;g.beginPath();g.moveTo(-405,-272);g.quadraticCurveTo(-100,-250,230,-280);g.stroke();
    const ro=(y,n,c,t0,dt,name)=>{g.fillStyle=c;g.font='800 92px Poppins';g.fillText(name,-405,y);for(let i=0;i<n;i++){const u=clamp((t-t0-i*dt)/.07);if(!u)continue;const x=70+Math.floor(i/5)*180+(i%5)*30;g.strokeStyle=INK;g.lineWidth=11;g.lineCap='round';g.beginPath();if(i%5===4){g.moveTo(x-140,y+6);g.lineTo(x-140+160*u,y+6-78*u);}else{g.moveTo(x,y-74);g.lineTo(x+hash(i)*8,y-74+78*u);}g.stroke();}};
    ro(-110,4,'#2f9a68',.05,.1,'echt');ro(70,13,'#e8412c',.12,.085,'falsch');
    // Hand mit Stift
    const i=Math.min(12,Math.max(0,(t-.12)/.085)),hx=70+Math.floor(i/5)*180+(i%5)*30,hy=20+Math.abs(Math.sin(t*37))*50;g.save();g.translate(hx,hy);g.rotate(.5);g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=46;g.beginPath();g.moveTo(8,-14);g.lineTo(190,-250);g.stroke();g.strokeStyle='#ffc83d';g.lineWidth=28;g.stroke();g.fillStyle=INK;g.beginPath();g.moveTo(-4,4);g.lineTo(2,-28);g.lineTo(26,-10);g.fill();
    g.beginPath();g.ellipse(190,-20,150,110,.4,0,7);g.fillStyle='#ffd9bd';g.lineWidth=14;g.strokeStyle=INK;g.stroke();g.fill();for(let q=0;q<3;q++){g.beginPath();g.moveTo(150,-70+q*46);g.lineTo(66,-96+q*40);g.lineWidth=70;g.strokeStyle=INK;g.stroke();g.lineWidth=46;g.strokeStyle='#ffd9bd';g.stroke();}g.beginPath();g.moveTo(330,40);g.lineTo(800,330);g.lineWidth=236;g.strokeStyle=INK;g.stroke();g.lineWidth=210;g.strokeStyle='#ff6a10';g.stroke();g.restore();
    // Münzen am Rand
    for(let q=0;q<5;q++){const u=clamp((t-.1*q)/.25),x=-460+q*70+(q%2)*24,y=330-(1-ease.out(u))*600;g.beginPath();g.ellipse(x,y,48,44,0,0,7);g.fillStyle='#ffcb3a';g.strokeStyle=INK;g.lineWidth=10;g.stroke();g.fill();g.fillStyle='#c98a12';g.font='800 46px Poppins';g.textAlign='center';g.fillText('€',x,y+17);}}
};
