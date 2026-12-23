// Teil 1, erste Minute. Schnitte folgen den Zeiten der Stimme (vo.json).
import {INK,clamp,ease} from '/studio/util.js';
import {SETS,P,at,box,cyl,plane,mat,tex,grp} from '/studio/sets.js';
import cast0 from '/project/cast.js';
import hero from '/project/hero.js';

const cast={...cast0,
  krueger:{...cast0.krueger,hair:'bald'},
  girl:{hair:'ponytail',hairCol:'#2b1a14',top:'tee',topCol:'#7a3fa8',lashes:true,scale:.84,seed:9}};

// Perücke: auf dem Kopf oder in der Hand
function wigShape(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();
  g.moveTo(-21.6,1);g.bezierCurveTo(-25,-16,-12,-25,1,-24.6);g.bezierCurveTo(16,-25,25,-15,21.6,1);
  g.quadraticCurveTo(17,-12,9,-13);g.quadraticCurveTo(-4,-9,-12,-13);g.quadraticCurveTo(-19,-9,-21.6,1);g.closePath();
  g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=1.8;g.stroke();g.fillStyle='#7a4a24';g.fill();
  g.strokeStyle='#5c351a';g.lineWidth=.8;for(const k of[-12,-5,3,11]){g.beginPath();g.moveTo(k*.4,-23);g.quadraticCurveTo(k,-19,k*1.3,-13);g.stroke();}g.restore();}
const wig=(g,q)=>wigShape(g,0,q.shY-20.5);
const wigHand=(g,q)=>wigShape(g,q.hL[0],q.hL[1]+6,.72);

// Zahlen über dem Kopf: Liste [Zeit, Text]
const count=(list,y=-36)=>(g,q)=>{let s=null;for(const[t,v]of list)if(q.t>=t)s=v;if(!s)return;
  g.save();g.translate(0,q.shY-20.5+y);g.font='800 11px Poppins';const w=g.measureText(s).width+12;
  g.shadowColor='#ffb020';g.shadowBlur=18;g.beginPath();g.roundRect(-w/2,-9,w,18,9);g.fillStyle='#ffd23d';g.fill();g.shadowBlur=0;
  g.strokeStyle=INK;g.lineWidth=1.6;g.stroke();g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,.8);g.restore();};
const all=(...f)=>(g,q)=>f.forEach(x=>x&&x(g,q));

export default function(vo){
  const L=i=>vo.lines[i].start, E=i=>vo.lines[i].end;
  const W=(i,w)=>(vo.lines[i].words.find(q=>q[0].toLowerCase().replace(/[„“]/g,'').startsWith(w))||vo.lines[i].words[0])[1];
  const S0=i=>L(i)-.05, END=L(26)-.05;

  // Countdown von Herrn Krüger
  const kc=[[0,'00:08'],[L(1),'00:07'],[L(2),'00:06'],[L(4),'00:05'],[L(6),'00:04'],[L(7),'00:03'],[L(9),'00:02'],[L(10),'00:01'],[L(12),'00:00'],[L(13),null],[L(21),'4T 11h'],[W(22,'drei'),'4T 11:03']];
  const K=count(kc), KW=all(wig,count(kc));
  const D=all(hero);

  const klasse=()=>{const r=SETS.classroom();
    r.root.add(plane(3.16,1.22,mat(tex(1264,488,(g,Wd,H)=>{g.fillStyle='#23604d';g.fillRect(0,0,Wd,H);g.fillStyle='#fdfbe8';g.font='700 92px Poppins';g.fillText('Physik: Zeit',70,150);g.font='700 62px Poppins';g.fillText('t = s / v',90,300);g.fillText('Hausaufgabe S. 42',90,410);})),[-.4,1.76,-2.645]));return r;};
  const props={
    ladder:()=>{const g=grp();for(const x of[-.34,.34])g.add(box(.06,1.55,.06,'#d98a2e',[x,.77,0]),box(.05,1.5,.05,'#b56f22',[x,.74,-.38],{rot:[-.18,0,0]}));
      for(let i=1;i<5;i++)g.add(box(.68,.05,.17,'#f0b650',[0,i*.135,.02]));g.add(box(.7,.06,.24,'#f0b650',[0,.55,0]));return g;},
    beamer:()=>grp(cyl(.03,.03,.5,'#8a8799',[0,.3,0]),box(.55,.2,.42,'#eceaf2',[0,0,0],{r:.05}),cyl(.075,.075,.06,'#2d2b55',[-.13,0,.23],{rot:[Math.PI/2,0,0]}),box(.02,.45,.02,'#2d2b55',[.22,-.26,.1],{rot:[0,0,.35]})),
    pen:()=>grp(at(grp(cyl(.028,.028,.34,'#2f77c4',[0,0,0]),cyl(.0,.028,.07,'#f2d59a',[0,-.2,0])),0,0,0,0,1.6))
  };
  const beamer={type:'beamer',pos:[.62,2.12,-1.75]}, ladder={type:'ladder',pos:[0,0,-1.72]};
  const kOn=(extra={},keys)=>({id:'krueger',pos:[0,-1.66],y:.5,noBlob:true,act:keys||[{t:0,pose:'pointR',face:'flat',yaw:.35,prop:KW,...extra}]});
  const du=(pos,act,more={})=>({id:'du',pos,act:act.map((k,i)=>i?k:{prop:D,...k}),...more});

  const shots=[
    // 0 "Über dem Kopf ... acht Sekunden"
    {id:'zahl',start:0,set:'klasse',dof:6,props:[ladder,beamer],cam:[{t:0,pos:[0,1.98,0.75],at:[0,1.98,-1.66],fov:38,roll:0},{t:2,pos:[0,1.98,0.5],at:[0,1.98,-1.66],fov:38,roll:0}],actors:[kOn()],sfx:[{t:.1,n:'tick'},{t:1.1,n:'tick'}]},
    {id:'mathe',start:W(0,'laufen')-.05,set:'klasse',dof:2,props:[ladder,beamer],cam:[{t:0,pos:[.9,1.6,1.5],at:[.1,1.6,-1.66],fov:40},{t:2,pos:[.8,1.6,1.3],at:[.1,1.6,-1.66],fov:40}],actors:[kOn(),du([-1.05,-1.2],[{t:0,pose:'idle',face:'worried',yaw:.6}])],sfx:[{t:.1,n:'tick'}]},
    // 1-2 Sieben, Sechs
    {id:'7',start:S0(1),insert:'digital',text:'00:07',sfx:[{t:0,n:'tick',g:2}]},
    {id:'6',start:S0(2),set:'klasse',dof:7,cam:[{t:0,pos:[-.95,1.15,.35],at:[-1.05,1.18,-1.3],fov:36},{t:1,pos:[-.98,1.15,.2],at:[-1.05,1.19,-1.3],fov:36}],actors:[du([-1.05,-1.3],[{t:0,pose:'idle',face:'worried',look:[2,-2],yaw:.45}])],sfx:[{t:0,n:'tick',g:2}]},
    // 3 Leiter und Beamer
    {id:'leiter',start:S0(3),set:'klasse',props:[ladder,beamer],cam:[{t:0,pos:[-1.5,1.75,2.1],at:[0,1.35,-1.7],fov:40},{t:2,pos:[-1.3,1.7,1.85],at:[.05,1.4,-1.7],fov:40}],actors:[kOn()]},
    {id:'beamer',start:W(3,'beamer')-.35,set:'klasse',dof:5,props:[ladder,beamer],cam:[{t:0,pos:[.45,1.95,-.05],at:[.4,1.95,-1.7],fov:40},{t:2,pos:[.5,1.97,-.2],at:[.42,1.97,-1.7],fov:40}],actors:[kOn({face:'worried',pose:'pointUp',yaw:.5})],sfx:[{t:.5,n:'tick'}]},
    // 4 Fünf
    {id:'5',start:S0(4),set:'klasse',dof:8,cam:[{t:0,pos:[-1.0,1.14,.45],at:[-1.05,1.18,-1.3],fov:36},{t:.3,pos:[-1.02,1.14,.2],at:[-1.05,1.19,-1.3],fov:36,ease:'out'}],actors:[du([-1.05,-1.3],[{t:0,pose:'idle',face:'scared'}])],over:[{type:'lines',t:0,d:.6}],sfx:[{t:0,n:'heart'}]},
    // 5 Sprung über den Rucksack
    {id:'sprung',start:S0(5),set:'klasse',cam:[{t:0,pos:[-.8,1.45,1.5],at:[-.8,.95,-1.3],fov:44},{t:1.6,pos:[-.65,1.45,1.35],at:[-.65,.95,-1.3],fov:44}],
      props:[{type:'bag',pos:[-.85,0,-1.15],size:1.3,args:['#2f9a68']},ladder],actors:[kOn(),du([-1.7,-1.15],[{t:0,pose:'walk',face:'worried',yaw:.8,jump:0},{t:.45,pose:'cheer',face:'yell',jump:.55,pop:.25},{t:.85,jump:0,pose:'crouch',face:'worried',pop:.2}],{move:[{t:0,pos:[-1.7,-1.15]},{t:.45,pos:[-.85,-1.15],ease:'lin'},{t:.85,pos:[-.45,-1.2],ease:'lin'}]})],sfx:[{t:.4,n:'whoosh'},{t:.9,n:'thud'}]},
    // 6-7 Vier, Drei
    {id:'4',start:S0(6),insert:'digital',text:'00:04',buzz:true,sfx:[{t:0,n:'tick',g:2}]},
    {id:'3',start:S0(7),set:'klasse',dof:6,props:[ladder],cam:[{t:0,pos:[0.25,1.98,0.6],at:[0,1.98,-1.66],fov:38,roll:-3},{t:1,pos:[0.25,1.98,0.45],at:[0,1.98,-1.66],fov:38,roll:-3}],actors:[kOn({face:'worried'})],sfx:[{t:0,n:'tick',g:2}]},
    // 8 "Herr Krüger, halten Sie sich fest!"
    {id:'ruf',start:S0(8),set:'klasse',dof:7,shake:[{t:0,a:.03,d:.5}],cam:[{t:0,pos:[-.5,1.05,.6],at:[-.55,1.22,-1.25],fov:40,roll:3},{t:.3,pos:[-.53,1.07,.35],at:[-.55,1.24,-1.25],fov:40,roll:3,ease:'out'}],actors:[du([-.55,-1.25],[{t:0,pose:'panic',face:'yell',yaw:.4}])],over:[{type:'lines',t:0,d:1.2}]},
    // 9-10 Zwei, Eins
    {id:'2',start:S0(9),insert:'digital',text:'00:02',buzz:true,sfx:[{t:0,n:'tick',g:2}]},
    {id:'1',start:S0(10),insert:'digital',text:'00:01',buzz:true,bg:['#e0452c','#7a1f2f'],sfx:[{t:0,n:'tick',g:2.4}]},
    // 11 Du packst ihn
    {id:'griff',start:S0(11),set:'klasse',dof:3,props:[ladder],shake:[{t:.55,a:.04,d:.45}],cam:[{t:0,pos:[.7,1.55,1.4],at:[0,1.6,-1.6],fov:42},{t:2.2,pos:[.6,1.52,1.15],at:[0,1.6,-1.6],fov:42}],
      actors:[kOn({},[{t:0,pose:'idle',face:'flat',prop:KW},{t:.6,pose:'armsOut',face:'scared',tilt:6}]),du([-1.0,-1.45],[{t:0,pose:'armsOut',face:'yell',yaw:.8},{t:.55,pose:'armsOut',hL:[-2,-48],hR:[34,-52],face:'closed',yaw:.8,lean:8}],{move:[{t:0,pos:[-1.0,-1.45]},{t:.55,pos:[-.27,-1.55],ease:'in'}]})],sfx:[{t:.55,n:'thud'}]},
    // 12 Perücke ab, kratzen
    {id:'null',start:S0(12),insert:'digital',text:'00:00',bg:['#3aa76a','#1f5a4a'],sfx:[{t:0,n:'ding'}]},
    {id:'ab',start:S0(12)+.55,set:'klasse',dof:5,cam:[{t:0,pos:[0,1.95,.45],at:[0,1.95,-1.66],fov:40},{t:2.6,pos:[0,1.95,.25],at:[0,1.95,-1.66],fov:40}],
      actors:[kOn({},[{t:0,pose:'idle',face:'flat',prop:KW,hL:[-14,-80],gL:'fist'},{t:.55,prop:all(wigHand,K),hL:[-30,-46],gL:'fist',face:'closed',pop:.2},{t:1.2,hR:[13,-90],gR:'open',face:'relief'},{t:1.45,hR:[8,-92]},{t:1.7,hR:[14,-89]},{t:1.95,hR:[9,-92]}])],sfx:[{t:.55,n:'pop'}]},
    // 13 Stift fällt
    {id:'stift',start:S0(13),set:'klasse',dof:5,cam:[{t:0,pos:[1.65,.75,.55],at:[1.6,.45,-1.3],fov:36},{t:1.8,pos:[1.63,.7,.3],at:[1.6,.3,-1.3],fov:36}],
      props:[{type:'pen',pos:[1.6,1.0,-1.25],rot:[0,0,.5],act:[{t:.15,pos:[1.6,1.0,-1.25]},{t:.7,pos:[1.6,.05,-1.25],rot:[0,0,1.55],pop:.3,ease:'in'}]}],sfx:[{t:.95,n:'tick',g:2}]},
    // 14 Die Wette seit der fünften Klasse
    {id:'wette',start:S0(14),set:'yard',mood:'golden',dof:2,cam:[{t:0,pos:[0,1.1,1.9],at:[0,.95,-.7],fov:40},{t:2,pos:[0,1.08,1.7],at:[0,.95,-.7],fov:40}],
      actors:[du([-.45,-.7],[{t:0,pose:'idle',hR:[30,-44],gR:'open',face:'smug',yaw:.6,size:.8},{t:.7,hR:[33,-38]},{t:.95,hR:[30,-46]}]),{id:'ben',pos:[.45,-.7],act:[{t:0,pose:'idle',hL:[-30,-44],gL:'open',face:'happy',yaw:-.6,size:.8},{t:.7,hL:[-33,-38]},{t:.95,hL:[-30,-46]}]}],over:[{type:'flash',t:0,d:.25}],sfx:[{t:0,n:'rewind'}]},
    {id:'echt',start:W(14,'ob')-.1,set:'klasse',dof:7,cam:[{t:0,pos:[0,1.92,.6],at:[0,1.92,-1.66],fov:38},{t:1.4,pos:[0,1.92,.4],at:[0,1.92,-1.66],fov:38}],actors:[kOn({pose:'idle',face:'smug',yaw:0,prop:all(wig,count([[0,'echt?']]))})],sfx:[{t:.25,n:'pop'}]},
    // 15 Gesicht im Pullunder
    {id:'pullunder',start:S0(15),set:'klasse',dof:4,props:[ladder],cam:[{t:0,pos:[-.3,1.4,.0],at:[-.08,1.38,-1.6],fov:38},{t:1.7,pos:[-.25,1.35,-.3],at:[-.1,1.32,-1.6],fov:38}],
      actors:[kOn({},[{t:0,pose:'armsOut',face:'flat',prop:all(wigHand,K)}]),du([-.16,-1.5],[{t:0,pose:'clasp',face:'worried',yaw:.6,sweat:1},{t:1.2,face:'closed',blush:.5}],{y:.22,noBlob:true})]},
    {id:'peinlich',start:W(15,'steckst')+.6,set:'klasse',dof:8,cam:[{t:0,pos:[-.2,1.35,.15],at:[-.16,1.38,-1.5],fov:36},{t:1.4,pos:[-.19,1.35,-.05],at:[-.16,1.38,-1.5],fov:36}],actors:[du([-.16,-1.5],[{t:0,pose:'idle',face:'worried',blush:.6,sweat:1,look:[0,-2]}],{y:.22,noBlob:true})]},
    // 16 "Alles in Ordnung da unten?"
    {id:'unten',start:S0(16),set:'klasse',dof:5,cam:[{t:0,pos:[-.25,1.15,.3],at:[0,1.8,-1.66],fov:42,roll:-3}],actors:[kOn({},[{t:0,pose:'idle',face:'smile',yaw:-.35,tilt:-8,look:[-1,2],prop:all(wigHand,K),hL:[-28,-44]}])]},
    // 17 "Ich dachte, Sie fallen."
    {id:'fallen',start:S0(17),set:'klasse',dof:7,cam:[{t:0,pos:[-.2,1.45,.15],at:[-.16,1.36,-1.5],fov:36}],actors:[du([-.16,-1.5],[{t:0,pose:'idle',face:'sweet',yaw:.3,look:[1,-2],blush:.5}],{y:.22,noBlob:true})]},
    // 18-19 Krüger antwortet
    {id:'abschreiben',start:S0(18),set:'klasse',dof:3,props:[ladder],cam:[{t:0,pos:[.8,1.7,.6],at:[-.1,1.55,-1.66],fov:40},{t:2,pos:[.7,1.68,.45],at:[-.1,1.55,-1.66],fov:40}],
      actors:[kOn({},[{t:0,pose:'hips',face:'flat',yaw:-.35,prop:all(wigHand,K)}]),du([-.85,-1.4],[{t:0,pose:'idle',face:'worried',yaw:.6}])]},
    {id:'getaeuscht',start:S0(19),set:'klasse',dof:7,cam:[{t:0,pos:[0,1.78,0.55],at:[0,1.78,-1.66],fov:38,roll:0},{t:2,pos:[0,1.78,0.35],at:[0,1.78,-1.66],fov:38,roll:0}],actors:[kOn({},[{t:0,pose:'idle',face:'smile',yaw:0,prop:all(wigHand,K),hL:[-28,-44]}])]},
    // 20 Perücke auf
    {id:'auf',start:S0(20),set:'klasse',dof:3,props:[ladder,beamer],cam:[{t:0,pos:[-.6,1.75,.55],at:[0,1.75,-1.66],fov:38}],
      actors:[kOn({},[{t:0,pose:'idle',face:'closed',prop:all(wigHand,K),hL:[-28,-44],gL:'fist'},{t:.35,hL:[-14,-80],hR:[14,-80],gL:'fist',gR:'fist'},{t:.7,prop:KW,pop:.05},{t:1.1,pose:'idle',face:'smug'}])],sfx:[{t:.7,n:'pop'}]},
    // 21-22 neue Zahlen
    {id:'neu',start:S0(21),set:'klasse',dof:6,cam:[{t:0,pos:[0,2.0,0.75],at:[0,2.0,-1.66],fov:38,roll:0},{t:2,pos:[0,2.0,0.5],at:[0,2.0,-1.66],fov:38,roll:0}],actors:[kOn({pose:'idle',face:'flat',yaw:0})],sfx:[{t:W(21,'erscheinen')-L(21),n:'sparkle'}]},
    {id:'tage',start:S0(22),insert:'digital',text:t=>t<W(22,'elf')-L(22)?'4 T':t<W(22,'drei')-L(22)?'4T 11h':'4T 11:03',sfx:[{t:0,n:'pop'},{t:W(22,'elf')-L(22),n:'pop'},{t:W(22,'drei')-L(22),n:'pop'}]},
    // 23 loslassen
    {id:'los',start:S0(23),set:'klasse',props:[ladder,beamer],cam:[{t:0,pos:[-1.3,1.7,1.7],at:[-.2,1.3,-1.6],fov:40}],
      actors:[kOn({pose:'idle',face:'flat',yaw:-.3}),du([-.3,-1.5],[{t:0,pose:'armsOut',hL:[-2,-48],hR:[30,-52],face:'worried',yaw:.8},{t:.2,pose:'behind',face:'relief',yaw:.5,pop:.3}],{move:[{t:0,pos:[-.3,-1.5]},{t:.7,pos:[-1.0,-1.3]}]})]},
    // 24 Ben: noch 27 Minuten
    {id:'ben',start:S0(24),set:'klasse',dof:5,cam:[{t:0,pos:[1.3,1.35,.9],at:[1.3,1.3,-1.3],fov:40},{t:3,pos:[1.3,1.35,.6],at:[1.3,1.32,-1.3],fov:40}],
      actors:[{id:'ben',pos:[1.3,-1.3],act:[{t:0,pose:'wave',face:'happy',prop:count([[W(24,'noch'),'00:27:00']])},{t:1.3,pose:'idle'}]}],sfx:[{t:W(24,'noch')-L(24),n:'pop'}]},
    // 25 Die Schülerin vor dir
    {id:'schuelerin',start:S0(25),set:'klasse',dof:4,cam:[{t:0,pos:[-1.9,1.35,.6],at:[-1.0,1.15,-1.4],fov:40},{t:2,pos:[-1.8,1.33,.45],at:[-1.0,1.16,-1.4],fov:40}],
      actors:[{id:'girl',pos:[-.95,-1.45],act:[{t:0,pose:'think',face:'flat',yaw:-.3,prop:count([[W(25,'drei'),'3 Wochen']])}]},du([-2.0,-.75],[{t:0,pose:'idle',back:true,face:'flat'}])],sfx:[{t:W(25,'drei')-L(25),n:'pop'}]}
  ];
  // Schnitt genau auf ein Bild legen, sonst wird die Zeit im Shot minimal negativ
  for(const s of shots)s.start=Math.max(0,Math.floor(s.start*25)/25-.002);
  return {title:'Countdown 1', dur:END, lines:vo.lines, cast, sets:{klasse}, props, shots};
}
