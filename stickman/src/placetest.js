import * as THREE from 'three';import {r,cv,g,look,dress,render,q,cam} from './stage.js';import {river,street,dream,undersea,bubbles} from './places.js';import {loadChar,Figure} from './figure.js';import {G} from './toon.js';
const w=q.get('p');try{const s=new THREE.Scene();G.time.value=1.3;const T=new Figure(await loadChar('truck'));
if(w==='river'){const p=river();s.add(p);dress('night',p);p.userData.dummy.position.set(.2,.56,4.2);T.place(3.4,-.55,-11,.5);T.root.rotation.set(.38,.5,.06,'YXZ');s.add(T.root);p.userData.wa.material.uniforms.rg.value[0].set(3.4,-11,6,1.6);look([-2.2,1.25,8.6],[.4,1.3,0],26);render(s,{focus:[0,.8,2],R:7});}
if(w==='street'){const p=street();s.add(p);dress('day',p);look([1.6,1.5,8.5],[-.6,1.5,0],26);render(s,{focus:[0,.8,0],R:14});}
if(w==='rain'){const p=street();s.add(p);dress('rain',p);T.place(3.0,0,-6,0);s.add(T.root);look([2.2,.75,2],[2.6,1.1,-6],26);render(s,{focus:[3,.8,-4],R:7});}
if(w==='truck'){const p=street();s.add(p);dress('day',p);T.place(3.8,0,0,0);s.add(T.root);look([7.8,1.7,5.0],[3.8,.8,.2],32);render(s,{focus:[3.8,.8,0],R:5});}
if(w==='dream'){const p=dream();s.add(p);dress('dream',p);r.setClearColor(0);s.background=G.fogC.value.clone();look([2.4,2.0,4.2],[0,.7,0],28);render(s,{focus:[0,.6,0],R:4});}
if(w==='sea'){const p=undersea();s.add(p);dress('sea',p);T.place(0,0,0,0);T.root.rotation.set(.35,0,.1);s.add(T.root);const b=bubbles(90,2);s.add(b);b.tick(1,[0,1.2,1],[4,4,5]);look([4.2,1.6,4.6],[0,.9,.3],30);render(s,{focus:[0,.8,0],R:4});}
}catch(e){console.log('ERR',e.stack);}window.DONE=1;
