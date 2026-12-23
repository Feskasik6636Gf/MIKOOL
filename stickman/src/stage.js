import * as THREE from 'three';import {G,lin,shadowPass} from './toon.js';
export const q=new URLSearchParams(location.search),W=+(q.get('w')||1920),H=Math.round(W*9/16),PASS=+(q.get('aa')||1);
export const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setPixelRatio(1);r.setSize(W,H,false);r.autoClear=true;
G.minLine.value=1.2*H/1080;G.maxLine.value=6*H/1080;G.resY.value=H;
export const cv=document.createElement('canvas');cv.width=W;cv.height=H;export const g=cv.getContext('2d');window.FINAL=cv;document.body.append(cv);
export const cam=new THREE.PerspectiveCamera(35,16/9,.03,900);cam.layers.enable(1);
// lens in full-frame millimetres
export function look(p,t,mm,roll=0){cam.fov=2*Math.atan(12/mm*(36/24)*(9/16)*1.0)*180/Math.PI;cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...t);cam.rotateZ(roll);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
const T=(u,c)=>u.value.copy(c.isColor?c:lin(c));
export const LOOK={
  night:{tL:'#9db6e6',tS:'#6f83c4',fog:['#5f83b5',18,120,.92],sky:{top:'#152a5c',bot:'#5f83b5',cL:'#8fa9d6',cS:'#4a62a0',orb:[-.12,.17,-1],orbR:.115,orbC:'#f7f3df',star:1,cov:.53},sun:[-.55,.75,.35]},
  day:{tL:'#ffffff',tS:'#ffffff',fog:['#f6d9a8',22,150,.85],sky:{top:'#5fa9d8',bot:'#fbe3b4',cL:'#fffaf0',cS:'#e6b9a6',orb:[-.7,.35,.6],orbR:.02,orbC:'#fff8dc',star:0,cov:.585},sun:[-.62,.50,.60]},
  rain:{tL:'#8b94b4',tS:'#6a6f9c',fog:['#5a6488',8,60,.95],sky:{top:'#2f3758',bot:'#66708f',cL:'#7a83a2',cS:'#4c5476',orb:[0,-1,0],orbR:.02,orbC:'#fff',star:0,cov:.40},sun:[-.3,.8,-.4]},
  dream:{tL:'#ffffff',tS:'#cfc4f0',fog:['#2a1b4d',5,13,1],sun:[-.5,.6,.6]},
  sea:{tL:'#c2e6da',tS:'#6fa6b8',fog:['#14485c',2.2,15,.93],sun:[-.25,.92,.3]}};
export function dress(name,place,o={}){const L=LOOK[name];T(G.tL,L.tL);T(G.tS,L.tS);T(G.fogC,L.fog[0]);G.fogR.value.set(L.fog[1],L.fog[2],L.fog[3]);G.sun.value.set(...(o.sun||L.sun)).normalize();G.caus.value=name==='sea'?1:0;G.shOn.value=o.noShadow?0:1;
  const sk=place.userData.sk;if(sk&&L.sky){const u=sk.material.uniforms,s={...L.sky,...(o.sky||{})};for(const k of ['top','bot','cL','cS','orbC'])T(u[k],s[k]);u.orb.value.set(...s.orb);u.orbR.value=s.orbR;u.star.value=s.star;u.cov.value=s.cov;}
  if(place.userData.hl){const c=name==='rain'?['#59628a','#4b547c']:['#d9bda0','#b3b286'];place.userData.hl.forEach((m,i)=>m.material.color.copy(lin(c[i])));}}
export function render(scene,o={}){const c=new THREE.Vector3(...(o.focus||[0,.8,0])),R=o.R||6;G.heroSun.value.copy(G.sun.value).lerp(cam.position.clone().sub(c).normalize().add(new THREE.Vector3(0,.25,0)).normalize(),o.hero??.42).normalize();
  shadowPass(r,scene,c,R,o.sh||2048);r.setClearColor(0,o.alpha?0:1);const J=PASS===1?[[0,0]]:PASS===2?[[-.25,-.25],[.25,.25]]:[[-.375,-.125],[.125,-.375],[.375,.125],[-.125,.375]];
  if(!o.keep)g.clearRect(0,0,W,H);J.forEach(([x,y],i)=>{if(PASS>1)cam.setViewOffset(W,H,x,y,W,H);r.render(scene,cam);g.globalAlpha=o.alpha?1:1/(i+1);if(!o.alpha||i===0)g.drawImage(r.domElement,0,0);});cam.clearViewOffset();g.globalAlpha=1;}
