// node tools/render.mjs <out dir> <frames: a-b | a,b,c> [ss=1] [procs=1]   — jpeg/png per frame
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';let pw;try{pw=await import('playwright');}catch{pw=createRequire('/')('playwright');}const chromium=pw.chromium||pw.default.chromium;
const root=path.resolve(import.meta.dirname,'..');const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
const [dir,fr,ss='1',pr='1']=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});let F=fr.includes('-')?(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))(fr.split('-').map(Number)):fr.split(',').map(Number);
const open=()=>chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});let b=await open();const N=+pr;let bad=0;
// A browser can lose its graphics half way (then every later picture is black without any error): each picture is asked whether that happened, and is drawn again in a new browser.
await Promise.all(Array.from({length:N},async(_,k)=>{const L=F.filter((_,i)=>Math.floor(i*N/F.length)===k);if(!L.length)return;let n=0,own=b,p,last=null;
 const page=async()=>{p=await own.newPage({viewport:{width:1920,height:1080}});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|favicon|404|ReadPixels/.test(m.text())&&n++<40){console.log(m.text().slice(0,600));if(m.type()==='error'&&!/context lost/i.test(m.text()))bad=1;}});await p.goto(`http://localhost:${s.address().port}/web/index.html?m=film&ss=${ss}${process.env.CH?'&ch='+process.env.CH:''}`);await p.waitForFunction('window.DONE||window.ERR',null,{timeout:120000});};
 await page();if(k===0)fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify(await p.evaluate(()=>({shots:window.SHOTS,hits:window.HITS})),null,1));
 const save=(f,d)=>fs.writeFileSync(path.join(dir,String(f).padStart(5,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'));
 const draw=f=>p.evaluate(async f=>{await window.renderFrame(f);if(window.LOST())return null;return document.getElementById('out').toDataURL('image/jpeg',.97);},f);
 for(const f of L){const t=Date.now();let d=null;for(let go=0;go<5&&!d;go++){try{if(process.env.KILL==f&&!go)await p.evaluate(()=>window.KILL());d=await draw(f);if(d&&go&&last!==null){const q=await draw(last);if(q)save(last,q);else d=null;}   // the loss is noticed one picture late: the one before is drawn again too
   }catch(e){console.log('page',f,String(e).slice(0,200));}
   if(!d){console.log('graphics lost at',f,'— new browser');if(own!==b)await own.close().catch(()=>{});else await p.close().catch(()=>{});own=await open();await page();}}
  if(!d){console.log('could not draw',f);process.exit(1);}
  save(f,d);last=f;if(process.env.V)console.log(f,Date.now()-t,'ms');}
 if(own!==b)await own.close();}));
await b.close();s.close();process.exit(bad);
