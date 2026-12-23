// Baukasten für alle Szenen: Kamera, Figuren, Uhren über den Köpfen, Requisiten.
import {clamp,lerp,ease,hash,noise} from '/studio/util.js';
import cast from '/project/cast.js';
import hero from '/project/hero.js';
import {M,keysFrom,merge,talk,run,shiver,count,all} from '/project/world.js';
import * as Z from '/project/zeichen.js';
import * as Y from '/project/zeichen2.js';
import {M2,UHR,AUT} from '/project/orte2.js';
export default function({L,E,W,shot}){
  const sh=(id,start,fn)=>shot(id,start,d=>fn(d,(i,w)=>W(i,w)-start));
  // Kamera: Ziel p, Bildhöhe h (Meter), Winkel a; ruhige Fahrt auf einem kleinen Bogen
  const V=(d,p,h,a=0,o={})=>{const f=o.fov||44,e=o.p??4,dr=o.dr??9,z=o.z??.9,q=o.to||p,k=[],n=6;for(let i=0;i<=n;i++){const u=ease.io(i/n),hh=h*lerp(1,z,u),D=hh/(2*Math.tan(f*Math.PI/360)),A=(a+dr*(u-.5))*Math.PI/180,P=(e+(o.dp||0)*(u-.5))*Math.PI/180,c=p.map((v,j)=>lerp(v,q[j],u));k.push({t:d*i/n,ease:'lin',pos:[c[0]+Math.sin(A)*Math.cos(P)*D,c[1]+Math.sin(P)*D,c[2]+Math.cos(A)*Math.cos(P)*D],at:c,fov:f,roll:lerp(o.r0??(a>0?1.6:-1.6),o.r1??(a>0?-1:1),u)});}return k;};
  const N=(o)=>({hand:1.4,...o});
  const leb=(seed,a=1)=>keysFrom(0,7,.55,t=>({pop:.55,ease:'io',tilt:noise(t*1.3+seed,seed)*6*a,headX:noise(t*.9+seed,seed+4)*1.6*a}));
  // Zeiten über den Köpfen: Stücke [ab, Wert], dazwischen echte Sekunden
  const S0=[[0,3595],[L(7),2480],[L(13),1865],[L(21),760],[L(27),430.6],[L(37),372],[L(46),322],[L(53),286],[L(63),236],[L(70),201],[L(78),146],[L(84),106]];
  const NULL=L(115);
  const K0=[[L(88),30.99],[L(105),5.99],[L(107),4.99],[L(109),3.99],[L(111),2.99],[L(113),1.99],[L(114),.99],[NULL,0]];
  const KA=[[NULL,60],[L(126),59.9],[L(142),38.99],[L(156),25.99],[L(163),12.99],[L(169),3.99],[L(170),2.99],[L(171),1.99],[L(172),0]];
  const stk=(K,t)=>{for(let i=0;i<K.length-1;i++)if(t<K[i+1][0])return lerp(K[i][1],K[i+1][1],clamp((t-K[i][0])/(K[i+1][0]-K[i][0])));return K[K.length-1][1];};
  const zA=(t)=>{if(t<L(88)){let e=S0[0];for(const s of S0)if(t>=s[0])e=s;return e[1]-(t-e[0]);}if(t<NULL)return stk(K0,t)+60;return stk(KA,t);};
  const zL=(t)=>t<L(88)?zA(t)-60:stk(K0,t);
  const fmt=(s)=>{s=Math.max(0,s);return[s/60,s%60].map(v=>String(Math.floor(v+1e-6)).padStart(2,'0')).join(':');};
  const EIG=(id)=>{const h=hash((cast[id].seed||1)*7.3);return `${3+Math.floor(h*58)} J ${1+Math.floor(hash(h*90)*11)} M`;};
  const kapp=f=>(g,q)=>f(g,{...q,shY:Math.max(q.shY,-55.2)});
  const uhrA=(id,y=-40,s=.92)=>kapp(count([[0,t=>fmt(zA(t))],[W(182,'springen'),EIG(id),.9]],{y,s,seed:[...id].reduce((a,c)=>a*3+c.charCodeAt(0),0)%97}));
  const uhrL=(y=-42,s=.95)=>kapp(count([[0,t=>fmt(zL(t))],[W(124,'sechs')-.15,'6 J 2 M 9 T',.55]],{y,s}));
  // Figur: lebt immer ein bisschen; o.n=false ohne Zahl, o.p = Gezeichnetes
  const A=(id,x,z,act=[{t:0}],o={})=>{o={...o};const k=merge(leb((cast[id].seed||1)*3,o.ruhe??1),act);k.sort((p,q)=>p.t-q.t);const i=k.findIndex(q=>q.pose||q.face);if(i>0){const[f]=k.splice(i,1);k.unshift(f);}
    const lo=id==='lotte'||id==='lj',pr=[id==='du'?hero:0,id==='feuer'?Y.feuerhelm:0,lo&&o.rek!==false?Z.rekorder(o.an??1):0,o.p,o.n===false||id==='du'?0:lo?uhrL(o.ny??-42):uhrA(id,o.ny??(id==='feuer'?-46:-40))].filter(Boolean);
    for(const q of['p','n','ny','rek','an','ruhe'])delete o[q];k[0]={...k[0],...(pr.length?{prop:all(...pr)}:{})};return{id,pos:[x,z],act:k,...o};};
  const T=(...a)=>talk(...a), kf=keysFrom, sv=shiver;
  // kleine Dauerbewegungen
  const wieg=(d,a=5,f=5,t0=0)=>kf(t0,d,.12,t=>({lean:Math.sin(t*f)*a}));
  const hops=(d,h=.06,f=9,t0=0)=>kf(t0,d,.06,t=>({jump:Math.abs(Math.sin(t*f))*h}));
  const nick=(t0,n=2)=>Array.from({length:n},(_,i)=>[{t:t0+i*.3,headY:3,pop:.13},{t:t0+.14+i*.3,headY:0,pop:.13}]).flat();
  const zit=(d,s,p,a=1.6,f=40,t0=0)=>kf(t0,d,.05,t=>({[s]:[p[0]+Math.sin(t*f)*a,p[1]+Math.cos(t*f*.83)*a]}));
  const geh=(id,x0,v,z,act,o={},vz=0)=>A(id,x0,z,merge([{t:0,pose:'walk',face:'flat',yaw:v>0?.7:-.7,pace:10}],act||[]),{move:kf(0,7,.1,t=>({pos:[x0+v*t,z+vz*t]})),...o});
  const lauf=(id,x0,v,z,act,o={},vz=0)=>A(id,x0,z,merge([{t:0,pose:'idle',face:'scared',yaw:v>0?.8:v<0?-.8:0}],run(0,7,{pace:20,h:.08,lean:v>0?9:v<0?-9:0}),kf(0,7,.06,t=>({hL:[-18+Math.sin(t*20)*12,-46],hR:[18-Math.sin(t*20)*12,-46],gL:'fist',gR:'fist'})),act||[]),{move:kf(0,7,.1,t=>({pos:[x0+v*t,z+vz*t]})),...o});
  const wipe=(x=1,y=0)=>({type:'wipe',t:0,d:.22,x:x*.7,y:y*.7}), zb=(t=0)=>({type:'zoomblur',t,d:.13});
  const tick=(d,g=1.2,dt=1,t0=.05)=>Array.from({length:Math.max(0,Math.ceil((d-t0)/dt))},(_,i)=>({t:t0+i*dt,n:'tick',g}));
  const s=(t,n,g=1)=>({t,n,g});
  // ----- Orte
  const uh=(h,m,still)=>({type:'zeiger',motion:(o,t)=>{const u=still!==undefined&&t>=still?still:t,mm=m+u/60;o.position.set(UHR[0],UHR[1],UHR[2]+.03);o.children[0].rotation.z=-(h%12+mm/60)*.5236;o.children[1].rotation.z=-mm*.10472;const se=Math.floor(u*2)/2+ease.out(clamp((u*2)%1*4))/2;o.children[2].rotation.z=-se*.6283+(still!==undefined&&t>=still?Math.sin((t-still)*30)*.12*Math.exp(-(t-still)*4):0);}});
  const Hd=(o)=>N({set:'halle',...o});               // Halle bei Licht
  const DUN={mood:'dusk',light:{amb:1.25,pow:1.5,sky:'#b9b4e6',gnd:'#4a3a78',sun:'#aab4ff',tint:'#cfc6ee',wash:'rgba(50,40,130,.10)'}};
  const Hn=(o)=>N({set:'halle',...DUN,...o});        // ohne Strom
  const Ed=(o)=>N({set:'eingang',mood:'gloom',light:{amb:1.75,pow:2.4},...o});
  const En=(o)=>N({set:'eingang',mood:'gloom',light:{amb:1.45,pow:1.4,tint:'#d3d3ee'},...o});
  const RE={mood:'gloom',light:{amb:1.75,pow:2.0,tint:'#e4e6f2'}};
  const VO=(o)=>N({set:'vorplatz',...RE,...o});
  const UF=(o)=>N({set:'ufer',...RE,...o});
  const DA=(o)=>N({set:'daecher',...RE,...o});
  const KA_=(o)=>N({set:'kasten',...DUN,light:{...DUN.light,amb:1.4,pow:2.2,sun:'#ffd9a0',tint:'#ddd2ee'},...o});
  const TH=(o)=>N({set:'turnhalle',...o});
  const pa=(act,o={})=>A('papa',o.x||0,-2.25,merge([{t:0,pose:'idle',face:'smile'}],act),{y:.05,noBlob:true,...o});
  const gl=(fn)=>({type:'scheibe',motion:(o,t)=>{o.position.set(0,fn(t),-1.7);}});
  const regen=(b,n=150,o)=>({type:'regen',args:[n],motion:M2.regen(b,o)}), platsch=(b,n=40,o)=>({type:'platsch',args:[n],motion:M2.platsch(b,o)});
  // Regen vor der Tür (eingang), auf dem Vorplatz, am Ufer
  const rgE=(o)=>[regen([-4.2,4.6,-.1,3.4,-6,-2.2],150,o),platsch([-4,4.4,.0,-6,-2.3],36,o)];
  const rgV=(o)=>[regen([-7,7,0,5.2,-1.0,4.5],190,o),platsch([-7,7,.02,-1.0,4.5],46,o)];
  const rgU=()=>[regen([-8,8,0,5.5,-6,2.5],190),platsch([-8,8,.03,-7,-.2],44)];
  const rgD=(x)=>[regen([x-5,x+5,-3,4,-4,2.5],170)];
  const strahl=(id,p,q)=>({type:'motes',id,motion:M.motes});
  const staub={type:'motes',motion:M.motes};
  return {sh,V,N,A,T,kf,sv,wieg,hops,nick,zit,geh,lauf,wipe,zb,tick,s,uh,Hd,Hn,Ed,En,VO,UF,DA,KA_,TH,pa,gl,regen,platsch,rgE,rgV,rgU,rgD,staub,merge,uhrA,uhrL,zA,zL,fmt,L,E,W,cast,M,M2,Z,Y,UHR,AUT,all,count,clamp,lerp,ease,hash,noise,NULL};
}
