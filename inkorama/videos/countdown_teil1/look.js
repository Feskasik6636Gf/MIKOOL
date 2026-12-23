import cast from '/project/cast.js';
const shot=(id,set,who,extra={})=>({id,set,dur:2,cam:{pos:[0,1.25,2.2],at:[0,1.05,-.7]},dof:2,actors:[{id:who,pos:[0,-.7],act:[{t:0,...extra}]}]});
export default function(){
  return {dur:14,cast,shots:[
    shot('du','classroom','du',{pose:'shrug',face:'flat'}),
    shot('ben','yard','ben',{pose:'pointUp',face:'happy'}),
    shot('lotte','bedroom','lotte',{pose:'hips',face:'smug'}),
    shot('krueger','classroom','krueger',{pose:'hips',face:'flat'}),
    shot('papa','kitchen','papa',{pose:'clasp',face:'sweet'}),
    shot('mama','kitchen','mama',{pose:'crossed',face:'smile'}),
    shot('yilmaz','yard','yilmaz',{pose:'wave',face:'smile'})
  ]};
}
