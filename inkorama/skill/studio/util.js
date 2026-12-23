// Shared helpers: maths, easing, canvas textures.
export const INK='#2b096a';
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease={
  lin:t=>t, io:t=>t*t*(3-2*t), out:t=>1-(1-t)**3, in:t=>t*t*t,
  back:t=>{const c=1.7;return 1+(c+1)*(t-1)**3+c*(t-1)**2;},      // small overshoot, used for pose pops
  whip:t=>t<.5?16*t**5:1-((-2*t+2)**5)/2
};
export function rng(seed=1){let s=seed>>>0||1;return()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296;};}
export const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export function noise(t,seed=0){const i=Math.floor(t),f=ease.io(t-i);return lerp(hash(i+seed*57),hash(i+1+seed*57),f)*2-1;}
export function mix(a,b,t){const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('');}
export const shade=(c,k)=>k<0?mix(c,'#1a0640',-k):mix(c,'#ffffff',k);
export function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;}
export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
// keyframe track: [{t,...}] numbers and arrays tween over `pop` seconds after each key, everything else switches
export function track(keys,t,pop=.24,fn=ease.back){
  const out={};
  for(const k of keys){ if(t<k.t) break;
    const p=k.pop??pop, u=p>0?clamp((t-k.t)/p):1, e=(k.ease?ease[k.ease]:fn)(u);
    for(const n in k){ if(n==='t'||n==='pop'||n==='ease') continue; const v=k[n],o=out[n];
      if(typeof v==='number'&&typeof o==='number') out[n]=lerp(o,v,e);
      else if(Array.isArray(v)&&Array.isArray(o)&&typeof v[0]==='number') out[n]=v.map((q,i)=>lerp(o[i]??q,q,e));
      else out[n]=v; } }
  return out;
}
