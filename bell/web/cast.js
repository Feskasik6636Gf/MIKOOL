// contact sheet of the figures: ?m=cast&l=0..3
import {T,V,makeRenderer,SUN,toon,G} from './engine.js';import {makeHero,makeMan} from './rigs.js';import {PEEPS} from './peeps.js';
const q=new URLSearchParams(location.search),W=+(q.get('w')||1600),H=+(q.get('h')||900);const R=makeRenderer(W,H),S=new T.Scene();S.background=new T.Color('#e6dfd0');SUN.dir.set(-.42,.62,.66).normalize();SUN.size=4.5;SUN.center.set(0,1,0);
const fl=new T.Mesh(new T.PlaneGeometry(40,40),toon('c=uC1;s=uC1*vec3(.84,.82,.90);',{c1:'#e6dfd0'}));fl.rotation.x=-Math.PI/2;S.add(fl);
const L=(q.get('k')||'').split('.');let i=0;const z=+(q.get('z')||0);for(const k of L){const F=await PEEPS[k]();if(q.get('g'))F.face(JSON.parse(q.get('g')));if(F.goat){F.root.rotation.y=.9;F.gait({});F.root.scale.setScalar(1.1);F.man.heady=1;}else F.pose({pos:V(0,0,0),yaw:+(q.get('y')||.35),scale:F.s0||1});F.obj.position.x=(i-(L.length-1)/2)*(z?.62:1.05);if(z)F.obj.position.y=1.6-F.man.heady;S.add(F.obj);i++;}
const c=new T.PerspectiveCamera(z?9:23,W/H,.05,80);c.position.set(0,z?1.62:1.15,z?7.5:7.6);c.lookAt(0,z?1.6:.98,0);c.updateMatrixWorld();R.shot(S,c);window.DONE=1;
