// 2D ink puppet. Units: a grown-up is 100 units tall, feet at (0,0), y goes up as negative numbers.
import {INK,clamp,lerp,shade,mix,rng,hash} from './util.js';
const LW=.78, R=21;                         // outline weight, head radius
export const POSES={
  idle:{hL:[-17,-28],hR:[17,-28],gL:'relax',gR:'relax',feet:'stand'},
  walk:{feet:'walk',hL:[-17,-30],hR:[17,-30],gL:'relax',gR:'relax'},
  shrug:{hL:[-29,-46],hR:[29,-46],gL:'open',gR:'open',lift:2},
  armsOut:{hL:[-37,-50],hR:[37,-50],gL:'open',gR:'open'},
  cheer:{hL:[-25,-80],hR:[25,-80],gL:'fist',gR:'fist',lift:2},
  panic:{hL:[-24,-86],hR:[24,-86],gL:'open',gR:'open',lift:1},
  crossed:{hL:[7,-43],hR:[-7,-40],gL:'fist',gR:'fist'},
  hips:{hL:[-13,-34],hR:[13,-34],gL:'fist',gR:'fist'},
  think:{hR:[7,-60],gR:'fist',hL:[4,-42],gL:'fist'},
  pointR:{hR:[39,-54],gR:'point',hL:[-17,-28],gL:'relax'},
  pointL:{hL:[-39,-54],gL:'point',hR:[17,-28],gR:'relax'},
  pointUp:{hR:[21,-72],gR:'pointUp',hL:[-13,-34],gL:'fist'},
  facepalm:{hR:[3,-80],gR:'open',hL:[-17,-28],gL:'relax',tilt:6},
  wave:{hR:[27,-76],gR:'open',hL:[-17,-28],gL:'relax'},
  phone:{hL:[-5,-46],hR:[7,-46],gL:'fist',gR:'fist'},
  clasp:{hL:[-3,-41],hR:[4,-41],gL:'fist',gR:'fist'},
  behind:{hL:[-13,-36],hR:[13,-36],gL:'none',gR:'none'},
  crouch:{feet:'crouch',drop:11,hL:[-34,-47],hR:[34,-47],gL:'open',gR:'open'},
  sit:{feet:'sit',drop:13,hL:[-10,-33],hR:[10,-33],gL:'relax',gR:'relax'},
  snap:{hR:[26,-66],gR:'fist',hL:[-17,-28],gL:'relax'}
};
export const FACES={ // brows [left height, left tilt, right height, right tilt], kink = raised corner brow
  smug:{eyes:'lid',mouth:'smirk',brow:[0,0,2.5,0],kink:1}, flat:{eyes:'lid',mouth:'flat',brow:[0,0,0,0]},
  worried:{eyes:'wide',mouth:'small',brow:[2,-14,2,-14]}, scared:{eyes:'wide',mouth:'o',brow:[4,-12,4,-12]},
  happy:{eyes:'arc',mouth:'open',brow:[2,0,2,0]}, sweet:{eyes:'wide',mouth:'smile',brow:[2,-4,2,-4]},
  angry:{eyes:'lid',mouth:'grit',brow:[-2,18,-2,18]}, yell:{eyes:'wide',mouth:'shout',brow:[0,18,0,18]},
  sad:{eyes:'wide',mouth:'sad',brow:[1,-20,1,-20],shine:1}, closed:{eyes:'closed',mouth:'flat',brow:[1,0,1,0]},
  relief:{eyes:'closed',mouth:'smile',brow:[2,-8,2,-8]}, smile:{eyes:'lid',mouth:'smile',brow:[1,0,1,0]}
};
const def={skin:'#fffaf4',hair:'short',hairCol:'#5b3218',top:'tee',topCol:'#e8622c',trim:'#fff1d6',pants:'#3a3d5e',shoes:'#38355c',scale:1};
function outline(g,fill,lw=LW){g.lineJoin='round';g.lineCap='round';g.strokeStyle=INK;g.lineWidth=lw*2;g.stroke();g.fillStyle=fill;g.fill();}
function ik(ax,ay,bx,by,l1,l2,bend){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01;const s=Math.max(1,d/(l1+l2)*1.002);l1*=s;l2*=s;
  const a=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),h=Math.acos(a)*bend,t=Math.atan2(dy,dx)+h;return[ax+Math.cos(t)*l1,ay+Math.sin(t)*l1];}
function limb(g,p,w,col,hi=.16){ // tube with ink outline, dark edge and one light streak
  const path=()=>{g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.lineTo(...p[2]);};
  g.lineJoin='round';g.lineCap='round';path();g.strokeStyle=INK;g.lineWidth=w+LW*2;g.stroke();
  path();g.strokeStyle=shade(col,-.2);g.lineWidth=w;g.stroke();
  g.save();g.translate(w*.09,-w*.05);path();g.strokeStyle=col;g.lineWidth=w*.78;g.stroke();g.restore();
  g.save();g.translate(w*.16,-w*.1);g.globalAlpha=hi;g.strokeStyle='#fff';g.lineWidth=w*.2;
  for(const [a,b] of [[p[0],p[1]],[p[1],p[2]]]){g.beginPath();g.moveTo(lerp(a[0],b[0],.15),lerp(a[1],b[1],.15));g.lineTo(lerp(a[0],b[0],.8),lerp(a[1],b[1],.8));g.stroke();}g.restore();
}
function capsule(g,x,y,a,l,w,fill){g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);
  g.strokeStyle=INK;g.lineWidth=w+LW*1.5;g.stroke();g.strokeStyle=fill;g.lineWidth=w;g.stroke();}
function hand(g,x,y,dir,kind,side,skin){ // dir = forearm angle; four fingers and a thumb as outlined sausages
  if(kind==='none')return; const s=shade(skin,-.05),k=side;g.save();g.translate(x,y);g.rotate(dir);
  const palm=()=>{g.beginPath();g.ellipse(2.2,0,3.7,3.4,0,0,7);outline(g,skin,LW*.75);};
  if(kind==='open'){for(const[a,l]of[[-.62,4.4],[-.2,5.4],[.2,5.2],[.6,4.2]])capsule(g,4,a*4.2,a,l,2.5,skin);palm();capsule(g,1.6,-k*3,-k*1.35,3.8,2.6,skin);}
  else if(kind==='point'||kind==='pointUp'){palm();capsule(g,4.4,-k*1.8,0,6.4,2.6,skin);for(const i of[-.1,1.1,2.2])capsule(g,4.6,k*i,k*1.5,.9,2.7,s);capsule(g,2.5,-k*3,-k*.4,2.4,2.5,skin);}
  else if(kind==='fist'){palm();for(const i of[-2.3,-.8,.8,2.3])capsule(g,4.6,i,Math.PI/2,.5,2.7,skin);capsule(g,2.4,-k*2.6,.5*k,3,2.6,s);}
  else if(kind==='thumb'){palm();for(const i of[-1.8,-.3,1.2,2.5])capsule(g,4.4,i,Math.PI/2,.5,2.6,skin);capsule(g,2.4,-k*2.8,-k*1.5,4.6,2.7,skin);}
  else{for(const i of[-2,-.6,.9,2.3])capsule(g,3.8,i,k*.12,2.8,2.5,skin);palm();capsule(g,2,-k*2.7,-k*.45,3.2,2.5,skin);}
  g.restore();
}
function plaid(g,c,x,y,w,h){g.save();g.clip();g.lineWidth=1;for(let i=-2;i<w/4+2;i++){g.globalAlpha=.35;g.strokeStyle=i%2?shade(c,.35):shade(c,-.5);g.beginPath();g.moveTo(x+i*4,y);g.lineTo(x+i*4+1,y+h);g.stroke();}
  for(let i=0;i<h/4;i++){g.strokeStyle=i%2?shade(c,.35):shade(c,-.5);g.beginPath();g.moveTo(x-9,y+i*4);g.lineTo(x+w+9,y+i*4);g.stroke();}g.restore();}
function strands(g,n,r,col,x0=0){g.strokeStyle=shade(col,-.28);g.lineWidth=.45;for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*2;g.beginPath();g.moveTo(x0,-r*.98);g.quadraticCurveTo(x0+u*r*.8,-r*.7,u*r*.98,r*.5);g.stroke();}}
function curls(g,cx,cy,rx,ry,a0,a1,n,s,col,seed=3){const r=rng(seed);for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);g.beginPath();g.arc(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,s*(.85+r()*.35),0,7);outline(g,col);}
  for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);g.beginPath();g.arc(cx+Math.cos(a)*rx*.97,cy+Math.sin(a)*ry*.97,s*.86,0,7);g.fillStyle=col;g.fill();g.beginPath();g.arc(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,s*.5,3.6,5.6);g.strokeStyle=shade(col,.25);g.lineWidth=.8;g.stroke();}}
// hair drawn behind the head
function hairBack(g,c,yaw){const h=c.hair,col=c.hairCol;
  if(h==='long'){g.beginPath();g.moveTo(-R*1.02,-4);g.bezierCurveTo(-R*1.2,R,-R*1.05,R*1.7,-R*.75,R*1.95);g.lineTo(R*.75,R*1.95);g.bezierCurveTo(R*1.05,R*1.7,R*1.2,R,R*1.02,-4);g.closePath();outline(g,shade(col,-.14));}
  if(h==='ponytail'){const s=yaw>0?-1:1;g.beginPath();g.moveTo(s*4,-R*.95);g.bezierCurveTo(s*14,-R*1.75,s*33,-R*1.2,s*29,R*.1);g.bezierCurveTo(s*28,R*.8,s*24,R*.9,s*22,R*1.1);g.bezierCurveTo(s*23,R*.2,s*20,-R*.5,s*10,-R*.8);g.closePath();outline(g,col);}
  if(h==='buns'){for(const s of[-1,1]){g.beginPath();g.arc(s*R*.86,-R*.86,8,0,7);outline(g,col);g.beginPath();g.arc(s*R*.86,-R*.86,4.6,3.5,5.6);g.strokeStyle=shade(col,.22);g.lineWidth=1.1;g.stroke();}}
  if(h==='bun'){g.beginPath();g.arc(0,-R*1.22,7.4,0,7);outline(g,col);}
  if(h==='curls')curls(g,0,-1,R*1.02,R*1.02,2.75,6.68,13,6.6,col);
  if(h==='granny')curls(g,0,-1,R*1.02,R*1.0,2.5,6.93,15,5.2,col,8);
}
// hair painted on the head disc (clipped) plus small outside shapes
function hairFront(g,c,yaw,back){const h=c.hair,col=c.hairCol,x=yaw*R*.5;if(h==='bald')return;
  g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();
  g.beginPath();
  if(back){g.rect(-R,-R,2*R,h==='long'||h==='bob'||h==='ponytail'?2*R:R*1.52);}
  else if(h==='bob'||h==='long'){g.rect(-R,-R,2*R,2*R);g.moveTo(x+R*.74,R*.1);g.bezierCurveTo(x+R*.72,-R*.42,x+R*.2,-R*.5,x-R*.1,-R*.56);g.bezierCurveTo(x-R*.5,-R*.45,x-R*.76,-R*.3,x-R*.76,R*.12);g.bezierCurveTo(x-R*.74,R*.75,x-R*.35,R*1.02,x,R*1.05);g.bezierCurveTo(x+R*.4,R*1.02,x+R*.74,R*.7,x+R*.74,R*.1);}
  else if(h==='ponytail'){g.moveTo(-R,-R);g.lineTo(R,-R);g.lineTo(R,R*.1);g.bezierCurveTo(R*.86+x*.3,-R*.35,x+R*.5,-R*.5,x+R*.2,-R*.52);g.bezierCurveTo(x-R*.2,-R*.3,x-R*.6,-R*.15,-R*.88+x*.2,R*.22);g.lineTo(-R,R*.2);}
  else if(h==='curls'||h==='granny'||h==='buns'){g.moveTo(-R,-R);g.lineTo(R,-R);g.lineTo(R,-R*.1);g.bezierCurveTo(x+R*.7,-R*.52,x+R*.3,-R*.6,x,-R*.6);g.bezierCurveTo(x-R*.3,-R*.6,x-R*.7,-R*.52,-R,-R*.1);}
  else if(h==='cowlick'){g.moveTo(-R,-R);g.lineTo(R,-R);g.lineTo(R,-R*.05);g.lineTo(x+R*.78,-R*.42);g.lineTo(x+R*.52,-R*.3);g.lineTo(x+R*.36,-R*.58);g.lineTo(x+R*.05,-R*.36);g.lineTo(x-R*.18,-R*.62);g.lineTo(x-R*.52,-R*.32);g.lineTo(x-R*.7,-R*.5);g.lineTo(-R,-R*.02);}
  else{g.moveTo(-R,-R);g.lineTo(R,-R);g.lineTo(R,-R*.12);g.quadraticCurveTo(x+R*.5,-R*.62,x-R*.1,-R*.52);g.quadraticCurveTo(x-R*.6,-R*.4,-R,R*.05);}
  g.closePath();g.strokeStyle=INK;g.lineWidth=LW*1.7;g.stroke();g.fillStyle=col;g.fill('evenodd');
  g.save();g.clip('evenodd');strands(g,h==='curls'||h==='granny'?0:9,R,col,-x*.4);
  const s=g.createLinearGradient(-R,0,R,0);s.addColorStop(0,'rgba(25,4,70,.32)');s.addColorStop(.35,'rgba(25,4,70,0)');s.addColorStop(1,'rgba(255,240,210,.16)');g.fillStyle=s;g.fillRect(-R,-R,2*R,2*R);
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.arc(1,2,R*.86,-1.25,-.72);g.stroke();
  g.restore();g.restore();
  if(h==='cowlick'){g.beginPath();g.moveTo(-6,-R*.93);g.quadraticCurveTo(-7,-R*1.42,3,-R*1.5);g.quadraticCurveTo(-1,-R*1.22,2,-R*1.12);g.quadraticCurveTo(6,-R*1.36,12,-R*1.3);g.quadraticCurveTo(7,-R*1.1,8,-R*.9);outline(g,col);g.fillStyle=col;g.fillRect(-5.6,-R*.98,13,3);}
  if(h==='cap'||h==='beanie'){const cc=c.hat||'#3d7bd9';g.beginPath();g.arc(0,0,R*1.04,Math.PI*1.02,Math.PI*1.98);g.quadraticCurveTo(0,-R*.55,-R*1.04,-R*.07);g.closePath();outline(g,cc);
    if(h==='beanie'){rr2(g,-R*1.06,-R*.38,R*2.12,7,3.5);outline(g,shade(cc,.12));g.beginPath();g.arc(0,-R*1.14,4,0,7);outline(g,shade(cc,.3));}
    else if(!back){const s=yaw>=0?1:-1;g.beginPath();g.ellipse(x+s*7,-R*.36,R*.95,4.2,s*.05,0,7);outline(g,shade(cc,-.35));}}
}
function rr2(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function eye(g,x,y,sx,p,s,look,blink,lash){g.save();g.translate(x,y);g.scale(sx,1);g.fillStyle=INK;g.strokeStyle=INK;g.lineCap='round';
  let e=p.eyes;if(blink&&e!=='arc')e='closed';
  if(e==='wide'){g.beginPath();g.ellipse(look[0],look[1],3.6,5.2,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(look[0]-1.1,look[1]-2,1.25,1.6,0,0,7);g.fill();g.beginPath();g.arc(look[0]+1.2,look[1]+1.7,.7,0,7);g.fill();
    if(p.shine){g.globalAlpha=.75;g.beginPath();g.ellipse(look[0],look[1]+3.4,2.3,1.1,0,0,7);g.fill();}}
  else if(e==='lid'){g.beginPath();g.arc(look[0],-1,4.1,0,Math.PI);g.fill();g.lineWidth=2.2;g.beginPath();g.moveTo(-5.1,-1.2);g.lineTo(5.1,-1.2);g.stroke();g.fillStyle='rgba(190,150,225,.85)';g.beginPath();g.arc(look[0]+1.1,.9,.8,0,7);g.fill();}
  else if(e==='closed'){g.lineWidth=1.8;g.beginPath();g.moveTo(-4.4,0);g.quadraticCurveTo(0,2.6,4.4,0);g.stroke();}
  else if(e==='arc'){g.lineWidth=2;g.beginPath();g.moveTo(-4,1.4);g.quadraticCurveTo(0,-4.6,4,1.4);g.stroke();}
  if(lash&&e!=='arc'){g.lineWidth=1;for(const a of[0,1]){g.beginPath();g.moveTo(s*4.4,-1.5-a);g.lineTo(s*(6.6-a*.6),-3-a*1.6);g.stroke();}}
  g.restore();}
function mouth(g,k,o,sk){g.lineCap='round';g.lineJoin='round';g.strokeStyle=INK;g.fillStyle=INK;g.lineWidth=2;
  if(o>.08){k=k==='shout'||k==='open'?k:'talk';}
  g.beginPath();
  if(k==='smirk'){g.moveTo(-3.6,.6);g.quadraticCurveTo(1,3,4,-1.8);g.stroke();}
  else if(k==='smile'){g.moveTo(-4,-.6);g.quadraticCurveTo(0,3.6,4,-.6);g.stroke();}
  else if(k==='flat'){g.moveTo(-2.8,0);g.lineTo(2.8,0);g.stroke();}
  else if(k==='small'){g.moveTo(-1.8,.6);g.quadraticCurveTo(0,-.7,1.8,.6);g.stroke();}
  else if(k==='sad'){g.moveTo(-3.6,1.6);g.quadraticCurveTo(0,-1.8,3.6,1.6);g.stroke();}
  else if(k==='o'){g.ellipse(0,1,2.3,3,0,0,7);g.fill();}
  else if(k==='grit'){g.roundRect(-4.6,-1.6,9.2,4,1.8);g.stroke();g.fillStyle='#fff';g.fill();g.lineWidth=.7;g.beginPath();for(const x of[-2,0,2]){g.moveTo(x,-1.6);g.lineTo(x,2.4);}g.stroke();}
  else{const w=k==='shout'?5.4:k==='open'?4.8:2.6+o*1.2,h=k==='shout'?7+o*2:k==='open'?5.4+o:1.6+o*4.2;g.moveTo(-w,-1);g.quadraticCurveTo(0,-1.9,w,-1);g.quadraticCurveTo(w*.75,h,0,h);g.quadraticCurveTo(-w*.75,h,-w,-1);g.fill();
    if(h>3.6){g.save();g.clip();g.fillStyle='#f0627a';g.beginPath();g.ellipse(0,h,w*.62,h*.36,0,0,7);g.fill();g.restore();}}
}
export function drawChar(g,spec,p,t){ // g already scaled to units with feet at the origin
  const c={...def,...spec},yaw=clamp(p.yaw||0,-1,1),back=!!p.back,sd=c.seed||1,br=Math.sin(t*2.3+sd)*.5;
  const drop=p.drop||0,lift=(p.lift||0),lean=(p.lean||0)*Math.PI/180,sq=1+(p.squash||0),nar=1-Math.abs(yaw)*.2,bw=c.build||1;
  const hipY=-31+drop, shY=-55+drop-lift-br*.4;
  g.save();g.scale(1/Math.sqrt(sq),sq);
  // legs
  const legs=[];const ph=t*(p.pace||9)+sd;
  for(const s of[-1,1]){let fx=s*6*nar,fy=-2,hx=s*5.4*nar*bw,bend=-s*.0001-(yaw||s*.01)*1;
    if(p.feet==='walk'){const q=Math.sin(ph+(s>0?Math.PI:0));fx=(yaw?Math.sign(yaw):1)*q*(yaw?11:3)+s*(yaw?1:5);fy=-2-Math.max(0,Math.cos(ph+(s>0?Math.PI:0)))*5;}
    if(p.feet==='crouch')fx=s*15; if(p.feet==='sit'){fx=s*7+yaw*13;fy=-2;}
    if(p.feet==='kick'&&s>0){fx=20;fy=-14;}
    const kn=ik(hx,hipY,fx,fy-2,15,15,p.feet==='crouch'?(s>0?-1:1):(yaw>=0?-1:1)*(Math.abs(yaw)>.15||p.feet==='sit'?1:.0));legs.push([s,[hx,hipY],p.feet==='stand'||(!p.feet)?[(hx+fx)/2,(hipY+fy)/2]:kn,[fx,fy-2]]);}
  if(c.top!=='robe')for(const[s,a,b,d]of legs){const lc=s*(yaw||1)<0?shade(c.pants,-.18):c.pants;
    const dir=yaw?Math.sign(yaw):s;g.beginPath();g.roundRect(d[0]+(dir>0?-4.5:-7.5),d[1]-2.6,12,6.4,3.2);outline(g,c.shoes);g.fillStyle='#fff';g.fillRect(d[0]+(dir>0?-3.6:-6.6),d[1]+2.1,10.2,1.5);
    limb(g,[a,b,[d[0],d[1]-3]],9.4*bw,lc,.1);}
  // upper body leans from the hips
  g.translate(0,hipY);g.rotate(lean);g.translate(0,-hipY);
  const bodyW=14.5*nar*bw,top=shY-1.5,bot=hipY+3,long=c.top==='dress'?9:c.top==='cardigan'?4:0;
  const torso=()=>{g.beginPath();g.moveTo(-bodyW*.78,top);g.quadraticCurveTo(0,top-3,bodyW*.78,top);g.quadraticCurveTo(bodyW*1.06,top+3,bodyW*1.02,top+12);g.lineTo(bodyW*(long?1.28:1.04),bot+long-2);g.quadraticCurveTo(0,bot+long+2.4,-bodyW*(long?1.28:1.04),bot+long-2);g.lineTo(-bodyW*1.02,top+12);g.quadraticCurveTo(-bodyW*1.06,top+3,-bodyW*.78,top);g.closePath();};
  if(c.hair==='long'||c.hair==='ponytail'){}
  const headX=yaw*2.4+(p.headX||0),headY=shY-20.5+(p.headY||0)+br*.5,tilt=((p.tilt||0)+Math.sin(t*1.3+sd*2)*.9)*Math.PI/180;
  if(!back){g.save();g.translate(headX,headY);g.rotate(tilt);hairBack(g,c,yaw);g.restore();}
  torso();outline(g,c.topCol);if(c.top==='plaid'){torso();plaid(g,c.topCol,-bodyW*1.1,top-3,bodyW*2.2,40);}
  g.save();torso();g.clip();const x=yaw*bodyW*.45;
  let sg=g.createLinearGradient(-bodyW,0,bodyW,0);sg.addColorStop(0,'rgba(28,4,80,.34)');sg.addColorStop(.4,'rgba(28,4,80,0)');sg.addColorStop(1,'rgba(255,255,255,.1)');g.fillStyle=sg;g.fillRect(-30,top-6,60,60);
  sg=g.createLinearGradient(0,top-2,0,top+9);sg.addColorStop(0,'rgba(28,4,80,.42)');sg.addColorStop(1,'rgba(28,4,80,0)');g.fillStyle=sg;g.fillRect(-30,top-6,60,18);
  g.strokeStyle=INK;g.lineWidth=.9;g.lineCap='round';
  if(!back){
    if(c.top==='jacket'){g.fillStyle=c.trim;g.fillRect(-30,top+12,60,3.4);g.beginPath();g.moveTo(x,top-3);g.lineTo(x,bot+4);g.stroke();g.beginPath();g.arc(x,top+9,1.1,0,7);g.fillStyle='#ffd36b';g.fill();g.stroke();}
    if(c.top==='hoodie'){g.beginPath();g.moveTo(x-7,bot-3);g.lineTo(x-5,bot-11);g.lineTo(x+5,bot-11);g.lineTo(x+7,bot-3);g.stroke();for(const s of[-1,1]){g.strokeStyle=c.trim;g.lineWidth=1.4;g.beginPath();g.moveTo(x+s*3,top+2);g.quadraticCurveTo(x+s*4.4,top+7,x+s*3,top+11);g.stroke();}}
    if(c.top==='shirt'||c.top==='plaid'){g.beginPath();g.moveTo(x,top);g.lineTo(x,bot+4);g.stroke();g.fillStyle=INK;for(let i=0;i<4;i++){g.beginPath();g.arc(x+1.6,top+6+i*6,.7,0,7);g.fill();}}
    if(c.top==='cardigan'){g.beginPath();g.moveTo(x-5,top-4);g.lineTo(x-4,bot+12);g.lineTo(x+4,bot+12);g.lineTo(x+5,top-4);g.closePath();g.fillStyle=c.trim;g.fill();g.stroke();}
    if(c.top==='tee'&&c.badge){g.fillStyle=c.trim;g.beginPath();g.arc(x,top+13,4.4,0,7);g.fill();g.stroke();}
    if(c.top==='dungarees'){g.fillStyle=c.trim;g.beginPath();g.roundRect(x-8,top+10,16,30,3);g.fill();g.stroke();g.beginPath();g.moveTo(x-6,top+11);g.lineTo(x-8.5,top-2);g.moveTo(x+6,top+11);g.lineTo(x+8.5,top-2);g.lineWidth=3.6;g.stroke();g.strokeStyle=c.trim;g.lineWidth=2.2;g.stroke();}
    if(c.top==='dress'){g.fillStyle=c.trim;for(let i=0;i<26;i++){g.beginPath();g.arc(-18+hash(i)*36,top+4+hash(i+40)*32,1,0,7);g.fill();}}
  }
  g.restore();
  g.fillStyle=back?shade(c.topCol,-.1):c.topCol;
  if(c.top==='hoodie'){g.beginPath();g.ellipse(x*.5,top+(back?3.5:-.5),bodyW*(back?.72:.8),back?7.5:3.6,0,0,7);outline(g,shade(c.topCol,-.12));}
  else if((c.top==='jacket'||c.top==='shirt'||c.top==='plaid')&&!back){for(const s of[-1,1]){g.beginPath();g.moveTo(x*.6,top+4);g.lineTo(x*.6+s*8,top-3.5);g.lineTo(x*.6+s*8.4,top+1.5);g.closePath();outline(g,c.top==='jacket'?c.trim:shade(c.topCol,.3),LW*.7);}}
  // arms (behind the body first if asked for, by default on top of everything)
  const arm=(s)=>{const h0=p[s<0?'hL':'hR']||[s*17,-28],hx=h0[0]+Math.sin(t*1.9+s+sd)*.35,hy=h0[1]+(p.absHands?0:drop)-br*.3;let h=[hx,hy],kind=p[s<0?'gL':'gR']||'relax';
    if(p.feet==='walk'&&!p.holdArms){h[0]+=Math.sin(ph+(s>0?0:Math.PI))*(yaw?9:2)*(yaw?Math.sign(yaw):1);h[1]-=2;}
    const sh=[s*bodyW*.86+yaw*1.5,shY+3.6],cand=[1,-1].map(q=>ik(sh[0],sh[1],h[0],h[1],14.4,13.4,q)),sc=e=>s*e[0]*.8+e[1],el=(sc(cand[0])>sc(cand[1]))!==!!p.elbowIn?cand[0]:cand[1]; // elbow falls outwards and down
    
    const dir=Math.atan2(h[1]-el[1],h[0]-el[0]),w=8.2*Math.sqrt(bw),sl=p.sleeve||0,short=c.top==='tee'||c.top==='dress'||c.top==='dungarees';
    if(sl>0){const e=[h[0]+Math.cos(dir)*sl*9,h[1]+Math.sin(dir)*sl*9];if(sl<.75)hand(g,h[0],h[1],dir,kind,s,c.skin);limb(g,[sh,el,e],w,c.topCol);return;}
    if(kind==='pointUp')hand(g,h[0],h[1],-Math.PI/2,'point',s,c.skin);
    if(short){if(kind!=='pointUp')hand(g,h[0],h[1],dir,kind,s,c.skin);limb(g,[sh,el,h],w*.72,c.skin,0);const m=[lerp(sh[0],el[0],.62),lerp(sh[1],el[1],.62)];limb(g,[sh,[lerp(sh[0],m[0],.5),lerp(sh[1],m[1],.5)],m],w*1.12,c.topCol);}
    else{if(kind!=='pointUp')hand(g,h[0]+Math.cos(dir)*1.6,h[1]+Math.sin(dir)*1.6,dir,kind,s,c.skin);limb(g,[sh,el,[h[0]-Math.cos(dir)*2.4,h[1]-Math.sin(dir)*2.4]],w,c.topCol);
      const cx=h[0]+Math.cos(dir)*.4,cy=h[1]+Math.sin(dir)*.4,nx=-Math.sin(dir)*w*.52,ny=Math.cos(dir)*w*.52;g.lineCap='round';g.beginPath();g.moveTo(cx+nx,cy+ny);g.lineTo(cx-nx,cy-ny);g.strokeStyle=INK;g.lineWidth=4.4;g.stroke();g.strokeStyle=c.top==='jacket'?c.trim:shade(c.topCol,-.14);g.lineWidth=2.5;g.stroke();}
  };
  const under=[];const over=[];for(const s of[-1,1])((p.armsUnder||(back&&!p.armsOver))?under:over).push(s);
  under.forEach(arm);
  // head
  g.save();g.translate(headX,headY);g.rotate(tilt);
  if(c.ears!==false)for(const s of[-1,1]){if(Math.sign(yaw)===s&&Math.abs(yaw)>.3)continue;g.beginPath();g.ellipse(s*R*.98-yaw*R*.5,1.5,3.6,5,0,0,7);if(c.hair!=='bob'&&c.hair!=='long')outline(g,c.skin);}
  g.beginPath();g.arc(0,0,R,0,7);outline(g,c.skin);
  g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();
  let hg=g.createLinearGradient(-R,0,R,0);hg.addColorStop(0,'rgba(170,110,190,.42)');hg.addColorStop(.17,'rgba(230,170,205,.22)');hg.addColorStop(.32,'rgba(255,220,220,0)');g.fillStyle=hg;g.fillRect(-R,-R,2*R,2*R);
  hg=g.createRadialGradient(3,-5,R*.6,0,0,R);hg.addColorStop(0,'rgba(240,170,170,0)');hg.addColorStop(1,'rgba(235,165,185,.3)');g.fillStyle=hg;g.fillRect(-R,-R,2*R,2*R);
  let brows=null;if(!back){const fx=yaw*R*.62,cs=1-Math.abs(yaw)*.32,ey=1.4;const bl=((t*1+sd*1.7)%(3.1+hash(sd)*1.4))<.12;const look=p.look||[0,0];
    if(c.beard){g.beginPath();g.moveTo(-R,1);g.quadraticCurveTo(fx-10,4,fx-8,9);g.quadraticCurveTo(fx,6.4,fx+8,9);g.quadraticCurveTo(fx+10,4,R,1);g.lineTo(R,R);g.lineTo(-R,R);g.closePath();g.fillStyle=c.beard;g.fill();g.strokeStyle=INK;g.lineWidth=1;g.stroke();g.beginPath();g.ellipse(fx,11.6,5.4,3,0,0,7);g.fillStyle=c.skin;g.fill();}
    if(p.blush||c.blush){g.fillStyle='rgba(245,120,130,'+(p.blush||.3)+')';for(const s of[-1,1]){g.beginPath();g.ellipse(fx+s*11.6*cs,7.6,3.6,2.2,0,0,7);g.fill();}}
    if(c.freckles){g.fillStyle='rgba(190,90,60,.6)';for(const s of[-1,1])for(const q of[[-1.6,0],[.6,1.3],[1.8,-.6]]){g.beginPath();g.arc(fx+s*10.4*cs+q[0],7+q[1],.55,0,7);g.fill();}}
    for(const s of[-1,1])eye(g,fx+s*8.4*cs,ey,cs,p,s,look,bl,c.lashes);
    brows=()=>{const b=p.brow||[0,0,0,0];g.strokeStyle=c.browCol||INK;g.lineWidth=2.5;g.lineCap='round';g.lineJoin='round';
    for(const s of[-1,1]){const i=s<0?0:2,h=b[i],a=b[i+1]*Math.PI/180*s;g.save();g.translate(fx+s*8.6*cs,ey-(p.eyes==='wide'?8.8:6.6)-h);g.rotate(-a);g.beginPath();
      if(p.kink&&s>0){g.moveTo(-4.6*cs,.8);g.quadraticCurveTo(0,-3,2,-2.4);g.lineTo(4.8*cs,-.2);}else{g.moveTo(-4.8*cs,0);g.quadraticCurveTo(0,-1,4.8*cs,0);}g.stroke();g.restore();}};
    if(c.glasses){g.strokeStyle=c.glasses;g.lineWidth=1.5;for(const s of[-1,1]){g.beginPath();g.roundRect(fx+s*8.4*cs-6.4*cs,ey-5,12.8*cs,10.6,3.6);g.stroke();}g.beginPath();g.moveTo(fx-2.2*cs,ey-1);g.lineTo(fx+2.2*cs,ey-1);g.stroke();}
    g.save();g.translate(fx,11.4);g.scale(cs,1);mouth(g,p.mouth||'flat',p.talk||0);g.restore();
    if(c.moustache){g.beginPath();g.moveTo(fx-7.5,9.4);g.quadraticCurveTo(fx-3,5.4,fx,7.6);g.quadraticCurveTo(fx+3,5.4,fx+7.5,9.4);g.quadraticCurveTo(fx+3,9.6,fx,9);g.quadraticCurveTo(fx-3,9.6,fx-7.5,9.4);g.fillStyle=c.moustache;g.fill();g.strokeStyle=INK;g.lineWidth=.8;g.stroke();}
    if(p.tear){g.fillStyle='#8fd3ff';g.strokeStyle=INK;g.lineWidth=.7;const q=(t*.8)%1;g.beginPath();g.ellipse(fx-10*cs,6+q*9,1.4,2.2,0,0,7);g.fill();g.stroke();}
    if(p.sweat){g.fillStyle='#9fdcff';g.strokeStyle=INK;g.lineWidth=.7;g.beginPath();g.moveTo(R*.62,-13);g.quadraticCurveTo(R*.62+3,-8,R*.62,-7.4);g.quadraticCurveTo(R*.62-3,-8,R*.62,-13);g.fill();g.stroke();}
  }
  g.restore();
  hairFront(g,c,yaw,back);
  if(brows){g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();brows();g.restore();}
  g.beginPath();g.arc(0,0,R,0,7);if(c.hair!=='cap'&&c.hair!=='beanie'){g.strokeStyle=INK;g.lineWidth=LW;g.stroke();}
  if(c.hair==='curls'||c.hair==='granny'){g.save();const cy=back?0:0;curls(g,yaw*4,cy-R*.62,R*.72,R*.18,Math.PI,Math.PI*2,6,5.4,c.hairCol,5);if(back)for(let i=0;i<4;i++)curls(g,0,-6+i*5,R*.8,1,Math.PI,0,5,5.4,c.hairCol,i+2);g.restore();}
  if(back)hairBack(g,{...c,hair:c.hair==='curls'||c.hair==='granny'?'':c.hair},0);
  g.restore();
  over.forEach(arm);
  if(p.prop)p.prop(g,{hL:p.hL,hR:p.hR,drop,shY,hipY,t});
  g.restore();
}
