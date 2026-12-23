import {T,V,makeRenderer,SUN,FIST,G} from './engine.js';
import {makeHero,cape,makePerson,hface} from './cast.js';
const q=new URLSearchParams(location.search),mode=q.get('v')||'turn',W=+(q.get('w')||1920),H=+(q.get('h')||1080);
const R=makeRenderer(W,H),S=new T.Scene();S.background=new T.Color('#e6dfd0');
const cam=(p,t,f)=>{const c=new T.PerspectiveCamera(f,W/H,.05,80);c.position.set(...p);c.lookAt(...t);c.updateMatrixWorld();return c;};
import {toon} from './engine.js';
const fl=new T.Mesh(new T.PlaneGeometry(40,40),toon('c=uC1;s=uC1*vec3(.84,.82,.90);',{c1:'#e6dfd0'}));fl.rotation.x=-Math.PI/2;S.add(fl);SUN.dir.set(-.42,.62,.66).normalize();SUN.size=3.2;
const kind=q.get('k')||'kid';let c;
if(mode==='turn'){let i=0;for(const y of [0,.66,1.57,3.14]){const F=await makeHero(kind,{old:q.get('old'),over:q.get('over')&&'#'+q.get('over'),blazer:q.get('bz'),nomask:q.get('nm'),torn:q.get('torn'),blood:q.get('blood'),suit:q.get('gs')?['#8b8e99','#f0ece4','#7d808c']:null});if(kind==='boss')cape(F);F.pose({pos:V(-1.6+i*1.07,0,0),yaw:y});S.add(F.root);i++;}c=cam([0,1.1,7.2],[0,.90,0],20);}
if(mode==='cast'){const L=[await makePerson('mayor'),await makeHero('janitor'),await makePerson('mom'),await makeHero('boss'),await makeHero('kid')];cape(L[3]);L.forEach((F,i)=>{F.pose({pos:V([-1.9,-.95,0,1.05,2.05][i],0,0),yaw:[.35,.25,-.1,-.25,-.35][i],scale:i===4?.78:1});S.add(F.root);});c=cam([0,1.15,7.4],[0,.92,0],22.5);}
if(mode==='kids'){const L=[await makePerson('teacher'),await makePerson('eddie'),await makePerson('girl'),await makePerson('boy'),await makeHero('kid')];L.forEach((F,i)=>{F.pose({pos:V([-1.15,-.45,.1,.65,1.2][i],0,0),yaw:.3,scale:i===4?.78:1});S.add(F.root);});c=cam([0,1.05,5.2],[0,.95,0],24);}
if(mode==='faces'){const n=['calm','bored','angry','wow','worried','blink'];for(let i=0;i<6;i++){const F=await makeHero('kid');F.face(n[i]);F.pose({pos:V((i-2.5)*.60,0,0),yaw:.38});S.add(F.root);}c=cam([0,1.5,6],[0,1.42,0],9.4);}
if(mode==='hands'){const F=await makeHero('kid');F.pose({pos:V(0,0,0),armL:{p:[.17,1.02,.42],pole:[1,-.6,0],along:[0,1,.12],palm:[0,-.1,1],fing:[.10,.08,.10,.16],thumb:[-.15,.05,.05]},armR:{p:[-.17,1.05,.40],pole:[-1,-.6,0],along:[.1,.25,1],palm:[.2,-1,.2],...FIST}});S.add(F.root);c=cam([0,1.14,1.35],[0,1.09,.4],27);}
if(mode==='head'){const F=mode&&(['mayor','mom'].includes(kind)?await makePerson(kind):await makeHero(kind));if(kind==='boss')cape(F);F.pose({yaw:.45});S.add(F.root);const y=F.man.heady-.12;c=cam([0,y,2.2],[0,y,0],21);}
R.shot(S,c);window.DONE=1;
