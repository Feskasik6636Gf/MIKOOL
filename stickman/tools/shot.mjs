// node tools/shot.mjs <page> <query> <out.png>
import {build} from 'esbuild';import http from 'http';import fs from 'fs';import {createRequire} from 'module';
const req=createRequire('/');let pw;try{pw=req('playwright');}catch{pw=createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');}
const [,,pg='sheet',qs='',out='out/x.png']=process.argv;
const js=(await build({entryPoints:[`src/${pg}.js`],bundle:true,format:'esm',write:false,target:'es2022'})).outputFiles[0].text;
const sv=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/'){s.setHeader('content-type','text/html');return s.end('<body><script type=module src=/m.js></script>');}if(u==='/m.js'){s.setHeader('content-type','text/javascript');return s.end(js);}fs.readFile('.'+u,(e,d)=>{if(e){s.statusCode=404;return s.end();}s.end(d);});}).listen(0);
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('console',m=>console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('PE',e.message));
await p.goto(`http://localhost:${sv.address().port}/?${qs}`);await p.waitForFunction('window.DONE',null,{timeout:110000});
const d=await p.evaluate(()=>(document.querySelector('#final')||window.FINAL||document.querySelector('canvas')).toDataURL('image/png'));fs.writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));await b.close();sv.close();
