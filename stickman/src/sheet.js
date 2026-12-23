import * as THREE from 'three';import {G,shadowPass} from './toon.js';import {poleX} from './spec.js';import {loadChar,Figure} from './figure.js';
const q=new URLSearchParams(location.search),W=1920,H=1080,K=+(q.get('k')||1);
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setPixelRatio(1);r.setSize(W*K,H*K,false);r.autoClear=false;document.body.style.margin=0;document.body.append(r.domElement);r.domElement.style.width=W+'px';
G.minLine.value=1.2*K;G.maxLine.value=6*K;
const col=h=>new THREE.Color().setStyle(h,THREE.LinearSRGBColorSpace);r.setClearColor(col('#dcd8e0'));r.clear();
const sun0=G.sun.value.clone();
// view: figure, yaw, rect in 1080p pixels (x,y from the top left), centre height, visible height
function view(f,yaw,[x,y,w,h],cy,vh,o={}){const sc=new THREE.Scene();sc.add(f.root);(o.add||[]).forEach(m=>sc.add(m));f.root.rotation.y=yaw;f.root.updateMatrixWorld(true);
  const D=vh/2/Math.tan(.11);const c=new THREE.PerspectiveCamera(.22*180/Math.PI,w/h,.1,100);const cx=o.cx||0,el=o.el===undefined?.06:o.el;c.position.set(cx,cy+D*Math.sin(el),D*Math.cos(el));c.lookAt(cx,cy,0);c.layers.enable(1);
  G.sun.value.copy(o.sun?new THREE.Vector3(...o.sun).normalize():sun0);shadowPass(r,sc,new THREE.Vector3(0,f.P.headY*.55,0),1.35,2048);
  G.resY.value=h*K;r.setViewport(x*K,(H-y-h)*K,w*K,h*K);r.setScissor(x*K,(H-y-h)*K,w*K,h*K);r.setScissorTest(true);r.clearDepth();r.render(sc,c);r.setScissorTest(false);}
export {r,view,W,H,K,q,THREE,loadChar,Figure,G};
const want=q.get('p')||'hero';
async function hero(){const f=new Figure(await loadChar('hero'));f.stand();
  [[0,'calm'],[.62,'calm'],[1.45,'calm'],[Math.PI,'calm']].forEach(([a,e],i)=>{f.face(e);view(f,a,[10+262*i,150,262,840],.93,2.02);});
  ['calm','bored','angry','wow','worried','blink'].forEach((e,i)=>{f.face(e);const y=i%3-1;view(f,[-.5,0,.5][i%3],[1075+280*(i%3),155+298*(i>2?1:0),270,268],1.485,.62,{el:.02});});
  f.face('calm');
  for(const [k,x] of [[0,1100],[1,1500]]){f.stand();f.aim('uaL',[1,-.55,.3],[1,.3,0]);f.aim('faL',[0,1,.12],[k?.0:.35,.05,-1]);f.aim('handL',[0,1,.0],[k?-.25:.75,0,-1]);if(k)f.curl('L',[.10,.06,.10,.16],.09,.05);else console.log('FIST GRIP',f.fist('L'));f.root.rotation.set(0,0,0);f.root.updateMatrixWorld(true);const p=f.b.handL.getWorldPosition(new THREE.Vector3());view(f,0,[x+40,760,280,275],p.y+.085,.27,{cx:p.x+.0,el:.02});}
}
async function cast(){const hs=['driver','hero','june','death'];let x=20;const w=[285,230,205,0];
  for(let i=0;i<4;i++){const f=new Figure(await loadChar(hs[i]));f.stand(i===3?{w:.2,bend:.22}:i===0?{w:.24}:{});const o={};if(i===3){const s=new Figure(await loadChar('scythe'));f.root.rotation.y=0;f.root.updateMatrixWorld(true);const p=[-.50,0,.20];s.root.position.set(...p);s.root.rotation.y=Math.PI*.71;f.root.add(s.root);const g=f.grip('R',[p[0]+poleX(1.18)*Math.cos(Math.PI*.71),1.18,p[2]-poleX(1.18)*Math.sin(Math.PI*.71)],[0,1,0],.0185,[0,0,1],[-1,-.6,-.4]);console.log('GRIP',JSON.stringify(g));o.cx=-.12;}
    view(f,[.3,.35,.3,-.25][i],i===3?[470,120,800,900]:[x,120,w[i],900],1.12,2.46,o);x+=w[i]-10;
    const c={0:1,2:0,3:2}[i];if(i!==1)view(f,[-.5,0,.45,-.55][i],[1130+c*262,150,255,420],f.P.headY,f.P.hh*(i===3?2.1:1.95),{el:.01});if(i!==1)view(f,0,[1130+c*262,590,255,420],f.P.headY,f.P.hh*(i===3?2.1:1.95),{el:.0});}
}
try{await ({hero,cast})[want]();const gl=r.getContext();const e=gl.getExtension('WEBGL_debug_renderer_info');console.log('GL',gl.getParameter(e.UNMASKED_RENDERER_WEBGL));}catch(e){console.log('ERR',e.stack);}
const o=document.createElement('canvas');window.FINAL=o;o.width=W*K;o.height=H*K;const g=o.getContext('2d');g.drawImage(r.domElement,0,0);g.scale(K,K);g.fillStyle='#0d0a17';g.textAlign='center';const T=(s,x,y,z=22)=>{g.font=`700 ${z}px "DejaVu Sans Condensed",sans-serif`;g.fillText(s,x,y);};
if(want==='hero'){T('ТЫ — ГЕРОЙ',535,80,46);['СПЕРЕДИ','3/4','СБОКУ','СЗАДИ'].forEach((s,i)=>T(s,141+262*i,1035));['СПОКОЕН','СКУЧНО','ЗЛОЙ','ВАУ','ТРЕВОГА','МОРГАЕТ'].forEach((s,i)=>T(s,1210+280*(i%3),i>2?442:142,20));T('КУЛАК',1280,1062,20);T('ЛАДОНЬ',1680,1062,20);}
else{T('ПЕРСОНАЖИ',560,70,46);T('ВОДИТЕЛЬ',155,1040);T('ТЫ',405,1040);T('ДЖУН, 8 ЛЕТ',610,1040);T('СМЕРТЬ',905,1040);['ДЖУН','ВОДИТЕЛЬ','СМЕРТЬ'].forEach((s,i)=>T(s,1257+262*i,1040));}
window.DONE=1;
