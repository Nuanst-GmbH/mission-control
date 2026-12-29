import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {listen} from '../reference-dashboard/server.mjs';
import {append} from '../adapters/pi.mjs';
const moduleName=process.env.MC_BROWSER_MODULE;
const executablePath=process.env.MC_BROWSER_EXECUTABLE;
assert(moduleName&&executablePath,'Supply an existing Playwright module entry and browser binary.');
const {chromium}=await import(pathToFileURL(path.resolve(moduleName)).href);
const r=fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(),'mc-browser-')));
fs.cpSync('examples/synthetic',r,{recursive:true});
const observer=await listen(path.join(r,'mission-control.json'),0);
const siteRoot=path.resolve('dist');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.txt':'text/plain'};
const site=http.createServer((req,res)=>{
  const match=/^\/mission-control\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]*$/.test(req.url)&&!req.url.split('/').includes('..');
  if(!match){res.writeHead(404).end();return;}
  const local=path.join(siteRoot,req.url.slice('/mission-control/'.length),req.url.endsWith('/')?'index.html':'');
  try{const mime=types[path.extname(local)];assert(mime);res.writeHead(200,{'Content-Type':mime});res.end(fs.readFileSync(local));}
  catch{res.end();}
});
await new Promise(ok=>site.listen({host:'127.0.0.1',port:0},ok));
const website=`http://127.0.0.1:${site.address().port}/mission-control/`;
let browser;
try{
  browser=await chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run']});
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  const origins=new Set([new URL(website).origin,new URL(observer.url).origin]);
  await ctx.route('**/*',route=>origins.has(new URL(route.request().url()).origin)?route.continue():route.abort());
  const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(observer.url);await p.getByRole('heading',{name:'Synthetic orchard inventory',exact:true}).waitFor();
  await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement?.textContent),'Skip to content');
  await p.getByRole('link',{name:'Requirements',exact:true}).click();
  const meter=p.locator('.segments').first();assert.match(await meter.getAttribute('aria-label'),/Ready for release/);
  assert.match(await meter.locator('span').nth(1).getAttribute('title'),/Stage 2: Verified local slice/);
  await p.getByRole('link',{name:'Synthetic evidence note'}).first().click();await p.getByText('Release approval',{exact:true}).waitFor();
  await p.getByRole('link',{name:'Raw Markdown'}).click();await p.waitForURL('**/raw');assert.match(await p.locator('body').textContent(),/Fixture only/);
  await p.goto(observer.url+'#operations');await p.getByText(/Validate the export report · completed/).waitFor();
  assert.match(await p.locator('#entity-T-001 .segments span').nth(3).getAttribute('title'),/Independently verified\. Current: completed/);
  const exportFile=path.join(r,'pi-export.json');const input=JSON.parse(fs.readFileSync(exportFile));input.observed_at=new Date().toISOString();fs.writeFileSync(exportFile,JSON.stringify(input));
  append(exportFile,path.join(r,'receipts'),'orchard-demo');
  const event=p.getByText(/Obtain deployment approval · blocked/);await event.waitFor({timeout:12000});await event.click();
  await p.getByRole('link',{name:'Open task',exact:true}).click();assert.equal(new URL(p.url()).hash,'#operations/T-002');
  await p.goto(website);await p.getByRole('heading',{name:'Mission Control',exact:true}).waitFor();
  await p.getByRole('link',{name:'Synthetic demo',exact:true}).click();await p.getByRole('heading',{name:'Synthetic orchard inventory',exact:true}).waitFor();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({profile:'isolated browser',version:browser.version(),viewport:'390x844',evidence:'rendered and raw',tooltips:'visible DOM titles and accessible sequence',receipt:'appeared via polling, task deep link',pages:'loaded via /mission-control/ project prefix',errors}));
}finally{
  await browser?.close();for(const x of [site,observer.app]){x.closeAllConnections();await new Promise(ok=>x.close(ok));}fs.rmSync(r,{recursive:true,force:true});
}
