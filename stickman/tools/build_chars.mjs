import {build,weights} from '../src/spec.js';import {mesh} from '../src/sdf.js';import fs from 'fs';import {spawn} from 'child_process';
fs.mkdirSync('out/chars',{recursive:true});const all=['hero','death','june','driver','scythe','truck'],a=process.argv.slice(2);
if(a.length!==1){await Promise.all((a.length?a:all).map(n=>new Promise((r,j)=>spawn(process.execPath,[process.argv[1],n],{stdio:'inherit'}).on('exit',c=>c?j(Error(n)):r()))));process.exit(0);}
const s=build(a[0]),t=Date.now(),bufs=[];let off=0;const put=x=>{const b=Buffer.from(x.buffer,x.byteOffset,x.byteLength),o=off;bufs.push(b);off+=b.length;const p=(4-off%4)%4;if(p){bufs.push(Buffer.alloc(p));off+=p;}return [o,x.length];};
let tri=0;const parts=s.parts.map(p=>{const m=mesh(p.f,p.lo,p.hi,p.h);if(!m.pos.length)console.log('!! EMPTY',s.name,p.name);tri+=m.idx.length/3;const o={name:p.name,rigid:p.rigid,mat:p.mat,ol:p.ol,pos:put(m.pos),nor:put(m.nor),oln:put(m.oln),idx:put(m.idx)};if(!p.rigid){const w=weights(s,p,m.pos);o.si=put(w.si);o.sw=put(w.sw);}return o;});
fs.writeFileSync(`out/chars/${s.name}.bin`,Buffer.concat(bufs));fs.writeFileSync(`out/chars/${s.name}.json`,JSON.stringify({name:s.name,P:s.P,B:s.B,face:s.face,parts}));
console.log(s.name,parts.length,'parts',tri,'tris',Date.now()-t,'ms');
