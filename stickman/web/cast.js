import {HS,T,V,toon,solid,inkMat,loadFigure} from './engine.js';
export const TEAL='#12a89d';
// ---------- faces: drawn flat, projected from the front ----------
const cv=()=>{const c=document.createElement('canvas');c.width=c.height=1024;return c;};
const tx=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;return t;};
const INK='#0d0a17';
/** units: half a head, y up */
export function heroFace(name,look=[0,0]){const c=cv(),g=c.getContext('2d');const X=x=>512+x*512,Y=y=>512-y*512,S=512;g.lineCap='round';
  const L=(x1,y1,x2,y2,w)=>{g.strokeStyle=INK;g.lineWidth=w*S;g.beginPath();g.moveTo(X(x1),Y(y1));g.lineTo(X(x2),Y(y2));g.stroke();};
  const by={calm:0,bored:-.03,angry:-.03,wow:.09,worried:.03,blink:0,smile:.05,laugh:.09}[name];
  for(const s of [-1,1]){const ex=s*.27+look[0],ey=.02+look[1];
    if(name==='wow'){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=.03*S;g.beginPath();g.ellipse(X(s*.27),Y(.03),.125*S,.155*S,0,0,7);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.ellipse(X(ex),Y(.03+look[1]),.036*S,.046*S,0,0,7);g.fill();}
    else if(name==='laugh'){g.strokeStyle=INK;g.lineWidth=.045*S;g.beginPath();g.moveTo(X(s*.27-.10),Y(-.02));g.quadraticCurveTo(X(s*.27),Y(.14),X(s*.27+.10),Y(-.02));g.stroke();}
    else if(name==='blink'){L(s*.27-.095,-.02,s*.27+.095,-.02,.04);}
    else{g.save();g.beginPath();const cut=name==='bored'?.45:name==='angry'?.14:0;const top=ey+.135-.27*cut;g.rect(0,Y(top),1024,1024);g.clip();g.fillStyle=INK;g.beginPath();g.ellipse(X(ex),Y(ey),.098*S,.135*S,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X(ex-s*.03),Y(ey+(cut>.3?-.02:.055)),.035*S,0,7);g.fill();g.restore();
      if(cut)L(ex-.115,top,ex+.115,top,.036);}
    let a=0,b=0;if(name==='angry')a=-.09;if(name==='worried')a=.09;if(name==='smile')a=.0;L(s*.13+look[0]*.3,.255+by+a,s*.41+look[0]*.3,.255+by+b,.06);}
  g.strokeStyle=INK;g.lineWidth=.042*S;const mx=look[0]*.6;
  if(name==='wow'){g.fillStyle=INK;g.beginPath();g.ellipse(X(mx),Y(-.25),.05*S,.065*S,0,0,7);g.fill();}
  else if(name==='laugh'){g.fillStyle=INK;g.beginPath();g.moveTo(X(-.15),Y(-.17));g.lineTo(X(.15),Y(-.17));g.quadraticCurveTo(X(.13),Y(-.40),X(0),Y(-.40));g.quadraticCurveTo(X(-.13),Y(-.40),X(-.15),Y(-.17));g.closePath();g.fill();}
  else{g.beginPath();const k={calm:0,bored:0,angry:.03,worried:.045,blink:0,smile:-.07}[name];g.moveTo(X(-.10+mx),Y(-.23-(k>0?k*.5:-k*-.3)));g.quadraticCurveTo(X(mx),Y(-.23+k),X(.10+mx),Y(-.23-(k>0?k*.5:-k*-.3)));g.stroke();}
  return tx(c);}
export function humanFace(o){const c=cv(),g=c.getContext('2d');const X=x=>512+x*512,Y=y=>512-y*512,S=512;g.lineCap='round';g.lineJoin='round';const lk=o.look||[0,0];
  if(o.mask){g.fillStyle=o.mask;g.strokeStyle=INK;g.lineWidth=.02*S;g.beginPath();g.moveTo(X(-.72),Y(.30));g.quadraticCurveTo(X(-.3),Y(.40),X(0),Y(.24));g.quadraticCurveTo(X(.3),Y(.40),X(.72),Y(.30));g.quadraticCurveTo(X(.62),Y(-.10),X(.28),Y(-.10));g.quadraticCurveTo(X(.1),Y(-.08),X(0),Y(.02));g.quadraticCurveTo(X(-.1),Y(-.08),X(-.28),Y(-.10));g.quadraticCurveTo(X(-.62),Y(-.10),X(-.72),Y(.30));g.fill();g.stroke();}
  for(const s of [-1,1]){const x=s*.29,y=.10,w=o.ew||.145,h=(o.eh||.085)*(o.open??1);
    g.fillStyle=o.soc||'rgba(120,60,60,.16)';g.beginPath();g.ellipse(X(x),Y(y-.015),(w+.05)*S,(h+.075)*S,0,0,7);g.fill();
    g.save();g.beginPath();g.moveTo(X(x-w),Y(y-.01));g.quadraticCurveTo(X(x-w*.2),Y(y+h*1.7),X(x+w),Y(y+.0));g.quadraticCurveTo(X(x+w*.1),Y(y-h*1.35),X(x-w),Y(y-.01));g.fillStyle='#fbf7f0';g.fill();g.clip();g.fillStyle=o.iris||'#5a3d28';g.beginPath();g.arc(X(x+lk[0]),Y(y+.012+lk[1]),(o.kid?.098:.068)*S,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(X(x+lk[0]),Y(y+.012+lk[1]),(o.kid?.055:.036)*S,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X(x+lk[0]-.022),Y(y+.038+lk[1]),.018*S,0,7);g.fill();g.fillStyle='rgba(40,30,70,.25)';g.fillRect(X(x-w),Y(y+h*1.1),2*w*S,h*.55*S);g.restore();
    g.strokeStyle=INK;g.lineWidth=.030*S;g.beginPath();g.moveTo(X(x-w),Y(y-.01));g.quadraticCurveTo(X(x-w*.2),Y(y+h*1.7),X(x+w),Y(y));g.stroke();g.lineWidth=.011*S;g.beginPath();g.moveTo(X(x-w*.6),Y(y-h*.62));g.quadraticCurveTo(X(x),Y(y-h*.95),X(x+w*.7),Y(y-h*.45));g.stroke();
    if(o.lash){g.lineWidth=.018*S;g.beginPath();g.moveTo(X(x+s*w),Y(y));g.lineTo(X(x+s*(w+.045)),Y(y+.045));g.stroke();}
    if(o.bags){g.strokeStyle='rgba(90,45,60,.55)';g.lineWidth=.012*S;g.beginPath();g.moveTo(X(x-w*.6),Y(y-h-.055));g.quadraticCurveTo(X(x),Y(y-h-.095),X(x+w*.7),Y(y-h-.045));g.stroke();}
    g.strokeStyle=g.fillStyle=o.brow||INK;const by=y+.165+(o.bup||0),bw=o.bw||.05;g.beginPath();g.moveTo(X(x-s*.15),Y(by-bw/2+(o.ba||0)));g.quadraticCurveTo(X(x),Y(by+.05+bw),X(x+s*.19),Y(by-.02));g.quadraticCurveTo(X(x),Y(by+.045),X(x-s*.15),Y(by-bw/2+(o.ba||0)-bw));g.fill();}
  const my=o.my??-.47;if(o.lip){g.fillStyle=o.lip;g.beginPath();g.moveTo(X(-.16),Y(my));g.quadraticCurveTo(X(-.05),Y(my+.06),X(0),Y(my+.035));g.quadraticCurveTo(X(.05),Y(my+.06),X(.16),Y(my));g.quadraticCurveTo(X(0),Y(my-.10),X(-.16),Y(my));g.fill();}
  g.strokeStyle='#3a1420';g.lineWidth=.022*S;const m=o.mouth??-.03;
  if(o.gape){g.fillStyle='#4a1420';g.beginPath();g.ellipse(X(0),Y(my-.03),.11*S,o.gape*S,0,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(X(-.07),Y(my-.03+o.gape*.86),.14*S,.03*S);}
  else{g.beginPath();g.moveTo(X(-.17),Y(my));g.quadraticCurveTo(X(0),Y(my+m),X(.17),Y(my));g.stroke();}
  g.strokeStyle='rgba(90,40,50,.5)';g.lineWidth=.012*S;if(!o.kid)for(const s of [-1,1]){g.beginPath();g.moveTo(X(s*.17),Y(-.20));g.quadraticCurveTo(X(s*.27),Y(-.31),X(s*.25),Y(-.42));g.stroke();}
  if(o.wr){for(const y of [.47,.54]){g.beginPath();g.moveTo(X(-.22),Y(y));g.quadraticCurveTo(X(0),Y(y+.02),X(.22),Y(y));g.stroke();}}
  if(o.blush){for(const s of [-1,1]){const r=g.createRadialGradient(X(s*.42),Y(-.17),0,X(s*.42),Y(-.17),.16*S);r.addColorStop(0,o.blush);r.addColorStop(1,'rgba(255,120,110,0)');g.fillStyle=r;g.fillRect(0,0,1024,1024);}}
  return tx(c);}
// ---------- garment paint, in rest-pose metres ----------
const stitch='float st(float d,float t){return ln(d,.0009)*step(.35,fract(t*70.));}';
const P={
 super:`float ax=abs(r.x),b=r.y; c=uC1; c=mix(c,uC1*.80,step(.105,ax-.10*(b-uHeadY+.35))*step(b,uHeadY-.05)*.9); c=mix(c,INK,.7*ln(ax-.10*(b-uHeadY+.35)-.105,.0012)*step(b,uHeadY-.05)); float ar=dot(vec2(ax,b)-vec2(uHeadR,uHeadY),vec2(.70711,-.70711)); c=mix(c,uC2,step(uP,ar)*step(.2,ax)); c=mix(c,INK,ln(ar-uP,.0015)*step(.2,ax)); float bl=abs(b-uHeadY+.44)-.022; c=mix(c,uC2,aa(bl)*step(ax,.24)); c=mix(c,INK,ln(bl,.0015)*step(ax,.24)); if(r.z>0.){vec2 q=vec2(r.x,b-uHeadY+.155); float d=length(q*vec2(1.,1.1))-.070; c=mix(c,uC2,aa(d)); c=mix(c,INK,ln(d,.002)); float a=atan(q.x,q.y),st=length(q)*(1.+.42*cos(5.*a+3.14159))-.042; c=mix(c,uC3,aa(st)); c=mix(c,INK,ln(st,.0018));}`,
 shoe:`float sole=smoothstep(.0235,.0245,r.y); c=mix(uC2,uC1,sole); c=mix(c,INK,ln(r.y-.024,.0012)); float z=r.z; float x=abs(r.x)-uP; 
   if(r.y>.05&&uHeadR>.5){ float q=ln(fract((z-.02)*48.)-.5,.10)*aa(abs(x)-.018)*step(.03,z)*step(z,.105); c=mix(c,uC2,q);} c=mix(c,uC3,aa(abs(r.y-.034)-.0045)*step(z,.06)*step(.5,uHeadR));`,
 skin:`s=uSkinShade;`,
 kidtop:`float b=r.y; // cream chest band, teal tee, collar
   float t=(r.x*sign(r.x)*.70711+(1.13-r.y)*.70711)-.1414; float ax=abs(r.x);
   c=mix(uC1,uC2,aa(abs(b-1.000)-.020)*aa(ax-.185)); c=mix(c,INK,(ln(b-1.021,.0012)+ln(b-.979,.0012))*aa(ax-.185)); c=mix(c,uC2,aa(abs(b-.958)-.006)*aa(ax-.185));
   float nk=length((r-vec3(0,1.235,.012))/vec3(.088,.06,.088))-1.; c=mix(c,uC3,aa(nk-.20)*step(.9,b)); c=mix(c,INK,ln(nk-.20,.018));
   float ar=dot(vec2(ax,b)-vec2(.20,1.13),vec2(.70711,-.70711)); c=mix(c,uC3,aa(-ar+.142)*step(.2,ax)); c=mix(c,INK,ln(ar-.140,.0012)*step(.2,ax));
   c=mix(c,INK,.55*ln(b-.722,.0009)*step(.3,fract(atan(r.x,r.z)*26.)));
   // small darned patch and the pocket for the spoon
   float pk=box2(vec2(r.x,b),vec2(.078,1.075),vec2(.030,.030)); if(r.z>0.){c=mix(c,uC1*.93,aa(pk));c=mix(c,INK,ln(pk,.0013)*(1.));c=mix(c,INK,ln(b-1.094,.0009)*aa(pk));}`,
 jeans:`float ax=abs(r.x); c=uC1*(1.+.06*(noise(r.xy*vec2(240.,60.))-.5)); float x=ax-.078; 
   if(r.y<.66){c=mix(c,INK,.8*ln(x-.0*r.y+0.,.0011)*step(r.z,0.)*0.);} c=mix(c,uC3,.8*ln(ax-(.150-.03*(1.-r.y/.76)),.0010)*step(.35,fract(r.y*70.))*step(.12,r.y));
   float cuff=aa(r.y-.168)*step(uP,.5); c=mix(c,uC2,cuff); c=mix(c,INK,ln(r.y-.168,.0013)*step(uP,.5)); 
   if(r.z>0.){float pk=abs(length(vec2(ax-.150,r.y-.790)*vec2(1.,.9))-.062);c=mix(c,INK,aa(pk-.0011)*step(.06,ax)*step(r.y,.79)); c=mix(c,INK,ln(r.x-.004,.0010)*step(.70,r.y));}
   else {float q=box2(vec2(ax,r.y),vec2(.072,.715),vec2(.036,.036));c=mix(c,uC3,.8*ln(q+.004,.0009)*step(.35,fract((ax+r.y)*70.)));c=mix(c,INK,ln(q,.0012));}
   c=mix(c,vec3(.55,.62,.72),.45*aa(length(vec2(x,r.y-.40)*vec2(1.,.8))-.026+.006*noise(r.xy*150.))*step(0.,r.z)*step(uP,.5));`,
 janitor:`float ax=abs(r.x),b=r.y; float ar=dot(vec2(ax,b)-vec2(.20,1.13),vec2(.70711,-.70711));
   c=uC1; float yoke=b-1.075-.05*ax; c=mix(c,uC3,aa(-yoke)*step(ar,.232)*step(ar,.232)*aa(ar-.03)); c=mix(c,INK,ln(yoke,.0012)*aa(ar-.03)); 
   c=mix(c,uC3,step(.236,ar)*step(.25,ax)); c=mix(c,INK,ln(ar-.03,.0012)*step(.14,ax));
   if(r.z>0.){ c=mix(c,INK,ln(r.x-.016,.0012)*step(b,1.185)); c=mix(c,INK,ln(r.x+.016,.0008)*step(b,1.185)*step(.35,fract(b*75.)));
     float bt=length(vec2(r.x,mod(b-.875,.062)-.031))-.0072; c=mix(c,vec3(.96,.93,.84),aa(bt)*step(b,1.18)); c=mix(c,INK,ln(bt,.0011)*step(b,1.18));
     for(int i=0;i<2;i++){float s=i==0?1.:-1.; float pk=box2(vec2(r.x*s,b),vec2(.080,1.018),vec2(.036,.040)); pk=max(pk,-(b-.985)-.0+.0-abs(r.x*s-.080)*-.25-.018); float fl=max(box2(vec2(r.x*s,b),vec2(.080,1.050),vec2(.039,.013)),-9.); c=mix(c,INK,ln(pk,.0012)); if(s<0.){c=mix(c,uC3,aa(fl));} c=mix(c,INK,ln(fl,.0012)*(s<0.?1.:0.));}
     // tower badge: gold star on white, left chest (viewer's right is his left)
     vec2 q=vec2(r.x+.080,b-1.012); float bd=box2(q,vec2(0.),vec2(.026,.018))-.003; c=mix(c,vec3(.97,.95,.90),aa(bd)); c=mix(c,INK,ln(bd,.0014));
     vec2 z=q-vec2(-.013,.0); float a=atan(z.x,z.y),st=length(z)*(1.+.42*cos(5.*a+3.14159))-.0088; c=mix(c,vec3(.93,.66,.13),aa(st)); c=mix(c,INK,(aa(abs(q.y-.006)-.0018)+aa(abs(q.y+.004)-.0018)*step(q.x,.016))*step(.002,q.x)*step(q.x,.022)*.8); }
   else { vec2 q=vec2(-r.x,b-.985); float a=atan(q.x,q.y),st=length(q)*(1.+.42*cos(5.*a+3.14159))-.040; c=mix(c,vec3(.93,.66,.13),aa(st)); c=mix(c,INK,ln(st,.0016)); }`,
 hoodie:`float ax=abs(r.x),b=r.y; c=uC1; float ar=dot(vec2(ax,b)-vec2(.20,1.13),vec2(.70711,-.70711)); c=mix(c,uC1*.80,step(b,.785)*step(ax,.26)*step(.5,fract(atan(r.x,r.z)*22.))); c=mix(c,INK,ln(b-.785,.0013)*step(ax,.26)); c=mix(c,uC1*.82,step(.415,ar)*step(.2,ax)*step(.5,fract((r.z+r.y)*70.))); c=mix(c,INK,ln(ar-.415,.0013)*step(.2,ax)); c=mix(c,INK,ln(ar-.035,.0012)*step(.13,ax)*step(b,1.16));
   if(r.z>0.){vec2 q=vec2(ax,b); float k=max(max(ax-.125,b-.925),.800-b); k=max(k,(ax-.125)+(b-.862)*.75); c=mix(c,uC1*.90,aa(k)); c=mix(c,INK,ln(k,.0014)); float cd=box2(q,vec2(.034,1.085),vec2(.0045,.075)); c=mix(c,vec3(.95,.92,.84),aa(cd)); c=mix(c,INK,ln(cd,.0012)); float pk=box2(vec2(r.x-.085,b),vec2(0.,1.025),vec2(.030,.030)); c=mix(c,uC1*.88,aa(pk)); c=mix(c,INK,ln(pk,.0013)); }
   c=mix(c,uC2,.75*aa(noise(r.xy*9.+3.)-.25)*step(b,1.0)*0.); c=mix(c,INK,ln(length(r.xz-vec2(0.,-.02))-.128,.0012)*step(1.150,b)*step(r.z,-.02));`,
 over:`float ax=abs(r.x),b=r.y; float op=uP>.5?.030+.085*clamp((b-.90)/.28,0.,1.):.052+.035*clamp((b-.85)/.3,0.,1.); float hd=length(vec3(r.x,r.y-1.165,r.z+.085)/vec3(.150,.080,.090))-1.02; float nk=1.165-b+.25*max(0.,ax-.09);
   float op2=max(ax-op,-r.z); c=uC2; float tl=min(op2,min(max(hd,r.z+.01),max(nk,ax-.16))); vec3 h=uC1; h=mix(h,uC1*.80,step(b,.785)*step(.5,fract(atan(r.x,r.z)*22.))); float cd=box2(vec2(ax,b),vec2(.034,1.085),vec2(.0045,.075)); h=mix(h,vec3(.95,.92,.84),aa(cd)*step(0.,r.z)); h=mix(h,INK,ln(cd,.0012)*step(0.,r.z)); c=mix(c,h,aa(tl)); c=mix(c,INK,ln(tl,.0022));
   float ar=dot(vec2(ax,b)-vec2(.20,1.13),vec2(.70711,-.70711)); c=mix(c,INK,ln(ar-.035,.0012)*step(.15,ax)*step(b,1.16)); if(uP<.5){c=mix(c,uC2*.7,step(.415,ar)*step(.2,ax)); c=mix(c,INK,ln(ar-.415,.0013)*step(.2,ax)); c=mix(c,uC2*.7,step(b,.785)*step(0.,tl)*step(ax,.26));}
   if(r.z>0.){ if(uP>.5){float lp2=max(ax-op-.040-.02*clamp((b-1.)/.1,0.,1.),op-ax); c=mix(c,uC2*1.18,aa(lp2)*step(.9,b)); c=mix(c,INK,ln(lp2,.0013)*step(.9,b));} else {c=mix(c,vec3(.80,.82,.86),aa(abs(ax-op-.006)-.0035));}
     float pk=box2(vec2(r.x-.112,b),vec2(0.,1.005),vec2(.030,.004)); c=mix(c,INK,aa(pk)); float p2=box2(vec2(ax-.115,b),vec2(0.,.86),vec2(.032,.004)); c=mix(c,INK,aa(p2)); }`,
 white:`float ax=abs(r.x),b=r.y; c=uC1; float ar=dot(vec2(ax,b)-vec2(.20,1.13),vec2(.70711,-.70711)); c=mix(c,INK,ln(ar-.02,.0012)*step(.14,ax)); if(b<.838){c=uC2; c=mix(c,INK,ln(b-.830,.0014)); if(r.z>0.){float bk=box2(vec2(r.x,b),vec2(0.,.817),vec2(.026,.015)); c=mix(c,vec3(.85,.65,.22),aa(bk)); c=mix(c,INK,ln(bk,.0015));}}
   if(r.z>0.){ float w=.015+.012*clamp((1.16-b)/.25,0.,1.); w=b<.895?max(.027-(.895-b)*.9,0.):w; float off=step(.100-.03*step(b,.95)-.012*step(1.15,b),r.z); float tie=max(max(ax-w-.004,b-1.186),.862-b); float kn=length((vec2(r.x,b)-vec2(0.,1.178))*vec2(1.,1.2))-.026; float T=min(tie,kn); vec3 tc=mix(uC3,uC3*1.35,aa(abs(fract((b+r.x*.8)*26.)-.5)-.10)); c=mix(c,tc,aa(T)); c=mix(c,INK,ln(T,.0014)+ln(kn,.0013)*aa(tie+.0)); c=mix(c,INK,ln(ax-.020,.0009)*aa(-T)*step(.84,b)*step(b,1.16)*step(r.x,0.));
     float pk=box2(vec2(r.x-.082,b),vec2(0.,1.020),vec2(.033,.036)); c=mix(c,INK,ln(pk,.0013)); c=mix(c,INK,ln(b-1.046,.0011)*aa(pk)); c=mix(c,INK,ln(abs(ax-.05-.35*(b-1.16))-.0,.0012)*step(1.165,b)*step(b,1.22)*step(ax,.09)); }`,
 robe:`float ax=abs(r.x),b=r.y; c=uC1; float ar=dot(vec2(ax,b)-vec2(.20,1.13),vec2(.70711,-.70711)); c=mix(c,INK,ln(ar-.02,.0012)*step(.14,ax)); c=mix(c,uC2,step(.150,ar)*step(.2,ax)); c=mix(c,INK,ln(ar-.150,.0012)*step(.2,ax)); float nk=length((r-vec3(0,1.225,.05))/vec3(.080,.105,.10))-1.; c=mix(c,uC2,aa(nk-.20)*step(.9,b)); c=mix(c,INK,ln(nk-.20,.018)); c=mix(c,INK,ln(b-.695,.0011));
   if(r.z>0.){float pk=box2(vec2(r.x-.090,b),vec2(0.,1.010),vec2(.036,.040)); c=mix(c,uC1*.93,aa(pk)); c=mix(c,INK,ln(pk,.0014)+ln(b-1.036,.0011)*aa(pk)); float nb=box2(vec2(r.x+.085,b),vec2(0.,1.020),vec2(.044,.020)); vec2 u=vec2((r.x+.085)/.088+.5,(b-1.000)/.040); if(nb<0.)c=texture2D(uTex,u).rgb; c=mix(c,INK,ln(nb,.0014)); if(uP>.5){vec2 q=vec2(r.x-.05,b-.80);float pt=box2(q,vec2(0.),vec2(.040,.034));c=mix(c,uC1*.80,aa(pt));c=mix(c,INK,ln(pt,.001)*.6+ln(pt+.005,.0009)*step(.4,fract((r.x+b)*70.)));}}
   else {vec2 u=vec2(-r.x/.24+.5,(b-.95)/.11); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=mix(c,INK,step(texture2D(uTex,u).r,.4)*.85);}`,
 belt:`float dd=abs(length(r.xz/vec2(.176,.130))-1.); c=uC1; c=mix(c,uC2,ln(r.y-.852,.0011)+ln(r.y-.818,.0011)); vec2 q=vec2(r.x,r.y-.835); if(r.z>0.&&abs(r.x)<.05){float bk=box2(q,vec2(0.),vec2(.030,.021)); c=mix(c,uC3,aa(bk)); c=mix(c,INK,ln(bk+.003,.0016)); c=mix(c,uC1,aa(box2(q,vec2(0.),vec2(.016,.009))));}
   float lid=ln(r.y-.822,.0014)*step(.115,abs(r.x)+step(r.z,0.)*.05); c=mix(c,INK,lid); float sn=length(vec2(r.z*1.-.055*step(0.,-r.x)-.045*step(0.,r.x),r.y-.806))-.0055; c=mix(c,uC3,aa(sn)*step(.12,abs(r.x)));`,
 work:`float ax=abs(r.x); c=uC1; c=mix(c,INK,ln(ax-.150+.03*(1.-r.y/.76),.0011)*step(.12,r.y)); float q=box2(vec2(r.z,r.y),vec2(.0,.520),vec2(.042,.055)); if(ax>.09){c=mix(c,uC2,aa(q));c=mix(c,INK,ln(q,.0013)+ln(r.y-.553,.0011)*aa(q));} float kn=box2(vec2(ax-.078,r.y),vec2(0.,.405),vec2(.052,.060))-.006; if(r.z>0.){c=mix(c,uC2,aa(kn));c=mix(c,INK,ln(kn,.0013));} c=mix(c,INK,ln(r.x-.004,.001)*step(.70,r.y)*step(0.,r.z)*step(ax,.05));`,
 suit:`float ax=abs(r.x),b=r.y; c=uC1; float SY=uHeadY; // shoulder height
   float ar=dot(vec2(ax,b)-vec2(uHeadR,SY),vec2(.70711,-.70711)); c=mix(c,INK,ln(ar-.012,.0011)*step(uHeadR-.07,ax));
   float V0=SY-.215; float vw=.006+(b-V0)*.36; if(r.z>0.){ 
     float sh=ax-vw; float open=aa(sh)*step(V0,b); vec3 sc=uC2; sc=mix(sc,INK,.0); c=mix(c,sc,open);
     float tw=.017+(b<SY-.0?(.010*clamp((SY-b)/.2,0.,1.)):0.); float kn=box2(vec2(ax,b),vec2(0.,SY+.030),vec2(.017-.25*(SY+.045-b)*.35,.016)); float tie=max(ax-tw,b-SY-.018); vec3 tc=mix(uC3,uC3*1.35,aa(abs(fract((b+r.x*.8)*26.)-.5)-.10)); c=mix(c,tc,aa(min(tie,kn))*open); c=mix(c,INK,ln(min(tie,kn),.0013)*open); c=mix(c,INK,ln(sh,.0016)*step(V0,b));
     float lp=ax-vw-.040*smoothstep(V0-.01,SY-.06,b); lp=max(lp,-(b-V0)); float nt=box2(vec2(ax-vw,b),vec2(.040,SY-.045),vec2(.020,.004)); float L=max(lp,-sh); c=mix(c,uC1*1.45+.012,aa(L)*step(b,SY+.045)); c=mix(c,INK,(ln(lp,.0014)*step(0.,sh)+aa(nt)*step(0.,sh))*step(V0-.004,b)*step(b,SY+.03));
     c=mix(c,INK,ln(r.x-.003,.0013)*step(b,V0)); for(int i=0;i<2;i++){float bt=length(vec2(r.x+.014,b-V0+.018+float(i)*.075))-.0075;c=mix(c,uC1*2.2+.05,aa(bt));c=mix(c,INK,ln(bt,.0012));}
     float fp=box2(vec2(ax,b-.12*(ax-.1)),vec2(.105,V0-.105),vec2(.036,.010)); c=mix(c,uC1*1.35+.008,aa(fp)); c=mix(c,INK,ln(fp,.0013)); 
     vec2 pq=vec2(r.x-.098,b-SY+.075); float ps=box2(pq,vec2(0.),vec2(.026,.006)); c=mix(c,INK,ln(ps,.0014)); float sq=max(max(abs(pq.x)-.021,-pq.y+.006),pq.y-.020+.5*abs(fract(pq.x*48.)-.5)*.02); c=mix(c,uP>.5?uC3:uC2,aa(sq)); c=mix(c,INK,ln(sq,.0011)*step(.004,pq.y)); }
   else {c=mix(c,INK,ln(r.x,.0011)*step(b,SY-.03));}`,
 mask:`c=uC1; vec3 q=r-vec3(0.,uHeadY,0.); float ax=abs(q.x); if(q.z>0.){ float v=1e3; for(int i=0;i<4;i++){v=min(v,box2(vec2(ax,q.y),vec2(.030+float(i)*.024,-.105+float(i)*.006),vec2(.0055,.028-float(i)*.004))-.003);} c=mix(c,INK,aa(v)); c=mix(c,uC2,ln(v-.004,.0018)); c=mix(c,INK,.7*ln(q.x,.0010)*step(-.066,q.y));
   float rb=1e3; for(int i=0;i<5;i++){float a=float(i)*.036+.022;rb=min(rb,length(vec2(ax-a,q.y+.052))-.0058);rb=min(rb,length(vec2(ax-a,q.y+.158))-.0050);} c=mix(c,uC2,aa(rb)); c=mix(c,INK,ln(rb,.0012));} c=mix(c,uC2,aa(abs(length(vec2(q.z,q.y+.078))-.016)-.004)*step(.236,ax)); c*=1.-.10*step(.5,fract((q.x+q.y*1.2+q.z*.4)*9.));`,
 head:`s=uSkinShade; vec2 uv=vec2(r.x,r.y-uHeadY)/uHeadR; if(r.z>0.){vec4 t=texture2D(uTex,uv*.5+.5); if(t.a>0.){vec3 k=t.rgb; c=mix(c,k,t.a); s=mix(s,k*mix(vec3(1.),uShadeTint*1.1,.6),t.a);} }`,
 hair:`c=uC1; float h=noise(vec2(atan(r.x,r.z)*14.,r.y*20.)); c=mix(c,uC2,aa(.62-noise(vec2(r.x*95.+r.y*20.,r.y*9.+r.z*14.)))*.75);`,
 cardigan:`float ax=abs(r.x),b=r.y; float ar=dot(vec2(ax,b)-vec2(.158,1.325),vec2(.70711,-.70711)); c=uC1; float rib=step(.5,fract((r.x+r.z*.6)*90.)); float hem=aa(b-.845)*step(ax,.24); c=mix(c,uC1*.86,hem*rib); c=mix(c,INK,ln(b-.845,.0012)*step(ax,.24)); c=mix(c,uC1*.86,step(.322,ar)*step(.2,ax)*.9); c=mix(c,INK,ln(ar-.322,.0013)*step(.2,ax));
   float kt=abs(fract(r.x*46.)-.5)+abs(fract(b*34.)-.5); c=mix(c,uC1*.90,aa(.16-abs(kt-.5))*.35);
   if(r.z>0.){ float V0=1.175; float vw=.004+(b-V0)*.40; float sh=ax-vw; float op=aa(sh)*step(V0,b); vec3 bl=uC2; vec2 g=fract(vec2(r.x*34.+floor(b*34.)*.5,b*34.))-.5; bl=mix(bl,uC3,aa(length(g)-.16)); c=mix(c,bl,op); c=mix(c,INK,ln(sh,.0015)*step(V0,b)); float bd=max(sh-.016,-sh); c=mix(c,uC1*.80,aa(bd)*step(V0,b)); c=mix(c,INK,ln(sh-.016,.0012)*step(V0,b)); c=mix(c,INK,(ln(r.x-.014,.0012)+ln(r.x+.014,.0012))*step(b,V0));
     float bt=length(vec2(r.x,mod(b-.87,.066)-.033))-.0085; c=mix(c,vec3(.96,.90,.76),aa(bt)*step(b,V0)); c=mix(c,INK,ln(bt,.0012)*step(b,V0));
     float pk=box2(vec2(ax,b),vec2(.095,.925),vec2(.040,.044)); c=mix(c,INK,ln(pk,.0014)); c=mix(c,uC1*.80,aa(box2(vec2(ax,b),vec2(.095,.962),vec2(.040,.008)))); 
     float nb=max(box2(vec2(r.x,b),vec2(-.095,.985),vec2(.026,.022)),.970-b); c=mix(c,vec3(.75,.18,.16),aa(nb)); c=mix(c,INK,ln(nb,.0012)*step(.969,b)); }`,
 plain:`c=uC1;`, gold:`c=uC1; s=uC2;`,
 slacks:`c=uC1; float ax=abs(r.x); c=mix(c,INK,.8*ln(ax-uP,.0010)*step(0.,r.z)*step(r.y,.8));`,
};
const SK={skin:'#f8f6f2',ss:'#b8b0d0'};
const heads=new Map();export const hface=(n,l)=>{const k=n+(l||'');if(!heads.has(k))heads.set(k,heroFace(n,l));return heads.get(k);};
function heroHead(F){const h=F.man,R=h.headr;const g=new T.SphereGeometry(R,96,72);const mat=toon(P.head,{c1:SK.skin,ss:SK.ss,tex:hface('calm'),hy:0,hr:R});mat.uniforms.uSun=HS;mat.uniforms.uShadowOn={value:0};const grp=solid(g,mat,.015*.62);
  // his mark: a forked cowlick, two solid ink strands with the root inside the ball
  const strand=(p,r0)=>{const c=new T.CatmullRomCurve3(p.map(a=>V(...a)));const t=new T.TubeGeometry(c,28,1,10,false);const a=t.attributes.position,n=t.attributes.normal;for(let i=0;i<=28;i++){const u=i/28,r=r0*(1-u)**.75*(1+.25*Math.sin(u*3.14))+.0012,o=c.getPointAt(u);for(let j=0;j<=10;j++){const k=i*11+j;a.setXYZ(k,o.x+n.getX(k)*r,o.y+n.getY(k)*r,o.z+n.getZ(k)*r);}}return new T.Mesh(t,toon(`c=INK;s=INK;`,{}));};
  grp.add(strand([[.012,.200,-.01],[.022,.252,-.012],[.062,.300,-.02],[.122,.300,-.035]],.0155),strand([[-.004,.200,-.01],[-.014,.250,-.012],[-.034,.292,-.02],[-.078,.312,-.03]],.0125));
  const b=F.bones.head;grp.position.set(0,h.heady-b.userData.r.y,0);b.add(grp);F.head=grp;F.headMat=mat;F.face=(n,l)=>{mat.uniforms.uTex.value=hface(n,l);};}
// the object he always carries
export function spoon(L=.165){const g=new T.Group(),m=toon(`c=mix(uC1,uC2,aa(abs(r.x+r.y*.4-.012)-.006));`,{c1:'#c9d0dc',c2:'#ffffff'});const b=new T.SphereGeometry(1,24,16);b.scale(.021,.030,.0075);b.translate(0,L-.03,0);const s=new T.CylinderGeometry(.0042,.0068,L-.05,10);s.translate(0,(L-.05)/2,0);g.add(solid(b,m,.003),solid(s,m,.003));return g;}
// after the crash: plaster dust, scorched edges, shirt showing through tears; and nine hours of digging with bare hands
const DUST=`float dn=noise(r.xy*vec2(13.,15.)+r.z*9.);c=mix(c,vec3(.72,.66,.62),aa(.68-dn));c=mix(c,INK,.5*ln(dn-.68,.02));`;
P.suittorn=P.suit+`float tq=noise(r.xy*vec2(24.,10.)+vec2(4.,1.));c=mix(c,uC2,aa(.80-tq));c=mix(c,INK,ln(tq-.80,.03));`+DUST;
P.slackd=P.slacks+DUST;P.whited=P.white+`float dn=noise(r.xy*vec2(12.,14.)+r.z*9.);c=mix(c,vec3(.70,.63,.60),.8*aa(.66-dn));c=mix(c,vec3(.72,.16,.15),aa(.86-noise(r.xy*vec2(40.,34.)+9.))*step(.33,abs(r.x)));`;
P.skinb=P.skin+`float hb=noise(r.xy*vec2(60.,55.)+r.z*40.);float hx=smoothstep(.56,.68,abs(r.x));c=mix(c,vec3(.72,.13,.14),aa(mix(1.2,.42,hx)-hb));`;
P.suitopen=P.suit.replace('c=mix(c,tc,aa(min(tie,kn))*open); c=mix(c,INK,ln(min(tie,kn),.0013)*open);','float skn=max(ax-.010-(b-(SY-.13))*.36,(SY-.13)-b); c=mix(c,uC3,aa(skn)*open); c=mix(c,INK,ln(skn,.0014)*open); float cl2=max(ax-.030-(b-(SY-.10))*.62,(SY-.10)-b); c=mix(c,INK,ln(cl2,.0011)*open*step(0.,skn));');
if(P.suitopen===P.suit)console.error('suitopen');
export async function makeHero(kind,o={}){
  const F=await loadFigure('hero_'+kind,(p,man)=>{const M=p.mat;
    if(M==='skin')return toon(o.blood?P.skinb:P.skin,{c1:SK.skin,ss:SK.ss});
    if(M==='shoe')return toon(P.shoe,kind==='kid'||kind==='hoodie'?{c1:'#2b3354',c2:'#f1ead9',c3:TEAL,hr:1,p:.078}:kind==='janitor'?{c1:'#4a3629',c2:'#1c1720',hr:0}:{c1:'#1d1b28',c2:'#0f0d17',hr:0});
    if(kind==='kid')return M==='top'?toon(P.kidtop,{c1:TEAL,c2:'#f3e9d2',c3:'#0c746f'}):toon(P.jeans,{c1:'#34406e',c2:'#7d8bb5',c3:'#d99a4e'});
    if(kind==='janitor')return M==='top'?toon(P.janitor,{c1:TEAL,c3:'#0a6f6b'}):M==='belt'?toon(P.belt,{c1:'#6b4526',c2:'#c78f55',c3:'#d9b24a'}):toon(P.work,{c1:'#2a3150',c2:'#3a4469'});
    if(kind==='hoodie')return M==='top'?toon(o.over?P.over:P.hoodie,{c1:TEAL,c2:o.over||'#0c746f',p:o.blazer?1:0}):toon(P.jeans,{c1:'#4a5a86',c2:'#8d9bc0',c3:'#d99a4e'});
    if(kind==='shirt')return M==='top'?toon(o.blood?P.whited:P.white,{c1:'#f4f0e8',c2:'#1b1a24',c3:TEAL}):toon(o.blood?P.slackd:P.slacks,{c1:'#23222f',p:.078});
    if(kind==='robe'){const old=o.old;const nt=(()=>{const c=document.createElement('canvas');c.width=440;c.height=200;const g=c.getContext('2d');g.fillStyle='#fbf6e6';g.fillRect(0,0,440,200);g.fillStyle='#0d0a17';g.font='400 160px Anton';g.textAlign='center';g.fillText('4471',220,160);return tx(c);})();return M==='top'?toon(P.robe,{c1:old?'#cfc6b0':'#b9ad92',c2:old?'#a89f8a':'#8f8469',tex:nt,p:old?1:0}):M==='tee'?toon(P.plain,{c1:TEAL}):toon(P.slacks,{c1:old?'#c4bba4':'#ab9f84',p:.078});}
    const Z=o.suit||['#23222f','#f0ece4','#23222f'];
    return {top:()=>toon(o.open?P.suitopen:o.torn?P.suittorn:P.suit,{c1:Z[0],c2:Z[1],c3:o.open?SK.skin:TEAL,hy:1.13,hr:.20,p:1}),shirt:()=>toon(P.plain,{c1:'#f0ece4'}),mask:()=>toon(P.mask,{c1:'#8f9bb0',c2:'#d9e2ee',hy:1.475}),legs:()=>toon(o.torn?P.slackd:P.slacks,{c1:Z[2],p:.078})}[M]();});if(kind==='boss'&&o.nomask){F.parts.mask.visible=false;if(F.parts.mask.userData.inkMesh)F.parts.mask.userData.inkMesh.visible=false;}
  heroHead(F);const sp=spoon();sp.position.set(...(kind==='boss'?[.112,.012,.100]:[.082,.045,.098]));if(kind==='hoodie')sp.position.set(o.over?.112:.085,.050,.112);if(kind==='shirt')sp.position.set(.082,.045,.100);if(kind==='robe')sp.position.set(.090,.040,.118);sp.rotation.set(.10,0,-.12);
  const ch=F.bones.chest;sp.position.y+=kind==='boss'?1.0-1.02:.98-1.02+(kind==='kid'?.02:-.035);ch.add(sp);F.spoon=sp;return F;}
/** cape made of a bowling lane curtain: burgundy, white pins, gold fringe */
export function cape(F,{len=1.02,w=.62,up=0,col:tint}={}){const NX=44,NY=40,g=new T.PlaneGeometry(1,1,NX,NY),m=toon(`vec2 u=r.xy; vec2 g=vec2(u.x*6.,u.y*8.); float o=mod(floor(g.y),2.); vec2 q=vec2(fract(g.x+o*.5)-.5,fract(g.y)-.5)*vec2(1.,1.15); c=uC1;
   if(floor(g.y)>0.){ float bd=length(q-vec2(0.,-.17))-.115; bd=min(bd,length((q-vec2(0.,-.04))*vec2(1.5,.8))-.10); float hd=length(q-vec2(0.,.19))-.066; float nk=box2(q,vec2(0.,.09),vec2(.040,.10)); float pin=min(min(bd,hd),nk); c=mix(c,INK,aa(pin-.022)); c=mix(c,uC2,aa(pin)); c=mix(c,vec3(.80,.12,.16),aa(abs(q.y-.09)-.020)*aa(pin)); }
   c=mix(c,uC3,aa(u.y-.045)); c=mix(c,INK,ln(u.y-.045,.003)); c=mix(c,INK,aa(abs(fract(u.x*60.)-.5)-.08)*aa(u.y-.040)); c=mix(c,uC3,aa(min(u.x,1.-u.x)-.012)); if(!gl_FrontFacing&&false)c=uC1;`,{c1:'#7c1730',c2:'#f4ead6',c3:'#dfae3c'});
  if(tint){m.uniforms.uC1.value.set(tint);m.uniforms.uC2.value.set(tint).multiplyScalar(1.08);m.uniforms.uC3.value.set(tint).multiplyScalar(.75);m.fragmentShader=m.fragmentShader.replace('if(floor(g.y)>0.)','if(false)');}
  const pos=g.attributes.position;const uv=[];for(let i=0;i<pos.count;i++)uv.push([pos.getX(i)+.5,pos.getY(i)+.5]);const rest=new T.BufferAttribute(new Float32Array(pos.count*3),3);uv.forEach((a,i)=>rest.setXYZ(i,a[0],a[1],0));
  m.vertexShader=m.vertexShader.replace('varying vec3 vR','attribute vec3 rest; varying vec3 vR').replace('vR=position','vR=rest');g.setAttribute('rest',rest);
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;const ink=new T.Mesh(g,inkMat(.0065));ink.userData.ink=1;ink.frustumCulled=false;const G=new T.Group();G.add(mesh,ink);
  // rolled collar + two gold clasps + chain
  const col=[];for(let i=0;i<=24;i++){const a=-2.45+4.9*i/24;col.push(V(Math.sin(a)*.128,1.170+.012*Math.cos(a)-.028*Math.max(0,-Math.cos(a)),-Math.cos(a)*.098));}
  const cg=new T.TubeGeometry(new T.CatmullRomCurve3(col),60,.024,12,false);const cm=solid(cg,toon('c=uC1;c=mix(c,INK,0.);',{c1:'#96203d'}));const gold=toon('c=uC1;s=uC2;',{c1:'#f0bd45',c2:'#a86d2c'});for(const s of [-1,1]){const b=solid(new T.SphereGeometry(.020,20,14),gold,.004);b.position.set(s*.083,1.150,.093);cm.add(b);}
  const ch=solid(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.083,1.148,.106),V(0,1.108,.128),V(.083,1.148,.106)]),24,.0055,8),gold,.003);cm.add(ch);cm.position.y=-F.bones.chest.userData.r.y+up;if(tint)cm.children[0].material.uniforms.uC1.value.set(tint).multiplyScalar(1.15);F.bones.chest.add(cm);
  F.root.add(G);const api={wind:[0,0,0],t:0,mesh:G,update(){const q=new T.Quaternion();F.bones.chest.getWorldQuaternion(q);const rq=F.root.quaternion.clone().invert();const ql=rq.clone().multiply(q);const c0=F.wp('chest');const W=api.wind;if(api.flag){/* blown out sideways behind a seat back: hem to the side, width hanging */const Fl=api.flag;for(let i=0;i<uv.length;i++){const u=uv[i][0],v=1-uv[i][1];const wv=Math.sin(v*7-api.t*7+u*1.5)*.10*v;pos.setXYZ(i,Fl[0]+v*Fl[3]*(1-.05*u)+.02*Math.sin(u*9+api.t*3),Fl[1]-u*Fl[4]*(.45+.55*Math.sqrt(v))-.20*v*v+wv,Fl[2]+Math.sin(v*6-api.t*6+u*2)*.10*v);}pos.needsUpdate=true;g.computeVertexNormals();return;}
     for(let i=0;i<uv.length;i++){const u=(uv[i][0]-.5)*2,v=1-uv[i][1];const a=u*1.75;const top=V(Math.sin(a)*.215,.128+(up-(F.bones.chest.userData.r.y-1.02))-.012*u*u-.03*Math.abs(u)**3,-Math.cos(a)*.112).applyQuaternion(ql).add(c0);
       const sp=1+v*(w*1.05);const fold=Math.sin(u*13+api.t*2+v*1.2)*.030*v+Math.sin(u*7.3-api.t*1.6+1)*.022*v;const px=top.x*sp+W[0]*v*v+fold*.2*u,pz=top.z-(.045*Math.sqrt(v)+.10*v)*(1-.35*Math.abs(u))+fold+W[2]*v*v,py=top.y-len*v*(1-.02*Math.sin(u*9))+W[1]*v*v+.012*Math.sin(u*11+api.t*3)*v;pos.setXYZ(i,px,Math.max(py,.012),pz);}
     pos.needsUpdate=true;g.computeVertexNormals();}};F.extras.push(api);F.cape=api;return api;}

const TEE=`float ax=abs(r.x),b=r.y; float ar=dot(vec2(ax,b)-vec2(.132,1.0),vec2(.70711,-.70711)); c=uC1; 
  if(uP<1.5){ float st=step(.5,fract(b*13.)); c=mix(c,uC2,st*step(ar,.045)); c=mix(c,INK,.8*aa(abs(fract(b*26.)-.5)-.0)*0.); }
  else if(uP<2.5){ if(r.z>0.){vec2 q=vec2(r.x,b-.86);float a=atan(q.x,q.y);float h=length(q)*(1.+.42*cos(5.*a+3.14159))-.032;c=mix(c,uC2,aa(h));c=mix(c,INK,ln(h,.0014));} }
  else { c=mix(c,uC2,aa(.885-b)*step(ar,.06)); c=mix(c,INK,ln(b-.885,.0012)*step(ax,.14)); if(r.z>0.){float k=box2(vec2(ax,b),vec2(.045,.70),vec2(.050,.034));c=mix(c,INK,ln(k,.0012)*step(ax,.095));c=mix(c,INK,ln(ax-.026,.0016)*step(.955,b));} c=mix(c,uC3,step(.345,ar)*step(.2,ax)); c=mix(c,INK,ln(ar-.345,.0012)*step(.2,ax)); }
  float nk=length((r-vec3(0,1.075,.012))/vec3(.062,.045,.066))-1.; c=mix(c,uC3,aa(nk-.22)*step(.9,b)); c=mix(c,INK,ln(nk-.22,.02)); c=mix(c,INK,.7*ln(b-.618,.0009));
  if(uP<2.6){c=mix(c,uC3,step(.115,ar)*step(.1,ax));c=mix(c,INK,ln(ar-.115,.0011)*step(.1,ax));}`;
const KJ=`float ax=abs(r.x); c=uC1*(1.+.07*(noise(r.xy*vec2(240.,60.))-.5)); c=mix(c,uC2,.7*ln(ax-(.112-.03*(1.-r.y/.65)),.0010)*step(.35,fract(r.y*70.))); c=mix(c,uC2,aa(r.y-.125)); c=mix(c,INK,ln(r.y-.125,.0012)); if(uP>1.&&r.z>0.){float k=box2(vec2(ax-.062,r.y),vec2(0.,.36),vec2(.030,.034));c=mix(c,uC2,aa(k));c=mix(c,INK,ln(k,.0012));}`;
export const PEOPLE={
 mayor:{skin:'#f1bf9c',ss:'#b97f83',hair:['#c9c6cf','#efedf0'],f:{iris:'#4c6a8a',brow:'#8d8894',bw:.07,bags:1,wr:1,eh:.075,my:-.57,blush:'rgba(235,110,100,.35)',mouth:.02}},
 mom:{skin:'#e9b48f',ss:'#ad7480',hair:['#5b3326','#84503a'],f:{iris:'#4f7a4a',brow:'#4a281e',lash:1,eh:.095,lip:'#c2595c',mouth:-.05,bags:1,blush:'rgba(235,100,90,.28)',bw:.038}},
 teacher:{skin:'#eebd98',ss:'#b27c80',hair:['#8f8a92','#bdb8bf'],f:{iris:'#5d5340',brow:'#77727c',bw:.045,bags:1,wr:1,eh:.066,mouth:.03,open:.9}},
 eddie:{skin:'#b57a52',ss:'#7b4c50',hair:['#2a1c1d','#4a3230'],f:{iris:'#4a2c1c',brow:'#21161a',eh:.118,ew:.150,mouth:-.09,blush:'rgba(220,90,70,.25)'}},
 girl:{skin:'#f3c6a4',ss:'#bd858a',hair:['#c9702c','#e6974a'],f:{iris:'#3f7d6a',brow:'#8a4a1f',lash:1,eh:.118,ew:.150,mouth:-.05,blush:'rgba(240,110,100,.40)',lip:'#d77a72'}},
 boy:{skin:'#e2ab82',ss:'#a76f74',hair:['#3a2a3a','#5b4458'],f:{iris:'#6a4a2c',brow:'#2d2030',eh:.112,ew:.148,mouth:-.02,blush:'rgba(230,100,90,.28)'}}};
export async function makePerson(name,face={},look={}){const S={...PEOPLE[name],...look};
  const kid=['eddie','girl','boy'].includes(name);const o={...S.f,kid,...(kid?{eh:.150,ew:.178,bup:.05}:{}),...face};let head;const c=S.cloth||[];const F=await loadFigure(name,(p,man)=>{const M=p.mat;if(S.super&&!['face','skin','hair'].includes(M)){const u=S.super,sy={mayor:1.44,mom:1.325,teacher:1.495}[name]||1;return M==='top'?toon(P.super,{c1:u[0],c2:u[1],c3:u[2],hy:sy,hr:.18,p:.40}):toon(P.plain,{c1:M==='shoe'?u[1]:u[0]});}
    if(M==='face')return head=toon(P.head,{c1:S.skin,ss:S.ss,tex:humanFace(o),hy:man.heady,hr:man.headr*(kid?1.05:1)});
    if(M==='skin')return toon(P.skin,{c1:S.skin,ss:S.ss});if(M==='hair')return toon(P.hair,{c1:S.hair[0],c2:S.hair[1]});if(M==='gold')return toon(P.gold,{c1:'#f3c14b',c2:'#a86a2a'});
    if(M==='glasses')return toon('c=uC1;',{c1:'#3b2a30'});if(M==='phones')return toon('c=uC1;if(r.z>.085)c=uC2;',{c1:'#e2483d',c2:'#2a2430'});
    if(name==='mayor')return {top:()=>toon(P.suit,{c1:c[0]||'#3a4a7d',c2:'#f4f0e8',c3:c[1]||'#b3202f',hy:1.44,hr:.20}),shirt:()=>toon(P.plain,{c1:'#f4f0e8'}),legs:()=>toon(P.slacks,{c1:c[2]||'#323f6c',p:.088}),shoe:()=>toon(P.shoe,{c1:'#5a2f22',c2:'#201419',hr:0})}[M]();
    if(name==='teacher')return {top:()=>toon(P.suit.replace('c=uC1; float SY','vec2 hb=abs(fract(vec2(r.x+r.y,r.x-r.y)*vec2(46.))-.5);c=uC1*(1.-.13*step(.40,max(hb.x,hb.y))); if(abs(r.x)>.2&&length(vec2(dot(vec2(abs(r.x),r.y)-vec2(.168,1.495),vec2(.70711,-.70711))-.305,(r.z+.03)*1.2))<.05&&r.z<0.)c=uC1*.62; float SY'),{c1:'#8a6444',c2:'#efe9d8',c3:'#5f7a3c',hy:1.495,hr:.168}),shirt:()=>toon(P.plain,{c1:'#efe9d8'}),legs:()=>toon(P.slacks,{c1:'#5b5148',p:.088}),shoe:()=>toon(P.shoe,{c1:'#4a2c20',c2:'#1d1416',hr:0})}[M]();
    if(kid){const D={eddie:['#f0b72f','#d6452f','#c98d1c','#4b5a3e','#7d8c66',3],girl:['#e8738f','#fbe9d6','#c44d70','#5a6fae','#8fa3d6',2],boy:['#6da34d','#f2ecd6','#47763a','#8a6a4a','#b08d66',1]}[name];const d=S.cloth||D;return M==='top'?toon(TEE,{c1:d[0],c2:d[1],c3:d[2],p:d[5]}):M==='legs'?toon(KJ,{c1:d[3],c2:d[4],p:d[5]}):toon(P.shoe,{c1:d[2],c2:'#f1ead9',c3:'#ffffff',hr:1,p:.062});}
    return {top:()=>toon(P.cardigan,{c1:c[0]||'#d9843f',c2:'#fbf1dc',c3:'#c0504a'}),shirt:()=>toon(`vec2 g=fract(vec2(r.x*34.+floor(r.y*34.)*.5,r.y*34.))-.5;c=mix(uC1,uC2,aa(length(g)-.16));`,{c1:'#fbf1dc',c2:'#c0504a'}),legs:()=>toon(P.slacks,{c1:c[1]||'#4a4668',p:.080}),shoe:()=>toon(P.shoe,{c1:'#7b3b2c',c2:'#efe3cd',hr:0})}[M]();});
  const cache=new Map();F.face=(n)=>{const k=JSON.stringify(n);if(!cache.has(k))cache.set(k,humanFace({...o,...n}));head.uniforms.uTex.value=cache.get(k);};return F;}
