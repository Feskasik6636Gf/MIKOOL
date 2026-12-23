import cast from '/project/cast.js';
import hero from '/project/hero.js';
const act={t:0,face:'smug',mouth:'open',gR:'thumb',hR:[29,-48],hL:[-15,-32],prop:hero};
const shot=(id,z,cz)=>({id,set:'living',dur:2,cam:{pos:[0,1.2,cz],at:[0,1.08,-.7]},dof:4,actors:[{id:'du',pos:[0,-.7],act:[act]}]});
export default function(){return {dur:4,cast,shots:[shot('close',0,.9),shot('mid',0,2.2)]};}
