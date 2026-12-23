// Vorführung der sechs neuen Schauplätze: je ein weites Bild und ein nahes, mit sanfter Kamera.
import cast from '/project/cast.js';
import hero from '/project/hero.js';
import {orte6,dinge6,LIVE} from '/project/orte6.js';
const du=(pos,act,o={})=>({id:'du',pos,...o,act:act.map((k,i)=>i?k:{prop:hero,...k})});
const wer=(id,pos,act,o={})=>({id,pos,...o,act});
const fahrt=(a,b,fov=38)=>[{t:0,pos:a[0],at:a[1],fov},{pos:b[0],at:b[1],fov,ease:'io'}];
export default function(){
  let t=0;const S=(id,set,dur,cam,actors,o={})=>{dur=Math.round(dur*25)/25;const s={id,set,start:Math.round(t*25)/25,dur,cam,actors,...o,props:[...LIVE[set],...(o.props||[])]};t+=dur;return s;};
  const shots=[
    S('restaurant weit','restaurant',2.7,fahrt([[1.0,1.7,4.1],[-.1,.95,-.3]],[[.7,1.62,3.75],[-.05,.97,-.3]],42),[
      du([.35,-.32],[{t:0,pose:'sit',face:'happy',yaw:.1},{t:.9,pose:'cheer',face:'happy'},{t:1.8,pose:'sit',face:'smile',look:[0,1]}],{y:.1}),
      wer('kellner',[-1.75,-1.75],[{t:0,pose:'idle',face:'smile',yaw:.3},{t:1,pose:'wave',face:'happy'}]),wer('gast',[-2.65,-.6],[{t:0,back:true,pose:'sit',yaw:-.2},{t:1.4,back:false,face:'happy',yaw:.4}],{y:.42})],{mood:'golden'}),
    S('restaurant nah','restaurant',2.1,fahrt([[.75,1.3,2.35],[.32,.98,-.2]],[[.65,1.27,2.15],[.34,1,-.2]],36),[
      du([.35,-.32],[{t:0,pose:'sit',face:'yell',look:[0,1]},{t:.8,pose:'pointR',face:'happy',yaw:.2}],{y:.1}),wer('kellner',[-1.75,-1.75],[{t:0,pose:'hips',face:'smug',yaw:.4}])],{mood:'golden',dof:3}),
    S('hospital weit','hospital',2.7,fahrt([[1.5,1.75,3.9],[-.35,.9,-.7]],[[1.2,1.68,3.55],[-.35,.92,-.7]],42),[
      du([-.75,-1.82],[{t:0,pose:'sit',face:'worried'},{t:1.3,pose:'shrug',face:'sad'}],{y:.3}),wer('arzt',[.55,-.55],[{t:0,pose:'phone',face:'flat',yaw:-.5},{t:.7,pose:'think',face:'worried'},{t:1.8,pose:'pointL',face:'happy'}])],{mood:'day'}),
    S('hospital nah','hospital',2.1,fahrt([[.35,1.5,1.1],[-.42,1.22,-1.9]],[[.25,1.47,.95],[-.42,1.23,-1.9]],38),[
      du([-.75,-1.82],[{t:0,pose:'sit',face:'scared',yaw:.5},{t:1,face:'relief',yaw:.1}],{y:.3})],{mood:'day',dof:2}),
    S('office weit','office',2.7,fahrt([[1.9,1.8,4.1],[-.2,.95,-.5]],[[1.6,1.7,3.75],[-.2,.97,-.5]],44),[
      wer('chefin',[1.55,-.55],[{t:0,pose:'hips',face:'angry',yaw:-.4},{t:1,pose:'pointL',face:'yell'}]),du([.5,-1.3],[{t:0,pose:'sit',face:'closed'},{t:1.1,pose:'panic',face:'scared'}],{y:.12}),wer('kollege',[-1.8,-1.3],[{t:0,pose:'sit',face:'smug'},{t:1.4,face:'worried',yaw:.6}],{y:.12})],{mood:'day'}),
    S('office nah','office',2.1,fahrt([[2.2,1.45,1.9],[1.9,1.25,-1]],[[2.15,1.42,1.65],[1.92,1.27,-1]],38),[
      wer('chefin',[1.55,-1],[{t:0,pose:'pointR',face:'smug',yaw:.3},{t:.9,face:'happy'}])],{mood:'day',dof:2}),
    S('supermarket weit','supermarket',2.7,fahrt([[.4,1.85,5],[-.3,1.02,-.4]],[[.2,1.76,4.6],[-.3,1.04,-.4]],44),[
      du([-1.75,.95],[{t:0,pose:'walk',face:'happy',yaw:.3},{t:1.5,pose:'cheer',face:'happy'}],{move:[{t:0,pos:[-1.75,.95]},{t:.1,pos:[-1.15,.95],pop:1.4}]}),wer('oma',[.45,-.7],[{t:0,pose:'think',face:'flat',yaw:-.6},{t:1.3,face:'worried'}]),wer('kassierer',[3,.95],[{t:0,pose:'idle',face:'smug',yaw:-.4},{t:1.2,pose:'wave',face:'smile'}])],
      {props:[{type:'wagen',id:'w2',pos:[-.75,0,1.05],act:[{t:0,pos:[-1.35,0,1.05]},{t:.1,pos:[-.75,0,1.05],pop:1.4}]}]}),
    S('supermarket nah','supermarket',2.1,fahrt([[-2.75,1.55,2.3],[-3.05,1.05,-1]],[[-2.8,1.5,2.05],[-3.05,1.07,-1]],38),[
      du([-2.62,-.05],[{t:0,pose:'think',face:'smug',yaw:-.6},{t:.9,pose:'pointL',face:'happy'}])],{dof:1}),
    S('beach weit','beach',2.7,fahrt([[.2,1.7,5],[0,1.15,-1.5]],[[.1,1.62,4.65],[0,1.17,-1.5]],44),[
      du([-.45,.55],[{t:0,pose:'cheer',face:'happy'},{t:.6,pose:'armsOut',face:'happy'},{t:1.3,pose:'cheer',face:'yell'},{t:2,pose:'armsOut',face:'happy'}]),wer('kellner',[-2.6,-2.3],[{t:0,pose:'wave',face:'smile',yaw:.3}]),wer('oma',[1,-.95],[{t:0,pose:'sit',face:'closed'}],{y:.28})]),
    S('beach nah','beach',2.1,fahrt([[-.9,1.05,2.75],[-1.5,.68,.5]],[[-.95,1.02,2.5],[-1.5,.7,.5]],38),[
      du([-1.05,.35],[{t:0,pose:'crouch',face:'happy',yaw:-.5},{t:1.1,face:'worried',yaw:-.3}])],{dof:1}),
    S('camp weit','camp',2.7,fahrt([[.4,1.65,4.6],[0,1.15,-1.2]],[[.3,1.58,4.2],[0,1.17,-1.2]],44),[
      du([-1.0,-.35],[{t:0,pose:'idle',face:'happy',yaw:.4},{t:.9,pose:'pointUp',face:'happy'}]),wer('gast',[1.15,-.35],[{t:0,pose:'hips',face:'smug',yaw:-.4},{t:1.2,pose:'shrug',face:'smile'}])]),
    S('camp nacht','campNight',2.9,fahrt([[.2,1.15,3.2],[0,1.02,-.6]],[[.15,1.12,2.9],[0,1.04,-.6]],42),[
      du([-.85,-.45],[{t:0,pose:'clasp',face:'worried',yaw:.4},{t:1.3,pose:'panic',face:'scared'}],{tint:'#ffd9b8'}),wer('gast',[.95,-.45],[{t:0,pose:'armsOut',face:'smug',yaw:-.5},{t:1,pose:'cheer',face:'yell'}],{tint:'#ffd9b8'})],{mood:'night'}),
    S('strand abend','beachSunset',2.6,fahrt([[1.4,1.4,4],[.9,1.15,-1.5]],[[1.3,1.36,3.7],[.9,1.17,-1.5]],42),[
      du([.1,.4],[{t:0,back:true,pose:'idle'},{t:1.2,back:false,pose:'wave',face:'happy'}],{tint:'#ffe0c8'})],{mood:'golden'})
  ];
  shots[0].over=[{type:'fade',t:0,d:.4}];shots.at(-1).over=[{type:'fade',t:2,d:.6,out:true}];
  shots.find(q=>q.id==='restaurant weit').sfx=[{t:.9,n:'pop'},{t:1.8,n:'ding',g:.6}];
  shots.find(q=>q.id==='restaurant nah').sfx=[{t:.8,n:'whoosh',g:.6}];
  shots.find(q=>q.id==='hospital weit').sfx=[{t:.1,n:'heart',g:.7},{t:.9,n:'heart',g:.7},{t:1.8,n:'pop'}];
  shots.find(q=>q.id==='hospital nah').sfx=[{t:.1,n:'heart'},{t:.8,n:'heart',g:.8},{t:1.6,n:'heart',g:.6}];
  shots.find(q=>q.id==='office weit').sfx=[{t:1,n:'whoosh'},{t:1.12,n:'thud',g:.6}];
  shots.find(q=>q.id==='office nah').sfx=[{t:.05,n:'pop',g:.7},{t:.9,n:'sparkle',g:.7}];
  shots.find(q=>q.id==='supermarket weit').sfx=[{t:.2,n:'step'},{t:.55,n:'step'},{t:.9,n:'step'},{t:1.5,n:'ding'}];
  shots.find(q=>q.id==='supermarket nah').sfx=[{t:.9,n:'pop'}];
  shots.find(q=>q.id==='beach weit').sfx=[{t:0,n:'whoosh',g:.6},{t:.6,n:'pop'},{t:1.3,n:'sparkle'}];
  shots.find(q=>q.id==='beach nah').sfx=[{t:1.1,n:'crunch',g:.5}];
  shots.find(q=>q.id==='camp weit').sfx=[{t:.3,n:'crack',g:.3},{t:.9,n:'pop'},{t:1.9,n:'crack',g:.25}];
  shots.find(q=>q.id==='camp nacht').sfx=[{t:.3,n:'crack',g:.35},{t:1,n:'whoosh',g:.6},{t:1.3,n:'thud',g:.7}];
  shots.find(q=>q.id==='strand abend').sfx=[{t:0,n:'whoosh',g:.4},{t:1.2,n:'sparkle',g:.8}];
  return{dur:Math.round(t*25)/25,cast,sets:orte6,props:dinge6,shots};
}
