// Two flat tones, one ink line, one hard shadow.
import * as THREE from 'three';
export const G={sun:{value:new THREE.Vector3(-.55,.62,.56).normalize()},shMap:{value:null},shMat:{value:new THREE.Matrix4()},shOn:{value:1},resY:{value:1080},rim:{value:0},rimCol:{value:new THREE.Color('#f6c17c')},fogC:{value:new THREE.Color(0,0,0)},fogR:{value:new THREE.Vector3(1e5,1e6,0)},tL:{value:new THREE.Color(1,1,1)},tS:{value:new THREE.Color(1,1,1)},heroSun:{value:new THREE.Vector3(-.55,.62,.56).normalize()},caus:{value:0},time:{value:0},minLine:{value:1.2},maxLine:{value:6}};
export const lin=h=>new THREE.Color().setStyle(h,THREE.LinearSRGBColorSpace); // colours stay exactly as written
const VS=`#include <common>
#include <skinning_pars_vertex>
varying vec3 vN;varying vec3 vW;varying vec3 vB;varying vec3 vVP;
#ifdef VC
attribute vec3 cl;attribute vec3 cs;varying vec3 vL;varying vec3 vS;
#endif
#ifdef MAP
varying vec2 vUv;
#endif
void main(){
#ifdef VC
vL=cl;vS=cs;
#endif
#ifdef MAP
vUv=uv;
#endif
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vB=position;vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=mat3(modelMatrix)*objectNormal;vec4 v=viewMatrix*w;vVP=v.xyz;gl_Position=projectionMatrix*v;}`;
const FS=`precision highp float;varying vec3 vN;varying vec3 vW;varying vec3 vB;varying vec3 vVP;
uniform vec3 uL,uS,uSun,uC2,uS2,rimCol;uniform sampler2D shMap;uniform mat4 shMat;uniform float shOn,rim,caus,time;uniform vec3 fogC,fogR,tL,tS;uniform vec4 uFlat;
#ifdef VC
varying vec3 vL;varying vec3 vS;
#endif
#ifdef MAP
varying vec2 vUv;uniform sampler2D uMap;
#endif

#ifdef FACE
uniform sampler2D uFace;uniform vec3 uFc;uniform float uFs;
#endif
float st(float e,float x){float w=max(fwidth(x)*.75,1e-5);return smoothstep(e-w,e+w,x);}
float shadow(vec3 n){vec4 p=shMat*vec4(vW+n*.012,1.);vec3 q=p.xyz/p.w*.5+.5;if(shOn<.5||q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
 vec2 s=vec2(textureSize(shMap,0)),u=q.xy*s-.5,f=fract(u),b=(floor(u)+.5)/s,o=1./s;float z=q.z-.0012;
 vec4 d=vec4(texture2D(shMap,b).r,texture2D(shMap,b+vec2(o.x,0)).r,texture2D(shMap,b+vec2(0,o.y)).r,texture2D(shMap,b+o).r);vec4 c=step(vec4(z),d);
 return mix(mix(c.x,c.y,f.x),mix(c.z,c.w,f.x),f.y);}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 L=uL,S=uS;
#ifdef VC
L=vL;S=vS;
#endif
#ifdef MAP
vec4 mp=texture2D(uMap,vUv);L=mp.rgb;S=mp.rgb*vec3(.62,.58,.80);
#endif

#ifdef PLAID
 float px=step(.5,fract(vB.x*11.+.25)),py=step(.5,fract(vB.y*11.));if(px+py==1.){L=mix(uL,uC2,.55);S=mix(uS,uS2,.55);}if(px+py>1.5){L=uC2;S=uS2;}
 float ln=min(abs(fract(vB.x*11.+.5)-.5),abs(fract(vB.y*11.+.25)-.5));if(ln<.035){L=vec3(.83,.62,.42);S=vec3(.45,.27,.38);}
#endif
 float lit;
#ifdef BALL
 vec3 vn=mat3(viewMatrix)*N,vv=mat3(viewMatrix)*V;vec3 t=vn-vv*dot(vn,vv);vec3 ls=mat3(viewMatrix)*uSun;vec2 l2=normalize(ls.xy+vec2(1e-4));
 lit=1.-st(1.,length(t.xy-l2*.26));
 float rm=rim*st(.94,length(t.xy+l2*.0))*st(.45,dot(normalize(t.xy+1e-5),l2));L=mix(L,rimCol,rm);
#else
 #ifdef FACE
 lit=st(.07,dot(N,uSun))*st(.5,shadow(N));
 #else
 lit=st(.12,dot(N,uSun))*st(.5,shadow(N));
 #endif
#endif
 vec3 kl=tL,ks=tS;
#ifdef BALL
 kl=mix(tL,vec3(1.),.72);ks=mix(tS,vec3(1.),.5);
#endif
#ifdef GLOW
 lit=1.;kl=vec3(1.);
#endif
 if(caus>0.){vec2 q=vW.xz*1.6+vW.y*.7;float w=sin(q.x*2.+time*1.3+sin(q.y*2.3+time))+sin(q.y*2.7-time*1.1+sin(q.x*1.9));L=mix(L,L*1.35+.05,caus*step(1.15,w));}
 vec3 c=mix(S*ks,L*kl,lit);
#ifdef FACE
 vec3 q=(vB-uFc)/uFs;if(q.z>FZ){vec2 u=q.xy/FR*.5+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 f=texture2D(uFace,u);vec3 fc=f.rgb/max(f.a,1e-3);c=mix(c,fc*mix(vec3(.80,.76,.90)*ks,kl,lit),f.a);}}
#endif
 float fd=length(vW-cameraPosition);c=mix(c,fogC,smoothstep(fogR.x,fogR.y,fd)*fogR.z);c=mix(c,uFlat.rgb,uFlat.a);gl_FragColor=vec4(c,1.);}`;
const OV=`#include <common>
#include <skinning_pars_vertex>
uniform float uW,resY,minLine,maxLine;varying float vD;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec3 n=normalize(mat3(modelMatrix)*objectNormal);vec4 p=modelMatrix*vec4(transformed,1.);vec4 c=projectionMatrix*viewMatrix*p;
float px=uW*projectionMatrix[1][1]/c.w*resY*.5;p.xyz+=n*uW*clamp(px,min(minLine,px*3.),maxLine)/px;vD=length(p.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*p;}`;
export function toon(m,face){const d={};if(m.vc)d.VC=1;if(m.map)d.MAP=1;if(m.glow)d.GLOW=1;if(m.kind==='ball'){d.BALL=1;}if(m.kind==='plaid')d.PLAID=1;if(face){d.FACE=1;d.FZ=(m.kind==='ball'?0.05:0.12).toFixed(3);d.FR=(m.kind==='ball'?1:.55).toFixed(3);}
  const u={uL:{value:lin(m.light||'#fff')},uS:{value:lin(m.shade||'#fff')},uC2:{value:lin(m.c2||'#fff')},uS2:{value:lin(m.s2||'#fff')},uSun:m.hero?G.heroSun:G.sun,fogC:G.fogC,fogR:G.fogR,tL:G.tL,tS:G.tS,caus:G.caus,time:G.time,uFlat:{value:new THREE.Vector4(0,0,0,0)},uMap:{value:m.map||null},shMap:G.shMap,shMat:G.shMat,shOn:G.shOn,rim:G.rim,rimCol:G.rimCol};
  if(face)Object.assign(u,{uFace:{value:face.tex},uFc:{value:new THREE.Vector3(...face.c)},uFs:{value:face.s}});
  return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d});}
export function ink(w,col='#0d0a17'){return new THREE.ShaderMaterial({vertexShader:OV,fragmentShader:`uniform vec3 c,fogC,fogR;uniform vec4 uFlat;varying float vD;void main(){vec3 k=mix(c,fogC,smoothstep(fogR.x,fogR.y,vD)*fogR.z);gl_FragColor=vec4(mix(k,uFlat.rgb,uFlat.a),1.);}`,uniforms:{uW:{value:w},fogC:G.fogC,fogR:G.fogR,uFlat:{value:new THREE.Vector4(0,0,0,0)},c:{value:lin(col)},resY:G.resY,minLine:G.minLine,maxLine:G.maxLine},side:THREE.BackSide});}
// sun shadow map around a centre
let rt,cam,dm;export function shadowPass(r,scene,c,R,size=2048){if(!rt||rt.width!==size){rt=new THREE.WebGLRenderTarget(size,size);rt.depthTexture=new THREE.DepthTexture(size,size,THREE.UnsignedIntType);rt.texture.minFilter=rt.texture.magFilter=THREE.NearestFilter;cam=new THREE.OrthographicCamera();dm=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});}
  Object.assign(cam,{left:-R,right:R,top:R,bottom:-R,near:.1,far:R*6});cam.position.copy(c).addScaledVector(G.sun.value,R*3);cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.layers.set(0);
  G.shMap.value=null;const bg=scene.background;scene.background=null;scene.overrideMaterial=dm;r.setRenderTarget(rt);r.clear();r.render(scene,cam);r.setRenderTarget(null);scene.overrideMaterial=null;scene.background=bg;G.shMap.value=rt.depthTexture;G.shMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);}
