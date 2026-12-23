import * as THREE from 'three';import {poleX} from './spec.js';import {toon,ink} from './toon.js';import {drawHero,drawHuman} from './faces.js';
const V=(a)=>new THREE.Vector3(...a);const cache={};
export async function loadChar(n){if(cache[n])return cache[n];const j=await (await fetch(`/out/chars/${n}.json`)).json(),b=await (await fetch(`/out/chars/${n}.bin`)).arrayBuffer();
  for(const p of j.parts){const g=new THREE.BufferGeometry(),F=(q,T,s)=>new THREE.BufferAttribute(new T(b,q[0],q[1]),s);g.setAttribute('position',F(p.pos,Float32Array,3));g.setAttribute('normal',F(p.nor,Float32Array,3));g.setIndex(F(p.idx,Uint32Array,1));if(p.si){g.setAttribute('skinIndex',F(p.si,Uint16Array,4));g.setAttribute('skinWeight',F(p.sw,Float32Array,4));}p.g=g;const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(g.index);h.setAttribute('normal',F(p.oln,Float32Array,3));p.gl=h;}
  return cache[n]=j;}
export class Figure{
  constructor(j){this.j=j;this.P=j.P;this.root=new THREE.Group();this.b={};const inv=[];this.list=[];
    for(const q of j.B){const b=new THREE.Bone();b.name=q.name;const m=new THREE.Matrix4().makeBasis(V(q.X),V(q.Y),V(q.Z)).setPosition(V(q.o));b.userData={bind:m,q,L:q.L};const par=q.parent&&this.b[q.parent];const l=par?par.userData.bind.clone().invert().multiply(m):m.clone();l.decompose(b.position,b.quaternion,b.scale);b.userData.rp=b.position.clone();b.userData.rq=b.quaternion.clone();(par||this.root).add(b);this.b[q.name]=b;this.list.push(b);inv.push(m.clone().invert());}
    this.root.updateMatrixWorld(true);this.skel=new THREE.Skeleton(this.list,inv);
    this.cv=document.createElement('canvas');this.cv.width=this.cv.height=1024;this.cx=this.cv.getContext('2d');this.tex=new THREE.CanvasTexture(this.cv);this.tex.anisotropy=8;this.tex.premultiplyAlpha=true;
    this.meshes={};for(const p of j.parts){const f=p.mat.kind==='ball'||p.mat.kind==='face'?{tex:this.tex,...j.face}:null;const w=p.ol===undefined?.0065:p.ol;
      const mk=(mat,layer)=>{const G=layer?p.gl:p.g;let m;if(p.rigid){m=new THREE.Mesh(G,mat);m.matrixAutoUpdate=false;m.matrix.copy(this.b[p.rigid].userData.bind).invert();this.b[p.rigid].add(m);}else{m=new THREE.SkinnedMesh(G,mat);this.root.add(m);m.bind(this.skel,new THREE.Matrix4());}m.frustumCulled=false;m.layers.set(layer);return m;};
      this.meshes[p.name]=[mk(toon({...p.mat,hero:j.name==='hero'},f),0)];if(w)this.meshes[p.name].push(mk(ink(w),1));}
    this.face('calm');}
  face(e,o){const k=this.j.face.kind;if(k==='none')return;if(k==='ball')drawHero(this.cx,1024,e,o);else drawHuman(this.cx,1024,k,o||{});this.tex.needsUpdate=true;}
  show(names){for(const n in this.meshes)this.meshes[n].forEach(m=>m.visible=!names||names.includes(n));}
  reset(){for(const b of this.list){b.position.copy(b.userData.rp);b.quaternion.copy(b.userData.rq);}return this;}
  // turn a trunk bone by Euler angles given in the figure's own axes (x = nod, y = turn, z = tilt)
  turn(n,x,y,z){const b=this.b[n],e=new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));const m=new THREE.Quaternion().setFromRotationMatrix(b.userData.bind);const par=b.parent.isBone?new THREE.Quaternion().setFromRotationMatrix(b.parent.userData.bind).invert():new THREE.Quaternion();b.quaternion.copy(par.multiply(e).multiply(m));return this;}
  // aim a bone: X along dir, Y as close as possible to hint (figure space)
  aim(n,dir,hint){const b=this.b[n],X=V(dir).normalize(),Z=X.clone().cross(V(hint)).normalize(),Y=Z.clone().cross(X);const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
    this.root.updateMatrixWorld(true);const pq=new THREE.Quaternion();b.parent.getWorldQuaternion(pq);const r=new THREE.Quaternion();this.root.getWorldQuaternion(r);b.quaternion.copy(pq.invert().multiply(r).multiply(q));return this;}
  curl(side,a,spread=0,th=null){['ix','md','rg','pk'].forEach((f,k)=>{const c=Array.isArray(a)?a[k]:a;[0,1,2].forEach(i=>{const b=this.b[f+i+side];const bend=c*[1,1.1,.75][i];b.quaternion.copy(b.userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,i?0:(k-1.4)*spread*(side==='R'?-1:1),-bend*(1))));});});
    const t=th===null?(Array.isArray(a)?a[0]:a)*.5:th;[0,1,2].forEach(i=>{const b=this.b['th'+i+side];if(!b)return;b.quaternion.copy(b.userData.rq).multiply(new THREE.Quaternion().setFromEuler(Array.isArray(t)?new THREE.Euler(...t[i]):new THREE.Euler(0,t*.5*(side==='R'?-1:1),-t*.8)));});return this;}
  stand(o={}){this.reset();const w=o.w||.16,b=o.bend||.20;for(const [n,s] of [['L',1],['R',-1]]){this.aim('ua'+n,[s*w,-1,-.05],[s,.2,-.1]);this.aim('fa'+n,[s*w*.3,-1,b],[s,.1,.0]);this.aim('hand'+n,[s*.02,-1,b*.8],[s,.0,.05]);this.curl(n,[.30,.36,.42,.48],.03,.35);
      this.aim('th'+n,[s*(o.leg||.045),-1,0],[s*.12,0,1]);this.aim('sh'+n,[s*.02,-1,-.02],[s*.12,0,1]);this.aim('foot'+n,[s*.16,0,1],[0,1,0]);}
    const L=this.P;const drop=0;this.b.hips.position.y=L.hipY+drop;return this;}
  // two-bone IK in figure space: wrist to w, elbow bends towards pole direction. Returns the missing length (0 = reached)
  reach(n,w,elbow){const s=this.root.matrixWorld.clone().invert();this.root.updateMatrixWorld(true);s.copy(this.root.matrixWorld).invert();const o=this.b['ua'+n].getWorldPosition(new THREE.Vector3()).applyMatrix4(s),a=this.P.ua,b=this.P.fa,W=V(w),d=W.clone().sub(o),D=d.length(),L=Math.min(D,(a+b)*.998);d.normalize();
    const c=(a*a+L*L-b*b)/(2*a*L),h=a*Math.sqrt(Math.max(0,1-c*c)),p=V(elbow);p.addScaledVector(d,-p.dot(d)).normalize();const e=o.clone().addScaledVector(d,a*c).addScaledVector(p,h),e2=o.clone().addScaledVector(d,L);
    const u=e.clone().sub(o).toArray(),f=e2.clone().sub(e).toArray(),hint=p.clone().addScaledVector(d,.001).toArray();this.aim('ua'+n,u,hint);this.aim('fa'+n,f,hint);return Math.max(0,D-L);}
  // close a hand round a rod: point c on its axis, axis dir, radius, direction the fingers point, elbow hint. All in figure space
  grip(n,c,axis,r,fingers,elbow){const hs=this.P.hs,A=V(axis).normalize(),X=V(fingers);X.addScaledVector(A,-X.dot(A)).normalize();const sg=n==='L'?1:-1; // axis points to the thumb side
    let Y=A.clone().cross(X).normalize().multiplyScalar(sg);const C=V(c),inwards=V(elbow);
    const w=C.clone().addScaledVector(X,-.074*hs).addScaledVector(Y,.0165*hs+r);const miss=this.reach(n,w.toArray(),elbow);this.aim('hand'+n,X.toArray(),Y.toArray());this.curl(n,0,0,0);
    this.root.updateMatrixWorld(true);const inv=this.root.matrixWorld.clone().invert(),pa=new THREE.Vector3(),pb=new THREE.Vector3(),q=new THREE.Vector3();
    const dist=(bn,rad)=>{const b=this.b[bn];b.updateWorldMatrix(true,true);pa.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv);pb.set(b.userData.L,0,0).applyMatrix4(b.matrixWorld).applyMatrix4(inv);let m=9;for(let i=0;i<=6;i++){q.lerpVectors(pa,pb,i/6).sub(C);q.addScaledVector(A,-q.dot(A));m=Math.min(m,q.length());}return m-rad-r;};
    const R={ix:.0128,md:.0132,rg:.0127,pk:.0112,th:.0142},gaps={};for(const f in R)for(let i=0;i<3;i++){const b=this.b[f+i+n],q0=b.quaternion.clone();let a=0;const ax=f==='th'?new THREE.Vector3(0,0,-1):new THREE.Vector3(0,0,-1);
        for(;a<1.75;a+=.03){b.quaternion.copy(q0).multiply(new THREE.Quaternion().setFromAxisAngle(ax,a));if(dist(f+i+n,R[f]*hs)<=.0)break;}gaps[f]=dist(f+i+n,R[f]*hs);}
    // thumb: search its two free angles at the root for the pose whose pad rests on the rod
    const T=['th0','th1','th2'].map(x=>this.b[x+n]);let best=null;for(let y=0;y<=1.5;y+=.15)for(let z=-.4;z<=1.4;z+=.15)for(let c=0;c<=1;c+=.2){T[0].quaternion.copy(T[0].userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,y*sg,-z,'YZX')));for(const k of [1,2])T[k].quaternion.copy(T[k].userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-c)));
      const d=[0,1,2].map(i=>dist('th'+i+n,R.th*hs)),e=Math.abs(d[2])+Math.max(0,-d[0]-.0005)*9+Math.max(0,-d[1]-.0005)*9+.0004*(y+Math.abs(z)+c);if(!best||e<best.e)best={e,g:d[2],q:T.map(b=>b.quaternion.clone())};}
    T.forEach((b,i)=>b.quaternion.copy(best.q[i]));gaps.th=best.g;return {miss,gaps};}
  // closed fist: the thumb lies across the index and middle fingers
  fist(n){const hs=this.P.hs,sg=n==='L'?1:-1;this.curl(n,[1.45,1.5,1.5,1.5],0,0);this.root.updateMatrixWorld(true);const T=['th0','th1','th2'].map(x=>this.b[x+n]),H=this.b['hand'+n],inv=H.matrixWorld.clone().invert(),mid=(b,k)=>new THREE.Vector3(b.userData.L*k,0,0).applyMatrix4(b.matrixWorld).applyMatrix4(inv);
    const F=['ix','md'].flatMap(f=>[0,1,2].flatMap(i=>[0,.5,1].map(k=>mid(this.b[f+i+n],k))));const tg=mid(this.b['ix1'+n],.7).lerp(mid(this.b['md1'+n],.7),.6);const m=mid(this.b['ix1'+n],.5).y;tg.y=m-.027*hs;let best=null;
    for(let y=0;y<=2;y+=.1)for(let z=-.2;z<=1.8;z+=.1)for(let c=-.1;c<=1;c+=.1){T[0].quaternion.copy(T[0].userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,y*sg,-z,'YZX')));for(const k of [1,2])T[k].quaternion.copy(T[k].userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,c*.6*sg,-c*.5)));T[0].updateWorldMatrix(false,true);
      const pts=[mid(T[1],.5),mid(T[1],1),mid(T[2],.5),mid(T[2],1)];let e=pts[2].distanceTo(tg);for(const p of pts)for(const q of F)e+=Math.max(0,.0265*hs-p.distanceTo(q))*2;if(!best||e<best.e)best={e,q:T.map(b=>b.quaternion.clone())};}
    T.forEach((b,i)=>b.quaternion.copy(best.q[i]));return best.e;}
  flat(col,edge){for(const n in this.meshes){const [a,b]=this.meshes[n];const s=(m,c)=>{if(m)m.material.uniforms.uFlat.value.set(...(c?[...new THREE.Color().setStyle(c,THREE.LinearSRGBColorSpace).toArray(),1]:[0,0,0,0]));};s(a,col);s(b,edge);}}
  place(x,y,z,yaw=0){this.root.position.set(x,y,z);this.root.rotation.set(0,yaw,0);return this;}
  fig(w){this.root.updateMatrixWorld(true);return V(w).applyMatrix4(this.root.matrixWorld.clone().invert()).toArray();}
  figd(d){return V(d).applyQuaternion(this.root.quaternion.clone().invert()).toArray();}
  world(bone,l=[0,0,0]){this.root.updateMatrixWorld(true);return V(l).applyMatrix4(this.b[bone].matrixWorld);}
  hips(x,dy,z){this.b.hips.position.set(x,this.P.hipY+dy,z);return this;}
  leg(n,ankle,knee=[0,0,1],toe=[0,0,1],toeUp=[0,1,0]){this.root.updateMatrixWorld(true);const s=this.root.matrixWorld.clone().invert(),o=this.b['th'+n].getWorldPosition(new THREE.Vector3()).applyMatrix4(s),a=this.P.th,b=this.P.sh,d=V(ankle).sub(o),D=d.length(),L=Math.min(D,(a+b)*.9995);d.normalize();
    const c=(a*a+L*L-b*b)/(2*a*L),h=a*Math.sqrt(Math.max(0,1-c*c)),p=V(knee);p.addScaledVector(d,-p.dot(d)).normalize();const u=d.clone().multiplyScalar(a*c).addScaledVector(p,h),f=d.clone().multiplyScalar(L).sub(u);this.aim('th'+n,u.toArray(),p.toArray());this.aim('sh'+n,f.toArray(),p.toArray());this.aim('foot'+n,toe,toeUp);return Math.max(0,D-L);}
  get ankle(){return this.P.hipY-this.P.th-this.P.sh;}
  // flat palm on a surface point c with outward normal nrm (from surface to hand), fingers along X
  palm(n,c,nrm,fingers,elbow){const hs=this.P.hs,N=V(nrm).normalize(),X=V(fingers);X.addScaledVector(N,-X.dot(N)).normalize();const w=V(c).addScaledVector(X,-.055*hs).addScaledVector(N,.0165*hs);const m=this.reach(n,w.toArray(),elbow);this.aim('hand'+n,X.toArray(),N.toArray());return m;}
  // grip a scythe-like pole object at height h (its own metres); k = 0 open and away .. 1 closed
  hold(n,sc,h,fingers,elbow,k=1,away=[0,0,0]){sc=sc.root||sc;sc.updateMatrixWorld(true);const c=sc.localToWorld(new THREE.Vector3(poleX(h),h,0)).toArray(),d=sc.localToWorld(new THREE.Vector3(poleX(h+.05),h+.05,0)).toArray(),C=this.fig(c),D=this.fig(d),A=D.map((x,i)=>x-C[i]);
    const g=this.grip(n,C,A,.0185,fingers,elbow);if(k<1){const F=[];for(const f of ['ix','md','rg','pk','th'])for(let i=0;i<3;i++)F.push(this.b[f+i+n]);const Q=F.map(b=>b.quaternion.clone());const hq=new THREE.Quaternion();this.b['hand'+n].getWorldQuaternion(hq);const X=new THREE.Vector3(1,0,0).applyQuaternion(hq),Y=new THREE.Vector3(0,1,0).applyQuaternion(hq);const inv=this.root.quaternion.clone().invert();X.applyQuaternion(inv);Y.applyQuaternion(inv);
      const o=this.fig(this.world('hand'+n).toArray());this.reach(n,o.map((x,i)=>x+away[i]*(1-k)),elbow);this.aim('hand'+n,X.toArray(),Y.toArray());this.curl(n,.22,.05,.1);F.forEach((b,i)=>b.quaternion.slerp(Q[i],k));}return g;}
  // thumb and index finger meet with a gap; returns the middle point and the direction between the pads (world)
  pinch(n,gap){const hs=this.P.hs,sg=n==='L'?1:-1;this.curl(n,[.62,.42,.34,.24],.05,0);this.root.updateMatrixWorld(true);const T=['th0','th1','th2'].map(x=>this.b[x+n]),I=this.b['ix2'+n];const tip=b=>new THREE.Vector3(b.userData.L*.75,0,0).applyMatrix4(b.matrixWorld);const p=tip(I),want=(.0128*.88+.0142*.88)*hs+gap;let best=null;
    for(let y=0;y<=1.6;y+=.08)for(let z=-.3;z<=1.5;z+=.08)for(let c=0;c<=.8;c+=.2){T[0].quaternion.copy(T[0].userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,y*sg,-z,'YZX')));for(const k of [1,2])T[k].quaternion.copy(T[k].userData.rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-c)));T[0].updateWorldMatrix(false,true);const e=Math.abs(tip(T[2]).distanceTo(p)-want)+.0002*(c+y);if(!best||e<best.e)best={e,q:T.map(b=>b.quaternion.clone())};}
    T.forEach((b,i)=>b.quaternion.copy(best.q[i]));T[0].updateWorldMatrix(false,true);const a=tip(T[2]);return {gap:best.e,mid:a.clone().lerp(p,(.0142*.88*hs+gap/2)/a.distanceTo(p)),dir:p.clone().sub(a).normalize()};}
  walk(s,L,o={}){const A=this.ankle,cyc=2*L,hz=o.hz||1;const bob=.014*Math.cos(s/L*Math.PI*2+.6);this.reset();this.hips(.012*Math.sin(s/L*Math.PI),-(o.drop||.035)+bob,0);const sw=Math.sin(s/L*Math.PI);this.turn('hips',.03,.10*sw,0).turn('chest',.02,-.16*sw,0);
    for(const [n,sg,off] of [['L',1,0],['R',-1,.5]]){let u=((s/cyc+off)%1+1)%1,z,y=0,p=0;if(u<.6){z=.6*L-cyc*u;p=u<.08?-.25*(1-u/.08):u>.42?.65*((u-.42)/.18)**2:0;y=p>0?.17*Math.sin(p)*.62:0;}else{const v=(u-.6)/.4,e=v*v*(3-2*v);z=-.6*L+1.2*L*e;y=.085*Math.sin(Math.PI*v)+.06*(1-e);p=.65*(1-e)-.25*e*e;}
      this.leg(n,[sg*this.P.legX*.9,A+y,z],[sg*.06,0,1],[sg*.10,-Math.sin(p),Math.cos(p)],[0,Math.cos(p),Math.sin(p)]);const a=-sg*sw*.42*(o.arm??1);this.aim('ua'+n,[sg*.15,-1,-a*.9-.05],[sg,.2,-.1]);this.aim('fa'+n,[sg*.03,-1,-a*.9+.32],[sg,.1,0]);this.aim('hand'+n,[sg*.0,-1,-a*.9+.25],[sg,0,.05]);this.curl(n,[.45,.5,.55,.6],.02,.4);}return this;}
  sway(t,k=1){this.b.hips.position.x+=.006*k*Math.sin(t*1.1);this.b.hips.position.y+=.003*k*Math.sin(t*1.9);return this;}
}
