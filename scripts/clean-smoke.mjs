import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {adopt} from './adopt.mjs';
import {listen} from '../reference-dashboard/server.mjs';
import {append} from '../adapters/pi.mjs';
import {verify} from './reconcile.mjs';
const r=fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(),'mc-clean-')));
const child=path.join(r,'independent-project');let live;
try{
  adopt(child);
  assert.match(fs.readFileSync(path.join(child,'.agents/skills/mission-control/SKILL.md'),'utf8'),/^---\r?\nname: mission-control\r?\n/);
  const p=path.join(child,'project');const input=JSON.parse(fs.readFileSync(path.join(p,'pi-export.json')));
  input.observed_at=new Date().toISOString();const exportFile=path.join(p,'new-pi-export.json');fs.writeFileSync(exportFile,JSON.stringify(input));
  live=await listen(path.join(p,'mission-control.json'),0);
  const read=async s=>{const x=await fetch(new URL(s,live.url));assert.equal(x.status,200);return x;};
  const before=await (await read('/api/state')).json();append(exportFile,path.join(p,'receipts'),'orchard-demo');
  const after=await (await read('/api/state')).json();assert.equal(after.receipts.length,before.receipts.length+1);
  assert.equal(verify(after,{project:'orchard-demo',entity:'REL-001',axis:'release',expected:'no_go',evidence:'demo-note'}).status,'pass');
  assert.match(await (await read('/evidence/demo-note')).text(),/<table>/);
  assert.match((await read('/evidence/demo-note/raw')).headers.get('content-type'),/^text\/plain/);
  const state=path.join(child,'.mc-local','state.json');const goal=path.join(child,'goal.json');
  const run=(cmd,...args)=>JSON.parse(execFileSync(process.execPath,['scripts/goal.mjs',cmd,goal,state,...args],{encoding:'utf8'}));
  run('init');run('start','parse');run('finish','parse','passed','sample-test');
  assert.deepEqual(run('next').eligible,['docs']);
  run('start','docs');assert.equal(run('finish','docs','passed','docs-review').state,'awaiting_owner');
  assert.notEqual(run('status').started_ms,null);
  const site=path.resolve('dist');
  const base='http://example.invalid/mission-control/';
  function paths(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?paths(path.join(dir,x.name)):[path.join(dir,x.name)]);}
  for(const file of paths(site).filter(f=>f.endsWith('.html'))){
    const here=new URL(path.relative(site,file).split(path.sep).join('/'),base);
    for(const [,link] of fs.readFileSync(file,'utf8').matchAll(/(?:href|src)="([^"]+)"/g)){
      const u=new URL(link,here);assert.ok(u.href.startsWith(base),`Bad site base path: ${link}`);
      let local=path.join(site,u.pathname.slice('/mission-control/'.length));if(fs.existsSync(local)&&fs.statSync(local).isDirectory())local=path.join(local,'index.html');
      assert.ok(fs.existsSync(local),`Unresolved Pages link: ${link} in ${path.basename(file)}`);
    }
  }
  const rev=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();assert.equal(fs.readFileSync(path.join(site,'revision.txt'),'utf8').trim(),rev);
  console.log(JSON.stringify({adoption:'pass',observer:'same listener; one new receipt',reconcile:'exact fixture NO-GO',resume:'awaiting_owner after independent tasks',pages:'project-base links resolve',revision:rev,host:process.platform,node:process.version}));
}finally{
  if(live){live.app.closeAllConnections();await new Promise(ok=>live.app.close(ok));}
  fs.rmSync(r,{recursive:true,force:true});
}
