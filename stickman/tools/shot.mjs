// node tools/shot.mjs out.png "m=sheet&v=turn" [w h]  — several triples can follow
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
const root=path.resolve(import.meta.dirname,'..');const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
const port=s.address().port;const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const A=process.argv.slice(2);await Promise.all(Array.from({length:A.length/2},async(_,i)=>{const o=A[2*i],q=A[2*i+1],u=new URLSearchParams(q);const p=await b.newPage({viewport:{width:+(u.get('w')||1920),height:+(u.get('h')||1080)}});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|favicon|404/.test(m.text()))console.log(m.text().slice(0,1500));});await p.goto(`http://localhost:${port}/web/index.html?${q}`);await p.waitForFunction('window.DONE||window.ERR',null,{timeout:170000});await p.locator('canvas').first().screenshot({path:o});}));
await b.close();s.close();
