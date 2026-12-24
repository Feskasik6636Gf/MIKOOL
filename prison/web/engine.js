import * as T from 'three';
export {T};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const SUN={dir:V(-.55,.62,.56).normalize(),size:4,center:V(0,1,0)};
const common={uSun:{value:V(0,1,0)},uSunM:{value:new T.Matrix4()},uSM:{value:null},uRes:{value:new T.Vector2(1920,1080)},uShadeTint:{value:new T.Color(.60,.57,.78)},uHaze:{value:new T.Color('#fff')},uHazeR:{value:new T.Vector2(1e4,2e4)},uKey:{value:new T.Color(1,1,1)},uShadowOn:{value:1},uAmb:{value:new T.Color(1,1,1)},uTime:{value:0}};
export const HS={value:V(0,1,0)};
export const G=common;
const VS=`
#include <common>
#include <skinning_pars_vertex>
varying vec3 vR,vN,vW,vRN; varying float vZ;
void main(){
 #include <skinbase_vertex>
 #include <beginnormal_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 #ifdef USE_INSTANCING
  transformed=(instanceMatrix*vec4(transformed,1.)).xyz; objectNormal=mat3(instanceMatrix)*objectNormal;
 #endif
 vR=position; vRN=normal; vec4 w=modelMatrix*vec4(transformed,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*objectNormal);
 vec4 m=viewMatrix*w; vZ=-m.z; gl_Position=projectionMatrix*m; }`;
export const LIB=`
float aa(float d){float w=max(fwidth(d),1e-6);return 1.-smoothstep(-.7*w,.7*w,d);}          // 1 inside d<0
float ln(float d,float w){return aa(abs(d)-w);}
float box2(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return max(q.x,q.y);}
float seg(vec2 p,vec2 a,vec2 b){vec2 ab=b-a;return length(p-a-ab*clamp(dot(p-a,ab)/dot(ab,ab),0.,1.));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 puv(vec3 r,vec3 n){vec3 a=abs(n);return a.y>.6?r.xz:(a.x>.6?r.zy:r.xy);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.03+7.)*.27+noise(p*4.1+3.)*.15+noise(p*8.3)*.08;}
float fade(vec2 p,float k){return 1.-smoothstep(.25,.9,max(fwidth(p.x),fwidth(p.y))*k);}   // hide fine detail before it turns to moire
vec3 brick(vec2 p,vec3 c,vec3 m){vec2 g=p/vec2(.24,.082);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=fract(g);float k=fade(p,9.);float e=min(min(f.x,1.-f.x)*.24,min(f.y,1.-f.y)*.082);vec3 b=c*(.86+.26*hash(i));b=mix(b,c*.72,step(.90,hash(i+3.)));b*=.96+.08*noise(p*60.);vec3 o=mix(m,b,aa(.0055-e));return mix(mix(c,m,.12),o,k)*(1.-.16*smoothstep(.45,.75,fbm(p*.7)));}
vec3 wood(vec2 p,vec3 c,float w){float i=floor(p.y/w);float f=fract(p.y/w)*w;float g=noise(vec2(p.x*3.+i*7.,p.y*70.));float k=fade(p,8.);vec3 o=c*(.88+.2*hash(vec2(i,2.)));o=mix(o,c*.78,k*.7*aa(abs(fract(g*4.+p.x*.6)-.5)-.06));float jx=abs(fract(p.x/2.1+hash(vec2(i,5.)))-.5)*2.1;o=mix(o,c*.18,k*max(aa(min(f,w-f)-.003),aa(jx-.003)));return o;}
vec3 metal(vec2 p,vec3 c){float s=noise(vec2(p.x*2.,p.y*90.));return c*(.94+.10*s);}
vec3 plaster(vec2 p,vec3 c){float n=fbm(p*1.7);vec3 o=c*(1.-.07*smoothstep(.5,.52,n)-.05*smoothstep(.62,.64,n));float cr=abs(noise(p*2.3)-.5);o=mix(o,c*.70,fade(p,10.)*aa(cr-.0035)*step(.66,noise(p*.9+4.)));return o;}
const vec3 INK=vec3(.0040,.0030,.0086);
`;
const FS=(paint)=>`
#include <common>
varying vec3 vR,vN,vW,vRN; varying float vZ;
uniform vec3 uAmb; uniform float uTime,uGlow; uniform vec3 uSun,uShadeTint,uHaze,uKey,uC1,uC2,uC3,uSkinShade; uniform vec2 uHazeR; uniform mat4 uSunM; uniform highp sampler2D uSM; uniform sampler2D uTex; uniform vec3 uS; uniform float uShadowOn,uHeadY,uHeadR,uP;
${LIB}
float shadow(vec3 N){ vec4 s=uSunM*vec4(vW+N*.012,1.); vec3 q=s.xyz/s.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;
 float r=0.; for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)/vec2(textureSize(uSM,0)); r+=step(q.z-.0016,texture2D(uSM,q.xy+o).r);} return mix(1.,smoothstep(.35,.65,r*.25),uShadowOn);}
void paint(in vec3 r,in vec3 n,inout vec3 c,inout vec3 s,inout float flat_){ ${paint} }
void main(){ vec3 N=normalize(gl_FrontFacing||dot(normalize(vN),normalize(cameraPosition-vW))>.3?vN:-vN); vec3 c=uC1,s=uC1*uShadeTint; float fl=0.; s=vec3(-1.); paint(vR,vRN,c,s,fl); if(s.x<0.)s=c*uShadeTint;
 float d=dot(N,uSun); float w=fwidth(d); float lit=smoothstep(.12-w,.12+w,d)*shadow(N); lit=mix(lit,1.,min(fl,1.));
 vec3 o=mix(s,c*uKey,lit); o*=mix(uAmb,vec3(1.),clamp(max(uGlow,fl-1.),0.,1.)); o=mix(o,uHaze,smoothstep(uHazeR.x,uHazeR.y,vZ)); gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
}`;
const OVS=`
#include <common>
#include <skinning_pars_vertex>
uniform float uW; uniform vec2 uRes; varying float vZ,vF;
void main(){
 #include <skinbase_vertex>
 #include <beginnormal_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 #ifdef USE_INSTANCING
  transformed=(instanceMatrix*vec4(transformed,1.)).xyz; objectNormal=mat3(instanceMatrix)*objectNormal;
 #endif
 vec4 m=viewMatrix*modelMatrix*vec4(transformed,1.); vec4 c=projectionMatrix*m; vZ=-m.z;
 float px=uW*projectionMatrix[1][1]/c.w*uRes.y*.5; float k=uRes.y/1080.;
 m.xyz+=normalize(mat3(viewMatrix*modelMatrix)*objectNormal)*uW*clamp(px,1.2*k,6.*k)/px;
 vF=-dot(normalize(mat3(viewMatrix*modelMatrix)*objectNormal),normalize(m.xyz)); m.xyz+=normalize(m.xyz)*uW*.12; gl_Position=projectionMatrix*m; }`;
export function toon(paint='',u={}){
  const C=x=>({value:new T.Color(x||'#888')});
  return new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS(paint),side:T.DoubleSide,uniforms:{...common,uC1:C(u.c1),uC2:C(u.c2),uC3:C(u.c3),uSkinShade:C(u.ss),uTex:{value:u.tex||null},uHeadY:{value:u.hy||0},uHeadR:{value:u.hr||.2},uP:{value:u.p||0},uGlow:{value:u.glow||0},uS:{value:new T.Vector3(...(u.s||[1,1,1]))}}});}
export function inkMat(w){return new T.ShaderMaterial({vertexShader:OVS,fragmentShader:`varying float vZ,vF;uniform vec3 uHaze;uniform vec2 uHazeR;void main(){if(vF>.35)discard; vec3 o=mix(vec3(.0040,.0030,.0086),uHaze,smoothstep(uHazeR.x,uHazeR.y,vZ)); gl_FragColor=vec4(o,1.);
 #include <colorspace_fragment>
}`,side:T.BackSide,uniforms:{...common,uW:{value:w}}});}
/** solid = toon mesh + ink hull */
export function solid(geo,mat,ink=.0065){const g=new T.Group();const m=new T.Mesh(geo,mat);g.add(m);if(ink){const s=smoothNormals(geo);const o=new T.Mesh(s,inkMat(ink));o.userData.ink=1;g.add(o);}return g;}
export function smoothNormals(geo){const g=geo.clone();const p=g.attributes.position,n=g.attributes.normal,m=new Map();const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();
  for(let i=0;i<p.count;i++){const k=key(i);const a=m.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);m.set(k,a);}
  for(let i=0;i<p.count;i++){const a=m.get(key(i));const l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);}return g;}

// ---------- figures ----------
const q0=new T.Quaternion(),mA=new T.Matrix4(),mB=new T.Matrix4();
function frame(dir,pole,out=new T.Quaternion()){const a=dir.clone().normalize();const b=pole.clone().addScaledVector(a,-pole.dot(a)).normalize();const c=a.clone().cross(b);mA.makeBasis(a,b,c);return out.setFromRotationMatrix(mA);}
/** box with real size, standing on y=0 when `up` */
export function put(o,x=0,y=0,z=0,ry=0,rx=0,rz=0){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o;}
export async function loadFigure(name,dress){
  const man=await (await fetch(`people/${name}.json`)).json(),buf=await (await fetch(`people/${name}.bin`)).arrayBuffer();
  const root=new T.Group(),bones={},list=[];
  for(const [n,par,...p] of man.bones){const b=new T.Bone();b.name=n;b.userData.r=V(p[0],p[1],p[2]);b.userData.t=V(p[3],p[4],p[5]);const P=par>=0?list[par]:null;b.position.copy(b.userData.r);if(P){b.position.sub(P.userData.r);P.add(b);}else root.add(b);b.userData.p0=b.position.clone();bones[n]=b;list.push(b);}
  root.updateMatrixWorld(true);const sk=new T.Skeleton(list);const parts={};
  for(const p of man.parts){let o=p.off;const f=(n,C)=>{const a=new C(buf.slice(o,o+n*C.BYTES_PER_ELEMENT));o+=n*C.BYTES_PER_ELEMENT;return a;};
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f(p.nv*3,Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(f(p.nv*3,Float32Array),3));g.setAttribute('skinWeight',new T.BufferAttribute(f(p.nv*4,Float32Array),4));g.setAttribute('skinIndex',new T.BufferAttribute(f(p.nv*4,Uint16Array),4));g.setIndex(new T.BufferAttribute(f(p.nf*3,Uint32Array),1));
    const mat=dress(p,man);if(!mat)continue;const m=new T.SkinnedMesh(g,mat);m.bind(sk,new T.Matrix4());m.frustumCulled=false;root.add(m);
    if(p.ink){const k=new T.SkinnedMesh(g,inkMat(p.ink));k.bind(sk,new T.Matrix4());k.frustumCulled=false;k.userData.ink=1;root.add(k);m.userData.inkMesh=k;}parts[p.name]=m;}
  const F={root,bones,man,parts,extras:[]};F.pose=p=>pose(F,p);return F;}
const E=(a)=>new T.Quaternion().setFromEuler(new T.Euler(a?.[0]||0,a?.[1]||0,a?.[2]||0,'YXZ'));
/** pose: {pos,yaw,scale,hips:[dx,dy,dz],hipsR,spine,chest,neck,head, arm{L,R}:{p|dir,fore,pole,along,palm,fing,thumb}, foot{L,R}:{p,yaw,pitch,pole}}  — targets in figure space */
export function pose(F,P){const B=F.bones,W={};F.root.position.copy(P.pos||V(0,0,0));F.root.rotation.set(0,P.yaw||0,0);F.root.scale.setScalar(P.scale||1);
  F.root.updateMatrixWorld(true);
  const setW=(n,q)=>{const b=B[n],pw=W[b.parent.name]||q0;b.quaternion.copy(pw).invert().multiply(q);W[n]=q.clone();};
  const loc=(n,q)=>{const b=B[n];b.quaternion.copy(q);W[n]=(W[b.parent.name]||q0).clone().multiply(q);};
  B.hips.position.copy(B.hips.userData.p0).add(V(...(P.hips||[0,0,0])));loc('hips',E(P.hipsR));loc('spine',E(P.spine));loc('chest',E(P.chest));loc('neck',E(P.neck));loc('head',E(P.head));
  const wp=n=>{let v=V(0,0,0),b=B[n];const ch=[];while(b&&b.name){ch.push(b);b=b.parent;}v.set(0,0,0);for(const c of ch){v.applyQuaternion(c.quaternion).add(c.position);}return v;};F.wp=wp;
  for(const s of ['L','R']){const x=s==='L'?1:-1,A={...(P['arm'+s]||{})};loc('clav'+s,E(A.clav));
    const sh=wp('uarm'+s),la=B['uarm'+s].userData.r.distanceTo(B['uarm'+s].userData.t),lb=B['farm'+s].userData.r.distanceTo(B['farm'+s].userData.t);
    let d1,d2;
    // one arm target in figure space, from the shoulder: p = figure space, rel = goes with the chest, wp = a point of the world; mix = on the way between two of them
    const one=A=>{const q=A.rel?W.chest:q0,v=(a,d)=>V(...(a||d)).applyQuaternion(q);return{t:A.wp?F.root.worldToLocal(V(...A.wp)).sub(sh):A.rel?V(...A.p).applyQuaternion(q):V(...A.p).sub(sh),pole:v(A.pole,[x*.35,-.25,-1]),along:v(A.along,[0,-1,.2]),palm:v(A.palm,[-x,0,0]),fing:A.fing,fk:A.fk,thumb:A.thumb};};
    const la_=(p,q,k)=>p.map((v,i)=>v+((q[i]??v)-v)*k),res=A=>{if(!A.mix)return one(A);const a=res(A.mix[0]),b=res(A.mix[1]),k=A.mix[2],lv=(p,q)=>p.clone().lerp(q,k),th=v=>[...(v||[0,.15,.2]),0].slice(0,4),fg=v=>v||[.35,.38,.42,.46];return{t:lv(a.t,b.t),pole:lv(a.pole,b.pole),along:lv(a.along,b.along),palm:lv(a.palm,b.palm),fing:la_(fg(a.fing),fg(b.fing),k),fk:la_(a.fk||[1,1,.7],b.fk||[1,1,.7],k),thumb:la_(th(a.thumb),th(b.thumb),k)};};
    const M=A.mix||A.p||A.wp?res(A):null;
    if(M){A.along=M.along.toArray();A.palm=M.palm.toArray();A.fing=M.fing;A.fk=M.fk;A.thumb=M.thumb;}
    const pole=M?M.pole:A.pole?V(...A.pole):V(x*.35,-.25,-1);
    if(M){let t=M.t;let L=t.length();F.reach=F.reach||{};F.reach[s]=L/(la+lb);const Lc=Math.min(L,(la+lb)*.9995);const dn=t.clone().normalize();const ca=(la*la+Lc*Lc-lb*lb)/(2*la*Lc);const pp=pole.clone().addScaledVector(dn,-pole.dot(dn)).normalize();const el=dn.clone().multiplyScalar(la*ca).addScaledVector(pp,la*Math.sqrt(Math.max(0,1-ca*ca)));d1=el.clone().normalize();d2=dn.clone().multiplyScalar(Lc).sub(el).normalize();}
    else{const cq=W.chest;d1=V(...(A.dir||[x*.30,-1,.02])).normalize();d2=V(...(A.fore||[x*.12,-1,.26])).normalize();if(!A.abs){d1.applyQuaternion(cq);d2.applyQuaternion(cq);}}
    const a0=V(x*.70711,-.70711,0),c0=V(-x*.70711,-.70711,0),z0=V(0,0,-1);const rf=frame(a0,z0).invert();let po=pole.clone();
    if(Math.abs(d1.dot(d2))<.999)po=d1.clone().sub(d2);
    setW('uarm'+s,frame(d1,po).multiply(rf));
    const al=A.along?V(...A.along).normalize():d2.clone();
    if(A.palm){const qh=frame(al,V(...A.palm)).multiply(frame(a0,c0).invert());const fe=frame(d2,po).multiply(rf);const hs=frame(d2,V(...A.palm)).multiply(frame(a0,c0).invert());setW('farm'+s,fe.slerp(hs,.5));setW('hand'+s,qh);}
    else{const q=frame(d2,po).multiply(rf);setW('farm'+s,q);setW('hand'+s,frame(al,z0.clone().applyQuaternion(q)).multiply(rf));}
    const h=a0.clone().cross(c0).normalize(),f=A.fing||[.35,.38,.42,.46],k=A.fk||[1,1.0,.7];
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)loc(`f${i}${j}${s}`,new T.Quaternion().setFromAxisAngle(h,f[i]*k[j]));
    const t=A.thumb||[0,.15,.2],ax=V(0,0,1).cross(c0).normalize();const tx=h.clone();
    loc('t0'+s,new T.Quaternion().setFromAxisAngle(a0,-x*(t[3]||0)).multiply(new T.Quaternion().setFromAxisAngle(ax,t[0])));loc('t1'+s,new T.Quaternion().setFromAxisAngle(ax,t[1]));loc('t2'+s,new T.Quaternion().setFromAxisAngle(ax,t[2]));
    const Lg=P['foot'+s]||{};const hp=wp('thigh'+s),l1=B['thigh'+s].userData.r.distanceTo(B['thigh'+s].userData.t),l2=B['shin'+s].userData.r.distanceTo(B['shin'+s].userData.t);
    const an=Lg.p?V(...Lg.p):B['foot'+s].userData.r.clone().add(V(x*.035,0,0));const tt=an.clone().sub(hp);const L=Math.min(tt.length(),(l1+l2)*.9995);const dn=tt.normalize();const ca=(l1*l1+L*L-l2*l2)/(2*l1*L);const yw=Lg.yaw??x*.25;const pl=Lg.pole?V(...Lg.pole):V(Math.sin(yw),0,Math.cos(yw));const pp=pl.clone().addScaledVector(dn,-pl.dot(dn)).normalize();const kn=dn.clone().multiplyScalar(l1*ca).addScaledVector(pp,l1*Math.sqrt(Math.max(0,1-ca*ca)));
    const r0=frame(V(0,-1,0),V(0,0,1)).invert();setW('thigh'+s,frame(kn,pl).multiply(r0));setW('shin'+s,frame(dn.clone().multiplyScalar(L).sub(kn),pl).multiply(r0));
    setW('foot'+s,E([Lg.pitch||0,yw,0]));}
  F.root.updateMatrixWorld(true);for(const e of F.extras)e.update&&e.update(P);}
export const FIST={fing:[1.45,1.5,1.5,1.5],fk:[1,1.12,.75],thumb:[.55,.75,.75,.55]};

// ---------- renderer ----------
export function makeRenderer(w,h){const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h);document.body.appendChild(r.domElement);
  const rt=new T.WebGLRenderTarget(4096,4096,{depthTexture:new T.DepthTexture(4096,4096,T.FloatType)});rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter;common.uSM.value=rt.depthTexture;common.uRes.value.set(w,h);
  const sc=new T.OrthographicCamera(),dm=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
  r.shot=(scene,cam,target=null)=>{const s=SUN.size;Object.assign(sc,{left:-s,right:s,top:s,bottom:-s,near:.1,far:60});sc.position.copy(SUN.center).addScaledVector(SUN.dir,30);sc.lookAt(SUN.center);sc.updateProjectionMatrix();sc.updateMatrixWorld();
    common.uSun.value.copy(SUN.dir);{const v=cam.getWorldDirection(V(0,0,0)).negate();HS.value.copy(SUN.dir).lerp(v,.42).normalize();}common.uSunM.value.multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse);
    const hid=[];scene.traverse(o=>{if((o.userData.ink||o.userData.nocast)&&o.visible){o.visible=false;hid.push(o);}});common.uSM.value=null;scene.overrideMaterial=dm;r.setRenderTarget(rt);r.clear();const bg=scene.background;scene.background=null;r.render(scene,sc);scene.background=bg;r.setRenderTarget(null);scene.overrideMaterial=null;hid.forEach(o=>o.visible=true);common.uSM.value=rt.depthTexture;r.setRenderTarget(target);r.render(scene,cam);r.setRenderTarget(null);};return r;}
