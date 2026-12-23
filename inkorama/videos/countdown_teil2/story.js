// Countdown Teil 2: Bahnhof, Stromausfall, Durchsage, Turnhalle.
import cast from '/project/cast.js';
import {props,overlays,inserts} from '/project/world.js';
import {orte,dinge} from '/project/orte.js';
import {orte2,dinge2} from '/project/orte2.js';
import {overlays2} from '/project/zeichen.js';
import {overlays3,inserts3} from '/project/zeichen2.js';
import bau from '/project/bau.js';
import s1 from '/project/s1.js';
import s2 from '/project/s2.js';
import s3 from '/project/s3.js';
import s4 from '/project/s4.js';
import s5 from '/project/s5.js';
export default function(vo){
  const l=vo.lines,L=i=>l[i].start,E=i=>l[i].end,norm=x=>x.toLowerCase().replace(/[„“.,!?…:;»«"]/g,''),END=vo.dur;
  const W=(i,w)=>{const q=l[i].words.find(x=>norm(x[0]).startsWith(norm(w)));if(!q)throw Error('Wort fehlt: '+i+' '+w);return q[1];};
  const S=[],shot=(id,start,fn)=>S.push([id,start,fn]);const b=bau({L,E,W,shot});
  s1(b);s2(b);s3(b);s4(b);s5(b);
  const st=S.map(s=>Math.max(0,Math.floor(s[1]*25)/25-.002));for(let i=1;i<S.length;i++)if(st[i]<=st[i-1])throw Error('Reihenfolge: '+S[i-1][0]+' '+S[i][0]);
  const shots=S.map(([id,,fn],i)=>({id,start:st[i],...fn((i+1<S.length?st[i+1]:END)-st[i])}));
  // Lotte trägt vom Regen bis zu Zeile 111 ihre Jacke (eigene Figur lj)
  const lines=l.map((x,i)=>x.who==='lotte'&&i>21&&i<112?{...x,who:'lj'}:x);
  return {title:'Countdown 2',dur:END,lines,cast,sets:{...orte,...orte2},props:{...props,...dinge,...dinge2},overlays:{...overlays,...overlays2,...overlays3},inserts:{...inserts,...inserts3(cast)},shots};
}
