// Characters: skeletons, distance functions, colours. Bind pose: arms 45° down, legs straight.
import {len,clamp,smin,smax,sphere,ell,cap,box,U,I,sub,grow,mir,trunk,frame} from './sdf.js';
const S=Math.SQRT1_2,add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const lerp=(a,b,t)=>a+(b-a)*t;

export function skeleton(P){ // list of bones: name,parent,origin,axes X(along) Y Z,length
  const B=[];const b=(name,parent,o,X,Y,L)=>{const Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];B.push({name,parent,o,X,Y,Z,L});};
  const up=[0,1,0],fw=[0,0,1];
  b('hips',null,[0,P.hipY,0],up,fw,P.waistY-P.hipY);
  b('spine','hips',[0,P.waistY,0],up,fw,P.chestY-P.waistY);
  b('chest','spine',[0,P.chestY,0],up,fw,P.neckY-P.chestY);
  b('neck','chest',[0,P.neckY,P.neckZ||0],up,fw,P.headY-P.neckY);
  b('head','neck',[0,P.headY,P.headZ||0],up,fw,.2);
  for(const s of [1,-1]){const n=s>0?'L':'R';const d=[s*S,-S,0],y=[s*S,S,0];
    const sh=[s*P.shX,P.shY,P.shZ||0],el=add(sh,d,P.ua),wr=add(el,d,P.fa);
    b('ua'+n,'chest',sh,d,y,P.ua);b('fa'+n,'ua'+n,el,d,y,P.fa);b('hand'+n,'fa'+n,wr,d,y,.09*P.hs);
    // hand frame: X along fingers, Y back of the hand, thumb towards +z
    HAND.forEach(([fn,x,z,ls,r,ang])=>{const c=Math.cos(ang),q=Math.sin(ang);const X=[d[0]*c,d[1]*c,q];let o=add(add(wr,d,x*P.hs),[0,0,1],z*P.hs),par='hand'+n;
      if(fn==='th')o=add(o,y,-.008*P.hs);
      ls.forEach((l,i)=>{b(fn+i+n,par,o,X,y,l*P.hs);par=fn+i+n;o=add(o,X,l*P.hs);});});
    const h=[s*P.legX,P.hipY,0];b('th'+n,'hips',h,[0,-1,0],fw,P.th);b('sh'+n,'th'+n,[h[0],P.hipY-P.th,0],[0,-1,0],fw,P.sh);
    b('foot'+n,'sh'+n,[h[0],P.hipY-P.th-P.sh,0],fw,up,.15);}
  return B;}
const HAND=[['ix',.088,.031,[.032,.023,.019],.0128,.07],['md',.092,.0105,[.035,.026,.020],.0132,.015],['rg',.088,-.0105,[.032,.024,.019],.0127,-.04],['pk',.080,-.030,[.026,.018,.016],.0112,-.11],['th',.026,.036,[.036,.028,.022],.0142,.78]];

function handF(P,B,n){const g=B.find(b=>b.name==='hand'+n),s=P.hs;
  const palm=frame(U(.012*s,box([.047*s,0,0],[.045*s,.0165*s,.040*s],.016*s),cap([-.012*s,0,0],[.02*s,0,0],P.wr,.022*s),ell([.034*s,-.008*s,.026*s],[.03*s,.016*s,.018*s])),g.o,g.X,g.Y,g.Z.map(v=>v));
  const fs=HAND.map(([fn,,,,r])=>{const q=[0,1,2].map(i=>B.find(b=>b.name===fn+i+n));return U(.002,...q.map((b,i)=>cap(b.o,add(b.o,b.X,b.L-(i===2?r*s*.6:0)),r*s*(1-.05*i),r*s*(1-.05*(i+1)))));});
  return (x,y,z)=>{let d=1;for(const f of fs)d=Math.min(d,f(x,y,z));return smin(d,palm(x,y,z),.010*s);};}

const hero={hipY:.76,waistY:.86,chestY:1.02,neckY:1.17,headY:1.475,shX:.185,shY:1.125,ua:.26,fa:.24,hs:1,wr:.027,legX:.080,th:.34,sh:.35};
function human(H,o={}){const w=o.w||1;return Object.assign({H,hipY:.505*H,waistY:.60*H,chestY:.70*H,neckY:.825*H,headY:H*(1-.5/(o.heads||7.8)),hh:H/(o.heads||7.8),neckZ:-.004*H,headZ:.012*H,shX:.103*H*w,shY:.805*H,ua:.168*H,fa:.145*H,hs:.105*H/.17,wr:.0155*H,legX:.049*H*w,th:.235*H,sh:.225*H},o);}

// ---- parts helpers
const limb=(o,d,L,st)=>(x,y,z)=>{const px=x-o[0],py=y-o[1],pz=z-o[2];const u=px*d[0]+py*d[1]+pz*d[2],t=clamp(u,0,L);let i=0;while(i<st.length-2&&t>st[i+1][0]*L)i++;let q=clamp((t/L-st[i][0])/(st[i+1][0]-st[i][0]),0,1);q=q*q*(3-2*q);return (len(px-d[0]*t,py-d[1]*t,pz-d[2]*t)-lerp(st[i][1],st[i+1][1],q))*.95;};
const armF=(P,r)=>s=>limb([s*P.shX,P.shY,P.shZ||0],[s*S,-S,0],P.ua+P.fa,[[0,r[0]],[.46,r[1]],[.64,r[2]],[1,r[3]]]);
const legF=(P,r)=>s=>limb([s*P.legX,P.hipY,0],[0,-1,0],P.th+P.sh,[[0,r[0]],[.47,r[1]],[.63,r[2]],[1,r[3]]]);
const traps=(P,r,y=.05)=>mir(cap([0,P.shY+y,-.008],[P.shX*.93,P.shY-r*.12,-.004],r*.8,r));
const along=(P,L)=>(x,y)=>{const ax=Math.abs(x);return ax<P.shX+(P.gate??.03)?-9:((ax-P.shX)*S-(y-P.shY)*S)-L;}; // <0 closer to the shoulder than L
const wave=(y0,a,n)=>(x,y,z)=>y0+a*Math.sin(n*Math.atan2(z,x)+.8)-y;
const M=(light,shade,ex={})=>({light,shade,...ex});
const SKIN=M('#f8f6f2','#b8b0d0');

function shoes(P,parts,cu,cs,cSole,k=1,lace=null){for(const s of [1,-1]){const n=s>0?'L':'R',x=s*P.legX,a=P.hipY-P.th-P.sh;const L=k;
    const o=[x+s*.006*L,0,0];const up=U(.022*L,cap([x,a+.012*L,-.006],[x,a-.01*L,0],.046*L,.05*L),ell([o[0],.040*L,-.012*L],[.045*L,.047*L,.056*L]),cap([o[0],.05*L,.02*L],[o[0]+s*.004,.032*L,.118*L],.038*L,.034*L),ell([o[0]+s*.003,.036*L,.108*L],[.050*L,.035*L,.054*L]));
    const cut=(xx,y,z)=>Math.max(.020*L-y,y-(a+.03*L));
    parts.push({name:'shoe'+n,rigid:'foot'+n,f:I(.004,up,cut),h:.007*L,lo:[x-.08*L,-.01,-.09*L],hi:[x+.08*L,a+.07*L,.2*L],mat:cu});
    const sole=(xx,y,z)=>{const t=clamp((z+.065*L)/(.225*L),0,1);const w=lerp(.040,.050,Math.sin(t*2.2))*L;const q=Math.hypot(xx-o[0]-s*.003,Math.max(Math.abs(z-.050*L)-.068*L,0))-w;return smax(q,Math.max(-y,y-.024*L),.006*L);};
    parts.push({name:'sole'+n,rigid:'foot'+n,f:sole,h:.007*L,lo:[x-.08*L,-.01,-.1*L],hi:[x+.08*L,.05,.21*L],mat:cSole});
    if(lace)parts.push({name:'lace'+n,rigid:'foot'+n,f:U(.001,...[0,1,2].map(i=>cap([o[0]-.022*L,(.093-.011*i)*L,(.030+.021*i)*L],[o[0]+.022*L,(.0875-.011*i)*L,(.040+.021*i)*L],.0045*L))),h:.0035*L,lo:[x-.05*L,.02,0],hi:[x+.05*L,.12*L,.12*L],mat:lace});}}
function hands(P,B,parts,mat,h=.0045){for(const n of ['L','R']){const g=B.find(b=>b.name==='hand'+n);const c=add(g.o,g.X,.09*P.hs),q=.13*P.hs;parts.push({name:'hand'+n,bones:B.filter(b=>b.name.endsWith(n)&&/^(hand|ix|md|rg|pk|th\d|fa)/.test(b.name)).map(b=>b.name),fall:.0045*P.hs,f:handF(P,B,n),h:h*P.hs,lo:c.map(v=>v-q),hi:c.map(v=>v+q),mat,ol:.0045});}}

// ---- human head, unit = head height, chin -0.5, crown +0.5
function headF(o){const j=o.jaw||1,nz=o.nose||1,ch=o.cheek||1,wd=o.wide||1;
  const base=U(.10,ell([0,.13,-.05],[.335*wd,.37,.40]),ell([0,-.10,.07],[.265*wd*ch,.33,.285]),mir(box([.0,-.29,.08],[.175*j,.13,.17],.08)));
  const add1=U(.06,base,mir(cap([.05,.055,.335],[.17*wd,.06,.27],.042*(o.brow||1))),mir(ell([.185*wd,-.10,.225],[.065,.05,.07])),ell([0,-.415,.235],[.085*j,.075,.085*(o.chin||1)]));
  const soc=mir(ell([.135,-.02,.415],[.075,.045,.085]));
  const nose=U(.03,cap([0,.03,.335],[0,-.125,.335+.095*nz],.026,.036*Math.sqrt(nz)),mir(sphere([.036,-.14,.365],.032)));
  const ear=mir(sub(ell([.335*wd,-.045,-.02],[.035,.105,.062]),ell([.365*wd,-.035,.0],[.02,.065,.032]),.02));
  return U(.02,U(.045,sub(add1,soc,.06),nose),ear);}
const inHead=(P,f)=>{const s=P.hh,oy=P.headY,oz=P.headZ||0;return (x,y,z)=>f(x/s,(y-oy)/s,(z-oz)/s)*s;};
function headPart(P,parts,name,f,mat,r=.62,h=.0062,ex={}){const s=P.hh;parts.push({name,rigid:'head',f:inHead(P,f),h:h*(s/.27),lo:[-r*s,P.headY-r*s,(P.headZ||0)-r*s],hi:[r*s,P.headY+(r+.15)*s,(P.headZ||0)+r*s],mat,...ex});}

export function build(name){
  const parts=[];let P,B;
  if(name==='hero'){
    P=hero;B=skeleton(P);
    const T=trunk([[.68,.128,.092,0],[.76,.150,.104,0],[.86,.128,.088,0],[.97,.146,.094,0],[1.09,.163,.098,0],[1.155,.125,.080,-.004],[1.20,.066,.062,-.004]]);
    const aL=armF(P,[.052,.041,.042,.029]),lL=legF(P,[.080,.062,.064,.050]),A=mir(aL(1)),Lg=mir(lL(1));
    const neck=cap([0,1.13,-.004],[0,1.32,0],.066,.060),tor=U(.03,T,A,neck,traps(P,.046,.055)),leg=U(.03,T,mir(legF(P,[.083,.070,.069,.064])(1)));
    parts.push({name:'skin',f:I(.002,tor,(x,y,z)=>1.04-y+(Math.abs(x)>.24?-9:0),(x,y)=>Math.abs(x)<.15?-9:.115-((Math.abs(x)-P.shX)*S-(y-P.shY)*S)),h:.008,mat:SKIN,lo:[-.62,.72,-.16],hi:[.62,1.36,.16],bones:'upper'});
    hands(P,B,parts,SKIN);
    const neckHole=ell([0,1.215,.02],[.088,.062,.10]);
    const fold=(f,a)=>(x,y,z)=>f(x,y,z)-a*Math.sin(y*46+x*22)*Math.sin(x*31+z*17);
    const shirt=U(.03,grow(T,.013),grow(leg,.017),traps(P,.056,.050),mir(cap([P.shX-.004,P.shY-.004,0],[P.shX+.17*S,P.shY-.17*S,0],.058,.069)));
    parts.push({name:'shirt',f:I(.004,sub(shirt,neckHole,.006),wave(.775,.007,5),along(P,.145)),h:.008,mat:M('#19b5ac','#1a6f8a'),lo:[-.4,.7,-.18],hi:[.4,1.28,.18],bones:'upper+'});
    parts.push({name:'rib',f:sub(I(.003,grow(shirt,.003),(x,y,z)=>neckHole(x,y,z)-.016),neckHole,.003),h:.006,mat:M('#0f8f8c','#155a74'),lo:[-.2,1.05,-.16],hi:[.2,1.28,.16],bones:'upper+',ol:.003});
    parts.push({name:'trousers',f:I(.004,grow(leg,.008),(x,y,z)=>.098-y+(.006*Math.sin(Math.atan2(z,Math.abs(x)-.08)*3)),(x,y)=>y-.845),h:.008,mat:M('#33365a','#1b1a38'),lo:[-.22,.06,-.17],hi:[.22,.95,.17],bones:'lower'});
    shoes(P,parts,M('#e2433a','#8c1f3c'),0,M('#fbf4e6','#b9aecb'),1.02,M('#fbf4e6','#b9aecb'));
    parts.push({name:'headball',rigid:'head',f:sphere([0,P.headY,0],.225),h:.012,mat:{...SKIN,kind:'ball'},ol:.015,lo:[-.25,1.22,-.25],hi:[.25,1.73,.25]});
    // personal mark: two short ink horns swept back, rooted inside the ball
    const horn=(s)=>{const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([s*(.028+.050*t+.018*t*t),P.headY+.205+.135*t-.035*t*t,.03-.02*t-.075*t*t]);}return U(.004,...p.slice(1).map((q,i)=>cap(p[i],q,.0165*(1-(i/8)**2*.9),.0165*(1-((i+1)/8)**2*.92))));};
    parts.push({name:'mark',rigid:'head',f:U(.004,horn(1),horn(-1)),h:.005,mat:M('#0d0a17','#0d0a17'),ol:0,lo:[-.15,1.64,-.12],hi:[.15,1.86,.1]});
    // his object: a silver dollar on a red cord
    const cord=(x,y,z)=>{const t=clamp((1.165-y)/.17,0,1);const front=shirt(x,y,z)-.010;return smax(Math.abs(front)-.0045,Math.abs(Math.abs(x)-lerp(.074,.004,t))-.0036,.002)+Math.max(0,-z*9)+Math.max(0,y-1.168,1.000-y);};
    parts.push({name:'cord',f:cord,h:.004,mat:M('#e2433a','#8c1f3c'),ol:.003,lo:[-.1,.98,.02],hi:[.1,1.19,.15],bones:['chest','spine']});
    const cz=.128;const disc=(r,t,z0)=>(x,y,z)=>smax(Math.hypot(x,y-.968)-r,Math.abs(z-z0)-t,.003);
    parts.push({name:'coin',rigid:'spine',f:sub(disc(.035,.005,cz),disc(.029,.004,cz+.006),.001),h:.0032,mat:M('#e9ecf2','#8f97b8'),ol:.004,lo:[-.045,.92,.10],hi:[.045,1.015,.16]});
    const sp=[];for(let i=0;i<=16;i++){const t=i/16,a=t<.5?lerp(.35,1.5*Math.PI,t*2):lerp(.5*Math.PI,-1.15*Math.PI+.35*0,t*2-1);sp.push([.0085*Math.cos(a),.968+(t<.5?.0072:-.0072)+.0072*Math.sin(a),cz+.003]);}
    parts.push({name:'coin1',rigid:'spine',f:U(.0008,...sp.slice(1).map((q,i)=>cap(sp[i],q,.0021)),box([0,.968,cz+.003],[.0013,.0195,.0022])),h:.0016,mat:M('#3b4170','#2f3358'),ol:0,lo:[-.015,.945,.12],hi:[.015,.991,.14]});
    return {name,P,B,parts,face:{kind:'ball',c:[0,P.headY,0],s:.225}};
  }
  if(name==='death'){
    P=human(2.15,{w:1.0,heads:8});B=skeleton(P);const H=P.H,F=M('#ecdcd2','#a792b8'),C=M('#2a2c44','#12111f'),C2=M('#3d4163','#1c1b33');
    const T=trunk([[.47*H,.085*H,.060*H,0],[.505*H,.082*H,.058*H,0],[.60*H,.068*H,.048*H,0],[.72*H,.088*H,.056*H,.004],[.79*H,.080*H,.046*H,-.004],[.83*H,.034*H,.032*H,-.008]]);
    const neck=cap([0,.80*H,-.012],[0,P.headY-.01,.0],.029*H,.028*H);
    parts.push({name:'skin',f:I(.003,U(.03,T,neck),(x,y,z)=>.79*H-y),h:.008,mat:F,lo:[-.2,.76*H,-.15],hi:[.2,.95*H,.15],bones:'upper'});
    hands(P,B,parts,F);
    const sleeve=mir(U(.03,cap([P.shX-.012,P.shY-.012,0],add([P.shX,P.shY,0],[S,-S,0],P.ua),.062,.058),cap(add([P.shX,P.shY,0],[S,-S,0],P.ua),add([P.shX,P.shY,0],[S,-S,0],P.ua+P.fa-.012),.056,.062)));
    const skirt=(x,y,z)=>{const t=clamp((.60*H-y)/(.47*H),0,1);const a=Math.atan2(z,x);const fl=1+.055*t*Math.sin(a*7+1.1)+.03*t*Math.sin(a*13);const w=lerp(.076*H,.150*H,t**.8)*fl,d=lerp(.056*H,.118*H,t**.8)*fl;return smax((Math.hypot(x/w,z/d)-1)*Math.min(w,d)*.9,Math.max(y-.615*H,.135*H+.012*Math.sin(a*3)-y),.012);};
    const slit=(x,y,z)=>smax(Math.abs(x-.012)-lerp(.0,.075,clamp((.55*H-y)/(.42*H),0,1)),Math.max(-z,y-.55*H),.01);
    const inner=(x,y,z)=>{const t=clamp((.60*H-y)/(.47*H),0,1);const w=lerp(.06*H,.136*H,t),d=lerp(.04*H,.104*H,t);return Math.max((Math.hypot(x/w,z/d)-1)*Math.min(w,d),y-.52*H);};
    const top=U(.03,grow(T,.022),sleeve,traps(P,.060,.045));const vee=(x,y,z)=>{const t=clamp((y-.695*H)/(.13*H),0,1);return Math.max(Math.abs(x)-.075*t,-z+.02,.695*H-y);};
    parts.push({name:'coat',f:I(.004,sub(sub(sub(U(.03,top,skirt),inner,.006),slit,.006),vee,.004),(x,y,z)=>y-.822*H),h:.0095,mat:C,lo:[-.85,.1*H,-.36],hi:[.85,.86*H,.36],bones:'coat'});
    parts.push({name:'cuff',f:mir((x,y,z)=>{const d=[S,-S,0],e=add([P.shX,P.shY,0],d,P.ua+P.fa-.07),g=add(e,d,.062);return sub(cap(e,g,.066,.069),(X,Y,Z)=>Math.max(-((X-e[0])*S-(Y-e[1])*S),((X-e[0])*S-(Y-e[1])*S)-.062)*-1+0,.004)(x,y,z);}),h:.008,mat:C2,lo:[-.85,.4*H,-.1],hi:[.85,.7*H,.1],bones:'upper'});
    parts.push({name:'vest',f:I(.003,grow(T,.010),(x,y,z)=>Math.max(.56*H-y,y-.80*H,-z)),h:.009,mat:M('#7a2438','#43163a'),lo:[-.25,.5*H,-.02],hi:[.25,.83*H,.2],bones:'upper'});
    parts.push({name:'shirt',f:I(.003,grow(T,.0145),(x,y,z)=>{const t=clamp((y-.735*H)/(.085*H),0,1);return Math.max(Math.abs(x)-.052*t,.735*H-y,y-.822*H,-z+.01);}),h:.006,mat:M('#f3efe8','#aaa2c8'),lo:[-.1,.7*H,-.02],hi:[.1,.85*H,.2],bones:'upper',ol:.003});
    parts.push({name:'tie',f:U(.006,box([0,.806*H,.092],[.017,.015,.013],.008),I(.002,grow(T,.022),(x,y,z)=>Math.max(Math.abs(x)-lerp(.012,.024,clamp((.80*H-y)/.2,0,1)),.70*H-y,y-.805*H,-z+.02))),h:.006,mat:M('#1b1a2c','#0d0a17'),lo:[-.05,.68*H,.0],hi:[.05,.83*H,.2],bones:'upper',ol:.003});
    // lapels + standing collar
    const lap=mir((x,y,z)=>{const t=clamp((y-.695*H)/(.125*H),0,1),e=.075*t;const bw=.062*Math.sin(Math.PI*clamp(t*.72+.12,0,1))+.004;const notch=Math.abs(y-.785*H+(.1*(x-.1)))-.006;return smax(smax(smax(top(x,y,z)-.011,Math.abs(x-e-bw*.5)-bw*.5,.004),Math.max(-z+.01,.69*H-y,y-.815*H),.004),x>e+bw*.45?-notch:-1,.004);});
    parts.push({name:'lapel',f:lap,h:.0065,mat:C2,lo:[-.2,.68*H,-.0],hi:[.2,.84*H,.2],bones:'upper',ol:.004});
    const col=(x,y,z)=>{const t=(y-.80*H)/(.062*H);const w=lerp(.105,.112,t),d=lerp(.092,.105,t);const q=Math.abs(Math.hypot(x/w,(z+.012)/d)-1)*Math.min(w,d)-.007;const a=Math.atan2(x,z+.012);return Math.max(q,Math.abs(t-.5)*.062*H-.031*H+.05*Math.max(0,1-Math.abs(a)/1.1),.62-Math.abs(a))*(.8);};
    parts.push({name:'collar',f:(x,y,z)=>{const a=Math.abs(Math.atan2(x,z+.012));const t=clamp((y-.795*H)/(.065*H),0,1);const w=lerp(.100,.128,t),d=lerp(.088,.118,t);const q=Math.abs((Math.hypot(x/w,(z+.012)/d)-1)*Math.min(w,d))-.008;const topY=.862*H-.05*clamp(1-(a-.55)/1.2,0,1);return smax(q,Math.max(y-topY,.795*H-y,(.60-a)*.1),.004);},h:.0065,mat:C2,lo:[-.17,.77*H,-.17],hi:[.17,.89*H,.15],bones:['chest'],ol:.005});
    parts.push({name:'belt',f:I(.004,U(.02,grow(T,.031),grow(skirt,.010)),(x,y,z)=>Math.abs(y-.585*H)-.022),h:.007,mat:M('#5b3a2c','#2f1a2c'),lo:[-.24,.55*H,-.2],hi:[.24,.62*H,.2],bones:['spine','hips'],ol:.004});
    parts.push({name:'buckle',rigid:'hips',f:sub(box([0,.585*H,.142],[.034,.030,.010],.006),box([0,.585*H,.15],[.021,.017,.02],.003)),h:.005,mat:M('#e0b04a','#8d5a3a'),ol:.004,lo:[-.06,.56*H,.11],hi:[.06,.61*H,.17]});
    parts.push({name:'buttons',f:U(.001,...[0,1,2,3].map(i=>sphere([0,(.725-.034*i)*H,[.139,.128,.119,.116][i]],.009))),h:.004,mat:M('#e0b04a','#8d5a3a'),ol:.003,lo:[-.02,.6*H,.09],hi:[.02,.74*H,.16],bones:['spine','chest']});
    const lg=mir(legF(P,[.036*H,.029*H,.029*H,.026*H])(1));parts.push({name:'trousers',f:I(.004,lg,(x,y)=>.05*H-y),h:.0095,mat:M('#23233a','#11101d'),lo:[-.25,.04*H,-.12],hi:[.25,.56*H,.12],bones:'lower'});
    shoes(P,parts,M('#1d1c2c','#0d0a17'),0,M('#3a3550','#1c1830'),1.42);
    // hourglass on the belt
    const hx=.150,hy=.525*H,hz=.115;const at=f=>(x,y,z)=>f(x-hx,y-hy,z-hz);const rr=(x,z)=>Math.hypot(x,z);
    parts.push({name:'hgframe',rigid:'hips',f:at(U(.002,(x,y,z)=>smax(rr(x,z)-.034,Math.abs(Math.abs(y)-.056)-.006,.004),...[0,1,2,3].map(i=>{const a=i*Math.PI/2+.78;return cap([.028*Math.cos(a),-.055,.028*Math.sin(a)],[.028*Math.cos(a),.055,.028*Math.sin(a)],.0035);}),cap([0,.06,0],[-.02,.115,-.01],.003))),h:.004,mat:M('#e0b04a','#8d5a3a'),ol:.004,lo:[hx-.05,hy-.08,hz-.05],hi:[hx+.05,hy+.13,hz+.05]});
    parts.push({name:'hgglass',rigid:'hips',f:at((x,y,z)=>smax(rr(x,z)-(.005+.021*Math.sin(Math.min(1,Math.abs(y)/.034)*1.57)),Math.abs(y)-.050,.004)*.8),h:.0035,mat:M('#cfe6f2','#86a5cc'),ol:.002,lo:[hx-.04,hy-.06,hz-.04],hi:[hx+.04,hy+.06,hz+.04]});
    // head
    headPart(P,parts,'headm',headF({jaw:.92,nose:1.08,cheek:.90,brow:1.15,wide:.93,chin:1.15}),{...F,kind:'face'},.62,.0052,{ol:.005});
    const hs=ell([0,.13,-.05],[.345,.385,.425]);
    const hair=(x,y,z)=>{const st=.005*Math.sin(Math.atan2(z+.1,.3-y*.0)*26+y*5);const sh=U(.03,grow(hs,.018),mir(ell([.27,-.08,-.10],[.070,.17,.13])),ell([0,-.12,-.29],[.24,.24,.13]))(x,y,z)-st;const face=Math.max(z-.06-.12*clamp((y-.1)*3,0,1)-.10*clamp(1-Math.abs(x)*9,0,1)*clamp((y-.25)*8,0,1),0-1);return smax(smax(sh,face,.02),-.37-y+.06*Math.cos(x*18),.02);};
    headPart(P,parts,'hair',hair,M('#c9cbd8','#777a9c'),.62,.0062,{ol:.005});
    const hat=(x,y,z)=>{const Z=z+.03,Y=y-.20-.05*Z;const brim=smax(Math.hypot(x/.68,Z/.74)*.7-.7+0,Math.abs(Y-.10*(x*x)*1.3)-.018,.012);const t=clamp(Y/.36,0,1);const cr=smax((Math.hypot(x/lerp(.385,.335,t),Z/lerp(.445,.37,t))-1)*.36,Math.max(-Y,Y-.36-.05*Math.abs(Z)+.085*Math.exp(-((x/.10)**2))),.04);return smin(brim,cr,.02);};
    headPart(P,parts,'hat',hat,M('#26273d','#100f1c'),.86,.0068,{ol:.007});
    headPart(P,parts,'hatband',(x,y,z)=>{const Z=z+.03,Y=y-.20-.05*Z;return smax((Math.hypot(x/.392,Z/.448)-1)*.37,Math.abs(Y-.06)-.032,.008);},M('#7a2438','#43163a'),.62,.0062,{ol:.003});
    return {name,P,B,parts,face:{kind:'death',c:[0,P.headY,P.headZ],s:P.hh}};
  }
  if(name==='june'){
    P=human(1.25,{w:.93,heads:5.9});P.shY=.765*1.25;P.neckY=.79*1.25;P.hs*=.95;B=skeleton(P);const H=P.H,F=M('#f6cda9','#c98a94');
    P.gate=.045;const T=trunk([[.46*H,.078*H,.064*H,0],[.505*H,.082*H,.066*H,0],[.60*H,.072*H,.060*H,.004],[.70*H,.080*H,.060*H,0],[.765*H,.072*H,.050*H,0],[.80*H,.034*H,.034*H,-.004]]);
    const A=mir(armF(P,[.030*H,.024*H,.024*H,.019*H])(1)),L=mir(legF(P,[.050*H,.036*H,.036*H,.026*H])(1)),neck=cap([0,.77*H,-.005],[0,P.headY-.02,0],.029*H,.029*H);
    parts.push({name:'skin',f:I(.002,U(.025,T,A,neck,traps(P,.03*H,.035)),(x,y,z)=>.72*H-y+(Math.abs(x)>.17?-9:0),(x,y)=>Math.abs(x)<.095?-9:.085-((Math.abs(x)-P.shX)*S-(y-P.shY)*S)),h:.007,mat:F,lo:[-.5,.4*H,-.12],hi:[.5,.92*H,.12],bones:'upper'});
    parts.push({name:'legs',f:I(.002,L,(x,y)=>y-.44*H),h:.007,mat:F,lo:[-.17,.02,-.1],hi:[.17,.47*H,.1],bones:'lower'});
    hands(P,B,parts,F,.005);
    const top=U(.025,grow(T,.014),traps(P,.044,.030),mir(cap([P.shX-.006,P.shY-.004,0],[P.shX+.12*S,P.shY-.12*S,0],.045,.055)),(x,y,z)=>{const t=clamp((.62*H-y)/(.24*H),0,1),a=Math.atan2(z,x);const w=lerp(.088*H,.118*H,t)*(1+.03*t*Math.sin(a*6)),d=lerp(.072*H,.096*H,t)*(1+.03*t*Math.sin(a*6));return smax((Math.hypot(x/w,z/d)-1)*Math.min(w,d),Math.max(y-.62*H,.38*H+.005*Math.sin(a*4)-y),.02);});
    const nh=ell([0,.812*H,.015],[.062,.036,.07]);
    parts.push({name:'shirt',f:I(.003,sub(top,nh,.005),along(P,.115)),h:.0075,mat:M('#f47c6b','#a83f63'),lo:[-.32,.36*H,-.16],hi:[.32,.86*H,.16],bones:'coat'});
    parts.push({name:'stripe',f:I(.002,grow(top,.0025),(x,y,z)=>Math.min(Math.abs(y-.655*H),Math.abs(y-.62*H))-.0085,(x,y,z)=>Math.abs(x)-.085,(x,y,z)=>-z),h:.0055,mat:M('#fdf1e2','#b9a4c4'),lo:[-.15,.58*H,-.14],hi:[.15,.69*H,.14],bones:'coat',ol:0});
    // pool towel over the shoulders
    const tw=(x,y,z)=>{const ax=Math.abs(x);const sh=U(.03,grow(T,.024),traps(P,.053,.030))(x,y,z);const strip=Math.max(.052-ax,ax-.118)-.004*Math.sin(y*40);const bodyF=Math.max(Math.abs(sh)-.008,strip,.545*H-y,-z-.0);const back=Math.max(Math.abs(sh)-.008,ax-.118,.60*H-y,z);const cut=y-.80*H;return Math.max(smin(bodyF,back,.004),cut);};
    parts.push({name:'towel',f:tw,h:.006,mat:M('#5bb8e8','#3a63ad'),lo:[-.17,.52*H,-.15],hi:[.17,.84*H,.15],bones:['chest','spine','hips'],ol:.005});
    shoes(P,parts,M('#7d57c2','#473080'),0,M('#fdf1e2','#b9a4c4'),.88,M('#fdf1e2','#b9a4c4'));
    headPart(P,parts,'headm',headF({jaw:.86,nose:.5,cheek:1.12,brow:.55,wide:1.10,chin:.7}),{...F,kind:'face'},.62,.0072,{ol:.006});
    const hm=ell([0,.12,-.05],[.385,.40,.435]);
    const hair=(x,y,z)=>{const ax=Math.abs(x);const str=.005*Math.sin(x*42+z*5);const fr=.125+.055*Math.abs(Math.sin(x*15+.9))-.30*clamp((ax-.25)*7,0,1);const open=smax(.0-z,y-fr,.01);const nape=-.30-y;return smax(smax(grow(hm,.026)(x,y,z),-open,.012)-str*(z>-.1?1:.6),nape,.03);};
    headPart(P,parts,'hair',hair,M('#6b3b26','#371a2e'),.66,.0070,{ol:.006});
    const tail=mir((x,y,z)=>{let d=1;const p=[[.36,.02,-.14],[.46,-.06,-.16],[.50,-.20,-.13],[.48,-.36,-.08],[.45,-.50,-.05]],r=[.045,.085,.095,.07,.012];for(let i=0;i<4;i++)d=smin(d,cap(p[i],p[i+1],r[i],r[i+1])(x,y,z),.03);return d-.007*Math.sin(x*70+y*14);});
    headPart(P,parts,'tails',tail,M('#6b3b26','#371a2e'),.72,.0070,{ol:.006});
    headPart(P,parts,'ties',mir(ell([.385,.0,-.145],[.045,.055,.062])),M('#f47c6b','#a83f63'),.66,.007,{ol:.004});
    // goggles pushed up on the hair
    const strap=(x,y,z)=>smax(Math.abs(grow(hm,.035)(x,y,z))-.014,Math.abs(y-.29-.18*z)-.026,.006);
    headPart(P,parts,'strap',strap,M('#2f3a6e','#1b1c42'),.66,.007,{ol:.003});
    const gz=[.13,.355,.275];const gf=(r,t)=>mir(frame((x,y,z)=>smax(Math.hypot(x/1.35,y)-r,Math.abs(z)-t,.01),gz,[.965,-.05,-.25],[-.06,.80,-.6].map(v=>v),[.24,.59,.77]));
    headPart(P,parts,'gog',U(.01,gf(.088,.045),cap([-.04,.37,.33],[.04,.37,.33],.02)),M('#2f3a6e','#1b1c42'),.66,.007,{ol:.004});
    headPart(P,parts,'lens',gf(.062,.055),M('#9fe3f5','#4d9fd0'),.66,.006,{ol:0});
    return {name,P,B,parts,face:{kind:'june',c:[0,P.headY,P.headZ],s:P.hh}};
  }
  if(name==='scythe'){ // 2.05 m, butt at the origin, blade towards +x
    P={headY:1.9};B=[{name:'grip',parent:null,o:[0,0,0],X:[0,1,0],Y:[0,0,1],Z:[1,0,0],L:1}];
    const pt=[];for(let i=0;i<=14;i++){const y=2.0*i/14+.02;pt.push([poleX(y),y,0]);}
    const pole=U(.004,...pt.slice(1).map((q,i)=>cap(pt[i],q,.0185-.003*Math.sin(i),.0185-.003*Math.sin(i+1)))),e=pt[14];
    const R=(n,f,h,m,lo,hi,ol)=>parts.push({name:n,rigid:'grip',f,h,mat:m,lo,hi,ol});
    R('pole',pole,.007,M('#6b4632','#35203a'),[-.1,-.02,-.05],[.1,2.08,.05],.005);
    const nib=(y,s)=>U(.012,cap([pt[Math.round(y*7)][0],y*1.0,0],[pt[Math.round(y*7)][0]+s*.10,y+.02,0],.013,.012),cap([pt[Math.round(y*7)][0]+s*.10,y-.035,0],[pt[Math.round(y*7)][0]+s*.10,y+.075,0],.0165));
    R('nibs',U(.001,nib(.86,1),nib(1.36,-1)),.006,M('#4a2f2a','#271930'),[-.2,.75,-.04],[.22,1.5,.04],.005);
    const wrap=pt.length&&((x,y,z)=>Math.max(pole(x,y,z)-.006+.0025*Math.sin((y+x)*260),Math.abs(y-1.88)-.07));R('wrap',wrap,.005,M('#7a2438','#43163a'),[-.1,1.78,-.05],[.12,1.97,.05],.003);
    // blade: crescent between two arcs, 8 mm at the spine, sharp inside
    const c1=[.40,1.42],r1=.70,c2=[.34,1.18],r2=.80;const blade=(x,y,z)=>{const a=Math.hypot(x-c1[0],y-c1[1])-r1,b=r2-Math.hypot(x-c2[0],y-c2[1]);const s2=Math.max(a,b,-.012-x+e[0]);const th=lerp(.0042,.0085,clamp(-b/.11,0,1));return smax(s2,Math.abs(z)-th,.002);};
    R('blade',blade,.0045,M('#e6ebf4','#7f8bb4'),[-.12,1.2,-.03],[1.16,2.16,.03],.006);
    R('edge',(x,y,z)=>Math.max(blade(x,y,z)-.0015,-(r2-Math.hypot(x-c2[0],y-c2[1]))-.026),.004,M('#ffffff','#c3cdea'),[-.12,1.2,-.02],[1.16,2.16,.02],0);
    R('collar',box([e[0],2.03,0],[.036,.045,.026],.012),.005,M('#3d4163','#1c1b33'),[-.1,1.95,-.05],[.1,2.12,.05],.005);
    return {name,P,B,parts,face:{kind:'none',c:[0,0,0],s:1}};
  }
  if(name==='truck'){ // front = +z, ground = 0, metres
    P={headY:1};B=[{name:'body',parent:null,o:[0,0,0],X:[1,0,0],Y:[0,1,0],Z:[0,0,1],L:1},...[['wFL',.80,1.62],['wFR',-.80,1.62],['wBL',.80,-1.52],['wBR',-.80,-1.52]].map(([n,x,z])=>({name:n,parent:'body',o:[x,.39,z],X:[1,0,0],Y:[0,1,0],Z:[0,0,1],L:.1})),{name:'steer',parent:'body',o:[.40,1.12,.62],X:[1,0,0],Y:[0,1,0],Z:[0,0,1],L:.1}];
    const Y=M('#f6bd1c','#a2592f'),K=M('#2a2836','#14121f'),CR=M('#d9dde8','#7d83a6'),big=[[-1.15,.2,-2.75],[1.15,1.95,2.8]];
    const R=(n,f,m,h=.022,ol=.011,bx=big,bone='body')=>parts.push({name:n,rigid:bone,f,h,mat:m,lo:bx[0],hi:bx[1],ol});
    const arch=mir(U(.01,...[1.62,-1.52].map(z=>(x,y,zz)=>smax(Math.hypot(y-.40,zz-z)-.475,.62-x,.02))));
    const low=U(.05,box([0,.70,0],[.93,.29,2.55],.09),box([0,.93,1.62],[.86,.17,.93],.10),box([0,.86,-1.55],[.93,.20,1.0],.05));
    const cabO=(x,y,z)=>{const t=clamp((y-1.0)/.80,0,1);const zf=lerp(1.02,.42,t),zb=lerp(-.62,-.50,t),w=lerp(.90,.76,t);const a=Math.max(Math.abs(x)-w,(z-zf)*.8,zb-z,y-1.80,.75-y);return smax(smax(smax(Math.abs(x)-w,(z-zf)*.8,.12),zb-z,.10),smax(y-1.80,.75-y,.05),.12);};
    const cabI=grow(cabO,-.065);const inside=(x,y,z)=>Math.max(cabI(x,y,z),.62-y);
    const sideW=(x,y,z)=>{const t=clamp((y-1.0)/.80,0,1);return smax(smax(Math.max(1.08-y,y-1.66),Math.max(-.40-z,z-lerp(.86,.30,t)),.06),.35-Math.abs(x),.01);};
    const frontW=(x,y,z)=>smax(smax(Math.max(1.12-y,y-1.67),Math.abs(x)-lerp(.76,.64,clamp((y-1.1)/.6,0,1)),.07),.18-z,.01);
    const backW=(x,y,z)=>smax(smax(Math.max(1.20-y,y-1.64),Math.abs(x)-.60,.06),z+.3,.01);
    const cab=sub(sub(sub(sub(cabO,inside,.01),sideW,.012),frontW,.012),backW,.012);
    const bedIn=box([0,1.05,-1.57],[.80,.40,.90],.04),cabHole=(x,y,z)=>Math.max(inside(x,y,z),.72-y);
    const groove=(x,y,z)=>Math.max(Math.abs(Math.abs(x)-.93)-.10,Math.min(Math.max(Math.abs(z+.47)-.010,.52-y,y-1.10),Math.max(Math.abs(z-.90)-.010,.52-y,y-1.02),Math.max(Math.abs(y-.52)-.010,-.47-z,z-.90)));
    R('body',sub(sub(sub(sub(U(.03,low,cab),arch,.03),bedIn,.02),cabHole,.02),groove,.006),Y,.019);
    R('trim',U(.004,box([0,.50,2.56],[.95,.105,.10],.04),box([0,.50,-2.58],[.95,.09,.08],.03)),CR);
    R('rail',U(.004,mir(box([.945,.62,0],[.012,.022,1.05],.01)),mir(box([.955,.96,-.30],[.014,.018,.075],.01))),CR,.012,.006,[[-1,.5,-1.2],[1,1.05,1.2]]);
    R('grille',sub(box([0,.84,2.545],[.50,.125,.05],.03),(x,y,z)=>Math.max(Math.abs((y*18)%1-.5)*.055-.011,Math.abs(x)-.44,2.56-z),.004),K,.012,.007,[[-.6,.65,2.4],[.6,1.05,2.65]]);
    R('lamprim',mir(sub(box([.70,.84,2.54],[.165,.135,.065],.04),box([.70,.84,2.62],[.13,.10,.05],.03),.004)),CR,.012,.007,[[-.95,.65,2.4],[.95,1.05,2.68]]);
    parts.push({name:'lamp',rigid:'body',f:mir(box([.70,.84,2.565],[.135,.105,.02],.02)),h:.012,mat:{light:'#fff3b8',shade:'#fff3b8',glow:1},lo:[-.95,.65,2.4],hi:[.95,1.05,2.68],ol:0});
    R('tail',mir(box([.80,.86,-2.55],[.075,.13,.03],.02)),M('#d8343a','#7c1b3a'),.012,.006,[[-1,.6,-2.65],[1,1.1,-2.4]]);
    R('mirror',mir(U(.02,box([1.04,1.18,.80],[.065,.09,.035],.03),cap([.86,1.10,.80],[1.02,1.14,.80],.02))),K,.012,.006,[[-1.15,1,.65],[1.15,1.35,.95]]);
    R('plate',box([0,.52,2.665],[.17,.055,.008],.005),M('#f3efe8','#aaa2c8'),.008,.004,[[-.25,.4,2.6],[.25,.62,2.7]]);
    R('dash',U(.02,box([0,1.00,.80],[.80,.10,.17],.05)),K,.014,.006,[[-.9,.8,.5],[.9,1.2,1.05]]);
    R('seat',U(.03,box([0,.74,-.02],[.74,.09,.27],.06),box([0,1.05,-.33],[.74,.32,.09],.07)),M('#7b5a48','#3d2a40'),.018,.007,[[-.85,.6,-.5],[.85,1.45,.35]]);
    R('wheel',frame((x,y,z)=>Math.hypot(Math.hypot(x,y)-.175,z)-.014,[.40,1.12,.58],[1,0,0],[0,.82,.57],[0,-.57,.82]),K,.009,.005,[[.15,.9,.35],[.65,1.35,.8]],'steer');
    for(const b of B.slice(1,5)){const o=b.o,c=(r,t,xo=0)=>(x,y,z)=>smax(Math.hypot(y-o[1],z-o[2])-r,Math.abs(x-o[0]-xo*Math.sign(o[0]))-t,.03);const bx=[[o[0]-.2,-.05,o[2]-.45],[o[0]+.2,.85,o[2]+.45]];
      R('ty'+b.name,sub((x,y,z)=>c(.385,.125)(x,y,z)-.006*Math.sign(Math.sin(Math.atan2(y-o[1],z-o[2])*30)),c(.235,.06,.12),.01),K,.016,.009,bx,b.name);
      R('rim'+b.name,(x,y,z)=>{const a=Math.atan2(y-o[1],z-o[2]);return Math.max(c(.228,.075,.02)(x,y,z),-(Math.hypot((((a/(Math.PI*.4))%1+1)%1-.5)*.18,Math.hypot(y-o[1],z-o[2])-.15)-.040));},CR,.013,.005,bx,b.name);}
    return {name,P,B,parts,face:{kind:'none',c:[0,0,0],s:1}};
  }
  if(name==='driver'){
    P=human(1.82,{w:1.22,heads:7.6});B=skeleton(P);const H=P.H,F=M('#eab08c','#a8657e');
    const T=trunk([[.47*H,.108*H,.080*H,0],[.515*H,.110*H,.086*H,.006],[.585*H,.112*H,.098*H,.020],[.67*H,.110*H,.086*H,.012],[.745*H,.112*H,.074*H,0],[.795*H,.088*H,.056*H,-.006],[.83*H,.044*H,.042*H,-.008]]);
    const A=mir(armF(P,[.040*H,.032*H,.033*H,.021*H])(1)),neck=cap([0,.80*H,-.01],[0,P.headY-.02,0],.040*H,.037*H),neckT=U(.03,T,neck);P.gate=.09;
    parts.push({name:'skin',f:I(.002,U(.03,T,A,neck),(x,y,z)=>.77*H-y+(Math.abs(x)>.33?-9:0),(x,y)=>Math.abs(x)<.17?-9:P.ua+P.fa*.42-.03-((Math.abs(x)-P.shX)*S-(y-P.shY)*S)),h:.0085,mat:F,lo:[-.8,.4*H,-.16],hi:[.8,.95*H,.16],bones:'upper'});
    hands(P,B,parts,F);
    const d=[S,-S,0],sh=[P.shX,P.shY,0],el=add(sh,d,P.ua);
    const sl=mir(U(.025,cap([P.shX-.02,P.shY-.016,0],el,.080,.073),cap(el,add(el,d,P.fa*.42),.070,.068)));
    const top=U(.035,grow(T,.016),traps(P,.074,.050),sl),open=(x,y,z)=>Math.max(Math.abs(x)-.028-.055*clamp((y-.70*H)/(.12*H),0,1),-z);
    const nh=ell([0,.838*H,.02],[.092,.05,.10]);
    parts.push({name:'tee',f:I(.003,sub(grow(T,.008),nh,.005),(x,y)=>Math.max(.47*H-y,y-.83*H),(x,y,z)=>Math.abs(x)-.2),h:.0085,mat:M('#e8e2d6','#a196b8'),lo:[-.26,.45*H,-.2],hi:[.26,.86*H,.25],bones:'upper+'});
    const flannel=I(.004,sub(sub(top,open,.008),nh,.006),wave(.462*H,.008,5),along(P,P.ua+P.fa*.42));
    parts.push({name:'flannel',f:flannel,h:.0085,mat:M('#8d3f33','#4b1d3a',{kind:'plaid',c2:'#5d2433',s2:'#311230'}),lo:[-.62,.42*H,-.24],hi:[.62,.86*H,.26],bones:'upper+'});
    parts.push({name:'collar',f:mir((x,y,z)=>smax(smax(Math.abs(top(x,y,z)-.006)-.013,sub((X,Y,Z)=>nh(X,Y,Z)-.040,nh)(x,y,z),.004),Math.max(.03-x*1.0,-z-.06),.006)),h:.004,mat:M('#a54e3d','#5b2340'),lo:[-.2,.76*H,-.16],hi:[.2,.87*H,.2],bones:['chest'],ol:.004});
    const lg=mir(legF(P,[.056*H,.045*H,.043*H,.038*H])(1));
    parts.push({name:'jeans',f:I(.004,U(.04,grow(T,.004),lg),(x,y)=>Math.max(.052*H-y,y-.535*H)),h:.0095,mat:M('#4c6590','#28305e'),lo:[-.28,.05*H,-.2],hi:[.28,.58*H,.24],bones:'lower'});
    shoes(P,parts,M('#7a4c30','#3c2234'),0,M('#2e2433','#17121f'),1.28,M('#d9b27a','#8a6060'));
    headPart(P,parts,'headm',headF({jaw:1.32,nose:1.12,cheek:1.18,brow:1.05,wide:1.06,chin:.9}),{...F,kind:'face'},.62,.0052,{ol:.005});
    const hm=ell([0,.13,-.05],[.36,.385,.415]);
    headPart(P,parts,'hair',(x,y,z)=>smax(smax(U(.03,grow(hm,.012),ell([0,-.12,-.27],[.27,.20,.15]),mir(ell([.32,-.08,.0],[.045,.16,.05])))(x,y,z)-.006*Math.sin(x*60+y*30),z-.05,.02),-.30-y,.02),M('#5a3a2a','#2c1829'),.62,.0062,{ol:.004});
    // short beard: shell on the jaw
    const hd=headF({jaw:1.32,nose:.6,cheek:1.18,brow:1.05,wide:1.06,chin:.9});
    headPart(P,parts,'beard',(x,y,z)=>{const ax=Math.abs(x);const line=-.235+.55*Math.max(0,ax-.13)+ (ax<.13?.0:0);const mouth=Math.hypot(x/.105,(y+.272)/.044)-1;const mus=smax(Math.abs(y+.205-.02*Math.cos(x*20))-.032,ax-.125,.02);return smax(smax(hd(x,y,z)-.022-.005*Math.sin(x*55)*Math.sin(y*45),smin(y-line,mus,.01),.015),Math.max(-mouth*.034,-(z+.02)),.008);},M('#5a3a2a','#2c1829'),.62,.0062,{ol:.004});
    // trucker cap
    const cp=(x,y,z)=>smax(grow(ell([0,.16,-.045],[.385,.40,.44]),.012)(x,y,z),.185+.0*z-y,.015);
    headPart(P,parts,'cap',cp,M('#d99a2b','#8a4a3c'),.70,.0068,{ol:.006});
    headPart(P,parts,'visor',(x,y,z)=>smax(smax(Math.hypot(x/.36,(z-.28)/.44)*.36-.36,Math.abs(y-.225+.16*(z-.35)+.75*x*x)-.026,.012),.24-z,.02),M('#b3781f','#6d3838'),.84,.0055,{ol:.006});
    headPart(P,parts,'button',ell([0,.572,-.045],[.035,.02,.035]),M('#b3781f','#6d3838'),.66,.005,{ol:.004});
    headPart(P,parts,'patch',(x,y,z)=>smax(cp(x,y,z)-.012,Math.max(Math.hypot(x/.15,(y-.36)/.095)-1,-z*4)*.09,.006),M('#f3ead8','#b39db4'),.62,.0062,{ol:.003});
    return {name,P,B,parts,face:{kind:'driver',c:[0,P.headY,P.headZ],s:P.hh}};
  }
}
// ---- skin weights
const SETS={upper:['hips','spine','chest','neck','uaL','uaR','faL','faR','handL','handR'],'upper+':['hips','spine','chest','uaL','uaR','faL','faR'],lower:['hips','spine','thL','thR','shL','shR'],coat:['hips','spine','chest','uaL','uaR','faL','faR','thL','thR']};
export function weights(spec,part,pos){const P=spec.P,names=Array.isArray(part.bones)?part.bones:SETS[part.bones],ix=names.map(n=>spec.B.findIndex(b=>b.name===n));
  const k=P.shX/.185,seg=names.map((n,i)=>{const b=spec.B[ix[i]],e=add(b.o,b.X,b.L);const w=P.shX*.45;
    if(n==='hips')return [[-w,b.o[1]+.02,0],[w,b.o[1]+.02,0],.10*k];if(n==='spine')return [[-w,(b.o[1]+e[1])/2,0],[w,(b.o[1]+e[1])/2,0],.09*k];
    if(n==='chest')return [[-w*1.1,b.o[1]+b.L*.45,0],[w*1.1,b.o[1]+b.L*.45,0],.09*k];if(n==='neck')return [b.o,e,.05*k];
    if(/^ua/.test(n))return [add(b.o,b.X,.03*k),e,.05*k];if(/^th[LR]/.test(n))return [add(b.o,b.X,.05*k),e,part.bones==='coat'?-.02*k:.06*k];
    if(/^hand/.test(n))return [b.o,add(b.o,b.X,.055*P.hs),part.fall?.022*P.hs:.03];if(part.fall&&/^fa/.test(n))return [b.o,add(e,b.X,-.012),.02];
    if(part.fall)return [b.o,e,.012*P.hs];return [b.o,e,.04*k];});
  const skirt=part.bones==='coat',arm=ix.map((_,i)=>/^(ua|fa)/.test(names[i]));
  const fall=part.fall||.020*k,n=pos.length/3,I4=new Uint16Array(n*4),W=new Float32Array(n*4);
  for(let v=0;v<n;v++){const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];const d=seg.map(([a,b,r],i)=>[cap(a,b,r)(x,y,z)+(skirt&&arm[i]&&y<P.waistY+.04&&(P.shX<.13||Math.abs(x)<P.shX*1.9)?9:0),ix[i]]).sort((a,b)=>a[0]-b[0]).slice(0,4);let s=0;const w=d.map(q=>{const e=Math.exp(-(q[0]-d[0][0])/(skirt&&P.shX<.13&&y<P.waistY?fall*4:fall));s+=e;return e;});d.forEach((q,i)=>{I4[v*4+i]=q[1];W[v*4+i]=w[i]/s;});}
  return {si:I4,sw:W};}

// axis of the scythe pole: x offset at height y
export function poleX(y){return .055*Math.sin((y-.02)/2*Math.PI*1.7+.3)-.016;}
