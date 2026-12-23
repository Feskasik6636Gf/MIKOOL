// "What if every lie made you one inch shorter?" : the worked example, 30 s, 20 shots.
import {clamp,lerp,ease,INK,noise} from '/studio/util.js';
import {bokeh} from '/studio/inserts.js';
import {S,plane,mat,grp} from '/studio/sets.js';
export default function(vo){
  const L=i=>vo.lines[i].start, E=i=>vo.lines[i].end, W=(i,w)=>vo.lines[i].words.find(q=>q[0].toLowerCase().startsWith(w))[1];
  const biscuit=(g,q)=>{const[x,y]=q.hR;g.beginPath();g.arc(x+1,y-4,5,0,7);g.fillStyle='#d9953f';g.strokeStyle=INK;g.lineWidth=1.8;g.stroke();g.fill();g.fillStyle='#6a3320';for(const[a,b]of[[-1,-5],[2,-3],[1,-7],[3.4,-5.6]]){g.beginPath();g.arc(x+a,y+b,.8,0,7);g.fill();}};
  const salt=(g,q)=>{const[x,y]=q.hL;g.beginPath();g.roundRect(x-3.4,y+1,6.8,11,2);g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=1.8;g.stroke();g.fill();g.fillStyle='#8d95ad';g.fillRect(x-3.4,y+9,6.8,3);};
  return {
  title:'One Inch Shorter', dur:vo.dur, lines:vo.lines,
  cast:{
    you:{hair:'cowlick',hairCol:'#46273a',top:'jacket',topCol:'#e0452c',trim:'#fff1d6',pants:'#3b4a78',shoes:'#e9a62c',seed:1},
    mum:{hair:'bob',hairCol:'#a13f1d',top:'cardigan',topCol:'#8aa765',trim:'#fff1d6',pants:'#4a4470',lashes:true,seed:4,scale:1.04},
    sis:{hair:'buns',hairCol:'#7a3a1c',top:'dungarees',topCol:'#f2a93a',trim:'#3f8fc4',pants:'#3f8fc4',shoes:'#c8402c',lashes:true,blush:.45,freckles:true,scale:.68,seed:7}
  },
  inserts:{ // door frame with height marks: the marker slides from one height to another
    marks(g,Wd,H,t,sh){const k=H/1080;let l=g.createLinearGradient(0,0,Wd,0);l.addColorStop(0,'#e9b566');l.addColorStop(1,'#cf7a35');g.fillStyle=l;g.fillRect(0,0,Wd,H);g.fillStyle='rgba(255,240,190,.4)';g.beginPath();g.moveTo(Wd*.7,0);g.lineTo(Wd,0);g.lineTo(Wd,H*.7);g.lineTo(Wd*.78,H);g.lineTo(Wd*.5,H);g.fill();
      g.save();g.translate(Wd*.5,H*.5);const z=1+t*.035;g.scale(k*z,k*z);g.fillStyle='#fff4e2';g.strokeStyle=INK;g.lineWidth=9;g.beginPath();g.rect(-300,-800,440,1600);g.fill();g.stroke();g.fillStyle='rgba(60,20,90,.12)';g.fillRect(-300,-800,46,1600);
      for(let i=0;i<13;i++){const y=-420+i*70,big=i%2===0;g.strokeStyle=INK;g.lineWidth=big?8:5;g.beginPath();g.moveTo(-250,y);g.lineTo(big?-110:-170,y);g.stroke();if(big){g.font='700 44px Poppins';g.fillStyle=INK;g.textBaseline='middle';g.fillText(String(64-i*(sh.step||1)),-90,y+3);}}
      const steps=sh.steps||[[.35,0,1]];let y=steps[0][1];for(const[a,,b]of steps){const f=y;y=lerp(f,b,ease.back(clamp((t-a)/.2)));}y=-420+y*70;g.fillStyle='#e0452c';g.beginPath();g.moveTo(-250,y);g.lineTo(230,y);g.lineWidth=13;g.strokeStyle='#e0452c';g.stroke();g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.roundRect(230,y-54,250,108,54);g.fill();g.stroke();g.fillStyle='#fff';g.font='800 58px Poppins';g.textAlign='center';g.fillText('YOU',355,y+5);g.restore();}
  },
  shots:[
   {id:'you',start:0,set:'living',dof:3,cam:[{t:0,pos:[.25,1.35,2.2],at:[0,1.15,-.6],fov:36},{t:1.3,pos:[.15,1.32,1.75],at:[0,1.17,-.6],fov:36}],
     actors:[{id:'you',pos:[0,-.7],act:[{t:0,pose:'idle',face:'flat',yaw:-.35},{t:.35,pose:'shrug',face:'smug',yaw:.1}]}]},
   {id:'marks',start:W(0,'made')-.04,insert:'marks',steps:[[.5,0,1],[.8,0,2]],sfx:[{t:.5,n:'pop'},{t:.8,n:'pop'}]},
   {id:'mum yells',start:L(1)-.04,set:'living',dof:5,shake:[{t:.05,a:.035,d:.7}],cam:[{t:0,pos:[.1,.95,1.3],at:[0,1.36,-.6],fov:40,roll:-3},{t:.25,pos:[.06,.98,.72],at:[0,1.4,-.6],fov:40,roll:-3,ease:'out'}],
     actors:[{id:'mum',pos:[0,-.7],act:[{t:0,pose:'panic',face:'yell'}]}],over:[{type:'lines',t:.05,d:.75}],sfx:[{t:0,n:'whoosh'}]},
   {id:'shards',start:L(2)-.05,set:'living',cam:[{t:0,pos:[.9,1.05,1.75],at:[.62,.05,.75],fov:34,roll:4},{t:1.3,pos:[.82,.85,1.5],at:[.62,.05,.75],fov:34,roll:4}],
     props:[{type:'shards',pos:[.6,.01,.72],size:1.1},{type:'ball',id:'b',pos:[1.12,0,.42]}],actors:[{id:'you',pos:[.1,.2],act:[{t:0,pose:'idle',face:'worried'}]}],sfx:[{t:.02,n:'crack'}]},
   {id:'look sister',start:W(2,'your')-.62,set:'living',dof:3,cam:[{t:0,pos:[-.55,1.12,2.15],at:[-.4,.85,-.3],fov:36},{t:.5,pos:[1.0,1.0,1.75],at:[1.15,.72,-.6],fov:36,ease:'whip'}],
     actors:[{id:'you',pos:[-.35,-.3],act:[{t:0,pose:'idle',face:'worried',yaw:.7}]},{id:'sis',pos:[1.15,-.6],act:[{t:0,hL:[-13,-34],gL:'relax',hR:[7,-58],gR:'fist',prop:biscuit,face:'sweet',yaw:-.35}]}],sfx:[{t:.05,n:'whoosh'}]},
   {id:'biscuit',start:L(3)-.04,set:'living',dof:7,cam:[{t:0,pos:[1.05,.86,.5],at:[1.15,.78,-.6],fov:32},{t:1.2,pos:[1.07,.84,.36],at:[1.15,.79,-.6],fov:32}],
     actors:[{id:'sis',pos:[1.15,-.6],act:[{t:0,hL:[-13,-34],hR:[8,-60],gL:'relax',gR:'fist',prop:biscuit,face:'sweet'},{t:.45,face:'happy',hR:[5,-66]}]}],sfx:[{t:.5,n:'crunch'}]},
   {id:'the lie',start:L(4)-.05,set:'living',dof:2,cam:[{t:0,pos:[.55,1.45,2.35],at:[.05,1.05,-.4],fov:38},{t:1.6,pos:[.5,1.42,2.1],at:[.03,1.08,-.4],fov:38}],
     actors:[{id:'you',pos:[-.2,-.7],act:[{t:0,pose:'idle',face:'worried',yaw:.3},{t:.1,pose:'shrug',face:'smug',yaw:.35},{t:W(4,'wind')-L(4),pose:'pointR',face:'smug',yaw:.5,tilt:4}]},{id:'mum',pos:[.98,.8],dark:.12,act:[{t:0,pose:'hips',back:true,armsOver:true}]}]},
   {id:'windows',start:L(5)-.03,set:'living',cam:[{t:0,pos:[.5,1.5,1.2],at:[3.1,1.5,1.25],fov:46},{t:.55,pos:[.5,1.5,1.2],at:[3.1,1.5,1.25],fov:46},{t:.72,pos:[1.35,1.52,1.24],at:[3.1,1.55,1.25],fov:42,ease:'out'}],sfx:[{t:.55,n:'thud'}]},
   {id:'first inch',start:E(5)+.1,set:'living',cam:[{t:0,pos:[.1,.95,3.0],at:[0,.85,-.7],fov:34},{t:1.2,pos:[.1,.92,2.75],at:[0,.82,-.7],fov:34}],
     actors:[{id:'you',pos:[0,-.7],act:[{t:0,pose:'idle',face:'smug',size:1,sleeve:0},{t:.34,size:.84,sleeve:.8,face:'scared',pose:'shrug',pop:.2}]}],over:[{type:'puff',t:.34,x:.51,y:.5,r:.36,s:1.5},{type:'badge',t:.5,text:'-1 in',x:.84,y:.16,col:'#e0452c'}],sfx:[{t:.34,n:'pop'}]},
   {id:'sleeves',start:L(7)-.05,set:'living',dof:3,cam:[{t:0,pos:[-.75,1.0,1.75],at:[.12,.76,-.5],fov:37},{t:1.5,pos:[-.7,.98,1.6],at:[.12,.78,-.5],fov:37}],
     actors:[{id:'sis',pos:[-.42,-.5],act:[{t:0,pose:'pointR',face:'smug',yaw:.65}]},{id:'you',pos:[.55,-.6],act:[{t:0,size:.84,sleeve:.8,pose:'idle',face:'worried',yaw:-.5}]}]},
   {id:'fashion',start:L(8)-.05,set:'living',dof:6,cam:[{t:0,pos:[.05,1.0,.95],at:[0,.98,-.7],fov:36,roll:3},{t:.3,pos:[.05,1.0,.72],at:[0,1.0,-.7],fov:36,roll:3,ease:'out'}],
     actors:[{id:'you',pos:[0,-.7],act:[{t:0,size:.84,sleeve:.8,pose:'cheer',face:'happy',sweat:1},{t:.72,size:.78,face:'flat',pose:'idle',sleeve:.95,pop:.14}]}],over:[{type:'puff',t:.72,x:.5,y:.62,r:.42,s:1.4}],sfx:[{t:.72,n:'pop'}]},
   {id:'dinner',start:L(9)-.05,set:'kitchen',mood:'dusk',cam:[{t:0,pos:[.9,1.75,3.1],at:[.05,.82,-.2],fov:40},{t:2.1,pos:[.6,1.6,2.65],at:[.1,.85,-.2],fov:40}],
     props:[{type:'plate',id:'p1',pos:[-.5,.77,.3]},{type:'plate',id:'p2',pos:[.5,.77,.25],args:['#e9a62c']},{type:'salt',pos:[.05,.77,.2]}],
     actors:[{id:'mum',pos:[-.55,-.42],y:.12,act:[{t:0,pose:'sit',face:'flat',yaw:.3},{t:1.2,yaw:.6,face:'worried'}]},{id:'you',pos:[.55,-.3],y:.47,act:[{t:0,pose:'sit',size:.44,sleeve:1,face:'flat'}]},{id:'sis',pos:[1.22,.05],act:[{t:0,pose:'hips',yaw:-.5,face:'smug'}]}],over:[{type:'badge',t:W(9,'thirty')-L(9),text:'-36 in',x:.13,y:.14,col:'#e0452c'}],sfx:[{t:W(9,'thirty')-L(9),n:'pop'}]},
   {id:'salt',start:L(10)-.05,set:'kitchen',mood:'dusk',dof:3,cam:[{t:0,pos:[1.0,1.35,1.5],at:[.9,1.02,-.3],fov:36},{t:W(10,'downwards')-L(10)-.1,pos:[1.0,1.35,1.5],at:[.9,1.02,-.3],fov:36},{t:W(10,'downwards')-L(10)+.2,pos:[.85,1.3,1.25],at:[.78,.88,-.3],fov:36,ease:'out'}],
     props:[{type:'plate',id:'p2',pos:[.5,.77,.25],args:['#e9a62c']}],
     actors:[{id:'you',pos:[.55,-.3],y:.47,act:[{t:0,pose:'sit',size:.44,sleeve:1,face:'sweet',yaw:.5}]},{id:'sis',pos:[1.12,-.12],y:.3,noBlob:true,act:[{t:0,hL:[-25,-74],gL:'fist',hR:[13,-34],gR:'fist',prop:salt,face:'smug',yaw:-.5},{t:W(10,'downwards')-L(10)-.05,hL:[-29,-52],lean:-8,face:'smug'}]}]},
   {id:'mum asks',start:L(11)-.05,set:'kitchen',mood:'dusk',dof:7,cam:[{t:0,pos:[-.35,1.38,1.15],at:[-.5,1.34,-.4],fov:34},{t:1.6,pos:[-.37,1.38,1.0],at:[-.5,1.35,-.4],fov:34}],
     actors:[{id:'mum',pos:[-.55,-.42],y:.12,act:[{t:0,pose:'sit',face:'flat',yaw:.4},{t:.12,face:'worried',tilt:7,hR:[13,-46],gR:'open'}]}]},
   {id:'say no',start:L(12)-.05,set:'kitchen',mood:'dusk',dof:2,cam:[{t:0,pos:[-.25,1.95,1.35],at:[.5,.72,-.25],fov:33,roll:-3},{t:1.2,pos:[-.2,1.85,1.2],at:[.5,.74,-.25],fov:33,roll:-3}],
     props:[{type:'plate',id:'p2',pos:[.5,.77,.25],args:['#e9a62c']}],actors:[{id:'you',pos:[.55,-.3],y:.47,act:[{t:0,pose:'sit',size:.44,sleeve:1,face:'worried',yaw:-.35},{t:.6,yaw:.3},{t:.95,yaw:-.3}]}]},
   {id:'under the table',start:W(12,'one')-.05,set:'kitchen',mood:'dusk',dof:4,cam:[{t:0,pos:[.42,1.0,1.9],at:[.55,.92,-.3],fov:30},{t:2,pos:[.45,.98,1.5],at:[.55,.9,-.3],fov:30}],
     props:[{type:'salt',pos:[.2,.77,.05]}],actors:[{id:'you',pos:[.55,-.3],y:.42,act:[{t:0,pose:'sit',size:.4,sleeve:1,face:'worried',yaw:0},{t:.9,look:[-1.2,0]},{t:1.35,look:[1.2,0]}]}]},
   {id:'truth',start:L(13)-.2,set:'kitchen',mood:'dusk',dof:8,hand:.15,cam:[{t:0,pos:[.5,.95,.72],at:[.55,.9,-.3],fov:30},{t:1.6,pos:[.51,.95,.56],at:[.55,.905,-.3],fov:30}],
     actors:[{id:'you',pos:[.55,-.3],y:.47,act:[{t:0,pose:'sit',size:.44,sleeve:.9,face:'worried',look:[0,1.4]},{t:.95,face:'sad',look:[0,0],pop:.3}]}]},
   {id:'nothing',start:L(14)-.25,set:'kitchen',mood:'dusk',hand:.1,cam:[{t:0,pos:[0,1.45,3.0],at:[.1,.88,-.2],fov:36},{t:1.5,pos:[0,1.45,2.9],at:[.1,.88,-.2],fov:36}],
     props:[{type:'plate',id:'p1',pos:[-.5,.77,.3]},{type:'plate',id:'p2',pos:[.5,.77,.25],args:['#e9a62c']},{type:'salt',pos:[.05,.77,.2]}],
     actors:[{id:'mum',pos:[-.55,-.42],y:.12,act:[{t:0,pose:'sit',face:'flat',yaw:.6}]},{id:'you',pos:[.55,-.3],y:.47,act:[{t:0,pose:'sit',size:.44,sleeve:.9,face:'closed'},{t:.95,face:'worried',yaw:-.3}]},{id:'sis',pos:[1.22,.05],act:[{t:0,pose:'clasp',yaw:-.5,face:'flat'}]}]},
   {id:'grow',start:L(15)-.05,set:'kitchen',mood:'golden',cam:[{t:0,pos:[.3,.85,2.6],at:[.05,.74,-.3],fov:38},{t:1.9,pos:[.3,.85,2.6],at:[.05,.74,-.3],fov:38},{t:3,pos:[.2,1.05,3.35],at:[.05,.95,-.3],fov:38,ease:'out'}],
     actors:[{id:'mum',pos:[-1.12,.35],act:[{t:0,pose:'clasp',face:'sweet',yaw:.5},{t:W(15,'you')-L(15)+.35,pose:'idle',hR:[33,-50],gR:'open',face:'happy'}]},{id:'you',pos:[.12,1.0],act:[{t:0,pose:'idle',size:.5,sleeve:.8,face:'worried'},{t:W(15,'you')-L(15)-.05,size:.72,sleeve:.3,face:'scared',pop:.3},{t:W(15,'you')-L(15)+.3,size:.92,sleeve:0,face:'smile',pose:'shrug',pop:.3},{t:W(15,'you')-L(15)+1,pose:'clasp',face:'relief',yaw:-.25}]},{id:'sis',pos:[1.05,.55],act:[{t:0,pose:'idle',face:'sweet',yaw:-.5},{t:W(15,'you')-L(15)+.35,pose:'cheer',face:'happy'}]}],
     over:[{type:'puff',t:W(15,'you')-L(15),x:.5,y:.62,r:.4,s:1.4},{type:'fade',t:vo.dur-L(15)-.4,d:.4,out:true}],sfx:[{t:W(15,'you')-L(15),n:'sparkle'}]}
  ]};
}
