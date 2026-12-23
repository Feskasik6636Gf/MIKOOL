// Причёска и шапка главного героя (рисуется поверх головы, скил не меняется)
import {INK} from '/studio/util.js';
const HAIR='#8a3a12',LIGHT='#b9551c',HAT='#ff6a10';
function shape(g,pts,fill,sharp){g.beginPath();g.moveTo(...pts[0]);
  if(sharp)for(const p of pts)g.lineTo(...p);
  else for(let i=1;i<pts.length;i+=2)g.quadraticCurveTo(...pts[i],...pts[i+1]);
  g.closePath();g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.fillStyle=fill;g.fill();}
export default function hero(g,q){
  g.save();g.translate(0,q.shY-20.5);const R=21;
  // растрёпанные вихры: от левой щеки через макушку к правой
  shape(g,[[-R*.8,R*.35],[-R*.95,R*.2],[-R*1.3,R*.3],[-R*1.05,0],[-R*1.38,-R*.2],[-R*1.1,-R*.35],[-R*1.3,-R*.72],[-R*.9,-R*.75],[-R*.8,-R*1.15],[-R*.3,-R*1],[0,-R*1.2],[R*.4,-R*1],[R*.9,-R*1.1],[R*.95,-R*.75],[R*1.35,-R*.65],[R*1.1,-R*.35],[R*1.38,-R*.05],[R*1.05,0],[R*1.2,R*.35],[R*.95,R*.25],[R*.82,R*.4],
    [R*.9,R*.05],[R*.72,-R*.2],[R*.7,-R*.3],[R*.66,-R*.05],[R*.55,-R*.66],[R*.4,-R*.75],[R*.3,-R*.55],[R*.15,-R*.76],[0,-R*.8],[-R*.1,-R*.56],[-R*.25,-R*.76],[-R*.4,-R*.72],[-R*.55,-R*.45],[-R*.62,-R*.62],[-R*.7,-R*.5],[-R*.68,-R*.05],[-R*.8,-R*.25],[-R*.92,0],[-R*.8,R*.35]],HAIR,true);
  g.strokeStyle=LIGHT;g.lineWidth=1.4;g.lineCap='round';
  for(const [a,b,c] of [[[-13,-12],[-11,-15],[-6,-16]],[[2,-15],[7,-15],[9,-11]],[[15,-8],[18,-6],[19,-1]],[[-19,-6],[-20,-1],[-23,2]]]){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.stroke();}
  // оранжевая шапка, сдвинута назад и набок
  g.translate(4,-R*.82);g.rotate(.13);
  shape(g,[[-R*.82,0],[-R*.8,-R*.75],[0,-R*.82],[R*.85,-R*.72],[R*.85,0],[0,-R*.18],[-R*.82,0]],HAT);
  shape(g,[[-R*.9,-3],[0,-10],[R*.92,-3],[R*.95,1],[R*.9,4],[0,-3],[-R*.88,4],[-R*.94,1],[-R*.9,-3]],'#ff8422');
  g.strokeStyle='#c94a00';g.lineWidth=.8;
  for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*4.8,-6.5+i*i*.6);g.lineTo(i*4.9,-.5+i*i*.6);g.stroke();g.beginPath();g.moveTo(i*4.4,-9+i*i*.3);g.quadraticCurveTo(i*3.6,-13,i*2,-14.5);g.stroke();}
  g.restore();
}
