// Shot renderer: 3D set + ink puppets on cards standing in the set + inserts + grade.
import * as T from 'three';
import {canvas,clamp,lerp,ease,noise,track,INK,rr} from './util.js';
import {drawChar,POSES,FACES} from './rig.js';
import {SETS,P,at,skyDome,blob,tex} from './sets.js';
import {INSERTS,badge} from './inserts.js';
// light moods: hemisphere sky/ground, sun, puppet tint, shadow depth, grade
export const MOODS={
  day:{sky:'#ffeeda',gnd:'#d09a80',amb:2.35,sun:'#ffd98c',pow:5.2,tint:'#ffffff',wash:'rgba(255,170,70,.02)',vig:.3},
  golden:{win:'#ffd2a0',sky:'#ffd9b0',gnd:'#c07a62',amb:2.2,sun:'#ffb25a',pow:4.8,tint:'#fff6ec',wash:'rgba(255,130,50,.05)',vig:.36},
  outdoor:{sky:'#dcecff',gnd:'#c08a5a',amb:1.9,sun:'#ffe7b8',pow:4.2,tint:'#ffffff',wash:'rgba(255,200,120,.01)',vig:.2},
  dusk:{sky:'#f3c0b8',gnd:'#86506e',amb:1.75,sun:'#ff9650',pow:4.6,tint:'#fbe7ea',wash:'rgba(170,60,130,.04)',vig:.4,win:'#ff9d86'},
  night:{sky:'#6a6fd6',gnd:'#251a58',amb:1.5,win:'#3d3c96',sun:'#7f8cff',pow:1.5,tint:'#c6bdf2',wash:'rgba(50,30,150,.2)',vig:.5},
  gloom:{sky:'#a9b0c8',gnd:'#4b4660',amb:1.4,sun:'#cfd6ea',pow:1.8,tint:'#dcdcec',wash:'rgba(60,60,130,.12)',vig:.45,win:'#b9c0d6'}
};
const PX=1/100*1.62; // world metres per puppet unit: a grown-up is 1.62 m
export class Studio{
  constructor(story,W,H){this.s=story;this.W=W;this.H=H;this.out=canvas(W,H);this.g=this.out.getContext('2d');
    this.gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});this.gl.setPixelRatio(1);this.gl.setSize(W,H,false);this.gl.shadowMap.enabled=true;this.gl.shadowMap.type=T.PCFShadowMap;
    this.gl.toneMapping=T.NoToneMapping;this.sets={};this.cards=new Map();this.small=canvas(W/4,H/4);this.mid=canvas(W,H);}
  getSet(name){if(this.sets[name])return this.sets[name];const b=(this.s.sets?.[name]||SETS[name])();const sc=new T.Scene();sc.add(b.root);
    if(b.sky)sc.add(skyDome(...b.sky));const hemi=new T.HemisphereLight('#fff','#888',1),sun=new T.DirectionalLight('#fff',1);const d=new T.Vector3(...b.sun.dir).normalize();
    sun.position.copy(d).multiplyScalar(9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const q=b.out?7.5:4.6;Object.assign(sun.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:.5,far:24});sun.shadow.bias=-.0012;sun.shadow.normalBias=.025;sun.shadow.radius=2.2;sc.add(hemi,sun,sun.target);
    if(b.sun.holes){ // an unseen wall with window openings between sun and room: gives the hard sunlit patches
      const s=new T.Shape();s.moveTo(-9,-9);s.lineTo(9,-9);s.lineTo(9,9);s.lineTo(-9,9);s.closePath();const go0=new T.Object3D();go0.position.copy(d).multiplyScalar(6);go0.lookAt(0,0,0);go0.updateMatrixWorld();const gi=go0.matrixWorld.clone().invert();
      for(const[hx,hy,hz,w,h]of b.sun.holes){const l=new T.Vector3(hx,hy,hz).applyMatrix4(gi),x=l.x,y=l.y; // [where the patch lands x,y,z, width, height]
        for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const p=new T.Path(),x0=x-w/2+i*w/2+.03,y0=y-h/2+j*h/2+.03,a=w/2-.06,c=h/2-.06;p.moveTo(x0,y0);p.lineTo(x0+a,y0);p.lineTo(x0+a,y0+c);p.lineTo(x0,y0+c);p.closePath();s.holes.push(p);}}
      const go=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:2}));go.position.copy(d).multiplyScalar(6);go.lookAt(0,0,0);go.castShadow=true;sc.add(go);}
    const fill=new T.PointLight('#ffb870',0,7,1.6);fill.position.set(0,2.05,.3);sc.add(fill);
    return this.sets[name]={sc,hemi,sun,fill,b,extra:new Map()};}
  card(id){let c=this.cards.get(id);if(c)return c;const cv=canvas(8,8),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.premultiplyAlpha=true;
    const m=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.03,premultipliedAlpha:true,side:2});const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.castShadow=true;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.5});
    const b=blob(1.05,.62,0,0,.62);c={cv,t,m,o,b};this.cards.set(id,c);return c;}
  shotAt(t){const L=this.s.shots;let i=0;while(i<L.length-1&&t>=L[i+1].start-1e-6)i++;return L[i];}
  cam(sh,t,cam){const k=sh.cam,T0=sh.dur;const keys=Array.isArray(k)?k:[k];let a=keys[0],b=a,u=0;for(let i=0;i<keys.length;i++)if(t>=(keys[i].t||0)){a=keys[i];b=keys[i+1]||a;}
    if(b!==a){const s=a.t||0,e=b.t??T0;u=ease[b.ease||'io'](clamp((t-s)/(e-s)));}
    const g=(n,d)=>{const x=a[n]??d,y=b[n]??x;return Array.isArray(x)?x.map((q,i)=>lerp(q,y[i],u)):lerp(x,y,u);};
    const pos=g('pos',[0,1.2,3]),look=g('at',[0,1,0]),fov=g('fov',38),roll=g('roll',0),h=(sh.hand??.35)*.011;
    let kx=0,ky=0;for(const s of sh.shake||[]){const q=t-s.t;if(q>=0&&q<(s.d||.4)){const f=(1-q/(s.d||.4))**2*(s.a||.05);kx+=Math.sin(q*95)*f;ky+=Math.cos(q*83)*f;}}
    cam.fov=fov;cam.aspect=this.W/this.H;cam.near=.05;cam.far=90;cam.position.set(pos[0]+noise(t*.8,1)*h+kx,pos[1]+noise(t*.9,2)*h+ky,pos[2]);cam.up.set(0,1,0);cam.lookAt(look[0]+noise(t*.7,3)*h+kx,look[1]+noise(t*.6,4)*h+ky,look[2]);cam.rotateZ(roll*Math.PI/180);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
  pose(a,t,abs){const keys=(a.act||[{t:0}]).map(k=>({...(k.t===0||!a._n?{}:{}),...(POSES[k.pose]||{}),...(FACES[k.face]||{}),...k}));if(!keys[0].t&&!keys[0].pose)keys[0]={...POSES.idle,...FACES.smug,...keys[0]};
    // each new pose starts clean: numbers the pose does not mention relax back to zero
    for(let i=1;i<keys.length;i++)if(keys[i].pose)for(const n of['drop','lift','tilt','lean'])if(keys[i][n]===undefined&&keys.slice(0,i).some(q=>q[n]!==undefined))keys[i][n]=0;
    for(let i=0;i<keys.length;i++)if(keys[i].face)for(const n of['kink','shine'])if(FACES[keys[i].face][n]===undefined)keys[i][n]=0;
    const p={...POSES.idle,...FACES.smug,...track(keys,t)};
    const last=keys.filter(k=>k.t<=t&&k.t>0&&(k.pose||k.face)).pop();if(last&&!p.squash){const q=(t-last.t)/.3;if(q<1)p.squash=Math.sin(q*Math.PI*2)*-.035*(1-q);}
    for(const l of this.s.lines||[])if(l.who===a.id&&abs>=l.start&&abs<l.end){const q=abs-l.start;p.talk=l.env?l.env[Math.min(l.env.length-1,Math.floor(q*25))]:Math.abs(Math.sin(q*19)*.6+Math.sin(q*31)*.4);}
    return p;}
  frame(t){const sh=this.shotAt(t),lt=t-sh.start,g=this.g,{W,H}=this;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';
    if(sh.insert){g.save();INSERTS[sh.insert]?INSERTS[sh.insert](g,W,H,lt,sh,this):this.s.inserts[sh.insert](g,W,H,lt,sh,this);g.restore();this.grade(MOODS[sh.mood||'day'],.55);}
    else this.scene(sh,lt,t);
    for(const o of sh.over||[]){const q=lt-(o.t||0);if(q>=0&&q<(o.d??99)){g.save();if(o.type==='badge')badge(g,W,H,q,o);else(this.s.overlays?.[o.type]||OVER[o.type])(g,W,H,q,o,sh,this);g.restore();}}
    return this.out;}
  scene(sh,t,abs){const {W,H,g}=this,S=this.getSet(sh.set),M={...MOODS[sh.mood||(S.b.out?'outdoor':'day')],...sh.light};
    S.hemi.color.set(M.sky);S.hemi.groundColor.set(M.gnd);S.hemi.intensity=M.amb;S.sun.color.set(M.sun);S.sun.intensity=M.pow;S.fill.intensity=M.lamp??(S.b.out?0:(sh.mood==='dusk'||sh.mood==='night'?5.5:1.2));
    if(S.mood!==M){S.sc.traverse(o=>{if(o.userData.win)o.material.color.set(M.win||'#ffffff');});S.mood=M;}
    const cam=this.camera||(this.camera=new T.PerspectiveCamera());this.cam(sh,t,cam);
    // props that belong to this shot
    for(const o of S.extra.values())o.visible=false;
    for(const p of sh.props||[]){const id=(p.id||p.type)+JSON.stringify(p.args||'');let o=S.extra.get(id);if(!o){o=(this.s.props?.[p.type]||P[p.type])(...(p.args||[]));S.sc.add(o);S.extra.set(id,o);}
      const k=track([{t:0,pos:[0,0,0],rot:[0,0,0],size:1,...p,id:0,type:0,args:0,act:0},...(p.act||[])],t,.3,ease.io);o.visible=!k.hide;o.position.set(...k.pos);o.rotation.set(...k.rot);o.scale.setScalar(k.size);if(p.motion)p.motion(o,t);}
    for(const c of this.cards.values()){c.o.removeFromParent();c.b.removeFromParent();}
    const used=[];(sh.actors||[]).forEach((a,i)=>{const spec=this.s.cast[a.id],p=this.pose(a,t,abs);const c=this.card(a.id+'#'+i);const size=(spec.scale||1)*(p.size??1),u=PX*size;
      const m=track([{t:0,pos:a.pos||[0,0]},...(a.move||[])],t,.5,ease.io),y=(a.y||0)+(p.jump||0),pos=new T.Vector3(m.pos[0],y,m.pos[1]);
      const dx=cam.position.x-pos.x,dz=cam.position.z-pos.z,ry=Math.atan2(dx,dz);
      // only the part of the puppet the camera can see is drawn, at screen resolution, so close-ups stay sharp
      const mid=pos.clone().add(new T.Vector3(0,50*u,0)),depth=Math.max(.15,mid.clone().sub(cam.position).dot(cam.getWorldDirection(new T.Vector3()))),ppu=H/(2*Math.tan(cam.fov*Math.PI/360)*depth)*u;
      let x0=-58,x1=58,y0=-128,y1=9;const inv=new T.Matrix4().makeRotationY(ry).setPosition(pos).invert(),org=cam.position.clone().applyMatrix4(inv);
      if(ppu*137>H*1.25){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,bad=false;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const v=new T.Vector3(i*1.12,j*1.12,.5).unproject(cam).applyMatrix4(inv).sub(org);if(v.z>=-1e-4){bad=true;break;}const k=-org.z/v.z,X=(org.x+v.x*k)/u,Y=-(org.y+v.y*k)/u;a0=Math.min(a0,X);a1=Math.max(a1,X);b0=Math.min(b0,Y);b1=Math.max(b1,Y);}
        if(!bad){x0=Math.max(x0,a0);x1=Math.min(x1,a1);y0=Math.max(y0,b0);y1=Math.min(y1,b1);}}
      if(x1-x0<2||y1-y0<2)return;const r=Math.min(ppu*1.15,2300/(x1-x0),1800/(y1-y0));const w=Math.ceil((x1-x0)*r),h=Math.ceil((y1-y0)*r);
      if(c.cv.width!==w||c.cv.height!==h){c.cv.width=w;c.cv.height=h;c.t.dispose();}const q=c.cv.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(r,0,0,r,-x0*r,-y0*r);drawChar(q,spec,p,abs);
      if(a.dark){q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=`rgba(35,12,60,${a.dark})`;q.fillRect(0,0,w,h);q.globalCompositeOperation='source-over';}
      c.t.needsUpdate=true;c.m.color.set(a.tint||M.tint);c.o.scale.set((x1-x0)*u,(y1-y0)*u,1);const L=new T.Vector3((x0+x1)/2*u,-(y0+y1)/2*u,0).applyAxisAngle(new T.Vector3(0,1,0),ry);c.o.position.copy(pos).add(L);c.o.rotation.set(0,ry,0);c.o.renderOrder=10-depth;S.sc.add(c.o);
      c.b.position.set(pos.x,(a.floor??0)+.014,pos.z);c.b.scale.set(size,size,1);c.b.visible=!a.noBlob;S.sc.add(c.b);used.push(c);});
    const dof=(sh.dof||0)*H/1080;
    if(dof>0){ // soft set, sharp puppets: set first, then puppets alone with the set still hiding what is behind it
      used.forEach(c=>{c.m.colorWrite=false;c.m.depthWrite=false;});this.gl.setClearColor(0,1);this.gl.render(S.sc,cam);g.drawImage(this.gl.domElement,0,0);g.filter=`blur(${dof}px)`;g.drawImage(this.gl.domElement,0,0);g.filter='none';
      used.forEach(c=>{c.m.colorWrite=true;c.m.depthWrite=true;});const save=[];S.sc.traverse(o=>{if(o.isMesh&&!used.some(c=>c.o===o)&&o.visible){for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.colorWrite){m.colorWrite=false;save.push(m);}}});
      this.gl.shadowMap.autoUpdate=false;this.gl.setClearColor(0,0);this.gl.render(S.sc,cam);this.gl.shadowMap.autoUpdate=true;save.forEach(m=>m.colorWrite=true);g.drawImage(this.gl.domElement,0,0);
    }else{this.gl.setClearColor(0,1);this.gl.render(S.sc,cam);g.drawImage(this.gl.domElement,0,0);}
    this.grade(M,1);}
  grade(M,k){const{g,W,H,small}=this,s=small.getContext('2d');s.globalCompositeOperation='copy';s.filter=`blur(${Math.round(H/150)}px) brightness(.92) contrast(1.35)`;s.drawImage(this.out,0,0,small.width,small.height);s.filter='none';
    g.globalCompositeOperation='screen';g.globalAlpha=.1*k;g.drawImage(small,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='soft-light';g.fillStyle='rgba(255,170,90,'+.09*k+')';g.fillRect(0,0,W,H);
    g.globalCompositeOperation='source-over';g.fillStyle=M.wash;g.globalAlpha=k;g.fillRect(0,0,W,H);const v=g.createRadialGradient(W/2,H*.48,H*.42,W/2,H/2,H*1.08);v.addColorStop(0,'rgba(24,4,48,0)');v.addColorStop(1,`rgba(24,4,48,${M.vig})`);g.fillStyle=v;g.fillRect(0,0,W,H);g.globalAlpha=1;}
}
export const OVER={
  flash:(g,W,H,t,o)=>{const d=o.d||.16;g.fillStyle=o.col||'#fff';g.globalAlpha=(1-t/d)*(o.a??.85);g.fillRect(0,0,W,H);},
  fade:(g,W,H,t,o)=>{g.fillStyle=o.col||'#0d0620';g.globalAlpha=clamp(o.out?t/(o.d||.5):1-t/(o.d||.5));g.fillRect(0,0,W,H);},
  lines:(g,W,H,t,o)=>{g.strokeStyle=o.col||'rgba(255,255,255,.75)';g.lineCap='round';const n=30,f=Math.floor(t*12);for(let i=0;i<n;i++){const a=i/n*6.283+noise(i,f)*.1,r0=H*(.56+noise(i*3,f+5)*.1);g.lineWidth=H*.004*(1+Math.abs(noise(i,9))*2);g.beginPath();g.moveTo(W/2+Math.cos(a)*r0*1.5,H/2+Math.sin(a)*r0);g.lineTo(W/2+Math.cos(a)*H*1.9,H/2+Math.sin(a)*H*1.3);g.stroke();}},
  puff:(g,W,H,t,o)=>{const u=clamp(t/(o.d||.45));for(let i=0;i<9;i++){const a=i/9*6.283,r=H*(o.r||.1)*ease.out(u)*(1+noise(i,2)*.2),s=H*.045*(o.s||1)*(1-u);if(s<.5)continue;g.beginPath();g.arc(o.x*W+Math.cos(a)*r*1.2,o.y*H+Math.sin(a)*r*.7,s,0,7);g.fillStyle='#fff6e6';g.strokeStyle=INK;g.lineWidth=H*.005;g.stroke();g.fill();}},
  rewind:(g,W,H,t,o,sh,st)=>{const m=st.mid.getContext('2d');m.globalCompositeOperation='copy';m.drawImage(st.out,0,0);const f=Math.floor(t*25);for(let i=0;i<14;i++){const y=(i/14+noise(i,f)*.03)*H,dx=noise(i*2,f+3)*W*.05;g.drawImage(st.mid,0,y,W,H/14,dx,y,W,H/14);}g.globalCompositeOperation='screen';g.fillStyle='rgba(40,150,255,.22)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';},
  eyelids:(g,W,H,t,o)=>{const u=ease.io(clamp(t/(o.d||.6))),k=o.close?1-u:u;g.fillStyle='#0d0620';for(const s of[-1,1]){g.beginPath();g.moveTo(0,s<0?0:H);g.lineTo(0,H/2+s*H*.6*k);g.quadraticCurveTo(W/2,H/2+s*H*1.1*k,W,H/2+s*H*.6*k);g.lineTo(W,s<0?0:H);g.fill();}}
};
