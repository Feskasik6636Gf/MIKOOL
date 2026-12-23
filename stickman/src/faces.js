// Flat drawn faces, projected from the front. Units as in the hero table (half a head) or head heights for people.
const INK='#0d0a17';
export function drawHero(g,N,ex='calm',o={}){g.clearRect(0,0,N,N);g.save();g.translate(N/2,N/2);g.scale(N/2,-N/2);g.lineCap='round';g.lineJoin='round';
  const wow=ex==='wow',lid={bored:.45,angry:.16,blink:1}[ex]||0,by=.255+(wow?.09:0)+(ex==='bored'?-.03:0)+(ex==='angry'?-.03:0);const gx=(o.gx||0)*.03,gy=(o.gy||0)*.03;
  for(const s of [-1,1]){const x=s*.27,y=.02;
    if(ex==='blink'){g.strokeStyle=INK;g.lineWidth=.045;g.beginPath();g.moveTo(x-.11,y-.0);g.quadraticCurveTo(x,y-.075,x+.11,y);g.stroke();}
    else if(wow){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=.034;g.beginPath();g.ellipse(x,y,.125,.165,0,0,7);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.ellipse(x+gx,y+gy,.042,.052,0,0,7);g.fill();}
    else{g.save();const top=y+.135-.27*lid;const tilt=ex==='angry'?.055:0;g.beginPath();g.moveTo(x-.2,-1);g.lineTo(x+.2,-1);g.lineTo(x+.2,top+tilt*s*1);g.lineTo(x-.2,top-tilt*s*1);g.clip();
      g.fillStyle=INK;g.beginPath();g.ellipse(x+gx,y+gy,.098,.135,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+gx-s*.03,y+gy+(lid>.3?-.03:.058),.035,0,7);g.fill();g.restore();
      if(lid){g.strokeStyle=INK;g.lineWidth=.042;g.beginPath();g.moveTo(x-.125,top-tilt*s*.62);g.lineTo(x+.125,top+tilt*s*.62);g.stroke();}}
    const dy=ex==='angry'?-.09:ex==='worried'?.09:0;g.strokeStyle=INK;g.lineWidth=.06;const ix=s*.13,oxx=s*.41;g.beginPath();g.moveTo(ix,by+dy);g.lineTo(oxx,by-(ex==='worried'?.03:0)+(ex==='angry'?.02:0));g.stroke();}
  g.strokeStyle=INK;g.lineWidth=.042;const m=-.23;g.beginPath();
  if(wow){g.fillStyle='#5b1f33';g.ellipse(0,m-.04,.052,.07,0,0,7);g.fill();g.stroke();}
  else if(ex==='worried'){g.moveTo(-.10,m-.02);g.quadraticCurveTo(-.05,m+.035,0,m);g.quadraticCurveTo(.05,m-.035,.10,m+.01);g.stroke();}
  else if(ex==='angry'){g.moveTo(-.10,m-.03);g.quadraticCurveTo(0,m+.025,.10,m-.03);g.stroke();}
  else if(ex==='bored'){g.moveTo(-.08,m);g.lineTo(.10,m-.012);g.stroke();}
  else{g.moveTo(-.10,m);g.lineTo(.10,m);g.stroke();}
  g.restore();}
export function drawHuman(g,N,kind,o={}){g.clearRect(0,0,N,N);g.save();g.translate(N/2,N/2);const k=N/2/.55;g.scale(k,-k);g.lineCap='round';g.lineJoin='round';
  const D={death:{w:.060,h:.026,iris:'#7fa6c9',brow:'#8a8ca6',bw:.020,lid:.30,sh:'#a98bab'},june:{w:.066,h:.060,iris:'#5a7d3c',brow:'#5a2f22',bw:.017,lid:.0,sh:'#dd9c8a'},driver:{w:.053,h:.026,iris:'#5a4030',brow:'#4a2c20',bw:.034,lid:.12,sh:'#c07f6c'}}[kind];
  const blink=o.blink||0,gx=(o.gx||0)*.016,gy=(o.gy||0)*.010,wide=o.wide||0;const h=D.h*(1+wide*.7);
  for(const s of [-1,1]){const x=s*.138,y=-.012;
    // eye bag / socket
    if(kind!=='june'){g.strokeStyle=D.sh;g.lineWidth=.009;g.beginPath();g.moveTo(x-s*.050,y-.044);g.quadraticCurveTo(x+s*.01,y-.070,x+s*.058,y-.036);g.stroke();}
    const sh=(c)=>{g.beginPath();g.moveTo(x-s*D.w,y-h*.25);g.bezierCurveTo(x-s*D.w*.5,y+h*(1.25-D.lid),x+s*D.w*.55,y+h*(1.3-D.lid),x+s*D.w*1.05,y+h*.10);g.bezierCurveTo(x+s*D.w*.6,y-h*1.05,x-s*D.w*.5,y-h*1.1,x-s*D.w,y-h*.25);g.closePath();};
    if(blink<.8){g.save();sh();g.fillStyle='#fdfaf6';g.fill();g.clip();const r=kind==='june'?.044:.026;g.fillStyle=D.iris;g.beginPath();g.ellipse(x+gx,y+gy+.002,r*(kind==='june'?.9:1),r*1.15,0,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.ellipse(x+gx,y+gy+.004,r*.55,r*.68,0,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=.007;g.beginPath();g.ellipse(x+gx,y+gy+.002,r*(kind==='june'?.9:1),r*1.15,0,0,7);g.stroke();
      g.fillStyle='#fff';g.beginPath();g.arc(x+gx-r*.32,y+gy+r*.48,r*.28,0,7);g.fill();g.restore();
      g.strokeStyle=INK;g.lineWidth=kind==='june'?.017:.014;g.beginPath();g.moveTo(x-s*D.w,y-h*.25);g.bezierCurveTo(x-s*D.w*.5,y+h*(1.25-D.lid),x+s*D.w*.55,y+h*(1.3-D.lid),x+s*D.w*1.12,y+h*.02);g.stroke();
      g.lineWidth=.006;g.beginPath();g.moveTo(x-s*D.w*.4,y-h*.86);g.quadraticCurveTo(x+s*D.w*.3,y-h*1.1,x+s*D.w*.9,y-h*.15);g.stroke();
      if(kind!=='june'){g.strokeStyle=D.sh;g.lineWidth=.008;g.beginPath();g.moveTo(x-s*D.w*.8,y+h*.9);g.quadraticCurveTo(x+s*.01,y+h*1.75,x+s*D.w*1.1,y+h*.75);g.stroke();}
    }else{g.strokeStyle=INK;g.lineWidth=.014;g.beginPath();g.moveTo(x-s*D.w,y);g.quadraticCurveTo(x,y-.03,x+s*D.w*1.05,y);g.stroke();}
    // brow: tapered
    const by=(kind==='june'?.088:.062)+(o.brow||0)*.03,inn=(o.browIn||0)*.03+(kind==='death'?.012:0);g.fillStyle=D.brow;g.beginPath();g.moveTo(x-s*.072,by+inn-D.bw*.5);g.quadraticCurveTo(x+s*.01,by+.020+D.bw*.1,x+s*.092,by-.012);g.quadraticCurveTo(x+s*.01,by+.024+D.bw*1.1,x-s*.074,by+inn+D.bw*.6);g.closePath();g.fill();}
  // nose underline
  g.strokeStyle=INK;g.lineWidth=.009;g.beginPath();const ny=kind==='june'?-.165:-.176;g.moveTo(-.028,ny+.008);g.quadraticCurveTo(0,ny-.010,.028,ny+.008);g.stroke();
  if(kind==='death'){g.strokeStyle=INK;g.lineWidth=.012;g.beginPath();g.moveTo(-.085,-.272);g.quadraticCurveTo(-.02,-.262,.0,-.268);g.quadraticCurveTo(.05,-.262,.092,-.258);g.stroke();g.strokeStyle=D.sh;g.lineWidth=.009;g.beginPath();g.moveTo(-.036,-.312);g.lineTo(.036,-.310);g.stroke();
    for(const s of [-1,1]){g.beginPath();g.moveTo(s*.092,-.165);g.quadraticCurveTo(s*.125,-.21,s*.122,-.262);g.stroke();}}
  if(kind==='june'){g.save();const mo=o.mouth??1;g.translate(0,-.235);g.scale(1-.18*(1-mo),mo);g.translate(0,.235); // open grin, both upper front teeth missing
    g.beginPath();g.moveTo(-.115,-.232);g.quadraticCurveTo(0,-.268,.115,-.232);g.bezierCurveTo(.10,-.36,-.10,-.36,-.115,-.232);g.closePath();g.fillStyle='#7a2136';g.fill();g.save();g.clip();g.fillStyle='#ef8b86';g.beginPath();g.ellipse(0,-.345,.06,.035,0,0,7);g.fill();
    g.fillStyle='#fffdf8';for(const s of [-1,1]){g.beginPath();g.moveTo(s*.040,-.22);g.lineTo(s*.120,-.22);g.lineTo(s*.120,-.268);g.lineTo(s*.043,-.284);g.closePath();g.fill();}g.strokeStyle='#b9a4c4';g.lineWidth=.005;for(const s of [-1,1]){g.beginPath();g.moveTo(s*.078,-.22);g.lineTo(s*.078,-.285);g.stroke();}g.restore();
    g.strokeStyle=INK;g.lineWidth=.012;g.beginPath();g.moveTo(-.115,-.232);g.quadraticCurveTo(0,-.268,.115,-.232);g.bezierCurveTo(.10,-.36,-.10,-.36,-.115,-.232);g.closePath();g.stroke();
    g.restore();g.fillStyle='rgba(240,125,115,.45)';for(const s of [-1,1]){g.beginPath();g.ellipse(s*.225,-.135,.045,.024,0,0,7);g.fill();}g.fillStyle='#c9785a';for(const [a,b] of [[.18,-.10],[.225,-.115],[.20,-.075]])for(const s of [-1,1]){g.beginPath();g.arc(s*a,b,.006,0,7);g.fill();}}
  if(kind==='driver'&&o.open){g.fillStyle='#5a1a2c';g.strokeStyle=INK;g.lineWidth=.010;g.beginPath();g.ellipse(0,-.272,.052,.034*o.open,0,0,7);g.fill();g.stroke();}else if(kind==='driver'){g.strokeStyle=INK;g.lineWidth=.013;g.beginPath();g.moveTo(-.075,-.272);g.quadraticCurveTo(0,-.258,.075,-.276);g.stroke();}
  g.restore();}
